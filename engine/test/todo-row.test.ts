// 秘書の作業の一覧の 1 行（views/todo.js の listRow。TODO の行は todoRow で、todo-view.test.ts が見る）と、優先度を選ぶ札（views/turns.js の prioritySelect）の試験。
// ブラウザーは使わず、要素を作る document と、控えの置き場（localStorage）だけを代わりに置く（見た目ではなく、何が並ぶかを見る）
import { afterAll, beforeAll, describe, expect, test } from "bun:test";

type El = {
  tag: string;
  className: string;
  textContent: string;
  value?: string;
  attrs: Record<string, string>;
  kids: El[];
  dataset: Record<string, string>;
  listeners: Record<string, (() => void)[]>;
  setAttribute(k: string, v: string): void;
  append(...c: El[]): void;
  addEventListener(k: string, fn: () => void): void;
};
const mkEl = (tag: string): El => ({
  tag,
  className: "",
  textContent: "",
  attrs: {},
  kids: [],
  dataset: {},
  listeners: {},
  setAttribute(k, v) {
    this.attrs[k] = v;
  },
  append(...c) {
    this.kids.push(...c);
  },
  addEventListener(k, fn) {
    (this.listeners[k] ??= []).push(fn);
  },
});

// 部品を探す（class は空白で区切った 1 つとして見る）。返す順は、要素の並びと同じ
const classes = (e: El, cls: string): El[] =>
  String(e.className).split(/\s+/).includes(cls) ? [e, ...e.kids.flatMap((k) => classes(k, cls))] : e.kids.flatMap((k) => classes(k, cls));
const tags = (e: El, tag: string): El[] => (e.tag === tag ? [e, ...e.kids.flatMap((k) => tags(k, tag))] : e.kids.flatMap((k) => tags(k, tag)));

let listRow: any;
let prioritySelect: any;
const had = { document: (globalThis as any).document, localStorage: (globalThis as any).localStorage };

beforeAll(async () => {
  (globalThis as any).document = { createElement: mkEl };
  (globalThis as any).localStorage = { getItem: () => null, setItem() {}, removeItem() {} }; // todo.js は読み込むときに、畳みの控えを引き継ぐ
  listRow = (await import("../public/js/views/todo.js")).listRow;
  prioritySelect = (await import("../public/js/views/turns.js")).prioritySelect;
});
afterAll(() => {
  (globalThis as any).document = had.document;
  (globalThis as any).localStorage = had.localStorage;
});

const TODO = { id: "t12", turn: "you", title: "見積書を確かめる", priority: 50, weight: "heavy" };

describe("一覧の行：重さの札と、優先度を選ぶ札", () => {
  test("重さの札は、優先度の列に 1 字で出る（題名の側ではない）", () => {
    const row = listRow(TODO, { href: "#/todo/t12" });
    const cell = classes(row, "c-pri")[0];
    expect(classes(cell, "weight").map((e) => e.textContent)).toEqual(["重"]);
  });

  test("重さの付いていない TODO には、重さの札を出さない", () => {
    expect(classes(listRow({ ...TODO, weight: undefined }, { href: "#/todo/t12" }), "weight")).toEqual([]);
  });

  test("優先度の選択は、行の優先度の列にあり、行を開くリンクの中にはない（選ぼうとして詳細が開かない）", () => {
    const row = listRow(TODO, { href: "#/todo/t12", pri: prioritySelect(TODO, () => {}) });
    const [link] = tags(row, "a");
    expect(tags(link, "select")).toEqual([]); // リンクの中身は空（行に重ねるだけ）
    expect(link.kids).toEqual([]);
    expect(classes(row, "c-pri").flatMap((e) => tags(e, "select"))).toHaveLength(1);
  });

  test("行を開くリンクは、行に重ねる空の a。開く先と、読み上げの名前を持つ", () => {
    const row = listRow(TODO, { href: "#/todo/t12" });
    const [link] = tags(row, "a");
    expect(link.className).toBe("todo-row-link");
    expect(link.attrs.href).toBe("#/todo/t12");
    expect(link.attrs["aria-label"]).toBe("t12 見積書を確かめる（詳細を開く）"); // 中に文字が無いので、名前は aria-label が持つ
    expect(row.kids[0]).toBe(link); // 中身より先（重ねる順は style.css）
  });

  test("選択を渡さない行（済んだ TODO・秘書の作業）は、これまでどおり優先度の札を出す", () => {
    const row = listRow({ ...TODO, doneAt: "2026-11-01T00:00:00Z" }, { href: "#/todo/t12" });
    expect(classes(row, "pri").map((e) => e.textContent)).toEqual(["50"]);
    expect(tags(row, "select")).toEqual([]);
  });

  test("作業の行は、これまでどおり番号・2 行目の memo・右端の列を持つ（TODO の行を組み替えても、作業の行は変えない）", () => {
    const row = listRow({ id: "s3", title: "見積書を作る", priority: 50 }, { href: "#/tasks/s3", body: "A 社に送る案。\n2 行目は出さない", last: "t12" });
    expect(String(row.className)).not.toContain("with-badges"); // TODO の行（左上の札）の形ではない
    expect(classes(row, "tag-id").map((e) => e.textContent)).toEqual(["s3"]);
    expect(classes(row, "todo-row-l2").map((e) => e.textContent)).toEqual(["A 社に送る案。"]); // 2 行目は最初の 1 行だけ
    expect(classes(row, "c-last").map((e) => e.textContent)).toEqual(["t12"]);
  });
});

