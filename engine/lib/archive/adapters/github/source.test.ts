// 試験の手本：部品の試験は、create…Source を直接呼び、偽物（fakes.ts）を渡す。通信もコマンドも起こさず、本物の時間も待たない。
// 流すとき：CHAT_ARCHIVE_HOME を一時フォルダに向けて、このファイルのパスを指す（例 bun test <このファイル>）。
import { describe, expect, test } from "bun:test";
import { cannedGh, fakeGithubDeps } from "./fakes.ts";
import { makeRun } from "./gh.ts";
import { createGithubSource } from "./source.ts";

const note = { id: "100", reason: "mention", updated_at: "2026-11-16T02:00:00Z", subject: { title: "直しのお願い", url: "https://api.github.com/repos/o/r/issues/7", type: "Issue" }, repository: { full_name: "o/r", html_url: "https://github.com/o/r" } };
const comment = { id: 501, user: { login: "bob" }, body: "@me-user 見てください", html_url: "https://github.com/o/r/issues/7#issuecomment-501", created_at: "2026-11-16T02:00:00Z", updated_at: "2026-11-16T02:00:00Z" };
const routes = { user: { login: "me-user" }, notifications: [note], "repos/o/r/issues/7": { id: 9007, user: { login: "alice" }, body: "", html_url: "https://github.com/o/r/issues/7", created_at: "2026-11-01T00:00:00Z", updated_at: "2026-11-16T02:00:00Z" }, "repos/o/r/issues/7/comments": [comment] };
const read = (s: ReturnType<typeof createGithubSource>) => s.readRound(new AbortController().signal);

describe("github の見本の試験", () => {
  test("新しい通知の行が入る（種類・書いた人・題名）", async () => {
    const { store, deps } = fakeGithubDeps(cannedGh(routes).run);
    await read(createGithubSource("gh", {}, deps));
    const rows = [...store.rows.values()];
    expect(rows.map((r) => [r.id, r.type, r.sender])).toEqual([["issuecomment-501", "GitHub/Issue", "bob"]]);
    expect(rows[0]!.text).toContain("［メンション］直しのお願い");
  });
  test("同じ通知をもう一度読んでも、同じ行は入らず、コメントも読み直さない", async () => {
    const gh = cannedGh(routes);
    const { store, deps } = fakeGithubDeps(gh.run);
    const src = createGithubSource("gh", {}, deps);
    await read(src);
    const calls = gh.calls.length;
    await read(src);
    expect(store.rows.size).toBe(1);
    expect(store.putCalls).toBe(1);
    expect(gh.calls.slice(calls).some((p) => p.includes("/comments"))).toBe(false);
  });
  test("守りの外の道・書き込みは、gh を起動する前に断る", async () => {
    const started: string[][] = [];
    const run = makeRun(((cmd: string[]) => { started.push(cmd); throw new Error("起動してはいけない"); }) as never);
    for (const args of [["api", "-X", "GET", "-i", "repos/o/r/git/refs"], ["api", "-X", "POST", "-i", "repos/o/r/issues/7/comments"], ["api", "-X", "GET", "-i", "graphql"]])
      await expect(run(args)).rejects.toThrow("gh は読むだけ");
    expect(started).toEqual([]);
  });
});
