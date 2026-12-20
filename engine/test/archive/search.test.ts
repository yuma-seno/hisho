import "./preload.ts";
// 保存庫の検索（lib/search.ts。archive_search の道具と hisho archive search が呼ぶ）：語の AND・日付の範囲・並び・上限・入力の断り・出し方
import { describe, expect, test } from "bun:test";
import { SearchError, archiveSearch, formatHits, hitsJson, parseSearchArgs } from "../../lib/archive/lib/search.ts";
import type { Item, Source } from "../../lib/archive/lib/source.ts";
import { tempDb } from "./fake.ts";

const T0 = Date.parse("2026-11-20T03:00:00+09:00");
const DAY = 86_400_000;
const it = (id: string, text: string, arrivalMs: number, senderName = "花子"): Item => ({ id, version: 1, type: "Text", sender: "u1", senderName, composeMs: arrivalMs, arrivalMs, editedMs: null, deleted: false, text, raw: null });
const stub = { key: "s1", label: "S1", placeName: (p: string) => `場所 ${p}`, link: (p: string, i: string) => `https://x/${p}/${i}`, images: () => [] } as unknown as Source;

function fixture() {
  const db = tempDb();
  db.put("s1", "p1", it("a", "見積もりの件、了解です", T0), T0);
  db.put("s1", "p1", it("b", "見積もりを送りました。請求書も", T0 + DAY, "太郎"), T0);
  db.put("s1", "p2", it("c", "別の話。請求書だけ", T0 + 2 * DAY), T0);
  return db;
}
const q = (db: ReturnType<typeof tempDb>, query: Parameters<typeof archiveSearch>[0]) => archiveSearch(query, { db, sources: [stub] });

describe("archiveSearch", () => {
  test("語はすべて含むもの（AND）を新しい順に。場所の名前とリンクは読む先から", async () => {
    const db = fixture();
    const r = await q(db, { terms: ["見積もり", "請求書"] });
    expect(r.hits.map((h) => h.id)).toEqual(["b"]);
    expect(r.hits[0]).toMatchObject({ label: "S1", chat: "場所 p1", from: "太郎", link: "https://x/p1/b" });
    expect((await q(db, { terms: ["請求書"] })).hits.map((h) => h.id)).toEqual(["c", "b"]);
  });
  test("2 文字以下の語（全件をなめる）・送り主・日付・上限で絞る", async () => {
    const db = fixture();
    expect((await q(db, { terms: ["件"] })).hits.map((h) => h.id)).toEqual(["a"]);
    expect((await q(db, { from: "太" })).hits.map((h) => h.id)).toEqual(["b"]);
    expect((await q(db, { terms: ["請求書"], since: "2026-11-22" })).hits.map((h) => h.id)).toEqual(["c"]);
    expect((await q(db, { terms: ["請求書"], until: "2026-11-21" })).hits.map((h) => h.id)).toEqual(["b"]);
    const lim = await q(db, { terms: ["見積もり"], limit: 1 });
    expect(lim.hits.length).toBe(1);
    expect(formatHits(lim).at(-1)).toContain("--limit 2");
  });
  test("結果の 1 件に、読む道具へ渡せる値が出る：時刻（日本時間の YYYY-MM-DD HH:MM）・読む先のキー・場所 ID・発言 ID", async () => {
    const db = fixture();
    const r = await q(db, { terms: ["見積もりを"] });
    expect(r.hits[0]).toMatchObject({ time: "2026-11-21 03:00", source: "s1", label: "S1", place: "p1", id: "b" });
    const lines = formatHits(r);
    expect(lines[0]).toContain("2026-11-21 03:00");
    expect(lines.join("\n")).toContain("source=s1 place=p1 id=b");
  });
  test("抜粋は 120 字のまま（全文は読む道具で開く）", async () => {
    const db = tempDb();
    db.put("s1", "p1", it("long", "あ".repeat(300) + "請求書", T0), T0);
    const h = (await q(db, { terms: ["請求書"] })).hits[0]!;
    expect(h.snippet.length).toBeLessThanOrEqual(122);
  });
  test("正規表現で本文を引く（語と併用できる）", async () => {
    const db = fixture();
    expect((await q(db, { re: "送りま.た" })).hits.map((h) => h.id)).toEqual(["b"]);
    expect((await q(db, { terms: ["請求書"], re: "^別" })).hits.map((h) => h.id)).toEqual(["c"]);
  });
  test("入力が悪いときは SearchError：条件なし・読めない正規表現・読めない日付", async () => {
    const db = fixture();
    await expect(q(db, {})).rejects.toBeInstanceOf(SearchError);
    await expect(q(db, { place: "p1" } as any)).rejects.toBeInstanceOf(SearchError); // place だけの引き方は無い
    await expect(q(db, { re: "(" })).rejects.toThrow("正規表現が読めない");
    await expect(q(db, { terms: ["見積もり"], since: "あした" })).rejects.toThrow("日付が読めない");
  });
  test("引数の読み：前の名前（--chat・--tenant）は断る。--json は hits から imageNote を除く", async () => {
    expect(() => parseSearchArgs(["語", "--chat", "x"])).toThrow("--chat は使えない");
    expect(() => parseSearchArgs(["語", "--place", "x"])).toThrow("--place は使えない"); // 黙って全件を引かない
    expect(() => parseSearchArgs(["--tenant", "x", "語"])).toThrow("--source");
    const { q: query, json } = parseSearchArgs(["見積もり", "--from", "太", "--limit", "5", "--json"]);
    expect(json).toBe(true);
    expect(query).toMatchObject({ terms: ["見積もり"], from: "太", limit: 5 });
    expect(query).not.toHaveProperty("place");
    const db = fixture();
    const j = JSON.parse(hitsJson(await q(db, query)));
    expect(j.length).toBe(1);
    expect(j[0]).not.toHaveProperty("imageNote");
  });
});
