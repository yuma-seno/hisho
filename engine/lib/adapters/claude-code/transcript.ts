// 会話ファイル（Claude Code がホームに書く）を読んで、画面に出すものに変える。届けるものの囲み（<workspace-message>）を作るのは core/envelope.ts で、ここは読む側（外す）だけ
import { closeSync, openSync, readFileSync, readSync, statSync } from "node:fs";
import { unescapeBody } from "../../core/envelope.ts";
import type { Item, Tone } from "../../core/item.ts";
import type { MarkScan, More } from "../../core/ports.ts";

// 画面に出す 1 行の元。full は、押すと開く全文（見出しと違うときだけ付ける）。md は文章として、pre は文字のままで描く
type Full = { text: string; as: "md" | "pre"; lim: number };
type Part = Omit<Item, "id" | "ts" | "more"> & { full?: Full };

// 開く中身の上限（字）。超えたら末尾に「…（N 字を略）」
export const LIMIT = { note: 8000, tool: 2000, summary: 20000 };
const MAX_LINE = 16 << 20; // 1 行がこれより大きいものは読み直さない

// ---------------- 読む ----------------

function readRange(path: string, start: number, end: number) {
  const fd = openSync(path, "r");
  try {
    const buf = Buffer.alloc(end - start);
    readSync(fd, buf, 0, buf.length, start);
    return buf;
  } finally {
    closeSync(fd);
  }
}

export type Tail = { path: string; offset: number; conv: Converter };

// 会話ファイルの 1 行の場所（ファイルの頭からのバイト位置と、改行を除いた長さ）
export type Pos = { start: number; len: number };

// 前回の続きから、改行で終わった行だけ読む（書きかけの行は次回に回す）。keep を渡すと、それに合う行だけ JSON として読む
export function readNewLines(t: Pick<Tail, "path" | "offset">, keep?: (line: string) => boolean) {
  return readNewLinesAt(t, keep).map((x) => x.o);
}

// 読んだ行ごとに、その行の場所も返す（同じバッファの改行を数えるので、文字の変換に左右されない）
export function readNewLinesAt(t: Pick<Tail, "path" | "offset">, keep?: (line: string) => boolean) {
  let size = 0;
  try {
    size = statSync(t.path).size;
  } catch {
    return [];
  }
  if (size < t.offset) t.offset = 0;
  const out: { o: any; at: Pos }[] = [];
  const CHUNK = 8 << 20;
  let chunk = CHUNK;
  while (t.offset < size) {
    const buf = readRange(t.path, t.offset, Math.min(size, t.offset + chunk));
    const end = buf.lastIndexOf(0x0a);
    if (end < 0) {
      if (t.offset + chunk >= size) break; // 書きかけの最後の行
      chunk *= 2; // 改行が来るまで広げて読む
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
      if (!l.trim() || (keep && !keep(l))) continue;
      try {
        out.push({ o: JSON.parse(l), at });
      } catch {}
    }
  }
  return out;
}

// 届けたものが会話ファイルに出ているか（uuid で見る：user 行の uuid か、作業中に取り込まれた queued_command の source_uuid）
// file は会話ファイルの場所（置き場所は呼ぶ側のドライバーが知っている）
export function seenInTranscript(file: string, ids: string[]): Set<string> {
  const found = new Set<string>();
  if (!ids.length) return found;
  let text = "";
  try {
    text = readFileSync(file, "utf8");
  } catch {
    return found;
  }
  const want = new Set(ids);
  for (const line of text.split("\n")) {
    if (!ids.some((id) => line.includes(id))) continue;
    try {
      markOf(JSON.parse(line), want, found);
    } catch {}
  }
  return found;
}

// 会話ファイルの 1 行が、届けたもの（want）の取り込みの印なら found に足す。
// 続けて届いたものを Claude Code が 1 つのターンにまとめると、user 行の uuid は最後のものになり、ほかは mergedSendUuids に入る
function markOf(o: any, want: Set<string>, found: Set<string>) {
  if (o.type === "user") for (const u of [o.uuid, ...(Array.isArray(o.mergedSendUuids) ? o.mergedSendUuids : [])]) if (want.has(u)) found.add(u);
  if (o.type === "attachment" && want.has(o.attachment?.source_uuid)) found.add(o.attachment.source_uuid);
}

