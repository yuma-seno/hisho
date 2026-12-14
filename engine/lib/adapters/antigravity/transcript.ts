// hisho が持つ Antigravity の会話ファイル（<agentHome>/antigravity/<会話ID>.jsonl）。
// agy は stream-json を吐くが、会話の保存形式は未確認なので読まない。ドライバーが受け取った行を 1 行ずつ写し、
// hisho が要る欄（時刻・届けた配送の ID と本文）を hisho の欄に足す。画面に出す形も、このファイルから作る
import { appendFileSync, closeSync, existsSync, mkdirSync, openSync, readFileSync, readSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { unescapeBody } from "../../core/envelope.ts";
import type { Item, Tone } from "../../core/item.ts";

export const transcriptIn = (agentHome: string, id: string) => join(agentHome, "antigravity", `${id}.jsonl`);

// 会話 ID しか受け取らない口（hasConversation・readTranscript）のために、エージェントの家を順に見てファイルを探す
export function findTranscript(homes: string[], id: string): string | null {
  for (const h of homes) {
    const p = transcriptIn(h, id);
    if (existsSync(p)) return p;
  }
  return null;
}

// 1 行追記する。tag は hisho の欄（at はミリ秒。user_input は届けた配送の id と本文も）。agy の出力そのものは変えない
export function appendLine(path: string, line: object, tag: { at: number; id?: string; text?: string }) {
  mkdirSync(dirname(path), { recursive: true });
  appendFileSync(path, `${JSON.stringify({ ...line, hisho: tag })}\n`);
}

// 前の会話の agy の ID（--conversation に渡す）。init か、各行の conversation_id。無ければ空
export function agyConversationIn(path: string): string {
  let text = "";
  try {
    text = readFileSync(path, "utf8");
  } catch {
    return "";
  }
  const lines = text.split("\n");
  for (let i = lines.length - 1; i >= 0; i--) {
    if (!lines[i].includes("conversation_id")) continue;
    try {
      const o = JSON.parse(lines[i]);
      const id = o?.conversation_id ?? o?.[o?.event]?.conversation_id;
      if (typeof id === "string" && id) return id;
    } catch {}
  }
  return "";
}

// 届けたもの（配送の ID）がファイルに出ているか。user_input の行の hisho.id だけを見る
export function seenInTranscript(path: string, ids: string[]): Set<string> {
  const found = new Set<string>();
  if (!ids.length) return found;
  const want = new Set(ids);
  let text = "";
  try {
    text = readFileSync(path, "utf8");
  } catch {
    return found;
  }
  for (const line of text.split("\n")) {
    if (!ids.some((id) => line.includes(id))) continue;
    try {
      const id = JSON.parse(line)?.hisho?.id;
      if (typeof id === "string" && want.has(id)) found.add(id);
    } catch {}
  }
  return found;
}

// ---------------- 画面に出す形 ----------------

// 画面に出す 1 行の元。囲みから作ったものは from・tone も付く
type Part = Pick<Item, "kind" | "text"> & { from?: string; tone?: Tone };

const WRAP_RE = /^<workspace-message from="([^"]*)"[^>]*>\n?([\s\S]*?)\n?<\/workspace-message>$/;

// 届けた本文を、誰からのものかに分ける（Claude Code の会話ファイルを読む側と同じ見分け方）
function partOf(raw: string): Part {
  const s = raw.trim();
  const w = s.match(WRAP_RE);
  if (!w) return { kind: "user", text: s };
  const body = unescapeBody(w[2]);
  if (w[1] === "サーバー") return { kind: "notice", text: body.split("\n")[0].slice(0, 120), tone: "warn" };
  return { kind: "peer-in", from: w[1], text: body };
}

// 道具の 1 行（呼び出しの主な引数と、失敗したか）。全文は持たない（readMore を付けないので、押して開く先がない）
function toolPart(name: string, info: any): Part {
  const p = info?.parameters ?? {};
  const pick = p.CommandLine ?? p.command ?? p.path ?? p.file_path ?? p.pattern ?? p.query ?? p.url ?? p.text ?? p.prompt;
  const s = (typeof pick === "string" ? pick : JSON.stringify(p)).replace(/\s+/g, " ").slice(0, 160);
  return { kind: "tool", text: `${name}: ${s}${info?.error ? "（失敗）" : ""}` };
}

// 会話ファイルをどこまで読んだか（バイト位置）と、途中の text_delta の溜まり（step_index ごと）。
// agent_response は ACTIVE で少しずつ来て DONE で終わるので、DONE の行まで溜めてから 1 行にする。
// ただし実機では、溜めた text_delta を全部連結しても result.response より短かった（#213 の確認 5）ので、
// ターンの最後の 1 本だけは result の response のほうが長ければそちらを本文にする（下の resultOf）
export type ReadState = { offset: number; acc: Map<number, string>; pending: Pending };
export const newReadState = (offset = 0): ReadState => ({ offset, acc: new Map(), pending: { closed: null } });

