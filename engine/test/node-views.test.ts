// version 4 の机を読む側：画面に渡すデータ・画面の操作・点検（hisho audit）・リマインドの期限確認（#565）
import { describe, expect, test } from "bun:test";
import { join } from "node:path";
import { userActions } from "../lib/app/user-actions.ts";
import { AT, CARD, newDir, node, put, QUOTE, setup } from "./node-helpers.ts";

const MAIN = join(import.meta.dir, "..", "main.ts");
const daysAgo = (n: number) => new Date(Date.now() - n * 86400_000).toISOString();

describe("画面に渡すデータ", () => {
  const nodes = () => [
    node("t1", { title: "開いている箱", ...QUOTE }),
    node("n1", { in: "t1", kind: "decide", card: CARD, after: ["n3"] }),
    node("n4", { in: "t1", kind: "ai", doneAt: daysAgo(30) }),
    node("t2", { title: "別の箱", ...QUOTE }),
    node("n2", { in: "t2" }),
    node("n3", { in: "n2", kind: "ai", doneAt: daysAgo(30) }),
    node("t3", { title: "古い箱", ...QUOTE }),
    node("n5", { in: "t3", kind: "ai", doneAt: daysAgo(30) }),
  ];
  test("開いた葉のある箱の中身全部と、after で指す別の木のノードと祖先。古い箱は渡さず、カードは含めない", () => {
    const sent = (setup({ nodes: nodes() }).desk.snapshot() as any).nodes;
    expect(sent.map((x: any) => x.id).sort()).toEqual(["n1", "n2", "n3", "n4", "t1", "t2"]);
    expect(sent.filter((x: any) => x.card)).toEqual([]);
  });
  test("カードは詳細を開いたときに渡す", () => {
    const d = setup({ nodes: nodes() });
    expect((d.desk.todoDetailMsg("n1") as any).node.card.ask).toBe(CARD.ask);
  });
  test("画面の優先度の札は、ノードに効き、秘書に知らせる", () => {
    const d = setup({ nodes: nodes() });
    const notices: string[] = [];
    userActions({ desk: d.desk, secretary: "secretary", hasAgent: () => true, labelOf: (x) => x, deliverAsUser: () => {}, attach: (t) => String(t), notify: (_, body) => void notices.push(body) }).setPriority("n1", 90);
    expect(d.savedNode("n1").priority).toBe(90);
    expect(notices.join()).toContain("n1");
  });
});

describe("hisho audit", () => {
  const audit = (todo: unknown, chat: unknown[] = []) => {
    const dir = newDir();
    put(join(dir, "todo.json"), todo);
    put(join(dir, "chat.jsonl"), chat.map((c) => JSON.stringify(c) + "\n").join(""));
    const r = Bun.spawnSync([process.execPath, MAIN, "audit", dir], { env: process.env as Record<string, string> });
    return { code: r.exitCode, out: r.stdout.toString() + r.stderr.toString() };
  };
  const msg = (id: string, todos: string[], o: Record<string, unknown> = {}) => ({ k: "msg", id, ts: AT, by: "user", text: "どうなった", todos, ...o });

  const cases: [string, unknown[], unknown[]?][] = [
    ["回答済みのまま閉じていない", [node("n1", { kind: "decide", card: CARD, in: "t1" })], [msg("m1", ["n1"], { answer: { node: "n1", rev: 1, values: {} } })]],
    ["問いの準備中のまま", [node("n1", { kind: "decide", in: "t1" })]],
    ["始められるのに動きのない AI の葉", [node("n1", { kind: "ai", in: "t1" })]],
    ["追いかけていない待ち", [node("n1", { kind: "wait", in: "t1" })]],
    ["返していない書き込み", [node("n1", { kind: "hand", in: "t1" })], [msg("m1", ["n1"])]],
    ["「未整理」に残ったもの", [node("t9", { title: "未整理", ...QUOTE }), node("n1", { kind: "hand", in: "t9" })]],
  ];
  for (const [name, nodes, chat] of cases)
    test(`拾う：${name}`, () => {
      const r = audit({ version: 4, nodes: [node("t1", { title: "箱", ...QUOTE }), ...nodes] }, chat);
      expect(r.code).toBe(0);
      expect(r.out).toContain("n1");
    });
  test("10 個を超える箱を拾う", () => {
    const r = audit({ version: 4, nodes: [node("t1", QUOTE), ...Array.from({ length: 11 }, (_, i) => node(`n${i + 1}`, { in: "t1", kind: "ai", updatedAt: new Date().toISOString() }))] });
    expect(r.code).toBe(0);
    expect(r.out).toContain("t1");
  });
  test("知らない版は、変換せずに止まる", () => {
    const r = audit({ version: 5, nodes: [node("n1", { kind: "ai" })] });
    expect(r.code).not.toBe(0);
    expect(r.out).toContain("version 5");
  });
});

describe("リマインドの期限確認", () => {
  // 机はワークスペースから 1 度だけ読まれるので、子プロセスで確かめる
  const due = (nodes: unknown[]) => {
    const ws = newDir();
    put(join(ws, "agents", "secretary", "desk", "todo.json"), { version: 4, nodes });
    const code = `const m = await import(${JSON.stringify(join(import.meta.dir, "..", "lib", "boot", "remind-patrol.ts"))}); console.log("due=" + m.realQuietSources().due()); process.exit(0);`;
    return Bun.spawnSync([process.execPath, "-e", code], { env: { ...(process.env as Record<string, string>), HISHO_WORKSPACE: ws } }).stdout.toString();
  };
  const box = node("t1", QUOTE);
  test("期限の来た開いた葉があれば true", () => {
    expect(due([box, node("n1", { in: "t1", kind: "ai", due: "2020-01-01" })])).toContain("due=true");
  });
  test("済んだ葉の期限は見ない", () => {
    expect(due([box, node("n1", { in: "t1", kind: "ai", due: "2020-01-01", doneAt: AT })])).toContain("due=false");
  });
});
