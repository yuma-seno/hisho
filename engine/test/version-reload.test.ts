// エンジンの版を画面に出す決まり：サーバーが sessions に載せる名前（boot/self-cmd.ts・web/view.ts・web/http.ts）・読み込み直しの判断（public/js/version.js）・覚えた版を設定の画面に出すこと（public/js/state.js・views/settings.js）。関数を直接呼ぶ
import { afterAll, beforeAll, beforeEach, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import pkg from "../../package.json" with { type: "json" };
import * as stage from "../../install/stage.cjs";
import { selfVersion } from "../lib/boot/self-cmd.ts";
import { sessionsMsg } from "../lib/web/view.ts";
import { S } from "../public/js/state.js";
import { checkVersion, keepVer, resetLoadedVersion, shouldReload } from "../public/js/version.js";
import { serverSection } from "../public/js/views/settings.js";

const store = (init: Record<string, string> = {}) => {
  const mp = new Map(Object.entries(init));
  return { get: (k: string) => mp.get(k) ?? "", set: (k: string, v: string) => void mp.set(k, v) };
};

// ---------------- 版の写し（<家>/versions/<名前>）の置き場 ----------------

const REPO = join(import.meta.dir, "..", ".."); // リポジトリから動かしているときの根（版の写しの外）
const home = mkdtempSync(join(tmpdir(), "aw-version-reload-"));
afterAll(() => rmSync(home, { recursive: true, force: true }));
// 使える版の写しを 1 つ作る（.complete と bin/bun が揃っていれば、current を向けられる）
function copy(name: string): string {
  const dir = join(home, "versions", name);
  mkdirSync(join(dir, "bin"), { recursive: true });
  writeFileSync(join(dir, "bin", stage.bunName()), "");
  writeFileSync(join(dir, ".complete"), JSON.stringify({ version: name.split("-")[0], hash: "00000000" }));
  return dir;
}

describe("サーバーが載せる版の名前（boot/self-cmd.ts の selfVersion）", () => {
  test("版の番号が同じでも、中身だけ入れ直した写しなら名前が変わる（0.4.0 → 0.4.0-abcd1234）", () => {
    expect([selfVersion(home, copy("0.4.0")), selfVersion(home, copy("0.4.0-abcd1234"))]).toEqual(["0.4.0", "0.4.0-abcd1234"]);
  });
  test("版の写しの外（リポジトリから動かしているとき）は、これまでどおり package.json の version", () => {
    expect(selfVersion(home, REPO)).toBe(pkg.version);
    expect(selfVersion(join(home, "no-home"), REPO)).toBe(pkg.version); // 版の置き場が無くても同じ
  });
});

describe("サーバーが版を載せる", () => {
  test("最初に送る sessions の ver は、渡された版の名前（動いている写しの名前）", () => {
    const m = sessionsMsg("0.4.0-abcd1234") as { type: string; ver: string };
    expect(m.type).toBe("sessions");
    expect(m.ver).toBe("0.4.0-abcd1234");
  });
  test("版の写しの外では、今までどおり package.json の version が載る", () => {
    const m = sessionsMsg(selfVersion(home, REPO)) as { type: string; ver: string };
    expect(m.ver).toBe(pkg.version);
    expect(m.ver).toMatch(/^\d+\.\d+\.\d+/);
  });
  test("版は boot が決めて web に渡す（web の層は boot を読まない）", () => {
    const src = (p: string) => readFileSync(join(import.meta.dir, "..", p), "utf8");
    expect(src("lib/boot/server.ts")).toContain("startWeb(port, publicFile, openArgs, selfVersion())");
    expect(src("lib/web/http.ts")).toContain("onSnapshot(() => sessionsMsg(ver))");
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

describe("改修版を入れ直したとき（版の番号は同じで、写しの名前だけが変わる）", () => {
  beforeEach(resetLoadedVersion);
  test("current を向け直しただけでは読み込み直さず、新しい写しで起こり直したとき 1 度だけ読み込み直す", () => {
    const v1 = copy("0.4.0");
    const v2 = copy("0.4.0-abcd1234");
    stage.flipCurrent(home, "0.4.0");
    const st = store();
    let n = 0;
    const reload = () => void n++;
    expect(checkVersion(selfVersion(home, v1), st, reload)).toBe(false); // 画面が動いている写しの名前を覚える
    stage.flipCurrent(home, "0.4.0-abcd1234"); // 中身だけ入れ直した写しへ向け直した
    expect(stage.currentTarget(home)).toBe(realpathSync(v2));
    expect(checkVersion(selfVersion(home, v1), st, reload)).toBe(false); // 動いているのはまだ前の写し：読み込み直さない
    expect(checkVersion(selfVersion(home, v2), st, reload)).toBe(true); // 新しい写しで起こり直した：1 度だけ読み込み直す
    expect(checkVersion(selfVersion(home, v2), st, reload)).toBe(false); // 同じ写しの間は読み込み直さない
    expect(n).toBe(1);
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
  test("改修版では、動いている写しの名前をそのまま出す（版 0.4.0-abcd1234）", () => {
    S.ver = "0.4.0-abcd1234";
    expect(texts(serverSection())).toContain("版 0.4.0-abcd1234");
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
