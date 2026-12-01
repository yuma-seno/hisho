// 状態（status.json）と異常の記録（events.jsonl）。どちらも時刻・件数・異常の種類・チャットの ID だけで、本文・名前は書かない
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { CURSOR_PATH, EVENTS_PATH, STATUS_PATH, type SourceKey } from "./paths.ts";
import type { SourceAlerts, SourceStatus } from "./source.ts";

export type { SourceStatus };

export type Status = {
  pid: number;
  started_at: number;
  updated_at: number; // 収集役の生存の印（回るたびに書く）
  busy_until?: number; // DB を開く間（上げる移行の前の控えは同期で、そのあいだ updated_at を書き直せない）だけ付く、「この時刻までは古くても止まっていない」の上限。開けたら消す
  sources: Partial<Record<SourceKey, SourceStatus>>; // 読む先（取り込み口）ごとの状態。キーは設定の sources のキー
  open: Record<string, { since: number; msg: string }>; // 開いている異常（読む先の key:kind）
};
export type AlertEvent = {
  t: number;
  key: SourceKey | "all"; // 読む先の key
  kind: string;
  state: "open" | "resolved" | "once";
  msg: string;
  chats?: string[];
  source?: "collector" | "supervise" | "watch" | "reconcile" | "test";
};

export function writeJson(path: string, v: unknown) {
  mkdirSync(dirname(path), { recursive: true });
  const tmp = `${path}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(v, null, 1));
  renameSync(tmp, path);
}
export function readJson<T>(path: string): T | null {
  try {
    return JSON.parse(readFileSync(path, "utf8")) as T;
  } catch {
    return null;
  }
}
export const readStatus = (): Status | null => readJson<Status>(STATUS_PATH);

export function appendEvent(e: AlertEvent) {
  mkdirSync(dirname(EVENTS_PATH), { recursive: true });
  appendFileSync(EVENTS_PATH, JSON.stringify(e) + "\n");
}
export function readEvents(): AlertEvent[] {
  if (!existsSync(EVENTS_PATH)) return [];
  return readFileSync(EVENTS_PATH, "utf8")
    .split("\n")
    .filter(Boolean)
    .map((l) => { try { return JSON.parse(l) as AlertEvent; } catch { return { t: 0, key: "all", kind: "broken", state: "once", msg: "events.jsonl の読めない行" } as AlertEvent; } });
}
// 秘書に送り終えた行数
export const ackedCount = () => readJson<{ acked: number }>(CURSOR_PATH)?.acked ?? 0;
export const setAcked = (n: number) => writeJson(CURSOR_PATH, { acked: n, at: Date.now() });

// 同じ異常は開いたときに 1 回だけ記録し、直ったら「直った」を 1 回記録する
export class Alerts {
  constructor(private status: Status, private now: () => number = Date.now) {}
  isOpen(key: SourceKey | "all", kind: string) {
    return `${key}:${kind}` in this.status.open;
  }
  raise(key: SourceKey | "all", kind: string, msg: string, chats?: string[]) {
    const k = `${key}:${kind}`;
    if (k in this.status.open) return;
    this.status.open[k] = { since: this.now(), msg };
    appendEvent({ t: this.now(), key, kind, state: "open", msg, chats: chats?.slice(0, 20), source: "collector" });
  }
  resolve(key: SourceKey | "all", kind: string, msg = "直った") {
    const k = `${key}:${kind}`;
    if (!(k in this.status.open)) return;
    delete this.status.open[k];
    appendEvent({ t: this.now(), key, kind, state: "resolved", msg, source: "collector" });
  }
  // 設定から消えた読む先の異常・状態を片づける（消えた読む先は読まれず、開いた異常が閉じないまま残るため）。"all" の異常は残す
  dropRemoved(keys: string[]) {
    for (const k of Object.keys(this.status.open)) {
      const i = k.lastIndexOf(":");
      const key = k.slice(0, i);
      if (key !== "all" && !keys.includes(key)) this.resolve(key, k.slice(i + 1), "設定から消えた");
    }
    for (const key of Object.keys(this.status.sources)) if (!keys.includes(key)) delete this.status.sources[key];
  }
  once(key: SourceKey | "all", kind: string, msg: string, chats?: string[]) {
    appendEvent({ t: this.now(), key, kind, state: "once", msg, chats: chats?.slice(0, 20), source: "collector" });
  }
  // 読む先 1 つぶんの出し入れ（取り込み口と health は、自分の key を意識せずにこれを使う）
  forSource(key: SourceKey): SourceAlerts {
    return {
      open: (kind, msg, places) => this.raise(key, kind, msg, places),
      close: (kind) => this.resolve(key, kind),
      once: (kind, msg, places) => this.once(key, kind, msg, places),
      isOpen: (kind) => this.isOpen(key, kind),
    };
  }
}
