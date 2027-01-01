// 秘書の道具 node_list・node_read・node_edit（#565）。道具を呼び、返りと保存された todo.json（version 4）で確かめる
import { describe, expect, test } from "bun:test";
import { join } from "node:path";
import { CARD, node, put, QUOTE, setup, WHY } from "./node-helpers.ts";

const edit = (ops: unknown[]) => ({ ops, ...WHY });
// 一番上 → 人の葉・AI の葉
const small = () => [
  node("t1", { title: "経費精算", ...QUOTE }),
  node("t2", { title: "領収書を出す", in: "t1", kind: "hand" }),
  node("s1", { title: "集計を作る", in: "t1", kind: "ai" }),
];

describe("道具の並び", () => {
  test("秘書には node_* があり、todo_*・task_*・report はない", () => {
    const names = Object.keys(setup().tools);
    for (const n of ["node_list", "node_read", "node_edit", "request"]) expect(names).toContain(n);
    expect(names.filter((n) => n.startsWith("todo_") || n.startsWith("task_") || n === "report")).toEqual([]);
  });
});

describe("node_edit", () => {
  test("同じ呼び出しで足したノードは仮の名前で指せる。ID は n1… で、todo.json は version 4", async () => {
    const d = setup();
    const r = await d.call(
      "node_edit",
      edit([
        { op: "add", ref: "@p", title: "経費精算", ...QUOTE },
        { op: "add", ref: "@a", title: "集計を作る", in: "@p", kind: "ai", priority: 50 },
        { op: "add", title: "領収書を出す", in: "@p", after: ["@a"], kind: "hand", priority: 40 },
      ]),
    );
    expect(r.isError).toBeFalsy();
    expect(d.saved().version).toBe(4);
    const [p, a, h] = ["経費精算", "集計を作る", "領収書を出す"].map((t) => d.byTitle(t));
    expect([p.id, a.id, h.id].every((id) => /^n\d+$/.test(id))).toBe(true);
    expect(a.in).toBe(p.id);
    expect(h.after).toEqual([a.id]);
    expect(r.text).toContain(a.id); // 始められる AI の作業
  });

  test("done で次が始まり、新しくあなたの番になったものを知らせる。reopen で戻る", async () => {
    const d = setup({ nodes: [...small(), node("t3", { title: "確認する", in: "t1", kind: "check", after: ["s1"] })] });
    const r = await d.call("node_edit", edit([{ op: "done", id: "s1", note: "表にした" }]));
    expect(r.isError).toBeFalsy();
    expect(r.text).toContain("t3");
    expect(d.savedNode("s1")).toMatchObject({ doneBy: "secretary", doneNote: "表にした" });
    expect(d.savedNode("s1").doneAt).toBeString();
    await d.call("node_edit", edit([{ op: "reopen", id: "s1" }]));
    expect(d.savedNode("s1").doneAt).toBeUndefined();
  });

  test("drop したノードは消えず、後のノードを止めない", async () => {
    const d = setup({ nodes: [...small(), node("t3", { in: "t1", kind: "check", after: ["s1"] })] });
    const r = await d.call("node_edit", edit([{ op: "drop", id: "s1" }]));
    expect(d.savedNode("s1")).toMatchObject({ dropped: true });
    expect(r.text).toContain("t3");
  });

  test("中身を移して空になった箱は、優先度を付けずに取りやめられる", async () => {
    const d = setup({ nodes: [...small(), node("n1", { priority: undefined }), node("t3", { in: "n1", kind: "hand", ...QUOTE })] });
    const r = await d.call("node_edit", edit([{ op: "set", id: "t3", in: "t1" }, { op: "drop", id: "n1" }]));
    expect(r.isError).toBeFalsy();
    expect(d.savedNode("n1")).toMatchObject({ dropped: true });
    expect(d.savedNode("t3").in).toBe("t1");
  });

  const bad: [string, unknown][] = [
    ["存在しない ID", { op: "set", id: "t99", title: "x" }],
    ["after の循環", { op: "set", id: "t2", after: ["t2"] }],
    ["祖先を指す after", { op: "set", id: "t2", after: ["t1"] }],
    ["kind を持つ親", { op: "set", id: "t1", kind: "hand" }],
    ["priority のない葉", { op: "add", title: "x", in: "t1", kind: "ai" }],
    ["quote も link もない人の葉", { op: "add", title: "x", kind: "hand", priority: 1 }],
  ];
  for (const [name, op] of bad)
    test(`${name}は断り、同じ呼び出しの正しい操作も保存しない`, async () => {
      const d = setup({ nodes: small() });
      const before = JSON.stringify(d.saved());
      const r = await d.call("node_edit", edit([{ op: "done", id: "s1" }, op]));
      expect(r.isError).toBe(true);
      expect(JSON.stringify(d.saved())).toBe(before);
    });

  test("チャットを元の場所にするなら、quote はそのユーザーの書き込みにある言葉だけ", async () => {
    const d = setup();
    const m = d.desk.chatPost("user", { text: "経費の件を進めてください" }).message.id;
    const add = (quote: string) => d.call("node_edit", edit([{ op: "add", title: "経費", kind: "hand", priority: 1, quote, link: m }]));
    expect((await add("全部やめてください")).isError).toBe(true);
    expect((await add("経費の件を進めて")).isError).toBeFalsy();
  });

  test("中のノードが 10 個を超えても保存し、警告を返す", async () => {
    const d = setup({ nodes: [node("t1", QUOTE)] });
    const r = await d.call("node_edit", edit(Array.from({ length: 11 }, (_, i) => ({ op: "add", title: `作業${i}`, in: "t1", kind: "ai", priority: 1 }))));
    expect(r.isError).toBeFalsy();
    expect(r.text).toContain("10 個");
    expect(d.saved().nodes).toHaveLength(12);
  });

  test("読んでいないユーザーの書き込みがあれば、一度断って全文を返し、何も保存しない", async () => {
    let unseen = [{ m: "m5", text: "やっぱり末日にして" }];
    const d = setup({ nodes: small(), unseen: () => unseen.splice(0) });
    const first = await d.call("node_edit", edit([{ op: "done", id: "s1" }]));
    expect(first.isError).toBe(true);
    expect(first.text).toContain("やっぱり末日にして");
    expect(d.savedNode("s1").doneAt).toBeUndefined();
    expect((await d.call("node_edit", edit([{ op: "done", id: "s1" }]))).isError).toBeFalsy();
  });
});

