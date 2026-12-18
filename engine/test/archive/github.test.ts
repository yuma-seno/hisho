import "./preload.ts";
// GitHub の取り込み口（adapters/github/）。偽の gh・偽の時計・偽の保管庫を直接差し込む（本物の gh は呼ばない）
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "bun:test";
import { assertReadOnly, ghGet, isAllowedPath, makeRun, nextPage, NOT_FOUND_CODE, type SpawnLike } from "../../lib/archive/adapters/github/gh.ts";
import github from "../../lib/archive/adapters/github/index.ts";
import { baseOf, buildItem, commentLabel, createGithubSource, DEFAULT_REASONS, GIVE_UP, htmlFromApi, INITIAL_MS, LIST_PAGES, MARGIN_MS, MAX_PAGES, SEARCH_EVERY_MS, SELF_WM_KEY, mentionKind, MIN_ROWS_FOR_SHAPE, NEWS_FROM_KEY, parseGithubConfig, WM_KEY, type GithubDeps } from "../../lib/archive/adapters/github/source.ts";
import { Db } from "../../lib/archive/lib/db.ts";
import { maxRowid, newsAfter } from "../../lib/archive/lib/news.ts";
import { ReadError, type NewsItem } from "../../lib/archive/lib/source.ts";
import { ADAPTERS } from "./fake.ts";
import { MemAlerts, newStatus } from "./fake-source.ts";
import { FakeGh, GhStore, MIN, resp, T0 } from "./fake-github.ts";

const H = 60 * MIN;
function setup(cfg: unknown = {}, realStore?: Db) {
  const gh = new FakeGh();
  const store = new GhStore();
  const clock = { t: T0 + 10 * H, now: () => clock.t };
  const logs: string[] = [];
  const alerts = new MemAlerts();
  const status = newStatus();
  const progress = { n: 0 };
  const deps: GithubDeps = { store: realStore ?? store, alerts, status, clock, run: gh.run, progress: () => { progress.n++; }, log: (s) => logs.push(s) };
  const src = createGithubSource("gh", cfg, deps);
  const round = () => src.readRound(new AbortController().signal);
  return { gh, store, clock, logs, alerts, status, deps, src, round, progress };
}
type S = ReturnType<typeof setup>;
const err = async (p: Promise<unknown>) => { try { await p; } catch (e) { return e as ReadError; } throw new Error("投げなかった"); };
const news1 = (text: string): NewsItem => ({ source: "gh", place: "o/r", id: "i", arrival: 0, sender: null, text, fromMe: false, mentionsMe: false, placeName: "", url: "", ref: "" });
const sinceOf = (path: string) => Date.parse(new URL(path, "https://api.github.com/").searchParams.get("since")!);
const texts = (s: S) => [...s.store.rows.values()].map((r) => r.text);
const ids = (s: S) => [...s.store.rows.keys()].map((k) => k.split("|")[2]!);
const listOnly = (r: ReturnType<typeof resp>) => (p: string) => (p.startsWith("notifications") ? r : null);

describe("1 件の形", () => {
  const n = { id: "123", reason: "mention", updated_at: "2026-11-17T01:00:00Z", subject: { title: "  直し\nお願い ", url: "https://api.github.com/repos/o/r/pulls/7", type: "PullRequest" }, repository: { full_name: "o/r", html_url: "https://github.com/o/r" } };
  test("題名・書いた人・本文の頭（500 字）・リンクを持つ。時刻はコメントの時刻", () => {
    const b = baseOf(n)!;
    const it = buildItem(b, { id: "issuecomment-9", kind: "issuecomment", label: "メンション", login: "bob", body: "あ".repeat(900), htmlUrl: "https://github.com/o/r/pull/7#issuecomment-9", atMs: 1234 });
    expect([it.id, it.type, it.sender, it.arrivalMs]).toEqual(["issuecomment-9", "GitHub/PullRequest", "bob", 1234]);
    expect(it.text).toBe(`［メンション］直し お願い\n書いた人: bob\n${"あ".repeat(500)}`);
    expect((it.raw as any).htmlUrl).toBe("https://github.com/o/r/pull/7#issuecomment-9");
  });
  test("リンクが無ければ subject の URL から画面の URL を作る（pulls は pull、commits は commit）。作れなければリポジトリ", () => {
    const e = { id: "x", kind: "thread", label: "更新", login: null, body: "", htmlUrl: null, atMs: 1 };
    expect((buildItem(baseOf(n)!, e).raw as any).htmlUrl).toBe("https://github.com/o/r/pull/7");
    expect(htmlFromApi("https://api.github.com/repos/o/r/issues/3")).toBe("https://github.com/o/r/issues/3");
    expect(htmlFromApi("https://api.github.com/repos/o/r/commits/abc123")).toBe("https://github.com/o/r/commit/abc123");
    expect(htmlFromApi(null)).toBeNull();
    expect(htmlFromApi("https://evil.example.com/repos/o/r/issues/3")).toBeNull();
    expect((buildItem(baseOf({ ...n, subject: { ...n.subject, url: null } })!, e).raw as any).htmlUrl).toBe("https://github.com/o/r");
  });
  test("必須（ID・reason・updated_at・題名・種類・リポジトリ名）が欠ければ null", () => {
    expect(baseOf(n)).not.toBeNull();
    for (const bad of [{ ...n, id: undefined }, { ...n, reason: undefined }, { ...n, updated_at: "x" }, { ...n, subject: undefined }, { ...n, subject: { ...n.subject, title: 1 } }, { ...n, repository: {} }, null])
      expect(baseOf(bad)).toBeNull();
  });
  test("メンション：本文に @本人（大文字小文字は問わない）があるときだけ。チームは @組織/チーム", () => {
    expect(mentionKind("@me-user お願いします", "me-user")).toBe("me");
    expect(mentionKind("cc @Me-User.", "me-user")).toBe("me");
    expect(mentionKind("確認\n@me-user", "me-user")).toBe("me");
    expect(mentionKind("@me-user2 へ", "me-user")).toBeNull();
    expect(mentionKind("mail@me-user.example", "me-user")).toBeNull();
    expect(mentionKind("@org/team 見て", "me-user")).toBe("team");
    expect(mentionKind("ふつうの文", "me-user")).toBeNull();
    expect(commentLabel("mention", "@me-user hi", "me-user")).toBe("メンション");
    expect(commentLabel("mention", "ふつう", "me-user")).toBe("スレッドのコメント"); // reason が mention でも、本文にメンションがなければ「メンション」にしない
    expect(commentLabel("author", "ふつう", "me-user")).toBe("自分の Issue/PR へのコメント");
    expect(commentLabel("team_mention", "@org/team 見て", "me-user")).toBe("チームへのメンション");
    expect(commentLabel("mention", "@org/team 見て", "me-user")).toBe("スレッドのコメント");
  });
});

