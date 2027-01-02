// 秘書への直接の知らせ（bin/notify.ts --wait の中身）。DB の新着（messages の rowid が位置）を、次のどれかで知らせて終わる。
//   すぐ（夜・休みも同じ）：本文の全文（URL は除く）かメンション欄にユーザーの名前がある新着・ユーザー本人が送った新着・1 対 1 のチャットの新着・設定 urgentChats のチャットの新着・読む先が印を決めた知らせ（Source.fixedWhy）／収集役の異常（events.jsonl に秘書へ未送のもの）
//   まとめ：まとめ待ちの新着のうち、取り込んだ時刻（fetched_at）のあとに時計の区切り（業務時間は 15 分の倍数、それ以外は毎時 0 分。日本時間）が来ているものがあるとき。すぐが出るときは、まとめの残りも一緒に出る
// 位置（Pos）はサーバーが持つ（lib/inbox-proto.ts）。この中の処理は位置を受けて、知らせと次の位置を返す（ファイルに控えを書かない。本文・名前も控えない）
import { health, type HealthSource } from "./health.ts";
import { imageField } from "./image.ts";
import { jst as searchJst } from "./search.ts";
import type { Pos } from "./inbox-proto.ts";
import { DB_MARKER_KEY } from "./db.ts";
import { editsAfter, maxEditSeq, maxRowid, newsAfter, type NewsSource } from "./news.ts";
import type { ItemStore, NewsItem, Source } from "./source.ts";
import { appendEvent, readEvents, type AlertEvent } from "./state.ts";

const MIN = 60_000;
const H = 3600_000;
const JST = 9 * H;
// 知らせが読む先から使うのは、新着の読み・名前・リンク・「すぐ」の条件・止まっているとみなす長さ・読む間隔（読む先は Source のうち、これだけ見える）
export type NotifySource = NewsSource & HealthSource & Pick<Source, "urgentWhy" | "fixedWhy" | "intervalMs">;
// 知らせの決まり：ユーザー本人の呼び名と名前の正規表現（settings.json の userName・nameRe）と、読む先
export type NotifyCtx = { userName: string; nameRe: RegExp; sources: NotifySource[] };
export const makeNotifyCtx = (settings: { userName: string; nameRe: string }, sources: NotifySource[]): NotifyCtx => ({ userName: settings.userName, nameRe: new RegExp(settings.nameRe, "i"), sources });
const srcOf = (cx: NotifyCtx, key: string) => cx.sources.find((s) => s.key === key);

// ユーザーの名前（漢字・ひらがな・カタカナ・ローマ字など）。settings.json の nameRe（正規表現）
// 名前を本文から探すときは URL を除く（URL の中のアカウント名などに当たらないように）。URL は ASCII の続きまで（直後に空白なしで続く日本語は残す）
const URL_RE = /https?:\/\/[!-~]+/gi;
export const nameHit = (cx: NotifyCtx, it: Pick<NewsItem, "text" | "mentionsMe" | "fromMe">) => it.fromMe || it.mentionsMe || cx.nameRe.test(it.text.replace(URL_RE, " "));
// 「すぐ」にする条件。まず、読む先が印を決める知らせ（Source.fixedWhy。印ならその印で「すぐ」、false ならまとめ）。
// 次に、芯の条件（本人が送った・名前がある）を上から見て、最初に当たったものの印を知らせの頭に出す。
// 当たらなければ、読む先だけの条件（Source.urgentWhy）。どれにも当たらなければまとめ
export const urgentWhy = (cx: NotifyCtx, it: NewsItem): string | null => {
  const fixed = srcOf(cx, it.source)?.fixedWhy?.(it);
  if (fixed === false) return null;
  if (fixed) return fixed;
  if (it.fromMe) return `${cx.userName}が送信`;
  if (nameHit(cx, it)) return `${cx.userName}を含む`;
  return srcOf(cx, it.source)?.urgentWhy(it) ?? null;
};

export const MAX_PER_NOTICE = 100; // 1 通に行で出す新着の数（超えた分は件数だけ）

// ---- まとめを出す区切り ----

