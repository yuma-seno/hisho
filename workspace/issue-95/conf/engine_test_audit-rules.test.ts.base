// 点検（hisho audit）の見方：優先度（TODO・作業とも、値があって 0〜100 の整数でなければ疑い）と、人待ちと書き込みの食い違い。関数を直接呼ぶ
import { describe, expect, test } from "bun:test";
import { priorityFlag, waitingFlag, workFlags } from "../tools/review/audit-rules.ts";

describe("点検の優先度", () => {
  test("0〜100 の整数は疑わない。無いのは、付けてもらうために疑う（TODO も作業も）", () => {
    expect(priorityFlag(undefined)).toContain("優先度がない");
    for (const p of [0, 1, 50, 100]) expect(priorityFlag(p)).toBeNull();
  });
  test("範囲外・小数・文字・null は、読んだ値を添えて疑う", () => {
    for (const p of [-1, 101, 1.5, "高", null, NaN]) expect(priorityFlag(p)).toContain("優先度がおかしい");
    expect(priorityFlag(500)).toContain("500");
  });
  test("開いている作業の優先度も見る", () => {
    expect(workFlags({})).toHaveLength(1);
    expect(workFlags({ priority: 30 })).toEqual([]);
    expect(workFlags({ priority: 500 })).toHaveLength(1);
    expect(workFlags({ priority: "高" })[0]).toContain("優先度がおかしい");
  });
});

describe("点検の返事待ち（人待ちなのに、最後の書き込みがユーザー）", () => {
  test("人待ちで、印が秘書の番（最後がユーザー）なら疑う（秘書が返していない）", () => {
    expect(waitingFlag("waiting", "owed")).toContain("最後の書き込みがユーザー");
    expect(waitingFlag("waiting", "owed")).toContain("人待ち");
  });
  test("最後が秘書なら疑わない（外の人の返事待ちのままでよい）", () => {
    expect(waitingFlag("waiting", "answered")).toBeNull();
    expect(waitingFlag("waiting", "new")).toBeNull();
  });
  test("無印なら疑わない（印は、無印の TODO の印なので、人待ちとは食い違わない）", () => {
    expect(waitingFlag(undefined, "owed")).toBeNull();
    expect(waitingFlag("", "owed")).toBeNull();
  });
});
