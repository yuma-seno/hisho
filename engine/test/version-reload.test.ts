// 版が上がったとき画面を 1 度だけ読み込み直す決まり（public/js/version.js）と、サーバーが sessions に版を載せること。関数を直接呼ぶ
import { beforeEach, describe, expect, test } from "bun:test";
import pkg from "../../package.json" with { type: "json" };
import { sessionsMsg } from "../lib/web/view.ts";
import { checkVersion, resetLoadedVersion, shouldReload } from "../public/js/version.js";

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
