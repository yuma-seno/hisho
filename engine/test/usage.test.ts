// ACP の利用枠（lib/acp/quota.ts の windowsFromQuotaStatus）：pools[] を画面がそのまま並べられる window に写す
import { describe, expect, test } from "bun:test";
import { windowsFromQuotaStatus } from "../lib/acp/quota.ts";

describe("ACP 利用枠の変換", () => {
  test("5 時間・週間・モデル別・Codex 枠を label 付きで返す", () => {
    const r = windowsFromQuotaStatus({
      pools: [
        {
          poolId: "plan",
          label: "Plan usage",
          meters: [
            { meterId: "five_hour", label: "5-hour limit", usedPercent: 42, window: "PT5H", resetsAt: "2026-11-23T15:00:00Z" },
            { meterId: "seven_day", label: "Weekly limit", usedPercent: 7, window: "P7D" },
          ],
        },
        {
          poolId: "seven_day_opus",
          label: "Opus weekly",
          meters: [{ meterId: "seven_day", label: "Weekly limit", usedPercent: 1, window: "P7D" }],
        },
        {
          poolId: "codex",
          state: "available",
          meters: [{ meterId: "primary", label: "30d limit", usedPercent: 5, window: "P30D", resetsAt: "2027-01-13T13:17:52.000Z" }],
        },
      ],
    });
    expect(r.windows.map((w) => [w.id, w.label, w.usedPercent])).toEqual([
      ["five_hour", "5 時間", 42],
      ["seven_day", "週間", 7],
      ["model:opus", "週間 Opus", 1],
      ["codex:primary", "30d limit", 5],
    ]);
    expect(r.windows.filter((w) => w.main).map((w) => w.id)).toEqual(["five_hour", "seven_day"]);
    expect(r.windows[0].resetsAt).toBe("2026-11-23T15:00:00Z");
  });

  test("pools が空・壊れているときは unavailable を返す", () => {
    expect(windowsFromQuotaStatus({ pools: [] }).unavailable).toBeTruthy();
    expect(windowsFromQuotaStatus(undefined)).toEqual({ windows: [], unavailable: "利用枠の形を読めなかった" });
  });
});
