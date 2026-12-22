// 3 つの実行体（Claude Code・Antigravity・Codex）に共通の会話ファイル（<agentHome>/transcripts/<会話ID>.jsonl）。
// ACP の出来事（プロンプト・本文・道具呼び出し・お知らせ）を正規化した JSONL として 1 か所に書き出し、
// 画面の読み込み（readTranscript・readMore）・配達確認（confirmDelivered）・未読チャット確認（readMarks）をすべて共通で扱う。
import { appendFileSync, closeSync, existsSync, mkdirSync, openSync, readFileSync, readSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { PEER_NOTE, unescapeBody } from "./envelope.ts";
import type { Item, Tone } from "./item.ts";
import type { MarkScan, More, RuntimeDriver } from "./ports.ts";

export const LIMIT = { note: 8000, tool: 2000, summary: 20000 };
const MAX_LINE = 16 << 20;

export type TranscriptEntry =
  | { k: "u"; id: string; ts: string; text: string; dId?: string }
  | { k: "a"; id: string; ts: string; text: string }
  | { k: "t"; id: string; ts: string; tool: string; summary: string; input?: string; result?: string; error?: boolean; path?: string; peerTo?: string; peerMsg?: string }
  | { k: "n"; id: string; ts: string; text: string; tone?: Tone; md?: string };

export type Pos = { start: number; len: number };
export type Tail = { path: string; offset: number };

export const transcriptIn = (agentHome: string, id: string) => join(agentHome, "transcripts", `${id}.jsonl`);

export function findTranscript(homes: string[], id: string): string | null {
  for (const h of homes) {
    const p = transcriptIn(h, id);
    if (existsSync(p)) return p;
  }
  return null;
}

export function appendEntry(path: string, entry: TranscriptEntry): void {
  mkdirSync(dirname(path), { recursive: true });
  appendFileSync(path, `${JSON.stringify(entry)}\n`);
}

function readRange(path: string, start: number, end: number): Buffer {
  const fd = openSync(path, "r");
  try {
    const buf = Buffer.alloc(end - start);
    readSync(fd, buf, 0, buf.length, start);
    return buf;
  } finally {
    closeSync(fd);
  }
}

export function readNewLinesAt(t: Tail): { o: TranscriptEntry; at: Pos }[] {
  let size = 0;
  try {
    size = statSync(t.path).size;
  } catch {
    return [];
  }
  if (size < t.offset) t.offset = 0;
  const out: { o: TranscriptEntry; at: Pos }[] = [];
  const CHUNK = 8 << 20;
  let chunk = CHUNK;
  while (t.offset < size) {
    const buf = readRange(t.path, t.offset, Math.min(size, t.offset + chunk));
    const end = buf.lastIndexOf(0x0a);
    if (end < 0) {
      if (t.offset + chunk >= size) break;
      chunk *= 2;
      continue;
    }
    chunk = CHUNK;
    const base = t.offset;
    t.offset += end + 1;
    for (let from = 0; from <= end; ) {
      const nl = buf.indexOf(0x0a, from);
      const l = buf.toString("utf8", from, nl);
      const at = { start: base + from, len: nl - from };
      from = nl + 1;
      if (!l.trim()) continue;
      try {
        const o = JSON.parse(l) as TranscriptEntry;
        if (o && typeof o === "object" && typeof o.k === "string") out.push({ o, at });
      } catch {}
    }
  }
  return out;
}

export function readLineAt(path: string, p: Pos): string | null {
  if (p.len <= 0 || p.len > MAX_LINE) return null;
  let fd = -1;
  try {
    fd = openSync(path, "r");
    const buf = Buffer.alloc(p.len);
    return readSync(fd, buf, 0, p.len, p.start) === p.len ? buf.toString("utf8") : null;
  } catch {
    return null;
  } finally {
    if (fd >= 0) closeSync(fd);
  }
}

export function limitText(s: string, max: number): string {
  if (s.length <= max) return s;
  let cut = max;
  if (cut > 0 && (s.charCodeAt(cut - 1) & 0xfc00) === 0xd800) cut--;
  return `${s.slice(0, cut)}…（${s.length - cut} 字を略）`;
}

// ---------------- 囲みの解釈と画面項目への変換 ----------------

const WRAP_RE = /^<workspace-message from="([^"]*)"[^>]*>\n?([\s\S]*?)\n?<\/workspace-message>$/;

