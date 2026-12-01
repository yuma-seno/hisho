// Windows：タスク スケジューラに、自分がログオンしたときのタスク（管理者の権限は要らない。窓は出さない）。
// 前のやり方（スタートアップのショートカット）が残っていれば、登録のときに消し、確認のときに一緒に見せる
import { existsSync, rmSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { die } from "../../core/util.ts";
import { type Autostart, type Deps, run as realRun, type Run, testDir, wsId, wsLabel } from "./shared.ts";

// 前のやり方のショートカットの置き場所（試験は dir で差し替える）
const startupDir = () => testDir() ?? join(process.env.APPDATA ?? join(homedir(), "AppData", "Roaming"), "Microsoft", "Windows", "Start Menu", "Programs", "Startup");

// タスク：\hisho\<名前>（試験用に差し替えているときは \hisho-test\）
// 試験用に差し替えているか（testDir の値）で決める。値を渡せるので、試験は環境を書き換えずに両方を確かめられる
export const taskFolderOf = (test: string | undefined) => (test ? "\\hisho-test\\" : "\\hisho\\");
export const taskFolder = () => taskFolderOf(testDir());
export const taskName = (ws: string) => taskFolder() + wsId(ws);
// PowerShell に値を環境変数で渡して動かす（引用の崩れを避ける。出力は UTF-8 に）
const ps = (run: Run, script: string, env: Record<string, string>) =>
  run(["powershell", "-NoProfile", "-NonInteractive", "-Command", `[Console]::OutputEncoding=[Text.Encoding]::UTF8; $ErrorActionPreference='Stop'; $ProgressPreference='SilentlyContinue'; ${script}`], env);
// 空になったタスクのフォルダを消す（ほかのタスクがあれば残す。消せなくても構わない）
const DROP_EMPTY_FOLDER = "try { $svc=New-Object -ComObject Schedule.Service; $svc.Connect(); $f=$svc.GetFolder($env:AW_FOLDER.TrimEnd([char]92)); if ($f.GetTasks(1).Count -eq 0 -and $f.GetFolders(0).Count -eq 0) { $svc.GetFolder([string][char]92).DeleteFolder($f.Name, 0) } } catch {}";

// ログオンしたとき（自分だけ）に、窓を出さずに start を動かす。conhost の --headless で窓を出さない
// ・優先度は通常（4）。既定（7）のままだと、サーバーと会話がそれを引き継いで遅くなる
// ・ログオンから 20 秒待つ（ネットワーク・タスクバーが揃う前に起きないように。それでもスタートアップより早い）
// ・実行の上限なし（上限で止めると、タスクの中のものがまとめて止まる。start は数秒で戻る）
export const REGISTER_SCRIPT = [
  "$me=[Security.Principal.WindowsIdentity]::GetCurrent().Name",
  "$a=New-ScheduledTaskAction -Execute (Join-Path $env:SystemRoot 'System32\\conhost.exe') -Argument $env:AW_ARGS -WorkingDirectory $env:AW_WS",
  "$t=New-ScheduledTaskTrigger -AtLogOn -User $me; $t.Delay='PT20S'",
  "$s=New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -ExecutionTimeLimit ([TimeSpan]::Zero) -MultipleInstances IgnoreNew -Priority 4",
  "$p=New-ScheduledTaskPrincipal -UserId $me -LogonType Interactive -RunLevel Limited",
  "Register-ScheduledTask -TaskPath $env:AW_FOLDER -TaskName $env:AW_NAME -Action $a -Trigger $t -Settings $s -Principal $p -Description $env:AW_DESC -Force | Out-Null",
].join("; ");
// PowerShell に渡す値（タスクの動かす命令は conhost の引数 1 本にまとめる）
export const registerEnv = (ws: string, start: string[]) => ({ AW_FOLDER: taskFolder(), AW_NAME: wsId(ws), AW_ARGS: `--headless ${start.map((a) => `"${a}"`).join(" ")}`, AW_WS: ws, AW_DESC: wsLabel(ws) });

// タスクの状態（Ready・Disabled など）。無ければ空。PowerShell が動かないなど、確かめられないときは止める（「無い」と取り違えて、消せていないのに消したことにしない）
function taskState(run: Run, ws: string) {
  const r = ps(run, "$t=Get-ScheduledTask -TaskPath $env:AW_FOLDER -TaskName $env:AW_NAME -ErrorAction SilentlyContinue; if (-not $t) { exit 3 }; [string]$t.State", { AW_FOLDER: taskFolder(), AW_NAME: wsId(ws) });
  if (r.code === 3) return "";
  if (r.code) die(`ログオン時のタスクを確かめられなかった: ${r.text}`);
  return r.text.split(/\r?\n/).pop()!.trim() || "Unknown";
}

// status の表示（タスクの状態 st と、前のやり方のショートカット file から。無効のタスクは見分けられるように）
export const statusText = (ws: string, st: string, file: string) => [st ? `タスク ${taskName(ws)}${st === "Disabled" ? "（無効）" : ""}` : "", file].filter(Boolean).join("・");

export function makeWin32(d: Deps = {}): Autostart {
  const run = d.run ?? realRun;
  const entryPath = (ws: string) => join(d.dir ?? startupDir(), `${wsId(ws)}.lnk`);
  const self: Autostart = {
    on(ws, cmd) {
      const r = ps(run, REGISTER_SCRIPT, registerEnv(ws, cmd("start", "--workspace", ws)));
      if (r.code || !taskState(run, ws)) die(`ログオン時のタスクを作れなかった: ${r.text}`);
      rmSync(entryPath(ws), { force: true }); // 前のやり方のショートカットが残っていると、ログオン時に二重に動かすので消す
      return `タスク ${taskName(ws)}`;
    },
    off(ws) {
      const had = self.status(ws);
      ps(run, "Get-ScheduledTask -TaskPath $env:AW_FOLDER -TaskName $env:AW_NAME -ErrorAction SilentlyContinue | Unregister-ScheduledTask -Confirm:$false; " + DROP_EMPTY_FOLDER, { AW_FOLDER: taskFolder(), AW_NAME: wsId(ws) });
      rmSync(entryPath(ws), { force: true });
      if (taskState(run, ws)) die(`ログオン時のタスクを消せなかった: ${taskName(ws)}`);
      return had;
    },
    // 登録されているもの（タスクと、残っていれば前のやり方のショートカット）
    status(ws) {
      const file = entryPath(ws);
      return statusText(ws, taskState(run, ws), existsSync(file) ? file : "");
    },
  };
  return self;
}
export const win32 = makeWin32();
