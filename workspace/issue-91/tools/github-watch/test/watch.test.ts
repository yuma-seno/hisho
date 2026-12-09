// gh-watch（src/cli.ts）の試験。gh と待ちを偽物にして、関数を直接呼ぶ（本物の gh・ネットワーク・待ちは使わない）
// 流し方：bun test/watch.test.ts
import { join } from "node:path";

const W: any = await import(join(import.meta.dir, "..", "src", "cli.ts"));
let bad = 0, n = 0;
const check = (label: string, ok: boolean, info: unknown = "") => {
  n++;
  if (!ok) bad++;
  console.log(ok ? "ok" : "NG", label, ok ? "" : JSON.stringify(info));
};

const user = (login: string) => ({ login });
const cm = (id: number, login: string, body: string, at = "2026-11-20T00:00:00Z") => ({ id, updated_at: at, user: user(login), html_url: `https://x/c${id}`, body });
const rv = (id: number, login: string, state: string, body = "") => ({ id, state, user: user(login), html_url: `https://x/r${id}`, body });
const lc = (id: number, login: string, body: string, at = "2026-11-20T00:00:00Z") => ({ id, updated_at: at, user: user(login), html_url: `https://x/p${id}`, body });

type World = { issue: any; pr?: any; comments?: any[]; reviews?: any[]; lineComments?: any[] };
// 偽の gh：呼ばれた path を控え、world の中身を返す
function fakeGh(w: World) {
  const calls: string[] = [];
  const gh = async (path: string) => {
    calls.push(path);
    if (/\/issues\/\d+$/.test(path)) return w.issue;
    if (/\/pulls\/\d+$/.test(path)) return w.pr;
    if (/\/issues\/\d+\/comments$/.test(path)) return w.comments ?? [];
    if (/\/pulls\/\d+\/reviews$/.test(path)) return w.reviews ?? [];
    if (/\/pulls\/\d+\/comments$/.test(path)) return w.lineComments ?? [];
    throw new Error(`知らない path ${path}`);
  };
  return { gh, calls };
}

// ---- snapshot
{
  const f = fakeGh({ issue: { state: "open", title: "題", body: "本文" }, comments: [cm(1, "a", "こんにちは\n  世界")] });
  const s = await W.snapshot(f.gh, "o/r", "5");
  check("Issue：状態は「開閉｜題名｜本文の長さ」", s.state === "open｜題｜2", s);
  check("Issue：コメントだけ読む（PR 用の path は呼ばない）", f.calls.join() === "repos/o/r/issues/5,repos/o/r/issues/5/comments", f.calls);
  check("コメントの key は ID と更新時刻・行は 種類｜人｜リンク｜本文（空白は 1 つに）", s.items.length === 1 && s.items[0].key === "c1:2026-11-20T00:00:00Z" && s.items[0].user === "a" && s.items[0].line === "コメント｜a｜https://x/c1｜こんにちは 世界", s.items);
  const nb = await W.snapshot(fakeGh({ issue: { state: "closed", title: "T", body: null } }).gh, "o/r", "5");
  check("本文が null なら長さ 0", nb.state === "closed｜T｜0", nb);
}
{
  const world: World = {
    issue: { state: "open", title: "PR 題", body: "b", pull_request: {} },
    pr: { state: "open", merged: false },
    comments: [cm(1, "a", "c1")], reviews: [rv(7, "b", "APPROVED", "良い")], lineComments: [lc(9, "c", "行")],
  };
  const f = fakeGh(world);
  const s = await W.snapshot(f.gh, "o/r", "6");
  check("PR：コメント・レビュー・行コメントを、この順に読む", s.items.map((i: any) => i.key).join() === "c1:2026-11-20T00:00:00Z,r7:APPROVED,p9:2026-11-20T00:00:00Z", s.items);
  check("PR：レビューの行は「レビュー（状態）｜人｜リンク｜本文」・行コメントは「行コメント｜…」", s.items[1].line === "レビュー（APPROVED）｜b｜https://x/r7｜良い" && s.items[2].line === "行コメント｜c｜https://x/p9｜行", s.items);
  check("PR：状態は pull の state（開）", s.state === "open｜PR 題｜1", s);
  const closed = await W.snapshot(fakeGh({ ...world, pr: { state: "closed", merged: false } }).gh, "o/r", "6");
  check("PR：閉じていれば closed", closed.state.startsWith("closed｜"), closed);
  const merged = await W.snapshot(fakeGh({ ...world, pr: { state: "closed", merged: true } }).gh, "o/r", "6");
  check("PR：マージ済みは merged（closed ではない）", merged.state.startsWith("merged｜"), merged);
  const rv2 = await W.snapshot(fakeGh({ ...world, reviews: [rv(7, "b", "CHANGES_REQUESTED")] }).gh, "o/r", "6");
  check("レビューの状態が変われば key が変わる（承認 → 差し戻しを拾える）", rv2.items[1].key === "r7:CHANGES_REQUESTED" && rv2.items[1].key !== s.items[1].key);
  let err = "";
  try {
    await W.snapshot(async () => { throw new Error("gh が落ちた"); }, "o/r", "6");
  } catch (e) { err = String(e); }
  check("gh が失敗したら投げる（握りつぶさない）", err.includes("gh が落ちた"), err);
}
check("oneLine：空白をまとめて 150 字で切る・無ければ空", W.oneLine("a  \n b") === "a b" && W.oneLine("x".repeat(200)).length === 150 && W.oneLine(undefined) === "");

