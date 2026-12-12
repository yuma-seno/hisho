import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { admit, isGone } from "../lib/web/gate.ts";
import { TO_CLIENT, TO_SERVER, agentNeed, checkToServer, isToServer } from "../public/js/protocol.js";

const root = join(import.meta.dir, "..");
const files = (dir: string, ext: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? files(p, ext) : p.endsWith(ext) ? [p] : [];
  });
const clientJs = files(join(root, "public/js"), ".js").filter((p) => !p.endsWith("protocol.js"));
const read = (p: string) => readFileSync(p, "utf8");

// send({ type: "x", a, b: ... }) の type と項目名を拾う（括弧の深さを見て、最上位のカンマで区切る）
function sentMessages(src: string): { type: string; keys: string[] }[] {
  const out: { type: string; keys: string[] }[] = [];
  for (const m of src.matchAll(/\bsend\(\{|=> \(\{(?= type: ")/g)) { // send({ ... }) と、電文を組む関数（chatSendMsg の `=> ({ type: "..."`）
    let i = m.index! + m[0].length, depth = 0, cur = "";
    const parts: string[] = [];
    for (; i < src.length; i++) {
      const c = src[i];
      if (depth === 0 && c === "}") break;
      if ("([{".includes(c)) depth++;
      if (")]}".includes(c)) depth--;
      if (c === "," && depth === 0) { parts.push(cur); cur = ""; } else cur += c;
    }
    parts.push(cur);
    const keys = parts.map((p) => p.trim().match(/^(\w+)/)?.[1]).filter((k): k is string => !!k);
    const type = parts.map((p) => p.trim().match(/^type:\s*"(\w+)"/)?.[1]).find(Boolean);
    if (type) out.push({ type, keys: keys.filter((k) => k !== "type") });
  }
  return out;
}

describe("画面→サーバーのメッセージ表", () => {
  test("画面が送る種類と項目は、すべて表にある", () => {
    const sent = clientJs.flatMap((p) => sentMessages(read(p)).map((s) => ({ ...s, p })));
    expect(sent.length).toBeGreaterThan(20);
    for (const s of sent) {
      expect(isToServer(s.type)).toBe(true);
      const allowed = new Set([...Object.keys(TO_SERVER[s.type as keyof typeof TO_SERVER].fields), "agent"]);
      for (const k of s.keys) expect(allowed.has(k)).toBe(true);
    }
  });

  test("表にある種類は、どれも画面のどこかから送られている", () => {
    const sent = new Set(clientJs.flatMap((p) => sentMessages(read(p)).map((s) => s.type)));
    expect(Object.keys(TO_SERVER).filter((t) => !sent.has(t))).toEqual([]);
  });

  test("相手の会話が要る種類は、画面が agent を付けている", () => {
    for (const p of clientJs)
      for (const s of sentMessages(read(p))) if (agentNeed(s.type)) expect(s.keys).toContain("agent");
  });

  test("「要約」ボタンは、エージェントの会話にだけ出す（秘書の会話には出さない）", () => {
    const line = read(join(root, "public/js/views/chat.js")).split(String.fromCharCode(10)).find((l) => l.includes('type: "compact"'));
    expect(line).toContain("SECRETARY");
  });

  test("確かめ方：知らない種類・型違いは断り、正しいものは通す", () => {
    expect(checkToServer({ type: "nope" })).toBe(false);
    expect(checkToServer({ type: "toString" })).toBe(false);
    expect(checkToServer(null)).toBe(false);
    expect(checkToServer({ type: "send", agent: "a", text: "x" })).toBe(true);
    expect(checkToServer({ type: "send", agent: "a", text: 1 })).toBe(false);
    expect(checkToServer({ type: "range", agent: "a", start: 0, end: 5 })).toBe(true);
    expect(checkToServer({ type: "range", agent: "a", start: 0.5, end: 5 })).toBe(false);
    expect(checkToServer({ type: "workSet", on: "yes" })).toBe(false);
    expect(checkToServer({ type: "workSet", on: true })).toBe(true);
    expect(checkToServer({ type: "pauseSet", on: true })).toBe(true);
    expect(checkToServer({ type: "pauseSet", on: "yes" })).toBe(false);
    expect(checkToServer({ type: "pjSet", agent: "a", pj: "経費精算" })).toBe(true);
    expect(checkToServer({ type: "pjSet", agent: "a", pj: "" })).toBe(true); // 空文字は「外す」
    expect(checkToServer({ type: "pjSet", agent: "a", pj: 5 })).toBe(false);
    expect(checkToServer({ type: "todoDone" })).toBe(false);
    expect(checkToServer({ type: "desk" })).toBe(true);
  });

  test("相手の会話の要否", () => {
    expect(agentNeed("send")).toBe("live");
    expect(agentNeed("compact")).toBe("live"); // 要約は、動いている会話にだけ渡す
    expect(agentNeed("pjSet")).toBe("live"); // PJ は動いているエージェントの定義にだけ書く
    expect(agentNeed("view")).toBe("readable");
    expect(agentNeed("desk")).toBeUndefined();
    expect(agentNeed("fileOpen")).toBeUndefined(); // 既定のアプリで開くのは、どの会話の話でもない
    expect(agentNeed("constructor")).toBeUndefined();
  });
});

describe("相手の会話がないときの断り（gone）", () => {
  const gone = (type: string, has: boolean, retired: boolean) => isGone(type, () => has, () => retired);
  test("会話が要る種類は、いないエージェントなら gone。いれば通す", () => {
    expect(gone("send", false, false)).toBe(true);
    expect(gone("send", true, false)).toBe(false);
    expect(gone("view", false, false)).toBe(true);
  });
  test("しまったものは、読むだけ（readable）なら通し、送る（live）は gone", () => {
    expect(gone("view", false, true)).toBe(false);
    expect(gone("send", false, true)).toBe(true);
    expect(gone("pjSet", false, true)).toBe(true); // しまったものの PJ は付け替えられない
  });
  test("相手が要らない種類は gone にしない", () => {
    expect(gone("desk", false, false)).toBe(false);
  });
});

describe("画面から届いたメッセージの受け入れ（web/gate.ts の admit。web/ws.ts の受け口が最初に通す）", () => {
  const go = (m: unknown, has = true, retired = false) => admit(typeof m === "string" ? m : JSON.stringify(m), () => has, () => retired);
  test("正しい形は受ける（msg と相手の名前を返す）", () => {
    expect(go({ type: "workSet", on: true })).toMatchObject({ ok: true, msg: { type: "workSet", on: true }, key: "" });
    expect(go({ type: "send", agent: "bob", text: "hi" })).toMatchObject({ ok: true, key: "bob" });
  });
  test("項目の型が合わないものは受けない（workSet の on が文字列・todoDone の id がオブジェクト・send の text が数）", () => {
    expect(go({ type: "workSet", on: "yes" }).ok).toBe(false);
    expect(go({ type: "pauseSet", on: false })).toMatchObject({ ok: true, msg: { type: "pauseSet", on: false }, key: "" });
    expect(go({ type: "todoDone", id: { x: 1 } }).ok).toBe(false);
    expect(go({ type: "send", agent: "bob", text: 5 }).ok).toBe(false);
    expect(go({ type: "range", agent: "bob", start: 1.5, end: 2 }).ok).toBe(false);
  });
  test("todoReopen は id が文字列のときだけ受ける（なし・文字列でないものは断る）", () => {
    expect(go({ type: "todoReopen", id: "t1" })).toMatchObject({ ok: true, msg: { type: "todoReopen", id: "t1" } });
    expect(go({ type: "todoReopen" }).ok).toBe(false);
    expect(go({ type: "todoReopen", id: 5 }).ok).toBe(false);
  });
  test("型が合わないものには、返事（gone など）も付けない", () => {
    expect(go({ type: "workSet", on: "yes" })).toEqual({ ok: false });
  });
  test("JSON でない・オブジェクトでない種類は受けない", () => {
    for (const raw of ["{", "null", "5", '"workSet"']) expect(go(raw)).toEqual({ ok: false });
  });
  test("一覧にない種類は受けず、画面が古いことを toast で知らせる（読み込み直し）", () => {
    for (const raw of [JSON.stringify({ type: "nope" }), JSON.stringify({}), JSON.stringify({ type: "constructor" }), JSON.stringify({ type: "ticketOpen" }), JSON.stringify({ type: "ticket", id: 1 }), JSON.stringify({ type: "closedTickets", limit: 5 })])
      expect(go(raw)).toEqual({ ok: false, reply: { type: "toast", text: "画面が古いので読み込み直してください" } });
  });
  test("相手がいないときは gone を返す（送った text は添える）。型の確かめより前", () => {
    expect(go({ type: "send", agent: "x", text: "hi" }, false)).toEqual({ ok: false, reply: { type: "gone", agent: "x", text: "hi" } });
    expect(go({ type: "view", agent: "x" }, false, true).ok).toBe(true); // しまったものは読むだけ通す
  });
  test("全エージェントの停止・再開（pauseSet）は、web/ws.ts が受けて、止める・再開するに振り分ける", () => {
    const src = read(join(root, "lib/web/ws.ts"));
    expect(src).toContain('case "pauseSet"');
    expect(src).toContain("pauseAgents()");
    expect(src).toContain("resumeAgents()");
  });
  test("web/ws.ts の受け口は admit を通してから処理する", () => {
    const src = read(join(root, "lib/web/ws.ts"));
    expect(src).toContain("const a = admit(raw,");
    expect(src).toContain("if (!a.ok)");
  });
});

describe("サーバー→画面のメッセージ一覧", () => {
  const serverSrc = [...files(join(root, "lib/web"), ".ts"), join(root, "lib/app/desk-instance.ts")].map(read).join(String.fromCharCode(10)); // 机の変化を配る desk-instance.ts も、サーバーが作る電文の出どころ
  const emitted = new Set([...serverSrc.matchAll(/\btype: "(\w+)"/g)].map((m) => m[1]));
  const handled = new Set(clientJs.flatMap((p) => [...read(p).matchAll(/\bon\("([@\w]+)"/g)].map((m) => m[1])));

  test("画面が受ける種類は、一覧にある（@open・@close は画面の中のもの）", () => {
    for (const t of handled) if (!t.startsWith("@")) expect(TO_CLIENT).toContain(t);
  });
  test("一覧の種類は、どれも画面のどこかで受けている", () => {
    expect(TO_CLIENT.filter((t) => !handled.has(t))).toEqual([]);
  });
  test("サーバーが作るメッセージの種類は、一覧にある", () => {
    for (const t of emitted) expect(TO_CLIENT).toContain(t);
  });
  test("一覧の種類は、どれもサーバーが作っている", () => {
    expect(TO_CLIENT.filter((t) => !emitted.has(t))).toEqual([]);
  });
});
