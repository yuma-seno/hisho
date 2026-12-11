// Mac・Linux の実装（lib/os/platform.ts の約束）。ps・プロセスグループ・symlink を呼ぶのはここだけ。
// 置き場所の決め方は engine/lib/os/app-home.ts の appHome と同じ（archive と engine の os 層は互いに import しない決まりなので、中身は写して持ち合わせる。試験で突き合わせる）
import { symlinkSync, unlinkSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import type { Platform } from "./platform.ts";

const decode = (b: Uint8Array | undefined) => new TextDecoder("utf-8", { fatal: false }).decode(b);
export const posix: Platform = {
  dataRoot: () => process.env.XDG_DATA_HOME || join(homedir(), ".local", "share"),
  edgeCandidates: () => [
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge", // Mac
    "/usr/bin/microsoft-edge", // Linux（deb の導入が張る）
    "/usr/bin/microsoft-edge-stable",
    "/usr/bin/microsoft-edge-beta",
    "/opt/microsoft/msedge/microsoft-edge", // deb の実物（/usr/bin が無い環境）
  ],
  commandLine(pid) {
    if (!Number.isInteger(pid) || pid <= 0) return null;
    const r = Bun.spawnSync(["ps", "-o", "args=", "-p", String(pid)], { stdout: "pipe", stderr: "ignore" });
    if (r.exitCode !== 0) return null;
    // ps は負荷の高い機械で「成功したが出力が空」を返すことがある。空を「印を含まない」と読ませると、
    // 呼び手（lock.ts の acquire）が生きている持ち主の錠を消して取り直すので、確かめられない（null）に寄せる
    return decode(r.stdout).trim() || null;
  },
  // 子をプロセスグループごと落とす（Edge と常駐の子は、browser.ts・supervise.ts が POSIX で detached（新しいグループ）で起こす。engine/lib/os/proc.ts の killTree と同じ形）
  killTree(pid) {
    if (!Number.isInteger(pid) || pid <= 0) return; // proc.ts と同じ番人。-0 は process.kill(0) と同じで、自分のプロセスグループごと SIGKILL になるので通さない
    try {
      process.kill(-pid, "SIGKILL");
    } catch {
      try { process.kill(pid, "SIGKILL"); } catch {}
    }
  },
  linkDir: (link, target) => symlinkSync(target, link, "dir"), // Windows と同じように「リンクだけ」が外せる形にする
  unlinkDir: (link) => unlinkSync(link), // symlink への rmdir は POSIX では ENOTDIR になるので、unlink で外す（中身は消えない）
};
