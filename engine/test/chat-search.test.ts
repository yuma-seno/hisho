// チャットの検索（core/chat-search.ts）：言葉（大文字小文字・全角半角を見ない）・日時の範囲（画面が送る ISO の瞬間。[from, to)）・おかしな頼みを断る・件数の上限
import { describe, expect, test } from "bun:test";
import type { Message } from "../lib/core/desk-types.ts";
import { rangeOf, searchChat, SEARCH_CAP } from "../lib/core/chat-search.ts";
import { admit } from "../lib/web/gate.ts";

const msg = (n: number, text: string, ts = "2026-11-20T00:00:00Z", by: "user" | "secretary" = "user"): Message => ({ id: `m${n}`, ts, by, text, todos: [] });
const ids = (r: { items: { id: string }[] }) => r.items.map((x) => x.id);

describe("言葉", () => {
  const list = [msg(1, "Hello World"), msg(2, "ＡＢＣ　ｄｅｆ"), msg(3, "ﾊﾟｿｺﾝの設定"), msg(4, "関係ない話"), msg(5, "ガイドを読む")];
  test("大文字小文字を見ない", () => {
    expect(ids(searchChat(list, { q: "hello" }))).toEqual(["m1"]);
    expect(ids(searchChat(list, { q: "WORLD" }))).toEqual(["m1"]);
  });
  test("全角半角を見ない（英数・カナ。濁点・半濁点つきの半角カナも）", () => {
    expect(ids(searchChat(list, { q: "abc" }))).toEqual(["m2"]);
    expect(ids(searchChat(list, { q: "ＤＥＦ" }))).toEqual(["m2"]);
    expect(ids(searchChat(list, { q: "パソコン" }))).toEqual(["m3"]);
    expect(ids(searchChat(list, { q: "ｶﾞｲﾄﾞ" }))).toEqual(["m5"]);
  });
  test("空白で区切った言葉は、全部が入っているものだけ", () => {
    expect(ids(searchChat(list, { q: "hello world" }))).toEqual(["m1"]);
    expect(ids(searchChat(list, { q: "hello 設定" }))).toEqual([]);
  });
  test("当たった範囲は、元の文の字のまま（全角半角が違っても、元の文の位置で返す）", () => {
    const r = searchChat([msg(1, "前置きｱｲｳ後ろ")], { q: "アイウ" });
    const h = r.items[0];
    expect(h.marks.map(([s, e]) => h.snippet.slice(s, e))).toEqual(["ｱｲｳ"]);
    const r2 = searchChat([msg(1, "ｶﾞｲﾄﾞです")], { q: "ガイド" });
    expect(r2.items[0].marks.map(([s, e]) => r2.items[0].snippet.slice(s, e))).toEqual(["ｶﾞｲﾄﾞ"]);
  });
  test("長い文は前後を切り（…）、当たった範囲は切った文の中の位置で返す。改行は空白に替える", () => {
    const long = "あ".repeat(100) + "目印\nです" + "い".repeat(100);
    const h = searchChat([msg(1, long)], { q: "目印" }).items[0];
    expect(h.snippet.startsWith("…")).toBe(true);
    expect(h.snippet.endsWith("…")).toBe(true);
    expect(h.snippet).not.toContain("\n");
    expect(h.marks.map(([s, e]) => h.snippet.slice(s, e))).toEqual(["目印"]);
  });
  test("新しい順に返す", () => {
    expect(ids(searchChat([msg(1, "あ"), msg(2, "い"), msg(3, "あ"), msg(4, "う")], { q: "あ" }))).toEqual(["m3", "m1"]);
  });
  test("同じ言葉を重ねても、当たった範囲は 1 つ（重ならない）", () => {
    const h = searchChat([msg(1, "aあa")], { q: "a a a" }).items[0];
    expect(h.marks.map(([s, e]) => h.snippet.slice(s, e))).toEqual(["a"]);
  });
  test("言葉のうち 1 つでも入っていなければ外す（全文を先に絞っても、塊ごとの照合と同じ結果）", () => {
    const l = [msg(1, "ｶﾞｲﾄﾞ と ﾊﾟｿｺﾝ"), msg(2, "ガイド だけ"), msg(3, "ＰＣ のガイド"), msg(4, "école")];
    expect(ids(searchChat(l, { q: "ガイド パソコン" }))).toEqual(["m1"]);
    expect(ids(searchChat(l, { q: "pc ガイド" }))).toEqual(["m3"]);
    expect(ids(searchChat(l, { q: "ガイド" }))).toEqual(["m3", "m2", "m1"]);
    expect(ids(searchChat(l, { q: "école" }))).toEqual(["m4"]);
  });
  test("抜粋の端が、絵文字（サロゲートペア）の途中で切れない", () => {
    const text = "😀".repeat(30) + "x目印x" + "😀".repeat(70); // 前は 24 字・後ろは 60 字で切る位置が、どちらもペアの真ん中に当たる
    const h = searchChat([msg(1, text)], { q: "目印" }).items[0];
    const body = h.snippet.replace(/^…/, "").replace(/…$/, "");
    expect(body).not.toMatch(/(^|[^\ud800-\udbff])[\udc00-\udfff]|[\ud800-\udbff]($|[^\udc00-\udfff])/);
    expect(h.marks.map(([s, e]) => h.snippet.slice(s, e))).toEqual(["目印"]);
  });
});

