// エージェントの定義（すべて agents\<名前>\agent.md（秘書は agents\secretary））。
// 先頭の --- で囲んだ所が設定（YAML：label・pj・purpose・archive・runtime・model・effort・tools）、残りがエージェントの指示。
// 実行体ごとの欄（Claude Code なら、フォルダの settings.json と skills\ など）は、実行体の読み方（DefReader）が読む。
// ここは、読む・一覧を差し替える・知らせる・画面からの名前と PJ の付け替えを書く。前後の差は core/agent-diff.ts、控えへの書き込みは受ける側（呼ぶ側の控え）
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { diffAgents } from "../core/agent-diff.ts";
import { cleanPj, withPj } from "../core/agent-pj.ts";
import type { Agent, DefReader } from "../core/agent-types.ts";
import { AGENTS_DIR, agentDir, agentRel, DEFAULT_RUNTIME, NAME_RE, SECRETARY } from "./paths.ts";
import { readText, stripBom } from "../core/read-text.ts";
import { forget, peek, peekRetired, rec, saveSoon, unretire } from "./record.ts";
import { restoreTools, toolsOf } from "./tool-kits.ts";
import { log, sha } from "../core/util.ts";

export type { Agent };

export type DefEvents = {
  unreadable(name: string, msg: string, hasPrev: boolean): void; // 同じ中身で 2 回続けて読めなかった（書きかけではない）
  defChanged(name: string): void; // 指示か label が変わった
  modelChanged(a: Agent): void;
  procChanged(name: string): void;
  removed(name: string): void; // しまわれた（フォルダが agents\ から消えた）
};

// 使える実行体（登録されていない runtime は、定義の誤りとして知らせる）
const readers = new Map<string, DefReader>();
export const registerRuntime = (id: string, r: DefReader) => void readers.set(id, r);
// 登録された実行体の名前（設定の画面に、実行体ごとの能力を並べるのに使う）。ドライバーは session.ts が同じ id で持つ
export const registeredRuntimes = () => [...readers.keys()];
const readerOf = (runtime: string) => {
  const r = readers.get(runtime);
  if (!r) throw new Error(`runtime「${runtime}」は使えない（登録されていない。登録は registerRuntime：入口が session.ts を通らないと空のまま。登録されているのは: ${[...readers.keys()].join("・") || "なし"}）`);
  return r;
};

// 読めなかった定義の「同じ中身か」の印。agent.md の先頭から runtime だけ読めれば、その実行体の付属ファイルも含める（読めなければ agent.md だけ）
function unreadableKey(name: string) {
  const dir = agentDir(name);
  const read = (f: string) => (existsSync(join(dir, f)) ? readText(join(dir, f)) : "");
  let files = ["agent.md"];
  try {
    const m = read("agent.md").replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---/);
    const y: any = m ? Bun.YAML.parse(m[1]) : {};
    if (y && typeof y === "object" && !Array.isArray(y)) {
      const runtime = typeof y.runtime === "string" && y.runtime.trim() ? y.runtime.trim() : DEFAULT_RUNTIME;
      files = ["agent.md", ...(readers.get(runtime)?.watched ?? [])];
    }
  } catch {}
  return sha(files.map(read).join("\0"));
}

// 秘書の定義の本文の前につなぐ、エンジンが持つ共通の定義（base/common/secretary.md。読み出しは boot が渡す。読めなければ投げる＝定義の誤りとして知らせる）。
// 秘書の本文 = これ + agents/secretary/agent.md の本文（利用者の書き足しが後ろ）。base が変われば本文が変わり、defHash が変わって、今の defChanged の知らせが本人に届く
// path は、秘書が会話の中で共通の本文を開けるパス（「定義が変わった」の知らせに入れる。空なら入れない）
let secretaryBase: () => string = () => "";
let secretaryBasePath = "";
export const setSecretaryBase = (read: () => string, path = "") => void ((secretaryBase = read), (secretaryBasePath = path));
export const secretaryBaseOpenPath = () => secretaryBasePath;
const withBase = (name: string, own: string) => (name === SECRETARY ? [secretaryBase().trim(), own].filter(Boolean).join("\n\n") : own);

export const defHash = (d: { label: string; body: string }) => sha(`${d.label}\0${d.body}`);
// 実行体・その欄・道具のどれかが変われば、起こし直す印も変わる
const procSigOf = (runtime: string, sig: string, tools: string[]) => sha(`${runtime}\0${sig}\0${tools.join(",")}`);
export const defRel = (name: string) => `${agentRel(name)}/agent.md`;

export let agents = new Map<string, Agent>();
let sig = "";
const errors = new Map<string, { key: string; count: number }>(); // 読めない定義（同じ中身で 2 回続けて読めなければ、1 回だけ知らせる）

// 保存庫の新着の知らせを受け取るエージェントの名前（定義に archive: notify があるもの）
export const archiveRecipients = () => [...agents.values()].filter((a) => a.archive === "notify").map((a) => a.name);

export const labelOf = (name: string) => agents.get(name)?.label ?? peek(name).def?.label ?? name;

