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
  // 点検は、拾う形と、条件だけを外した形の両方を流す。ほかの理由で出ないよう、日時は今にする。
  // ID は、一時フォルダの名前などに紛れないものを使う
  const now = new Date().toISOString();
  const old = new Date(Date.now() - 30 * 86400_000).toISOString();
  const leaf = (kind: string, o: Record<string, unknown> = {}) => node("n701", { in: "t801", kind, createdAt: now, updatedAt: now, ...o });
  const box = (title = "箱") => node("t801", { title, ...QUOTE, createdAt: now, updatedAt: now });
  const msg = (id: string, by: string, o: Record<string, unknown> = {}) => ({ k: "msg", id, ts: now, by, text: "どうなった", todos: ["n701"], ...o });
  const reply = msg("m2", "secretary", { text: "確認しました" });
  const answer = msg("m1", "user", { answer: { node: "n701", rev: 1, values: { choice: "a" } } });
  const desk = (nodes: unknown[], chat: unknown[] = []) => ({ nodes, chat });
  const inBox = (n: unknown, chat: unknown[] = []) => desk([box(), n], chat);
  const many = (count: number) => desk([box(), ...Array.from({ length: count }, (_, i) => node(`n${i + 701}`, { in: "t801", kind: "hand", createdAt: now, updatedAt: now }))]);

  type Desk = ReturnType<typeof desk>;
  const cases: { name: string; id: string; hit: Desk; miss: Desk }[] = [
    { name: "回答済みのまま閉じていない", id: "n701", hit: inBox(leaf("decide", { card: CARD }), [answer, reply]), miss: inBox(leaf("decide", { card: CARD }), [msg("m1", "user"), reply]) },
    { name: "問いの準備中のまま", id: "n701", hit: inBox(leaf("decide")), miss: inBox(leaf("decide", { card: CARD })) },
    // 「動きがない」は、前の版の点検と同じく更新が 48 時間以上ないこと
    { name: "始められるのに動きのない AI の葉", id: "n701", hit: inBox(leaf("ai", { updatedAt: old })), miss: inBox(leaf("ai")) },
    // 「追いかけている」は、次に確かめる日（due）があること
    { name: "追いかけていない待ち", id: "n701", hit: inBox(leaf("wait", { who: "相手" })), miss: inBox(leaf("wait", { who: "相手", due: "2099-01-01" })) },
    { name: "担当のない待ち", id: "n701", hit: inBox(leaf("wait", { due: "2099-01-01" })), miss: inBox(leaf("wait", { who: "相手", due: "2099-01-01" })) },
    { name: "返していない書き込み", id: "n701", hit: inBox(leaf("hand"), [msg("m1", "user")]), miss: inBox(leaf("hand"), [msg("m1", "user"), reply]) },
    { name: "「未整理」に残ったもの", id: "n701", hit: desk([box("未整理"), leaf("hand")]), miss: inBox(leaf("hand")) },
    { name: "10 個を超える箱", id: "t801", hit: many(11), miss: many(10) },
  ];
  const run = (d: Desk) => {
    const r = audit({ version: 4, nodes: d.nodes }, d.chat);
    expect(r.code).toBe(0);
    return r.out;
  };
  for (const { name, id, hit, miss } of cases) {
    test(`拾う：${name}`, () => expect(run(hit)).toContain(id));
    test(`拾わない：${name}（条件に当たらない形）`, () => expect(run(miss)).not.toContain(id));
  }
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