describe("書き込みの道を断つ", () => {
  test("gh に渡せるのは api -X GET -i と許した道だけ。ほかは起動の前に投げる", () => {
    const ok = (p: string) => assertReadOnly(["api", "-X", "GET", "-i", p]);
    for (const p of [
      "notifications?all=true&since=2026-11-17T01%3A00%3A00Z&per_page=50", "notifications?page=2", "user", "repos/o/r/issues/2",
      "repos/o/r/issues/2/comments?since=2026-11-17T01:00:00Z&per_page=100", "repos/o/r/pulls/2/comments?since=2026-11-17T01:00:00Z&per_page=100&page=2", "repos/o/r/pulls/2/reviews?per_page=100", "repos/o/r/pulls/2",
    ]) expect(() => ok(p)).not.toThrow();
    for (const bad of [
      ["api", "-X", "POST", "-i", "user"], ["api", "-X", "PATCH", "-i", "notifications"], ["api", "-X", "PUT", "-i", "notifications"], ["api", "-X", "DELETE", "-i", "repos/o/r/issues/1/comments"],
      ["api", "--method", "GET", "-i", "user"], ["api", "-i", "user"], ["api", "-X", "GET", "user"], ["api", "-X", "GET", "-i", "user", "-f", "a=b"], ["api", "-X", "GET", "-i", "-F", "a=b", "user"],
      ["pr", "comment", "1"], ["auth", "token"], ["api", "-X", "get", "-i", "user"],
    ]) expect(() => assertReadOnly(bad)).toThrow(/読むだけ/);
    for (const p of [
      "/user", "/notifications?all=true", "/repos/o/r/issues/2/comments", // 先頭の「/」は付けない
      "notifications/threads/1", "notifications/threads/1/subscription", "repos/o/r/issues/1/labels", "repos/o/r/pulls/1/merge", "repos/o/r/pulls/2?x=1", "repos/o/r/pulls/2/requested_reviewers", "repos/o/r/issues/comments/1", "repos/o/r/issues/1/comments/3",
      "repos/o/r/issues/comments/1/reactions", "repos/o/r/git/refs", "user/starred/o/r", "graphql", "https://api.github.com/user", "repos/../x/issues/1", "repos/o/r/issues/1/../2", "user?x=1", "repos/o/r/issues/1?x=1",
      "notifications?a=b c", "notifications?a={owner}", "repos/o/r/issues/1\n/x", "notifications/", "", 5,
    ]) { expect(isAllowedPath(p)).toBe(false); expect(() => ok(p as string)).toThrow(/読むだけ/); }
  });
  test("ghGet は許さない道では gh を呼ばない", async () => {
    const gh = new FakeGh();
    for (const p of ["notifications/threads/1", "repos/o/r/issues/1/labels", "/user"]) await expect(ghGet(gh.run, p, () => T0)).rejects.toThrow(/読むだけ/);
    expect(gh.calls).toHaveLength(0);
  });
  test("本物の起動（makeRun）も同じ縛りを持ち、通るときは UTF-8 で読む。起動できなければ 127", async () => {
    const spawned: string[][] = [];
    const stream = (s: string) => new Response(s).body!;
    const optsSeen: Record<string, unknown>[] = [];
    const spawn: SpawnLike = (cmd, o) => { spawned.push(cmd); optsSeen.push(o); return { stdout: stream("HTTP/2.0 200 OK\r\n\r\n[\"日本語\"]"), stderr: stream(""), exited: Promise.resolve(0) }; };
    const run = makeRun(spawn);
    await expect(run(["api", "-X", "POST", "-i", "user"])).rejects.toThrow(/読むだけ/);
    await expect(run(["api", "-X", "GET", "-i", "/user"])).rejects.toThrow(/読むだけ/);
    expect(spawned).toHaveLength(0);
    const r = await run(["api", "-X", "GET", "-i", "user"]);
    expect(spawned).toEqual([["gh", "api", "-X", "GET", "-i", "user"]]);
    expect(r.stdout).toContain("日本語");
    expect(optsSeen[0]!.windowsHide).toBe(true); // 黒い窓を出さない
    const gone = makeRun(() => { throw new Error("ENOENT"); });
    expect((await gone(["api", "-X", "GET", "-i", "user"])).code).toBe(NOT_FOUND_CODE);
  });
});

