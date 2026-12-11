// TODO の一覧の組み方（todo.js の render）。いちばん上の見出しは区分（あなたのTODO・待ち）で固定したまま、その中を選んだ見方（印ごと・PJ ごと・なし）で組み直す。
// ブラウザーは使わず、要素を作る document と、控えの置き場（localStorage）だけを代わりに置く（見た目ではなく、何が並ぶかを見る）
import { afterAll, beforeAll, describe, expect, test } from "bun:test";

type Fn = () => void;
type El = {
  tag: string;
  className: string;
  textContent: string;
  attrs: Record<string, string>;
  kids: El[];
  dataset: Record<string, string>;
  listeners: Record<string, Fn[]>;
  setAttribute(k: string, v: string): void;
  append(...c: El[]): void;
  addEventListener(k: string, f: Fn): void;
};
const el = (tag: string): El => ({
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
  addEventListener(k, f) {
    (this.listeners[k] ??= []).push(f);
  },
});

const had = { document: (globalThis as any).document, localStorage: (globalThis as any).localStorage };
const mem = new Map<string, string>();
beforeAll(() => {
  (globalThis as any).document = { createElement: el, querySelectorAll: () => [], querySelector: () => null, addEventListener: () => {} };
  (globalThis as any).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) };
});
afterAll(() => {
  (globalThis as any).document = had.document;
  (globalThis as any).localStorage = had.localStorage;
});

const kids = (e: El): El[] => e.kids.flatMap((k) => [k, ...kids(k)]);
const has = (e: El, cls: string) => String(e.className).split(/\s+/).includes(cls);
const texts = (e: El) => e.kids.map((k) => k.textContent);
// 見出しの並び（summary の中の文字。名前と件数）
const head = (sec: El) => texts(sec.kids[0]);
// 見出しの下の入れ物（行か、中のまとまりが並ぶ）
const rowsOf = (sec: El) => sec.kids.find((k) => has(k, "todo-rows"))!;
// 中のまとまり（印ごと・PJ ごとの見出し）
const subs = (sec: El) => rowsOf(sec).kids.filter((k) => has(k, "todo-sub"));
// 区分の見出し（中のまとまりと、済んだを除く）
const turns = (page: El) => kids(page).filter((k) => k.tag === "details" && has(k, "todo-sec") && !has(k, "todo-sub") && !has(k, "todo-done"));
// 行の番号（まとまりの中の並び）
const ids = (sec: El) => rowsOf(sec).kids.map((r) => kids(r).find((k) => has(k, "tag-id"))!.textContent);

// 画面を作る。group は端末の控え（ws.todo.group）に入れる値（undefined なら控えなし）
async function renderOf(group?: string) {
  mem.clear();
  if (group !== undefined) mem.set("ws.todo.group", JSON.stringify(group));
  const { S } = (await import("../public/js/state.js")) as any;
  S.desk = {
    todos: [
      { id: "t1", title: "返信ありのTODO", priority: 50, pj: "採用" },
      { id: "t2", title: "新規のTODO", priority: 40, pj: "経費精算" },
      { id: "t3", title: "印のないTODO", priority: 30 },
      { id: "t4", title: "待ちのTODO", priority: 20, turn: "waiting", pj: "採用" },
      { id: "t5", title: "済んだTODO", priority: 10, doneAt: "2026-11-02T10:00:00Z" },
    ],
    mark: { t1: "answered", t2: "new" },
    works: [],
    next: null,
  };
  const box: { kids: El[]; replaceChildren(...c: El[]): void } = {
    kids: [],
    replaceChildren(...c) {
      this.kids = c;
    },
  };
  const { show } = (await import("../public/js/views/todo.js")) as any;
  show("#/todo", { setHead() {}, scroll: () => box });
  return box;
}
const pageOf = (box: { kids: El[] }) => box.kids[0];

