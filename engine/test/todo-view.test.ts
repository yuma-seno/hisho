// TODO の一覧の行（todo.js の todoRow）：左上に札（番号・印か区分・PJ）を並べ、題名はその下に全幅で置く。
// 説明文は出さず、右端に文字の印も出さない。DOM は作らず、要素の代わりの入れ物で見る（見た目ではなく、何が並ぶかを見る）
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

type El = { tag: string; className: string; textContent: string; attrs: Record<string, string>; kids: El[]; dataset: Record<string, string>; setAttribute(k: string, v: string): void; append(...c: El[]): void; addEventListener(): void };
const el = (tag: string): El => ({ tag, className: "", textContent: "", attrs: {}, kids: [], dataset: {}, setAttribute(k, v) { this.attrs[k] = v; }, append(...c) { this.kids.push(...c); }, addEventListener() {} });
const had = (globalThis as any).document;
beforeAll(() => ((globalThis as any).document = { createElement: el, querySelectorAll: () => [], querySelector: () => null, addEventListener: () => {} }));
afterAll(() => ((globalThis as any).document = had));
const kids = (e: El) => e.kids.flatMap((k) => [k, ...kids(k)]);
const has = (e: El, cls: string) => String(e.className).split(/\s+/).includes(cls);
const withCls = (e: El, cls: string) => kids(e).filter((k) => has(k, cls));
// 行の中の文字（要素の並び順）
const texts = (e: El) => kids(e).filter((k) => k.textContent).map((k) => k.textContent);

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

// 行を作る。mark はサーバーの snapshot.mark（TODO の ID → 印）
async function todoRowOf(t: Record<string, unknown>, mark: Record<string, string> = {}) {
  const { S } = (await import("../public/js/state.js")) as any;
  S.desk = { mark };
  return ((await import("../public/js/views/todo.js")) as any).todoRow(t, { href: `#/todo/${t.id}`, cls: "t-none" }) as El;
}

describe("TODO の一覧の行（todoRow）：左上の札", () => {
  test("1 段目に札が並び（番号・印・PJ の順）、題名はその下の段に置く", async () => {
    const r = await todoRowOf({ id: "t1", title: "返事が要る", pj: "経費精算" }, { t1: "owed" });
    const [badges] = withCls(r, "todo-row-badges");
    expect(badges.kids.map((k) => k.textContent)).toEqual(["t1", "秘書の番", "PJ 経費精算"]);
    // 札の段は題名より前（左上）。題名は行の全幅を使う段に置く（style.css の grid-area）
    const order = r.kids.map((k) => k.className);
    expect(order.indexOf("todo-row-badges")).toBeLessThan(order.indexOf("todo-row-title"));
    expect(withCls(r, "todo-row-title").map((k) => k.textContent)).toEqual(["返事が要る"]);
  });

  test("札にカーソルを合わせると、意味がチップ（title 属性）で出る（番号・印・区分）", async () => {
    const r = await todoRowOf({ id: "t1", title: "返事が要る", pj: "経費精算" }, { t1: "owed" });
    const [badges] = withCls(r, "todo-row-badges");
    expect(badges.kids.map((k) => String(k.className).split(/\s+/)[0])).toEqual(["tag-id", "mark-badge", "tag"]);
    expect(badges.kids[0].attrs.title).toContain("番号"); // 番号
    expect(badges.kids[1].attrs.title).toContain("秘書の番"); // 印
    expect(badges.kids[2].attrs.title).toBeUndefined(); // PJ の札は値そのもの（意味を補うことはない）
  });

  test("待ちの行は区分の札を出し、印は出さない（ボールは相手にある）", async () => {
    const r = await todoRowOf({ id: "t2", title: "外の待ち", turn: "waiting" }, { t2: "owed" });
    expect(withCls(r, "turn-badge").map((k) => k.textContent)).toEqual(["待ち"]);
    expect(withCls(r, "mark-badge")).toEqual([]);
    expect(withCls(r, "turn-badge")[0].attrs.title).toContain("待ち：");
  });

  test("読めない区分は「区分がおかしい」の札にし、読んだ値をチップに出す", async () => {
    const r = await todoRowOf({ id: "t3", title: "区分が変", turn: "you" });
    const [turn] = withCls(r, "turn-badge");
    expect(turn.textContent).toBe("区分がおかしい");
    expect(has(turn, "bad")).toBe(true);
    expect(turn.attrs.title).toContain("you");
  });

  test("PJ の付いた行には PJ の値を出し、付いていない行には出さない（「PJ なし」は行に出さない）", async () => {
    expect(texts(await todoRowOf({ id: "t4", title: "見積書", pj: "経費精算" }))).toContain("PJ 経費精算");
    expect(texts(await todoRowOf({ id: "t5", title: "見積書" })).filter((s) => s.includes("PJ"))).toEqual([]);
  });
});

