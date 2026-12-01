// 点検（hisho audit）の優先度の見方：開いている TODO・作業とも、値があって 0〜100 の整数でなければ疑い。関数を直接呼ぶ
import { describe, expect, test } from "bun:test";
import { askPendingFlag, priorityFlag, workFlags } from "../tools/review/audit-rules.ts";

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

describe("点検の返事待ち", () => {
  const sec0 = { by: "secretary", ts: "2026-12-01T00:00:00Z" };
  const user = { by: "user", ts: "2026-12-01T01:00:00Z" };
  const sec1 = { by: "secretary", ts: "2026-12-01T02:00:00Z" };
  test("秘書が対応中で、付け先の最新が秘書の発言なら疑う（あなたの番に直す）", () => {
    expect(askPendingFlag("working", [user, sec1])).toContain("あなたの番");
    expect(askPendingFlag("working", [sec0, sec1])).not.toBeNull();
    expect(askPendingFlag("working", [sec1, user, sec0])).not.toBeNull(); // 並びが前後しても、時刻で最新を決める
  });
  test("最新がユーザーの発言なら疑わない", () => {
    expect(askPendingFlag("working", [sec0, user])).toBeNull();
    expect(askPendingFlag("working", [user, sec0])).toBeNull(); // 並びが前後しても、時刻で最新を決める
  });
  test("区分があなたの番・人待ちなら疑わない", () => {
    expect(askPendingFlag("you", [user, sec1])).toBeNull();
    expect(askPendingFlag("waiting", [user, sec1])).toBeNull();
  });
  test("付け先がなければ疑わない", () => {
    expect(askPendingFlag("working", [])).toBeNull();
  });
});
