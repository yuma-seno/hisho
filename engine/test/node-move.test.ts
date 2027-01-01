// 仕事の図の組み替え（#612）：並び替え・移動（move）と、複数のノードの一括指定（ids）。
// 道具 node_edit を呼び、保存された todo.json・画面に渡る並び・図の配置で確かめる
import { describe, expect, test } from "bun:test";
import { createRequire } from "node:module";
import { snapshot } from "../lib/core/desk-view.ts";
// @ts-ignore 画面の JS には型がない
import { model } from "../public/js/flow-logic.js";
// @ts-ignore
import { node, QUOTE, setup, WHY } from "./node-helpers.ts";

const edit = (ops: unknown[]) => ({ ops, ...WHY });
// PJ の中に 3 つの作業と 1 つの箱（中に 1 件）。別の PJ が 1 つ
const tree = () => [
  node("t1", { title: "経費精算", ...QUOTE }),
  node("a", { in: "t1", kind: "ai" }),
  node("b", { in: "t1", kind: "ai" }),
  node("c", { in: "t1", kind: "ai" }),
  node("box", { in: "t1" }),
  node("d", { in: "box", kind: "ai" }),
  node("t2", { title: "別の PJ" }),
  node("e", { in: "t2", kind: "ai" }),
];
const kids = (d: ReturnType<typeof setup>, parent?: string): string[] => d.saved().nodes.filter((x: any) => x.in === parent).map((x: any) => x.id);
const move = async (ops: unknown[]) => {
  const d = setup({ nodes: tree() });
  const r = await d.call("node_edit", edit(ops));
  expect(r.isError, r.text).toBeFalsy();
  return d;
};

describe("node_edit の move", () => {
  test("before の直前に並び替える。node_list にも画面にも同じ順で出る", async () => {
    const d = await move([{ op: "move", id: "c", before: "a" }]);
    expect(kids(d, "t1")).toEqual(["c", "a", "b", "box"]);
    const listed = (await d.call("node_list", { in: "t1" })).text;
    expect(listed.indexOf("[c]")).toBeLessThan(listed.indexOf("[a]"));
    expect(snapshot(d.desk).nodes.filter((x) => x.in === "t1").map((x) => x.id)).toEqual(["c", "a", "b", "box"]);
  });

  test("before を省くと末尾", async () => {
    expect(kids(await move([{ op: "move", id: "a" }]), "t1")).toEqual(["b", "c", "box", "a"]);
  });

  test("in で親を移す。中のノードも一緒に動く", async () => {
    const d = await move([{ op: "move", id: "box", in: "t2", before: "e" }]);
    expect(kids(d, "t2")).toEqual(["box", "e"]);
    expect(kids(d, "box")).toEqual(["d"]);
  });

  test("in の空文字は一番上。before で一番上の順も決められる", async () => {
    const d = await move([{ op: "move", id: "box", in: "", before: "t1" }]);
    expect(kids(d)).toEqual(["box", "t1", "t2"]);
    expect(snapshot(d.desk).tops).toEqual(["box", "t1", "t2"]);
  });

  test("ids は渡した順に並ぶ", async () => {
    expect(kids(await move([{ op: "move", ids: ["c", "a"], before: "b" }]), "t1")).toEqual(["c", "a", "b", "box"]);
    expect(kids(await move([{ op: "move", ids: ["c", "a"], in: "t2" }]), "t2")).toEqual(["e", "c", "a"]);
  });

  test("同じ呼び出しで足した箱（仮の名前）にまとめ入れられる", async () => {
    const d = await move([
      { op: "add", ref: "@g", title: "集計がそろう", in: "t1" },
      { op: "move", ids: ["a", "b"], in: "@g" },
    ]);
    const g = d.byTitle("集計がそろう").id;
    expect(kids(d, g)).toEqual(["a", "b"]);
    expect(kids(d, "t1")).toEqual(["c", "box", g]);
  });

  test("並び替えだけでも、変更の理由が記録に残る", async () => {
    const d = await move([{ op: "move", id: "c", before: "a" }]);
    expect(d.desk.changesPage("c").items[0]).toMatchObject({ action: "update", summary: WHY.summary });
  });

  const bad: [string, unknown, string][] = [
    ["before が移す先の兄弟でない", { op: "move", id: "a", before: "d" }, "before"],
    ["before が移すもの自身", { op: "move", ids: ["a", "b"], before: "b" }, "before"],
    ["自分の中へ移す", { op: "move", id: "box", in: "d" }, "循環"],
    ["ない親へ移す", { op: "move", id: "a", in: "zz" }, "ノードがない"],
    ["in を省いて、親の違うものを一緒に移す", { op: "move", ids: ["a", "d"] }, "in"],
    ["id と ids の併用", { op: "move", id: "a", ids: ["b"] }, "ids"],
    ["同じ ID を 2 回", { op: "move", ids: ["a", "a"] }, "ids"],
    ["空の ids", { op: "move", ids: [] }, "ids"],
    ["move でほかの欄を変える", { op: "move", id: "a", title: "x" }, "title"],
    ["move 以外の before", { op: "set", id: "a", before: "b" }, "before"],
    ["ids を受けない操作の ids", { op: "reask", ids: ["a"] }, "ids"],
  ];
  test.each(bad)("断って何も保存しない：%s", async (_, op, word) => {
    const d = setup({ nodes: tree() });
    const r = await d.call("node_edit", edit([op]));
    expect(r.isError).toBe(true);
    expect(r.text).toContain(word);
    expect(d.saved().nodes).toEqual(tree());
  });
});