describe("TODO の一覧の行（todoRow）：出さないもの", () => {
  test("説明文（body）は出さない（題名だけで読む）", async () => {
    const r = await todoRowOf({ id: "t6", title: "見積書を確かめる", body: "A さんに送る前に、金額と納期を見る" });
    expect(withCls(r, "todo-row-l2")).toEqual([]);
    expect(texts(r).filter((s) => s.includes("金額と納期"))).toEqual([]);
    expect(withCls(r, "todo-row-title").map((k) => k.textContent)).toEqual(["見積書を確かめる"]);
  });

  test("行の右端の文字の印（.c-last）はもう無い。右端は期限と重さ・優先度だけ", async () => {
    const r = await todoRowOf({ id: "t7", title: "返事が要る", due: "2026-12-01", weight: "heavy", priority: 70 }, { t7: "owed" });
    expect(withCls(r, "c-last")).toEqual([]);
    expect(texts(r).filter((s) => s === "秘書の番")).toHaveLength(1); // 印は左上の札に 1 つだけ
    expect(withCls(r, "c-due")[0].kids.map((k) => k.textContent).join("")).toMatch(/^期限 /);
    expect(withCls(r, "c-pri")[0].kids.map((k) => k.textContent)).toEqual(["重", "優先度 70"]);
  });

  test("行を開くリンクは、行に重ねる空の a。開く先と、読み上げの名前を持つ", async () => {
    const r = await todoRowOf({ id: "t8", title: "見積書を確かめる" });
    const [link] = r.kids;
    expect(link.className).toBe("todo-row-link");
    expect(link.attrs.href).toBe("#/todo/t8");
    expect(link.attrs["aria-label"]).toBe("t8 見積書を確かめる（詳細を開く）"); // 中に文字が無いので、名前は aria-label が持つ
    expect(link.kids).toEqual([]);
  });
});

describe("style.css：TODO の行の札と、題名の段", () => {
  test("札の段は題名の上（行の 1 段目）。題名は全幅の段に置く", () => {
    const css = readFileSync("engine/public/style.css", "utf8");
    expect(css).toContain('.todo-row.with-badges { grid-template-columns: minmax(0, 1fr) 88px 124px; grid-template-areas: "badges badges badges" "title pri due"');
    expect(css).toContain(".todo-row-badges { grid-area: badges;");
    // 右端の文字の印の色は、札の色に置き換えた（残っていない）
    expect(css).not.toContain(".todo-row > .c-last.mark");
    for (const sel of [".mark-badge.new", ".mark-badge.answered", ".mark-badge.owed", ".turn-badge.waiting"]) expect(css).toContain(sel);
  });
  test("狭い画面でも崩れない：札・題名・右の列を縦に積む（札の段の中では折り返す）", () => {
    const css = readFileSync("engine/public/style.css", "utf8");
    expect(css).toContain('.todo-row.with-badges { grid-template-columns: 88px 124px minmax(0, 1fr); grid-template-areas: "badges badges badges" "title title title" "pri due due"');
    expect(css).toContain("flex-wrap: wrap");
  });
  test("札は、行に重ねたリンクより上に置く（カーソルを合わせるとチップが出る）。札の段は押してもリンクを邪魔しない", () => {
    const css = readFileSync("engine/public/style.css", "utf8");
    const rule = (head: string) => css.slice(css.indexOf(head), css.indexOf("}", css.indexOf(head)) + 1);
    expect(rule(".todo-row-badges {")).toContain("position: relative");
    expect(rule(".todo-row-badges {")).toContain("pointer-events: none");
    expect(rule(".todo-row-badges > * {")).toContain("pointer-events: auto");
  });
  test("style.css に、区分の色（あなたのTODO・待ち）と、詳細の印の札の色がある", () => {
    const css = readFileSync("engine/public/style.css", "utf8");
    for (const sel of [".t-none", ".t-waiting", ".tag-turn.mark.m-owed"]) expect(css).toContain(sel);
  });
  test("あなたのTODO の色は灰でなく、待ちの色は赤（ライト・ダークとも）", () => {
    const t = palette();
    for (const mode of ["light", "dark"] as const) {
      const none = t[mode]("turn-none");
      const waiting = t[mode]("turn-waiting");
      expect(none).toMatch(/^#[0-9a-f]{6}$/);
      expect(waiting).toMatch(/^#[0-9a-f]{6}$/);
      expect([mode, grey(none)]).toEqual([mode, false]); // 灰だと、優先でないように見える
      expect([mode, red(waiting)]).toEqual([mode, true]); // 待ちは今は進められないので、赤で目立たせる
    }
  });
});