describe("判断カード（cardPath）", () => {
  const decide = (cardPath: string) => edit([{ op: "add", title: "締め日", kind: "decide", priority: 90, cardPath, ...QUOTE }]);

  test("カードのない判断は、問いの準備が要るものとして知らせる", async () => {
    const d = setup();
    const r = await d.call("node_edit", edit([{ op: "add", title: "締め日", kind: "decide", priority: 90, ...QUOTE }]));
    expect(r.text).toContain(d.byTitle("締め日").id);
    expect((await d.call("node_list", { state: "you" })).text).not.toContain("締め日");
  });

  test("中身の写しを保存する（元のファイルを変えても変わらない）", async () => {
    const d = setup();
    const file = join(d.workspace, "cards", "a.json");
    put(file, CARD);
    expect((await d.call("node_edit", decide("cards/a.json"))).isError).toBeFalsy();
    put(file, { ...CARD, html: CARD.html.replace("締め日を何日にするか", "別の問い") });
    expect(d.byTitle("締め日").card).toEqual(CARD);
  });

  test("ファイルがない・JSON でない・問いのないカードは断り、何も足さない", async () => {
    const d = setup();
    put(join(d.workspace, "cards", "broken.json"), "{html:");
    put(join(d.workspace, "cards", "short.json"), { html: "<p>問いのない説明</p>", options: CARD.options, recommend: "a" });
    for (const [path, why] of [["cards/none.json", "none.json"], ["cards/broken.json", "broken.json"], ["cards/short.json", "desc-action"]]) {
      const r = await d.call("node_edit", decide(path));
      expect(r.isError).toBe(true);
      expect(r.text).toContain(why);
    }
    expect(d.desk.startupNotes).toEqual([]);
    expect((await d.call("node_list", {})).text).not.toContain("締め日");
  });

  const answered = () => ({
    nodes: [node("n1", { title: "締め日", kind: "decide", card: CARD, ...QUOTE })],
    chat: [{ k: "msg", id: "m1", ts: "2026-11-02T00:00:00.000Z", by: "user", text: "25日で", todos: ["n1"], answer: { node: "n1", rev: 1, values: { choice: "a" } } }],
  });

  test("回答のあるノードは、あなたの番ではない。reask で版が上がり、番に戻る", async () => {
    const d = setup(answered());
    expect((await d.call("node_list", { state: "you" })).text).not.toContain("締め日");
    const r = await d.call("node_edit", edit([{ op: "reask", id: "n1" }]));
    expect(d.savedNode("n1").askRev).toBe(2);
    expect(r.text).toContain("n1");
    expect((await d.call("node_list", { state: "you" })).text).toContain("締め日");
  });

  test("問いの文を変えると版が上がる。言い直し（reword）なら上がらない", async () => {
    const d = setup(answered());
    put(join(d.workspace, "cards", "b.json"), { ...CARD, html: CARD.html.replace("締め日を何日にするか", "締め日はいつにするか") });
    await d.call("node_edit", edit([{ op: "set", id: "n1", cardPath: "cards/b.json", reword: true }]));
    expect(d.savedNode("n1").askRev).toBe(1);
    put(join(d.workspace, "cards", "c.json"), { ...CARD, html: CARD.html.replace("締め日を何日にするか", "締め日と支払日をどうするか") });
    await d.call("node_edit", edit([{ op: "set", id: "n1", cardPath: "cards/c.json" }]));
    expect(d.savedNode("n1").askRev).toBe(2);
  });

  test("node_read は、詳細・カード・回答・直接の前後を返す", async () => {
    const a = answered();
    const d = setup({ ...a, nodes: [...a.nodes, node("s1", { title: "下調べ", kind: "ai", doneAt: "2026-11-01T00:00:00.000Z" }), node("n2", { title: "通知を出す", kind: "ai", after: ["n1"] })].map((x: any) => (x.id === "n1" ? { ...x, after: ["s1"] } : x)) });
    const { text } = await d.call("node_read", { id: "n1" });
    for (const s of ["締め日を何日にするか", "25日で", "下調べ", "通知を出す", QUOTE.quote]) expect(text).toContain(s);
  });
});