// t のあとの、最初の区切り（業務時間のうちは 15 分の倍数、それ以外は毎時 0 分。日本時間は 1 時間の区切りが UTC と同じ分なので、そのまま割ってよい）
export const nextBoundary = (t: number, isWork: (n: number) => boolean): number => {
  const step = isWork(t) ? 15 * MIN : H;
  return (Math.floor(t / step) + 1) * step;
};
// まとめ待ちの行のうち、取り込んだ時刻のあとに区切りが来ているものがあるか（前回の時刻は持たない。起こし直しても区切りを飛ばさない）
export const batchDue = (items: Pick<NewsItem, "fetchedAt" | "arrival">[], now: number, isWork: (n: number) => boolean): boolean =>
  items.some((it) => nextBoundary(it.fetchedAt ?? it.arrival, isWork) <= now);

// 止まっていた間に取り込んだ発言か（発言から取り込みまでが、読む間隔の 5 倍と 10 分の長いほう以上）。すぐのものには当てない
export const isCatchup = (it: Pick<NewsItem, "fetchedAt" | "arrival">, intervalMs: number): boolean =>
  it.fetchedAt !== undefined && it.fetchedAt - it.arrival >= Math.max(5 * intervalMs, 10 * MIN);

// ---- 知らせの文 ----

const jst = (ms: number) => new Date(ms).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false });
const head = (s: string, n: number) => {
  const t = s.replace(/\s+/g, " ").trim();
  return (t.length > n ? t.slice(0, n) + "…" : t) || "（本文なし）";
};

// 1 件 1 行：印｜読む先の名前｜場所の名前｜送り主｜時刻（JST。now を渡すと「（知らせまで N 秒）」を添える）｜本文の頭 150 字｜リンク｜archive_read に渡す source=読む先のキー place=場所の ID id=発言の ID［｜画像 N 枚：ID …］（画像があるときだけ末尾に付く。image.ts で開く）
export function noticeLine(cx: NotifyCtx, it: NewsItem, urgent: boolean, now?: number): string {
  return [urgent ? (urgentWhy(cx, it) ?? "すぐ") : "まとめ", srcOf(cx, it.source)?.label ?? it.source, it.placeName, it.sender || "（送り主不明）", searchJst(it.arrival) + (now === undefined ? "" : `（知らせまで ${Math.max(0, Math.round((now - (it.edited ?? it.arrival)) / 1000))} 秒）`),
    (it.edited === undefined ? "" : `（編集 ${jst(it.edited)}）`) + head(it.text, 150), it.url, `source=${it.source} place=${it.place} id=${it.id}`].join("｜") + imageField(it.rowid, it.images);
}

// 止まっていた間の新着のまとめ：読む先ごとの件数と範囲
export function catchupLines(cx: NotifyCtx, items: NewsItem[]): string[] {
  const by = new Map<string, NewsItem[]>();
  for (const it of items) by.set(it.source, [...(by.get(it.source) ?? []), it]);
  return [...by].map(([key, its]) => {
    const a = its.map((i) => i.arrival);
    return `止まっていた間に取り込んだ分：${srcOf(cx, key)?.label ?? key} ${its.length} 件（${jst(Math.min(...a))}〜${jst(Math.max(...a))}）。個別の行は出さない。要るときは archive_search で探して archive_read で読む`;
  });
}

// ---- 収集役の止まりの見張り ----

