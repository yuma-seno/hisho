// 休みの日（lib/remind/offdays.ts）の試験：読み・書き・暦。旧 clock の試験を移したもの
import { describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { isOffDate, isWeekend, isYearEnd, offDays, offFiles, offdaysFile, readOffRows, writeOffRows } from "../../lib/remind/offdays.ts";
import { tmp } from "./harness.ts";

const dir = join(tmp, "offtest");
mkdirSync(dir, { recursive: true });
let n = 0;
const fresh = (name = "off") => join(dir, `${name}${n++}.json`);

describe("休みの日の集合", () => {
  test("複数のファイルの日付を足し合わせる。形の違う行・壊れた・配列でない・無いファイルは黙って無いことにする", () => {
    const a = fresh("a"), b = fresh("b"), c = fresh("c"), d = fresh("d"), e = fresh("e");
    writeFileSync(a, JSON.stringify([{ date: "2026-12-29", why: "x" }, { date: "2026-12-30" }]));
    writeFileSync(b, JSON.stringify([{ date: "2027-01-04" }, { date: "2027-1-4" }, { date: 20270105 }, null, "2027-01-06"]));
    writeFileSync(c, "{ broken");
    writeFileSync(d, JSON.stringify({ date: "2026-12-31" }));
    expect([...offDays([a, b, c, d, e])].sort()).toEqual(["2026-12-29", "2026-12-30", "2027-01-04"]);
    expect(offDays([c, d, e]).size).toBe(0);
  });
  test("既定は祝日（holidays.json）とユーザーの休み（時計の家の offdays.json）の 2 つ", () => {
    const home = offDays();
    expect(home.has("2026-11-23") && home.has("2027-01-01")).toBe(true);
    expect(offFiles().length).toBe(2);
    expect(offFiles()[0].endsWith("holidays.json")).toBe(true);
    expect(offFiles()[1]).toBe(offdaysFile());
    expect(offdaysFile().startsWith(process.env.CLOCK_HOME!)).toBe(true); // 本物の時計の家ではなく、試験の置き場
  });
  test("読む：形の違う行は読み飛ばす・理由が文字でなければ空。BOM は外す。壊れたファイルは投げる", () => {
    const h = fresh();
    writeFileSync(h, "﻿" + JSON.stringify([{ date: "2026-12-29", why: "a" }, { date: "bad" }, { why: "x" }, null, { date: "2026-12-30", why: 5 }]));
    expect(readOffRows(h)).toEqual([{ date: "2026-12-29", why: "a" }, { date: "2026-12-30", why: "" }]);
    const f = fresh(); writeFileSync(f, "{ not json");
    expect(() => readOffRows(f)).toThrow();
    const g = fresh(); writeFileSync(g, JSON.stringify({ date: "2026-12-29" }));
    expect(() => readOffRows(g)).toThrow(/配列ではない/);
    expect(readOffRows(fresh())).toEqual([]);
  });
  test("書く：日付の順・置き場所のフォルダが無ければ作る・一時ファイルは残らない", () => {
    const f = join(dir, "deep", "er", "off.json");
    writeOffRows(f, [{ date: "2027-01-04", why: "b" }, { date: "2026-12-28", why: "a" }]);
    expect(JSON.parse(readFileSync(f, "utf8")).map((x: any) => x.date)).toEqual(["2026-12-28", "2027-01-04"]);
    expect(existsSync(`${f}.tmp`)).toBe(false);
  });
});

describe("暦", () => {
  test("土日は休み・月〜金は休みでない。月・年の変わり目も暦どおり", () => {
    expect(["2026-11-21", "2026-11-22"].every(isWeekend)).toBe(true);
    expect(["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20"].some(isWeekend)).toBe(false);
    expect(isWeekend("2027-01-02") && isWeekend("2027-01-03") && !isWeekend("2027-01-04") && !isWeekend("2026-12-31")).toBe(true);
  });
  test("年末年始（12/29〜1/3）は休み。12/28・1/4 は（土日でなければ）休みでない。登録した日・祝日は休み", () => {
    expect(["12-29", "12-30", "12-31"].every((d) => isYearEnd(`2028-${d}`)) && ["01-01", "01-02", "01-03"].every((d) => isYearEnd(`2029-${d}`))).toBe(true);
    expect(isYearEnd("2028-12-28") || isYearEnd("2029-01-04") || isYearEnd("2029-06-15") || isYearEnd("2029-11-29")).toBe(false);
    expect(isOffDate("2028-12-28", new Set())).toBe(false);
    expect(isOffDate("2029-01-04", new Set())).toBe(false);
    expect(isOffDate("2029-01-04", new Set(["2029-01-04"]))).toBe(true);
    expect(isOffDate("2026-11-21", new Set())).toBe(true);
  });
});