describe("TODO の一覧の組み方：いちばん上の見出しは区分、その中を選んだ見方で組み直す", () => {
  test("控えがなければ印ごと。見出しはあなたのTODO → 待ちのままで、あなたのTODO の中が新規 → 返信あり → 印なしの順", async () => {
    const page = pageOf(await renderOf());
    expect(turns(page).map(head)).toEqual([["あなたのTODO", "3 件"], ["待ち", "1 件"]]);
    const [todo, waiting] = turns(page);
    expect(subs(todo).map(head)).toEqual([["新規", "1 件"], ["返信あり", "1 件"], ["印なし", "1 件"]]);
    expect(subs(todo).map(ids)).toEqual([["t2"], ["t1"], ["t3"]]);
    // 待ちの中は分けない（行がそのまま並ぶ）
    expect(subs(waiting)).toEqual([]);
    expect(ids(waiting)).toEqual(["t4"]);
  });

  test("前の版の控え（turn）は印ごととして読む。切り替えの札は「なし」「印ごと」「PJ ごと」（なしは左端。#196）", async () => {
    const page = pageOf(await renderOf("turn"));
    const sw = kids(page).find((k) => has(k, "group-sw"))!;
    expect(sw.kids.map((k) => k.textContent)).toEqual(["なし", "印ごと", "PJ ごと"]);
    expect(sw.kids.map((k) => k.attrs["aria-pressed"])).toEqual(["false", "true", "false"]);
    expect(sw.kids[1].attrs.title).toContain("あなたのTODO・待ちの見出しは残り");
    expect(subs(turns(page)[0]).map(head)).toEqual([["新規", "1 件"], ["返信あり", "1 件"], ["印なし", "1 件"]]);
  });

  test("PJ ごとを押すとその場で組み直し、選んだほうを端末に覚える。あなたのTODO も待ちも PJ で分かれる", async () => {
    const box = await renderOf();
    const sw = kids(pageOf(box)).find((k) => has(k, "group-sw"))!;
    sw.kids[2].listeners.click![0](); // 押す（左から 3 つ目＝PJ ごと）
    expect(JSON.parse(mem.get("ws.todo.group")!)).toBe("pj");
    const page = pageOf(box);
    expect(turns(page).map(head)).toEqual([["あなたのTODO", "3 件"], ["待ち", "1 件"]]);
    const [todo, waiting] = turns(page);
    const order = ["経費精算", "採用"].sort((a, b) => a.localeCompare(b, "ja")); // 漢字の並びは環境の辞書に任せる
    expect(subs(todo).map(head)).toEqual([...order.map((n) => [n, "1 件"]), ["PJ なし", "1 件"]]);
    expect(ids(waiting)).toEqual(["t4"]);
    expect(subs(waiting).map(head)).toEqual([["採用", "1 件"]]);
  });

  test("なしを押すとその場で組み直し、端末に覚える。区分の見出しは残り、中はまとめずに机の順で並ぶ", async () => {
    const box = await renderOf();
    const sw = kids(pageOf(box)).find((k) => has(k, "group-sw"))!;
    sw.kids[0].listeners.click![0](); // 押す（なしは左端）
    expect(JSON.parse(mem.get("ws.todo.group")!)).toBe("none");
    const page = pageOf(box);
    const sw2 = kids(page).find((k) => has(k, "group-sw"))!;
    expect(sw2.kids.map((k) => k.attrs["aria-pressed"])).toEqual(["true", "false", "false"]);
    expect(sw2.kids[0].attrs.title).toContain("あなたのTODO・待ちの見出しは残り");
    expect(turns(page).map(head)).toEqual([["あなたのTODO", "3 件"], ["待ち", "1 件"]]);
    const [todo, waiting] = turns(page);
    expect(subs(todo)).toEqual([]);
    expect(ids(todo)).toEqual(["t1", "t2", "t3"]);
    expect(subs(waiting)).toEqual([]);
    expect(ids(waiting)).toEqual(["t4"]);
  });

  test("済んだの帯は、どの見方でも今のまま（中のまとまりを作らない）", async () => {
    const page = pageOf(await renderOf("pj"));
    const done = kids(page).find((k) => has(k, "todo-done"))!;
    expect(head(done)).toEqual(["済んだ", "1", "直近 7 日"]);
    expect(subs(done)).toEqual([]);
    expect(ids(done)).toEqual(["t5"]);
  });
});
