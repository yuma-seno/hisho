// hisho status に出す保存庫の様子。サーバーの見回りが data/archive-status.json に書き（writeArchiveStatus）、status が読む（archiveStatusLines）。
// 動いているプロセスは、保存庫の家の *.pid（錠）の持ち主で見る（取り込み口の子の錠も同じ置き場なので、一覧に出る）
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { Pos } from "../archive/lib/inbox-proto.ts";
import type { InboxStatus } from "./inbox.ts";
import type { Receiver } from "./receiver.ts";

export type PatrolStatus = { at: number; inbox: InboxStatus; receiver: ReturnType<Receiver["status"]> };

export function writeArchiveStatus(file: string, s: PatrolStatus) {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(s));
}
export function readArchiveStatus(file: string): PatrolStatus | null {
  try {
    const j = JSON.parse(readFileSync(file, "utf8"));
    return j && typeof j.at === "number" && j.inbox && j.receiver ? (j as PatrolStatus) : null;
  } catch {
    return null;
  }
}

// 家の *.pid の持ち主のうち、生きているもの（名前 pid）
export function livePids(home: string, alive: (pid: number) => boolean, holder: (f: string) => number): string[] {
  let names: string[] = [];
  try {
    names = readdirSync(home).filter((n) => n.endsWith(".pid")).sort();
  } catch {}
  return names.flatMap((n) => {
    const pid = holder(join(home, n));
    return pid && alive(pid) ? [`${n.slice(0, -4)} ${pid}`] : [];
  });
}

const PARENT = { fresh: "今の版", stale: "古い版（終わるのを待っている）", down: "起きていない", off: "見回っていない" } as const;
const INBOX = { off: "見回っていない", idle: "待機中", child: "新着を待っている", delivering: "秘書へ届け中", backoff: "失敗して待っている" } as const;
const hm = (t: number) => new Date(t + 9 * 3600_000).toISOString().slice(11, 16); // 日本時間（PC の地域に関わらず、ほかの画面と同じ）

export type StatusIn = { settings: boolean; file: string; home: string; now: number; alive: (pid: number) => boolean; holder: (f: string) => number; serverUp: boolean };
// 設定のない PC では何も出さない（保存庫を使っていない）
export function archiveStatusLines(i: StatusIn): string[] {
  if (!i.settings) return [];
  const s = readArchiveStatus(i.file);
  const out: string[] = [];
  const procs = livePids(i.home, i.alive, i.holder);
  out.push(`保存庫：親 ${s ? PARENT[s.receiver.parent] : "不明"}${s && s.receiver.fails ? `（起動に ${s.receiver.fails} 回続けて失敗）` : ""}・動いているもの ${procs.length ? procs.join("・") : "なし"}`);
  if (s) {
    const p: Pos | null = s.inbox.pos;
    const age = i.now - s.at;
    out.push(
      `保存庫の新着：${INBOX[s.inbox.state]}${s.inbox.pid ? `（子 ${s.inbox.pid}）` : ""}・位置 ${p ? `rowid ${p.rowid}・events ${p.events}` : "まだ無い"}` +
        (s.inbox.failures ? `・${s.inbox.failures} 回続けて失敗（次は ${hm(s.inbox.resumeAt)}）` : "") +
        (!i.serverUp || age > 3 * 60_000 ? `（見回りの記録は ${hm(s.at)} のもの。サーバーが止まっている）` : ""),
    );
  }
  return out;
}