// 収集役そのものが止まっていないかを見て、1 分続いたら異常として書く（直ったら「直った」を書く）。downSince・collectorDown は位置（Pos）にも持つ。graceUntil・lastTick は子の中だけ
export type Watch = { downSince: number; collectorDown: boolean; graceUntil: number; lastTick: number };
export function watchCollector(cx: NotifyCtx, w: Watch, now: number, healthFn: (now: number) => ReturnType<typeof health> = (n) => health(cx.sources, n)) {
  if (now - w.lastTick > 2 * MIN) w.graceUntil = now + 5 * MIN; // PC が眠っていた
  w.lastTick = now;
  if (now <= w.graceUntil) return;
  const down = healthFn(now).stalled.find((s) => s.source === "collector");
  if (down) w.downSince ||= now;
  else w.downSince = 0;
  if (down && !w.collectorDown && now - w.downSince >= MIN) {
    appendEvent({ t: now, key: "all", kind: "collector_down", state: "open", msg: `収集役が止まっている（${down.min < 0 ? "一度も動いていない" : `${down.min} 分`}）。hisho status・hisho archive health で受信機（supervise.ts）の状態を確かめる`, source: "watch" });
    w.collectorDown = true;
  } else if (!down && w.collectorDown) {
    appendEvent({ t: now, key: "all", kind: "collector_down", state: "resolved", msg: "収集役が動き出した", source: "watch" });
    w.collectorDown = false;
  }
}

const STATE = { open: "異常", resolved: "直った", once: "知らせ" } as const;
// 秘書に送っていない異常の行（events.jsonl の from 行目から）。total は今の行の数（出したら位置をここまで進める）。ファイルが from より短くなっていたら（作り直された）、最初から読む
export function takeEvents(cx: NotifyCtx, from: number, read: () => AlertEvent[] = readEvents): { lines: string[]; total: number } {
  const ev = read();
  const start = ev.length < from ? 0 : from;
  const lines = ev.slice(start).map((e) => `[${STATE[e.state] ?? e.state}] ${jst(e.t)} ${srcOf(cx, e.key)?.label ?? "全体"} ${e.kind}：${e.msg}${e.chats?.length ? `（チャット ${e.chats.length}）` : ""}`);
  return { lines, total: ev.length };
}

// ---- 位置の決め方 ----

export const dbMarker = (db: ItemStore): string | null => db.getMeta("", DB_MARKER_KEY);

// 位置が無いときの最初の位置：今までの控え（notify-state.json）の最も古い読みの時刻の 30 分前より後に取り込まれ、知らせ済みでない、最小の rowid の手前（抜けなし。二重はありうる）。控えが無ければ 20 分前から
export type OldState = { cursor?: Record<string, number>; known?: Record<string, number> } | null;
export function initialRowid(db: ItemStore, old: OldState, now: number): number {
  const cursors = Object.values(old?.cursor ?? {}).filter((n) => typeof n === "number");
  const t0 = (cursors.length ? Math.min(...cursors) : now - 20 * MIN) - 30 * MIN;
  const known = old?.known ?? {};
  const rows = db.query("SELECT rowid, source, place, id FROM messages WHERE fetched_at>=? AND deleted=0 ORDER BY rowid", [t0]) as { rowid: number; source: string; place: string; id: string }[];
  const first = rows.find((r) => !(`${r.source}|${r.place}|${r.id}` in known));
  return first ? Number(first.rowid) - 1 : maxRowid(db);
}

export type ResolveIn = { after?: number; edit?: number; marker?: string; events?: number; downSince?: number; down?: boolean };
export type ResolveEnv = { old: OldState; acked: number; collectorDown: boolean };
// 子へ渡された位置を、今の DB に合わせて確かめる。note：出すべき一言（DB が作り直されていた）
export function resolvePos(db: ItemStore, a: ResolveIn, now: number, env: ResolveEnv): { pos: Pos; note: string | null } {
  const marker = dbMarker(db);
  const max = maxRowid(db);
  const maxEdit = maxEditSeq(db); // 編集の位置が無い・DB が作り直されたときはここから（過去の編集をまとめて知らせ直さない）
  if (a.after === undefined || a.marker === undefined)
    return { pos: { rowid: initialRowid(db, env.old, now), edit: maxEdit, marker: marker ?? "", events: env.acked, downSince: 0, collectorDown: env.collectorDown }, note: null };
  const pos: Pos = { rowid: a.after, edit: Math.min(a.edit ?? maxEdit, maxEdit), marker: a.marker, events: a.events ?? 0, downSince: a.downSince ?? 0, collectorDown: a.down ?? false };
  // 印のない古い DB（まだ収集役が印を書いていない）は比べない。書かれたら、その印を取り入れる
  if (marker !== null && pos.marker !== "" && pos.marker !== marker)
    return { pos: { ...pos, rowid: max, edit: maxEdit, marker }, note: "保存庫の DB が作り直されていた（印が違う）。新着は今の位置から数える。前の DB にあった分の知らせは出ない" };
  if (marker !== null) pos.marker = marker;
  if (pos.rowid > max) pos.rowid = max;
  return { pos, note: null };
}

