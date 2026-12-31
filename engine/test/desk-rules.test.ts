// 机の読み方の規則は core（desk-types・desk-migrate）が正本で、画面には snapshot で渡す（画面に同じ式を持たせない）
import { describe, expect, test } from "bun:test";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { snapshot, type DeskState } from "../lib/core/desk-view.ts";
import { dueText, isDue, setBadDue } from "../public/js/util.js";

// ノード 1 件（保存の形）。開いている人の葉が既定
const node = (id: string, o: Record<string, unknown> = {}) => ({ id, title: id, after: [] as string[], kind: "hand", priority: 50, askRev: 1, createdAt: "2026-01-01T00:00:00Z", updatedAt: "2026-01-01T00:00:00Z", ...o });
const desk = (nodes: unknown[], messages: unknown[] = [], chatRead = ""): DeskState => ({ nodes, broken: [], tickets: new Map(), messages, chatRead, answers: () => [] }) as unknown as DeskState;
type Msg = DeskState["messages"][number];
const msg = (id: string, by: "user" | "secretary", todos: string[], ts = "2026-01-02T00:00:00Z") => ({ id, ts, by, text: id, todos }) as unknown as Msg;

describe("snapshot が画面に渡す規則", () => {
  test("印は、開いている TODO に、付いた書き込みだけで付く（既読は見ない）。済んだものには付けない", () => {
    const d = desk([node("t1"), node("t2"), node("t3"), node("t4", { doneAt: "2026-01-03T00:00:00Z" })]);
    d.messages = [msg("m1", "secretary", ["t1"]), msg("m2", "user", ["t2"]), msg("m3", "secretary", ["t3"]), msg("m4", "user", ["t3"]), msg("m5", "user", ["t4"]), msg("m6", "user", [])];
    d.chatRead = "m6"; // 既読の位置は印に効かない
    const s = snapshot(d);
    expect(s.mark).toEqual({ t1: "new", t2: "owed", t3: "owed" }); // t4 は済んだので出さない。付け先のない書き込みも印に効かない
    // ユーザーが書けば実施中、秘書が返せば返信あり
    d.messages.push(msg("m7", "secretary", ["t2"]));
    expect(snapshot(d).mark.t2).toBe("answered");
  });

  test("チャットの未読は、既読の位置より新しい、TODO に付いていない秘書の書き込みの数", () => {
    const d = desk([]);
    d.messages = [msg("m1", "secretary", []), msg("m2", "secretary", ["t1"]), msg("m3", "user", []), msg("m4", "secretary", []), msg("m5", "secretary", [])];
    d.chatRead = "m2";
    expect(snapshot(d).chatUnread).toBe(2); // m2（TODO 付き）・m3（ユーザー自身）は数えない
    d.chatRead = "m5";
    expect(snapshot(d).chatUnread).toBe(0);
    d.chatRead = "";
    expect(snapshot(d).chatUnread).toBe(3);
  });

  test("期限として読めない値（無い日・型違い・空）は badDue に入る。読める値・無い値は入れない", () => {
    const s = snapshot(desk([node("t1", { due: "2026-02-30" }), node("t2", { due: "2026-12-04" }), node("t3"), node("t4", { due: 5 }), node("t5", { due: "" })]));
    expect(s.badDue.sort()).toEqual(["", "2026-02-30", "5"].sort());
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

describe("区分・印の名前は画面と同じ", () => {
  test("TURNS・TURN_LABEL・MARK_LABEL（サーバー）と turns.js の並び・名前が一致する", async () => {
    const { TURNS, TURN_LABEL, MARK_LABEL } = await import("../lib/core/desk-types.ts");
    const js = await import("../public/js/views/turns.js");
    expect(js.TURN_LABELS).toEqual({ "": "あなたのTODO", ...TURN_LABEL }); // 画面は turn を持たない区分の名前も持つ（サーバーの内部の呼び名「無印」は画面に出さない）
    expect(TURN_LABEL.waiting).toBe("待ち");
    expect(js.MARK_LABELS).toEqual(MARK_LABEL);
    // 画面の並びは turn を持たない ""（あなたのTODO）を含む（サーバーの todo_list と同じ順）
    expect(js.TURNS).toEqual(["", ...TURNS]);
  });
  test("画面の文字に「無印」は出さない（サーバーの内部の呼び名。コメントの語は残ってよい）", () => {
    const dir = "engine/public";
    for (const f of readdirSync(dir, { recursive: true }) as string[]) {
      if (!/\.(js|html)$/.test(f)) continue;
      const src = readFileSync(join(dir, f), "utf8");
      // 文字列・テンプレート・HTML の文字として書かれた「無印」が、画面に出るもの（コメントは残ってよい）
      expect([f, /["'`]無印["'`]|>無印</.test(src)]).toEqual([f, false]);
    }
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
