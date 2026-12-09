// 机の読み方の規則は core（desk-types・desk-migrate）が正本で、画面には snapshot で渡す（画面に同じ式を持たせない）
import { describe, expect, test } from "bun:test";
import { snapshot, type DeskState } from "../lib/core/desk-view.ts";
import type { Change, Todo } from "../lib/core/desk-types.ts";
import { dueText, isDue, setBadDue } from "../public/js/util.js";

const todo = (id: string, o: Record<string, unknown> = {}): Todo =>
  ({ id, turn: "you", title: id, createdAt: "2026-01-01T00:00:00Z", updatedAt: "2026-01-01T00:00:00Z", ...o }) as Todo;
const desk = (todos: Todo[], changes: Change[] = []): DeskState => ({ todos, broken: [], changes, tickets: new Map(), works: [], messages: [] });
const change = (diff: Change["diff"]): Change => ({ id: "c1", ts: "2026-01-02T00:00:00Z", by: "secretary", action: "update", todo: "t1", title: "t1", turn: "you", summary: "", detail: "", diff });

describe("snapshot が画面に渡す規則", () => {
  test("済んでいない TODO は優先度の高い順 → 期限の近い順 → 更新の新しい順に並べ、済んだものは後ろに今の順のまま", () => {
    const s = snapshot(
      desk([
        todo("t1", { doneAt: new Date().toISOString() }),
        todo("t2", { priority: 10 }),
        todo("t3", { priority: 50 }),
        todo("t4", { due: "2026-12-01" }),
        todo("t5", { due: "2026-11-01" }),
        todo("t6", { priority: "高い" }), // おかしい値は優先度なしと同じ扱い
        todo("t7", { doneAt: new Date().toISOString() }),
      ]),
    );
    expect(s.todos.map((t) => t.id)).toEqual(["t3", "t2", "t5", "t4", "t6", "t1", "t7"]);
  });

  test("TODO ごとに、区分・優先度・重さが読めるかを付ける", () => {
    const [good, bad] = snapshot(desk([todo("t1", { priority: 0, weight: "heavy" }), todo("t2", { turn: "now", priority: 101, weight: "huge" })])).todos;
    expect(good.ok).toEqual({ turn: true, priority: true, weight: true });
    expect(bad.ok).toEqual({ turn: false, priority: false, weight: false });
    expect(snapshot(desk([todo("t1", { priority: 1.5 })])).todos[0].ok).toMatchObject({ priority: false });
    expect(snapshot(desk([todo("t1")])).todos[0].ok).toMatchObject({ priority: true, weight: true }); // 無いのは読める（作業と同じ）
  });

  test("区分の並び・名前（前の段も）・前の段が今のどの区分か", () => {
    const s = snapshot(desk([]));
    expect(s.turns).toEqual([["you", "あなたの番"], ["waiting", "人待ち"], ["working", "秘書が対応中"]]);
    expect(s.turnNames).toMatchObject({ you: "あなたの番", waiting: "人待ち", working: "秘書が対応中", now: "今すぐ（前の段）", soon: "近いうちに（前の段）" });
    expect(s.turnNow).toEqual({ now: "you", soon: "you" });
  });

  test("区分をまたいでも、優先度の順に並べて渡す（画面が区分ごとに分ける）", () => {
    const s = snapshot(desk([todo("t1", { turn: "working", priority: 90 }), todo("t2", { turn: "waiting", priority: 80 }), todo("t3", { turn: "you", priority: 1 }), todo("t4", { turn: "you", priority: 5 })]));
    expect(s.todos.map((t) => t.id)).toEqual(["t1", "t2", "t4", "t3"]);
  });

  test("期限として読めない値（無い日・型違い・空）は badDue に、TODO と変化の記録のどちらの分も入る。読める値・無い値は入れない", () => {
    const s = snapshot(
      desk(
        [todo("t1", { due: "2026-02-30" }), todo("t2", { due: "2026-12-04" }), todo("t3"), todo("t4", { due: 5 }), todo("t5", { due: "" })],
        [change([{ field: "due", before: "来週", after: "2026-12-04" }, { field: "due", before: "2026-12-04", after: "" }, { field: "title", before: "ふつう", after: "x" }])],
      ),
    );
    expect(s.badDue.sort()).toEqual(["", "2026-02-30", "5", "来週"].sort());
  });
});