describe("読む", () => {
  test("拾う理由のスレッドだけを見て、コメント 1 件を 1 行にする。レビュー依頼はスレッドの 1 行。GET だけを送る（participating は使わない）", async () => {
    const s = setup();
    const n1 = s.gh.add(T0 + 9 * H, { reason: "mention" });
    const c1 = s.gh.comment(n1, T0 + 9 * H, { login: "bob", body: "@me-user ちょっと" });
    const n2 = s.gh.add(T0 + 8 * H, { reason: "subscribed" });
    s.gh.comment(n2, T0 + 8 * H);
    const n3 = s.gh.add(T0 + 7 * H, { reason: "author", repo: "org/other" });
    const c3 = s.gh.comment(n3, T0 + 7 * H, { login: "carol", body: "普通のコメント" });
    const n4 = s.gh.add(T0 + 6 * H, { reason: "review_requested", type: "PullRequest", author: "dave", body: "見てください" });
    const n5 = s.gh.add(T0 + 5 * H, { reason: "team_mention" });
    const c5 = s.gh.comment(n5, T0 + 5 * H, { login: "erin", body: "@org/team 確認" });
    s.gh.add(T0 + 4 * H, { reason: "assign" }); // 既定では見ない
    s.gh.add(T0 + 3 * H, { reason: "comment" }); // 既定では見ない
    await s.round();
    expect(s.store.rows.size).toBe(4);
    expect(s.store.in("org/repo")).toHaveLength(3);
    expect(s.store.in("org/other")).toHaveLength(1);
    expect(ids(s).sort()).toEqual([`issuecomment-${c1.id}`, `issuecomment-${c3.id}`, `issuecomment-${c5.id}`, `${n4.id}@${n4.updated_at}`].sort());
    expect(texts(s)).toContain("［メンション］題名1\n書いた人: bob\n@me-user ちょっと");
    expect(texts(s)).toContain("［自分の Issue/PR へのコメント］題名3\n書いた人: carol\n普通のコメント");
    expect(texts(s)).toContain("［チームへのメンション］題名5\n書いた人: erin\n@org/team 確認");
    expect(texts(s)).toContain("［レビュー依頼］題名4\n書いた人: dave\n見てください");
    expect(s.store.getMeta("gh", "github_login")).toBe("me-user");
    expect(s.gh.calls.every((a) => a.slice(0, 4).join(" ") === "api -X GET -i")).toBe(true);
    expect(s.gh.calls[0]![4]).toBe("user");
    expect(s.gh.listCalls[0]![4]).toContain("all=true");
    expect(s.gh.listCalls[0]![4]).toContain("per_page=50");
    expect(s.gh.listCalls[0]![4]).not.toContain("participating");
    expect(s.gh.commentCalls).toHaveLength(6); // 辿るスレッド（mention・author・team_mention は 1 本ずつ、PR のレビュー依頼は 3 本）の分だけ。subscribed などは辿らない
  });
  test("設定の reasons で見る理由を替えられる（assign は担当に指名）", async () => {
    const s = setup({ reasons: ["assign"] });
    s.gh.add(T0 + 9 * H, { reason: "mention" });
    s.gh.add(T0 + 8 * H, { reason: "assign" });
    await s.round();
    expect(s.store.rows.size).toBe(1);
    expect(texts(s)[0]).toContain("［担当に指名］");
  });
  test("Issue は会話のコメントだけ、PR は行コメントとレビューも読む。新しいものがなければ何も入れない。昔のレビューは入れない", async () => {
    const s = setup();
    const issue = s.gh.add(T0 + 9 * H, { reason: "mention" });
    const ic = s.gh.comment(issue, T0 + 9 * H, { body: "Issue のコメント" });
    const pr = s.gh.add(T0 + 8 * H, { reason: "author", type: "PullRequest" });
    const a = s.gh.comment(pr, T0 + 8 * H, { kind: "issue" });
    const b = s.gh.comment(pr, T0 + 8 * H, { kind: "pull" });
    const c = s.gh.comment(pr, T0 + 8 * H, { kind: "review", state: "APPROVED", body: "" });
    s.gh.comment(pr, T0 - 8 * 24 * H, { kind: "review", body: "昔のレビュー" }); // reviews は since を渡せない。こちらで除く
    s.gh.add(T0 + 7 * H, { reason: "mention" }); // コメントなし
    await s.round();
    expect(ids(s).sort()).toEqual([`issuecomment-${ic.id}`,`issuecomment-${a.id}`, `pullcomment-${b.id}`, `review-${c.id}`].sort());
    expect(texts(s).find((t) => t.includes("（レビュー：APPROVED）"))).toBe("［自分の Issue/PR へのコメント］題名2\n書いた人: bob\n（レビュー：APPROVED）");
    const paths = s.gh.commentCalls.map((x) => x[4]!.split("?")[0]);
    expect(paths.filter((p) => p!.includes("/issues/1/"))).toEqual(["repos/org/repo/issues/1/comments"]);
    expect(paths.filter((p) => p!.includes("/2/")).sort()).toEqual(["repos/org/repo/issues/2/comments", "repos/org/repo/pulls/2/comments", "repos/org/repo/pulls/2/reviews"]);
    expect(texts(s).some((t) => t.includes("昔のレビュー"))).toBe(false);
    expect(s.store.rows.size).toBe(4);
  });
  test("次の回：前に見た updated_at の 10 分前以降のコメントを読む。同じコメントは 1 件のまま。動いていないスレッドは取り直さない", async () => {
    const s = setup();
    const n = s.gh.add(T0 + 5 * H, { reason: "mention" });
    s.gh.comment(n, T0 + 5 * H);
    const quiet = s.gh.add(T0 + 9 * H + 55 * MIN, { reason: "mention" }); // 次の回の余白の中（一覧にまた出る）
    s.gh.comment(quiet, T0 + 9 * H + 55 * MIN);
    await s.round();
    expect(s.store.rows.size).toBe(2);
    s.gh.calls.length = 0;
    s.clock.t += H;
    s.gh.comment(n, s.clock.t - 5 * MIN, { body: "続き" });
    const userCalls = () => s.gh.calls.filter((x) => x[4] === "user").length;
    s.gh.setUpdated(n, s.clock.t - 5 * MIN);
    await s.round();
    expect(sinceOf(s.gh.listCalls[0]![4]!)).toBe(T0 + 10 * H - MARGIN_MS);
    const mine = s.gh.commentCalls.filter((x) => x[4]!.includes("/issues/1/"));
    expect(mine).toHaveLength(1);
    expect(sinceOf(mine[0]![4]!)).toBe(T0 + 5 * H - MARGIN_MS);
    expect(s.gh.commentCalls.some((x) => x[4]!.includes(`/issues/${s.gh.numOf(quiet)}/`))).toBe(false);
    expect(s.store.rows.size).toBe(3);
    expect(userCalls()).toBe(0); // 本人の login は控えてあるので、取り直さない
  });
  test("レビュー依頼は、スレッドの 1 行を最初の 1 回だけ入れ、そのあとも新しいコメント・レビューを追う。assign は最初の 1 行だけ（別のスレッドは入れる）", async () => {
    const s = setup({ reasons: ["review_requested", "assign"] });
    const n = s.gh.add(T0 + 9 * H, { reason: "review_requested", type: "PullRequest", author: "dave", body: "見てください" });
    const a = s.gh.add(T0 + 9 * H, { reason: "assign" });
    await s.round();
    expect(s.store.rows.size).toBe(2);
    s.clock.t += H;
    s.gh.setUpdated(n, s.clock.t - 2 * MIN); // 新しいコメントとレビューが付いた
    s.gh.setUpdated(a, s.clock.t - 2 * MIN);
    const c = s.gh.comment(n, s.clock.t - 3 * MIN, { login: "bob", body: "ここ直して" });
    const r = s.gh.comment(n, s.clock.t - 2 * MIN, { kind: "review", login: "bob", body: "全体に", state: "CHANGES_REQUESTED" });
    s.gh.comment(a, s.clock.t - 2 * MIN, { login: "bob", body: "assign 側のコメント" });
    s.gh.calls.length = 0;
    await s.round();
    expect(ids(s)).toContain(`issuecomment-${c.id}`);
    expect(ids(s)).toContain(`review-${r.id}`);
    expect(s.store.rows.size).toBe(4); // スレッドの 1 行は入れ直さない。assign のコメントは追わない
    expect(texts(s)).toContain("［スレッドのコメント］題名1\n書いた人: bob\nここ直して");
    expect(s.gh.calls.some((x) => x[4]!.includes(`/issues/${s.gh.numOf(a)}`))).toBe(false);
    s.gh.add(s.clock.t - MIN, { reason: "review_requested", type: "PullRequest" });
    s.gh.add(s.clock.t - MIN, { reason: "assign" });
    await s.round();
    expect(s.store.rows.size).toBe(6);
  });
  test("レビュー依頼のスレッドが辿れない（URL なし）ときは、スレッドの 1 行だけ（題名だけの行を重ねない）", async () => {
    const s = setup();
    s.gh.add(T0 + 9 * H, { reason: "review_requested", type: "Commit", subjectApi: null });
    await s.round();
    expect(texts(s)).toEqual(["［レビュー依頼］題名1"]);
  });
  test("位置（since）：初回は 7 日前から。読み終えた回は、その回の始まりの時刻（空の回も）。戻らない", async () => {
    const s = setup();
    await s.round(); // 通知なし
    expect(sinceOf(s.gh.listCalls[0]![4]!)).toBe(T0 + 10 * H - INITIAL_MS);
    expect(Number(s.store.getMeta("gh", WM_KEY))).toBe(T0 + 10 * H);
    s.clock.t += H;
    await s.round();
    expect(sinceOf(s.gh.listCalls[1]![4]!)).toBe(T0 + 10 * H - MARGIN_MS);
    expect(Number(s.store.getMeta("gh", WM_KEY))).toBe(T0 + 11 * H);
    s.clock.t -= 3 * H; // 時計が戻っても位置は戻らない
    await s.round();
    expect(Number(s.store.getMeta("gh", WM_KEY))).toBe(T0 + 11 * H);
  });
  test("一覧は updated_at の順でない：最後のページまで読む（古いものが先に来ても止めない）", async () => {
    const s = setup();
    s.gh.pageSize = 1;
    for (const at of [T0 + 9 * H, T0 + 2 * H, T0 + 8 * H]) s.gh.comment(s.gh.add(at), at);
    await s.round();
    expect(s.gh.listCalls).toHaveLength(3);
    expect(s.store.rows.size).toBe(3);
  });
  test("5 ページで止める。止めた回も位置は読んだ一番新しい更新まで進め、記録を残す。5 ページ目に next がなければ止めない", async () => {
    const s = setup();
    await s.round(); // 初回（位置が立つ）
    const wm = s.store.getMeta("gh", WM_KEY);
    s.gh.pageSize = 1;
    s.clock.t += H;
    for (let i = 0; i < 7; i++) s.gh.comment(s.gh.add(s.clock.t - MIN), s.clock.t - MIN);
    s.gh.calls.length = 0;
    await s.round();
    expect(s.gh.listCalls).toHaveLength(MAX_PAGES);
    expect(s.store.rows.size).toBe(MAX_PAGES);
    expect(s.alerts.onces.map((o) => o.kind)).toEqual(["github_overflow"]);
    expect(Number(s.store.getMeta("gh", WM_KEY))).toBe(s.clock.t - MIN); // 止めた回も、読んだ一番新しい更新まで進める（進めないと同じ所で止まり続ける）
    expect(Number(s.store.getMeta("gh", WM_KEY))).toBeGreaterThan(Number(wm));
    const f = setup(); // 初回で溢れたとき
    f.gh.pageSize = 1;
    for (let i = 0; i < 7; i++) f.gh.add(T0 + (i + 1) * H);
    await f.round();
    expect(f.store.getMeta("gh", WM_KEY)).toBe(String(T0 + MAX_PAGES * H)); // 読んだ 5 件のうち一番新しい更新
    expect(f.alerts.onces).toHaveLength(1);
    const s2 = setup();
    s2.gh.pageSize = 2;
    for (let i = 0; i < 5; i++) s2.gh.add(T0 + (i + 1) * H);
    await s2.round();
    expect(s2.gh.listCalls).toHaveLength(3);
    expect(s2.alerts.onces).toHaveLength(0);
    const s3 = setup();
    s3.gh.pageSize = 1;
    for (let i = 0; i < MAX_PAGES; i++) s3.gh.add(T0 + (i + 1) * H);
    await s3.round();
    expect(s3.gh.listCalls).toHaveLength(MAX_PAGES);
    expect(s3.alerts.onces).toHaveLength(0); // ちょうど 5 ページで終わるなら溢れていない
  });
  test("読めないコメントの項目（ID・時刻なし）は飛ばし、ほかは入れる", async () => {
    const s = setup();
    const n = s.gh.add(T0 + 9 * H);
    s.gh.override = (p) => (p.includes("/issues/1/comments") ? resp(200, [{ body: "ID なし", created_at: "2026-11-17T12:00:00Z" }, { id: 7, body: "時刻なし" }, { id: 8, user: { login: "bob" }, body: "良い", created_at: "2026-11-17T12:00:00Z", html_url: "https://github.com/org/repo/issues/1#issuecomment-8" }]) : null);
    await s.round();
    expect(ids(s)).toEqual(["issuecomment-8"]);
    expect(n.id).toBeTruthy();
  });
  test("打ち切りの合図が立てば次のページを読みに行かない", async () => {
    const s = setup();
    s.gh.pageSize = 1;
    for (let i = 0; i < 4; i++) s.gh.add(T0 + (i + 1) * H);
    const ac = new AbortController();
    const run = s.deps.run;
    s.deps.run = async (a, sig) => { const r = await run(a, sig); if (a[4]!.startsWith("notifications")) ac.abort(new Error("hang")); return r; };
    await expect(s.src.readRound(ac.signal)).rejects.toThrow("hang");
    expect(s.gh.listCalls).toHaveLength(1);
  });
});

