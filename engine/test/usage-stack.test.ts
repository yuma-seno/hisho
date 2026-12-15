// 使用量の推移の積み上げ棒（public/js/usage-stack.js）：ダイアログの 2 つの積み方（#329）。
// 「すべて」は実行体ごと（どのツールが使ったか）に積み、実行体を選ぶと、その実行体の中をエージェントごとに積む。
// 画面は、返ってきた段に色と高さを付けるだけ（DOM を組まないので、ここから直接呼べる）
import { describe, expect, test } from "bun:test";
import { stackByAgent, stackByRuntime } from "../public/js/usage-stack.js";

const T = (input: number, cost = 0) => ({ cost, input, output: 0, cacheRead: 0, cacheWrite: 0 });
// spendDetail が返す形（エージェントごとの rows・by と、実行体ごとの runtimeRows・byRuntime・byRuntimeAgent）
const D = {
  // rows・runtimeRows は spendDetail が重い順に並べて返す（画面は並べ替えない）
  rows: [
    { agent: "a", runtimes: ["antigravity"], d7: T(300), h24: T(200), byRuntime: { antigravity: { h1: 200, h24: 200, d7: 300 } } },
    { agent: "b", runtimes: ["antigravity"], d7: T(200), h24: T(100), byRuntime: { antigravity: { h1: 100, h24: 100, d7: 200 } } },
    { agent: "秘書", runtimes: ["claude-code"], d7: T(100, 50), h24: T(100, 50), byRuntime: { "claude-code": { h1: 50, h24: 50, d7: 50 } } },
  ],
  runtimeRows: [
    { runtime: "antigravity", d7: T(500), h24: T(300) },
    { runtime: "claude-code", d7: T(100, 50), h24: T(100, 50) },
  ],
  days: [
    { d: "2026-12-13", by: { 秘書: 50, a: 300 }, byRuntime: { "claude-code": 50, antigravity: 300 }, byRuntimeAgent: { antigravity: { a: 300 }, "claude-code": { 秘書: 50 } } },
    { d: "2026-12-14", by: { b: 200 }, byRuntime: { antigravity: 200 }, byRuntimeAgent: { antigravity: { b: 200 } } },
  ],
  hours: [
    { t: new Date("2026-12-14T10:00:00").getTime(), by: { a: 300, b: 100 }, byRuntime: { antigravity: 300, "claude-code": 100 }, byRuntimeAgent: { antigravity: { a: 300 }, "claude-code": { 秘書: 100 } } },
  ],
};

describe("推移の積み上げ棒（すべて：実行体ごと）", () => {
  test("同じ日を byRuntime で積み、実行体の id をそのまま段の名前にする（どのツールが使ったかが分かる）", () => {
    const { top, buckets } = stackByRuntime(D, "7d");
    expect(top).toEqual(["antigravity", "claude-code"]); // 7 日の重い順
    expect(buckets.map((b) => b.label)).toEqual(["12/13", "12/14"]);
    expect(buckets[0].parts).toEqual([["antigravity", 300], ["claude-code", 50], ["", 0]]);
    expect(buckets[0].total).toBe(350);
    expect(buckets[1].parts).toEqual([["antigravity", 200], ["claude-code", 0], ["", 0]]);
  });

  test("24 時間は時ごとの byRuntime を積む", () => {
    const { top, buckets } = stackByRuntime(D, "24h");
    expect(buckets.map((b) => b.label)).toEqual(["10時"]);
    expect(buckets[0].parts).toEqual([["antigravity", 300], ["claude-code", 100], ["", 0]]);
    expect(top).toEqual(["antigravity", "claude-code"]);
  });

  test("4 つを超えたら「ほか」にまとめる", () => {
    const many = {
      runtimeRows: ["r1", "r2", "r3", "r4", "r5"].map((runtime, i) => ({ runtime, d7: T(500 - i * 100), h24: T(500 - i * 100) })),
      days: [{ d: "2026-12-14", byRuntime: { r1: 500, r2: 400, r3: 300, r4: 200, r5: 100 } }],
    };
    const { top, buckets } = stackByRuntime(many, "7d");
    expect(top).toEqual(["r1", "r2", "r3", "r4"]);
    expect(buckets[0].parts.at(-1)).toEqual(["", 100]); // r5 は「ほか」
    expect(buckets[0].total).toBe(1500);
  });

  test("控えに実行体ごとの分が無い（古い控え）ときは、空の棒にする（落ちない）", () => {
    const { top, buckets } = stackByRuntime({ rows: [], days: [{ d: "2026-12-14", by: {} }] }, "7d");
    expect(top).toEqual([]);
    expect(buckets[0].total).toBe(0);
  });
});

describe("推移の積み上げ棒（実行体を選んだとき：その実行体の中のエージェントごと）", () => {
  test("選んだ実行体の重みだけを、エージェントごとに積む（ほかの実行体の分は段に入れない）", () => {
    const { top, buckets } = stackByAgent(D, "7d", "antigravity");
    expect(top).toEqual(["a", "b"]); // その実行体の 7 日の重い順（秘書は claude-code の分だけなので入らない）
    expect(buckets[0].parts).toEqual([["a", 300], ["b", 0], ["", 0]]);
    expect(buckets[0].total).toBe(300); // 実行体ごとの合計と同じ（分け方だけが違う）
    expect(buckets[1].parts).toEqual([["a", 0], ["b", 200], ["", 0]]);
  });

  test("実行体を選ぶと、その実行体を使っていないエージェントは段に出ない", () => {
    const { top, buckets } = stackByAgent(D, "7d", "claude-code");
    expect(top).toEqual(["秘書"]);
    expect(buckets[0].parts).toEqual([["秘書", 50], ["", 0]]);
    expect(buckets[1].total).toBe(0);
  });

  test("24 時間も、その実行体の時ごとの分（byRuntimeAgent）で積む", () => {
    const { top, buckets } = stackByAgent(D, "24h", "antigravity");
    expect(buckets.map((b) => b.label)).toEqual(["10時"]);
    expect(buckets[0].parts).toEqual([["a", 300], ["b", 0], ["", 0]]); // b の分は 10 時には無い
    expect(top).toEqual(["a", "b"]);
  });

  test("その実行体の記録が無ければ、空の棒にする（0% の棒をでっち上げない）", () => {
    const { top, buckets } = stackByAgent(D, "7d", "codex");
    expect(top).toEqual([]);
    expect(buckets.every((b) => b.total === 0)).toBe(true);
  });
});