describe("優先度のリング（値で埋まりと色が変わる）", () => {
  const priTag = (p: number) => classes(listRow({ ...TODO, priority: p, doneAt: "2026-11-01T00:00:00Z" }, { href: "#/todo/t12" }), "pri")[0];
  test("帯の埋まりは値の割合（0＝空・100＝いっぱい）。色は 0＝緑 → 50＝黄 → 100＝赤", () => {
    expect(priTag(0).attrs.style).toBe("--pri-p:0;--pri-h:140");
    expect(priTag(50).attrs.style).toBe("--pri-p:50;--pri-h:55");
    expect(priTag(100).attrs.style).toBe("--pri-p:100;--pri-h:0");
    // 10 刻みでない値でも、帯は値どおりに埋まる（class の刻みに丸めない）
    expect(priTag(75).attrs.style).toBe("--pri-p:75;--pri-h:28");
  });
  test("数字はリングの中に出す（意味はチップ。読み上げは優先度）", () => {
    expect(priTag(90).textContent).toBe("90");
    expect(priTag(90).attrs.title).toContain("優先度 90");
  });
  test("選択にも同じリングを付ける（一覧の行でも詳細でも同じ形）", () => {
    expect(prioritySelect(TODO, () => {}).attrs.style).toBe("--pri-p:50;--pri-h:55");
    expect(String(prioritySelect(TODO, () => {}).className)).toBe("sel-pri");
  });
  test("おかしい値はリングを付けず、これまでどおり赤い札にする", () => {
    const row = listRow({ ...TODO, priority: 500, doneAt: "2026-11-01T00:00:00Z" }, { href: "#/todo/t12" });
    expect(classes(row, "pri")).toEqual([]);
    expect(classes(row, "bad").map((e) => e.textContent)).toEqual(["優先度がおかしい"]);
  });
});

describe("優先度を選ぶ札（押す → 選ぶ の 2 手）", () => {
  test("選択肢は 0〜100 を 10 刻みにした 11 個。今の値が選ばれている", () => {
    const sel = prioritySelect(TODO, () => {});
    expect(tags(sel, "option").map((o) => o.attrs.value)).toEqual(["0", "10", "20", "30", "40", "50", "60", "70", "80", "90", "100"]);
    expect(tags(sel, "option").map((o) => o.textContent)).toEqual(["0", "10", "20", "30", "40", "50", "60", "70", "80", "90", "100"]);
    expect(sel.value).toBe("50");
  });

  test("10 刻みでない優先度（5 や 75）もしっかり選ばれた状態で出る（優先度が画面から消えない）", () => {
    for (const p of [5, 75]) {
      const sel = prioritySelect({ priority: p }, () => {});
      const values = tags(sel, "option").map((o) => o.attrs.value);
      // ブラウザーは、value に一致する option が無いとどれも選ばない（先頭も選ばない）。一致する option があることが本題
      expect(values).toContain(String(p));
      expect(values).toHaveLength(12); // 10 刻みの 11 個 ＋ 今の値（重複はしない）
      expect(values).toEqual([...values].sort((a, b) => Number(a) - Number(b))); // 値の順（今の値は、10 刻みの間に入る）
      expect(sel.value).toBe(String(p));
    }
    expect(tags(prioritySelect({ priority: 50 }, () => {}), "option")).toHaveLength(11); // 10 刻みの値なら、これまでどおり 11 個
  });

  test("値を選ぶと、選んだ数で呼ばれる（数字は打たない）", () => {
    const picked: number[] = [];
    const sel = prioritySelect(TODO, (v: number) => picked.push(v));
    sel.value = "80";
    sel.listeners.change[0]();
    expect(picked).toEqual([80]);
  });
});