// 会話を起こしてから会話ファイルに出た取り込みの印を、追記分だけ読んで貯める（秘書が書く前の確かめ用。全部を読み直さない）。
// 起こした時点のファイルの大きさから読み始める（届けたものの印は、渡したあとに書かれる）。貯めるのは、聞かれた ID だけ。
// results は本体（サブエージェントでない）の会話に出たツール結果の数、answered は本体の assistant 行が最後に出た時点の results（モデルが結果を受け取って次に進んだ目印）。
// 作り直した Marks と数がつながらないよう、作るたびに桁をずらす（古い目印は「受け取った」と読まれ、断り続けない側に倒れる）
export type Marks = { tail: Pick<Tail, "path" | "offset">; found: Set<string>; results: number; answered: number };
let marksSeq = 0;
export function startMarks(path: string, offset?: number): Marks {
  let size = 0;
  try {
    size = statSync(path).size;
  } catch {}
  const base = (marksSeq += 1_000_000);
  return { tail: { path, offset: offset ?? size }, found: new Set(), results: base, answered: base };
}
// ids のうち、起こしてから印が出たもの（seen）と、ツール結果・assistant 行の数え。読めなければ投げる（呼ぶ側が、断らない側に倒す）。
// ids が空なら、読み位置を末尾へ進めるだけ（聞くものがない間の印は数えなくてよい。長く起きている会話で、最初の確かめが重くならない）
export function marksNow(m: Marks, ids: string[]): MarkScan {
  if (!ids.length) {
    try {
      m.tail.offset = statSync(m.tail.path).size;
    } catch {}
    m.found.clear();
    return { seen: new Set(), results: m.results, answered: m.answered };
  }
  const want = new Set(ids);
  const keep = (l: string) => ids.some((id) => l.includes(id)) || l.includes('"tool_result"') || l.includes('"type":"assistant"');
  for (const o of readNewLines(m.tail, keep)) {
    markOf(o, want, m.found);
    if (o.isSidechain) continue;
    if (o.type === "user" && Array.isArray(o.message?.content) && o.message.content.some((c: any) => c?.type === "tool_result")) m.results++;
    else if (o.type === "assistant") m.answered = m.results;
  }
  return { seen: new Set(ids.filter((id) => m.found.has(id))), results: m.results, answered: m.answered };
}

// ---------------- 囲み（組み立ては core/envelope.ts。ここは会話ファイルから外す側） ----------------

const WRAP_RE = /^<workspace-message from="([^"]*)"[^>]*>\n?([\s\S]*?)\n?<\/workspace-message>$/;

// ---------------- 画面に出す形 ----------------

function toolLine(name: string, input: any): string | null {
  if (name === "ToolSearch") return null;
  const pick = input?.command ?? input?.file_path ?? input?.path ?? input?.pattern ?? input?.url ?? input?.query ?? input?.skill ?? input?.description ?? input?.summary ?? input?.text ?? input?.title;
  const s = typeof pick === "string" ? pick : JSON.stringify(input ?? {});
  return `${name.replace(/^mcp__workspace__/, "")}: ${s.replace(/\s+/g, " ").slice(0, 160)}`;
}

function taskLine(s: string): { text: string; tone: Tone; full?: Full } | null {
  const tag = (n: string) => s.match(new RegExp(`<${n}>([\\s\\S]*?)</${n}>`))?.[1]?.trim() ?? "";
  const status = tag("status");
  const summary = tag("summary");
  const what = summary.startsWith("Agent") ? "サブエージェント" : "裏の処理";
  const desc = summary.match(/"([^"]+)"/)?.[1] ?? "";
  const code = summary.match(/exit code (\d+)/)?.[1];
  const tail = desc ? ` · ${desc.slice(0, 120)}` : "";
  // Monitor の 1 行（待ち受けの知らせ）。終わったわけではない。event が 1 行に収まらなければ、全文を開ける
  if (/^Monitor event/.test(summary)) {
    const ev = tag("event");
    const shown = ev.replace(/\s+/g, " ").slice(0, 120);
    return { text: `待ち受け${tail} · ${shown}`, tone: "info", ...(shown !== ev ? { full: { text: ev, as: "pre", lim: LIMIT.tool } as Full } : {}) };
  }
  if (status === "completed" && (!code || code === "0")) return { text: `${what} 完了${tail}`, tone: "ok" };
  if (status === "completed" || status === "failed") return { text: `${what} 失敗${code ? `（終了コード ${code}）` : ""}${tail}`, tone: "err" };
  if (status === "killed") return { text: `${what} 時間切れで停止${tail}`, tone: "warn" };
  if (status === "stopped" && /previous session ended/.test(summary)) return { text: `${what} 停止 · 会話を閉じたときに動いていた${tail}`, tone: "warn" };
  return { text: `${what} ${status || "終了"}${tail}`, tone: "info" };
}