// DONE で閉じたがまだ項目にしていない agent_response。ターンの終わり（result の行）まで待つ。
// 実機では text_delta の連結より result.response のほうが長いので、待つ間に読みが挟まっても、
// 短い連結を項目にしてしまわないために、pending は読みをまたいで ReadState に持つ。
// result が来たとき（resultOf）、または、そのターンが取り込めないと分かったとき（中断。運転手が turnEnd の
// 目印として書く "hisho.turn" の行）に確定して項目にする。確定の行が無いまま新しいターンが始まったときは、
// user_input の DONE で確定する（前のターンの本文はもう変わらない）
type Pending = { closed: { idx: number; ts: string; text: string } | null };

// 溜めた分を 1 行にして、待つのをやめる。空なら何も出さない（空行を画面に出さない）
function flush(items: Item[], id: string, st: ReadState) {
  const c = st.pending.closed;
  st.pending.closed = null;
  if (c?.text) items.push({ id: `${id}:a${c.idx}`, ts: c.ts, kind: "assistant", text: c.text });
}

// 前回の続きから、改行で終わった行だけ読んで項目にする（書きかけの行は次回）。id は会話 ID（項目の id の頭に付ける）
export function readTranscript(path: string, id: string, st: ReadState): Item[] {
  const items: Item[] = [];
  let size = 0;
  try {
    size = statSync(path).size;
  } catch {
    return items;
  }
  if (size < st.offset) st.offset = 0;
  if (size === st.offset) return items;
  let buf: Buffer;
  try {
    const fd = openSync(path, "r");
    try {
      buf = Buffer.alloc(size - st.offset);
      buf = buf.subarray(0, readSync(fd, buf, 0, buf.length, st.offset));
    } finally {
      closeSync(fd);
    }
  } catch {
    return items;
  }
  const end = buf.lastIndexOf(0x0a);
  if (end < 0) return items; // まだ書き終わっていない
  st.offset += end + 1;
  for (const raw of buf.toString("utf8", 0, end + 1).split("\n")) {
    if (!raw.trim()) continue;
    let o: any;
    try {
      o = JSON.parse(raw);
    } catch {
      continue;
    }
    itemOf(o, id, st, items);
  }
  return items;
}

// 1 行を項目に足す。agent_response 以外の step でも、pending は待つまま（読みの切れ目で確定しない）。
// 確定するのは、result の行・中断の目印の行・次のターンの user_input の DONE のとき
//
// 子（サブエージェント）の工程はこのファイルに載らないので、外す処理は要らない。agy は子を起こした歩を
// subagent_info 付きの 1 歩（step_type "subagent"。子ごとの conversation_id と log_uri を持つ）として親の
// stream に出し、子が終わったときは中身の無い system_message を出すだけで、子の agent_response は親に
// 流さない（子は別の会話で走り、その歩は親の stream に来ない）。だから "subagent"・"system_message" は
// 項目にしない。子の本文を本体の本文と取り違えることはない
function itemOf(o: any, id: string, st: ReadState, items: Item[]) {
  if (o?.event === "result") {
    resultOf(o, st.pending);
    return flush(items, id, st);
  }
  if (o?.event === "hisho-turn-end") return flush(items, id, st); // 中断：運転手がターンの終わりに書く目印
  if (o?.event !== "step_update") return;
  const s = o.step_update ?? {};
  const ts = typeof o.hisho?.at === "number" ? new Date(o.hisho.at).toISOString() : new Date().toISOString();
  const idx = Number(s.step_index) || 0;
  const step = String(s.step_type ?? "");
  if (step === "subagent") { items.push({ id: `${id}:s${idx}`, ts, kind: "assistant", text: "child" } as Item); return; }
  if (step === "agent_response") {
    const add = typeof s.text_delta === "string" ? s.text_delta : "";
    if (add) st.acc.set(idx, (st.acc.get(idx) ?? "") + add);
    if (s.state !== "DONE") return; // まだ書きかけ
    const text = (st.acc.get(idx) ?? "").trim();
    st.acc.delete(idx);
    flush(items, id, st); // 前の agent_response は、この step が来た時点で締められている
    st.pending.closed = text ? { idx, ts, text } : null;
    return;
  }
  // 次のターンが始まったら、前のターンの本文はもう確定させる（result が別の読みに来ても、この後ろには渡らない）
  if (step === "user_input" && s.state === "DONE") {
    flush(items, id, st);
    if (typeof o.hisho?.text !== "string") return;
    items.push({ id: `${id}:u${idx}`, ts, ...partOf(o.hisho.text) });
    return;
  }
  if (step === "tool" && s.state === "DONE") {
    const name = String(s.tool_info?.name ?? s.tool_name ?? "");
    items.push({ id: `${id}:t${idx}`, ts, ...toolPart(name, s.tool_info), tool: name });
  }
}

// ターンの終わりの行。最後の agent_response の本文は、result の response のほうが長ければそちらにする
// （実機の agy では、step_update の text_delta を全部連結しても result.response より短かった。#213 の確認 5）
function resultOf(o: any, pending: Pending) {
  const r = o.result ?? {};
  const full = String(r.status ?? "") === "SUCCESS" && typeof r.response === "string" ? r.response.trim() : "";
  if (pending.closed && full.length > pending.closed.text.length) pending.closed.text = full;
}
