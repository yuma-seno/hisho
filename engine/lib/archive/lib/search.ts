// 保存庫の検索（PC の中だけで引く）。archive_search の道具と hisho archive search（bin/search.ts）が同じものを呼ぶ。
// 語はすべて含むもの（AND）。全角・半角、大文字・小文字はそろえて引く。3 文字以上の語は全文検索の索引、2 文字以下は全件をなめる。
// 語を省いて from だけを付けると、その送り主の新しい発言を並べる。re：JavaScript の正規表現で本文（元のまま）を引く（索引は使えない。ほかで絞らないと全件をなめて数秒かかる）。
// 画像だけの発言（本文なし）も出す（本文は「（本文なし）」）。画像は hisho archive image <ID> で開く。語で引くときは本文を引くので、画像だけの発言は語を省いた引き方で出る
// 抜粋は 120 字まで。全文と前後の発言は archive_read（lib/read.ts）で開く。結果の 1 件に出す time・source・place・id は、そのまま archive_read に渡せる
// 入力が悪いときは SearchError を投げる（message は利用者に見せてよい文）
import { loadAdapters, readerSources } from "../adapters/registry.ts";
import { openReaderDb, type Db } from "./db.ts";
import { imageField, imageId } from "./image.ts";
import { loadSettings } from "./paths.ts";
import type { Source } from "./source.ts";
import { normalize } from "./text.ts";

export class SearchError extends Error {}

export type SearchQuery = {
  terms?: string[]; // 語（空白で分けてもよい）
  re?: string;
  source?: string; // 読む先のキー
  from?: string; // 送り主の名前の一部
  since?: string; // YYYY-MM-DD（日本時間）
  until?: string;
  limit?: number; // 1〜500（既定 20）
};
export type Hit = { time: string; source: string; label: string; chat: string; from: string; snippet: string; link: string; place: string; id: string; images: number; imageIds: string[]; imageNote: string };
export type SearchResult = { hits: Hit[]; limit: number };

export const USAGE = "使い方：archive_search <語…> [--source <読む先のキー>] [--from 名前] [--since YYYY-MM-DD] [--until YYYY-MM-DD] [--limit 20] [--json] [--re 正規表現]";

// コマンドの引数から（bin/search.ts）。--json は印だけ返す
export function parseSearchArgs(argv: string[]): { q: SearchQuery; json: boolean } {
  const flags = new Map<string, string>();
  const words: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    if (a === "--json") flags.set("json", "1");
    else if (a.startsWith("--")) flags.set(a.slice(2), argv[++i] ?? "");
    else words.push(a);
  }
  // 前の名前の --tenant・--chat と、外した --place は、黙って全件を引かないよう断る
  if (flags.has("tenant")) throw new SearchError("--tenant は使えない（--source に替わった）");
  for (const gone of ["chat", "place"]) if (flags.has(gone)) throw new SearchError(`--${gone} は使えない（場所を開くのは archive_read）`);
  const g = (k: string) => (flags.has(k) ? flags.get(k) : undefined);
  const limit = flags.has("limit") ? Number(flags.get("limit")) : undefined;
  return { q: { terms: words, re: g("re"), source: g("source") || undefined, from: g("from") || undefined, since: g("since"), until: g("until"), limit }, json: flags.has("json") };
}

const day = (s: string | undefined, end = false): number | null => {
  if (!s) return null;
  const t = Date.parse(`${s}T${end ? "23:59:59.999" : "00:00:00"}+09:00`);
  if (!Number.isFinite(t)) throw new SearchError(`日付が読めない：${s}`);
  return t;
};
// 日本時間の YYYY-MM-DD HH:MM（0 埋め。archive_read の at にそのまま渡せる）
export const jst = (ms: number) => new Date(ms + 9 * 3_600_000).toISOString().slice(0, 16).replace("T", " ");