describe("スレッドごとの読みが失敗したとき", () => {
  test("辿れない・権限がない・読めない（null の URL・コミット・404・403）スレッドは、本文なしで 1 行入れて続ける。回は失敗にしない", async () => {
    const s = setup();
    const a = s.gh.add(T0 + 9 * H, { reason: "mention" }); // 404
    const b = s.gh.add(T0 + 8 * H, { reason: "team_mention", type: "Release", subjectApi: null }); // subject の URL がない
    const c = s.gh.add(T0 + 7 * H, { reason: "mention", type: "Commit", subjectApi: "https://api.github.com/repos/org/repo/commits/abc123" });
    const d = s.gh.add(T0 + 6 * H, { reason: "author" }); // 403（SSO）
    const e = s.gh.add(T0 + 5 * H, { reason: "mention" }); // 良い
    s.gh.comment(e, T0 + 5 * H, { body: "ふつう" });
    s.gh.override = (p) => (p.includes("/issues/1/comments") ? resp(404, { message: "Not Found" }) : p.includes("/issues/4/comments") ? resp(403, { message: "Resource protected by organization SAML enforcement" }) : null);
    await s.round();
    expect(ids(s).sort()).toEqual([`${a.id}@${a.updated_at}`, `${b.id}@${b.updated_at}`, `${c.id}@${c.updated_at}`, `${d.id}@${d.updated_at}`, `issuecomment-5001`].sort());
    expect(texts(s)).toContain("［メンション（本文は読めない）］題名1"); // 読めなくても、メンションの「すぐ」は失わない
    expect(texts(s)).toContain("［自分の Issue/PR の更新（本文は読めない）］題名4");
    expect(texts(s)).toContain("［チームへのメンション（本文は読めない）］題名2");
    expect(s.alerts.isOpen("github_auth")).toBe(true); // 403（SSO）のスレッドがあった回は、異常を開く
    expect(s.alerts.openKinds.get("github_auth")).toContain("gh auth refresh");
    const bare = [...s.store.rows.values()].filter((r) => r.id.includes("@"));
    const urlOf = (id: string) => (bare.find((r) => r.id.startsWith(id))!.raw as any).htmlUrl;
    expect(urlOf(c.id)).toBe("https://github.com/org/repo/commit/abc123");
    expect(urlOf(b.id)).toBe("https://github.com/org/repo");
    expect(s.logs.filter((l) => l.includes("読めない（")).length).toBe(2);
    expect(s.gh.calls.some((x) => x[4]!.includes("commits"))).toBe(false); // 辿らない
    expect(s.store.getMeta("gh", WM_KEY)).not.toBeNull(); // 読み終えた回
    expect(s.store.getMeta("gh", NEWS_FROM_KEY)).not.toBeNull();
  });
  test("レビュー依頼のスレッドの本体が読めなくても、題名だけの 1 行は入れる", async () => {
    const s = setup();
    s.gh.add(T0 + 9 * H, { reason: "review_requested", type: "PullRequest" });
    s.gh.override = (p) => (p.startsWith("repos/") ? resp(404, { message: "Not Found" }) : null);
    await s.round();
    expect(texts(s)).toEqual(["［レビュー依頼］題名1"]);
  });
  test("認証（401）と rate limit は、回ごと失敗にする（先へ進めても同じなので）", async () => {
    for (const [r, kind] of [[resp(401, { message: "Bad credentials" }), "auth"], [resp(429, "{}", { "Retry-After": "30" }), "throttle"], [resp(403, { message: "API rate limit exceeded" }), "throttle"]] as const) {
      const s = setup();
      s.gh.comment(s.gh.add(T0 + 9 * H), T0 + 9 * H);
      s.gh.override = (p) => (p.includes("/comments") ? r : null);
      expect((await err(s.round())).kind).toBe(kind);
      expect([s.store.getMeta("gh", WM_KEY), s.store.getMeta("gh", NEWS_FROM_KEY), s.store.rows.size]).toEqual([null, null, 0]);
    }
  });
  test("通信の失敗（5xx）は次の回にやり直し（位置を進めない）、3 回続いたら本文なしで入れて先へ進む", async () => {
    const s = setup();
    const n = s.gh.add(T0 + 9 * H);
    s.gh.comment(n, T0 + 9 * H);
    s.gh.override = (p) => (p.includes("/comments") ? resp(502, "bad gateway") : null);
    for (let i = 1; i < GIVE_UP; i++) {
      await s.round();
      expect([s.store.rows.size, s.store.getMeta("gh", WM_KEY), s.store.getMeta("gh", NEWS_FROM_KEY)]).toEqual([0, null, null]);
    }
    await s.round();
    expect(ids(s)).toEqual([`${n.id}@${n.updated_at}`]);
    expect(s.store.getMeta("gh", WM_KEY)).not.toBeNull();
    s.gh.override = null; // 直ったあとの新しいコメントは普通に入る
    s.clock.t += H;
    const c = s.gh.comment(n, s.clock.t - 3 * MIN);
    s.gh.setUpdated(n, s.clock.t - 3 * MIN);
    await s.round();
    expect(ids(s)).toContain(`issuecomment-${c.id}`);
  });
  test("通知の一覧が読めないときだけ、回ごと失敗にする（スレッドの失敗は上の通り）", async () => {
    const s = setup();
    s.gh.add(T0 + H);
    s.gh.override = listOnly(resp(500, "x"));
    expect((await err(s.round())).kind).toBe("network");
    expect(s.store.rows.size).toBe(0);
  });
});

describe("壊れたとき", () => {
  const kinds = async (r: ReturnType<typeof resp> | { code: number; stdout: string; stderr: string }) => {
    const s = setup();
    s.gh.override = () => r;
    return err(s.round());
  };
  test("終了コード 4・サインインしていない・401・SSO と権限の 403 は auth（案内つき）。login の異常を開き、読めたら閉じる", async () => {
    const s = setup();
    s.gh.comment(s.gh.add(T0 + H), T0 + H);
    s.gh.override = () => ({ code: 4, stdout: "", stderr: "authentication required" }); // 終了コード 4 だけで auth にする
    let e = await err(s.round());
    expect([e.kind, e.detail.includes("gh auth login")]).toEqual(["auth", true]);
    expect([s.alerts.isOpen("login"), s.status.login_required]).toEqual([true, true]);
    s.gh.override = () => ({ code: 1, stdout: "", stderr: "You are not logged in to any GitHub hosts" });
    expect((await err(s.round())).kind).toBe("auth");
    s.gh.override = () => resp(401, { message: "Bad credentials" });
    e = await err(s.round());
    expect([e.kind, e.status]).toEqual(["auth", 401]);
    s.gh.override = () => resp(403, { message: "Resource protected by organization SAML enforcement" });
    e = await err(s.round());
    expect([e.kind, e.detail.includes("gh auth refresh")]).toEqual(["auth", true]);
    s.gh.override = () => resp(403, { message: "Resource not accessible by personal access token" });
    expect((await err(s.round())).kind).toBe("auth");
    s.gh.override = () => resp(403, { message: "Because the `example-org` organization has enabled or enforced two-factor authentication, you must have two-factor authentication enabled on your account" }); // 組織が 2 要素認証を求めている
    e = await err(s.round());
    expect([e.kind, e.detail.includes("2 要素認証"), s.alerts.isOpen("login")]).toEqual(["auth", true, true]);
    s.gh.override = null;
    await s.round();
    expect([s.alerts.isOpen("login"), s.status.login_required]).toEqual([false, false]);
    expect(s.store.rows.size).toBe(1);
  });
  test("429 と rate limit の 403 は throttle。Retry-After か reset までの秒数を持つ。何も書かない。ふつうの 403 は throttle にしない", async () => {
    let e = await kinds(resp(429, "{}", { "Retry-After": "90" }));
    expect([e.kind, e.retryAfterSec]).toEqual(["throttle", 90]);
    const s = setup();
    s.clock.t = 1_000_000_000_000;
    s.gh.override = () => resp(403, { message: "API rate limit exceeded" }, { "X-RateLimit-Remaining": "0", "X-RateLimit-Reset": String(1_000_000_000 + 120) });
    e = await err(s.round());
    expect([e.kind, e.retryAfterSec, s.store.puts]).toEqual(["throttle", 120, 0]);
    expect((await kinds(resp(403, { message: "You have exceeded a secondary rate limit" }, { "Retry-After": "45" }))).retryAfterSec).toBe(45);
    expect((await kinds(resp(403, { message: "API rate limit exceeded" }))).retryAfterSec).toBe(60); // 秒数が分からなければ 60
    e = await kinds(resp(403, { message: "Forbidden" }));
    expect([e.kind, e.status]).toEqual(["shape", 403]);
  });
  test("5xx・gh が起動できない・切断（状態行がない失敗）は network", async () => {
    for (const st of [500, 502, 503]) expect((await kinds(resp(st, "{}"))).kind).toBe("network");
    expect((await kinds({ code: NOT_FOUND_CODE, stdout: "", stderr: "gh を起動できない：ENOENT" })).kind).toBe("network");
    expect((await kinds({ code: 1, stdout: "", stderr: "error connecting to api.github.com" })).kind).toBe("network");
  });
  test("JSON でない・配列でない・想定外の 4xx・状態行がない成功は shape", async () => {
    const html = setup(); // 通知の一覧が JSON でない（空の一覧として黙って通さない）
    html.gh.override = listOnly(resp(200, "<html>"));
    expect((await err(html.round())).kind).toBe("shape");
    const s = setup();
    s.gh.override = listOnly(resp(200, { items: [] }));
    expect((await err(s.round())).kind).toBe("shape");
    expect((await kinds(resp(404, "{}"))).kind).toBe("shape");
    expect((await kinds({ code: 0, stdout: "[]", stderr: "" })).kind).toBe("shape");
    const e404 = await kinds({ code: 1, stdout: "", stderr: "gh: Not Found (HTTP 404)\n" }); // 状態行がなくても、stderr の (HTTP nnn) で分ける
    expect([e404.kind, e404.status]).toEqual(["shape", 404]);
    const nologin = setup();
    nologin.gh.override = (p) => (p === "user" ? resp(200, { id: 1 }) : null);
    expect((await err(nologin.round())).kind).toBe("shape");
  });
  test("通知の半分以上が必須の項目を欠くなら shape。1 件だけ変なものは飛ばして記録し、ほかは入れる", async () => {
    const s = setup();
    s.gh.pageSize = 10;
    for (let i = 0; i < 3; i++) s.gh.comment(s.gh.add(T0 + (i + 1) * H), T0 + (i + 1) * H);
    s.gh.notes.push({ id: "bad", reason: "mention" } as any);
    await s.round();
    expect(s.store.rows.size).toBe(3);
    expect(s.logs.some((l) => l.includes("飛ばした"))).toBe(true);
    const half = setup(); // 4 件のうちちょうど半分
    half.gh.pageSize = 10;
    for (let i = 0; i < 2; i++) half.gh.comment(half.gh.add(T0 + (i + 1) * H), T0 + (i + 1) * H);
    half.gh.notes.push({ id: "bad", reason: "mention" } as any, { id: "bad2", reason: "mention" } as any);
    expect((await err(half.round())).kind).toBe("shape");
    const f = setup();
    f.gh.pageSize = 10;
    for (let i = 0; i < MIN_ROWS_FOR_SHAPE; i++) f.gh.notes.push({ id: `b${i}`, reason: "mention" } as any);
    const e = await err(f.round());
    expect([e.kind, e.detail.includes("4/4"), f.store.puts]).toEqual(["shape", true, 0]);
    const small = setup(); // 件数が少ないときは、変なものがほとんどでも shape にせず、飛ばして記録する（1 件の変なもので回が止まらないように）
    small.gh.pageSize = 10;
    small.gh.comment(small.gh.add(T0 + H), T0 + H);
    small.gh.notes.push({ id: "bad", reason: "mention" } as any, { id: "bad2", reason: "mention" } as any);
    await small.round();
    expect(small.store.rows.size).toBe(1);
    expect(small.logs.some((l) => l.includes("飛ばした（2 件）"))).toBe(true);
  });
  test("Link の next：次のページの番号だけを取る。いま読んだ道と違う所（別のサイト・別の道・page がない）なら shape。repositories/<数>/ の形は同じ道とみなす", async () => {
    const N = "notifications", C = "repos/o/r/issues/1/comments";
    expect(nextPage(undefined, N)).toBeNull();
    expect(nextPage(`<https://api.github.com/notifications?page=2>; rel="prev"`, N)).toBeNull();
    expect(nextPage(`<https://api.github.com/notifications?page=2>; rel="next", <https://api.github.com/notifications?page=9>; rel="last"`, N)).toBe(2);
    expect(nextPage(`<https://api.github.com/repos/o/r/issues/1/comments?per_page=100&page=3>; rel="next"`, C)).toBe(3);
    expect(nextPage(`<https://api.github.com/repositories/1296269/issues/1/comments?per_page=100&page=2>; rel="next"`, C)).toBe(2);
    for (const [link, path] of [
      [`<https://evil.example.com/notifications?page=2>; rel="next"`, N], [`<https://api.github.com/user?page=2>; rel="next"`, N], [`<https://api.github.com/notifications>; rel="next"`, N],
      [`<https://api.github.com/notifications?page=x>; rel="next"`, N], [`<https://api.github.com/repositories/1/issues/2/comments?page=2>; rel="next"`, C],
      [`<https://api.github.com/repositories/x/issues/1/comments?page=2>; rel="next"`, C], [`<https://api.github.com/evil/123/issues/1/comments?page=2>; rel="next"`, C], [`<https://api.github.com/repos/o/r/issues/2/comments?page=2>; rel="next"`, C],
      [`<https://api.github.com/repositories/1/issues/1/comments/x?page=2>; rel="next"`, C], [`<https://api.github.com/repositories/1/notifications?page=2>; rel="next"`, N], [`<not a url>; rel="next"`, N],
      [`<https://api.github.com/notifications?page=0>; rel="next"`, N],
    ] as const) expect(() => nextPage(link, path)).toThrow(ReadError);
    const s = setup();
    s.gh.add(T0 + H);
    s.gh.override = listOnly(resp(200, [s.gh.notes[0]], { Link: `<https://api.github.com/repos/o/r/issues/1/comments?page=2>; rel="next"` }));
    expect((await err(s.round())).kind).toBe("shape");
    expect(s.gh.calls.some((a) => a[4]!.includes("repos/o/r/"))).toBe(false);
  });
});