describe("node_list", () => {
  test("引数なしは一番上の集計とあなたの番だけ。in で中を見る", async () => {
    const d = setup({ nodes: small() });
    const top = (await d.call("node_list")).text;
    expect(top).toContain("経費精算");
    expect(top).toContain("領収書を出す");
    expect(top).not.toContain("集計を作る");
    expect((await d.call("node_list", { in: "t1" })).text).toContain("集計を作る");
    expect((await d.call("node_list", { state: "ai" })).text).toContain("集計を作る");
  });
  test("多くても 1 回 8,000 字まで", async () => {
    const nodes = [node("t1", QUOTE), ...Array.from({ length: 300 }, (_, i) => node(`t${i + 2}`, { title: "長い題名".repeat(10), in: "t1", kind: "hand" }))];
    const r = await setup({ nodes }).call("node_list", { in: "t1" });
    expect(r.isError).toBeFalsy();
    expect(r.text.length).toBeLessThanOrEqual(8000);
  });
});

describe("チャットの付け先", () => {
  test("s を含むどのノードにも付けられる。ないノードは断る", async () => {
    const d = setup({ nodes: [...small(), node("n1", { kind: "ai" })] });
    for (const id of ["s1", "t2", "n1"]) expect((await d.call("chat_post", { text: "進みました", todos: [id] })).isError).toBeFalsy();
    expect((await d.call("chat_post", { text: "x", todos: ["n99"] })).isError).toBe(true);
  });
});

describe("node_edit の返りは、番号に題名を添える", () => {
  test("新しく番になった・問いの準備が要る・始められる AI の作業", async () => {
    const d = setup();
    const r = await d.call(
      "node_edit",
      edit([
        { op: "add", ref: "@p", title: "経費精算", ...QUOTE },
        { op: "add", title: "領収書を出す", in: "@p", kind: "hand", priority: 50 },
        { op: "add", title: "締め日を決める", in: "@p", kind: "decide", priority: 50 },
        { op: "add", title: "集計を作る", in: "@p", kind: "ai", priority: 50 },
      ]),
    );
    const line = (head: string) => r.text.split("\n").find((l: string) => l.startsWith(head));
    const named = (title: string) => `${d.byTitle(title).id}「${title}」`;
    expect(line("新しくユーザーの番になった")).toContain(named("領収書を出す"));
    expect(line("問いの準備が要る")).toContain(named("締め日を決める"));
    expect(line("始められる AI の作業")).toContain(named("集計を作る"));
  });
});
