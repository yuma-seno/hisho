// install/release.cjs（版の比べ方・リポジトリ・資産の URL）。関数を直接呼ぶ。fs は一時フォルダ
import "./preload.ts";
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import * as release from "../../install/release.cjs";

const REPO = resolve(import.meta.dir, "..", "..");

let base = "";
let n = 0;
beforeAll(() => void (base = mkdtempSync(join(tmpdir(), "release-test-"))));
afterAll(() => rmSync(base, { recursive: true, force: true }));
const pkg = (json: string) => {
  const d = join(base, `p-${++n}`);
  mkdirSync(d, { recursive: true });
  writeFileSync(join(d, "package.json"), json);
  return d;
};

describe("engineVersion：package.json の version を 数字.数字.数字 の形で読む", () => {
  test("読める", () => {
    expect(release.engineVersion(pkg('{"version":"0.1.17"}'))).toBe("0.1.17");
    expect(release.engineVersion(REPO)).toMatch(/^\d+\.\d+\.\d+$/);
  });
  test("形が違う・無い・数字でない・ファイルが無い・壊れた JSON は断る（版はフォルダ名になる）", () => {
    for (const j of ['{"version":"0.1"}', '{"version":"0.1.17-abcd1234"}', '{"version":"v0.1.17"}', '{"version":"0.1.x"}', '{"version":""}', '{"version":17}', "{}", "{壊れた"]) {
      expect(() => release.engineVersion(pkg(j))).toThrow();
    }
    expect(() => release.engineVersion(join(base, "無い"))).toThrow();
  });
});

describe("compareVersion：数字ごとに比べる。<hash> は無視する", () => {
  test("大きい・小さい・同じ", () => {
    expect(release.compareVersion("0.1.18", "0.1.17")).toBe(1);
    expect(release.compareVersion("0.1.17", "0.1.18")).toBe(-1);
    expect(release.compareVersion("0.1.17", "0.1.17")).toBe(0);
    expect(release.compareVersion("1.0.0", "0.9.9")).toBe(1);
  });
  test("文字の並びでなく数字で比べる（前の版を新しいと取り違えない）", () => {
    expect(release.compareVersion("0.1.10", "0.1.9")).toBe(1);
    expect(release.compareVersion("0.1.9", "0.1.10")).toBe(-1);
    expect(release.compareVersion("0.10.0", "0.9.0")).toBe(1);
    expect(release.compareVersion("10.0.0", "9.0.0")).toBe(1);
  });
  test("0.1.17 と 0.1.17-<hash> は同じ版。<hash> が違っても同じ。版が違えば <hash> に関わらず版で決まる", () => {
    expect(release.compareVersion("0.1.17-abcd1234", "0.1.17")).toBe(0);
    expect(release.compareVersion("0.1.17", "0.1.17-abcd1234")).toBe(0);
    expect(release.compareVersion("0.1.17-00000000", "0.1.17-ffffffff")).toBe(0);
    expect(release.compareVersion("0.1.18", "0.1.17-ffffffff")).toBe(1);
    expect(release.compareVersion("0.1.17-ffffffff", "0.1.18-00000000")).toBe(-1);
  });
  test("形の違うものは、どちら側でも断る", () => {
    for (const bad of ["", "0.1", "0.1.17.1", "v0.1.17", "0.1.x", "0.1.17-", "0.1.17-abcd", "0.1.17-ABCD1234", "0.1.17-abcd12345", "0.1.17-xyz12345", " 0.1.17", "0.1.17\n", "-1.0.0", "1.0.0-rc.1", null, undefined, 17]) {
      expect(() => release.compareVersion(bad as any, "0.1.17")).toThrow();
      expect(() => release.compareVersion("0.1.17", bad as any)).toThrow();
    }
  });
});

describe("isNewer：新しく、悪い版でないときだけ真", () => {
  test("新しい・同じ・古い", () => {
    expect(release.isNewer("0.1.18", "0.1.17", [])).toBe(true);
    expect(release.isNewer("0.1.10", "0.1.9", [])).toBe(true);
    expect(release.isNewer("0.1.17", "0.1.17", [])).toBe(false);
    expect(release.isNewer("0.1.16", "0.1.17", [])).toBe(false);
    expect(release.isNewer("0.1.9", "0.1.10")).toBe(false);
  });
  test("今の版が <版>-<hash> の名前でも、同じ版は新しくない・新しい版は新しい", () => {
    expect(release.isNewer("0.1.17", "0.1.17-abcd1234", [])).toBe(false);
    expect(release.isNewer("0.1.18", "0.1.17-abcd1234", [])).toBe(true);
  });
  test("悪い版は新しくても偽。ハッシュ付きの名前でも当たる。別の版には当たらない", () => {
    expect(release.isNewer("0.1.18", "0.1.17", ["0.1.18"])).toBe(false);
    expect(release.isNewer("0.1.18", "0.1.17", ["0.1.18-abcd1234"])).toBe(false);
    expect(release.isNewer("0.1.18", "0.1.17", ["0.1.19", "0.1.180", "10.1.18", "0.1.18-xyz"])).toBe(true);
  });
  test("形の違う版は断る", () => {
    expect(() => release.isNewer("0.1", "0.1.17", [])).toThrow();
    expect(() => release.isNewer("0.1.18", "", [])).toThrow();
  });
});