describe("Issue/PR の本文のメンション", () => {
  const row = (s: S, id: string) => [...s.store.rows.values()].find((r) => r.id === id);
  test("本文に @本人（または reason が team_mention のときのチーム）があれば、作られた時刻で入れる。ないものは入れない", async () => {
    const s = setup();
    s.gh.add(T0 + 9 * H, { reason: "mention", body: "@me-user お願いします", author: "dave", created: T0 + 9 * H - 5 * MIN });
    s.gh.add(T0 + 8 * H, { reason: "team_mention", body: "@org/team 見て" });
    s.gh.add(T0 + 7 * H, { reason: "mention", body: "@org/team 見て" }); // reason が team_mention でないチームのメンションは入れない
    s.gh.add(T0 + 6 * H, { reason: "mention", body: "ふつうの本文" });
    await s.round();
    expect(ids(s).sort()).toEqual(["body-9001", "body-9002"]);
    expect(row(s, "body-9001")!.text).toBe("［メンション］題名1\n書いた人: dave\n@me-user お願いします");
    expect(row(s, "body-9001")!.arrivalMs).toBe(T0 + 9 * H - 5 * MIN); // 作られた時刻（更新の時刻ではない）
    expect(row(s, "body-9002")!.text.startsWith("［チームへのメンション］題名2")).toBe(true);
    expect((row(s, "body-9001")!.raw as any).kind).toBe("body");
  });
  test("前から読んでいるスレッドで、本文を編集してメンションを付けたら入れる（時刻は更新の時刻）。同じものは 1 件のまま", async () => {
    const s = setup();
    const n = s.gh.add(T0 + 2 * H, { reason: "mention", created: T0 - 30 * 24 * H });
    await s.round();
    expect(s.store.rows.size).toBe(0);
    s.clock.t += H;
    s.gh.setBody(n, "@me-user 追記しました");
    s.gh.setUpdated(n, s.clock.t - 5 * MIN);
    await s.round();
    expect(ids(s)).toEqual(["body-9001"]);
    expect(row(s, "body-9001")!.arrivalMs).toBe(s.clock.t - 5 * MIN);
    s.clock.t += H;
    s.gh.setUpdated(n, s.clock.t - 5 * MIN);
    await s.round();
    expect(ids(s)).toEqual(["body-9001"]);
  });
  test("Issue の更新が since より前（昔の本文）なら入れない。レビュー依頼の最初の 1 行には本文があるので、重ねて入れない", async () => {
    const s = setup();
    s.gh.add(T0 + 9 * H, { reason: "mention" });
    s.gh.override = (p) => (p === "repos/org/repo/issues/1" ? resp(200, { id: 9001, user: { login: "dave" }, body: "@me-user 昔の依頼", created_at: "2020-01-01T00:00:00Z", updated_at: "2020-01-02T00:00:00Z" }) : null);
    s.gh.add(T0 + 8 * H, { reason: "review_requested", type: "PullRequest", body: "@me-user 見て" });
    await s.round();
    expect(texts(s)).toEqual(["［レビュー依頼］題名2\n書いた人: alice\n@me-user 見て"]);
  });
});

