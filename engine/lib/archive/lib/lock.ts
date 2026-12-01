// プロセスの印（pid のファイル）で、同じものを重ねて動かさない
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { os } from "./os/index.ts";

export function alive(pid: number): boolean {
  if (!pid) return false;
  try {
    process.kill(pid, 0);
    return true;
  } catch (e: any) {
    return e?.code === "EPERM";
  }
}

export function holder(path: string): number {
  try {
    return Number(readFileSync(path, "utf8").trim()) || 0;
  } catch {
    return 0;
  }
}

// pid が生きていて、自分たちのプロセス（コマンドラインに mark のどれかを含む）か。
// pid は使い回されるので、印のファイルの pid だけで止めたり「動いている」とみなしたりしない。確かめられなければ null
export function isOurs(pid: number, mark: string | string[]): boolean | null {
  if (!pid || !alive(pid)) return false;
  const c = os.commandLine(pid);
  return c === null ? null : [mark].flat().some((m) => c.includes(m));
}

// 取れたら true。持ち主が死んでいる（か、pid が別のプロセスに使い回されている）印は消して取り直す。
// mark：持ち主のコマンドラインに含まれる文字（例 collector.ts。同じ印を取る入口が複数あるときは配列）。なければ pid が生きているかだけを見る
export function acquire(path: string, mark?: string | string[]): boolean {
  mkdirSync(dirname(path), { recursive: true });
  for (let i = 0; i < 2; i++) {
    try {
      writeFileSync(path, String(process.pid), { flag: "wx" });
      return true;
    } catch {}
    const pid = holder(path);
    if (pid === process.pid) return true;
    if (pid && alive(pid) && (!mark || isOurs(pid, mark) !== false)) return false;
    rmSync(path, { force: true });
  }
  return false;
}

export function release(path: string) {
  if (holder(path) === process.pid) rmSync(path, { force: true });
}

export async function acquireWait(path: string, ms: number, signal?: AbortSignal): Promise<boolean> {
  const end = Date.now() + ms;
  while (Date.now() < end && !signal?.aborted) { // 打ち切られたら待たない
    if (acquire(path)) return true;
    await Bun.sleep(1000);
  }
  return false;
}