type Full = { text: string; as: "md" | "pre"; lim: number };
type Part = Omit<Item, "id" | "ts" | "more"> & { full?: Full };

function parseUserText(raw: string): Part | null {
  const s = raw.trim();
  if (!s) return null;
  const w = s.match(WRAP_RE);
  if (w) {
    const body = unescapeBody(w[2].endsWith(`\n\n${PEER_NOTE}`) ? w[2].slice(0, -PEER_NOTE.length - 2) : w[2]);
    if (w[1] === "サーバー") {
      const lines = body.split("\n");
      const head = lines[0].slice(0, 120);
      const full = lines[0].length <= 120 ? lines.slice(1).join("\n").trim() : body;
      return { kind: "notice", text: head, tone: "warn", ...(full ? { full: { text: full, as: "md", lim: LIMIT.note } } : {}) };
    }
    return { kind: "peer-in", from: w[1], text: body };
  }
  return { kind: "user", text: s };
}

function userParts(raw: string): Part[] {
  const s = raw.trim();
  if (s.startsWith("<workspace-message ")) {
    const blocks = [...s.matchAll(/<workspace-message from="[^"]*"[^>]*>\n?[\s\S]*?\n?<\/workspace-message>/g)].map((b) => parseUserText(b[0]));
    if (blocks.length > 1) return blocks.filter((b): b is Part => !!b);
  }
  const p = parseUserText(s);
  return p ? [p] : [];
}

const posStr = (p: Pos, n?: number) => (n === undefined ? `${p.start}+${p.len}` : `${p.start}+${p.len}#${n}`);
function parseMore(s?: string): { at: Pos; n?: number } | null {
  const m = /^(\d+)\+(\d+)(?:#(\d+))?$/.exec(s ?? "");
  if (!m) return null;
  return { at: { start: +m[1], len: +m[2] }, n: m[3] === undefined ? undefined : +m[3] };
}

export const stripMcpPrefix = (name: string) => name.replace(/^mcp__(?:hisho|workspace)__/, "");

export function entryToItems(o: TranscriptEntry, at: Pos | undefined, view: { label: string; labelOf: (name: string) => string }): Item[] {
  if (o.k === "u") {
    const ack = o.dId ? [o.dId] : undefined;
    return userParts(o.text).map((p, i) => {
      const { full, ...rest } = p;
      return {
        id: i ? `${o.id}:${i}` : o.id,
        ts: o.ts,
        ...rest,
        ...(i === 0 && ack ? { ack } : {}),
        ...(full && at ? { more: posStr(at, i) } : {}),
      } as Item;
    });
  }
  if (o.k === "a") {
    return o.text.trim() ? [{ id: o.id, ts: o.ts, kind: "assistant", text: o.text }] : [];
  }
  if (o.k === "t") {
    const tool = stripMcpPrefix(o.tool);
    if (tool === "send" && o.peerTo !== undefined) {
      return [{ id: o.id, ts: o.ts, kind: "peer-out", from: view.label, to: view.labelOf(o.peerTo), text: o.peerMsg ?? "" }];
    }
    const hasMore = Boolean(o.input || o.result);
    return [{
      id: o.id,
      ts: o.ts,
      kind: "tool",
      tool,
      text: o.summary,
      ...(hasMore && at ? { more: posStr(at) } : {}),
    }];
  }
  if (o.k === "n") {
    return [{
      id: o.id,
      ts: o.ts,
      kind: "notice",
      text: o.text,
      ...(o.tone ? { tone: o.tone } : {}),
      ...(o.md && at ? { more: posStr(at) } : {}),
    }];
  }
  return [];
}

export function readTranscriptFile(path: string, tail: Tail | undefined, cursor: string | undefined, view: { label: string; labelOf: (name: string) => string }): { tail: Tail; items: Item[]; next: string } {
  const t: Tail = cursor === undefined || !tail || String(tail.offset) !== cursor || tail.path !== path ? { path, offset: cursor === undefined ? 0 : Number(cursor) || 0 } : tail;
  const items: Item[] = [];
  for (const { o, at } of readNewLinesAt(t)) items.push(...entryToItems(o, at, view));
  return { tail: t, items, next: String(t.offset) };
}

// 道具の行を押したときの中身（入力・結果）
export function toolMore(o: Extract<TranscriptEntry, { k: "t" }>): More {
  return {
    ...(o.input ? { input: limitText(o.input, LIMIT.tool) } : {}),
    ...(o.result ? { result: limitText(o.result, LIMIT.tool) } : {}),
    ...(o.error ? { error: true } : {}),
    ...(o.path ? { path: o.path } : {}),
  };
}

export function readMoreInFile(path: string, item: Pick<Item, "id" | "more">): More {
  const gone: More = { missing: "gone" };
  const h = parseMore(item.more);
  if (!h) return gone;
  const raw = readLineAt(path, h.at);
  if (!raw) return gone;
  let o: TranscriptEntry;
  try {
    o = JSON.parse(raw) as TranscriptEntry;
  } catch {
    return gone;
  }
  if (item.id !== o.id && !item.id.startsWith(`${o.id}:`)) return gone;
  if (o.k === "t") return toolMore(o);
  if (o.k === "n") {
    return o.md ? { md: limitText(o.md, LIMIT.summary) } : gone;
  }
  if (o.k === "u") {
    const full = userParts(o.text)[h.n ?? 0]?.full;
    if (!full) return gone;
    return full.as === "md" ? { md: limitText(full.text, full.lim) } : { result: limitText(full.text, full.lim) };
  }
  return gone;
}

// ---------------- 配達確認・未読チャット監視 ----------------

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
      const o = JSON.parse(line) as TranscriptEntry;
      if (o?.k === "u" && typeof o.dId === "string" && want.has(o.dId)) found.add(o.dId);
    } catch {}
  }
  return found;
}