describe("コメント・レビューの一覧のページ", () => {
  test("Link の next（repositories/<数>/ の形）をたどって最後まで読む。決めた道に page を足して送る", async () => {
    const s = setup();
    s.gh.listPage = 2;
    const n = s.gh.add(T0 + 9 * H, { reason: "mention" });
    for (let i = 0; i < 5; i++) s.gh.comment(n, T0 + 9 * H - i * MIN);
    await s.round();
    expect(s.store.rows.size).toBe(5);
    const cc = s.gh.commentCalls.map((x) => x[4]!);
    expect(cc).toHaveLength(3);
    expect(cc[0]).toMatch(/^repos\/org\/repo\/issues\/1\/comments\?since=\S+&per_page=100$/);
    expect(cc[2]).toMatch(/^repos\/org\/repo\/issues\/1\/comments\?since=\S+&per_page=100&page=3$/);
  });
  test("PR のレビューも最後のページまで読む（レビューの一覧は since を付けない）", async () => {
    const s = setup();
    s.gh.listPage = 1;
    const pr = s.gh.add(T0 + 9 * H, { reason: "author", type: "PullRequest" });
    for (let i = 0; i < 3; i++) s.gh.comment(pr, T0 + 9 * H - i * MIN, { kind: "review", state: "APPROVED", body: `レビュー${i}` });
    await s.round();
    expect(ids(s)).toHaveLength(3);
    expect(s.gh.commentCalls.map((x) => x[4]).filter((p) => p!.includes("/reviews"))).toEqual(["repos/org/repo/pulls/1/reviews?per_page=100", "repos/org/repo/pulls/1/reviews?per_page=100&page=2", "repos/org/repo/pulls/1/reviews?per_page=100&page=3"]);
  });
  test(`${LIST_PAGES} ページで止めて記録する（読んだ分は入れる）。Link が違う所を指していたら、そのスレッドは読めなかった扱い（次の回にやり直す）`, async () => {
    const s = setup();
    s.gh.listPage = 1;
    const n = s.gh.add(T0 + 9 * H, { reason: "mention" });
    for (let i = 0; i < LIST_PAGES + 2; i++) s.gh.comment(n, T0 + 9 * H - i * MIN);
    await s.round();
    expect(s.gh.commentCalls).toHaveLength(LIST_PAGES);
    expect(s.store.rows.size).toBe(LIST_PAGES);
    expect(s.logs.some((l) => l.includes(`${LIST_PAGES * 100} 件をこえた`))).toBe(true);
    const e = setup();
    e.gh.comment(e.gh.add(T0 + 9 * H), T0 + 9 * H);
    e.gh.override = (p) => (p.includes("/comments") ? resp(200, [], { Link: `<https://evil.example.com/x?page=2>; rel="next"` }) : null);
    await e.round();
    expect(e.store.getMeta("gh", WM_KEY)).toBeNull();
    expect(e.logs.some((l) => l.includes("読めない（shape、1 回目）"))).toBe(true);
  });
});

describe("PR のレビューコメント", () => {
  test("読めたものだけで入れる：Issue のコメントが読めなくても、レビューが読めれば題名だけの行は入れない。2 ページ目が読めなくても 1 ページ目は使う", async () => {
    const s = setup();
    const pr = s.gh.add(T0 + 9 * H, { reason: "author", type: "PullRequest" });
    s.gh.comment(pr, T0 + 9 * H, { kind: "review", state: "APPROVED", body: "OK" });
    s.gh.override = (p) => (p.includes("/issues/1/comments") ? resp(404, { message: "Not Found" }) : null);
    await s.round();
    expect(ids(s).map((i) => i.split("-")[0])).toEqual(["review"]);
    const t = setup();
    t.gh.listPage = 2;
    const n = t.gh.add(T0 + 9 * H, { reason: "mention" });
    for (let i = 0; i < 5; i++) t.gh.comment(n, T0 + 9 * H - i * MIN);
    t.gh.override = (p) => (p.includes("page=2") ? resp(404, { message: "Not Found" }) : null);
    await t.round();
    expect(t.store.rows.size).toBe(2); // 1 ページ目の分
  });
  test("前から読んでいるスレッドで、昔作られたコメントが編集されて返ってきても入れない", async () => {
    const s = setup();
    const n = s.gh.add(T0 + 5 * H, { reason: "mention" });
    await s.round();
    s.clock.t += H;
    s.gh.comment(n, T0 - 20 * 24 * H, { edited: s.clock.t - 3 * MIN });
    s.gh.setUpdated(n, s.clock.t - 3 * MIN);
    await s.round();
    expect(s.store.rows.size).toBe(0);
  });
  test("レビュー依頼のスレッドを初めて見たときは、本人の昔のレビューがあっても、スレッドの行は 1 つ（本体を重ねて読まない）。author のスレッドでも再依頼として数えない", async () => {
    const s = setup();
    const pr = s.gh.add(T0 + 9 * H, { reason: "review_requested", type: "PullRequest" });
    s.gh.request(pr, "me-user");
    s.gh.comment(pr, T0 + 2 * H, { kind: "review", login: "me-user", state: "APPROVED", body: "昔の" });
    const au = s.gh.add(T0 + 8 * H, { reason: "author", type: "PullRequest" });
    s.gh.request(au, "me-user");
    s.gh.comment(au, T0 + 2 * H, { kind: "review", login: "me-user", state: "APPROVED", body: "昔の" });
    await s.round();
    expect(s.gh.calls.filter((x) => x[4]!.endsWith("/pulls/1") || x[4]!.endsWith("/pulls/2")).length).toBe(0);
  });

  test("下書きの時刻が古い行コメントも入れ、知らせる時刻はレビューを出した時刻にする。本文のない COMMENTED のレビューは入れない", async () => {
    const s = setup();
    const pr = s.gh.add(T0 + 5 * H, { reason: "author", type: "PullRequest" });
    await s.round();
    s.clock.t += H;
    const at = s.clock.t - 2 * MIN;
    const empty = s.gh.comment(pr, at, { kind: "review", state: "COMMENTED", body: "" });
    s.gh.comment(pr, at, { kind: "review", state: "COMMENTED", body: "  " });
    const note = s.gh.comment(pr, at, { kind: "review", state: "COMMENTED", body: "全体の感想" });
    const line = s.gh.comment(pr, T0 + 2 * H, { kind: "pull", edited: at, reviewId: empty.id, body: "ここ" }); // 下書きは since より前
    const orphan = s.gh.comment(pr, T0 + 4 * H, { kind: "pull", edited: at, body: "どのレビューか分からない" });
    s.gh.setUpdated(pr, at);
    await s.round();
    expect(ids(s).sort()).toEqual([`pullcomment-${line.id}`, `pullcomment-${orphan.id}`, `review-${note.id}`].sort());
    const arrival = (id: string) => [...s.store.rows.values()].find((r) => r.id === id)!.arrivalMs;
    expect(arrival(`pullcomment-${line.id}`)).toBe(at);
    expect(arrival(`pullcomment-${orphan.id}`)).toBe(T0 + 4 * H);
  });
});

describe("レビューの再依頼", () => {
  test("レビューを出したあとにまた依頼されたら、新しいレビュー依頼として入れる（依頼されていなければ、また動いても入れない）", async () => {
    const s = setup();
    const pr = s.gh.add(T0 + 9 * H, { reason: "review_requested", type: "PullRequest" });
    const pullCalls = () => s.gh.calls.filter((x) => x[4] === "repos/org/repo/pulls/1").length;
    s.gh.request(pr, "me-user");
    await s.round();
    expect([s.store.rows.size, pullCalls()]).toEqual([1, 0]);
    s.clock.t += H;
    s.gh.comment(pr, s.clock.t - 40 * MIN, { kind: "review", login: "ME-user", state: "APPROVED", body: "OK" }); // 本人のレビュー（大文字小文字は問わない）
    s.gh.setUpdated(pr, s.clock.t - 40 * MIN);
    s.gh.requested.clear(); // レビューを出すと、依頼は外れる
    s.gh.request(pr, "carol"); // ほかの人は依頼されたまま
    await s.round();
    expect([s.store.rows.size, pullCalls()]).toEqual([2, 1]); // 本人のレビューの 1 行が増えるだけ
    s.clock.t += H;
    s.gh.request(pr, "Me-User"); // 作った人がまた依頼した
    s.gh.setUpdated(pr, s.clock.t - 3 * MIN);
    await s.round();
    expect([s.store.rows.size, pullCalls()]).toEqual([3, 2]);
    expect(texts(s).filter((t) => t.startsWith("［レビュー依頼］")).length).toBe(2);
    expect(ids(s)).toContain(`${pr.id}@${pr.updated_at}`); // ID に時刻が入る（前の行と重ならない）
    s.clock.t += H;
    s.gh.comment(pr, s.clock.t - 4 * MIN, { kind: "review", login: "bob", state: "APPROVED", body: "ほかの人のレビュー" });
    s.gh.setUpdated(pr, s.clock.t - 3 * MIN); // 依頼はそのまま、また動いた（ほかの人のレビューは再依頼の目印にしない）
    await s.round();
    expect([s.store.rows.size, pullCalls()]).toEqual([4, 2]); // 同じ依頼を重ねて入れない（ほかの人のレビューの 1 行だけ増える）
  });
});

