// 利用枠（lib/app/session.ts の refreshUsage）：実行体が渡した window をそのまま画面へ渡す（Claude 専用の形に組み替えない）。
// 推移の控え（spend.ts の limits）には、five_hour・seven_day の id の枠があるときだけその割合を残す。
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

// 利用枠を返す（返さない）会話を、秘書の所に置く
const live = (usage?: () => Promise<any>) => {
  keep("secretary");
  S.sessions.set("secretary", { phase: "running", rt: usage ? { usage } : {} } as any);
};

describe("利用枠（refreshUsage）", () => {
  // 画面の「利用枠を報告する実行体が動いていない」という文（web/caps.ts の quotaNoteOf）は、refreshUsage が枠を取る相手をそのまま見る。
  // 別々に選ぶと、秘書が Antigravity・ほかの会話が Claude Code のときに、文と実際（枠が取られていない）が食い違う（#314 のレビュー）
  test("枠を取る相手は秘書の会話。秘書の実行体が枠を持たなければ、ほかの会話が持っていても取らない（文と実際が揃う）", () => {
    keep("secretary");
    keep("bob");
    S.sessions.set("secretary", { phase: "running", rt: {} } as any); // 枠を持たない実行体（Antigravity）
    S.sessions.set("bob", { phase: "running", rt: { usage: async () => ({ windows: [] }) } } as any); // 枠を持つ実行体（Claude Code）
    expect(S.quotaSession()?.rt?.usage).toBeUndefined();
  });
  test("秘書の会話が起きていなければ、動いている会話から探す", () => {
    keep("secretary");
    keep("bob");
    S.sessions.set("secretary", { phase: "idle", rt: undefined } as any);
    S.sessions.set("bob", { phase: "running", rt: { usage: async () => ({ windows: [] }) } } as any);
    expect(S.quotaSession()?.rt?.usage).toBeDefined();
  });

  test("実行体が渡した window を、その id・label・割合のまま画面へ渡す（Claude の枠に組み替えない）", async () => {
    live(async () => ({ windows: [{ id: "monthly", label: "今月", usedPercent: 30, resetsAt: null }] }));
    await S.refreshUsage(true);
    expect(S.usage?.windows).toEqual([{ id: "monthly", label: "今月", usedPercent: 30, resetsAt: null }]);
    expect(S.usage?.error).toBeUndefined();
  });

  test("five_hour・seven_day の id の枠があるときは、推移の控えにもその割合を残す", async () => {
    SP._reset();
    live(async () => ({
      windows: [
        { id: "five_hour", usedPercent: 12, resetsAt: null },
        { id: "seven_day", usedPercent: 34, resetsAt: null },
      ],
    }));
    await S.refreshUsage(true);
    expect(SP.lastLimits()).toEqual({ at: expect.any(String), fiveHour: 12, weekly: 34 });
  });

  test("利用枠を持たない実行体（Codex など）は、取れなかったのではなく空の windows にする", async () => {
    live();
    await S.refreshUsage(true);
    expect(S.usage).toEqual({ at: expect.any(String), windows: [] });
  });
});
