// 使用量の控え（lib/app/spend.ts）の recordUsage：累計（cumulative）と、ターンごとの分（差分）の数え方と、実行体ごとの分かれ。置き場所は一時フォルダ
import { afterAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const root = mkdtempSync(join(tmpdir(), "aw-spend-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
process.env.HISHO_WORKSPACE = root; // 条件なしの代入（本物のワークスペースへ控えを書かないため）
mkdirSync(join(root, "data"), { recursive: true });
const { DATA } = await import("../lib/app/paths.ts");
if (!resolve(DATA).startsWith(resolve(tmpdir()))) throw new Error(`置き場所が一時フォルダでない（本物に書くので止める）: ${DATA}`);
const S = await import("../lib/app/spend.ts");
const { DEFAULT_RUNTIME } = await import("../lib/app/paths.ts");

const u = (input: number, cumulative: boolean, model = "m") => ({ cumulative, byModel: { [model]: { input, output: 0, cacheRead: 0, cacheWrite: 0, cost: input / 100 } } });
const NOW = new Date("2026-11-23T10:00:00");
// 実行体の表示名。spend.ts は adapters（実行体）を読めないので、web 層が driverOf の label から作って渡す。試験では同じ形をここで作る
const LABELS: Record<string, string> = { "claude-code": "Claude Code", antigravity: "Antigravity", codex: "Codex" };
const labels = (id: string) => LABELS[id] ?? id;
// primary は、画面が「いま」の枠として出している実行体（session.ts の usage.runtime）
const detail = (primary?: string, now = NOW) => S.spendDetail(labels, primary, now);
// 今日・その実行体の入力トークン（試験は 1 エージェントだけなので、実行体ごとの合計がそのままエージェントの分）
const total = (runtime = DEFAULT_RUNTIME) => S.spendByRuntime(NOW).find((x) => x.runtime === runtime)?.day.input ?? 0;

describe("使用量の控え（recordUsage）", () => {
  test("累計：新しく始めた会話は最初から足し、再開した会話は最初の累計を起点にするだけ。次からは差だけ足す。減ったら数え直しとみて、今の値をそのまま足す", () => {
    S._reset();
    S.recordUsage("a", DEFAULT_RUNTIME, "s1", u(100, true), true, NOW);
    expect(total()).toBe(100);
    S.recordUsage("a", DEFAULT_RUNTIME, "s1", u(130, true), true, NOW);
    expect(total()).toBe(130); // 差の 30 だけ
    S.recordUsage("a", DEFAULT_RUNTIME, "s1", u(20, true), true, NOW);
    expect(total()).toBe(150); // 減った：20 をそのまま足す
    S.recordUsage("a", DEFAULT_RUNTIME, "s2", u(500, true), false, NOW); // 再開した会話の最初：起点だけ
    expect(total()).toBe(150);
    S.recordUsage("a", DEFAULT_RUNTIME, "s2", u(520, true), false, NOW);
    expect(total()).toBe(170);
  });

  test("差分（cumulative が false）：渡された分をそのまま足し、会話ごとの控え（seen）は作らない。再開した会話でも最初から足す", () => {
    S._reset();
    S.recordUsage("a", DEFAULT_RUNTIME, "s1", u(40, false), false, NOW);
    S.recordUsage("a", DEFAULT_RUNTIME, "s1", u(40, false), false, NOW);
    expect(total()).toBe(80);
    expect(S._store().seen).toEqual({});
  });

  test("全部 0 の結果と、会話 ID のない結果は、見なかったことにする（起点を 0 にしないため）", () => {
    S._reset();
    S.recordUsage("a", DEFAULT_RUNTIME, "s1", u(0, true), true, NOW);
    S.recordUsage("a", DEFAULT_RUNTIME, "", u(10, true), true, NOW);
    expect(S._store().seen).toEqual({});
    expect(total()).toBe(0);
    S.recordUsage("a", DEFAULT_RUNTIME, "s1", u(50, true), false, NOW); // 0 を起点にしていないので、ここが再開の最初（起点だけ）
    expect(total()).toBe(0);
  });

  // 実機の Antigravity（agy 1.5.30）で測った形：result.usage は会話ごとの累計で、プロセスを閉じて `--conversation` で再開しても続きから増える
  // （4 ターンで 400/800/1200/1600。docs/dev/verification/antigravity.md の確認 9）。再開を挟んでも、足すのは増えた分だけ
  test("Antigravity の累計（会話ごと・再開しても続く）でも、足すのは増えた分だけ", () => {
    S._reset();
    const agy = (input: number) => ({ cumulative: true, byModel: { antigravity: { input, output: input / 20, cacheRead: input * 2, cacheWrite: 0 } } });
    S.recordUsage("a", "antigravity", "s1", agy(400), true, NOW); // 新しい会話の 1 ターン目：そのまま足す
    expect(total("antigravity")).toBe(400);
    S.recordUsage("a", "antigravity", "s1", agy(800), true, NOW); // 同じプロセスの 2 ターン目：差の 400
    expect(total("antigravity")).toBe(800);
    S.recordUsage("a", "antigravity", "s1", agy(1200), false, NOW); // 閉じて再開した 3 ターン目：累計は続く。差の 400
    expect(total("antigravity")).toBe(1200);
    S.recordUsage("a", "antigravity", "s1", agy(1600), false, NOW);
    expect(total("antigravity")).toBe(1600);
  });
});

describe("実行体ごとの分かれ", () => {
  test("実行体が違えば、同じエージェントの分でも別に足す（控えの鍵はエージェント名と実行体）", () => {
    S._reset();
    S.recordUsage("a", "claude-code", "s1", u(100, false), false, NOW);
    S.recordUsage("a", "codex", "s2", u(30, false), false, NOW);
    expect(S.spendByRuntime(NOW).map((x) => [x.runtime, x.day.input])).toEqual([
      ["claude-code", 100],
      ["codex", 30],
    ]);
    // 控え（spend.json）にも、実行体ごとの鍵で載る
    expect(Object.keys(S._store().days[S.dayOf(NOW)]).sort()).toEqual(["a\u0000claude-code", "a\u0000codex"]);
    // 画面（エージェントごと）は、同じエージェントの実行体をまとめる
    expect(detail().rows.map((r) => [r.agent, r.d7.input])).toEqual([["a", 130]]);
  });

  // 使用量のダイアログで実行体を選ぶと、「いま」のエージェントの行をその実行体の分だけで出す。行の合計（h1・h24・d7）は
  // 実行体をまたいだ合計なので、絞るにはエージェント×実行体の重みが要る（#313 の試作で足りないと言われた分）
  test("エージェント×実行体の重み（rows[].byRuntime）と、実行体の表示名（runtimeLabels）を返す", () => {
    S._reset();
    const tok = (input: number) => ({ cumulative: false, byModel: { gpt: { input, output: 0, cacheRead: 0, cacheWrite: 0 } } }); // 金額を出さない実行体
    S.recordUsage("a", "claude-code", "s1", { cumulative: false, byModel: { m: { input: 100, output: 0, cacheRead: 0, cacheWrite: 0, cost: 2000 } } }, false, NOW);
    S.recordUsage("a", "codex", "s2", tok(1000), false, NOW);
    S.recordUsage("b", "codex", "s3", tok(500), false, NOW);
    const d = detail();
    const a = d.rows.find((r) => r.agent === "a")!;
    // 重みは weightOf と同じ（金額を出す実行体は金額、出さない実行体はトークン数）。期間ごとに分ける
    expect(a.byRuntime).toEqual({
      "claude-code": { h1: 2000, h24: 2000, d7: 2000 },
      codex: { h1: 1000, h24: 1000, d7: 1000 },
    });
    expect(d.rows.find((r) => r.agent === "b")!.byRuntime).toEqual({ codex: { h1: 500, h24: 500, d7: 500 } });
    // 画面は id ではなくこの札を出す（実行体の名前を画面に直書きしない）
    expect(d.runtimeLabels).toEqual({ "claude-code": "Claude Code", codex: "Codex" });
    // 表示名の分からない実行体（もう無い実行体の控え）は id のまま
    S.recordUsage("c", "retired", "s4", tok(10), false, NOW);
    expect(detail().runtimeLabels.retired).toBe("retired");
  });

  test("直近 1 時間は、その幅のきざみだけを実行体ごとに足す", () => {
    S._reset();
    S.recordUsage("a", "codex", "s1", u(10, false), false, NOW);
    S.recordUsage("a", "codex", "s1", u(20, false), false, new Date(NOW.getTime() - 3 * 3600_000)); // 3 時間前：今日には入るが、直近 1 時間には入らない
    const codex = () => S.spendByRuntime(NOW).find((x) => x.runtime === "codex")!;
    expect(codex().day.input).toBe(30);
    expect(codex().hour.input).toBe(10);
  });

  test("前の形の控え（実行体のない鍵）は、既定の実行体の分として読む", () => {
    S._reset({ days: { [S.dayOf(NOW)]: { a: { cost: 1, input: 77, output: 0, cacheRead: 0, cacheWrite: 0 } } } });
    expect(S.spendByRuntime(NOW)).toEqual([{ runtime: DEFAULT_RUNTIME, day: { input: 77, output: 0, cacheRead: 0, cacheWrite: 0 }, hour: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 } }]);
    expect(detail().rows.map((r) => r.agent)).toEqual(["a"]);
  });

  test("実行体ごとの合計に金額（cost）は入らない", () => {
    S._reset();
    S.recordUsage("a", "codex", "s1", u(100, false), false, NOW);
    expect(Object.keys(S.spendByRuntime(NOW)[0].day)).toEqual(["input", "output", "cacheRead", "cacheWrite"]);
  });

  test("利用枠は、控えた最後の割合を返す（まだ取れていなければ null）。実行体ごとに控え、前の形（実行体のない控え）は既定の実行体の分として読む", () => {
    S._reset();
    expect(S.lastLimits()).toBeNull();
    S.recordLimits("claude-code", 12, null, NOW);
    expect(S.lastLimits()).toEqual({ at: NOW.toISOString(), runtime: "claude-code", fiveHour: 12, weekly: null });
    // 前の形の控え（runtime が無い）は既定の実行体の分として読む（前の版が書いた控えも、そのまま読める）
    S._reset({ limits: [{ at: NOW.toISOString(), f: 10, w: 20 }] });
    expect(S.lastLimits()).toEqual({ at: NOW.toISOString(), runtime: DEFAULT_RUNTIME, fiveHour: 10, weekly: 20 });
    expect(detail().limits).toEqual([{ at: NOW.toISOString(), runtime: DEFAULT_RUNTIME, f: 10, w: 20 }]);
  });

  test("利用枠は実行体ごとに控える（同じ値でも、その実行体の前の控えから 30 分たてば控える。別の実行体の控えとは混ぜない）", () => {
    S._reset();
    const later = new Date(NOW.getTime() + 10 * 60_000);
    S.recordLimits("claude-code", 12, 34, NOW);
    S.recordLimits("antigravity", 50, 60, later); // 別の実行体の分：控える
    S.recordLimits("claude-code", 12, 34, later); // 同じ実行体・同じ値・30 分以内：控えない
    expect(S._store().limits.map((l) => [l.runtime, l.f, l.w])).toEqual([
      ["claude-code", 12, 34],
      ["antigravity", 50, 60],
    ]);
  });

  // 利用枠の線は画面に 1 本しかない。2 つの実行体の控えを 1 本につなぐと、12% → 50% → 12% と行き来する嘘の線になるので、
  // サーバーは「いま枠を出している実行体」の系列だけを limits で渡し、全実行体の分は limitsAll に分けて渡す（#330 のレビュー）
  test("利用枠の控えは、画面が出している実行体（primary）の系列だけを limits で返す。全実行体の分は limitsAll", () => {
    S._reset();
    S.recordLimits("claude-code", 12, 34, NOW);
    S.recordLimits("antigravity", 50, 60, new Date(NOW.getTime() + 10 * 60_000));
    expect(detail("claude-code").limits.map((l) => [l.runtime, l.f, l.w])).toEqual([["claude-code", 12, 34]]);
    expect(detail("antigravity").limits.map((l) => [l.runtime, l.f, l.w])).toEqual([["antigravity", 50, 60]]);
    // 全実行体の分は、古い順のまま（実行体ごとの線を描く画面が使う）
    expect(detail("claude-code").limitsAll.map((l) => [l.runtime, l.f, l.w])).toEqual([
      ["claude-code", 12, 34],
      ["antigravity", 50, 60],
    ]);
    // まだ何も取れていない（起動したばかりで primary が無い）ときは、最後に控えた実行体の系列＝前の版から続く 1 本の線
    expect(detail().limits.map((l) => l.runtime)).toEqual(["antigravity"]);
  });
});

describe("割合の重み（cost を出さない実行体）", () => {
  // Codex・Antigravity は金額を出さない（TurnUsage に cost が無い）。金額を捏造せず、トークンの量で重みを付ける
  const tokened = (input: number) => ({ cumulative: false, byModel: { gpt: { input, output: 0, cacheRead: 0, cacheWrite: 0 } } });
  const costed = (input: number, cost: number) => ({ cumulative: false, byModel: { m: { input, output: 0, cacheRead: 0, cacheWrite: 0, cost } } });

  test("cost のない実行体だけのエージェントも、トークン数で重みを付けて rows・by に出す（0 で消えない）", () => {
    S._reset();
    S.recordUsage("cx", "codex", "s1", tokened(1000), false, NOW);
    const d = detail();
    expect(d.rows.map((r) => [r.agent, r.d7.cost])).toEqual([["cx", 0]]); // 金額は足さない（捏造しない）
    expect(d.rows[0].d7.input).toBe(1000);
    expect(d.days.at(-1)!.by).toEqual({ cx: 1000 }); // 推移の棒もトークン数で積む
    expect(d.hours.at(-1)!.by).toEqual({ cx: 1000 });
  });

  // 「どのツールがどれだけ使ったか」を出すため、同じ合計を実行体ごとにも渡す（エージェントをまたいだ分）
  test("実行体ごと：同じ実行体の複数エージェントは 1 行にまとまり、推移の棒も byRuntime で実行体ごとに積める", () => {
    S._reset();
    S.recordUsage("a", "antigravity", "s1", tokened(600), false, NOW);
    S.recordUsage("b", "antigravity", "s2", tokened(400), false, NOW);
    S.recordUsage("c", "claude-code", "s3", tokened(500), false, NOW);
    const d = detail();
    // エージェントごとは 3 行のまま（今までどおり）
    expect(d.rows.map((r) => r.agent)).toEqual(["a", "c", "b"]);
    // 実行体ごとは 2 行。合計は同じで、内訳だけが実行体で分かれる
    expect(d.runtimeRows.map((r) => [r.runtime, r.d7.input, r.h24.input])).toEqual([
      ["antigravity", 1000, 1000],
      ["claude-code", 500, 500],
    ]);
    expect(d.days.at(-1)!.by).toEqual({ a: 600, b: 400, c: 500 });
    expect(d.days.at(-1)!.byRuntime).toEqual({ antigravity: 1000, "claude-code": 500 });
    expect(d.hours.at(-1)!.byRuntime).toEqual({ antigravity: 1000, "claude-code": 500 });
    // 実行体を選んだときの積み上げ棒は、実行体の中のエージェントごとの重み（#329）。期間の合計は rows[].byRuntime にあるが、
    // きざみごとの分はここにしか無い（2 つの実行体の控えを、エージェントの合計から按分すると嘘になる）
    expect(d.days.at(-1)!.byRuntimeAgent).toEqual({ antigravity: { a: 600, b: 400 }, "claude-code": { c: 500 } });
    expect(d.hours.at(-1)!.byRuntimeAgent).toEqual({ antigravity: { a: 600, b: 400 }, "claude-code": { c: 500 } });
  });

  test("cost を出す実行体は、今までどおり cost で重みを付ける（トークン数が多いだけでは重くならない）", () => {
    S._reset();
    S.recordUsage("cx", "codex", "s1", tokened(1000), false, NOW);
    S.recordUsage("cl", "claude-code", "s2", costed(100, 2000), false, NOW);
    const d = detail();
    expect(d.rows.map((r) => r.agent)).toEqual(["cl", "cx"]); // 2000（cost）> 1000（トークン）
    expect(d.rows.map((r) => r.runtimes)).toEqual([["claude-code"], ["codex"]]); // どちらの重みか（金額かトークンか）を行から分かるように、実行体も渡す
    expect(d.days.at(-1)!.by).toEqual({ cl: 2000, cx: 1000 });
  });
});