export type Marks = { tail: Tail; found: Set<string>; results: number; answered: number };
let marksSeq = 0;

export function startMarks(path: string, offset?: number): Marks {
  let size = 0;
  try {
    size = statSync(path).size;
  } catch {}
  const base = (marksSeq += 1_000_000);
  return { tail: { path, offset: offset ?? size }, found: new Set(), results: base, answered: base };
}

export function marksNow(m: Marks, ids: string[]): MarkScan {
  if (!ids.length) {
    try {
      m.tail.offset = statSync(m.tail.path).size;
    } catch {}
    m.found.clear();
    return { seen: new Set(), results: m.results, answered: m.answered };
  }
  const want = new Set(ids);
  for (const { o } of readNewLinesAt(m.tail)) {
    if (o.k === "u" && o.dId && want.has(o.dId)) m.found.add(o.dId);
    else if (o.k === "t") m.results++;
    else if (o.k === "a") m.answered = m.results;
  }
  return { seen: new Set(ids.filter((id) => m.found.has(id))), results: m.results, answered: m.answered };
}

// 実行体ドライバーが共通でそのまま使える会話ファイルの口
export function createTranscriptOps(homes: () => string[]): Pick<RuntimeDriver, "hasConversation" | "confirmDelivered" | "readMarks" | "readTranscript" | "readMore" | "release"> {
  const tails = new Map<string, Tail>();
  const marks = new Map<string, Marks>();
  const pathOf = (id: string) => findTranscript(homes(), id);

  return {
    hasConversation: (id) => !!pathOf(id),
    confirmDelivered: (id, inputIds) => {
      const p = pathOf(id);
      return p ? seenInTranscript(p, inputIds) : new Set();
    },
    readMarks(id, inputIds) {
      const p = pathOf(id);
      if (!p) return { seen: new Set(), results: 0, answered: 0 };
      let m = marks.get(id);
      if (!m || m.tail.path !== p) marks.set(id, (m = startMarks(p, 0)));
      return marksNow(m, inputIds);
    },
    readTranscript(id, cursor, view) {
      const p = pathOf(id);
      if (!p) return { items: [], next: "0" };
      const r = readTranscriptFile(p, tails.get(id), cursor, view);
      tails.set(id, r.tail);
      return { items: r.items, next: r.next };
    },
    readMore(id, item) {
      const p = pathOf(id);
      return p ? readMoreInFile(p, item) : null;
    },
    release(id) {
      tails.delete(id);
      marks.delete(id);
    },
  };
}
