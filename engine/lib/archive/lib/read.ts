// 保存庫を読む（PC の中だけで引く）。archive_read の道具と hisho archive read（bin/read.ts）が同じものを呼ぶ。
// 場所の ID と、起点（発言の ID か、日本時間の時刻）から、前後の発言を時刻順に、本文を全文で返す。件数は前後を合わせた数（起点を含む。1〜50、既定 10）。
// 片側が足りなければ、もう片側で件数を埋める。場所・時刻・本文だけで組み、読む先に固有の形（スレッドなど）は持ち込まない。
// 入力が悪いときは SearchError を投げる（message は利用者に見せてよい文）
import { loadAdapters, readerSources } from "../adapters/registry.ts";
import { openReaderDb, type Db } from "./db.ts";
import { imageField, imageId } from "./image.ts";
import { loadSettings } from "./paths.ts";
import { SearchError, jst } from "./search.ts";
import type { Source } from "./source.ts";

export type ReadQuery = {
  place?: string; // 場所の ID
  source?: string; // 読む先のキー（省くと、全読む先から場所の ID で引く）
  at?: string; // YYYY-MM-DD HH:MM（日本時間）。その分の発言か、その時刻より前で一番新しい発言が起点（それより前に無ければ最初の発言）
  id?: string; // 起点の発言の ID
  count?: number; // 1〜50（既定 10）
};
export type ReadItem = { id: string; time: string; from: string; text: string; pivot: boolean; images: number; imageIds: string[]; imageNote: string };
export type ReadResult = { source: string; place: string; placeName: string; items: ReadItem[] };

export const READ_USAGE = "使い方：archive_read --place <場所の ID> (--id <発言の ID> | --at \"YYYY-MM-DD HH:MM\") [--source <読む先のキー>] [--count 10]";
const DEFAULT_COUNT = 10;
const MAX_COUNT = 50;

// コマンドの引数から（bin/read.ts）
export function parseReadArgs(argv: string[]): ReadQuery {
  const flags = new Map<string, string>();
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (!a.startsWith("--")) throw new SearchError(READ_USAGE);
    flags.set(a.slice(2), argv[++i] ?? "");
  }
  for (const k of flags.keys()) if (!["place", "source", "at", "id", "count"].includes(k)) throw new SearchError(`--${k} は使えない\n${READ_USAGE}`);
  const g = (k: string) => flags.get(k) || undefined;
  return { place: g("place"), source: g("source"), at: g("at"), id: g("id"), count: flags.has("count") ? Number(flags.get("count")) : undefined };
}

const AT_RE = /^(\d{4}-\d{2}-\d{2}) (\d{1,2}):(\d{2})$/;
function atMs(s: string): number {
  const m = AT_RE.exec(s.trim());
  const t = m ? Date.parse(`${m[1]}T${m[2]!.padStart(2, "0")}:${m[3]}:00+09:00`) : NaN;
  if (!Number.isFinite(t)) throw new SearchError(`時刻が読めない：${s}（YYYY-MM-DD HH:MM、日本時間）`);
  return t;
}