// ---- 待ち受けの 1 回分（bin/notify.ts の loop の中身。試験できるよう関数に出した） ----

// 読む道具の持ち物（DB・知らせの決まり）
export type NotifyRun = { db: ItemStore; cx: NotifyCtx };
export type StepOpts = { isWork: (n: number) => boolean; health?: (now: number) => ReturnType<typeof health> };
export type Step = { out: { text: string; next: Pos } | null; idle: Pos };
// out：出して終わるときの知らせと次の位置（null は待ち続ける）。idle：何も出さずに時間切れで終わるときの位置（新着のない所まで進める）。失敗は投げる（呼ぶ側が一言出して終わる）
export function stepNotify(run: NotifyRun, pos: Pos, w: Watch, now: number, o: StepOpts): Step {
  const { cx, db } = run;
  watchCollector(cx, w, now, o.health);
  const upto = maxRowid(db);
  const uptoEdit = maxEditSeq(db);
  const fresh = cx.sources.flatMap((s) => newsAfter(db, s, pos.rowid, upto));
  // 知らせ済み（rowid が位置以下）の発言の編集。知らせ前の発言は新着として出る
  const edits = cx.sources.flatMap((s) => editsAfter(db, s, pos.edit ?? 0, uptoEdit)).filter((it) => (it.rowid ?? 0) <= pos.rowid);
  const items = [...fresh, ...edits].sort((a, b) => (a.rowid ?? 0) - (b.rowid ?? 0));
  const urgent = items.filter((it) => urgentWhy(cx, it));
  const rest = items.filter((it) => !urgentWhy(cx, it));
  const watchPos = { downSince: w.downSince, collectorDown: w.collectorDown };
  const idle: Pos = { ...pos, ...watchPos, rowid: fresh.length ? (fresh[0].rowid ?? 1) - 1 : Math.max(pos.rowid, upto), edit: edits.length ? (pos.edit ?? 0) : uptoEdit };
  const send = urgent.length > 0 || batchDue(rest, now, o.isWork);
  const ev = takeEvents(cx, pos.events);
  if (!send && !ev.lines.length) return { out: null, idle };
  // 行で出すもの：すぐを先に、100 件まで。まとめの側は、止まっていた間に取り込んだ分を件数のまとめにする
  const normal = rest.filter((it) => !isCatchup(it, srcOf(cx, it.source)?.intervalMs ?? 0));
  const caught = rest.filter((it) => !normal.includes(it));
  const lined = send ? [...urgent, ...normal] : [];
  const shown = lined.slice(0, MAX_PER_NOTICE);
  const over = lined.slice(MAX_PER_NOTICE);
  const overUrgent = over.filter((it) => urgentWhy(cx, it)).length;
  const lines = shown.map((it) => noticeLine(cx, it, urgent.includes(it), now));
  if (over.length) lines.push(`ほか ${over.length} 件（すぐ ${overUrgent}・まとめ ${over.length - overUrgent}）は件数だけ。要るときは archive_search で探して archive_read で読む`);
  if (send && caught.length) lines.push(...catchupLines(cx, caught));
  const n = send ? `すぐ ${urgent.length}・まとめ ${rest.length}` : "新着なし";
  const text = [`保存庫の知らせ：${n}・異常 ${ev.lines.length}`, ...ev.lines, ...lines].join("\n");
  // 次の位置：行を出したときだけ rowid を進める（まとめ待ちを残して進めない）。events は出した分だけ
  const next: Pos = { ...pos, ...watchPos, events: ev.total, rowid: send ? upto : idle.rowid, edit: send ? uptoEdit : idle.edit };
  return { out: { text, next }, idle };
}
