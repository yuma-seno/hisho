// リマインドの見回り（lib/remind/patrol.ts）の本物の口：1 分ごとに tick を呼ぶ。届け先は会話（控えに入れない配送）・異常は alerts・宛先の有無は agents。
// 始めるのは起動の最後（古いサーバーが止まったあと。サーバーは同時に 1 つだけで、先に動いている間は runServer が先へ進まない）
import { existsSync } from "node:fs";
import { agents } from "../app/agents.ts";
import { desk } from "../app/desk-instance.ts";
import { readPos } from "../app/inbox.ts";
import { paused } from "../app/pause.ts";
import { INBOX_FILE } from "../app/paths.ts";
import { notify, type DeliverOpts } from "../app/session.ts";
import { workLine } from "../app/work.ts";
import { DB_MARKER_KEY, openReaderDb } from "../archive/lib/db.ts";
import { maxRowid } from "../archive/lib/news.ts";
import { DB_PATH, SETTINGS_PATH } from "../archive/lib/paths.ts";
import { isDue } from "../core/desk-types.ts";
import { log } from "../core/util.ts";
import { createPatrol, type PatrolDeps } from "../remind/patrol.ts";
import { remindFile, SECRETARY } from "../remind/store.ts";
import { alerts } from "./alerts-instance.ts";

// 本物の口（試験は差し替える）
export type RemindIo = {
  notify(to: string, text: string, o?: DeliverOpts): unknown;
  has(agent: string): boolean;
  alerts: { raise(key: string, msg: string): boolean; resolve(key: string, msg?: string): boolean };
  paused?(): boolean; // 全エージェント停止中（Web 画面から）。見回りは届けの試行ごと飛ばす
};
export const realRemindIo: RemindIo = { notify, has: (a) => agents.has(a), alerts, paused };

// 「変化なし」の材料は、エンジンが見える 2 つの信号だけ：保存庫のまだ届けていない新着と、机の期限。分からないものは「変化あり」に倒す（飛ばさない）
export type QuietSources = {
  pending: () => number | null; // 秘書へまだ届けていない新着の数。分からなければ null
  due: () => boolean; // 開いている葉に、期限が今日までのものがあるか
};
// 2 つとも「変化なし」と言ったときだけ true（pending が分からなければ、飛ばさない）
export const quietOf = (s: QuietSources): (() => boolean) => () => s.pending() === 0 && !s.due();

// 位置（data/inbox.json の rowid）と DB の最大 rowid の差＝まだ秘書へ届けていない新着の数。
// 位置が無い・DB の印が違う（作り直された）ときは分からない（null）。印の無い古い DB・位置は比べない（新着を読む側の resolvePos と同じ）
export function pendingOf(a: { pos: { rowid: number; marker: string } | null; max: number; marker: string | null }): number | null {
  if (!a.pos) return null;
  if (a.marker !== null && a.pos.marker !== "" && a.marker !== a.pos.marker) return null;
  return Math.max(0, a.max - a.pos.rowid);
}

// 保存庫の DB を読み取り専用で開いて、最大 rowid と印を読む。開けない（無い・壊れている・新しい版）ときは null
function readStore(): { max: number; marker: string | null } | null {
  let db: ReturnType<typeof openReaderDb>;
  try {
    db = openReaderDb();
  } catch {
    return null;
  }
  try {
    return { max: maxRowid(db), marker: db.getMeta("", DB_MARKER_KEY) };
  } catch {
    return null;
  } finally {
    db.close();
  }
}

// 日本時間の今日（YYYY-MM-DD）
const todayJst = (now: number) => new Date(now + 9 * 3_600_000).toISOString().slice(0, 10);
// 済んでいない葉に、期限が今日までのものがあるか（期限は日付だけ。読めない値は見ない）
export function dueToday(items: { due?: string; doneAt?: string }[], now: number): boolean {
  const day = todayJst(now);
  return items.some((x) => !x.doneAt && isDue(x.due) && x.due <= day);
}

// 本物の材料。保存庫を使っていない PC では pending が null（＝飛ばさない。従来どおり鳴る）
export const realQuietSources = (): QuietSources => ({
  pending: () => {
    if (!existsSync(SETTINGS_PATH)) return null;
    const store = readStore();
    return store ? pendingOf({ pos: readPos(INBOX_FILE), ...store }) : null;
  },
  due: () => dueToday(desk.nodes.filter((x) => !desk.nodes.some((c) => c.in === x.id)), Date.now()),
});

// 見回りの組み立て。守る点（試験で確かめる）：渡しは取り込み（onSettled）まで決着しない（ng のときは表に「鳴った」を書かない）・控えに入れない配送（volatile）・異常は remind: の鍵で上げ下げ
export function remindDeps(io: RemindIo, sources: QuietSources = realQuietSources()): PatrolDeps {
  return {
    file: remindFile(),
    now: Date.now,
    has: io.has,
    // 取り込まれたら true。届けられなかった（ng）ときは false（表に「鳴った」を書かず、次の見回りで出し直す）
    deliver: (to, text) => new Promise<boolean>((res) => io.notify(to, text, { volatile: true, onSettled: res })),
    alert: (key, on, text) => void (on ? io.alerts.raise(`remind:${key}`, text) : io.alerts.resolve(`remind:${key}`, text)),
    status: (to) => (to === SECRETARY ? workLine() : undefined),
    paused: io.paused,
    quiet: quietOf(sources),
    log,
  };
}

export function startRemindPatrol(io: RemindIo = realRemindIo): void {
  const patrol = createPatrol(remindDeps(io));
  const next = () => 60_000 - (Date.now() % 60_000) + 300; // 分の頭のすぐあと（間隔の規則の区切りの分を、その分のうちに見るため）
  const loop = () => {
    patrol.tick().catch((e) => log(`[リマインド] 見回りで例外: ${String(e).slice(0, 200)}`));
    setTimeout(loop, next());
  };
  setTimeout(loop, next());
}