// ---- diff
{
  const it = (key: string, user: string, line = key) => ({ key, user, line });
  const first = { state: "open｜t｜1", items: [it("c1", "a")] };
  const seen = new Set(["c1"]);
  check("変化なし：空", W.diff(first, { state: "open｜t｜1", items: [it("c1", "a")] }, seen).length === 0);
  check("状態が変われば「状態｜前 → 今」", W.diff(first, { state: "merged｜t｜1", items: [it("c1", "a")] }, seen).join() === "状態｜open｜t｜1 → merged｜t｜1");
  check("題名・本文の長さの変化も状態の変化として拾う", W.diff(first, { state: "open｜t2｜1", items: [it("c1", "a")] }, seen).length === 1 && W.diff(first, { state: "open｜t｜9", items: [it("c1", "a")] }, seen).length === 1);
  check("新しいものは行を出す（見たものは出さない）", W.diff(first, { state: first.state, items: [it("c1", "a"), it("c2", "b", "行2")] }, seen).join() === "行2");
  check("コメントを書き換えると key が変わり、新しいものとして出る", W.diff(first, { state: first.state, items: [it("c1:new", "a", "書き換え")] }, seen).join() === "書き換え");
  const now = { state: "closed｜t｜1", items: [it("c2", "b", "行2"), it("c3", "me", "行3")] };
  check("by：その人のものだけ出す・状態の変化は by に関係なく出す", W.diff(first, now, seen, "me").join() === "状態｜open｜t｜1 → closed｜t｜1,行3");
  check("by なしは全員", W.diff(first, { ...now, state: first.state }, seen).join() === "行2,行3");
  check("diff は seen を変えない（更新は呼ぶ側）", seen.size === 1 && seen.has("c1"));
}

