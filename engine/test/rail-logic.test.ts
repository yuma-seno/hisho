// 左の列の TODO の段の決まり（rail-logic.js）。DOM を立てず、関数を直接呼ぶ
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { RAIL_TODO_MAX, railTodoNext, railTodos, shortDue } from "../public/js/rail-logic.js";
import { setBadDue } from "../public/js/util.js";

const t = (id: string, turn?: string, o: Record<string, unknown> = {}) => ({ id, ...(turn ? { turn } : {}), title: `題${id}`, priority: 50, ...o });
const many = (n: number) => Array.from({ length: n }, (_, i) => t(`t${i + 1}`));

describe("左の列の TODO（railTodos）", () => {
  test("無印の TODO だけを、渡された並び（TODO の画面と同じ優先度の順）のまま出す", () => {
    // 無印は turn を持たない。待ち（外の人の番）は出さない
    const r = railTodos([t("t1", "waiting"), t("t2", undefined, { priority: 99 }), t("t3", "weird"), t("t4", undefined, { priority: 10 }), t("t5", undefined, { priority: 50 })]);
    expect(r.rows.map((x) => x.id)).toEqual(["t2", "t4", "t5"]); // 並べ替えない（優先度が上下していても、渡された順のまま）
  });
  test("済んだものは出さない", () => {
    expect(railTodos([t("t1", undefined, { doneAt: "2026-11-25T00:00:00Z" }), t("t2")]).rows.map((x) => x.id)).toEqual(["t2"]);
  });
  test("5 件で切り、残りは more の件数", () => {
    const r = railTodos(many(8));
    expect(r.rows.map((x) => x.id)).toEqual(["t1", "t2", "t3", "t4", "t5"]);
    expect(r.more).toBe(3);
  });
  test("ちょうど 5 件・6 件の境目", () => {
    expect(railTodos(many(5))).toMatchObject({ more: 0 });
    expect(railTodos(many(5)).rows).toHaveLength(5);
    expect(railTodos(many(6))).toMatchObject({ more: 1 });
    expect(railTodos(many(6)).rows).toHaveLength(5);
  });
  test("0 件（TODO がない・無印がない・まだ読み込んでいない）は行も more も出ない", () => {
    for (const x of [[], [t("t1", "waiting")], undefined, null]) expect(railTodos(x as never)).toEqual({ total: 0, rows: [], more: 0 });
  });
});

describe("「ほか N 件」を押したときの増え方（railTodoNext）", () => {
  test("押すたびに 5 件ずつ増え、全件出たら「ほか」が消える", () => {
    // 押す → 描く、を繰り返す（押す先の件数は、いま出ている行の数から決まる）
    const todos = many(17);
    let shown = RAIL_TODO_MAX;
    const seen: number[] = [];
    const more: number[] = [];
    for (let i = 0; i < 10; i++) {
      const r = railTodos(todos, shown);
      seen.push(r.rows.length);
      more.push(r.more);
      if (!r.more) break;
      shown = railTodoNext(shown, r.total);
    }
    expect(seen).toEqual([5, 10, 15, 17]); // 5 件ずつ増え、最後は全件で止まる
    expect(more).toEqual([12, 7, 2, 0]); // 全件出たところで「ほか」は消える（0）
  });
  test("増えるのは 5 件ちょうど。全件を超えない", () => {
    expect(railTodoNext(5, 100)).toBe(10);
    expect(railTodoNext(10, 100)).toBe(15);
    expect(railTodoNext(15, 16)).toBe(16); // 全件が先に来たら、そこで止まる
    expect(railTodoNext(5, 6)).toBe(6);
  });
  test("全件が 5 件以下なら、増やす先は全件（「ほか」は出ていない）", () => {
    expect(railTodoNext(RAIL_TODO_MAX, 0)).toBe(0);
    expect(railTodoNext(RAIL_TODO_MAX, 3)).toBe(3);
  });
});

describe("左の列の段の押し所（app.js の組み立て）", () => {
  // 段の見出しはその画面へのリンク、開け閉めは右端の矢印だけ（Issue #200 で入れ替えた。逆に戻すと、一覧を開こうとすると畳まれる）
  const src = readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
  test("見出しの行はその段の画面へのリンクで、開け閉めは行の外のボタン", () => {
    expect(src).toContain('<a href="${href}" class="tab rail-fold">');
    expect(src).toContain('class="rail-chev-btn" data-sec="${k}" aria-expanded="${open}"');
    expect(src).toContain('e.target.closest(".rail-chev-btn")');
  });
  test("行き先を開くリストのアイコン（.rail-act）は置かない（見出しの行と同じ行き先で、押し所が二重になる）", () => {
    expect(src).not.toContain("rail-act");
  });
});

describe("期限の短い書き方（shortDue）", () => {
  const now = new Date(2026, 10, 25);
  test("今年は月/日、ほかの年は年も付ける", () => {
    expect(shortDue("2026-11-26", now)).toBe("11/26");
    expect(shortDue("2027-01-04", now)).toBe("2027/1/4");
  });
  test("読めない値は出さない", () => {
    setBadDue(["あした"]);
    expect(shortDue("あした", now)).toBe("");
    setBadDue([]);
    expect(shortDue(undefined, now)).toBe("");
    expect(shortDue(null, now)).toBe("");
  });
});
