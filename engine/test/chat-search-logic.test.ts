// チャットの検索の画面の決まり（views/chat-search-logic.js）：頼みの組み立て（日時は端末の時刻帯で瞬間にする）・当たった範囲の分け方
import { describe, expect, test } from "bun:test";
import { countText, partsOf, requestOf } from "../public/js/views/chat-search-logic.js";

describe("頼みの組み立て", () => {
  test("何も入っていない（空白だけの言葉も）なら頼まない", () => {
    expect(requestOf({})).toBeNull();
    expect(requestOf({ q: "  ", fromTime: "09:00", toTime: "10:00" })).toBeNull(); // 日がない時刻は付かない
  });
  // 期待値は、実装と同じ瞬間を Date の部品から作る（どの時刻帯でも通る）
  const at = (y, mo, d, h = 0, mi = 0, s = 0) => new Date(y, mo - 1, d, h, mi, s).toISOString();
  test("言葉を、入ったものだけ渡す", () => {
    expect(requestOf({ q: " 見積 " })).toEqual({ q: "見積" });
  });
  test("日付だけの開始はその日の 0 時、終わりは翌日の 0 時（月・年をまたぐ日も）", () => {
    expect(requestOf({ fromDate: "2026-11-26", toDate: "2026-11-26" })).toEqual({ from: at(2026, 11, 26), to: at(2026, 11, 27) });
    expect(requestOf({ toDate: "2026-12-31" })).toEqual({ to: at(2027, 1, 1) });
  });
  test("時刻つきの開始はその分から、終わりはその分の終わり（秒つきならその秒の終わり）まで", () => {
    expect(requestOf({ q: "a", fromDate: "2026-11-26", fromTime: "09:30", toDate: "2026-11-26", toTime: "18:00" })).toEqual({ q: "a", from: at(2026, 11, 26, 9, 30), to: at(2026, 11, 26, 18, 1) });
    expect(requestOf({ fromDate: "2026-11-26", fromTime: "09:30:15", toDate: "2026-11-26", toTime: "09:30:15" })).toEqual({ from: at(2026, 11, 26, 9, 30, 15), to: at(2026, 11, 26, 9, 30, 16) });
  });
  test("年 0〜99 も、その年のまま読む", () => {
    expect(requestOf({ fromDate: "0050-01-01" })?.from).toMatch(/^0049-12-31T|^0050-01-01T/);
    expect(requestOf({ toDate: "0050-01-01" })?.to).toMatch(/^0049-12-31T|^0050-01-02T|^0050-01-01T/);
  });
  test("読めない日付は、そのまま渡す（サーバーが断る）", () => {
    expect(requestOf({ fromDate: "2026-13-45" })).toEqual({ from: "2026-13-45" });
  });
});

describe("当たった範囲の分け方", () => {
  const join = (ps: { text: string }[]) => ps.map((p) => p.text).join("");
  test("当たった所だけ hit にして、抜粋の全部が 1 度ずつ出る", () => {
    const ps = partsOf("前と目印と後", [[2, 4]]);
    expect(ps).toEqual([{ text: "前と", hit: false }, { text: "目印", hit: true }, { text: "と後", hit: false }]);
  });
  test("範囲がない・重なる・逆順・はみ出す・おかしな値でも、文は欠けず重ならない", () => {
    expect(partsOf("abc", [])).toEqual([{ text: "abc", hit: false }]);
    expect(partsOf("abcdef", [[3, 5], [1, 4]]).filter((p) => p.hit).map((p) => p.text)).toEqual(["bcd", "e"]);
    for (const marks of [[[1, 4], [2, 6]], [[-3, 2]], [[4, 99]], [[3, 3]], [[5, 1]], [["a", 2]], null]) expect(join(partsOf("abcdef", marks as never))).toBe("abcdef");
  });
});

test("件数の行：上限で切れたときは全部の数も", () => {
  expect(countText({ items: [1, 2], total: 2, capped: false })).toBe("2 件");
  expect(countText({ items: new Array(100), total: 130, capped: true })).toBe("新しい 100 件（全 130 件）");
});
