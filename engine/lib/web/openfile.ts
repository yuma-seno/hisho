// 画面の「アプリで開く」。パスを解くのも断るのも、ファイルを開く画面とまったく同じ（fileview.ts の resolveReal）で、
// 通ったものだけを実体の絶対パスで既定のアプリに渡す。開く道具は入力も結果も画面に渡さない（返すのは、開かなかったときの咎めだけ）。
// トレイの openWith（os/tray/tray.ts）は見守り役の側なので共有しない（web は web で同じ形を小さく持つ）。
// 命令の組み立て（openArgs・os/desktop.ts）は os の側のもの。web は os を読まないので、組み立てる側（boot）が渡す。
import { spawn } from "node:child_process";
import { log } from "../core/util.ts";
import { type Deps, resolveReal } from "../core/fileview.ts";

// 既定のアプリで開く命令（openArgs と同じ形）
export type Cmd = (target: string) => [string, string[]];
type Run = typeof spawn;

// 既定のアプリで開く。画面は待たない（detached・出力は捨てる）。Windows は cmd の窓を出さない
export function openWith(abs: string, cmd: Cmd, run: Run = spawn) {
  const [exe, args] = cmd(abs);
  const p = run(exe, args, { detached: true, stdio: "ignore", windowsHide: true });
  p.on("error", (e) => log(`開けなかった（${exe}）：${e}`));
  p.unref();
}

// 開いたら null、開かなかったら画面に出す咎め（秘密の置き場所・UNC・デバイスのパス・見つからない、など）
export async function openInApp(raw: string, d: Deps, cmd: Cmd, run: Run = spawn): Promise<string | null> {
  const r = await resolveReal(raw, d);
  if ("err" in r) return r.err;
  openWith(r.abs, cmd, run);
  return null;
}
