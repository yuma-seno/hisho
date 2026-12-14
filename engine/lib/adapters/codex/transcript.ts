// hisho が持つ Codex の会話ファイル（<agentHome>/codex/<会話ID>.jsonl）。
// codex exec --json が出す出来事を 1 行ずつ写し、hisho が要る欄（時刻・届けた配送の ID と本文）を足す。
// codex 側の会話の控え（~/.codex/sessions/）は会話の表示には使わない（rollout.ts が実モデルを読むだけ。形は未確認で、版で変わる）
import { appendFileSync, closeSync, existsSync, mkdirSync, openSync, readFileSync, readSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { unescapeBody } from "../../core/envelope.ts";
import type { Item, Tone } from "../../core/item.ts";

export const transcriptIn = (agentHome: string, id: string) => join(agentHome, "codex", `${id}.jsonl`);

// 会話 ID しか受け取らない口（hasConversation・readTranscript）のために、エージェントの家を順に見てファイルを探す
export function findTranscript(homes: string[], id: string): string | null {
  for (const h of homes) {
    const p = transcriptIn(h, id);
    if (existsSync(p)) return p;
  }
  return null;
}

// 1 行追記する。tag は hisho の欄（at はミリ秒、pos は書く前のファイルの大きさ＝行ごとに変わらない番号で、項目の id に使う）。
// user_input の行は、届けた配送の id と本文も持つ。codex の出力そのものは変えない
export function appendLine(path: string, line: object, tag: { at: number; id?: string; text?: string }) {
  mkdirSync(dirname(path), { recursive: true });
  let pos = 0;
  try {
    pos = statSync(path).size;
  } catch {}
  appendFileSync(path, `${JSON.stringify({ ...line, hisho: { ...tag, pos } })}\n`);
}

// 前の会話の codex の thread_id（続きはこれを resume に渡す）。無ければ空
export function threadIn(path: string): string {
  let text = "";
  try {
    text = readFileSync(path, "utf8");
  } catch {
    return "";
  }
  const lines = text.split("\n");
  for (let i = lines.length - 1; i >= 0; i--) {
    if (!lines[i].includes("thread_id")) continue;
    try {
      const o = JSON.parse(lines[i]);
      if (typeof o?.thread_id === "string" && o.thread_id) return o.thread_id;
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

// 会話ファイルをどこまで読んだか（バイト位置）。text_delta は持たない（codex の agent_message は完成した 1 行で来る）
export type ReadState = { offset: number };
export const newReadState = (offset = 0): ReadState => ({ offset });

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
    const item = itemOf(o, id);
    if (item) items.push(item);
  }
  return items;
}

// 子（サブエージェント）の行はこのファイルに載らないので、外す処理は要らない。codex exec は、送ったターンの
// 親の thread の item だけを出す（子は別の thread で走り、その item は exec の出力に来ない）。親に来るのは、
// 子を起こしたことを示す collab_tool_call（spawn_agent）と、子の動きの sub_agent_activity で、どちらも子の
// 本文ではない（前者は起こした記録、後者は種類だけ）。だからこの 2 つは項目にしない
function itemOf(o: any, id: string): Item | null {
  const ts = typeof o?.hisho?.at === "number" ? new Date(o.hisho.at).toISOString() : new Date().toISOString();
  const pos = Number(o?.hisho?.pos) || 0;
  if (o?.type === "user_input") {
    // 本文は codex の出力に無いので、送ったときに写した hisho.text から作る
    if (typeof o.hisho?.text !== "string") return null;
    return { id: `${id}:u${pos}`, ts, ...partOf(o.hisho.text) };
  }
  if (o?.type === "item.completed" && o.item?.type === "agent_message") {
    const text = typeof o.item.text === "string" ? o.item.text.trim() : "";
    return text ? { id: `${id}:a${pos}`, ts, kind: "assistant", text } : null;
  }
  return null;
}
