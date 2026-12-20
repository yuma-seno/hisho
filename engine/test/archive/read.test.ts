import "./preload.ts";
// 保存庫を読む（lib/read.ts。archive_read の道具と hisho archive read が呼ぶ）：起点（時刻か発言 ID）の前後を、時刻順・全文で
import { describe, expect, test } from "bun:test";
import { SearchError } from "../../lib/archive/lib/search.ts";
import { archiveRead, formatRead, parseReadArgs } from "../../lib/archive/lib/read.ts";
import type { Item, Source } from "../../lib/archive/lib/source.ts";
import { tempDb } from "./fake.ts";

const T0 = Date.parse("2026-11-20T03:00:00+09:00");
const HOUR = 3_600_000;
const LONG = "長い本文。" + "あ".repeat(300);
const it = (id: string, text: string, arrivalMs: number, raw: string | null = null): Item => ({ id, version: 1, type: "Text", sender: "u1", senderName: `送り主${id}`, composeMs: arrivalMs, arrivalMs, editedMs: null, deleted: false, text, raw });
const src = (key: string) => ({ key, label: key.toUpperCase(), placeName: (p: string) => `場所 ${p}`, link: () => "", images: (raw: string | null) => (raw ? [{}, {}] : []) }) as unknown as Source;

// p1 に m0..m5（1 時間おき。m3 だけ長い）、p2 に別の発言
function fixture() {
  const db = tempDb();
  for (let i = 0; i < 6; i++) db.put("s1", "p1", it(`m${i}`, i === 3 ? LONG : `本文${i}`, T0 + i * HOUR), T0);
  db.put("s1", "p2", it("x", "別の場所", T0 + HOUR), T0);
  return db;
}
const rd = (db: ReturnType<typeof tempDb>, q: Parameters<typeof archiveRead>[0], sources = [src("s1")]) => archiveRead(q, { db, sources });
const ids = (r: Awaited<ReturnType<typeof archiveRead>>) => r.items.map((i) => i.id);

describe("archiveRead", () => {
  test("発言 ID を起点に、前後を時刻順で返す（件数は起点を含む。既定 10）", async () => {
    const db = fixture();
    expect(ids(await rd(db, { place: "p1", id: "m3", count: 3 }))).toEqual(["m2", "m3", "m4"]);
    expect(ids(await rd(db, { place: "p1", id: "m3", count: 4 }))).toEqual(["m2", "m3", "m4", "m5"]);
    expect(ids(await rd(db, { place: "p1", id: "m3" }))).toEqual(["m0", "m1", "m2", "m3", "m4", "m5"]);
    expect(ids(await rd(db, { place: "p1", id: "m3", count: 1 }))).toEqual(["m3"]);
  });
  test("片側が足りなければ、もう片側で件数を埋める。別の場所の発言は入らない", async () => {
    const db = fixture();
    expect(ids(await rd(db, { place: "p1", id: "m0", count: 3 }))).toEqual(["m0", "m1", "m2"]);
    expect(ids(await rd(db, { place: "p1", id: "m5", count: 3 }))).toEqual(["m3", "m4", "m5"]);
  });
  test("時刻（日本時間の YYYY-MM-DD HH:MM）を起点にできる。その分の発言か、その時刻より前で一番新しい発言が起点", async () => {
    const db = fixture();
    const r = await rd(db, { place: "p1", at: "2026-11-20 06:00", count: 3 }); // m3 の時刻
    expect(ids(r)).toEqual(["m2", "m3", "m4"]);
    expect(r.items.find((i) => i.pivot)?.id).toBe("m3");
    expect(ids(await rd(db, { place: "p1", at: "2026-11-20 06:30", count: 3 }))).toEqual(["m2", "m3", "m4"]);
    expect(ids(await rd(db, { place: "p1", at: "2026-11-19 00:00", count: 2 }))).toEqual(["m0", "m1"]); // 最初より前なら最初から
  });
  test("本文は全文（抜粋にしない）。時刻・送り主・画像の行が付く", async () => {
    const db = tempDb();
    db.put("s1", "p1", it("a", LONG, T0, '{"x":1}'), T0);
    const r = await rd(db, { place: "p1", id: "a" });
    expect(r.items[0]).toMatchObject({ time: "2026-11-20 03:00", from: "送り主a", text: LONG });
    const out = formatRead(r).join("\n");
    expect(out).toContain(LONG);
    expect(out).toContain("2026-11-20 03:00");
    expect(out).toContain("送り主a");
    expect(out).toMatch(/画像 2 枚：\d+\.1 \d+\.2/);
  });
  test("読む先のキーで絞れる。省いて複数の読む先に同じ場所 ID があれば、キーを求めて断る", async () => {
    const db = fixture();
    db.put("s2", "p1", it("z", "別の読む先", T0), T0);
    const both = [src("s1"), src("s2")];
    expect(ids(await rd(db, { place: "p1", source: "s2", id: "z" }, both))).toEqual(["z"]);
    await expect(rd(db, { place: "p1", id: "m3" }, both)).rejects.toThrow("source");
    expect(ids(await rd(db, { place: "p2", id: "x" }, both))).toEqual(["x"]); // 1 つの読む先にしかなければ、省いてよい
  });
  test("入力が悪いときは SearchError：場所なし・起点なし・起点が 2 つ・件数の範囲・見つからない・読めない時刻", async () => {
    const db = fixture();
    for (const bad of [
      { id: "m3" },
      { place: "p1" },
      { place: "p1", id: "m3", at: "2026-11-20 06:00" },
      { place: "p1", id: "m3", count: 0 },
      { place: "p1", id: "m3", count: 51 },
      { place: "p1", id: "nothing" },
      { place: "nothing", id: "m3" },
      { place: "p1", at: "あした" },
      { place: "p1", at: "2026-11-20" },
    ])
      await expect(rd(db, bad as any)).rejects.toBeInstanceOf(SearchError);
  });
  test("引数の読み：--place・--source・--at・--id・--count", () => {
    expect(parseReadArgs(["--place", "p1", "--source", "s1", "--id", "m3", "--count", "5"])).toEqual({ place: "p1", source: "s1", id: "m3", at: undefined, count: 5 });
    expect(parseReadArgs(["--place", "p1", "--at", "2026-11-20 06:00"])).toMatchObject({ place: "p1", at: "2026-11-20 06:00", count: undefined });
  });
});
