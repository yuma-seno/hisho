import "./preload.ts";
// 道具 archive_search の口：子プロセスで引く（時間切れ・入力の誤り・失敗の扱い）、設定の無い PC では出さない
import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { archivePort, createArchivePort, type SearchRun } from "../../lib/app/archive-search.ts";
import { SETTINGS_PATH } from "../../lib/archive/lib/paths.ts";
import { searchChild, wireArchiveSearch } from "../../lib/boot/archive-search.ts";

const run = (r: Partial<Awaited<ReturnType<SearchRun>>>): SearchRun => async () => ({ code: 0, stdout: "", stderr: "", timedOut: false, ...r });

describe("createArchivePort", () => {
  test("available は設定の有無（enabled）のとおり", () => {
    expect(createArchivePort({ enabled: () => false, run: run({}) }).available()).toBe(false);
    expect(createArchivePort({ enabled: () => true, run: run({}) }).available()).toBe(true);
  });
  test("成功は出力の文（前後の空白を除く）。時間切れの上限を子に渡す", async () => {
    let got: [string, string[], number] | null = null;
    const p = createArchivePort({ enabled: () => true, timeoutMs: 1234, run: async (s, a, ms) => ((got = [s, a, ms]), { code: 0, stdout: "結果\n", stderr: "", timedOut: false }) });
    expect(await p.search(["語"])).toBe("結果");
    expect(got).toEqual(["search", ["語"], 1234]);
  });
  test("読む（read）も同じ口：子は read の bin で動き、時間切れ・入力の誤り・失敗の扱いも同じ", async () => {
    let got: [string, string[]] | null = null;
    const p = createArchivePort({ enabled: () => true, timeoutMs: 5000, run: async (s, a) => ((got = [s, a]), { code: 0, stdout: "前後\n", stderr: "", timedOut: false }) });
    expect(await p.read(["--place", "p1", "--id", "m1"])).toBe("前後");
    expect(got).toEqual(["read", ["--place", "p1", "--id", "m1"]]);
    const e = (r: Partial<Awaited<ReturnType<SearchRun>>>) => createArchivePort({ enabled: () => true, timeoutMs: 5000, run: run(r) }).read([]).then(() => "ok", (x: Error) => x.message);
    expect(await e({ timedOut: true, code: null })).toContain("5 秒で終わらなかった");
    expect(await e({ code: 2, stdout: "発言が見つからない\n" })).toBe("発言が見つからない");
    expect(await e({ code: 1, stderr: "boom" })).toContain("boom");
  });
  test("時間切れ・入力の誤り（終了コード 2）・失敗は、それぞれ理由つきで投げる", async () => {
    const e = (r: Partial<Awaited<ReturnType<SearchRun>>>) => createArchivePort({ enabled: () => true, timeoutMs: 5000, run: run(r) }).search([]).then(() => "ok", (x: Error) => x.message);
    expect(await e({ timedOut: true, code: null })).toContain("5 秒で終わらなかった");
    expect(await e({ code: 2, stdout: "日付が読めない：x\n" })).toBe("日付が読めない：x");
    const f = await e({ code: 1, stderr: "boom" });
    expect(f).toContain("失敗した");
    expect(f).toContain("boom");
  });
  test("つなぐ前の口は使えない（available が false）", () => {
    expect(archivePort.available()).toBe(false);
  });
});

describe("本物の子（bin/search.ts）", () => {
  test("語も送り主も無い呼び方は、使い方を出して終了コード 2", async () => {
    const r = await searchChild("search", [], 30_000);
    expect(r.timedOut).toBe(false);
    expect(r.code).toBe(2);
    expect(r.stdout).toContain("使い方");
  });
  test("読む子（bin/read.ts）：場所なしの呼び方は、使い方を出して終了コード 2", async () => {
    const r = await searchChild("read", [], 30_000);
    expect(r.code).toBe(2);
    expect(r.stdout).toContain("使い方");
  });
  test("時間切れなら、子を止めて timedOut を返す", async () => {
    const r = await searchChild("search", ["語"], 1);
    expect(r.timedOut).toBe(true);
  });
  test("つないだ口は、保存庫の設定（settings.json）がある間だけ available", () => {
    wireArchiveSearch();
    expect(existsSync(SETTINGS_PATH)).toBe(true);
    expect(archivePort.available()).toBe(true);
    const keep = readFileSync(SETTINGS_PATH, "utf8");
    renameSync(SETTINGS_PATH, SETTINGS_PATH + ".off");
    try {
      expect(archivePort.available()).toBe(false);
    } finally {
      renameSync(SETTINGS_PATH + ".off", SETTINGS_PATH);
    }
    expect(readFileSync(SETTINGS_PATH, "utf8")).toBe(keep);
    expect(archivePort.available()).toBe(true);
  });
});
