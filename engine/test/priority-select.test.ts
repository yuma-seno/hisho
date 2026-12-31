// 優先度の札（views/turns.js の priorityTag）と、優先度を選ぶ札（prioritySelect）の試験。
// ブラウザーは使わず、要素を作る document だけを代わりに置く（見た目ではなく、何が並ぶかを見る）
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

let priorityTag: any;
let prioritySelect: any;
const had = { document: (globalThis as any).document };

beforeAll(async () => {
  (globalThis as any).document = { createElement: mkEl };
  ({ priorityTag, prioritySelect } = (await import("../public/js/views/turns.js")) as any);
});
afterAll(() => {
  (globalThis as any).document = had.document;
});

const TODO = { id: "t12", title: "見積書を確かめる", priority: 50 };

describe("優先度のリング（値で埋まりと色が変わる）", () => {
  const priTag = (p: number) => priorityTag({ ...TODO, priority: p });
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
  test("選択にも同じリングを付ける（一覧でも詳細でも同じ形）", () => {
    expect(prioritySelect(TODO, () => {}).attrs.style).toBe("--pri-p:50;--pri-h:55");
    expect(String(prioritySelect(TODO, () => {}).className)).toBe("sel-pri");
  });
  test("おかしい値はリングを付けず、赤い札にする", () => {
    const bad = priTag(500);
    expect(classes(bad, "pri")).toEqual([]);
    expect(classes(bad, "bad").map((e) => e.textContent)).toEqual(["優先度がおかしい"]);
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