describe("日時の範囲（ISO の瞬間。[from, to)）", () => {
  const list = [
    msg(1, "前", "2026-11-25T14:59:59.999Z"),
    msg(2, "ちょうど始まり", "2026-11-25T15:00:00.000Z"),
    msg(3, "中", "2026-11-26T01:00:00.000Z"),
    msg(4, "ちょうど終わり", "2026-11-26T15:00:00.000Z"),
  ];
  const F = "2026-11-25T15:00:00.000Z";
  const T = "2026-11-26T15:00:00.000Z";
  test("from は含み、to は含まない", () => {
    expect(ids(searchChat(list, { from: F, to: T })).sort()).toEqual(["m2", "m3"]);
  });
  test("開始だけ・終了だけ", () => {
    expect(ids(searchChat(list, { from: F })).sort()).toEqual(["m2", "m3", "m4"]);
    expect(ids(searchChat(list, { to: F }))).toEqual(["m1"]);
  });
  test("言葉と日時は一緒に絞る", () => {
    expect(ids(searchChat(list, { q: "中", from: F, to: T }))).toEqual(["m3"]);
    expect(ids(searchChat(list, { q: "前", from: F, to: T }))).toEqual([]);
  });
  test("ts が読めないメッセージは、日時で絞るときは入れない（言葉だけなら出る）", () => {
    const l = [msg(1, "壊れた", "いつか"), msg(2, "壊れてない", "2026-11-26T01:00:00Z")];
    expect(ids(searchChat(l, { from: F }))).toEqual(["m2"]);
    expect(ids(searchChat(l, { q: "壊れ" }))).toEqual(["m2", "m1"]);
  });
});

describe("おかしな頼みは断る", () => {
  const list = [msg(1, "あ")];
  test("ISO（toISOString の形）でない日時は断る。日付だけ・秒なし・時差つき・暦のおかしいものも", () => {
    for (const bad of ["2026-11-26", "2026-11-26T09:30", "2026-11-26T09:30:00", "2026-11-26T09:30:00Z", "2026-11-26T09:30:00.000+09:00", "2026-13-01T00:00:00.000Z", "2026-02-30T00:00:00.000Z", "2026-11-26T24:00:00.000Z", "明日", "+010000-01-01T00:00:00.000Z"]) {
      expect(() => searchChat(list, { from: bad })).toThrow(/開始の日時が読めない/);
      expect(() => searchChat(list, { to: bad })).toThrow(/終了の日時が読めない/);
    }
    expect(() => searchChat(list, { from: "0050-01-01T00:00:00.000Z" })).not.toThrow(); // 年 0〜99 も通る
  });
  test("開始が終了より後ろ・同じ瞬間は、空の範囲なので断る", () => {
    expect(() => searchChat(list, { from: "2026-11-27T00:00:00.000Z", to: "2026-11-26T00:00:00.000Z" })).toThrow(/開始が終了より後/);
    expect(() => searchChat(list, { from: "2026-11-26T00:00:00.000Z", to: "2026-11-26T00:00:00.000Z" })).toThrow(/開始が終了より後/);
    expect(() => searchChat(list, { from: "2026-11-26T00:00:00.000Z", to: "2026-11-26T00:00:00.001Z" })).not.toThrow();
  });
  test("言葉も日時もない（空白だけを含む）頼みは、全部を返さず断る。文字でない項目も断る", () => {
    expect(() => searchChat(list, {})).toThrow(/言葉か日時/);
    expect(() => searchChat(list, { q: "  　 " })).toThrow(/言葉か日時/);
    expect(() => searchChat(list, { q: 5 })).toThrow(/文字/);
    expect(() => searchChat(list, { from: {} })).toThrow(/文字/);
  });
  test("rangeOf は、ISO をそのままミリ秒にする。空なら無制限", () => {
    expect(rangeOf("2026-11-25T15:00:00.000Z", "2026-11-26T15:00:00.000Z")).toEqual({ from: Date.UTC(2026, 10, 25, 15), to: Date.UTC(2026, 10, 26, 15) });
    expect(rangeOf()).toEqual({ from: -Infinity, to: Infinity });
  });
});

describe("件数の上限", () => {
  test("上限を超えたら、新しいほうから上限件だけ返し、全部の数と capped を添える", () => {
    const list = Array.from({ length: SEARCH_CAP + 30 }, (_, i) => msg(i + 1, "同じ言葉"));
    const r = searchChat(list, { q: "同じ" });
    expect(r.items).toHaveLength(SEARCH_CAP);
    expect(r.items[0].id).toBe(`m${SEARCH_CAP + 30}`);
    expect(r.total).toBe(SEARCH_CAP + 30);
    expect(r.capped).toBe(true);
  });
  test("上限ちょうど・以下は capped でない", () => {
    const list = Array.from({ length: SEARCH_CAP }, (_, i) => msg(i + 1, "x"));
    const r = searchChat(list, { q: "x" });
    expect([r.items.length, r.total, r.capped]).toEqual([SEARCH_CAP, SEARCH_CAP, false]);
  });
  test("見つからなければ空", () => {
    expect(searchChat([msg(1, "あ")], { q: "ない" })).toEqual({ items: [], total: 0, capped: false });
  });
});

describe("画面からの電文", () => {
  const go = (m: unknown) => admit(JSON.stringify(m), () => false, () => false).ok;
  test("seq は整数が要る。言葉・日時は任意で、文字だけ", () => {
    expect(go({ type: "chatSearch", seq: 1, q: "あ" })).toBe(true);
    expect(go({ type: "chatSearch", seq: 1, from: "2026-11-26", to: "2026-11-27" })).toBe(true);
    expect(go({ type: "chatSearch", q: "あ" })).toBe(false);
    expect(go({ type: "chatSearch", seq: 1, q: 5 })).toBe(false);
  });
});