// ---- watch：待ちは偽物（本当には待たない）
async function runWatch(worlds: (World | Error)[], by?: string, every = 2) {
  let i = -1;
  // snapshot 1 回ぶん（Issue なら gh は 2 回呼ばれる）につき world を 1 つ進める
  const gh = async (path: string) => {
    if (/\/issues\/\d+$/.test(path)) i = Math.min(i + 1, worlds.length - 1);
    const w = worlds[i];
    if (w instanceof Error) throw w;
    if (/\/issues\/\d+$/.test(path)) return w.issue;
    if (/\/issues\/\d+\/comments$/.test(path)) return w.comments ?? [];
    throw new Error(path);
  };
  const log: string[] = [], err: string[] = [], slept: number[] = [];
  let guard = 0;
  const sleep = async (ms: number) => { slept.push(ms); if (++guard > 20) throw new Error("止まらない"); };
  let thrown = "";
  try { await W.watch([{ repo: "o/r", num: "5" }], by, every, { gh, sleep, log: (s: string) => log.push(s), err: (s: string) => err.push(s) }); } catch (e) { thrown = String(e); }
  return { log, err, slept, thrown };
}
const base: World = { issue: { state: "open", title: "t", body: "" }, comments: [cm(1, "a", "c1")] };
const closedW: World = { ...base, issue: { state: "closed", title: "t", body: "" } };
const withB = { ...base, comments: [cm(1, "a", "c1"), cm(2, "b", "他人")] };
{
  const r = await runWatch([base, base, base, { ...base, comments: [cm(1, "a", "c1"), cm(2, "b", "新しい")] }]);
  check("始めに「見張り開始」の行（種類・間隔つき）", r.log[0] === "見張り開始：o/r#5（Issue）（書き込みと状態の変化。2 分ごと）", r.log);
  check("変化がなければ間隔（分 × 60 秒）で待って読み直し続け、変化が出たら「…に変化：」と行を出して戻る", r.slept.length === 3 && r.slept.every((m) => m === 120_000) && r.log.slice(1).join("|") === "o/r#5（Issue）に変化：|コメント｜b｜https://x/c2｜新しい" && r.err.length === 0 && r.thrown === "", r);
  const r2 = await runWatch([base, withB, withB, { ...withB, comments: [...withB.comments!, cm(3, "me", "自分")] }], "me", 1);
  check("by：他人の書き込みでは戻らず、その人の書き込みで戻る・開始の行に人が出る・間隔 1 分", r2.log[0] === "見張り開始：o/r#5（Issue）（me の書き込みと状態の変化。1 分ごと）" && r2.log.slice(1).join("|") === "o/r#5（Issue）に変化：|コメント｜me｜https://x/c3｜自分" && r2.slept.length === 3 && r2.slept[0] === 60_000, r2);
  const r3 = await runWatch([base, closedW], "me");
  check("by があっても、状態の変化は拾う", r3.log.slice(1).join("|") === "o/r#5（Issue）に変化：|状態｜open｜t｜0 → closed｜t｜0", r3);
  const r4 = await runWatch([base, withB, { ...withB, issue: closedW.issue }], "me");
  check("by：他人の古い書き込みは、のちの状態変化でも出さない", r4.log.slice(1).join("|") === "o/r#5（Issue）に変化：|状態｜open｜t｜0 → closed｜t｜0", r4);
}
{
  const r = await runWatch([base, new Error("ネットワークが切れた\n ".repeat(30)), base, closedW]);
  check("途中で読めなかったら、理由を（1 行・150 字まで）標準エラーに出して次の回に回す（落ちない）", r.err.length === 1 && r.err[0].startsWith("読めなかった（次で再試行）：o/r#5：Error: ネットワークが切れた") && !r.err[0].includes("\n") && r.err[0].length === "読めなかった（次で再試行）：o/r#5：".length + 150 && r.slept.length === 3 && r.log.at(-1)!.startsWith("状態｜") && r.thrown === "", r);
  const f = await runWatch([new Error("最初から読めない")]);
  check("最初の 1 回が読めなければ投げる（見張りを始めない）", f.thrown.includes("最初から読めない") && f.log.length === 0 && f.slept.length === 0, f);
}
{
  const saved = console.error;
  const errs: string[] = [];
  console.error = (s: string) => errs.push(s);
  const noWatch = { gh: async () => ({}), sleep: async () => { throw new Error("見張りを始めてしまった"); }, log: () => {}, err: () => {} };
  const code = await W.main([], noWatch).catch(() => -1);
  const code2 = await W.main(["o/r"], noWatch).catch(() => -1);
  console.error = saved;
  check("引数が足りなければ使い方を出して終了コード 2（見張りを始めない）", code === 2 && code2 === 2 && errs.length === 2 && errs[0].startsWith("使い方: gh-watch"), { code, code2, errs });
}
{
  // --by me は、gh api user のログイン名に置き換える（引数の確かめのあと。gh と待ちは偽物）
  const log: string[] = [], calls: string[] = [];
  let step = 0;
  const gh = async (path: string) => {
    calls.push(path);
    if (path === "user") return { login: "me" };
    if (path.endsWith("/issues/5")) return base.issue;
    if (path.endsWith("/issues/5/comments")) return step++ < 1 ? base.comments : [...base.comments!, cm(3, "me", "自分"), cm(4, "b", "他人")];
    throw new Error(path);
  };
  const code = await W.main(["o/r", "5", "--by", "me", "--every", "1"], { gh, sleep: async () => {}, log: (s: string) => log.push(s), err: () => {} });
  check("--by me：gh のログイン名に置き換え、その人の書き込みだけで戻る（開始の行にも名前）・終了コード 0", code === 0 && calls[0] === "user" && log[0] === "見張り開始：o/r#5（Issue）（me の書き込みと状態の変化。1 分ごと）" && log.slice(1).join("|") === "o/r#5（Issue）に変化：|コメント｜me｜https://x/c3｜自分", { code, calls, log });
  const calls2: string[] = [];
  const saved = console.error;
  console.error = () => {};
  const code2 = await W.main(["", "5", "--by", "me"], { gh: async (p: string) => { calls2.push(p); return {}; }, sleep: async () => { throw new Error("見張りを始めてしまった"); }, log: () => {}, err: () => {} }).catch(() => -1);
  console.error = saved;
  check("--by me でも、引数が足りなければ gh を呼ばずに断る", code2 === 2 && calls2.length === 0, { code2, calls2 });
}
// ---- 複数を 1 本で見張る
// 対象ごとに world の列を持つ偽の gh。対象の snapshot を読むたびに、その対象の列を 1 つ進める（Error なら、その回は読めない）
function multiGh(worlds: Record<string, (World | Error)[]>) {
  const idx: Record<string, number> = {};
  const calls: string[] = [];
  const gh = async (path: string) => {
    calls.push(path);
    const m = /^repos\/([^/]+\/[^/]+)\/(issues|pulls)\/(\d+)(\/comments|\/reviews)?$/.exec(path);
    if (!m) throw new Error(`知らない path ${path}`);
    const key = `${m[1]}#${m[3]}`;
    const list = worlds[key];
    if (!list) throw new Error(`知らない対象 ${key}`);
    if (m[2] === "issues" && !m[4]) idx[key] = Math.min((idx[key] ?? -1) + 1, list.length - 1);
    const w = list[idx[key]];
    if (w instanceof Error) throw w;
    if (m[2] === "issues") return m[4] ? w.comments ?? [] : w.issue;
    if (!m[4]) return w.pr;
    return m[4] === "/reviews" ? w.reviews ?? [] : w.lineComments ?? [];
  };
  return { gh, calls };
}
async function runMulti(targets: [string, string][], worlds: Record<string, (World | Error)[]>, by?: string, every = 2) {
  const f = multiGh(worlds);
  const log: string[] = [], err: string[] = [], slept: number[] = [];
  let guard = 0;
  const sleep = async (ms: number) => { slept.push(ms); if (++guard > 20) throw new Error("止まらない"); };
  let thrown = "";
  try { await W.watch(targets.map(([repo, num]) => ({ repo, num })), by, every, { gh: f.gh, sleep, log: (s: string) => log.push(s), err: (s: string) => err.push(s) }); } catch (e) { thrown = String(e); }
  return { log, err, slept, thrown, calls: f.calls };
}
const prW = (state = "open", extra: Partial<World> = {}): World => ({ issue: { state: "open", title: "P", body: "", pull_request: {} }, pr: { state, merged: false }, ...extra });
const issW = (comments: any[] = [cm(1, "a", "c1")], state = "open"): World => ({ issue: { state, title: "I", body: "" }, comments });
const T2: [string, string][] = [["o/r", "5"], ["o/r", "6"]];
{
  // 混在・1 つだけ変化
  const r = await runMulti(T2, { "o/r#5": [issW(), issW(), issW([cm(1, "a", "c1"), cm(2, "b", "新しい")])], "o/r#6": [prW(), prW(), prW()] });
  check("混在：始めの行に全部を種類つきで出し、間隔は既定の 2 分", r.log[0] === "見張り開始：o/r#5（Issue）、o/r#6（PR）（書き込みと状態の変化。2 分ごと）", r.log);
  check("1 つだけ変化：その 1 つの見出し（種類つき）と行だけを出して戻る", r.log.slice(1).join("|") === "o/r#5（Issue）に変化：|コメント｜b｜https://x/c2｜新しい" && r.slept.length === 2 && r.thrown === "", r);
  check("始めに全部を順に読む（引数の順。Issue の 2 回のあとに PR を issues・pulls・comments の順で）", r.calls.slice(0, 5).join() === "repos/o/r/issues/5,repos/o/r/issues/5/comments,repos/o/r/issues/6,repos/o/r/pulls/6,repos/o/r/issues/6/comments", r.calls);
}
{
  // 2 つ同時に変化：全部出す（順は引数の順）
  const r = await runMulti(T2, { "o/r#5": [issW(), issW([cm(1, "a", "c1"), cm(2, "b", "X")])], "o/r#6": [prW(), prW("closed")] });
  check("2 つ同時に変化：両方の見出しと行を、引数の順に出す", r.log.slice(1).join("|") === "o/r#5（Issue）に変化：|コメント｜b｜https://x/c2｜X|o/r#6（PR）に変化：|状態｜open｜P｜0 → closed｜P｜0", r);
}
{
  const r2 =await runMulti(T2, { "o/r#5": [issW(), issW(), issW([cm(1, "a", "c1"), cm(2, "b", "あと")])], "o/r#6": [issW(), issW([cm(1, "a", "c1"), cm(8, "x", "他人")]), issW([cm(1, "a", "c1"), cm(8, "x", "他人")])] }, "b");
  check("by は全部に効く（他人の書き込みでは戻らず、その人の書き込みで戻る）", r2.log.slice(1).join("|") === "o/r#5（Issue）に変化：|コメント｜b｜https://x/c2｜あと" && r2.slept.length === 2, r2);
}
{
  // 1 つが途中で読めない：ほかは拾える
  const r = await runMulti(T2, { "o/r#5": [issW(), new Error("5 だけ落ちた"), issW()], "o/r#6": [issW(), issW([cm(1, "a", "c1"), cm(9, "b", "6 の新着")])] });
  check("1 つが途中で読めなくても、どれかを標準エラーに出して、同じ回に残りを読み、変化を拾う。終わるときは読めなかったものを「未確認」と出す（落ちない）", r.err.length === 1 && r.err[0] === "読めなかった（次で再試行）：o/r#5：Error: 5 だけ落ちた" && r.log.slice(1).join("|") === "o/r#6（Issue）に変化：|コメント｜b｜https://x/c9｜6 の新着|o/r#5：読めなかった（変化は未確認）" && r.slept.length === 1 && r.thrown === "", r);
  const r2 = await runMulti(T2, { "o/r#5": [issW(), new Error("落ちた"), issW(), issW([cm(1, "a", "c1"), cm(3, "b", "戻った")])], "o/r#6": [issW()] });
  check("読めなかった 1 つは次の回に再試行され、読めればその回の変化を拾う（読めなかった回が変化なしなら「未確認」は出ない）", r2.err.length === 1 && r2.slept.length === 3 && r2.log.slice(1).join("|") === "o/r#5（Issue）に変化：|コメント｜b｜https://x/c3｜戻った" && !r2.log.some((l) => l.includes("未確認")), r2);
  const f = await runMulti(T2, { "o/r#5": [issW()], "o/r#6": [new Error("6 が最初から読めない")] });
  check("最初に 1 つでも読めなければ、どれかを付けて投げる（見張りを始めない）", f.thrown.includes("o/r#6 が読めない") && f.thrown.includes("6 が最初から読めない") && f.log.length === 0 && f.slept.length === 0, f);
}
{
  // 引数
  const saved = console.error;
  const errs: string[] = [];
  console.error = (s: string) => errs.push(s);
  const calls: string[] = [];
  // 誤りを断らず見張りを始めてしまったときも、試験が止まらず（待ちが何度も呼ばれたら投げて）落ちるようにする
  let slept = 0;
  const deps = { gh: async (p: string) => { calls.push(p); return {}; }, sleep: async () => { if (++slept > 3) throw new Error("止まらない"); }, log: () => {}, err: () => {} };
  const run = async (a: string[]) => { try { return await W.main(a, deps); } catch { return -1; } };
  const bads: Record<string, string[]> = {
    "数が奇数": ["o/r", "5", "o/r"],
    "repo に / が無い": ["o/r", "5", "x", "6"],
    "repo の片側が空": ["o/", "5"],
    "番号が数字でない": ["o/r", "5", "o/r", "abc"],
    "番号が 0": ["o/r", "0"],
    "番号が負": ["o/r", "-3"],
    "番号が小数": ["o/r", "1.5"],
    "番号の頭が 0": ["o/r", "05"],
    "--every が数でない": ["o/r", "5", "--every", "x"],
    "--every が 0": ["o/r", "5", "--every", "0"],
    "--by に値が無い": ["o/r", "5", "--by"],
    "--by が空": ["o/r", "5", "--by", ""],
    "知らないオプション": ["o/r", "5", "--foo"],
    "対象が無い（オプションだけ）": ["--by", "me"],
  };
  const codes: Record<string, number> = {};
  for (const [name, a] of Object.entries(bads)) codes[name] = await run(a);
  console.error = saved;
  check("引数の誤りは、使い方を出して終了コード 2・gh は呼ばない（何も見張らない）", Object.values(codes).every((c) => c === 2) && errs.length === Object.keys(bads).length && errs.every((e) => e.startsWith("使い方: gh-watch")) && calls.length === 0, { codes, errs, calls });
  check("使い方に、複数の書き方が出る", errs[0].includes("[<owner/repo> <番号> ...]"), errs[0]);
}
{
  // オプションの位置
  const p = W.parseArgs(["o/r", "5", "--by", "me", "o/r", "6", "x/y", "7", "--every", "4"]);
  check("オプションは対象の間にあってもよい", p && p.targets.map((t: any) => `${t.repo}#${t.num}`).join() === "o/r#5,o/r#6,x/y#7" && p.by === "me" && p.every === 4, p);
}
{
  // gh が戻らないとき：上限で止めて投げる（本物の gh は呼ばない。bun を子にするだけ）
  const slow = W.ghCmd(["bun", "-e", "await Bun.sleep(60000)"], 300)("x");
  const r = await Promise.race([slow.then(() => "戻った", (e: unknown) => `投げた：${String(e)}`), Bun.sleep(5000).then(() => "止まらない")]);
  check("戻らない gh は、上限で止めて「秒で戻らない」と投げる（全部の見張りが止まらない）", r.startsWith("投げた：") && r.includes("秒で戻らない"), r);
}
{
  // 既定の間隔
  const counts = [1, 2, 6, 7, 9, 10, 30];
  check("既定の間隔：max(2, ceil(本数/3))（1〜6 本は 2 分・7 本は 3 分・10 本は 4 分・30 本は 10 分）", counts.map((n) => W.everyFor(n)).join() === "2,2,2,3,3,4,10", counts.map((n) => W.everyFor(n)));
  check("--every は、本数による下限より短くしない（長い値はそのまま）", W.everyFor(7, 1) === 3 && W.everyFor(1, 1) === 1 && W.everyFor(1, 5) === 5 && W.everyFor(30, 20) === 20 && W.everyFor(1, 1e-9) === 1, [W.everyFor(7, 1), W.everyFor(1, 1), W.everyFor(1, 5), W.everyFor(30, 20), W.everyFor(1, 1e-9)]);
  const slept: number[] = [];
  const run = async (n: number, extra: string[] = []) => {
    const w: Record<string, World[]> = {};
    const a: string[] = [];
    for (let i = 1; i <= n; i++) { w[`o/r#${i}`] = [issW(), issW([cm(1, "a", "c1"), cm(2, "b", "x")])]; a.push("o/r", String(i)); }
    const log: string[] = [];
    slept.length = 0;
    await W.main([...a, ...extra], { gh: multiGh(w).gh, sleep: async (ms: number) => { slept.push(ms); }, log: (s: string) => log.push(s), err: () => {} });
    return log;
  };
  const l7 = await run(7);
  check("本数が多いと、既定の間隔が延び、始めの行にも実際の間隔が出る（7 本 → 3 分）", slept[0] === 180_000 && l7[0].endsWith("（書き込みと状態の変化。3 分ごと）") && l7[0].startsWith("見張り開始：o/r#1（Issue）、o/r#2（Issue）"), { slept, l7: l7[0] });
  const l7e = await run(7, ["--every", "1"]);
  check("--every を付けても、本数による下限より短くしない（7 本・--every 1 → 3 分。始めの行も 3 分）", slept[0] === 180_000 && l7e[0].endsWith("3 分ごと）"), { slept, l7e: l7e[0] });
  await run(7, ["--every", "5"]);
  check("下限より長い --every はそのまま（7 本・--every 5 → 5 分）", slept[0] === 300_000, slept);
  await run(1);
  check("1 つだけの従来の使い方：間隔は 2 分のまま", slept[0] === 120_000, slept);
}
{
  // 1 つだけの従来の使い方（main から。--by me・PR）
  const log: string[] = [];
  const f = multiGh({ "o/r#8": [prW("open", { reviews: [], comments: [] }), prW("open", { reviews: [rv(7, "me", "APPROVED", "良い")] })] });
  const code = await W.main(["o/r", "8", "--by", "me"], { gh: async (p: string) => (p === "user" ? { login: "me" } : f.gh(p)), sleep: async () => {}, log: (s: string) => log.push(s), err: () => {} });
  check("1 つだけ（PR・--by me）：従来の呼び方のまま動き、見出しに種類が付く", code === 0 && log.join("|") === "見張り開始：o/r#8（PR）（me の書き込みと状態の変化。2 分ごと）|o/r#8（PR）に変化：|レビュー（APPROVED）｜me｜https://x/r7｜良い", { code, log });
}
console.log(bad ? `NG ${bad} 件 / ${n}` : `全部 ok（${n} 件）`);
// 全部の試験を 1 回で流す（bun test）とき、process.exit は試験の流れごと終わらせる（失敗があっても終了コード 0 になる）。落ちたものがあれば例外で知らせる
if (bad) throw new Error(`github-watch：NG ${bad} 件`);
