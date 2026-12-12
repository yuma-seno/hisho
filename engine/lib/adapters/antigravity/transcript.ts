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
// agent_response は ACTIVE で少しずつ来て DONE で終わる。実機の agy は DONE の text_delta に全文を入れない
// （差分だけ）ので、DONE は締めとして扱い、ACTIVE で溜めた分を本文にする
export type ReadState = { offset: number; acc: Map<number, string> };
export const newReadState = (offset = 0): ReadState => ({ offset, acc: new Map() });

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
    const item = itemOf(o, id, st);
    if (item) items.push(item);
  }
  return items;
}

function itemOf(o: any, id: string, st: ReadState): Item | null {
  if (o?.event !== "step_update") return null;
  const s = o.step_update ?? {};
  const ts = typeof o.hisho?.at === "number" ? new Date(o.hisho.at).toISOString() : new Date().toISOString();
  const idx = Number(s.step_index) || 0;
  const step = String(s.step_type ?? "");
  if (step === "user_input") {
    // 本文は agy の step に無いので、送ったときに写した hisho.text から作る
    if (s.state !== "DONE" || typeof o.hisho?.text !== "string") return null;
    return { id: `${id}:u${idx}`, ts, ...partOf(o.hisho.text) };
  }
  if (step === "agent_response") {
    const add = typeof s.text_delta === "string" ? s.text_delta : "";
    if (add) st.acc.set(idx, (st.acc.get(idx) ?? "") + add);
    if (s.state !== "DONE") return null;
    const text = (st.acc.get(idx) ?? "").trim();
    st.acc.delete(idx);
    return text ? { id: `${id}:a${idx}`, ts, kind: "assistant", text } : null;
  }
  if (step === "tool" && s.state === "DONE") {
    const name = String(s.tool_info?.name ?? s.tool_name ?? "");
    return { id: `${id}:t${idx}`, ts, ...toolPart(name, s.tool_info), tool: name };
  }
  return null;
}
