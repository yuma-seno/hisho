// Windows の実装（lib/os/platform.ts の約束）。PowerShell・taskkill・ジャンクションを呼ぶのはここだけ
import { rmdirSync, symlinkSync } from "node:fs";
import type { Platform } from "./platform.ts";

export const win = (p: string) => p.split("/").join("\\");

const decode = (b: Uint8Array | undefined) => new TextDecoder("utf-8", { fatal: false }).decode(b);
export const win32: Platform = {
  dataRoot: () => {
    const v = process.env.LOCALAPPDATA;
    if (!v) throw new Error("LOCALAPPDATA が空（保存庫の家を決められない。空のままだと、今のフォルダの下の相対パスに書いてしまう）");
    return v;
  },
  edgeCandidates: () => ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe"],
  commandLine(pid) {
    if (!Number.isInteger(pid) || pid <= 0) return null;
    const r = Bun.spawnSync(
      ["powershell", "-NoProfile", "-NonInteractive", "-Command", `[Console]::OutputEncoding=[Text.Encoding]::UTF8; (Get-CimInstance Win32_Process -Filter 'ProcessId=${pid}').CommandLine`],
      { stdout: "pipe", stderr: "ignore", windowsHide: true },
    );
    if (r.exitCode !== 0) return null;
    // プロセスが消えた直後などに「成功したが出力が空」を返しうる。空を「印を含まない」と読ませない（posix.ts と同じ理由）
    return decode(r.stdout).trim() || null;
  },
  edgeProcesses() {
    try {
      const r = Bun.spawnSync(
        ["powershell", "-NoProfile", "-NonInteractive", "-Command", "[Console]::OutputEncoding=[Text.Encoding]::UTF8; ConvertTo-Json -Compress -InputObject @(Get-CimInstance Win32_Process -Filter 'Name=''msedge.exe''' | Select-Object ProcessId,CommandLine)"],
        { stdout: "pipe", stderr: "ignore", windowsHide: true },
      );
      if (r.exitCode !== 0) return [];
      const list = JSON.parse(decode(r.stdout)) as { ProcessId: number; CommandLine: string | null }[];
      return list.flatMap((p) => (p.CommandLine ? [{ pid: p.ProcessId, commandLine: p.CommandLine }] : []));
    } catch {
      return []; // 起動できない・出力が JSON でない
    }
  },
  killTree(pid) {
    Bun.spawnSync(["taskkill", "/PID", String(pid), "/T", "/F"], { stdout: "ignore", stderr: "ignore" });
  },
  linkDir: (link, target) => symlinkSync(target, link, "junction"),
  unlinkDir: (link) => rmdirSync(link), // ジャンクションは rmdir で外れる（中身は消えない）
};
