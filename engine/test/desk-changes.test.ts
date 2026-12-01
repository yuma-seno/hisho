// 変化の一覧の行を作る決まり（lib/core/desk-changes.ts）。関数を直接呼ぶ。時計は使わず、記録の時刻だけで決まる
import { describe, expect, test } from "bun:test";
import type { Change } from "../lib/core/desk-types.ts";
import { changeRows, stepRecords } from "../lib/core/desk-changes.ts";

const T0 = Date.parse("2026-11-20T03:00:00Z"); // JST 12:00
const min = (n: number) => new Date(T0 + n * 60_000).toISOString();
let seq = 0;
const ch = (o: Partial<Change> & { at: number; todo: string }): Change => {
  const { at, ...rest } = o;
  return { id: `c${++seq}`, ts: min(at), by: "secretary", action: "update", title: o.todo, turn: "you", summary: "", detail: "", audience: "human", ...rest } as Change;
};

describe("出さない記録", () => {
  test("ユーザー本人の操作と、mirror 付きの記録は出さない", () => {
    const own = ch({ at: 0, todo: "t1", by: "user", action: "done" });
    const mirrored = ch({ at: 1, todo: "t1", mirror: "m3" });
    const plain = ch({ at: 2, todo: "t2" });
    expect(changeRows([own, mirrored, plain]).map((r) => r.todo)).toEqual(["t2"]);
  });

  test("秘書の作業の控え（agent 向け）は、行に出さない", () => {
    expect(changeRows([ch({ at: 0, todo: "t1", audience: "agent" })])).toEqual([]);
  });

  test("追加のすぐあとに済んだものも隠さない（既読の管理がないので、組にして隠す決まりはない）", () => {
    const a = ch({ at: 0, todo: "t1", action: "add" });
    const d = ch({ at: 5, todo: "t1", action: "done" });
    const rows = changeRows([a, d]);
    expect(rows).toHaveLength(1);
    expect(rows[0].kinds).toEqual(["add", "done"]);
  });
});

describe("行", () => {
  test("TODO×日（JST）で 1 行。日付は JST の暦で切る", () => {
    // JST 23:30（UTC 14:30）と、そのすぐ後の JST 翌日 00:10 は別の日
    const base = Date.parse("2026-11-20T14:30:00Z");
    const at = (m: number) => new Date(base + m * 60_000).toISOString();
    const a = ch({ at: 0, todo: "t1", ts: at(0) });
    const b = ch({ at: 0, todo: "t1", ts: at(5) });
    const c = ch({ at: 0, todo: "t1", ts: at(40) });
    const other = ch({ at: 0, todo: "t2", ts: at(1) });
    const rows = changeRows([a, b, c, other]);
    expect(rows.map((r) => [r.todo, r.day, r.steps.length])).toEqual([
      ["t1", "2026-11-21", 1],
      ["t1", "2026-11-20", 2],
      ["t2", "2026-11-20", 1],
    ]);
    expect(rows[1].steps).toEqual([a.id, b.id]);
  });

  test("新しい日が先、同じ日は新しく動いた TODO が先", () => {
    const old = ch({ at: 0, todo: "t1" });
    const fresh = ch({ at: 30, todo: "t2" });
    const yesterday = ch({ at: -24 * 60, todo: "t3" });
    expect(changeRows([yesterday, old, fresh]).map((r) => r.todo)).toEqual(["t2", "t1", "t3"]);
  });

  test("同じ日の記録は 1 行にまとめ、差は最初の値から今の値へ。行き来して戻った項目は出さない", () => {
    const a = ch({ at: 0, todo: "t1", title: "旧題", diff: [{ field: "due", before: "2026-11-25", after: "2026-11-26" }, { field: "priority", before: "10", after: "20" }] });
    const b = ch({ at: 5, todo: "t1", title: "新題", turn: "waiting", diff: [{ field: "due", before: "2026-11-26", after: "2026-11-30" }, { field: "priority", before: "20", after: "10" }] });
    const rows = changeRows([a, b]);
    expect(rows).toHaveLength(1);
    expect(rows[0].diff).toEqual([{ field: "due", before: "2026-11-25", after: "2026-11-30" }]);
    expect(rows[0]).toMatchObject({ todo: "t1", title: "新題", turn: "waiting", day: "2026-11-20", kinds: ["update"], steps: [a.id, b.id] });
  });

  test("前の区分（from）だけが残る記録は、区分の移動として読む。足したあとの直しは add だけ", () => {
    const m = ch({ at: 0, todo: "t1", turn: "waiting", from: "you" });
    expect(changeRows([m])[0].diff).toEqual([{ field: "turn", before: "you", after: "waiting" }]);
    const a = ch({ at: 0, todo: "t2", action: "add", diff: [{ field: "title", after: "題" }, { field: "due", after: "2026-12-01" }] });
    const u = ch({ at: 1, todo: "t2", diff: [{ field: "due", before: "2026-12-01", after: "2026-12-02" }] });
    const row = changeRows([a, u])[0];
    expect(row.kinds).toEqual(["add"]);
    expect(row.diff).toEqual([{ field: "title", before: undefined, after: "題" }, { field: "due", before: undefined, after: "2026-12-02" }]);
  });

  test("渡す並びが新しい順でも同じ行になる", () => {
    const a = ch({ at: 0, todo: "t1", diff: [{ field: "title", before: "A", after: "B" }] });
    const b = ch({ at: 1, todo: "t1", diff: [{ field: "title", before: "B", after: "C" }] });
    expect(changeRows([b, a])).toEqual(changeRows([a, b]));
    expect(changeRows([b, a])[0].diff).toEqual([{ field: "title", before: "A", after: "C" }]);
  });
});

describe("steps の中身", () => {
  test("行に出ている途中の記録だけを返す（出さない記録は含まない）", () => {
    const u = ch({ at: 2, todo: "t2" });
    const own = ch({ at: 3, todo: "t2", by: "user" });
    const rows = changeRows([u, own]);
    expect(Object.keys(stepRecords([u, own], rows))).toEqual([u.id]);
  });
});
