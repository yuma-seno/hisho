// TODO の一覧の行（todo.js の listRow）：右端の列に印（新規・返信あり・秘書の番）を出し、無印の行に色の class を付ける。DOM は作らず、要素の代わりの入れ物で見る
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

type El = { tag: string; className: string; textContent: string; attrs: Record<string, string>; kids: El[]; dataset: Record<string, string>; setAttribute(k: string, v: string): void; append(...c: El[]): void; addEventListener(): void };
const el = (tag: string): El => ({ tag, className: "", textContent: "", attrs: {}, kids: [], dataset: {}, setAttribute(k, v) { this.attrs[k] = v; }, append(...c) { this.kids.push(...c); }, addEventListener() {} });
const had = (globalThis as any).document;
beforeAll(() => ((globalThis as any).document = { createElement: el, querySelectorAll: () => [], querySelector: () => null, addEventListener: () => {} }));
afterAll(() => ((globalThis as any).document = had));
const kids = (e: El) => e.kids.flatMap((k) => [k, ...kids(k)]);

describe("TODO の一覧の行（listRow）", () => {
  test("右端の列に印を出し、行に区分の class を付ける（色は style.css の .t-none・.c-last.mark）", async () => {
    const { listRow } = (await import("../public/js/views/todo.js")) as any;
    // 無印の行：右端は印（秘書の番）。class は mark＋印の名前（style.css が色を決める）
    const r: El = listRow({ id: "t1", title: "返事が要る" }, { href: "#/todo/t1", last: "秘書の番", lastCls: "mark owed", cls: "t-none" });
    expect(r.className).toContain("t-none");
    const last = kids(r).find((k) => k.className.includes("todo-last"))!;
    expect(last.className).toBe("c-last todo-last mark owed");
    expect(last.textContent).toBe("秘書の番");
    expect(kids(r).find((k) => k.className.includes("todo-row-title"))!.textContent).toBe("返事が要る");
  });
  test("人待ちの行は「人待ち」を出し、済んだ行には印を出さない（呼ぶ側が渡す last が空）", async () => {
    const { listRow } = (await import("../public/js/views/todo.js")) as any;
    const w: El = listRow({ id: "t2", title: "外の人待ち" }, { href: "#/todo/t2", last: "人待ち", lastCls: "mark waiting", cls: "t-waiting" });
    expect(w.className).toContain("t-waiting");
    expect(kids(w).find((k) => k.className.includes("todo-last"))!.textContent).toBe("人待ち");
    const d: El = listRow({ id: "t3", title: "済んだ", doneAt: "2026-11-25T00:00:00Z" }, { href: "#/todo/t3" });
    expect(d.className).toContain("done");
    expect(kids(d).find((k) => k.className.includes("todo-last"))!.textContent).toBe("");
  });
  test("style.css に、行の印の色（秘書の番・返信あり・人待ち）と無印・人待ちの色がある", () => {
    const css = readFileSync("engine/public/style.css", "utf8");
    for (const sel of [".t-none", ".t-waiting", ".todo-row-main > .c-last.mark.owed", ".todo-row-main > .c-last.mark.answered", ".todo-row-main > .c-last.mark.waiting", ".tag-turn.mark.m-owed"]) expect(css).toContain(sel);
  });
});