// label から、見えない文字・引用符・山かっこ・= を除いて整える（囲みの属性に入れても形が崩れないように）
function tidyLabel(raw: unknown) {
  return String(raw ?? "")
    .normalize("NFKC")
    .replace(/[\p{Cc}\p{Cf}\p{Default_Ignorable_Code_Point}"<>=“”„‟‘’«»]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}
const cleanLabel = (raw: unknown, name: string) => tidyLabel(raw) || name;

// しまったエージェント（agents\_retired\<名前>\）の名前と目的と PJ。agent.md を読めなければ、最後に読めた控え（画面の「しまったもの」に出す）
export function retiredMeta(name: string): { label: string; purpose: string; pj: string } {
  const d = peekRetired(name).def;
  let meta: any = {};
  try {
    const m = readText(join(AGENTS_DIR, "_retired", name, "agent.md")).replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---/);
    const y = m ? Bun.YAML.parse(m[1]) : null;
    if (y && typeof y === "object" && !Array.isArray(y)) meta = y;
  } catch {}
  return { label: cleanLabel(meta.label ?? d?.label, name), purpose: String(meta.purpose ?? d?.purpose ?? "").slice(0, 200), pj: cleanPj(meta.pj ?? d?.pj) };
}

// 画面から PJ を付け替える：agent.md の先頭の YAML の pj の行だけを書き換え、読み直す。
// label も本文も変わらないので「定義が変わった」の知らせは出ない（PJ は画面の分類で、指示ではない）
export function setPj(name: string, pj: string) {
  if (!agents.has(name)) throw new Error(`エージェントがいない: ${name}`);
  const file = join(agentDir(name), "agent.md");
  let raw: string;
  let bom = "";
  try {
    const fileText = readFileSync(file, "utf8");
    bom = fileText.charCodeAt(0) === 0xfeff ? "\ufeff" : ""; // メモ帳が付けた BOM は書き戻しても残す（setLabel と同じ）
    raw = stripBom(fileText);
  } catch {
    throw new Error(`定義（${defRel(name)}）が読めないので、PJ は付け替えられない`);
  }
  const next = withPj(raw, pj);
  if (next !== raw) writeFileSync(file, `${bom}${next}`);
  reloadDefs();
}

// agent.md などを書き換えたあとの読み直し（呼ぶ側の列が、事件の扱い（DefEvents）つきで渡す）。
// 見回り（boot/server.ts の poll）も同じ読み直しをするので、渡されていなければ次の見回りで反映される
let reloadDefs: () => void = () => {};
export const setDefReload = (fn: () => void) => void (reloadDefs = fn);

// 最後に読めた定義（session.json の控え。settings.json の中身も含む）から組み立てる。skills\ などは今のフォルダのものを使う
function fromRec(name: string): Agent | undefined {
  const t = rec(name).def;
  if (!t) return undefined;
  const runtime = t.runtime ?? DEFAULT_RUNTIME;
  const reader = readers.get(runtime);
  if (!reader) return undefined;
  const c = reader.restore(agentDir(name), t);
  const tools = restoreTools(t.tools);
  return { name, label: t.label, pj: t.pj ?? "", purpose: t.purpose ?? "", archive: t.archive, body: t.body, runtime, model: t.model, effort: t.effort, tools, driverConfig: c.driverConfig, procSig: procSigOf(runtime, c.sig, tools) };
}

function names(): string[] {
  const out = existsSync(join(agentDir(SECRETARY), "agent.md")) ? [SECRETARY] : [];
  try {
    for (const d of readdirSync(AGENTS_DIR, { withFileTypes: true }))
      if (d.isDirectory() && NAME_RE.test(d.name) && d.name !== SECRETARY && existsSync(join(AGENTS_DIR, d.name, "agent.md"))) out.push(d.name);
  } catch {}
  return out;
}

function readOne(name: string): Agent {
  const dir = agentDir(name);
  const raw = readText(join(dir, "agent.md")).replace(/\r\n/g, "\n");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  const meta: any = m ? (Bun.YAML.parse(m[1]) ?? {}) : {};
  if (typeof meta !== "object" || Array.isArray(meta)) throw new Error("先頭の設定が「名前: 値」の形になっていない");
  const runtime = typeof meta.runtime === "string" && meta.runtime.trim() ? meta.runtime.trim() : DEFAULT_RUNTIME;
  const c = readerOf(runtime).read(dir, meta);
  const tools = toolsOf(meta.tools);
  return {
    name,
    label: cleanLabel(meta.label, name),
    pj: cleanPj(meta.pj),
    purpose: String(meta.purpose ?? "").slice(0, 200),
    archive: meta.archive === "notify" ? "notify" : undefined, // 受け取るのは明示した者だけ。綴り違いで黙って全員に配らないよう、notify 以外は受け取らない扱い
    body: withBase(name, (m ? m[2] : raw).trim()),
    runtime,
    model: c.model,
    effort: c.effort,
    tools,
    driverConfig: c.driverConfig,
    procSig: procSigOf(runtime, c.sig, tools),
  };
}

// 画面から表示名（定義の label の行）を変える。書き換えるのは先頭の --- の囲みの中の label: の行だけで、ほかの行・本文には触れない。
// 読み直しと配信は見回し（boot/server.ts の poll → loadAgents → changed）に任せる：ここから直に loadAgents を呼ぶと、動いている会話への「定義が変わった」の知らせが届かない
export function setLabel(name: string, raw: unknown) {
  const cur = agents.get(name);
  if (!cur) throw new Error(`${name} はいません`);
  const label = tidyLabel(raw);
  if (!label) throw new Error("名前が空です");
  if ([...label].length > 40) throw new Error("名前が長すぎます（40 文字まで）");
  if (label === cur.label) return;
  const file = join(agentDir(name), "agent.md");
  const rawText = readFileSync(file, "utf8");
  const bom = rawText.charCodeAt(0) === 0xfeff ? "\ufeff" : ""; // メモ帳が付けた BOM は書き戻しても残す
  const src = stripBom(rawText);
  const m = src.match(/^---(\r?\n)([\s\S]*?)\1---(?=\r?\n|$)/); // 囲みの中だけを見る（本文の label: で始まる行を巻き込まない）
  if (!m) throw new Error(`定義（${defRel(name)}）の先頭に --- の囲みがないので、名前を変えられません`);
  const eol = m[1];
  const lines = m[2].split(eol);
  const line = `label: "${label.replace(/\\/g, "\\\\")}"`; // cleanLabel が " を落とすので、二重引用符はここでしか現れない。\ だけは YAML の逃げ文字なので重ねる
  const at = lines.findIndex((l) => /^label[ \t]*:/.test(l));
  if (at < 0) lines.unshift(line);
  else {
    lines[at] = line;
    // 同じ鍵が重なっている定義は、後ろの行を消す（YAML がどちらを採るかで書いた値が効かなくなる）
    for (let i = lines.length - 1; i > at; i--) if (/^label[ \t]*:/.test(lines[i])) lines.splice(i, 1);
  }
  writeFileSync(file, `${bom}---${eol}${lines.join(eol)}${eol}---${src.slice(m[0].length)}`);
}

// 読み直す。返すのは指示か label が変わったエージェント（notify なら、ev.defChanged でも知らせる）。何も変わらなければ false
export function loadAgents(ev: DefEvents, notify = true): string[] | false {
  const booting = sig === "";
  const next = new Map<string, Agent>();
  for (const name of names()) {
    // 動いている間に現れた（作った・しまったものを戻した）。控えをファイルから読み直し、しまったときの届け途中・作業中の控えは外す
    if (!booting && !agents.has(name)) {
      forget(name);
      if (unretire(rec(name))) saveSoon(name);
    }
    try {
      next.set(name, readOne(name));
      errors.delete(name);
      const r = rec(name);
      if (r.defError) (r.defError = undefined), saveSoon(name);
    } catch (e) {
      // 書きかけ・壊れたファイル：前の定義（起動したばかりなら、最後に読めた控え）を使い続ける
      const prev = agents.get(name) ?? fromRec(name);
      const msg = String(e).replace(/\s+/g, " ").slice(0, 200);
      if (prev) next.set(name, { ...prev, defError: msg });
      let key = "";
      try {
        key = unreadableKey(name);
      } catch {}
      const count = errors.get(name)?.key === key ? errors.get(name)!.count + 1 : 1;
      errors.set(name, { key, count });
      const r = rec(name);
      if (count === 2 && r.defError !== key) {
        r.defError = key;
        saveSoon(name);
        log(`エージェントの定義を読めない（${prev ? "前の定義のまま" : "一覧に出せない"}）: ${agentRel(name)}: ${msg}`);
        ev.unreadable(name, msg, !!prev);
      }
    }
  }
  if (!next.has(SECRETARY)) {
    const d = readers.get(DEFAULT_RUNTIME);
    next.set(SECRETARY, fromRec(SECRETARY) ?? { name: SECRETARY, label: "秘書", pj: "", purpose: "あなたの窓口", body: "", runtime: DEFAULT_RUNTIME, ...d?.secretaryDefault, tools: toolsOf(undefined), driverConfig: d?.empty.driverConfig, procSig: "" });
  }

  const s = JSON.stringify([...next.values()]);
  if (s === sig) return false;
  sig = s;
  const before = agents;
  agents = next;
  const diff = diffAgents(before, next, (n) => rec(n).def, (a) => readers.get(a.runtime)?.persist(a.driverConfig));
  for (const { name, def } of diff.newDefs) (rec(name).def = def), saveSoon(name);
  for (const a of diff.modelChanged) ev.modelChanged(a);
  for (const name of diff.procChanged) ev.procChanged(name);
  for (const name of before.keys()) if (!next.has(name)) ev.removed(name);
  for (const name of diff.defChanged) log(`定義が変わった: ${defRel(name)}`);
  if (notify) for (const name of diff.defChanged) ev.defChanged(name);
  return diff.defChanged;
}
