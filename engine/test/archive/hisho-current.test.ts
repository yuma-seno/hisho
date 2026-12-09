import "./preload.ts";
// 版の写し（<hisho の家>\versions\<版>）から動いているときの、保存庫の固定のパス：.core の固定のジャンクション・タスクの bun とスクリプトのパス。
// 道具は関数を直接呼ぶ（タスクは登録しない・本物の家には触らない。一時フォルダの中だけ）
import { afterEach, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, readlinkSync, realpathSync, rmSync, rmdirSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { currentLinks, markCollectorInUse, PLUGIN_ROOT_DIR } from "../../lib/archive/lib/hisho-home.ts";
import { coreDrifted, ensureCoreLink, realRoot } from "../../lib/archive/lib/core-link.ts";
import { win32 } from "../../lib/archive/lib/os/win32.ts";

const made: string[] = [];
const links: string[] = [];
afterEach(() => {
  for (const l of links.splice(0)) try { rmdirSync(l); } catch {}
  for (const d of made.splice(0)) rmSync(d, { recursive: true, force: true });
});
// <家>\versions\<版>\tools\chat-archive（目印の version.txt 入り）を作る。戻り値は家
function fakeHome(...versions: string[]) {
  const home = mkdtempSync(join(tmpdir(), "hc-home-"));
  made.push(home);
  for (const v of versions) {
    const root = join(home, "versions", v, "engine", "lib", "archive");
    mkdirSync(root, { recursive: true });
    writeFileSync(join(root, "version.txt"), v);
  }
  return home;
}
const point = (home: string, v: string) => {
  rmSync(join(home, "current"), { recursive: true, force: true }); // ジャンクションだけが消える
  symlinkSync(join(home, "versions", v), join(home, "current"), "junction");
};
const rootOf = (home: string, v: string) => join(home, "versions", v, "engine", "lib", "archive");

describe("currentLinks：版の写しのときだけ、版で変わらないパスを返す", () => {
  test("写しの中（<家>\\versions\\<版>\\engine\\lib\\archive）なら、current 越しの .core の先と bun。platform で bun の名前が変わる", () => {
    const home = fakeHome("1.0.0");
    expect(currentLinks(home, rootOf(home, "1.0.0"), "win32")).toEqual({ coreTarget: join(home, "current", "engine", "lib", "archive"), bun: join(home, "current", "bin", "bun.exe") });
    expect(currentLinks(home, rootOf(home, "1.0.0"), "linux")?.bun).toBe(join(home, "current", "bin", "bun"));
  });
  test("リポジトリから動かしているとき（写しの外・家が無い）は null", () => {
    const home = fakeHome("1.0.0");
    expect(currentLinks(home, join(tmpdir(), "somewhere", "engine", "lib", "archive"))).toBeNull();
    expect(currentLinks(join(home, "no-such-home"), rootOf(home, "1.0.0"))).toBeNull();
    expect(currentLinks()).toBeNull(); // このリポジトリの試験（既定の引数）
  });
});

describe("固定の .core（ensureCoreLink の fixed）：current 越しの固定の先を、先の文字列で比べる", () => {
  test("先（current）がまだ無くても張れる。同じ先なら same。current が別の版に向き直っても same のまま（張り直さない）で、中身は新しい版が見える", () => {
    const home = fakeHome("1.0.0", "2.0.0");
    const link = join(home, ".core");
    const target = join(home, "current", "engine", "lib", "archive");
    expect(ensureCoreLink({ home, link, target, fixed: true })).toBe("linked"); // current はまだ無い
    links.push(link);
    point(home, "1.0.0");
    expect(readFileSync(join(link, "version.txt"), "utf8")).toBe("1.0.0");
    expect(ensureCoreLink({ home, link, target, fixed: true })).toBe("same");
    point(home, "2.0.0"); // 更新：current が向き直る
    expect(ensureCoreLink({ home, link, target, fixed: true }), "更新のたびに張り直している（実の先で比べている）").toBe("same");
    expect(readFileSync(join(link, "version.txt"), "utf8")).toBe("2.0.0");
    // 2 段のジャンクション（.core → current → versions\<版>）を越えても、親は版のずれに気づける
    expect(coreDrifted({ link, root: rootOf(home, "2.0.0") })).toBe(false);
    expect(coreDrifted({ link, root: rootOf(home, "1.0.0") })).toBe(true);
    rmSync(join(home, "current"), { recursive: true, force: true }); // リンクだけが消える（OS に寄らない外し方。point と同じ）
  });
  test("版の写しからの既定（links を渡す）：固定の先を張り、current が向き直っても張り直さない（固定を既定にしている）", () => {
    const home = fakeHome("1.0.0", "2.0.0");
    const link = join(home, ".core");
    const cl = { coreTarget: join(home, "current", "engine", "lib", "archive"), bun: join(home, "current", "bin", "bun.exe") };
    point(home, "1.0.0");
    expect(ensureCoreLink({ home, link, links: cl })).toBe("linked");
    links.push(link);
    point(home, "2.0.0");
    expect(ensureCoreLink({ home, link, links: cl })).toBe("same");
    expect(readlinkSync(link).replace("\\\\?\\", "").toLowerCase()).toBe(cl.coreTarget.toLowerCase());
  });
  test("今までの実の版へのジャンクション（古い置き場所・リポジトリ）からは、固定の先へ張り直す。固定でない比べ方（既定）は実の先で比べる", () => {
    const home = fakeHome("1.0.0");
    const link = join(home, ".core");
    const target = join(home, "current", "engine", "lib", "archive");
    point(home, "1.0.0");
    expect(ensureCoreLink({ home, link, target: rootOf(home, "1.0.0") })).toBe("linked"); // 実の版を指す（今まで）
    links.push(link);
    expect(ensureCoreLink({ home, link, target: rootOf(home, "1.0.0") })).toBe("same"); // 固定でなければ、実の先で比べる
    expect(ensureCoreLink({ home, link, target, fixed: true })).toBe("relinked"); // 固定なら、先の文字列が違うので張り直す
    expect(ensureCoreLink({ home, link, target, fixed: true })).toBe("same");
  });
  test("リポジトリから動かしているときの既定は今までどおり：先は自分の根の実の場所（固定のパスにしない）", () => {
    const home = mkdtempSync(join(tmpdir(), "hc-repo-"));
    made.push(home);
    const link = join(home, ".core");
    expect(ensureCoreLink({ home, link })).toBe("linked");
    links.push(link);
    expect(realpathSync(link)).toBe(realRoot());
    expect(ensureCoreLink({ home, link })).toBe("same");
  });
});

describe("markCollectorInUse：収集役が動いている間、版のフォルダに使用中の印を置く（エンジンの片づけが消さないように。M2・M4）", () => {
  test("写しの中（<家>/versions/<版>/engine/lib/archive）なら、<版>/.inuse/<自分の pid> を置く", () => {
    const home = fakeHome("1.0.0");
    const release = markCollectorInUse(home, rootOf(home, "1.0.0"));
    expect(typeof release).toBe("function");
    const dir = join(home, "versions", "1.0.0", ".inuse");
    expect(readdirSync(dir)).toEqual([String(process.pid)]);
    release!();
    expect(readdirSync(dir)).toEqual([]);
  });
  test("リポジトリから動かしているとき（写しの外）は何も置かない", () => {
    const home = fakeHome("1.0.0");
    expect(markCollectorInUse(home, join(tmpdir(), "somewhere", "engine", "lib", "archive"))).toBeNull();
    expect(existsSync(join(home, "versions", "1.0.0", ".inuse"))).toBe(false);
  });
  test("親（supervise.ts）と収集役（collector.ts）の両方が、起動のときに呼ぶ", () => {
    for (const f of ["daemon/supervise.ts", "daemon/collector.ts"]) expect(readFileSync(join(PLUGIN_ROOT_DIR, f), "utf8")).toContain("markCollectorInUse()");
  });
});

describe("Windows の保存庫の置き場所：LOCALAPPDATA が空なら投げる（L4。空のまま今のフォルダの下の相対パスに書かない）", () => {
  test("空・未設定なら投げる。あればそれを返す", () => {
    const saved = process.env.LOCALAPPDATA;
    try {
      process.env.LOCALAPPDATA = "";
      expect(() => win32.dataRoot()).toThrow(/LOCALAPPDATA/);
      delete process.env.LOCALAPPDATA;
      expect(() => win32.dataRoot()).toThrow(/LOCALAPPDATA/);
      process.env.LOCALAPPDATA = "C:\\x\\Local";
      expect(win32.dataRoot()).toBe("C:\\x\\Local");
    } finally {
      if (saved === undefined) delete process.env.LOCALAPPDATA;
      else process.env.LOCALAPPDATA = saved;
    }
  });
});
