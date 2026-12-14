// 使用量の推移の積み上げ棒（public/js/usage-stack.js）：エージェント（誰が使ったか）と実行体（どのツールが使ったか）を、同じ形で積む。
// 画面は、返ってきた段に色と高さを付けるだけ（DOM を組まないので、ここから直接呼べる）
import { describe, expect, test } from "bun:test";
import { stackBuckets } from "../public/js/usage-stack.js";

const T = (input: number, cost = 0) => ({ cost, input, output: 0, cacheRead: 0, cacheWrite: 0 });
// spendDetail が返す形（エージェントごとの rows・by と、実行体ごとの runtimeRows・byRuntime）
const D = {
  // rows・runtimeRows は spendDetail が重い順に並べて返す（画面は並べ替えない）
  rows: [
    { agent: "a", runtimes: ["antigravity"], d7: T(300), h24: T(300) },
    { agent: "b", runtimes: ["antigravity"], d7: T(200), h24: T(200) },
    { agent: "秘書", runtimes: ["claude-code"], d7: T(100, 50), h24: T(100, 50) },
  ],
  runtimeRows: [
    { runtime: "antigravity", d7: T(500), h24: T(500) },
    { runtime: "claude-code", d7: T(100, 50), h24: T(100, 50) },
  ],
  days: [
    { d: "2026-12-13", by: { 秘書: 50, a: 300 }, byRuntime: { "claude-code": 50, antigravity: 300 } },
    { d: "2026-12-14", by: { b: 200 }, byRuntime: { antigravity: 200 } },
  ],
  hours: [{ t: new Date("2026-12-14T10:00:00").getTime(), by: { a: 300 }, byRuntime: { antigravity: 300 } }],
};

describe("推移の積み上げ棒", () => {
  test("エージェントごと：日ごとの by を、重い順の 4 つまで積む（今までどおり）", () => {
    const { top, buckets } = stackBuckets(D, "7d");
    expect(top).toEqual(["a", "b", "秘書"]);
    expect(buckets.map((b) => b.label)).toEqual(["12/13", "12/14"]);
    expect(buckets[0].parts).toEqual([["a", 300], ["b", 0], ["秘書", 50], ["", 0]]);
    expect(buckets[0].total).toBe(350);
    expect(buckets[1].total).toBe(200);
  });

  test("実行体ごと：同じ日を byRuntime で積み、ツールの id をそのまま段の名前にする（どのツールが使ったかが分かる）", () => {
    const { top, buckets } = stackBuckets(D, "7d", "runtime");
    expect(top).toEqual(["antigravity", "claude-code"]); // 7 日の重い順
    expect(buckets[0].parts).toEqual([["antigravity", 300], ["claude-code", 50], ["", 0]]);
    expect(buckets[0].total).toBe(350); // エージェントごとの合計と同じ（分け方だけが違う）
    expect(buckets[1].parts).toEqual([["antigravity", 200], ["claude-code", 0], ["", 0]]);
  });

  test("実行体ごと：24 時間は時ごとの byRuntime を積む", () => {
    const { top, buckets } = stackBuckets(D, "24h", "runtime");
    expect(buckets.map((b) => b.label)).toEqual(["10時"]);
    expect(buckets[0].parts).toEqual([["antigravity", 300], ["claude-code", 0], ["", 0]]);
    expect(top).toEqual(["antigravity", "claude-code"]);
  });

  test("4 つを超えたら「ほか」にまとめる（エージェントでも実行体でも同じ）", () => {
    const many = {
      runtimeRows: ["r1", "r2", "r3", "r4", "r5"].map((runtime, i) => ({ runtime, d7: T(500 - i * 100), h24: T(500 - i * 100) })),
      days: [{ d: "2026-12-14", byRuntime: { r1: 500, r2: 400, r3: 300, r4: 200, r5: 100 } }],
    };
    const { top, buckets } = stackBuckets(many, "7d", "runtime");
    expect(top).toEqual(["r1", "r2", "r3", "r4"]);
    expect(buckets[0].parts.at(-1)).toEqual(["", 100]); // r5 は「ほか」
    expect(buckets[0].total).toBe(1500);
  });

  test("控えに実行体ごとの分が無い（古い控え）ときは、空の棒にする（落ちない）", () => {
    const { top, buckets } = stackBuckets({ rows: [], days: [{ d: "2026-12-14", by: {} }] }, "7d", "runtime");
    expect(top).toEqual([]);
    expect(buckets[0].total).toBe(0);
  });
});