describe("repository・assetUrl：package.json の repository から名前と資産の URL を引く", () => {
  const url = (u: string) => pkg(JSON.stringify({ repository: { type: "git", url: u } }));
  test("書き方の違い（git+https・https・.git なし・git@・github:・文字列）から同じ名前を引く", () => {
    for (const u of ["git+https://github.com/yuma-seno/hisho.git", "https://github.com/yuma-seno/hisho", "https://github.com/yuma-seno/hisho.git", "git@github.com:yuma-seno/hisho.git", "github:yuma-seno/hisho", "yuma-seno/hisho"]) {
      expect(release.repository(url(u))).toBe("yuma-seno/hisho");
    }
    expect(release.repository(pkg('{"repository":"github:yuma-seno/hisho"}'))).toBe("yuma-seno/hisho");
  });
  test("無い・GitHub でない・形の違うものは断る", () => {
    for (const j of ["{}", '{"repository":{}}', '{"repository":42}', JSON.stringify({ repository: { url: "https://gitlab.com/a/b.git" } }), JSON.stringify({ repository: { url: "https://github.com/onlyowner" } }), JSON.stringify({ repository: { url: "https://github.com/a/b/c" } }), "{壊れた"]) {
      expect(() => release.repository(pkg(j))).toThrow();
    }
  });
  test("資産の URL：版が無ければ latest、あればその版（v<版>）。形の違う版は断る", () => {
    expect(release.assetUrl("yuma-seno/hisho", "hisho.tar.gz")).toBe("https://github.com/yuma-seno/hisho/releases/latest/download/hisho.tar.gz");
    expect(release.assetUrl("yuma-seno/hisho", "hisho.tar.gz", "0.1.18")).toBe("https://github.com/yuma-seno/hisho/releases/download/v0.1.18/hisho.tar.gz");
    expect(() => release.assetUrl("yuma-seno/hisho", "hisho.tar.gz", "0.1.18-abcd1234")).toThrow();
    expect(() => release.assetUrl("yuma-seno/hisho", "hisho.tar.gz", "latest")).toThrow();
  });
  test("このリポジトリの package.json の repository は yuma-seno/hisho を指す", () => {
    expect(release.repository(REPO)).toBe("yuma-seno/hisho");
    expect(JSON.parse(readFileSync(join(REPO, "package.json"), "utf8")).repository.url).toContain("yuma-seno/hisho");
  });
});

describe("newerReleases：GitHub の Release から、今より新しく悪い版でないものを新しい順に（fetch は差し替え。GitHub に繋がない）", () => {
  const rel = (tag: string, o: Record<string, unknown> = {}) => ({ tag_name: tag, draft: false, prerelease: false, body: `${tag} の本文`, ...o });
  const reply = (status: number, json: unknown = []) => async () => ({ status, ok: status >= 200 && status < 300, json: async () => json });
  const newer = (fetch: any, current = "0.1.17", bad: string[] = []) => release.newerReleases(current, bad, { repo: "yuma-seno/hisho", fetch });

  test("今より新しいものだけを新しい順に返す（API の並びに関わらず。0.1.10 は 0.1.9 より新しい）。同じ版・古い版は入れない。本文が無ければ空", async () => {
    const got = await newer(reply(200, [rel("v0.1.17"), rel("v0.1.9"), rel("v0.1.18"), rel("v0.1.20", { body: null }), rel("v0.1.19"), rel("v0.1.16")]), "0.1.17");
    expect(got.map((r) => r.version)).toEqual(["0.1.20", "0.1.19", "0.1.18"]);
    expect(got[0].body).toBe("");
    expect(got[2].body).toBe("v0.1.18 の本文");
    const ten = await newer(reply(200, [rel("v0.1.9"), rel("v0.1.10")]), "0.1.8");
    expect(ten.map((r) => r.version)).toEqual(["0.1.10", "0.1.9"]);
  });
  test("下書き・プレリリース・v数字.数字.数字 でないタグは除く", async () => {
    const got = await newer(reply(200, [rel("v0.1.18", { draft: true }), rel("v0.1.19", { prerelease: true }), rel("0.1.20"), rel("v0.1.21-rc1"), rel("v0.1"), rel("nightly"), rel("v0.1.22-abcd1234"), null, 42, { tag_name: 7 }, rel("v0.1.23")]));
    expect(got.map((r) => r.version)).toEqual(["0.1.23"]);
  });
  test("悪い版は入れない（ハッシュ付きの名前でも当たる）。ほかの新しい版は残る", async () => {
    const got = await newer(reply(200, [rel("v0.1.18"), rel("v0.1.19")]), "0.1.17", ["0.1.19-abcd1234"]);
    expect(got.map((r) => r.version)).toEqual(["0.1.18"]);
  });
  test("API の URL と頭（accept・user-agent）：リポジトリの Release を 100 件まで", async () => {
    let seen: any[] = [];
    await newer(async (...a: any[]) => ((seen = a), { status: 200, ok: true, json: async () => [] }));
    expect(seen[0]).toBe("https://api.github.com/repos/yuma-seno/hisho/releases?per_page=100");
    expect(seen[1].headers["user-agent"]).toBeTruthy();
    expect(seen[1].headers.accept).toContain("github");
  });
  test("404（リポジトリが無い・公開前）と空の一覧は「無い」（空の配列）", async () => {
    expect(await newer(reply(404))).toEqual([]);
    expect(await newer(reply(200, []))).toEqual([]);
  });
  test("403・429・500・繋がらない・配列でない応答・JSON でない応答は失敗（投げる）", async () => {
    for (const s of [403, 429, 500, 502, 401, 301]) await expect(newer(reply(s))).rejects.toThrow(String(s));
    await expect(newer(async () => Promise.reject(new Error("getaddrinfo ENOTFOUND")))).rejects.toThrow("繋がらない");
    await expect(newer(reply(200, { message: "x" }))).rejects.toThrow();
    await expect(newer(async () => ({ status: 200, ok: true, json: async () => Promise.reject(new Error("bad json")) }))).rejects.toThrow();
  });
});
