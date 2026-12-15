// 利用枠（lib/app/session.ts の refreshUsage）：実行体ごとに 1 会話から取り、実行体が渡した window をそのまま画面へ渡す（Claude 専用の形に組み替えない）。
// 推移の控え（spend.ts の limits）には、five_hour・seven_day の id の枠があるときだけ、その実行体の分として割合を残す。
// 動いている会話が要るので、sessions（エージェント → 会話）に偽の会話を入れて確かめる。終わったら元に戻す（同じプロセスのほかの試験に触れない）
import { afterEach, describe, expect, test } from "bun:test";

const S = await import("../lib/app/session.ts");
const SP = await import("../lib/app/spend.ts");

const saved = new Map<string, unknown>();
const keep = (name: string) => {
  if (!saved.has(name)) saved.set(name, S.sessions.get(name));
};
afterEach(() => {
  for (const [name, sess] of saved) {
    if (sess) S.sessions.set(name, sess as any);
    else S.sessions.delete(name);
  }
  saved.clear();
});

// 会話を置く。runtime は、その会話を動かしている実行体（控えの runtime）。usage を渡さなければ「枠を持たない実行体」
const put = (name: string, runtime: string, usage?: () => Promise<any>, phase = "running") => {
  keep(name);
  S.sessions.set(name, { phase, rt: usage ? { usage } : {}, rec: { runtime } } as any);
};

describe("利用枠（refreshUsage）", () => {
  test("秘書の会話が起きていなければ、動いている会話から探す", () => {
    put("secretary", "codex", undefined, "idle");
    S.sessions.get("secretary")!.rt = null;
    put("bob", "claude-code", async () => ({ windows: [] }));
    expect(S.quotaSession()?.rt?.usage).toBeDefined();
  });

  // 実行体ごとに 1 会話（同じ実行体の複数会話は 1 つ。秘書の会話を優先）。利用枠を持たない実行体も、動いていれば一覧に載せる
  test("実行体ごとに 1 会話から取る。秘書の会話をその実行体の分として優先し、枠を持たない実行体は reports:false で載せる", async () => {
    put("secretary", "claude-code", async () => ({ windows: [{ id: "five_hour", usedPercent: 12, resetsAt: null }] }));
    put("bob", "claude-code", async () => ({ windows: [{ id: "five_hour", usedPercent: 99, resetsAt: null }] })); // 同じ実行体：使わない
    put("carol", "codex"); // 枠を持たない実行体
    await S.refreshUsage(true);
    expect(S.usage?.runtimes?.map((r) => r.runtime).sort()).toEqual(["claude-code", "codex"]);
    expect(S.usage?.runtimes?.find((r) => r.runtime === "claude-code")).toEqual({
      runtime: "claude-code",
      reports: true,
      windows: [{ id: "five_hour", usedPercent: 12, resetsAt: null }],
    });
    expect(S.usage?.runtimes?.find((r) => r.runtime === "codex")).toEqual({ runtime: "codex", reports: false, windows: [] });
    // 前からの形（windows）にも、秘書の会話の実行体の分が入る（1 実行体の環境の画面がそのまま読める）
    expect(S.usage?.windows).toEqual([{ id: "five_hour", usedPercent: 12, resetsAt: null }]);
  });

  test("実行体が渡した window を、その id・label・割合のまま画面へ渡す（Claude の枠に組み替えない）", async () => {
    put("secretary", "claude-code", async () => ({ windows: [{ id: "monthly", label: "今月", usedPercent: 30, resetsAt: null }] }));
    await S.refreshUsage(true);
    expect(S.usage?.windows).toEqual([{ id: "monthly", label: "今月", usedPercent: 30, resetsAt: null }]);
    expect(S.usage?.error).toBeUndefined();
  });

  test("five_hour・seven_day の id の枠があるときは、推移の控えにもその割合を実行体の分として残す", async () => {
    SP._reset();
    put("secretary", "claude-code", async () => ({
      windows: [
        { id: "five_hour", usedPercent: 12, resetsAt: null },
        { id: "seven_day", usedPercent: 34, resetsAt: null },
      ],
    }));
    await S.refreshUsage(true);
    expect(SP.lastLimits()).toEqual({ at: expect.any(String), runtime: "claude-code", fiveHour: 12, weekly: 34 });
  });

  test("推移の控えは実行体ごとに残る（Claude Code と Antigravity の枠が、別の線として控えられる）", async () => {
    SP._reset();
    put("secretary", "claude-code", async () => ({
      windows: [
        { id: "five_hour", usedPercent: 12, resetsAt: null },
        { id: "seven_day", usedPercent: 34, resetsAt: null },
      ],
    }));
    put("bob", "antigravity", async () => ({
      windows: [
        { id: "five_hour", usedPercent: 56, resetsAt: null },
        { id: "seven_day", usedPercent: 78, resetsAt: null },
      ],
    }));
    await S.refreshUsage(true);
    expect(SP._store().limits.map((l) => [l.runtime, l.f, l.w])).toEqual([
      ["claude-code", 12, 34],
      ["antigravity", 56, 78],
    ]);
  });

  test("利用枠を持たない実行体（Codex など）は、取れなかったのではなく空の windows にする", async () => {
    put("secretary", "codex");
    await S.refreshUsage(true);
    expect(S.usage).toEqual({ at: expect.any(String), windows: [], runtimes: [{ runtime: "codex", windows: [], reports: false }] });
  });

  test("画面の文の判定（canReportQuota）は、実行体ごとの実態：枠を報告する実行体が 1 つでも動いていれば報告できる", () => {
    put("secretary", "antigravity"); // 枠を持たない実行体
    put("bob", "claude-code", async () => ({ windows: [] }));
    expect(S.canReportQuota()).toBe(true);
  });

  test("枠を報告する実行体が 1 つも動いていなければ、報告できない（空の枠に溜まると書かない）", () => {
    put("secretary", "codex");
    expect(S.canReportQuota()).toBe(false);
  });
});
