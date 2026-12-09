// 前の版（lane）の todo.json を、チャットの形に移す純粋な関数（core/desk-migrate.ts）の試験。ファイルには触らない
import { describe, expect, test } from "bun:test";
import { migrateToChat, migrateTurns, normalizeChange, normalizeTodos } from "../lib/core/desk-migrate.ts";

const NOW = "2026-11-24T00:00:00.000Z";
const it = (id: string, lane: string, o: Record<string, unknown> = {}) => ({ id, lane, title: `題${id}`, createdAt: "2026-11-01T00:00:00.000Z", updatedAt: "2026-11-02T00:00:00.000Z", ...o });

describe("migrateToChat", () => {
  test("user 系は TODO（無印・lane は持たない）、sec 系は作業（oldTodo に元の ID）に分かれる。前の段（now・soon・wait）も寄せる", () => {
    const m = migrateToChat({ items: [it("t1", "user"), it("t2", "sec"), it("t3", "now"), it("t4", "soon"), it("t5", "wait")] }, NOW);
    expect(m.todos.map((t) => [t.id, t.turn, "lane" in t])).toEqual([["t1", undefined, false], ["t3", undefined, false], ["t4", undefined, false]]);
    expect(m.works.map((w) => [w.id, w.oldTodo])).toEqual([["s1", "t2"], ["s2", "t5"]]);
    expect(m.workSeq).toBe(2);
    expect(m.broken).toEqual([]);
  });
  test("作業の番号は、作った時刻の順（同時刻は元の番号の順）。件数がそのまま works の数", () => {
    const m = migrateToChat({ items: [it("t9", "sec", { createdAt: "2026-11-05T00:00:00.000Z" }), it("t3", "sec", { createdAt: "2026-11-01T00:00:00.000Z" }), it("t10", "sec", { createdAt: "2026-11-01T00:00:00.000Z" })] }, NOW);
    expect(m.works.map((w) => w.oldTodo)).toEqual(["t3", "t10", "t9"]);
    expect(m.works.map((w) => w.id)).toEqual(["s1", "s2", "s3"]);
  });
  test("作業は元の題名・期限・済み・更新時刻を持ち、本文・元の言葉・場所・チケットはメモに寄せる（なくさない）", () => {
    const m = migrateToChat({ items: [it("t2", "sec", { due: "2026-12-01", doneAt: "2026-11-03T00:00:00.000Z", body: "進み具合", quote: "元の言葉", link: "https://example.com/x", ticket: 12 })] }, NOW);
    const w = m.works[0];
    expect(w).toMatchObject({ title: "題t2", due: "2026-12-01", doneAt: "2026-11-03T00:00:00.000Z", oldTodo: "t2", updatedAt: "2026-11-02T00:00:00.000Z" });
    for (const s of ["進み具合", "元の言葉", "https://example.com/x", "k12"]) expect(w.memo).toContain(s);
  });
  test("想定外の段・ID のない行・オブジェクトでない行は移さず、形の読めない行として残す（理由は odd）", () => {
    const m = migrateToChat({ items: [it("t1", "zzz"), { title: "ID なし", lane: "user" }, 5, null, it("t2", "user")] }, NOW);
    expect(m.todos.map((t) => t.id)).toEqual(["t2"]);
    expect(m.broken).toHaveLength(4);
    expect(m.odd).toHaveLength(1);
    expect(m.odd[0]).toContain("t1");
  });
  test("items がない・配列でないときは空", () => {
    expect(migrateToChat({}, NOW)).toMatchObject({ todos: [], works: [], workSeq: 0 });
    expect(migrateToChat({ items: "x" as any }, NOW).todos).toEqual([]);
  });
  test("時刻が欠けた作業は now で埋める。入力は書き換えない", () => {
    const raw = { items: [{ id: "t1", lane: "sec", title: "題" }] };
    const copy = JSON.stringify(raw);
    const m = migrateToChat(raw, NOW);
    expect(m.works[0]).toMatchObject({ createdAt: NOW, updatedAt: NOW });
    expect(JSON.stringify(raw)).toBe(copy);
  });
});

describe("normalizeChange（前の版の変化の記録の読み替え）", () => {
  const base = { id: "c1", ts: "2026-11-01T00:00:00.000Z", by: "secretary", action: "update", todo: "t1", title: "題", summary: "", detail: "" } as any;
  test("lane は turn に（wait → waiting、user・sec → 無印）。誰向けかは前の段のままで決める：sec 内の記録は agent、それ以外は human", () => {
    const user = normalizeChange({ ...base, lane: "user" });
    expect(user).toMatchObject({ audience: "human" });
    expect("turn" in user).toBe(false); // 無印は turn を持たない
    expect(normalizeChange({ ...base, lane: "wait" })).toMatchObject({ turn: "waiting", audience: "human" });
    const sec = normalizeChange({ ...base, lane: "sec" });
    expect(sec).toMatchObject({ audience: "agent" });
    expect("turn" in sec).toBe(false);
    expect("lane" in sec).toBe(false);
  });
  test("turn がすでにある記録（新しい形）は直さない。audience がすでにあれば変えない", () => {
    expect(normalizeChange({ ...base, turn: "waiting", audience: "agent" })).toMatchObject({ turn: "waiting", audience: "agent" });
  });
  test("diff の段・from も読み替える。今すぐ・近いうちには残す", () => {
    const c = normalizeChange({ ...base, lane: "user", from: "sec", diff: [{ field: "lane", before: "now", after: "sec" }, { field: "title", before: "sec", after: "x" }] });
    expect("from" in c).toBe(false); // 前の段 sec は無印（turn なし）
    expect(c.diff).toEqual([{ field: "turn", before: "now", after: undefined }, { field: "title", before: "sec", after: "x" }]);
    expect(normalizeChange({ ...base, lane: "user", from: "wait" }).from).toBe("waiting");
  });
});

describe("migrateTurns（version 2 の区分 3 つを 2 つへ）", () => {
  test("you・working は無印（turn を消す）、waiting はそのまま。読めない値は残す（画面に「おかしい」と出す）", () => {
    const items = [{ id: "t1", turn: "you" }, { id: "t2", turn: "working" }, { id: "t3", turn: "waiting" }, { id: "t4" }, { id: "t5", turn: "now" }, 7];
    expect(migrateTurns(items)).toEqual({ cleared: 2, waiting: 1 });
    expect(items.map((x) => (x && typeof x === "object" ? ("turn" in x ? x.turn : "無印") : "行"))).toEqual(["無印", "無印", "waiting", "無印", "now", "行"]);
  });
});

describe("normalizeTodos", () => {
  test("ID のない行・オブジェクトでない行は TODO にせず broken に。題名が文字でなければ文字にする。turn が無いのは無印なので読める", () => {
    const n = normalizeTodos([{ id: "t1", title: 5 }, { turn: "you" }, 7]);
    expect(n.todos.map((t) => [t.id, t.title])).toEqual([["t1", "5"]]);
    expect(n.broken).toHaveLength(2);
  });
});
