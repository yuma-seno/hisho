// 利用枠（lib/app/session.ts の refreshUsage）：入っている（preflight が ok の）実行体ごとに driver.usage から取る。会話の有無は見ない。
// 実行体が渡した window をそのまま画面へ渡す（Claude 専用の形に組み替えない）。driver は偽物を登録して確かめる（同じプロセスのほかの試験に触れないよう、毎回すべて ng に戻す）。
import { beforeEach, describe, expect, test } from "bun:test";

const S = await import("../lib/app/session.ts");
const SP = await import("../lib/app/spend.ts");

type Usage = () => Promise<any>;
const IDS = ["claude-code", "antigravity", "codex", "no-quota"];
// 実行体（driver）。usage を渡さなければ「口を持たない実行体」で、quota がその理由（notyet・never）
const reg = (id: string, o: { usage?: Usage; quota?: "notyet" | "never"; ok?: boolean } = {}) =>
  S.registerDriver(
    {
      id,
      label: id,
      ...(o.quota ? { quota: o.quota } : {}),
      ...(o.usage ? { usage: o.usage } : {}),
      capabilities: { model: "actual", subagents: "separated", permission: "interactive", usage: { tokens: true, cost: false }, gaps: { usage: { by: "cli", text: "金額を出さない" } } },
      preflight: () => (o.ok === false ? { ok: false, message: "無い" } : { ok: true }),
      checkDef: () => null,
      hasConversation: () => false,
    } as any,
    {} as any,
  );
beforeEach(() => {
  for (const id of IDS) reg(id, { ok: false });
  SP._reset();
});
const five = (n: number) => ({ windows: [{ id: "five_hour", usedPercent: n, resetsAt: null }] });
const runtimeOf = (id: string) => S.usage?.runtimes?.find((r) => r.runtime === id);

describe("利用枠（refreshUsage）", () => {
  test("会話が 1 つも無くても、入っている実行体の枠を取り、yes で出す。口を持たない実行体は理由つき（reports）で載せる", async () => {
    reg("codex", { usage: async () => five(12) });
    reg("antigravity", { usage: async () => five(56) });
    reg("claude-code", { usage: async () => null }); // 会話が無いと取れない（Claude Code）
    reg("no-quota", { quota: "never" });
    await S.refreshUsage(true);
    expect(runtimeOf("codex")).toEqual({ runtime: "codex", reports: "yes", windows: five(12).windows });
    expect(runtimeOf("antigravity")).toEqual({ runtime: "antigravity", reports: "yes", windows: five(56).windows });
    expect(runtimeOf("claude-code")).toEqual({ runtime: "claude-code", reports: "notyet", windows: [] });
    expect(runtimeOf("no-quota")).toEqual({ runtime: "no-quota", reports: "never", windows: [] });
  });

  test("preflight が ng の実行体は runtimes に載せない", async () => {
    reg("codex", { usage: async () => five(12), ok: false });
    reg("antigravity", { usage: async () => five(56) });
    await S.refreshUsage(true);
    expect(S.usage?.runtimes?.map((r) => r.runtime)).toEqual(["antigravity"]);
  });

  test("前からの形（windows・runtime）には秘書の実行体の分が入る。秘書がいなければ既定の実行体（claude-code）", async () => {
    reg("claude-code", { usage: async () => five(12) });
    reg("codex", { usage: async () => five(99) });
    await S.refreshUsage(true);
    expect(S.usage?.runtime).toBe("claude-code");
    expect(S.usage?.windows).toEqual(five(12).windows);
  });

  test("実行体が渡した window を、その id・label・割合のまま画面へ渡す（Claude の枠に組み替えない）", async () => {
    reg("claude-code", { usage: async () => ({ windows: [{ id: "monthly", label: "今月", usedPercent: 30, resetsAt: null }] }) });
    await S.refreshUsage(true);
    expect(S.usage?.windows).toEqual([{ id: "monthly", label: "今月", usedPercent: 30, resetsAt: null }]);
    expect(S.usage?.error).toBeUndefined();
  });

  test("取得が unavailable を返したら、yes に error を添える（枠は空）", async () => {
    reg("codex", { usage: async () => ({ windows: [], unavailable: "ログインが切れている" }) });
    await S.refreshUsage(true);
    expect(runtimeOf("codex")).toEqual({ runtime: "codex", reports: "yes", windows: [], error: "ログインが切れている" });
  });

  test("取得が例外のときは、前に取れた値を残して error を添える", async () => {
    let fail = false;
    reg("codex", { usage: async () => (fail ? Promise.reject(new Error("落ちた")) : five(12)) });
    await S.refreshUsage(true);
    fail = true;
    await S.refreshUsage(true);
    expect(runtimeOf("codex")).toEqual({ runtime: "codex", reports: "yes", windows: five(12).windows, error: expect.stringContaining("落ちた") });
  });

  test("推移の控えは、会話の有無に依らず実行体ごとに残る（five_hour・seven_day の id の枠があるときだけ）", async () => {
    const both = (f: number, w: number) => ({ windows: [{ id: "five_hour", usedPercent: f, resetsAt: null }, { id: "seven_day", usedPercent: w, resetsAt: null }] });
    reg("claude-code", { usage: async () => both(12, 34) });
    reg("antigravity", { usage: async () => both(56, 78) });
    reg("codex", { usage: async () => ({ windows: [{ id: "monthly", usedPercent: 1, resetsAt: null }] }) });
    await S.refreshUsage(true);
    expect(SP._store().limits.map((l) => [l.runtime, l.f, l.w]).sort()).toEqual([
      ["antigravity", 56, 78],
      ["claude-code", 12, 34],
    ]);
  });

  test("前の取得が終わらないうちは、重ねて取らない（実行中の取得を待つ）", async () => {
    let calls = 0;
    let release!: () => void;
    reg("codex", { usage: () => (calls++, new Promise((r) => (release = () => r(five(1))))) });
    const a = S.refreshUsage(true);
    const b = S.refreshUsage(true);
    release();
    await Promise.all([a, b]);
    expect(calls).toBe(1);
  });

  test("画面の文の判定（canReportQuota）は、入っている実行体のうち口を持つものがあるか", () => {
    reg("no-quota", { quota: "notyet" });
    expect(S.canReportQuota()).toBe(false);
    reg("codex", { usage: async () => five(1) });
    expect(S.canReportQuota()).toBe(true);
    reg("codex", { usage: async () => five(1), ok: false });
    expect(S.canReportQuota()).toBe(false);
  });
});
