// エージェントの一覧のまとめ方（views/agents-logic.js）。DOM を立てず、関数を直接呼ぶ
import { describe, expect, test } from "bun:test";
import { byPj } from "../public/js/views/agents-logic.js";
import { dotOf } from "../public/js/state.js";

const a = (name: string, pj: string, lastTs = "", o: Record<string, unknown> = {}) => ({ name, label: name, pj, lastTs, activity: "closed", pending: 0, ...o });
const names = (g: { rows: { name: string }[] }) => g.rows.map((x) => x.name);

describe("PJ ごとのまとめ（byPj）", () => {
  test("同じ PJ の値でまとめる。空・未設定は「PJ なし」（pj が空の組）", () => {
    const g = byPj([a("x", "経費精算", "2026-12-09T00:00:00Z"), a("y", "採用", "2026-12-08T00:00:00Z"), a("z", "", "2026-12-07T00:00:00Z"), a("w", "経費精算", "2026-12-06T00:00:00Z")], dotOf);
    expect(g.map((x) => x.pj)).toEqual(["経費精算", "採用", ""]);
    expect(names(g[0])).toEqual(["x", "w"]);
    expect(g.map((x) => x.rows.length)).toEqual([2, 1, 1]);
  });
  test("まとめの中は要対応（返事待ち・作業中でない）が先、あとは渡された並び（最後に動いた順）のまま", () => {
    const g = byPj([a("old", "PJ", "2026-12-01T00:00:00Z"), a("wait", "PJ", "2026-11-01T00:00:00Z", { pending: 2 }), a("new", "PJ", "2026-12-09T00:00:00Z")], dotOf);
    expect(names(g[0])).toEqual(["wait", "old", "new"]);
  });
  test("まとめの並びは、その中でいちばん新しく動いた順。「PJ なし」は最後", () => {
    const g = byPj([a("a", "", "2026-12-09T00:00:00Z"), a("b", "古い", "2026-01-01T00:00:00Z"), a("c", "新しい", "2026-12-01T00:00:00Z")], dotOf);
    expect(g.map((x) => x.pj)).toEqual(["新しい", "古い", ""]);
  });
  test("PJ を付け替えるとまとめが移り、空にすると「PJ なし」に戻る（受け入れ条件 1・3）", () => {
    const before = byPj([a("d", "経費精算", "2026-12-09T00:00:00Z"), a("e", "", "2026-12-08T00:00:00Z")], dotOf);
    expect(before.map((x) => x.pj)).toEqual(["経費精算", ""]);
    const moved = byPj([a("d", "採用", "2026-12-09T00:00:00Z"), a("e", "", "2026-12-08T00:00:00Z")], dotOf);
    expect(moved.map((x) => x.pj)).toEqual(["採用", ""]);
    expect(names(moved[0])).toEqual(["d"]);
    const cleared = byPj([a("d", "", "2026-12-09T00:00:00Z"), a("e", "", "2026-12-08T00:00:00Z")], dotOf);
    expect(cleared.map((x) => x.pj)).toEqual([""]);
    expect(names(cleared[0])).toEqual(["d", "e"]);
  });
  test("全員が同じ PJ なら、まとめは 1 つ。誰もいなければ空", () => {
    expect(byPj([a("x", "PJ"), a("y", "PJ")], dotOf).length).toBe(1);
    expect(byPj([], dotOf)).toEqual([]);
  });
});
