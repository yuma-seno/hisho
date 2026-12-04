// エンジンの版を画面に出す決まり：サーバーが sessions に載せること（web/view.ts）・読み込み直しの判断（public/js/version.js）・覚えた版を設定の画面に出すこと（public/js/state.js・views/settings.js）。関数を直接呼ぶ
import { afterAll, beforeAll, beforeEach, describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import pkg from "../../package.json" with { type: "json" };
import { sessionsMsg } from "../lib/web/view.ts";
import { S } from "../public/js/state.js";
import { checkVersion, keepVer, resetLoadedVersion, shouldReload } from "../public/js/version.js";
import { serverSection } from "../public/js/views/settings.js";

const store = (init: Record<string, string> = {}) => {
  const mp = new Map(Object.entries(init));
  return { get: (k: string) => mp.get(k) ?? "", set: (k: string, v: string) => void mp.set(k, v) };
};

describe("サーバーが版を載せる", () => {
  test("つながったとき最初に送る sessions に、動いているエンジンの版（package.json の version）が入っている", () => {
    const m = sessionsMsg() as { type: string; ver: string };
    expect(m.type).toBe("sessions");
    expect(m.ver).toBe(pkg.version);
    expect(m.ver).toMatch(/^\d+\.\d+\.\d+/);
  });
});

describe("shouldReload", () => {
  test("版が違い、その版でまだ読み込み直していなければ読み込み直す", () => {
    expect(shouldReload("1.0.0", "1.1.0", "")).toBe(true);
  });
  test("同じ版なら読み込み直さない", () => {
    expect(shouldReload("1.0.0", "1.0.0", "")).toBe(false);
  });
  test("その版へ読み込み直し済みなら、まだ違っても 2 度目はしない（回り続けない）", () => {
    expect(shouldReload("1.0.0", "1.1.0", "1.1.0")).toBe(false);
  });
  test("さらに別の版へ上がったら、また 1 度読み込み直す", () => {
    expect(shouldReload("1.0.0", "1.2.0", "1.1.0")).toBe(true);
  });
  test("版が分からない（空・古いサーバー）なら読み込み直さない", () => {
    expect(shouldReload("", "1.1.0", "")).toBe(false);
    expect(shouldReload("1.0.0", "", "")).toBe(false);
  });
});

describe("checkVersion（つなぎ直しの流れ）", () => {
  beforeEach(resetLoadedVersion);
  test("最初の版を覚え、同じ版が続く間は読み込み直さない。版が変わったら 1 度だけ読み込み直す", () => {
    const st = store();
    let n = 0;
    const reload = () => void n++;
    expect(checkVersion("1.0.0", st, reload)).toBe(false);
    expect(checkVersion("1.0.0", st, reload)).toBe(false);
    expect(checkVersion("1.1.0", st, reload)).toBe(true);
    expect(checkVersion("1.1.0", st, reload)).toBe(false); // 読み込み直せなかった（古いまま）ときも 2 度目はしない
    expect(n).toBe(1);
  });
  test("sessions に版がなければ何もしない・覚えない", () => {
    const st = store();
    let n = 0;
    expect(checkVersion(undefined, st, () => void n++)).toBe(false);
    expect(checkVersion("1.0.0", st, () => void n++)).toBe(false);
    expect(checkVersion("1.1.0", st, () => void n++)).toBe(true);
    expect(n).toBe(1);
  });
  test("控えが使えない（get が null）ときは読み込み直さない", () => {
    let n = 0;
    const st = { get: () => null, set: () => {} };
    checkVersion("1.0.0", st, () => void n++);
    expect(checkVersion("1.1.0", st, () => void n++)).toBe(false);
    expect(n).toBe(0);
  });
});

describe("画面が覚える版（keepVer）", () => {
  test("届いた版を覚える", () => {
    expect(keepVer("", "0.1.2")).toBe("0.1.2");
    expect(keepVer("0.1.2", "0.1.3")).toBe("0.1.3");
  });
  test("版が載っていない sessions（古いサーバー・つなぎ直しの途中）でも、前に分かった版のまま", () => {
    expect(keepVer("0.1.2", undefined)).toBe("0.1.2");
    expect(keepVer("0.1.2", "")).toBe("0.1.2");
    expect(keepVer("", undefined)).toBe("");
  });
  test("版でない値（数・オブジェクト）は覚えない", () => {
    expect(keepVer("0.1.2", 5 as unknown as string)).toBe("0.1.2");
    expect(keepVer("", {} as unknown as string)).toBe("");
  });
});

describe("設定の画面に版を出す（views/settings.js）。ブラウザーの部品は差し替えて、サーバーの節をそのまま組む", () => {
  type El = { tag: string; className: string; textContent: string; attrs: Record<string, string>; kids: El[]; dataset: Record<string, string>; setAttribute(k: string, v: string): void; append(...c: El[]): void; addEventListener(): void };
  const mk = (tag: string): El => ({ tag, className: "", textContent: "", attrs: {}, kids: [], dataset: {}, setAttribute(k, v) { this.attrs[k] = v; }, append(...c) { this.kids.push(...c); }, addEventListener() {} });
  const texts = (e: El): string[] => [e.textContent, ...e.kids.flatMap(texts)].filter(Boolean);
  const g = globalThis as { document?: unknown; location?: unknown };
  const had: { document?: unknown; location?: unknown } = {};
  beforeAll(() => {
    had.document = g.document;
    had.location = g.location;
    g.document = { createElement: mk };
    g.location = { host: "127.0.0.1:8790" };
  });
  afterAll(() => {
    g.document = had.document;
    g.location = had.location;
    S.ver = "";
  });

  test("版が分かっていれば、サーバーの節に「版 0.1.2」と出す", () => {
    S.ver = "0.1.2";
    const t = texts(serverSection());
    expect(t).toContain("サーバー");
    expect(t).toContain("版 0.1.2");
  });
  test("版がまだ分からない（つながる前）ときは、版の行を出さない（つながりの行はそのまま）", () => {
    S.ver = "";
    const t = texts(serverSection());
    expect(t.filter((s) => s.includes("版"))).toEqual([]);
    expect(t).toContain("サーバー");
    expect(t.some((s) => s.includes("つながって"))).toBe(true);
  });
  test("sessions の版は、画面の状態（S.ver）に写す（つながりが切れても残る）", () => {
    const src = readFileSync(new URL("../public/js/state.js", import.meta.url), "utf8");
    expect(src).toContain("S.ver = keepVer(S.ver, m.ver)");
  });
});
