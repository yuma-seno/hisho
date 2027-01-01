// 自分以外の作業の見分け（#612）：wait の担当（who）と、一覧・図に出る担当と前後関係
import { describe, expect, test } from "bun:test";
// @ts-ignore 画面の JS には型がない
import { model } from "../public/js/flow-logic.js";
// @ts-ignore
import { AT, node, setup, WHY } from "./node-helpers.ts";

const edit = (ops: unknown[]) => ({ ops, ...WHY });
const tree = () => [node("t1", { title: "経費精算" }), node("a", { in: "t1", kind: "ai", who: "dev" }), node("w", { in: "t1", kind: "wait", who: "田中さん", after: ["a"] })];

describe("wait には担当（who）が要る", () => {
  const bad: [string, unknown][] = [
    ["who のない wait を足す", { op: "add", title: "返事", in: "t1", kind: "wait", priority: 50 }],
    ["空白だけの who", { op: "add", title: "返事", in: "t1", kind: "wait", priority: 50, who: "  " }],
    ["who のない作業を wait にする", { op: "set", id: "b", kind: "wait" }],
    ["wait の who を消す", { op: "set", id: "w", who: "" }],
  ];
  test.each(bad)("断る：%s", async (_, op) => {
    const d = setup({ nodes: [...tree(), node("b", { in: "t1", kind: "ai" })] });
    const r = await d.call("node_edit", edit([op]));
    expect(r.isError).toBe(true);
    expect(r.text).toContain("who");
  });

  test("担当のない今のデータは、読めて、ほかの編集も済にするのも戻すのも止めない", async () => {
    const d = setup({ nodes: [...tree(), node("old", { in: "t1", kind: "wait" })] });
    expect((await d.call("node_list", { in: "t1" })).text).toContain("[old]");
    for (const op of [{ op: "set", id: "old", due: "2026-12-01" }, { op: "done", id: "old" }, { op: "reopen", id: "old" }]) {
      const r = await d.call("node_edit", edit([op]));
      expect(r.isError, r.text).toBeFalsy();
    }
  });
});

describe("担当と前後関係が読める", () => {
  test("node_list の行に、担当と after が出る（箱の行にも after が出る）", async () => {
    const d = setup({ nodes: [...tree(), node("box", { in: "t1", after: ["w"] }), node("c", { in: "box", kind: "ai" })] });
    const lines = (await d.call("node_list", { in: "t1" })).text.split("\n");
    const line = (id: string) => lines.find((l) => l.startsWith(`- [${id}]`))!;
    expect(line("w")).toContain("担当 田中さん");
    expect(line("w")).toContain("after a");
    expect(line("box")).toContain("after w");
  });

  test("図の箱の担当は、済んでいない中の作業の分が、同じ名前は 1 回ずつ出る", async () => {
    const M = model([
      ...tree(),
      node("box", { in: "t1" }),
      node("c", { in: "box", kind: "wait", who: "佐藤さん" }),
      node("d", { in: "t1", kind: "wait", who: "田中さん" }),
      node("e", { in: "t1", kind: "wait", who: "済んだ会社", doneAt: AT }),
    ]);
    const { owners } = await import("../public/js/views/flow-words.js");
    const html: string = owners(M, M.byId.get("t1"));
    expect(html.match(/田中さん/g)).toHaveLength(1);
    expect(html).toContain("佐藤さん");
    expect(html).not.toContain("済んだ会社");
  });
});