// サブエージェント（Agent ツール）の報告。Claude Code が isMeta の user 行に「[Subagent hand-back]」付きの <agent-message> で包んで差し込む（ユーザーの言葉ではない）。
// 作業中に届いたものは、<agent-message> のまま queued_command の文として入る。報告の各行は、Claude Code が 2 字下げている
// 閉じタグは行頭のもの（報告の中の閉じタグは 2 字下がっているので当たらない）。isMeta の報告は、閉じタグの後ろに定型の段落が続く
const agentBody = (raw: string): string | null => raw.trim().match(/<agent-message[^>]*>([\s\S]*?)(?:^<\/agent-message>|$(?![\s\S]))/m)?.[1] ?? null;
function reportPart(inner: string): Part {
  const k = inner.indexOf("The report follows:");
  const lines = (k >= 0 ? inner.slice(k + 19) : inner).replace(/^ {1,2}/gm, "").trim().split("\n");
  const at = lines.findIndex((l) => l.replace(/^[\s#>*-]+/, "").trim());
  const first = at < 0 ? "" : lines[at].replace(/^[\s#>*-]+/, "").trim();
  const full = first.length <= 120 ? lines.slice(at + 1).join("\n").trim() : lines.join("\n"); // 見出しに出した行は、開いた本文では外す（見出しで切れたときは全文）
  return { kind: "notice", text: `サブエージェントの報告 · ${first.slice(0, 120)}`, tone: "ok", ...(full ? { full: { text: full, as: "md", lim: LIMIT.note } as Full } : {}) };
}
const report = (raw: string): Part | null => {
  const b = agentBody(raw);
  return b === null ? null : reportPart(b);
};
// isMeta の行は、hand-back 付きのものだけ報告にする（ほかは出さない）
const handBack = (raw: string): Part | null => {
  const b = agentBody(raw);
  return b !== null && b.includes("[Subagent hand-back]") ? reportPart(b) : null;
};

function userText(raw: string): Part | null {
  const s = raw.trim();
  if (!s) return null;
  if (s.startsWith("<agent-message")) {
    const r = report(s);
    if (r) return r;
  }
  const w = s.match(WRAP_RE);
  if (w) {
    const body = unescapeBody(w[2]);
    if (w[1] === "サーバー") {
      const lines = body.split("\n");
      const head = lines[0].slice(0, 120);
      const full = lines[0].length <= 120 ? lines.slice(1).join("\n").trim() : body; // 見出しに出した 1 行目は、開いた本文では外す（見出しで切れたときは全文）
      return { kind: "notice", text: head, tone: "warn", ...(full ? { full: { text: full, as: "md", lim: LIMIT.note } as Full } : {}) };
    }
    return { kind: "peer-in", from: w[1], text: body };
  }
  if (s.startsWith("[Request interrupted")) return { kind: "notice", text: "中断", tone: "warn" };
  if (s.startsWith("<task-notification>")) {
    const t = taskLine(s);
    return t && { kind: "notice", ...t };
  }
  const cmd = s.match(/<command-name>([^<]*)<\/command-name>/);
  if (cmd) return { kind: "user", text: `${cmd[1]} ${s.match(/<command-args>([^<]*)<\/command-args>/)?.[1] ?? ""}`.trim() };
  if (/^<(local-command-|system-reminder|bash-|ide_)/.test(s)) return null;
  return { kind: "user", text: s };
}

// 1 行に囲みがいくつも入っていることがある（作業の合間に続けて届いたものを、Claude Code が 1 つのターンにまとめたとき）。分けて出す。
// 本文の中の囲みに見える文字は escapeBody で崩してあるので、最初の閉じタグまでが 1 通
function userParts(raw: string): Part[] {
  const s = raw.trim();
  if (s.startsWith("<workspace-message ")) {
    const blocks = [...s.matchAll(/<workspace-message from="[^"]*"[^>]*>\n?[\s\S]*?\n?<\/workspace-message>/g)].map((b) => userText(b[0]));
    if (blocks.length > 1) return blocks.filter((b): b is Part => !!b);
  }
  const t = userText(s);
  return t ? [t] : [];
}

// user 行・queued_command の attachment 行の文
const contentText = (c: any): string => (typeof c === "string" ? c : Array.isArray(c) ? c.filter((b: any) => b?.type === "text").map((b: any) => b.text).join("\n") : "");
const queuedText = (o: any): string => contentText(o.attachment?.prompt);

// ---------------- 押すと開く全文（取りに行く手がかり） ----------------

// 手がかりは「開始+長さ#番号」。番号は、行の中の何番目か（囲み・道具の塊）。結果・要約の行は、あとから「|開始+長さ」で足す
const posStr = (p: Pos) => `${p.start}+${p.len}`;
const hintOf = (p: Pos, n: number) => `${posStr(p)}#${n}`;
export function parseMore(s?: string): { at: Pos; n: number; res?: Pos } | null {
  const m = /^(\d+)\+(\d+)#(\d+)(?:\|(\d+)\+(\d+))?$/.exec(s ?? "");
  if (!m) return null;
  return { at: { start: +m[1], len: +m[2] }, n: +m[3], res: m[4] === undefined ? undefined : { start: +m[4], len: +m[5] } };
}

// 会話ファイルの 1 行を、場所から読む。大きすぎる・ファイルが短くなって読めないときは null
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

// 上限（max 字）を超えたら、末尾に略した字数を添えて切る（サロゲートの途中では切らない）
export function limitText(s: string, max: number): string {
  if (s.length <= max) return s;
  let cut = max;
  if (cut > 0 && (s.charCodeAt(cut - 1) & 0xfc00) === 0xd800) cut--;
  return `${s.slice(0, cut)}…（${s.length - cut} 字を略）`;
}

// 道具の入力：文字の項目は「名前: 値」を行で並べ、ほかの項目と、入力が組でなければ JSON
function inputText(input: any): string {
  if (!input || typeof input !== "object" || Array.isArray(input)) return input === undefined ? "" : JSON.stringify(input);
  return Object.entries(input).map(([k, v]) => `${k}: ${typeof v === "string" ? v : JSON.stringify(v)}`).join("\n");
}
// 道具が開くファイル（画面が、秘密の置き場所かを確かめる）
const FILE_TOOLS = new Set(["Read", "Edit", "Write", "NotebookEdit", "MultiEdit"]);
const pathOf = (name: string, input: any): string | undefined => {
  if (name === "Grep") return [input?.path, input?.glob].filter((x) => typeof x === "string" && x).join("/") || undefined; // 探す場所と探す名前の型（字面で見る）
  if (!FILE_TOOLS.has(name)) return undefined;
  const p = input?.file_path ?? input?.notebook_path;
  return typeof p === "string" ? p : undefined;
};
// 道具の結果の中身を文字にする。画像は「（画像）」、ほかの文字でない中身は「（文字でない中身）」
function resultText(c: any): string {
  const one = (x: any) => (typeof x === "string" ? x : x?.type === "text" && typeof x.text === "string" ? x.text : x?.type === "image" ? "（画像）" : "（文字でない中身）");
  if (typeof c === "string") return c;
  return Array.isArray(c) ? c.map(one).join("\n") : c == null ? "" : "（文字でない中身）";
}

const parseLine = (raw: string | null) => {
  try {
    const o = raw === null ? null : JSON.parse(raw);
    return o && typeof o === "object" ? o : null;
  } catch {
    return null;
  }
};
// 読み直した行が、項目の元の行か（uuid。uuid のない attachment 行は source_uuid で作った id）
// 行の id（uuid のない queued_command の行は source_uuid で作る。convert と同じ式）
const queuedId = (o: any): string => o.uuid ?? `${o.attachment?.source_uuid ?? ""}:q`;
const sameLine = (o: any, id: string) => id === queuedId(o) || id.startsWith(`${queuedId(o)}:`);

// 項目の全文を、会話ファイルの該当の行だけ読んで返す。read は、場所から行を読む関数（null なら読めない）。
// 行の uuid（道具の結果は tool_use_id）が項目と合わなければ、ファイルが別物になったとして「読めない」を返す
export function fullOf(item: Pick<Item, "id" | "more">, read: (p: Pos) => string | null): More {
  const gone: More = { missing: "gone" };
  const h = parseMore(item.more);
  const o = h && parseLine(read(h.at));
  if (!h || !o || !sameLine(o, item.id)) return gone;
  if (o.type === "assistant") {
    const b = o.message?.content?.[h.n];
    if (b?.type !== "tool_use" || item.id !== `${o.uuid}:${h.n}`) return gone;
    const head: More = { input: limitText(inputText(b.input), LIMIT.tool), path: pathOf(String(b.name), b.input) };
    if (!h.res) return { ...head, missing: "notyet" };
    const r = parseLine(read(h.res));
    const rb = Array.isArray(r?.message?.content) ? r.message.content.find((x: any) => x?.type === "tool_result" && x.tool_use_id === b.id) : undefined;
    if (!rb) return gone;
    return { ...head, result: limitText(resultText(rb.content), LIMIT.tool), ...(rb.is_error ? { error: true } : {}) };
  }
  if (o.type === "system") {
    if (o.subtype !== "compact_boundary") return gone;
    if (!h.res) return { missing: "notyet" };
    const s = parseLine(read(h.res));
    return s?.isCompactSummary ? { md: limitText(contentText(s.message?.content), LIMIT.summary) } : gone;
  }
  const full = o.type === "attachment" ? userParts(queuedText(o))[h.n]?.full : o.type === "user" && o.isMeta ? handBack(contentText(o.message?.content))?.full : o.type === "user" ? userParts(contentText(o.message?.content))[h.n]?.full : undefined;
  if (!full) return gone;
  return full.as === "md" ? { md: limitText(full.text, full.lim) } : { result: limitText(full.text, full.lim) };
}

// 会話ファイルの 1 行を、画面に出すものに変える。at は、その行の場所（渡せば、全文を取りに行く手がかり more が付く）
export class Converter {
  private waiting = new Map<string, Item>(); // 結果を待っている道具の行（tool_use の id → 項目）。500 件で古いものから捨てる
  private compact: Item | null = null; // 要約の本文（次の isCompactSummary の行）を待っている「会話を要約」の行

  constructor(
    private label: string,
    private labelOf: (name: string) => string,
  ) {}

  private part(id: string, ts: string, p: Part, at: Pos | undefined, n: number): Item {
    const { full, ...rest } = p;
    return { id, ts, ...rest, ...(full && at ? { more: hintOf(at, n) } : {}) };
  }

  convert(o: any, at?: Pos): Item[] {
    if (!o || o.isSidechain) return [];
    const ts: string = o.timestamp ?? new Date().toISOString();
    if (o.type === "assistant") {
      const out: Item[] = [];
      (o.message?.content ?? []).forEach((b: any, i: number) => {
        const id = `${o.uuid}:${i}`;
        if (b.type === "text" && b.text?.trim()) out.push({ id, ts, kind: "assistant", text: b.text });
        else if (b.type === "tool_use" && (b.name === "mcp__workspace__send" || b.name === "mcp__workspace__request"))
          out.push({ id, ts, kind: "peer-out", from: this.label, to: this.labelOf(String(b.input?.to ?? "")), text: String(b.input?.message ?? "") });
        else if (b.type === "tool_use") {
          const line = toolLine(b.name, b.input);
          if (!line) return;
          const it: Item = { id, ts, kind: "tool", text: line, tool: b.name.replace(/^mcp__workspace__/, ""), ...(at ? { more: hintOf(at, i) } : {}) };
          out.push(it);
          if (at && typeof b.id === "string") {
            this.waiting.set(b.id, it);
            if (this.waiting.size > 500) this.waiting.delete(this.waiting.keys().next().value!);
          }
        }
      });
      return out;
    }
    if (o.type === "user") {
      const c = o.message?.content;
      const out: Item[] = [];
      if (o.isCompactSummary) {
        if (at && this.compact) this.compact.more += `|${posStr(at)}`;
        this.compact = null;
        return out;
      }
      if (o.isMeta) {
        const p = handBack(contentText(c));
        return p ? [this.part(o.uuid, ts, p, at, 0)] : out;
      }
      if (at && Array.isArray(c))
        for (const b of c) {
          const it = b?.type === "tool_result" ? this.waiting.get(b.tool_use_id) : undefined;
          if (it) (it.more += `|${posStr(at)}`), this.waiting.delete(b.tool_use_id);
        }
      const ack = [o.uuid, ...(Array.isArray(o.mergedSendUuids) ? o.mergedSendUuids : [])].filter((u) => typeof u === "string");
      userParts(contentText(c)).forEach((t, i) => out.push({ ...this.part(i ? `${o.uuid}:${i}` : o.uuid, ts, t, at, i), ...(i ? {} : { ack }) } as Item));
      return out;
    }
    // 作業中に届いた入力は、user 行ではなく queued_command の attachment として書かれる（そのターンに取り込まれる）
    if (o.type === "attachment" && o.attachment?.type === "queued_command") {
      const id = queuedId(o);
      const ack = typeof o.attachment.source_uuid === "string" ? [o.attachment.source_uuid] : [];
      return userParts(queuedText(o)).map((t, i) => ({ ...this.part(i ? `${id}:${i}` : id, o.attachment.timestamp ?? ts, t, at, i), ...(i ? {} : { ack }) }) as Item);
    }
    if (o.type === "system" && o.subtype === "compact_boundary") {
      const it: Item = { id: o.uuid, ts, kind: "notice", text: "会話を要約", tone: "info", ...(at ? { more: hintOf(at, 0) } : {}) };
      this.compact = at ? it : null;
      return [it];
    }
    return [];
  }
}