describe("本人のコメント（検索 commenter:<login>）", () => {
  const mk = () => new Db(join(mkdtempSync(join(tmpdir(), "chat-archive-gh-")), "g.db"));
  const mineAt = (s: S, n: ReturnType<S["gh"]["add"]>, at: number, over: Parameters<S["gh"]["comment"]>[2] = {}) => { s.gh.comment(n, at, { login: "me-user", ...over }); s.gh.setUpdated(n, at); };
  test("検索で本人のコメントを拾い、通知の読みと同じ ID・場所で 1 行にする。通知の読みでも入る同じコメントは 1 行・1 回の知らせのまま。本人の行は「自分のコメント」", async () => {
    const db = mk();
    const s = setup({}, db);
    const n = s.gh.add(T0 + 9 * H, { reason: "author", title: "相談" });
    await s.round();
    const pos = maxRowid(db);
    s.clock.t += H;
    const mine = s.gh.comment(n, s.clock.t - 2 * MIN, { login: "me-user", body: "/designer お願い" });
    s.gh.setUpdated(n, s.clock.t - 2 * MIN);
    await s.round(); // 通知の読みと検索の読みが同じ回で同じコメントを見る
    s.clock.t += 2 * SEARCH_EVERY_MS;
    s.gh.setUpdated(n, s.clock.t - MIN);
    await s.round();
    expect(db.query("SELECT id, place, text FROM messages WHERE source='gh' AND id=?", [`issuecomment-${mine.id}`])).toEqual([{ id: `issuecomment-${mine.id}`, place: "org/repo", text: "［自分のコメント］相談\n書いた人: me-user\n/designer お願い" }]);
    const got = newsAfter(db, s.src, pos);
    expect(got.map((x) => [x.fromMe, x.text])).toEqual([[true, "［自分のコメント］相談\n書いた人: me-user\n/designer お願い"]]);
    expect(s.gh.searchCalls.length).toBeGreaterThan(0);
  });
  test("検索だけで拾える（通知に出ない本人のコメント）。通知の読みを経ない Issue でも入り、知らせに出る。初回より前の分は知らせない", async () => {
    const db = mk();
    const s = setup({}, db);
    const n = s.gh.add(T0 + 9 * H, { reason: "subscribed" }); // 拾う理由ではない通知
    mineAt(s, n, s.clock.t - 3 * MIN, { body: "初回より前" });
    await s.round();
    expect(db.counts("gh").messages).toBe(1);
    expect(newsAfter(db, s.src, 0)).toEqual([]); // 初回の読みの始まりより前
    const pos = maxRowid(db);
    s.clock.t += 2 * MIN;
    mineAt(s, n, s.clock.t - MIN, { body: "あとのコメント" });
    s.gh.comment(n, s.clock.t - MIN, { login: "bob", body: "他人のコメントは検索では入れない" });
    await s.round();
    expect(newsAfter(db, s.src, pos).map((x) => [x.fromMe, x.sender])).toEqual([[true, "me-user"]]);
  });
  test("検索は 60 秒に 1 回。動いていない Issue はコメントを読み直さない。検索の範囲は 前回の位置−10 分から", async () => {
    const s = setup();
    const n = s.gh.add(T0 + 9 * H, { reason: "subscribed" });
    mineAt(s, n, s.clock.t - MIN);
    await s.round();
    expect(s.gh.searchCalls.length).toBe(1);
    const from0 = new URL(s.gh.searchCalls[0]![4]!, "https://api.github.com/").searchParams.get("q")!;
    expect(from0).toContain(`updated:>=${new Date(s.clock.t - MARGIN_MS).toISOString().replace(/\.\d{3}Z$/, "Z")}`);
    const wm = Number(s.store.getMeta("gh", SELF_WM_KEY));
    s.clock.t += 20_000;
    await s.round();
    expect(s.gh.searchCalls.length).toBe(1); // 60 秒たっていない
    s.clock.t += SEARCH_EVERY_MS;
    const before = s.gh.commentCalls.length;
    await s.round();
    expect(s.gh.searchCalls.length).toBe(2);
    expect(s.gh.commentCalls.length).toBe(before); // 動いていない
    expect(Number(s.store.getMeta("gh", SELF_WM_KEY))).toBeGreaterThan(wm);
    expect(s.gh.searchCalls[1]![4]).toContain(`updated:%3E%3D`); // > は符号化して送る
  });
  test("検索の throttle は検索だけ止め、通知の読みは続く。待ち時間のあとに検索は再開する", async () => {
    const s = setup();
    s.gh.add(T0 + 9 * H, { reason: "mention" });
    s.gh.override = (p) => (p.startsWith("search/") ? resp(429, { message: "rate limit" }, { "Retry-After": "120" }) : null);
    await s.round();
    expect(s.alerts.isOpen("github_search_throttle")).toBe(true);
    expect(s.alerts.isOpen("github_throttle")).toBe(false);
    s.clock.t += 30_000 + SEARCH_EVERY_MS; // 60 秒の間隔は過ぎたが、言われた待ち（120 秒）の中
    const n0 = s.gh.searchCalls.length;
    await s.round();
    expect(s.gh.searchCalls.length).toBe(n0); // 待ち中は検索しない
    expect(s.gh.listCalls.length).toBeGreaterThan(1); // 通知は読んでいる
    s.gh.override = null;
    s.clock.t += 5 * MIN;
    await s.round();
    expect(s.gh.searchCalls.length).toBe(n0 + 1);
    expect(s.alerts.isOpen("github_search_throttle")).toBe(false);
  });
  test("検索の失敗（5xx）は回を失敗にせず、位置を進めない。認証の失敗は回ごと失敗", async () => {
    const s = setup();
    s.gh.add(T0 + 9 * H, { reason: "mention" });
    s.gh.override = (p) => (p.startsWith("search/") ? resp(502, "x") : null);
    await s.round();
    expect(s.store.getMeta("gh", SELF_WM_KEY)).toBeNull();
    s.clock.t += SEARCH_EVERY_MS;
    s.gh.override = null;
    await s.round();
    expect(s.store.getMeta("gh", SELF_WM_KEY)).not.toBeNull();
    s.clock.t += SEARCH_EVERY_MS;
    s.gh.override = (p) => (p.startsWith("search/") ? resp(401, { message: "Bad credentials" }) : null);
    expect((await err(s.round())).kind).toBe("auth");
  });
  test("検索の道は許す（query つき）。ほかの search は許さない", () => {
    expect(isAllowedPath("search/issues?q=commenter:me+updated:%3E%3D2026-11-16T02:00:00Z&sort=updated&per_page=100")).toBe(true);
    expect(isAllowedPath("search/code?q=x")).toBe(false);
    expect(isAllowedPath("search/issues/1")).toBe(false);
  });
});

describe("そのほか", () => {
  test("SSO・トークンの権限の 403 でスレッドが読めなかった回は異常（github_auth）を開き、次に断られなかった回で閉じる。ふつうの 403 では開かない", async () => {
    const s = setup();
    const n = s.gh.add(T0 + 9 * H, { reason: "author" });
    s.gh.override = (p) => (p.includes("/issues/1/comments") ? resp(403, { message: "Resource protected by organization SAML enforcement" }) : null);
    await s.round();
    expect([s.alerts.isOpen("github_auth"), s.alerts.isOpen("login")]).toEqual([true, false]);
    s.gh.override = (p) => (p.includes("/issues/1/comments") ? resp(403, { message: "Because the organization has enforced two-factor authentication, you must enable it" }) : null); // 2 要素認証：本文なしで黙って入れず、読めないと知らせる
    s.clock.t += H;
    s.gh.setUpdated(n, s.clock.t - MIN);
    await s.round();
    expect(s.alerts.isOpen("github_auth")).toBe(true);
    expect(s.alerts.openKinds.get("github_auth")).toContain("2 要素認証");
    expect(texts(s).some((t) => t.includes("本文は読めない"))).toBe(true);
    s.gh.override = null;
    s.clock.t += H;
    s.gh.setUpdated(n, s.clock.t - MIN);
    await s.round();
    expect(s.alerts.isOpen("github_auth")).toBe(false);
    const f = setup();
    f.gh.add(T0 + 9 * H, { reason: "author" });
    f.gh.override = (p) => (p.includes("/issues/1/comments") ? resp(403, { message: "Forbidden" }) : null);
    await f.round();
    expect(f.alerts.isOpen("github_auth")).toBe(false);
  });
  test("スレッドを 1 つ読むごとに progress を呼ぶ（見張りに、止まっていないと伝える）", async () => {
    const s = setup();
    for (let i = 0; i < 3; i++) s.gh.comment(s.gh.add(T0 + (i + 1) * H), T0 + (i + 1) * H);
    s.gh.add(T0 + 5 * H, { reason: "subscribed" }); // 見ない理由
    await s.round();
    expect(s.progress.n).toBe(3);
  });
  test("認証が切れたあとは、次の読みで login を取り直す（入り直したアカウントが違うことがある）。そのあとは取り直さない", async () => {
    const s = setup();
    s.gh.comment(s.gh.add(T0 + H), T0 + H);
    await s.round();
    const users = () => s.gh.calls.filter((x) => x[4] === "user").length;
    expect([s.store.getMeta("gh", "github_login"), users()]).toEqual(["me-user", 1]);
    s.gh.override = () => resp(401, { message: "Bad credentials" });
    await err(s.round());
    s.gh.override = null;
    s.gh.me = "other-user";
    await s.round();
    expect([s.store.getMeta("gh", "github_login"), users()]).toEqual(["other-user", 2]);
    await s.round();
    expect(users()).toBe(2);
  });
});

