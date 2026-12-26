// 仕事の画面の計算（public/js/flow-logic.js）：ノードは 1 種類。親の after は中にかかり、親の番は中から決まる
import { describe, expect, test } from "bun:test";
// @ts-ignore 画面の JS には型がない
import { model } from "../public/js/flow-logic.js";

const N = (id: string, parent: string | null, o = {}) => ({ id, parent, after: [] as string[], ...o });
const M = model([
  N("p", null),
  N("a", "p", { type: "decide" }),
  N("g", "p", { after: ["a"] }),
  N("g1", "g", { type: "ai" }),
  N("z", "p", { type: "check", after: ["g"] }),
]);

describe("フローの計算", () => {
  test("親の after は中の葉にかかり、親の番は中の葉から決まる", () => {
    expect(M.state(M.byId.get("g1"))).toBe("later");
    expect(M.state(M.byId.get("p"))).toBe("you");
  });
  test("前後のつながりは、親でも葉でも同じ引き方", () => {
    expect([...M.before("z")].sort()).toEqual(["a", "g1"]);
    expect(M.directBefore(M.byId.get("g1"))).toEqual(["a"]);
    expect(M.directAfter(M.byId.get("g1"))).toEqual(["z"]);
  });
  test("閉じた親には、矢印をまとめて付ける", () => {
    expect(M.edges("p", new Set(["p"])).map((e: { id: string }) => e.id)).toEqual(["a>g", "g>z"]);
  });
});
