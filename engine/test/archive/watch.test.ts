import "./preload.ts";
// 平日の昼・休みの日の数え方（lib/workday.ts）の試験
import { describe, expect, test } from "bun:test";
import { isWorkHours, workMsBetween } from "../../lib/archive/lib/workday.ts";

const NOW = Date.UTC(2026, 10, 16, 3, 0, 0); // 月曜 12:00（日本時間）

describe("年末年始", () => {
  test("12/29〜1/3 は休み（祝日の一覧にない）", () => {
    const H = 3600_000;
    const dec28 = Date.UTC(2026, 11, 28, 8); // 12/28 月曜 17 時（日本時間）
    const jan4 = Date.UTC(2027, 0, 4, 1); // 1/4 月曜 10 時
    expect(workMsBetween(dec28, jan4, new Set())).toBe(2 * H);
    expect(isWorkHours(Date.UTC(2026, 11, 30, 3), new Set())).toBe(false); // 12/30 水曜 12 時
    expect(isWorkHours(Date.UTC(2027, 0, 1, 3), new Set())).toBe(false);
    expect(isWorkHours(Date.UTC(2027, 0, 4, 3), new Set())).toBe(true);
  });
});

describe("平日の昼", () => {
  test("月曜 12 時は昼、土曜・祝日・夜は違う", () => {
    expect(isWorkHours(NOW, new Set())).toBe(true);
    expect(isWorkHours(NOW + 5 * 86400_000, new Set())).toBe(false); // 土曜
    expect(isWorkHours(NOW, new Set(["2026-11-16"]))).toBe(false);
    expect(isWorkHours(NOW + 8 * 3600_000, new Set())).toBe(false); // 20 時
  });

  test("新着のない長さは、平日の昼（9〜18 時）だけを数える", () => {
    const H = 3600_000;
    const fri17 = NOW - 3 * 24 * H + 5 * H; // 金曜 17 時
    expect(workMsBetween(fri17, NOW, new Set())).toBe(4 * H); // 金曜 17〜18 時 ＋ 月曜 9〜12 時
    expect(workMsBetween(fri17, NOW, new Set(["2026-11-16"]))).toBe(1 * H); // 月曜が休み
    expect(workMsBetween(NOW - 2 * H, NOW, new Set())).toBe(2 * H); // 10〜12 時
    expect(workMsBetween(NOW + 7 * H, NOW + 8 * H, new Set())).toBe(0); // 19〜20 時
    expect(workMsBetween(NOW, NOW - H, new Set())).toBe(0);
  });
});

describe("祝日の一覧は 1 つ（リマインドと共通）", () => {
  test("BOM 付きの休みのファイルも読む（休みが業務時間の判定に効く）", async () => {
    const { mkdtempSync, writeFileSync } = await import("node:fs");
    const { tmpdir } = await import("node:os");
    const { join } = await import("node:path");
    const { offDays } = await import("../../lib/archive/lib/workday.ts");
    const f = join(mkdtempSync(join(tmpdir(), "off-")), "offdays.json");
    writeFileSync(f, "\uFEFF" + JSON.stringify([{ date: "2026-11-16", why: "休み" }]));
    expect(offDays([f]).has("2026-11-16")).toBe(true);
  });
  test("既定で読む祝日は lib/remind/holidays.json で、勤労感謝の日（2026-11-23）が休みになる。archive の下に複製を持たない", async () => {
    const { existsSync, readdirSync, statSync } = await import("node:fs");
    const { join, resolve } = await import("node:path");
    const { HOLIDAYS_FILE, OFF_FILES, offDays } = await import("../../lib/archive/lib/workday.ts");
    const lib = resolve(import.meta.dir, "..", "..", "lib");
    expect(resolve(HOLIDAYS_FILE)).toBe(join(lib, "remind", "holidays.json"));
    expect(existsSync(HOLIDAYS_FILE)).toBe(true);
    expect(OFF_FILES()[0]).toBe(HOLIDAYS_FILE);
    expect(offDays().has("2026-11-23")).toBe(true);
    const found: string[] = [];
    const walk = (d: string) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) walk(p); else if (n === "holidays.json") found.push(p); } };
    walk(lib);
    expect(found).toEqual([join(lib, "remind", "holidays.json")]);
  });
});
