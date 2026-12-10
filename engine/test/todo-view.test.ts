// TODO の一覧の行（todo.js の listRow）：右端の列に印（新規・返信あり・秘書の番）を出し、turn を持たない行（あなたのTODO）に色の class を付ける。DOM は作らず、要素の代わりの入れ物で見る
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

type El = { tag: string; className: string; textContent: string; attrs: Record<string, string>; kids: El[]; dataset: Record<string, string>; setAttribute(k: string, v: string): void; append(...c: El[]): void; addEventListener(): void };
const el = (tag: string): El => ({ tag, className: "", textContent: "", attrs: {}, kids: [], dataset: {}, setAttribute(k, v) { this.attrs[k] = v; }, append(...c) { this.kids.push(...c); }, addEventListener() {} });
const had = (globalThis as any).document;
beforeAll(() => ((globalThis as any).document = { createElement: el, querySelectorAll: () => [], querySelector: () => null, addEventListener: () => {} }));
afterAll(() => ((globalThis as any).document = had));
const kids = (e: El) => e.kids.flatMap((k) => [k, ...kids(k)]);

// style.css の色を、ライト（:root）とダーク（:root[data-theme="dark"]）のモードごとに読む。var(--x) は同じモードの値で置き換える
function palette() {
  const css = readFileSync("engine/public/style.css", "utf8");
  const block = (head: string) => {
    const at = css.indexOf(head);
    const out: Record<string, string> = {};
    for (const m of css.slice(at, css.indexOf("}", at)).matchAll(/--([\w-]+):\s*([^;]+);/g)) out[m[1]] = m[2].trim();
    return out;
  };
  const light = block(":root {");
  const dark = { ...light, ...block(':root[data-theme="dark"] {') };
  const of = (v: Record<string, string>) => (k: string) => {
    const inner = (v[k] ?? "").match(/^var\(--([\w-]+)\)$/)?.[1];
    return inner ? v[inner] : v[k];
  };
  return { light: of(light), dark: of(dark) };
}
const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const grey = (hex: string) => {
  const [r, g, b] = rgb(hex);
  return Math.max(r, g, b) - Math.min(r, g, b) < 20; // 3 つの差が小さい＝灰
};
const hue = (hex: string) => {
  const [r, g, b] = rgb(hex);
  const [max, min] = [Math.max(r, g, b), Math.min(r, g, b)];
  if (max === min) return 0;
  const h = max === r ? ((g - b) / (max - min)) % 6 : max === g ? (b - r) / (max - min) + 2 : (r - g) / (max - min) + 4;
  return (h * 60 + 360) % 360;
};
const red = (hex: string) => {
  const h = hue(hex);
  return h <= 15 || h >= 345; // 色相が赤（0°）のまわり＝橙や黄は入らない
};

describe("TODO の一覧の行（listRow）", () => {
  test("右端の列に印を出し、行に区分の class を付ける（色は style.css の .t-none・.c-last.mark）", async () => {
    const { listRow } = (await import("../public/js/views/todo.js")) as any;
    // あなたのTODO の行：右端は印（秘書の番）。class は mark＋印の名前（style.css が色を決める）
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
  test("style.css に、行の印の色（秘書の番・返信あり・人待ち）とあなたのTODO・人待ちの色がある", () => {
    const css = readFileSync("engine/public/style.css", "utf8");
    for (const sel of [".t-none", ".t-waiting", ".todo-row > .c-last.mark.owed", ".todo-row > .c-last.mark.answered", ".todo-row > .c-last.mark.waiting", ".tag-turn.mark.m-owed"]) expect(css).toContain(sel);
  });
  test("あなたのTODO の色は灰でなく、人待ちの色は赤（ライト・ダークとも）", () => {
    const t = palette();
    for (const mode of ["light", "dark"] as const) {
      const none = t[mode]("turn-none");
      const waiting = t[mode]("turn-waiting");
      expect(none).toMatch(/^#[0-9a-f]{6}$/);
      expect(waiting).toMatch(/^#[0-9a-f]{6}$/);
      expect([mode, grey(none)]).toEqual([mode, false]); // 灰だと、優先でないように見える
      expect([mode, red(waiting)]).toEqual([mode, true]); // 人待ちは今は進められないので、赤で目立たせる
    }
  });
});