describe("node_edit の ids（一括）", () => {
  test("set で after をまとめて張り替える", async () => {
    const d = await move([{ op: "set", ids: ["b", "c"], after: ["a"] }]);
    expect([d.savedNode("b").after, d.savedNode("c").after]).toEqual([["a"], ["a"]]);
  });

  test("done・drop をまとめてする", async () => {
    const d = await move([
      { op: "done", ids: ["a", "b"] },
      { op: "drop", ids: ["c", "e"] },
    ]);
    for (const id of ["a", "b"]) expect(d.savedNode(id).doneAt).toBeString();
    for (const id of ["c", "e"]) expect(d.savedNode(id).dropped).toBe(true);
  });

  test("set の link のメッセージは、ids の全部に付く", async () => {
    const d = setup({ nodes: tree() });
    const m = d.desk.chatPost("user", { text: "この 2 件は同じ話" }).message.id;
    const r = await d.call("node_edit", edit([{ op: "set", ids: ["a", "b"], link: m }]));
    expect(r.isError, r.text).toBeFalsy();
    expect(d.desk.messages.find((x) => x.id === m)!.todos).toEqual(["a", "b"]);
  });
});

describe("並び替えた順は、図の配置にも出る", () => {
  const ELK = createRequire(import.meta.url)("../public/vendor/elk-0.12.2.bundled.js");

  // 図と同じ指定で配置し、同じ列の箱を上から並べて返す
  const columns = async (d: ReturnType<typeof setup>, ids: string[]) => {
    const M = model(snapshot(d.desk).nodes);
    const open = new Set(snapshot(d.desk).nodes.filter((x) => M.kids.get(x.id).length).map((x) => x.id));
    const { graph } = await import("../public/js/views/flow-layout.js");
    const laid = await new ELK().layout(graph(M, M.byId.get("t1"), open, new Set()));
    const all = (n: any): any[] => [n, ...(n.children ?? []).flatMap(all)];
    const at = all(laid).filter((n) => ids.includes(n.id));
    // 左右が重なる箱を同じ列とする（開いた箱は幅が違うので、左端はそろわない）
    const cols: any[][] = [];
    let right = -1;
    for (const n of at.sort((a, b) => a.x - b.x)) {
      if (n.x > right) cols.push([]);
      cols.at(-1)!.push(n);
      right = Math.max(right, n.x + n.width);
    }
    return cols.map((c) => c.sort((a, b) => a.y - b.y).map((n) => n.id));
  };

  test("前後のないノードは、兄弟の順に上から並ぶ", async () => {
    for (const ids of [["a", "b", "c", "box"], ["c", "box", "a", "b"], ["box", "c", "b", "a"]])
      expect(await columns(await move([{ op: "move", ids, in: "t1" }]), ids)).toEqual([ids]);
  });

  test("前後でつないだノードも、同じ列の中は兄弟の順", async () => {
    const d = await move([
      { op: "set", id: "d", after: ["a", "b", "c"] },
      { op: "move", ids: ["c", "a", "b"], before: "box" },
    ]);
    expect((await columns(d, ["a", "b", "c"]))[0]).toEqual(["c", "a", "b"]);
  });
});