describe("画面（util.js）は badDue だけで期限を読む", () => {
  test("badDue にあるものはそのまま返し、ないものは曜日を付ける", () => {
    setBadDue(["来週", "2026-02-30"]);
    expect(isDue("来週")).toBe(false);
    expect(isDue(5)).toBe(true); // サーバーが渡した一覧にないものは読める値として扱う（一覧は、画面に出る値の全部を含む）
    expect(isDue(undefined)).toBe(false);
    expect(dueText("来週")).toBe("来週");
    expect(dueText("2026-02-30")).toBe("2026-02-30");
    expect(dueText(null)).toBe(null);
    expect(dueText("2026-12-04", new Date(2026, 0, 1))).toBe("12/4（金）");
    expect(dueText("2027-01-04", new Date(2026, 0, 1))).toBe("2027/1/4（月）");
    setBadDue(undefined);
  });
});

// 画面の部品（util.js の h）が要素を作れるように、document の代わりを置く
const fakeEl = (tag: string) => ({
  tag, className: "", textContent: "", attrs: {} as Record<string, string>, kids: [] as unknown[], dataset: {},
  setAttribute(k: string, v: string) { this.attrs[k] = v; },
  append(...c: unknown[]) { this.kids.push(...c); },
  addEventListener() {},
});

describe("区分の名前は画面と同じ", () => {
  test("TURNS・TURN_LABEL（サーバー）と turns.js の並び・名前が一致する", async () => {
    const { TURNS, TURN_LABEL } = await import("../lib/core/desk-types.ts");
    const js = await import("../public/js/views/turns.js");
    expect(js.TURN_LABELS).toEqual(TURN_LABEL);
    expect(TURN_LABEL.working).toBe("秘書が対応中");
    expect(Object.keys(js.TURN_LABELS)).toEqual(TURNS);
  });
  test("WEIGHTS・WEIGHT_LABEL（サーバー）と turns.js の値・札の字が一致する（札は軽・中・重の 1 字だけ）", async () => {
    const { WEIGHTS, WEIGHT_LABEL } = await import("../lib/core/desk-types.ts");
    const js = await import("../public/js/views/turns.js");
    expect(js.WEIGHTS).toEqual(WEIGHTS);
    expect(js.WEIGHT_LABELS).toEqual(WEIGHT_LABEL);
    expect(Object.values(WEIGHT_LABEL)).toEqual(["軽", "中", "重"]);
  });
  test("重さの札：付いていない TODO には出さない。読めない値は「おかしい」の札（おかしいかの判断はサーバーの ok.weight と同じ）", async () => {
    const { weightTag } = (await import("../public/js/views/turns.js")) as any;
    const had = (globalThis as any).document;
    (globalThis as any).document = { createElement: fakeEl }; // 部品（h）が要素を作れるように（quote-todo.test.ts と同じ形の代わり）
    try {
      expect(weightTag({})).toBeNull();
      expect(weightTag({ weight: null })).toBeNull();
      expect(weightTag({ weight: "heavy", ok: { weight: true } }).textContent).toBe("重");
      expect(weightTag({ weight: "mid" }).textContent).toBe("中"); // ok が無ければ同じ規則で見る
      expect(weightTag({ weight: "huge" }).textContent).toBe("重さがおかしい");
      expect(weightTag({ weight: "heavy", ok: { weight: false } }).textContent).toBe("重さがおかしい"); // サーバーの判断があればそれに従う
    } finally {
      (globalThis as any).document = had;
    }
  });
  test("画面から変えてよい優先度か：済んだ TODO・値の無いもの・読めないものは札のまま（サーバーが断るものは押させない）", async () => {
    const { priorityEditable } = (await import("../public/js/views/turns.js")) as any;
    expect(priorityEditable({ priority: 0 })).toBe(true);
    expect(priorityEditable({ priority: 100 })).toBe(true);
    expect(priorityEditable({ priority: 0, doneAt: "2026-11-01T00:00:00Z" })).toBe(false);
    expect(priorityEditable({})).toBe(false);
    expect(priorityEditable({ priority: 101 })).toBe(false);
    expect(priorityEditable({ priority: 1.5 })).toBe(false);
  });
});