// 引く。db・sources は試験で差し込む（省くと本物の保存庫を読み取り専用で開き、設定と部品（同梱とワークスペースの receivers/adapters）から読む先を作る）
export async function archiveSearch(q: SearchQuery, env: { db?: Db; sources?: Source[] } = {}): Promise<SearchResult> {
  const terms = (q.terms ?? []).flatMap((w) => normalize(w).split(/\s+/)).filter(Boolean);
  let re: RegExp | null = null;
  if (q.re !== undefined) {
    try {
      re = new RegExp(q.re, "iu");
    } catch (e) {
      throw new SearchError(`正規表現が読めない：${(e as Error).message}`);
    }
  }
  if (!terms.length && !re && !q.from) throw new SearchError(USAGE);
  const since = day(q.since), until = day(q.until, true);
  const limit = Math.max(1, Math.min(500, Number(q.limit ?? 20) || 20));

  const db = env.db ?? openReaderDb();
  try {
    const sources = new Map((env.sources ?? readerSources(await loadAdapters(), db, loadSettings())).map((s) => [s.key, s]));
    // 本文がない行は、画像があるものだけ残す（SQL は raw のある行まで通し、画像の数は下で Source に数えさせる。画像の見つけ方は読む先ごとに違うので、核は raw の中身を見ない）
    const where = ["m.deleted=0", "(m.text<>'' OR m.raw IS NOT NULL)"];
    const params: (string | number)[] = [];
    const long = terms.filter((t) => [...t].length >= 3);
    const short = terms.filter((t) => [...t].length < 3);
    if (long.length) {
      where.push("m.rowid IN (SELECT rowid FROM messages_fts WHERE messages_fts MATCH ?)");
      params.push(long.map((t) => `"${t.replaceAll('"', '""')}"`).join(" AND "));
    }
    for (const t of short) {
      where.push("m.norm LIKE ? ESCAPE '\\'");
      params.push(`%${t.replace(/[\\%_]/g, (c) => "\\" + c)}%`);
    }
    if (q.source) { where.push("m.source=?"); params.push(q.source); }
    if (q.from) { where.push("m.sender_name LIKE ?"); params.push(`%${q.from}%`); }
    if (since) { where.push("m.arrival_ms>=?"); params.push(since); }
    if (until) { where.push("m.arrival_ms<=?"); params.push(until); }
    // 並べ替えには rowid と時刻だけを持たせる（raw は大きいので、全件の並べ替えに連れて行かない）。本文・raw は rowid で引く
    const stmt = db.db.query(`SELECT m.rowid AS rowid FROM messages m WHERE ${where.join(" AND ")} ORDER BY m.arrival_ms DESC`);
    const detail = db.db.query("SELECT m.rowid, m.source, m.place, m.id, m.arrival_ms, m.sender, m.sender_name, m.text, m.norm FROM messages m WHERE m.rowid=?");
    const rawOf = db.db.query("SELECT raw FROM messages WHERE rowid=?");
    const rows: any[] = [];
    // 画像の数。raw は、数えるときだけ引く（本文のない行の見極めと、選んだ行）
    const imagesOf = (r: any): number => (r.images ??= sources.get(r.source)?.images?.(((rawOf.get(r.rowid) as any)?.raw as string | null) ?? null).length ?? 0);
    for (const k of stmt.iterate(...params) as Iterable<{ rowid: number }>) {
      const r = detail.get(k.rowid) as any;
      if (!r.text && !imagesOf(r)) continue; // 本文も画像もない行は出さない（本文のある行の画像は、選んだあとで数える）
      if (re && !re.test(r.text)) continue;
      rows.push(r);
      if (rows.length >= limit) break;
    }
    const snippet = (text: string, norm: string): string => {
      const reHit = re ? text.search(re) : -1;
      const src = reHit >= 0 || text.length === norm.length ? text : norm;
      const hit = reHit >= 0 ? reHit : terms.map((t) => norm.indexOf(t)).filter((i) => i >= 0).sort((a, b) => a - b)[0] ?? 0;
      const from = Math.max(0, hit - 40);
      const s = src.slice(from, from + 120).replace(/\s+/g, " ").trim();
      return `${from > 0 ? "…" : ""}${s}${from + 120 < src.length ? "…" : ""}`;
    };
    // 場所の名前とリンクは、読む先が決める（設定にない読む先の発言は、ID のまま）
    const view = (src: string, place: string, id: string): { name: string; link: string } => {
      const s = sources.get(src);
      return s ? (s.searchView?.(place, id) ?? { name: s.placeName(place), link: s.link(place, id) }) : { name: place, link: "" };
    };
    const hits: Hit[] = rows.map((r) => ({
      time: jst(r.arrival_ms),
      source: r.source,
      label: sources.get(r.source)?.label ?? r.source,
      chat: view(r.source, r.place, r.id).name,
      from: r.sender_name ?? "",
      snippet: snippet(r.text, r.norm) || "（本文なし）",
      link: view(r.source, r.place, r.id).link,
      place: r.place,
      id: r.id,
      images: imagesOf(r),
      imageIds: Array.from({ length: imagesOf(r) }, (_, i) => imageId(r.rowid, i + 1)),
      imageNote: imageField(r.rowid, imagesOf(r)),
    }));
    return { hits, limit };
  } finally {
    if (!env.db) db.close();
  }
}

// 人が読む形（1 件 3 行。3 行目の source・place・id が archive_read への渡し先＋件数の行）。--json は hits から imageNote を除いたもの
export function formatHits(r: SearchResult): string[] {
  const out = r.hits.map((h) => `${h.time}｜${h.label}｜${h.chat}｜${h.from}\n  ${h.snippet}\n  source=${h.source} place=${h.place} id=${h.id}${h.link ? ` ${h.link}` : ""}${h.imageNote ? ` ${h.imageNote}` : ""}`); // リンクの直後に｜が続くと自動リンクが巻き込むので、空白を置く
  out.push(`${r.hits.length} 件（新しい順${r.hits.length === r.limit ? `。もっと見るなら --limit ${r.limit * 2}` : ""}）`);
  return out;
}
export const hitsJson = (r: SearchResult): string => JSON.stringify(r.hits.map(({ imageNote, ...h }) => h), null, 1);
