// チャットの検索（言葉・日時の範囲）。画面の chatSearch の答えを作る。机の状態は持たず、メッセージの並びを受け取る。
// 言葉は大文字小文字・全角半角の違いを見ない（NFKC＋小文字にそろえて比べる）。空白で区切った言葉は、全部が入っているものを返す。
// 日時は、画面が瞬間（ISO。例 2026-11-25T15:00:00.000Z）にして送る。範囲は [from, to)（日付だけの終わりを翌日の 0 時にするなどは画面の側）。結果は新しい順に CAP 件まで。
import { unlink } from "../../public/js/md-link-logic.js";
import type { Message } from "./desk-types.ts";

export const SEARCH_CAP = 100;
const SNIP_BEFORE = 24; // 一致の前に出す文字数
const SNIP_AFTER = 60; // 一致の後ろに出す文字数

export type SearchHit = {
  id: string;
  ts: string;
  by: string;
  snippet: string; // 元の文の一部（改行は空白に替える。1 字ずつなので位置は変わらない）
  marks: [number, number][]; // snippet の中の、言葉が当たった範囲（開始, 終わり）
};
export type SearchResult = { items: SearchHit[]; total: number; capped: boolean };

const norm = (s: string) => s.normalize("NFKC").toLowerCase();

// 期間 [from, to)（ミリ秒）。空なら無制限。画面が送る ISO（toISOString の形）だけを受ける。形が違えば断る
const ISO_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
const instantOf = (s: string) => {
  const ms = ISO_RE.test(s) ? Date.parse(s) : NaN;
  return !isNaN(ms) && new Date(ms).toISOString() === s ? ms : NaN; // 2 月 30 日などは、読み替えられて同じ文字に戻らないので分かる
};
export function rangeOf(from?: string, to?: string): { from: number; to: number } {
  let lo = -Infinity;
  let hi = Infinity;
  if (from) {
    lo = instantOf(from);
    if (isNaN(lo)) throw new Error(`開始の日時が読めない: ${JSON.stringify(from)}（画面が送る ISO の形ではない）`);
  }
  if (to) {
    hi = instantOf(to);
    if (isNaN(hi)) throw new Error(`終了の日時が読めない: ${JSON.stringify(to)}（画面が送る ISO の形ではない）`);
  }
  if (lo >= hi) throw new Error("開始が終了より後になっている");
  return { from: lo, to: hi };
}

// 元の文を「基になる 1 字（と、それに続く濁点・結合文字）」の塊に分け、塊ごとに正規化して、正規化した文と、その各文字がどの塊（元の位置）に当たるかを持つ。
// 半角の「ｶﾞ」は 2 字で 1 つの「ガ」になるので、1 字ずつでなく塊で正規化する
function mapped(text: string) {
  const chunks: { start: number; end: number }[] = [];
  let out = "";
  const owner: number[] = []; // 正規化した文の i 文字目 → 塊の番号
  let i = 0;
  while (i < text.length) {
    let j = i + (text.codePointAt(i)! > 0xffff ? 2 : 1);
    while (j < text.length && /^[\p{M}ﾞﾟ]/u.test(text.slice(j, j + 2))) j += text.codePointAt(j)! > 0xffff ? 2 : 1;
    const n = norm(text.slice(i, j));
    for (let k = 0; k < n.length; k++) owner.push(chunks.length);
    out += n;
    chunks.push({ start: i, end: j });
    i = j;
  }
  return { norm: out, owner, chunks };
}

// 言葉（空白で区切った全部）が入っているか。入っていれば、元の文での範囲（言葉ごとに最初の当たり）を返す
function findTerms(text: string, terms: string[]): [number, number][] | null {
  const mp = mapped(text);
  const ranges: [number, number][] = [];
  for (const t of terms) {
    const at = mp.norm.indexOf(t);
    if (at < 0) return null;
    ranges.push([mp.chunks[mp.owner[at]].start, mp.chunks[mp.owner[at + t.length - 1]].end]);
  }
  return ranges.sort((a, b) => a[0] - b[0]);
}

function snippetOf(text: string, ranges: [number, number][]): { snippet: string; marks: [number, number][] } {
  const flat = text.replace(/\s/g, " ");
  const first = ranges[0];
  let from = first ? Math.max(0, first[0] - SNIP_BEFORE) : 0;
  let to = Math.min(flat.length, (first ? first[1] : 0) + SNIP_AFTER + (first ? 0 : SNIP_BEFORE));
  // 絵文字などのサロゲートペアの途中で切らない
  if (from > 0 && flat.charCodeAt(from) >= 0xdc00 && flat.charCodeAt(from) <= 0xdfff) from--;
  if (to < flat.length && flat.charCodeAt(to - 1) >= 0xd800 && flat.charCodeAt(to - 1) <= 0xdbff) to++;
  const lead = from > 0 ? "…" : "";
  const tail = to < flat.length ? "…" : "";
  const marks: [number, number][] = [];
  for (const [s, e] of ranges) if (s >= from && s < to) marks.push([s - from + lead.length, Math.min(e, to) - from + lead.length]);
  return { snippet: lead + flat.slice(from, to) + tail, marks };
}

// messages は古い順。言葉も期間もなければ断る（全部を返さない）
export function searchChat(messages: Message[], a: { q?: unknown; from?: unknown; to?: unknown }): SearchResult {
  for (const [k, v] of Object.entries({ q: a.q, from: a.from, to: a.to })) if (v !== undefined && v !== null && typeof v !== "string") throw new Error(`${k} は文字で渡す`);
  const terms = [...new Set(norm(String(a.q ?? "")).split(/\s+/).filter(Boolean))]; // 同じ言葉を重ねても 1 つ（範囲が重ならない）
  const range = rangeOf((a.from as string | undefined) || undefined, (a.to as string | undefined) || undefined);
  if (!terms.length && range.from === -Infinity && range.to === Infinity) throw new Error("言葉か日時のどちらかを入れる");
  const hits: SearchHit[] = [];
  let total = 0;
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    const t = Date.parse(m.ts);
    if (range.from !== -Infinity || range.to !== Infinity) if (isNaN(t) || t < range.from || t >= range.to) continue;
    // 先に、全文を 1 回だけ正規化して絞る（塊ごとの正規化は重いので、当たらないものには使わない）。塊ごとの正規化と結果が違うのは、ハングルの字母・語末のシグマなど。
    // そのときも当たりが増える向きにしか外れず（後の findTerms で落ちる）、日本語の運用では起きない
    const text = m.answer ? unlink(m.text) : m.text; // 回答の見出しのリンクは、抜粋に記号を出さない
    if (terms.length) {
      const nt = norm(text);
      if (terms.some((t) => !nt.includes(t))) continue;
    }
    const ranges = terms.length ? findTerms(text, terms) : [];
    if (!ranges) continue;
    total++;
    if (hits.length < SEARCH_CAP) hits.push({ id: m.id, ts: m.ts, by: m.by, ...snippetOf(text, ranges) });
  }
  return { items: hits, total, capped: total > hits.length };
}
