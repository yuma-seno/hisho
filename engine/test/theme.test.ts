// 画面の明るさ（public/theme-boot.js）：選び（自動・ライト・ダーク）と端末の明るさから <html data-theme> を決める。ブラウザーの部品は差し替えて、関数を直接呼ぶ
import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

type Listener = (e: { key?: string }) => void;
const world = () => {
  const mem = new Map<string, string>();
  const root = { dataset: {} as Record<string, string> };
  const meta = { v: "#ffffff", setAttribute(k: string, v: string) { if (k === "content") this.v = v; } };
  const mql = { matches: false, ls: [] as Listener[], addEventListener(_t: string, f: Listener) { this.ls.push(f); } };
  const win: Record<string, Listener[]> = {};
  const g = globalThis as any;
  g.window = g;
  g.matchMedia = () => mql;
  g.localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
  g.document = { documentElement: root, querySelector: () => meta };
  g.getComputedStyle = () => ({ getPropertyValue: () => (root.dataset.theme === "dark" ? " #18181b" : " #ffffff") });
  g.addEventListener = (t: string, f: Listener) => void (win[t] ??= []).push(f);
  return { mem, root, meta, mql, win };
};
let n = 0;
const load = async () => {
  await import(`../public/theme-boot.js?${++n}`);
  return (globalThis as any).wsTheme as { CHOICES: string[]; resolve(c: string, dark: boolean): string; read(): string; set(c: string): boolean; apply(): void };
};

describe("画面の明るさ（theme-boot.js）", () => {
  let w: ReturnType<typeof world>;
  beforeEach(() => { w = world(); });
  afterEach(() => { for (const k of ["window", "matchMedia", "localStorage", "document", "getComputedStyle", "addEventListener", "wsTheme"]) delete (globalThis as any)[k]; }); // ほかの試験に、ブラウザーのふりを残さない

  test("resolve：ライト・ダークの選びは端末の明るさに依らない。自動は端末に合わせる", async () => {
    const t = await load();
    expect([t.resolve("light", true), t.resolve("dark", false)]).toEqual(["light", "dark"]);
    expect([t.resolve("auto", true), t.resolve("auto", false)]).toEqual(["dark", "light"]);
    expect(t.resolve("おかしい", true), "知らない値は自動と同じ").toBe("dark");
  });

  test("読み込みの時点で（最初の描画の前）選びを反映する：保存した dark なら、端末が明るくても dark。meta の色は --surface", async () => {
    w.mem.set("ws.theme", JSON.stringify("dark"));
    await load();
    expect(w.root.dataset.theme).toBe("dark");
    expect(w.meta.v).toBe("#18181b");
  });

  test("何も保存していない・壊れた・知らない値は auto。端末が暗ければ dark", async () => {
    w.mql.matches = true;
    const t = await load();
    expect([w.root.dataset.theme, t.read()]).toEqual(["dark", "auto"]);
    for (const bad of ["{", JSON.stringify("blue"), JSON.stringify(1)]) {
      w.mem.set("ws.theme", bad);
      expect(t.read()).toBe("auto");
    }
  });

  test("set：選びを JSON で保存して反映する（store.get と同じ形）。知らない値は断って何も変えない", async () => {
    const t = await load();
    expect(t.set("dark")).toBe(true);
    expect([w.mem.get("ws.theme"), w.root.dataset.theme]).toEqual([JSON.stringify("dark"), "dark"]);
    expect(t.set("light")).toBe(true);
    expect(w.root.dataset.theme).toBe("light");
    expect(t.set("blue")).toBe(false);
    expect([w.mem.get("ws.theme"), w.root.dataset.theme]).toEqual([JSON.stringify("light"), "light"]);
  });

  test("端末の明るさが変わったら、自動のときだけ追いかける。別のタブで変えたら、それに合わせる", async () => {
    const t = await load();
    t.set("auto");
    w.mql.matches = true;
    for (const f of w.mql.ls) f({});
    expect(w.root.dataset.theme).toBe("dark");
    t.set("light");
    w.mql.matches = true;
    for (const f of w.mql.ls) f({});
    expect(w.root.dataset.theme, "ライトを選んでいれば、端末が暗くなっても変わらない").toBe("light");
    w.mql.matches = false;
    w.mem.set("ws.theme", JSON.stringify("dark")); // 別のタブが書いた
    for (const f of w.win.storage) f({ key: "ws.theme" });
    expect(w.root.dataset.theme).toBe("dark");
    w.mem.set("ws.theme", JSON.stringify("light"));
    for (const f of w.win.storage) f({ key: "ws.other" });
    expect(w.root.dataset.theme, "関係ないキーは無視").toBe("dark");
  });
});

describe("画面の明るさ：古いブラウザー", () => {
  test("端末の変化を追う仕掛けを付けられず投げても、window.wsTheme と最初の適用は残る（設定画面が出なくならない）", async () => {
    const mem = new Map<string, string>();
    const root = { dataset: {} as Record<string, string> };
    const g = globalThis as any;
    g.window = g;
    g.matchMedia = () => ({ matches: true }); // addEventListener がない
    g.localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
    g.document = { documentElement: root, querySelector: () => null };
    g.addEventListener = () => {};
    try {
      await import(`../public/theme-boot.js?old${++n}`).catch(() => {});
      expect(typeof g.wsTheme?.set).toBe("function");
      expect(root.dataset.theme).toBe("dark");
    } finally {
      for (const k of ["window", "matchMedia", "localStorage", "document", "addEventListener", "wsTheme"]) delete g[k];
    }
  });
});

describe("画面の明るさ：置き場所の構造", () => {
  const read = (p: string) => readFileSync(new URL(`../public/${p}`, import.meta.url), "utf8");
  test("暗い色の置き場は style.css の 1 か所（data-theme=dark）。prefers-color-scheme の直書きは残さない", () => {
    const css = read("style.css");
    expect(css).not.toContain("prefers-color-scheme");
    expect(css.match(/^:root\[data-theme="dark"\] \{/gm)?.length).toBe(1);
  });
  test("index.html は、スタイルのあと・app.js の前に theme-boot.js を読む（ちらつかない）。theme-color は 1 つ（JS が直す）", () => {
    const html = read("index.html");
    const at = (s: string) => html.indexOf(s);
    expect(at('href="/style.css"')).toBeLessThan(at("/theme-boot.js"));
    expect(at("/theme-boot.js")).toBeLessThan(at("/js/app.js"));
    expect(html.match(/name="theme-color"/g)?.length).toBe(1);
  });
});
