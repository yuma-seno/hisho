// Claude Code の利用枠（lib/adapters/claude-code/usage.ts）：SDK の rate_limits を、画面がそのまま並べられる window（id・label・割合）に写す
import { describe, expect, test } from "bun:test";
import { readUsage } from "../lib/adapters/claude-code/usage.ts";

// SDK の試験中の API を、返す rate_limits だけ差し替えた偽物にする
const q = (rate_limits: any) => ({ usage_EXPERIMENTAL_MAY_CHANGE_DO_NOT_RELY_ON_THIS_API_YET: async () => ({ rate_limits }) });

describe("Claude Code の利用枠", () => {
  test("5 時間・週間・モデルごとの週を、画面に出す名前（label）付きで返す。5 時間と週間は一覧の下にも出す（main）", async () => {
    const r = await readUsage(
      q({
        five_hour: { utilization: 42, resets_at: "2026-11-23T15:00:00Z" },
        seven_day: { utilization: 7 },
        seven_day_opus: { utilization: 1 },
        seven_day_sonnet: { utilization: 2 },
        model_scoped: [{ display_name: "Claude Opus 5", utilization: 3 }],
      }),
    );
    expect(r.windows.map((w) => [w.id, w.label, w.usedPercent])).toEqual([
      ["five_hour", "5 時間", 42],
      ["seven_day", "週間", 7],
      ["seven_day_opus", "週間 Opus", 1],
      ["seven_day_sonnet", "週間 Sonnet", 2],
      ["model:Claude Opus 5", "週間 Claude Opus 5", 3],
    ]);
    expect(r.windows.filter((w) => w.main).map((w) => w.id)).toEqual(["five_hour", "seven_day"]);
    expect(r.windows[0].resetsAt).toBe("2026-11-23T15:00:00Z");
  });

  test("取れなかった枠は出さない。利用枠そのものが無ければ unavailable を返す", async () => {
    expect((await readUsage(q({ five_hour: null }))).windows).toEqual([]);
    expect(await readUsage(q(undefined))).toEqual({ windows: [], unavailable: "利用枠を取れなかった" });
  });
});
