// 使用量ダイアログの「実行体」の軸（public/js/usage-runtimes.js）：並べる実行体・実行体ごとの割合・いま一番きつい枠（#329）。
// ここも DOM を組まないので、画面（usage.js）を開かずに直接呼べる
import { describe, expect, test } from "bun:test";
import { amountOf, left, railGroup, runtimeList, sharesByRuntime, tightest } from "../public/js/usage-runtimes.js";

const T = (input: number, cost = 0) => ({ cost, input, output: 0, cacheRead: 0, cacheWrite: 0 });
const D = {
  runtimeRows: [
    { runtime: "antigravity", h1: T(0), h24: T(600), d7: T(1000) },
    { runtime: "claude-code", h1: T(100, 50), h24: T(100, 50), d7: T(100, 50) },
  ],
  limitsAll: [{ at: "2026-12-14T10:00:00Z", runtime: "codex", f: 10, w: null }],
};
const win = (id: string, usedPercent: number, resetsAt = "2026-12-14T18:04:00Z") => ({ id, label: id, usedPercent, resetsAt });

describe("並べる実行体", () => {
  test("使用量の控え・利用枠の控え・動いている会話のどれかに出てくる実行体を、登録の順に並べる", () => {
    expect(runtimeList(D, [{ runtime: "codex", windows: [] }], ["claude-code", "antigravity", "codex"])).toEqual(["claude-code", "antigravity", "codex"]);
  });

  test("登録に無い実行体は後ろに、id の順で置く（色と select の並びを毎回同じにする）", () => {
    expect(runtimeList(D, [{ runtime: "zeta", windows: [] }, { runtime: "alpha", windows: [] }], ["claude-code"])).toEqual(["claude-code", "alpha", "antigravity", "codex", "zeta"]);
  });

  test("記録の無い実行体は並ばない（design：実行体が入っていない → 一覧に出さない）", () => {
    expect(runtimeList({ runtimeRows: [], limitsAll: [] }, [], ["claude-code", "codex"])).toEqual([]);
  });
});

describe("実行体ごとの割合", () => {
  test("期間の重みと、全体に対する %（重い順）。量は行の右に出すため、金額かトークン数のまま返す", () => {
    const rows = sharesByRuntime(D, "d7");
    expect(rows.map((r) => [r.runtime, r.weight, r.pct])).toEqual([
      ["antigravity", 1000, 1000 / 1.05e3 * 100],
      ["claude-code", 50, (50 / 1.05e3) * 100],
    ]);
    expect(amountOf(rows[0].tally)).toBe("1k"); // 金額を出さない実行体はトークン数
    expect(amountOf({ cost: 0, input: 12_400_000, output: 0, cacheRead: 0, cacheWrite: 0 })).toBe("12.4M");
    expect(amountOf(rows[1].tally)).toBe("$50.00"); // 金額を出す実行体は金額
  });

  test("その期間に使っていない実行体は出さない（0% の行を作らない）", () => {
    expect(sharesByRuntime(D, "h1").map((r) => r.runtime)).toEqual(["claude-code"]);
    expect(sharesByRuntime({ runtimeRows: [] }, "d7")).toEqual([]);
  });
});

describe("いま一番きつい枠", () => {
  test("実行体をまたいで、いちばん使われている枠を選ぶ。次点も返す（「（…は残り x%）」に使う）", () => {
    const t = tightest([
      { runtime: "claude-code", windows: [win("five_hour", 92), win("seven_day", 35.6)] },
      { runtime: "antigravity", windows: [win("five_hour", 88.4), win("seven_day", 3.2)] },
      { runtime: "codex", windows: [] }, // 枠を持たない実行体は候補に入らない
    ]);
    expect(t!.top.runtime).toBe("claude-code");
    expect(t!.top.window.usedPercent).toBe(92);
    expect(t!.next!.runtime).toBe("antigravity");
    expect(t!.next!.window.usedPercent).toBe(88.4);
  });

  test("枠が 1 つも無ければ null（帯を出さない）。割合の分からない枠は候補にしない", () => {
    expect(tightest([{ runtime: "codex", windows: [] }])).toBeNull();
    expect(tightest([{ runtime: "codex", windows: [{ id: "five_hour", usedPercent: null }] }])).toBeNull();
  });

  test("残りは小数 1 桁で出す（92% → 8.0%）。100 を超える枠でも負にしない", () => {
    expect(left(92)).toBe("8.0%");
    expect(left(11.6)).toBe("88.4%");
    expect(left(120)).toBe("0.0%");
  });
});

describe("左の列の実行体ごとのまとまり", () => {
  test("main の付いた枠を先頭に、残りは畳む側へ。理由はサーバーの note をそのまま持つ", () => {
    const g = railGroup({ windows: [{ ...win("a", 10), main: true }, win("b", 20), win("c", 30), { ...win("d", null as never) }], note: "x" });
    expect(g.head.map((w) => w.id)).toEqual(["a"]);
    expect(g.rest.map((w) => w.id)).toEqual(["b", "c"]);
    expect(g.note).toBe("x");
  });
  test("main が無ければ先頭の 2 つ。枠が空なら note だけ", () => {
    expect(railGroup({ windows: [win("a", 1), win("b", 2), win("c", 3)] }).head.map((w) => w.id)).toEqual(["a", "b"]);
    expect(railGroup({ windows: [], note: "経路がない" })).toEqual({ head: [], rest: [], note: "経路がない" });
  });
});