describe("芯への答え", () => {
  const mk = () => new Db(join(mkdtempSync(join(tmpdir(), "chat-archive-gh-")), "g.db"));
  test("初回に入れた分は知らせない。そのあとのコメントだけ出す（本人のものは fromMe）。初回の読みの前は何も通さない", async () => {
    const db = mk();
    const s = setup({}, db);
    const n = s.gh.add(T0 + 9 * H, { reason: "mention", title: "相談" });
    s.gh.comment(n, T0 + 9 * H, { login: "bob", body: "@me-user 古い依頼" });
    const rel = s.gh.add(T0 + 8 * H, { reason: "mention", type: "Release", subjectApi: null, title: "リリース" });
    expect(newsAfter(db, s.src, 0)).toEqual([]);
    await s.round();
    expect(db.counts("gh").messages).toBe(2);
    const pos = maxRowid(db); // 初回に入れた分までを届けた位置
    const news = () => newsAfter(db, s.src, pos);
    expect(news()).toEqual([]);
    s.clock.t += H;
    s.gh.comment(n, s.clock.t - 3 * MIN, { login: "Me-User", body: "自分の返信" });
    const bob = s.gh.comment(n, s.clock.t - 2 * MIN, { login: "bob", body: "@me-user 新しい依頼" });
    s.gh.comment(n, s.clock.t - MIN, { login: "carol", body: "ふつうのコメント" });
    s.gh.setUpdated(n, s.clock.t - MIN);
    s.gh.setUpdated(rel, s.clock.t - 30_000); // 辿れないスレッド（書いた人なし）の更新
    db.db.query("INSERT INTO messages(source,place,id,version,type,arrival_ms,fetched_at,text,sender) VALUES('gh','o/r','x',1,'Text',?,?,'他の種類','zed')").run(s.clock.t - 10_000, s.clock.t);
    await s.round();
    expect(db.counts("gh").messages).toBe(7); // 本人のも保管庫には入る
    const got = news();
    const g0 = got.find((x) => x.sender === "bob")!; // 並びは rowid（入れた順）
    expect(got.map((x) => x.text).sort()).toEqual(["［メンション］相談\n書いた人: bob\n@me-user 新しい依頼", "［スレッドのコメント］相談\n書いた人: carol\nふつうのコメント", "［メンション（本文は読めない）］リリース", "［自分のコメント］相談\n書いた人: Me-User\n自分の返信"].sort());
    expect(got.filter((x) => x.fromMe).map((x) => x.sender)).toEqual(["Me-User"]); // 本人の行は fromMe（芯が「○○が送信」で出す）
    expect([g0.sender, g0.placeName, g0.url, g0.ref]).toEqual(["bob", "org/repo", `https://github.com/org/repo/issues/1#issuecomment-${bob.id}`, `GitHub org/repo・issuecomment-${bob.id}`]);
  });
  test("初回が途中で止まった（読めなかったスレッドがある）回は、入った分も知らせない", async () => {
    const db = mk();
    const s = setup({}, db);
    s.gh.comment(s.gh.add(T0 + 9 * H), T0 + 9 * H, { body: "@me-user 入る" });
    s.gh.comment(s.gh.add(T0 + 8 * H), T0 + 8 * H);
    s.gh.override = (p) => (p.includes("/issues/2/comments") ? resp(502, "x") : null);
    await s.round();
    expect(db.counts("gh").messages).toBe(1);
    expect(newsAfter(db, s.src, 0)).toEqual([]);
  });
  test("ユーザー宛て（依頼・メンション・自分の Issue/PR へのコメント・担当）はすぐ（理由つき）。スレッドのコメント・更新はまとめ", () => {
    const s = setup();
    const mine = { place: "o/r", raw: null };
    s.store.setMeta("gh", "github_login", "Me-User");
    expect([s.src.fromMe!({ ...mine, sender: "me-user" }, null), s.src.fromMe!({ ...mine, sender: "bob" }, null), s.src.fromMe!({ ...mine, sender: null }, null)]).toEqual([true, false, false]);
    for (const l of ["レビュー依頼", "メンション", "チームへのメンション", "自分の Issue/PR へのコメント", "担当に指名"])
      expect(s.src.urgentWhy(news1(`［${l}］題名\n書いた人: bob\n本文`))).toBe(`GitHub：${l}`);
    for (const l of ["スレッドのコメント", "更新"]) expect(s.src.urgentWhy(news1(`［${l}］題名`))).toBeNull();
    expect(s.src.urgentWhy(news1("見出しのない文"))).toBeNull();
  });
  test("設定の確かめ：形が違えば分かる文で投げる", () => {
    for (const bad of [null, [], { intervalSec: "x" }, { intervalSec: 9 }, { label: 1 }, { reasons: [] }, { reasons: "mention" }, { reasons: ["nothing"] }])
      expect(() => parseGithubConfig(bad)).toThrow(/github/);
    expect(parseGithubConfig({})).toEqual({ label: "GitHub", intervalMs: 15_000, reasons: DEFAULT_REASONS });
    expect(parseGithubConfig({ intervalSec: 10 }).intervalMs).toBe(10_000);
    expect(DEFAULT_REASONS).toEqual(["review_requested", "mention", "team_mention", "author"]);
    expect(parseGithubConfig({ intervalSec: 60, label: "GH", reasons: ["assign"] })).toEqual({ label: "GH", intervalMs: 60_000, reasons: ["assign"] });
  });
  test("間隔・止まりの目安（数・間隔の 5 倍か 15 分の長いほう）・夜の見張りなし・名前・リンク・件数・書き込みの許可", async () => {
    const s = setup({ intervalSec: 300 });
    expect([s.src.intervalMs, s.src.staleMs, s.src.quietWorkHours]).toEqual([300_000, 25 * MIN, null]);
    expect([setup().src.intervalMs, setup().src.staleMs]).toEqual([15_000, 15 * MIN]);
    s.gh.comment(s.gh.add(T0 + H), T0 + H);
    await s.round();
    const row = [...s.store.rows.values()][0]!;
    expect(s.src.placeName("org/repo")).toBe("org/repo");
    expect(s.src.link("org/repo", row.id)).toBe((row.raw as any).htmlUrl);
    expect(s.src.link("org/repo", "none")).toBe("https://github.com/org/repo");
    expect(s.src.summary({ messages: 3 } as any)).toBe("GitHub 3 件");
    expect(s.src.allowWrite({ method: "POST", url: "https://github.com/login" })).toBe(false);
    expect(s.src.clearOnOk).toEqual(["auth", "shape"]);
  });
  test("通知の一覧が 304（変わっていない）なら、その回は一覧の 1 回だけで終わる（ほかのページ・詳細は読まない）。読めた回の扱い", async () => {
    const s = setup();
    s.gh.comment(s.gh.add(T0 + H), T0 + H);
    await s.round();
    const before = s.gh.calls.length, rows = s.store.rows.size;
    await s.round(); // 例外なく終わる = 読めた回
    const added = s.gh.calls.slice(before);
    expect(added).toHaveLength(1);
    expect(added[0]!.slice(5).some((a) => a.startsWith("If-None-Match: "))).toBe(true);
    expect(added[0]!.slice(5).some((a) => a.startsWith("If-Modified-Since: "))).toBe(true);
    expect(s.store.rows.size).toBe(rows);
    expect(s.alerts.openKinds.size).toBe(0);
  });
  test("rate limit は異常（github_throttle）にして、言われた時刻まで読みに行かない。時刻が来たら読み直して異常を閉じる。X-Poll-Interval が延びたら知らせる", async () => {
    const s = setup();
    s.gh.comment(s.gh.add(T0 + H), T0 + H);
    await s.round();
    s.clock.t = 1_000_000_000_000;
    s.gh.override = () => resp(403, { message: "API rate limit exceeded" }, { "X-RateLimit-Remaining": "0", "X-RateLimit-Reset": String(1_000_000_000 + 120) });
    expect((await err(s.round())).kind).toBe("throttle");
    expect(s.alerts.isOpen("github_throttle")).toBe(true);
    expect(s.alerts.openKinds.get("github_throttle")).toContain("120 秒");
    const n = s.gh.calls.length;
    s.clock.t += 60_000;
    expect((await err(s.round())).kind).toBe("throttle"); // まだ待ち中：gh を呼ばない
    expect(s.gh.calls.length).toBe(n);
    s.clock.t += 61_000;
    s.gh.override = (p) => (p.startsWith("notifications") ? resp(200, [], { "X-Poll-Interval": "120" }) : null);
    await s.round();
    expect([s.alerts.isOpen("github_throttle"), s.alerts.onces.map((o) => o.kind)]).toEqual([false, ["github_poll_interval"]]);
  });
  test("登録されていて、設定に書いたときだけ作られる", () => {
    expect(ADAPTERS.map((a) => a.name)).toContain("github");
    expect(github.name).toBe("github");
  });
});
