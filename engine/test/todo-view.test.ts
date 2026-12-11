// TODO の一覧の行（todo.js の todoRow）：1 段に、印（題名のすぐ左）・題名・PJ・期限・優先度・番号を並べる。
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
// 行の直下（1 段に並ぶもの）の class
const cells = (e: El) => e.kids.map((k) => String(k.className).trim());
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
const blue = (hex: string) => {
  const h = hue(hex);
  return h >= 190 && h <= 260; // 青から青紫まで（灰は色相が 0 になるので入らない）
};
const yellow = (hex: string) => {
  const h = hue(hex);
  return h >= 25 && h <= 60; // 橙から黄まで
};

// 行を作る。mark はサーバーの snapshot.mark（TODO の ID → 印）
async function todoRowOf(t: Record<string, unknown>, mark: Record<string, string> = {}) {
  const { S } = (await import("../public/js/state.js")) as any;
  S.desk = { mark };
  return ((await import("../public/js/views/todo.js")) as any).todoRow(t, { href: `#/todo/${t.id}`, cls: "t-none" }) as El;
}

describe("TODO の一覧の行（todoRow）：1 段に並べる", () => {
  test("リング・印・題名・PJ・期限・重さ・番号の順に、行の直下へ並べる（題名のすぐ左が印）", async () => {
    const r = await todoRowOf({ id: "t1", title: "返事が要る", pj: "経費精算", due: "2026-12-01", priority: 70 }, { t1: "owed" });
    expect(cells(r)).toEqual(["todo-row-link", "c-pri", "mark-badge owed", "todo-row-title", "c-pj", "c-due", "c-wt", "tag-id"]);
    expect(withCls(r, "todo-row-badges")).toEqual([]); // 札の段（2 段目）はもう無い
    expect(withCls(r, "mark-badge").map((k) => k.textContent)).toEqual(["実施中"]);
    expect(withCls(r, "todo-row-title").map((k) => k.textContent)).toEqual(["返事が要る"]);
  });

  test("重さの札は、優先度のリングと同じ欄に入れない（左に 3 つ並ぶと、その分だけ題名が狭くなる）", async () => {
    const r = await todoRowOf({ id: "t1", title: "返事が要る", priority: 70, weight: "heavy" }, { t1: "owed" });
    expect(withCls(r, "c-pri")[0].kids.map((k) => k.textContent)).toEqual(["70"]); // リングだけ
    const [wt] = withCls(r, "c-wt");
    expect(wt.kids.map((k) => k.textContent)).toEqual(["重"]); // 重さは右の自分の欄
    // 重さの無い行にも欄はある（欄の幅が行ごとに変わらず、右の列が動かない）
    expect(withCls(await todoRowOf({ id: "t2", title: "返事が要る" }), "c-wt")[0].kids).toEqual([]);
  });

  test("重さの札にカーソルを合わせると、何の札かがチップ（title 属性）で出る", async () => {
    const r = await todoRowOf({ id: "t1", title: "返事が要る", weight: "heavy" });
    const [wt] = withCls(r, "weight");
    expect(wt.attrs.title).toContain("重要度");
    expect(wt.attrs.title).toContain("重");
  });

  test("印・PJ・番号にカーソルを合わせると、意味がチップ（title 属性）で出る", async () => {
    const r = await todoRowOf({ id: "t1", title: "返事が要る", pj: "経費精算" }, { t1: "owed" });
    expect(withCls(r, "mark-badge")[0].attrs.title).toContain("実施中"); // 印
    expect(withCls(r, "c-pj")[0].kids[0].attrs.title).toContain("経費精算"); // PJ は省略されても、全文がチップで読める
    expect(withCls(r, "tag-id")[0].attrs.title).toContain("番号");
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

  test("PJ の付いた行には案件名だけを出し（PJ の 3 字は付けない）、付いていない行には出さない", async () => {
    expect(texts(await todoRowOf({ id: "t4", title: "見積書", pj: "経費精算" }))).toContain("経費精算");
    expect(texts(await todoRowOf({ id: "t4", title: "見積書", pj: "経費精算" })).filter((s) => s.startsWith("PJ "))).toEqual([]);
    expect(texts(await todoRowOf({ id: "t5", title: "見積書" })).filter((s) => s.includes("経費精算"))).toEqual([]);
  });
});

describe("TODO の一覧の行（todoRow）：出さないもの", () => {
  test("説明文（body）は出さない（題名だけで読む）", async () => {
    const r = await todoRowOf({ id: "t6", title: "見積書を確かめる", body: "A さんに送る前に、金額と納期を見る" });
    expect(withCls(r, "todo-row-l2")).toEqual([]);
    expect(texts(r).filter((s) => s.includes("金額と納期"))).toEqual([]);
    expect(withCls(r, "todo-row-title").map((k) => k.textContent)).toEqual(["見積書を確かめる"]);
  });

  test("行の右端の文字の印（.c-last）はもう無い。右端は期限・重さ・優先度・番号", async () => {
    const r = await todoRowOf({ id: "t7", title: "返事が要る", due: "2026-12-01", weight: "heavy", priority: 70 }, { t7: "owed" });
    expect(withCls(r, "c-last")).toEqual([]);
    expect(texts(r).filter((s) => s === "実施中")).toHaveLength(1); // 印は題名の左の札に 1 つだけ
    expect(withCls(r, "c-due")[0].kids.map((k) => k.textContent).join("")).toMatch(/^期限 /);
    expect(withCls(r, "c-pri")[0].kids.map((k) => k.textContent)).toEqual(["70"]);
    expect(withCls(r, "c-wt")[0].kids.map((k) => k.textContent)).toEqual(["重"]);
    expect(withCls(r, "tag-id").map((k) => k.textContent)).toEqual(["t7"]);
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

describe("style.css：TODO の行の 1 段と、題名の伸び", () => {
  const css = readFileSync("engine/public/style.css", "utf8");
  const rule = (sel: string) => {
    const esc = sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const m = css.match(new RegExp(`^${esc} \\{([^}]*)\\}`, "m"));
    expect(m, `${sel} の規則`).not.toBeNull();
    return m![1];
  };
  test("行は 1 段。列は決まった幅で、題名だけが伸びる（題名の長さで右の列が動かない）", () => {
    expect(rule(".todo-row.with-badges")).toContain('grid-template-areas: "pri mark title pj due wt id"');
    expect(rule(".todo-row.with-badges")).toContain("26px 72px minmax(0, 1fr) 120px 122px 26px 36px");
  });
  test("重さの札は右の自分の欄（期限と番号の間）に置き、字は右に寄せる", () => {
    expect(rule(".todo-row > .c-wt")).toContain("grid-area: wt");
    expect(rule(".todo-row > .c-wt")).toContain("justify-content: flex-end");
  });
  test("札の縦位置は、行の上端から同じ高さに置く（題名が 2 行に折れた行でも同じ高さ）", () => {
    // 中央寄せのままだと、行の高さが変わった行（題名が 2 行）だけ札が下がる
    expect(rule(".todo-row.with-badges")).toContain("align-items: start");
    expect(rule(".todo-row.with-badges")).toContain("--chip-h: 20px");
    expect(rule(".todo-row.with-badges")).toContain("--row-lh: 22.5px");
    // 札は題名の 1 行目の中心に合わせる（行の高さと札の高さの差の半分だけ下げる）
    expect(rule(".todo-row.with-badges > .mark-badge, .todo-row.with-badges > .turn-badge, .todo-row.with-badges > .c-pj, .todo-row.with-badges > .c-due, .todo-row.with-badges > .c-wt, .todo-row.with-badges > .tag-id")).toContain(
      "margin-top: calc((var(--row-lh) - var(--chip-h)) / 2)",
    );
    // リングだけは 24px と高いので、はみ出した分だけ上に戻す
    expect(rule(".todo-row.with-badges > .c-pri")).toContain("margin-top: calc((var(--row-lh) - 24px) / 2)");
    // 期限の札は、欄の行の高さに合わせて下がらないよう、上に詰める
    expect(rule(".todo-row.with-badges > .c-due")).toContain("line-height: var(--chip-h)");
    expect(rule(".todo-row.with-badges > .c-due > .due")).toContain("vertical-align: top");
  });
  test("優先度のリングは細い（24px。帯は穴を広げて細くする）", () => {
    expect(rule(".tag.pri, .sel-pri")).toContain("width: 24px");
    expect(rule(".tag.pri, .sel-pri")).toContain("height: 24px");
    expect(rule(".tag.pri, .sel-pri")).toContain("var(--surface) 0 78%");
  });
  test("題名は 2 行まで（それより長くても行の高さを伸ばさない）", () => {
    expect(rule(".todo-row.with-badges > .todo-row-title")).toContain("-webkit-line-clamp: 2");
    expect(rule(".todo-row.with-badges > .todo-row-title")).toContain("line-height: var(--row-lh)"); // 札を合わせる基準
  });
  test("PJ の欄は幅を決めて省略する（全文はチップ）", () => {
    expect(rule(".todo-row > .c-pj")).toContain("min-width: 0");
    expect(rule(".todo-row > .c-pj > .tag")).toContain("text-overflow: ellipsis");
  });
  test("番号は枠線も地の色も持たない（参照用。題名と印を引き立てる）", () => {
    expect(css).not.toContain(".todo-row-badges .tag-id");
    expect(css).not.toContain(".todo-row > .tag-id { border");
  });
  test("札は、行に重ねたリンクより上に置く（カーソルを合わせるとチップが出る）。指で触る画面ではリンクを邪魔しない", () => {
    expect(rule(".todo-row > .mark-badge, .todo-row > .turn-badge, .todo-row > .tag-id, .todo-row > .c-pj")).toContain("position: relative");
    expect(css).toContain("@media (pointer: coarse) { .todo-row > .mark-badge, .todo-row > .turn-badge, .todo-row > .tag-id, .todo-row > .c-pj { pointer-events: none; } }");
    expect(rule(".todo-row > .c-pri")).toContain("z-index: 1"); // 優先度の選択は押せるまま
  });
  test("期限の欄はリンクの下に置く：期限の札はチップを持たず、欄の空きを押しても詳細が開く", () => {
    expect(rule(".todo-row > .c-due")).not.toContain("z-index");
    expect(css).not.toContain(".todo-row > .c-due { position");
    expect(css).not.toContain(".todo-row > .c-due { pointer-events");
  });
  test("優先度の中身を右に寄せるのは TODO の行だけ（作業の行の中身は前の見た目のまま）", () => {
    expect(rule(".todo-row > .c-pri")).not.toContain("justify-content");
    expect(rule(".todo-row.with-badges > .c-pri")).toContain("justify-content: flex-end");
  });
  test("狭い画面でも 1 段のまま：リング・印・題名・番号が 1 段目、PJ・期限・重さが 2 段目（列の幅はそろったまま）", () => {
    expect(css).toContain('.todo-row.with-badges { grid-template-columns: 26px 60px minmax(0, 1fr) 36px; grid-template-areas: "pri mark title id" "pj pj due wt"');
  });
  test("style.css に、区分の色（あなたのTODO・待ち）と、詳細の印の札の色がある", () => {
    for (const sel of [".t-none", ".t-waiting", ".tag-turn.mark.m-owed"]) expect(css).toContain(sel);
  });
});

describe("style.css：印の色（人が見るべきものが目立つ）", () => {
  const t = palette();
  for (const mode of ["light", "dark"] as const) {
    test(`返信ありは赤・新規は黄・実施中は灰・待ちは静かな青（${mode}）`, () => {
      const danger = t[mode]("danger");
      const warn = t[mode]("warn");
      const waited = t[mode]("turn-waiting");
      const owed = t[mode]("mark-owed");
      expect(red(danger), "返信あり（あなたが動く番）は赤").toBe(true);
      expect(yellow(warn), "新規（まだ見ていない）は黄").toBe(true);
      expect(grey(owed), "実施中（秘書が返事をする番）は灰").toBe(true);
      expect(blue(waited), "待ちは青").toBe(true);
      expect(grey(waited), "待ちは灰ではない").toBe(false);
      expect(waited, "待ちと実施中は同じ色にしない（どちらが人の番か分からなくなる）").not.toBe(owed);
      expect(red(waited), "待ちは赤ではない（赤はあなたが動く番の色）").toBe(false);
    });
  }
  test("あなたのTODO の色は灰でなく、待ちの色とも違う（ライト・ダークとも）", () => {
    for (const mode of ["light", "dark"] as const) {
      const none = t[mode]("turn-none");
      expect(none).toMatch(/^#[0-9a-f]{6}$/);
      expect([mode, grey(none)]).toEqual([mode, false]); // 灰だと、優先でないように見える
      expect([mode, none !== t[mode]("turn-waiting")]).toEqual([mode, true]);
    }
  });
  test("印の札は、色の変数（--danger・--warn・--mark-owed・--turn-waiting）で塗る", () => {
    const css = readFileSync("engine/public/style.css", "utf8");
    expect(css).toContain(".mark-badge.answered { background: var(--danger-soft); color: var(--danger); }");
    expect(css).toContain(".mark-badge.new { background: var(--warn-soft); color: var(--warn); }");
    expect(css).toContain(".mark-badge.owed { background: color-mix(in srgb, var(--mark-owed) 12%, transparent); color: var(--mark-owed); }");
    expect(css).toContain(".turn-badge.waiting { background: color-mix(in srgb, var(--turn-waiting) 14%, transparent); color: var(--turn-waiting); }");
  });
});
