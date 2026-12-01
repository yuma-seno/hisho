// 揃い：リポジトリの名前と Release の資産の名前が、置き場所ごとに食い違っていないか読み比べる。
// 読むもの：package.json の repository・入れ役 2 本の既定の URL・Release を出す手順（dev/release/release.ts）の資産と bun install の引数・setup.ts の bun install の引数・release.cjs の URL・README の 1 行の入れ役
import "./preload.ts";
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import * as release from "../../install/release.cjs";

const ROOT = resolve(import.meta.dir, "..", "..");
const read = (p: string) => readFileSync(join(ROOT, p), "utf8");
const repo = release.repository(ROOT);
const latest = (asset: string) => `https://github.com/${repo}/releases/latest/download/${asset}`;

describe("リポジトリ・資産の名前の揃い", () => {
  test("release.cjs の URL：最新と版つき", () => {
    expect(release.assetUrl(repo, "hisho.tar.gz")).toBe(latest("hisho.tar.gz"));
    expect(release.assetUrl(repo, "hisho.tar.gz", "1.2.3")).toBe(`https://github.com/${repo}/releases/download/v1.2.3/hisho.tar.gz`);
  });

  test("Release を出す手順が載せる資産が、tar.gz と入れ役 2 本で、名前が release.cjs の資産と同じ", () => {
    const ts = read("dev/release/release.ts");
    const create = ts.split(/\r?\n/).find((l) => l.includes('"release", "create"')) ?? "";
    expect(create).toContain("tarball");
    expect(create).toContain('"install/install.ps1"');
    expect(create).toContain('"install/install.sh"');
    // tar.gz は hisho.tar.gz の名前で作る（release.cjs と入れ役が読む名前）
    expect(ts).toContain('join(work, "hisho.tar.gz")');
  });

  test("Release を出す手順の bun install が、setup.ts と同じ引数（利用者の PC で落ちる依存を、Release の前に止めるため）", () => {
    const flags = ["--production", "--frozen-lockfile", "--omit=optional", "--ignore-scripts"];
    const ts = read("dev/release/release.ts").match(/\["install", ([^\]]*)\]/)?.[1] ?? "";
    const setup = read("install/setup.ts").match(/\["install", ([^\]]*)\]/)?.[1] ?? "";
    for (const f of flags) {
      expect(ts).toContain(`"${f}"`);
      expect(setup).toContain(`"${f}"`);
    }
  });

  test.each(["install/install.ps1", "install/install.sh"])("%s の既定の URL が package.json の repository の最新", (f) => {
    expect(read(f)).toContain(latest("hisho.tar.gz"));
  });

  test("README の 1 行の入れ役が、package.json の repository の最新", () => {
    const md = read("README.md");
    expect(md).toContain(`irm ${latest("install.ps1")} | iex`);
    expect(md).toContain(`curl -fsSL ${latest("install.sh")} | sh`);
  });

  test("README に、別のリポジトリの Release の URL が残っていない", () => {
    const urls = [...read("README.md").matchAll(/https:\/\/github\.com\/([\w.-]+\/[\w.-]+)\/releases\//g)].map((m) => m[1]);
    expect(urls.length).toBeGreaterThan(0);
    for (const u of urls) expect(u).toBe(repo);
  });
});