// 読む。db・sources は試験で差し込む（省くと本物の保存庫を読み取り専用で開く）
export async function archiveRead(q: ReadQuery, env: { db?: Db; sources?: Source[] } = {}): Promise<ReadResult> {
  if (!q.place) throw new SearchError(READ_USAGE);
  if (!q.id === !q.at) throw new SearchError(`起点は発言の ID（id）か時刻（at）のどちらか 1 つ\n${READ_USAGE}`);
  const count = q.count ?? DEFAULT_COUNT;
  if (!Number.isInteger(count) || count < 1 || count > MAX_COUNT) throw new SearchError(`件数（count）は 1〜${MAX_COUNT} の整数`);
  const at = q.at ? atMs(q.at) + 59_999 : null; // 分の終わりまで（その分の発言を含める）

  const db = env.db ?? openReaderDb();
  try {
    const sources = new Map((env.sources ?? readerSources(await loadAdapters(), db, loadSettings())).map((s) => [s.key, s]));
    const keys = (db.db.query("SELECT DISTINCT source FROM messages WHERE place=? AND deleted=0").all(q.place) as { source: string }[]).map((r) => r.source);
    if (q.source && !keys.includes(q.source)) throw new SearchError(`場所 ${q.place} の発言が、読む先 ${q.source} に見つからない`);
    if (!keys.length) throw new SearchError(`場所 ${q.place} の発言が見つからない`);
    if (!q.source && keys.length > 1) throw new SearchError(`場所 ${q.place} は複数の読む先にある。source で選ぶ（${keys.join("・")}）`);
    const source = q.source ?? keys[0]!;

    const base = "m.source=? AND m.place=? AND m.deleted=0 AND (m.text<>'' OR m.raw IS NOT NULL)";
    const pivot = (q.id
      ? db.db.query("SELECT m.rowid, m.arrival_ms FROM messages m WHERE m.source=? AND m.place=? AND m.id=? AND m.deleted=0").get(source, q.place, q.id)
      : (db.db.query(`SELECT m.rowid, m.arrival_ms FROM messages m WHERE ${base} AND m.arrival_ms<=? ORDER BY m.arrival_ms DESC, m.rowid DESC LIMIT 1`).get(source, q.place, at!) ??
        db.db.query(`SELECT m.rowid, m.arrival_ms FROM messages m WHERE ${base} ORDER BY m.arrival_ms, m.rowid LIMIT 1`).get(source, q.place))) as { rowid: number; arrival_ms: number } | null;
    if (!pivot) throw new SearchError(`発言が見つからない：${q.id ?? q.at}`);

    const cols = "m.rowid, m.id, m.arrival_ms, m.sender_name, m.text";
    const side = (cmp: string, order: string) =>
      db.db.query(`SELECT ${cols} FROM messages m WHERE ${base} AND (m.arrival_ms ${cmp} ? OR (m.arrival_ms = ? AND m.rowid ${cmp} ?)) ORDER BY m.arrival_ms ${order}, m.rowid ${order} LIMIT ?`)
        .all(source, q.place, pivot.arrival_ms, pivot.arrival_ms, pivot.rowid, count - 1) as any[];
    const before = side("<", "DESC"), after = side(">", "ASC");
    const wantBefore = Math.floor((count - 1) / 2);
    let b = Math.min(wantBefore, before.length);
    let a = Math.min(count - 1 - wantBefore, after.length);
    const spare = count - 1 - b - a; // 足りなかった側の分を、残っている側で埋める
    b += Math.min(spare, before.length - b);
    a += Math.min(count - 1 - b - a, after.length - a);
    const self = db.db.query(`SELECT ${cols} FROM messages m WHERE m.rowid=?`).get(pivot.rowid) as any;
    const rows = [...before.slice(0, b).reverse(), self, ...after.slice(0, a)];

    const src = sources.get(source);
    const rawOf = db.db.query("SELECT raw FROM messages WHERE rowid=?");
    const items: ReadItem[] = rows.map((r) => {
      const images = src?.images?.(((rawOf.get(r.rowid) as any)?.raw as string | null) ?? null).length ?? 0;
      return {
        id: r.id,
        time: jst(r.arrival_ms),
        from: r.sender_name ?? "",
        text: r.text,
        pivot: r.rowid === pivot.rowid,
        images,
        imageIds: Array.from({ length: images }, (_, i) => imageId(r.rowid, i + 1)),
        imageNote: imageField(r.rowid, images),
      };
    });
    return { source, place: q.place, placeName: src?.placeName(q.place) ?? q.place, items };
  } finally {
    if (!env.db) db.close();
  }
}

// 人が読む形：先頭に場所、1 件ごとに「時刻｜送り主｜id」の行と、全文（字下げ）、画像の行
export function formatRead(r: ReadResult): string[] {
  const out = [`${r.placeName}（source=${r.source} place=${r.place}）`];
  for (const it of r.items) {
    out.push(`${it.time}｜${it.from}｜id=${it.id}${it.pivot ? "｜起点" : ""}`);
    out.push(...(it.text || "（本文なし）").split("\n").map((l) => `  ${l}`));
    if (it.imageNote) out.push(`  ${it.imageNote.replace(/^｜/, "")}`);
  }
  out.push(`${r.items.length} 件（時刻順。画像は hisho archive image <ID> で開く）`);
  return out;
}
