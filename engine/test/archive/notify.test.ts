import "./preload.ts";
// 秘書への知らせ（lib/notify.ts）の試験：位置（rowid）より後だけ・区切りでまとめる・すぐを先に 100 件まで・止まっていた間のまとめ・DB の印・収集役の止まり
import { beforeEach, describe, expect, test } from "bun:test";
import { rmSync } from "node:fs";
import { batchDue, catchupLines, initialRowid, isCatchup, MAX_PER_NOTICE, nextBoundary, noticeLine, resolvePos, stepNotify, takeEvents, urgentWhy, watchCollector, type NotifyCtx, type NotifySource, type Watch } from "../../lib/archive/lib/notify.ts";
import { parseChildArgs, parseChildOut, parsePos, posArgs, type Pos } from "../../lib/archive/lib/inbox-proto.ts";
import { maxEditSeq, maxRowid } from "../../lib/archive/lib/news.ts";
import type { Item, NewsItem } from "../../lib/archive/lib/source.ts";
import { CURSOR_PATH, EVENTS_PATH } from "../../lib/archive/lib/paths.ts";
import { appendEvent, readEvents } from "../../lib/archive/lib/state.ts";
import { notifyCtx, tempDb } from "./fake.ts";
import { buildSources, readerDeps } from "../../lib/archive/lib/sources.ts";
import { FakeSourceImpl } from "./fake-source.ts";
import { archiveRead } from "../../lib/archive/lib/read.ts";

const MIN = 60_000;
const NOW = Date.UTC(2026, 10, 24, 3, 0, 0); // 日本時間 2026-11-24（火）12:00
const work = () => true;
const off = () => false;
beforeEach(() => {
  for (const p of [EVENTS_PATH, CURSOR_PATH]) rmSync(p, { force: true });
});

// 読む先の偽物：本文に「急」があればすぐ。間隔は 1 分
const src = (over: Partial<NotifySource> = {}): NotifySource =>
  ({ key: "s1", label: "S1", newsCondition: () => ({ sql: "1=1", params: [] }), mentionsMe: () => false, placeName: (p: string) => `場所 ${p}`, link: (p: string, i: string) => `https://x/${p}/${i}`, ref: (p: string, i: string) => `${p}・${i}`,
    urgentWhy: (it: NewsItem) => (it.text.includes("急") ? "指定" : null), staleMs: 1, summary: () => "", intervalMs: MIN, ...over }) as unknown as NotifySource;
const ctxOf = (...s: NotifySource[]): NotifyCtx => ({ userName: "山田", nameRe: /山田/, sources: s.length ? s : [src()] });
const it = (id: string, text: string, arrivalMs: number): Item => ({ id, version: 1, type: "Text", sender: "u1", senderName: "花子", composeMs: arrivalMs, arrivalMs, editedMs: null, deleted: false, text, raw: null });
const POS = (over: Partial<Pos> = {}): Pos => ({ rowid: 0, marker: "", events: 0, downSince: 0, collectorDown: false, ...over });
const W = (): Watch => ({ downSince: 0, collectorDown: false, graceUntil: Infinity, lastTick: NOW }); // 見張りは止めておく（収集役の試験は別）
const lines = (t: string) => t.split("\n");

describe("名前の判定と URL", () => {
  const cx: NotifyCtx = { userName: "山田", nameRe: /山田|yamada/i, sources: [] };
  const item = (text: string): NewsItem => ({ source: "a", place: "p", id: "1", arrival: 1, sender: null, text, fromMe: false, mentionsMe: false, placeName: "p", url: "", ref: "" });
  test("URL の中にだけ名前があるときは「すぐ」にしない", () => {
    for (const text of ["https://github.com/yamada/repo/pull/1 を見て", "[PR](http://example.com/Yamada)"])
      expect(urgentWhy(cx, item(text))).toBeNull();
  });
  test("URL の外の本文に名前があれば「すぐ」（URL の直後に空白なしで続く日本語も本文）", () => {
    for (const text of ["yamada さん https://github.com/x/y", "https://github.com/x/y山田さん確認して"])
      expect(urgentWhy(cx, item(text))).toBe("山田を含む");
  });
});

describe("読む先が印を決める知らせ（Source.fixedWhy）", () => {
  const item = (source: string, id: string, over: Partial<NewsItem> = {}): NewsItem =>
    ({ source, place: "p", id, arrival: 1, sender: null, text: "本文", fromMe: false, mentionsMe: false, placeName: "p", url: "", ref: "", ...over });
  // 読む先 a は urgentWhy が常に「指定」・f: で始まる ID は印「固定」。読む先 c は fixedWhy を持たない・読む先 d は urgentWhy が null
  const cx = {
    userName: "山田", nameRe: /山田/,
    sources: [
      { key: "a", label: "a", urgentWhy: () => "指定", fixedWhy: (it: NewsItem) => (it.id.startsWith("f:") ? "固定" : null) } as unknown as NotifySource,
      { key: "c", label: "c", urgentWhy: () => "指定" } as unknown as NotifySource,
      { key: "d", label: "d", urgentWhy: () => null, fixedWhy: (it: NewsItem) => (it.id.startsWith("f:") ? "固定" : null) } as unknown as NotifySource,
    ],
  };
  test("本人の送信・名前のある本文・メンション・読む先のすぐの条件より先に、読む先の印が出る（頭の印にも）。印のない新着は今までどおり", () => {
    for (const over of [{ fromMe: true }, { text: "山田さん、お願いします" }, { mentionsMe: true }, {}]) {
      expect(urgentWhy(cx, item("a", "f:1", over)), JSON.stringify(over)).toBe("固定");
      expect(urgentWhy(cx, item("a", "x:1", over)), JSON.stringify(over)).not.toBe("固定");
    }
    expect(urgentWhy(cx, item("a", "x:1", { fromMe: true }))).toBe("山田が送信");
    expect(urgentWhy(cx, item("a", "x:1", { text: "山田さん" }))).toBe("山田を含む");
    expect(urgentWhy(cx, item("a", "x:1"))).toBe("指定");
    expect(noticeLine(cx, item("a", "f:1", { fromMe: true }), true).startsWith("固定｜")).toBe(true);
  });
  test("読む先の印が false なら、本人の送信・名前があってもまとめ（null）", () => {
    const c = { userName: "山田", nameRe: /山田/, sources: [{ key: "a", label: "a", urgentWhy: () => "指定", fixedWhy: () => false } as unknown as NotifySource] };
    expect(urgentWhy(c, item("a", "1", { fromMe: true, text: "山田さん" }))).toBeNull();
  });
  test("読む先の urgentWhy が null でも、印が出れば「すぐ」。fixedWhy を持たない読む先は、今までどおり", () => {
    expect(urgentWhy(cx, item("d", "f:1"))).toBe("固定");
    expect(urgentWhy(cx, item("d", "x:1"))).toBeNull();
    expect(urgentWhy(cx, item("c", "f:1", { fromMe: true }))).toBe("山田が送信");
    expect(urgentWhy(cx, item("c", "f:1"))).toBe("指定");
  });
});

describe("まとめを出す区切り", () => {
  const at = (h: number, m: number) => Date.UTC(2026, 10, 24, h - 9, m, 0); // 日本時間
  test("業務時間は 15 分の倍数、それ以外は毎時 0 分（取り込んだ時刻のあとの最初の区切り。ちょうどの時刻はそのあと）", () => {
    expect(nextBoundary(at(12, 7), work)).toBe(at(12, 15));
    expect(nextBoundary(at(12, 15), work)).toBe(at(12, 30));
    expect(nextBoundary(at(12, 7), off)).toBe(at(13, 0));
    expect(nextBoundary(at(13, 0), off)).toBe(at(14, 0));
  });
  test("区切りが来ているものが 1 件でもあれば出す。来ていなければ待つ", () => {
    const rows = [{ fetchedAt: at(12, 7), arrival: 0 }, { fetchedAt: at(12, 16), arrival: 0 }];
    expect(batchDue(rows, at(12, 14), work)).toBe(false);
    expect(batchDue(rows, at(12, 15), work)).toBe(true); // 1 件目だけ区切りを過ぎた
    expect(batchDue(rows.slice(1), at(12, 29), work)).toBe(false);
    expect(batchDue(rows.slice(1), at(12, 30), work)).toBe(true);
    expect(batchDue(rows, at(12, 59), off)).toBe(false);
    expect(batchDue(rows, at(13, 0), off)).toBe(true);
    expect(batchDue([], at(13, 0), off)).toBe(false);
  });
  test("取り込み時刻が無い行は、発言の時刻で見る", () => {
    expect(batchDue([{ arrival: at(12, 7) }], at(12, 15), work)).toBe(true);
  });
});

describe("止まっていた間の取り込みの判定", () => {
  test("発言から取り込みまでが、読む間隔の 5 倍と 10 分の長いほう以上なら該当", () => {
    expect(isCatchup({ arrival: 0, fetchedAt: 10 * MIN }, MIN)).toBe(true);
    expect(isCatchup({ arrival: 0, fetchedAt: 10 * MIN - 1 }, MIN)).toBe(false);
    expect(isCatchup({ arrival: 0, fetchedAt: 24 * MIN }, 5 * MIN)).toBe(false); // 間隔 5 分は 25 分から
    expect(isCatchup({ arrival: 0, fetchedAt: 25 * MIN }, 5 * MIN)).toBe(true);
    expect(isCatchup({ arrival: 0 }, MIN)).toBe(false);
  });
});

describe("新着の 1 回分（stepNotify）", () => {
  const setup = (...s: NotifySource[]) => {
    const db = tempDb();
    return { db, run: { db, cx: ctxOf(...s) } };
  };
  const put = (db: ReturnType<typeof tempDb>, id: string, text: string, arrival = NOW, fetched = NOW, key = "s1") => db.put(key, "p", it(id, text, arrival), fetched);

  test("知らせの 1 行の source・place・id を archive_read に渡すと、その発言の前後が全文で返る", async () => {
    const { db, run } = setup();
    put(db, "a", "前の発言", NOW - 2 * MIN, NOW - 2 * MIN);
    put(db, "b", "山田さん、長い本文の全文" + "あ".repeat(300), NOW, NOW);
    put(db, "c", "後の発言", NOW + MIN, NOW + MIN);
    const r = stepNotify(run, POS({ rowid: 1 }), W(), NOW + MIN, { isWork: work });
    const line = lines(r.out!.text).find((l) => l.startsWith("山田を含む｜"))!;
    expect(line).toContain("｜2026-11-24 12:00（");
    const m = /source=(\S+) place=(\S+) id=(\S+)/.exec(line)!;
    expect(m.slice(1)).toEqual(["s1", "p", "b"]);
    const read = await archiveRead({ source: m[1], place: m[2], id: m[3], count: 3 }, { db, sources: [{ key: "s1", label: "S1", placeName: (p: string) => p, link: () => "", images: () => [] } as never] });
    expect(read.items.map((i) => i.id)).toEqual(["a", "b", "c"]);
    expect(read.items[1]!.text).toContain("あ".repeat(300));
  });

  test("知らせ側でだけ壊れた読む先（収集役は読めている）の行も、位置を進めて飛ばさず、名前入りは「すぐ」で出す", () => {
    const db = tempDb();
    const settings = { userName: "山田", nameRe: "山田", sources: { g: { adapter: "good" }, b: { adapter: "bad" } } } as never;
    const built = buildSources(settings, [{ name: "good", create: (key, _c, deps) => new FakeSourceImpl(deps, key) }, { name: "bad", create: () => { throw new Error("知らせ側だけ合わない"); } }], readerDeps(db, settings));
    expect(built.map((s) => s.constructor === FakeSourceImpl)).toEqual([true, false]);
    put(db, "b1", "山田さん 大事", NOW, NOW, "b");
    put(db, "g1", "雑談", NOW, NOW, "g");
    const r = stepNotify({ db, cx: ctxOf(...(built as unknown as NotifySource[])) }, POS(), W(), NOW + MIN, { isWork: work });
    const l = lines(r.out!.text);
    expect(l[0]).toBe("保存庫の知らせ：すぐ 1・まとめ 1・異常 0");
    expect(r.out!.text).toContain("山田を含む｜");
    expect(r.out!.text).toContain("山田さん 大事");
    expect(r.out!.next.rowid).toBe(2);
  });
  test("位置（rowid）より後のものだけが出る。位置は上書きで変わらない", () => {
    const { db, run } = setup();
    put(db, "a", "一つ目");
    put(db, "b", "二つ目");
    put(db, "a2", "急ぎ");
    const r = stepNotify(run, POS({ rowid: 1 }), W(), NOW, { isWork: work });
    expect(r.out!.text).toContain("二つ目");
    expect(r.out!.text).not.toContain("一つ目");
    expect(r.out!.next.rowid).toBe(3);
    db.put("s1", "p", { ...it("a", "一つ目の編集", NOW), version: 2 }, NOW); // 古い発言の編集は rowid が変わらない
    const again = stepNotify(run, POS({ rowid: 3 }), W(), NOW + 99 * MIN, { isWork: work });
    expect(again.out).toBeNull();
  });
  describe("編集の知らせ直し（edit_seq）", () => {
    const edit = (db: ReturnType<typeof tempDb>, id: string, text: string, version: number, editedMs: number, key = "s1") =>
      db.put(key, "p", { ...it(id, text, NOW), version, editedMs }, NOW);
    const step = (run: { db: ReturnType<typeof tempDb>; cx: NotifyCtx }, pos: Pos) => stepNotify(run, pos, W(), NOW + MIN, { isWork: work });
    // 知らせ済みの位置（rowid・edit とも最大）
    const caughtUp = (db: ReturnType<typeof tempDb>) => POS({ rowid: maxRowid(db), edit: maxEditSeq(db) });

    test("知らせ済みの発言の編集は、編集後の本文と編集の印で 1 回だけ出る", () => {
      const { db, run } = setup();
      put(db, "a", "急ぎの依頼");
      const pos = caughtUp(db);
      edit(db, "a", "急ぎの依頼（変更後）", 2, NOW + 5 * MIN);
      const r = step(run, pos);
      expect(r.out!.text).toContain("（編集 ");
      expect(r.out!.text).toContain("急ぎの依頼（変更後）");
      expect(lines(r.out!.text).filter((l) => l.includes("急ぎの依頼（変更後）"))).toHaveLength(1);
      expect(step(run, r.out!.next).out).toBeNull();
    });
    test("知らせ前の発言の編集は、新着の行（編集の印なし）として 1 回だけ出る", () => {
      const { db, run } = setup();
      put(db, "a", "急ぎ 前");
      edit(db, "a", "急ぎ 後", 2, NOW + MIN);
      const r = step(run, POS());
      expect(lines(r.out!.text).filter((l) => l.includes("急ぎ 後"))).toHaveLength(1);
      expect(r.out!.text).not.toContain("（編集 ");
      expect(step(run, r.out!.next).out).toBeNull();
    });
    test("編集のない発言にリアクション（版が上がる）が付いても、何も出ない。編集済みでも二度目は出ない", () => {
      const { db, run } = setup();
      put(db, "a", "急ぎ");
      let pos = caughtUp(db);
      db.put("s1", "p", { ...it("a", "急ぎ", NOW), version: 2 }, NOW + MIN);
      expect(step(run, pos).out).toBeNull();
      edit(db, "a", "急ぎ 編集", 3, NOW + 2 * MIN);
      const r = step(run, pos);
      expect(r.out).not.toBeNull();
      pos = r.out!.next;
      db.put("s1", "p", { ...it("a", "急ぎ 編集", NOW), version: 4, editedMs: NOW + 2 * MIN }, NOW + 3 * MIN); // 編集時刻は同じ（リアクション）
      expect(step(run, pos).out).toBeNull();
    });
    test("編集時刻が逆順（B の 200 を先に、A の 100 を後に取り込む）でも、両方出る", () => {
      const a = src({ key: "a", label: "A" }), b = src({ key: "b", label: "B" });
      const { db, run } = setup(a, b);
      put(db, "x", "急ぎ A", NOW, NOW, "a");
      put(db, "y", "急ぎ B", NOW, NOW, "b");
      let pos = caughtUp(db);
      edit(db, "y", "急ぎ B 編集", 2, 200, "b");
      const r1 = step(run, pos);
      expect(r1.out!.text).toContain("急ぎ B 編集");
      pos = r1.out!.next;
      edit(db, "x", "急ぎ A 編集", 2, 100, "a");
      expect(step(run, pos).out!.text).toContain("急ぎ A 編集");
    });
    test("edit の無い古い位置は捨てられず、過去の編集はまとめて出ない", () => {
      const { db, run } = setup();
      put(db, "a", "急ぎ");
      edit(db, "a", "急ぎ 編集", 2, NOW + MIN);
      const old = { rowid: 1, marker: "", events: 0, downSince: 0, collectorDown: false };
      const parsed = parsePos(old)!;
      expect(parsed).not.toBeNull();
      expect(posArgs(parsed)).not.toContain("--edit");
      const { pos } = resolvePos(db, parseChildArgs(posArgs(parsed)), NOW, { old: null, acked: 0, collectorDown: false });
      expect(pos.rowid).toBe(1);
      expect(pos.edit).toBe(maxEditSeq(db));
      expect(step(run, pos).out).toBeNull();
      expect(parseChildArgs(posArgs({ ...parsed, edit: 4 })).edit).toBe(4);
    });
  });
  test("まとめ待ちは区切りまで出さず、区切りで出す。出せば位置は最大まで進み、待っている間の位置は新着の手前（新着のない所まで）", () => {
    const { db, run } = setup();
    put(db, "a", "雑談", NOW, NOW + 7 * MIN);
    put(db, "b", "雑談 2", NOW, NOW + 8 * MIN);
    const early = stepNotify(run, POS(), W(), NOW + 14 * MIN, { isWork: work });
    expect(early.out).toBeNull();
    expect(early.idle.rowid).toBe(0);
    const due = stepNotify(run, POS(), W(), NOW + 15 * MIN, { isWork: work });
    expect(lines(due.out!.text)[0]).toBe("保存庫の知らせ：すぐ 0・まとめ 2・異常 0");
    expect(due.out!.text).toContain("まとめ｜S1｜場所 p｜花子｜");
    expect(due.out!.next.rowid).toBe(2);
    // 新着に当たらない行しかないときは、待ちの位置が最大まで進む
    const none = setup(src({ newsCondition: () => ({ sql: "m.id='nothing'", params: [] }) }));
    put(none.db, "a", "x");
    const idle = stepNotify(none.run, POS(), W(), NOW, { isWork: work });
    expect([idle.out, idle.idle.rowid]).toEqual([null, 1]);
  });
  test("業務時間外の区切りは毎時 0 分", () => {
    const { db, run } = setup();
    put(db, "a", "雑談", NOW, NOW + 7 * MIN);
    expect(stepNotify(run, POS(), W(), NOW + 59 * MIN, { isWork: off }).out).toBeNull();
    expect(stepNotify(run, POS(), W(), NOW + 60 * MIN, { isWork: off }).out).not.toBeNull();
  });
  test("すぐ（本文にユーザーの名前・読む先の条件）が 1 件でもあれば区切りを待たず、まとめ待ちの残りも一緒に出す。すぐが先に並ぶ", () => {
    const { db, run } = setup();
    put(db, "a", "雑談");
    put(db, "b", "山田さんへ");
    put(db, "c", "急ぎの件");
    const r = stepNotify(run, POS(), W(), NOW + MIN, { isWork: work });
    const l = lines(r.out!.text);
    expect(l[0]).toBe("保存庫の知らせ：すぐ 2・まとめ 1・異常 0");
    expect(l.slice(1).map((x) => x.split("｜")[0])).toEqual(["山田を含む", "指定", "まとめ"]);
    expect(r.out!.next.rowid).toBe(3);
  });
  test("1 通は 100 行まで。すぐを先に並べてから切り、超えた分は件数だけ（位置は最大まで進む）", () => {
    const { db, run } = setup();
    for (let i = 0; i < 105; i++) put(db, `n${i}`, `雑談 ${i}`);
    for (let i = 0; i < 3; i++) put(db, `u${i}`, `急ぎ ${i}`); // すぐは後ろの rowid
    const r = stepNotify(run, POS(), W(), NOW + MIN, { isWork: work });
    const l = lines(r.out!.text);
    expect(l).toHaveLength(1 + MAX_PER_NOTICE + 1);
    expect(l.slice(1, 4).map((x) => x.split("｜")[0])).toEqual(["指定", "指定", "指定"]);
    expect(l.at(-1)).toContain("ほか 8 件（すぐ 0・まとめ 8）");
    expect(r.out!.next.rowid).toBe(108);
    // すぐが 100 件を超えるときの内訳
    const b = setup();
    for (let i = 0; i < 102; i++) put(b.db, `u${i}`, `急ぎ ${i}`);
    expect(stepNotify(b.run, POS(), W(), NOW, { isWork: work }).out!.text).toContain("ほか 2 件（すぐ 2・まとめ 0）");
  });
  test("止まっていた間に取り込んだ分（取り込みまで 10 分以上）は行にせず、読む先ごとの件数と範囲にまとめる。すぐのものには当てない", () => {
    const { db, run } = setup();
    put(db, "old1", "古い雑談 1", NOW - 3 * 3600_000, NOW);
    put(db, "old2", "古い雑談 2", NOW - 2 * 3600_000, NOW);
    put(db, "new", "新しい雑談", NOW - 2 * MIN, NOW);
    put(db, "urg", "急ぎだが遅れて取り込んだ", NOW - 3 * 3600_000, NOW);
    const r = stepNotify(run, POS(), W(), NOW + 15 * MIN, { isWork: work });
    const t = r.out!.text;
    expect(t).not.toContain("古い雑談");
    expect(t).toContain("新しい雑談");
    expect(t).toContain("遅れて取り込んだ"); // すぐは 1 行ずつ
    expect(t).toContain("止まっていた間に取り込んだ分：S1 2 件（");
    expect(r.out!.next.rowid).toBe(4);
  });
  test("異常の記録は、位置（events）より後の行だけを出し、出した分まで位置を進める。すぐ・まとめが無くても出る。新着の位置は進めない", () => {
    const { db, run } = setup();
    appendEvent({ t: NOW, key: "all", kind: "k1", state: "open", msg: "前の異常", source: "x" });
    appendEvent({ t: NOW, key: "s1", kind: "k2", state: "open", msg: "新しい異常", source: "x" });
    put(db, "a", "雑談", NOW, NOW + 7 * MIN);
    const r = stepNotify(run, POS({ events: 1 }), W(), NOW + MIN, { isWork: work });
    expect(r.out!.text).toContain("新しい異常");
    expect(r.out!.text).not.toContain("前の異常");
    expect(r.out!.text).toContain("新着なし・異常 1");
    expect([r.out!.next.events, r.out!.next.rowid]).toEqual([2, 0]); // まとめ待ちは残す
    expect(stepNotify(run, r.out!.next, W(), NOW + MIN, { isWork: work }).out).toBeNull();
  });
  test("events.jsonl が位置より短くなっていたら（作り直し）最初から読む", () => {
    const cx = ctxOf();
    appendEvent({ t: NOW, key: "all", kind: "k", state: "open", msg: "一つだけ", source: "x" });
    const r = takeEvents(cx, 5);
    expect(r.lines).toHaveLength(1);
    expect(r.total).toBe(1);
    expect(takeEvents(cx, 1).lines).toEqual([]);
  });
});

describe("位置の確かめ（resolvePos）", () => {
  const env = { old: null, acked: 0, collectorDown: false };
  test("DB の印が違えば、最大の rowid から始めて 1 回知らせる（印は今のものに）", () => {
    const db = tempDb();
    db.put("s1", "p", it("a", "x", NOW), NOW);
    db.put("s1", "p", it("b", "y", NOW), NOW);
    const mk = db.getMeta("", "db_marker")!;
    expect(mk).toBeTruthy();
    const r = resolvePos(db, { after: 1, marker: "別の印", events: 3 }, NOW, env);
    expect(r.pos).toMatchObject({ rowid: 2, marker: mk, events: 3 });
    expect(r.note).toContain("作り直されていた");
    const same = resolvePos(db, { after: 1, marker: mk, events: 3 }, NOW, env);
    expect([same.pos.rowid, same.note]).toEqual([1, null]);
  });
  test("印が空の位置（印のない古い DB の間に作ったもの）は、DB の印を取り入れるだけで知らせない", () => {
    const db = tempDb();
    db.put("s1", "p", it("a", "x", NOW), NOW);
    const r = resolvePos(db, { after: 0, marker: "" }, NOW, env);
    expect([r.pos.rowid, r.pos.marker, r.note]).toEqual([0, db.getMeta("", "db_marker")!, null]);
  });
  test("位置が最大より大きければ最大に戻す", () => {
    const db = tempDb();
    db.put("s1", "p", it("a", "x", NOW), NOW);
    const mk = db.getMeta("", "db_marker")!;
    expect(resolvePos(db, { after: 99, marker: mk }, NOW, env).pos.rowid).toBe(1);
    expect(maxRowid(db)).toBe(1);
  });
  test("位置が無いとき：今までの控えの最も古い読みの 30 分前より後に取り込まれた、知らせ済みでない最小の rowid の手前から", () => {
    const db = tempDb();
    db.put("s1", "p", it("old", "x", NOW), NOW - 3 * 3600_000); // 控えの読みより前に取り込んだ（対象外）
    db.put("s1", "p", it("known", "x", NOW), NOW - 20 * MIN); // 知らせ済み
    db.put("s1", "p", it("mid", "x", NOW), NOW - 10 * MIN);
    db.put("s1", "p", it("last", "x", NOW), NOW);
    const old = { cursor: { s1: NOW - 5 * MIN, s2: NOW - 2 * MIN }, known: { "s1|p|known": NOW } };
    expect(initialRowid(db, old, NOW)).toBe(2); // known(2) を除いた最小 mid(3) の手前
    expect(resolvePos(db, {}, NOW, { old, acked: 7, collectorDown: true }).pos).toMatchObject({ rowid: 2, events: 7, collectorDown: true });
    expect(initialRowid(db, null, NOW)).toBe(1); // 控えが無ければ 20 分前（−30 分）から。known の指定が無いので known(2) から
    expect(initialRowid(tempDb(), null, NOW)).toBe(0);
    const allKnown = { cursor: { s1: NOW - 5 * MIN }, known: { "s1|p|known": 1, "s1|p|mid": 1, "s1|p|last": 1 } };
    expect(initialRowid(db, allKnown, NOW)).toBe(4); // 抜けなし：全部知らせ済みなら最大から
  });
});

describe("子との約束（inbox-proto）", () => {
  const pos: Pos = { rowid: 12, marker: "abc", events: 3, downSince: 99, collectorDown: true };
  test("位置は引数に写して読み戻せる。位置が無ければ引数も無い", () => {
    expect(posArgs(null)).toEqual([]);
    const a = parseChildArgs(posArgs(pos));
    expect(a).toEqual({ after: 12, marker: "abc", events: 3, downSince: 99, down: true });
    expect(parseChildArgs(["--wait"])).toEqual({ after: undefined, marker: undefined, events: undefined, downSince: undefined, down: undefined });
    expect(parseChildArgs(posArgs({ ...pos, marker: "" })).marker).toBe("");
  });
  test("出力は最後の「{」の行から読む。形が違えば null", () => {
    const o = JSON.stringify({ text: "知らせ", next: pos });
    expect(parseChildOut(`ログ\n${o}\n`)).toEqual({ text: "知らせ", next: pos });
    expect(parseChildOut("{壊れた")).toBeNull();
    expect(parseChildOut(JSON.stringify({ text: "x", next: { ...pos, rowid: -1 } }))).toBeNull();
    expect(parsePos({ ...pos, marker: 1 })).toBeNull();
    expect(parseChildOut("")).toBeNull();
  });
});

describe("収集役の止まり", () => {
  test("止まりが 1 分続いたら異常を書き、位置のあとの行として出る。二度は出ない。戻れば「直った」", () => {
    const cx = notifyCtx(tempDb());
    const w: Watch = { downSince: 0, collectorDown: false, graceUntil: 0, lastTick: 1000 };
    let down = true;
    const h = ((): any => ({ stalled: down ? [{ source: "collector", min: 12 }] : [] })) as any;
    watchCollector(cx, w, 1000 + 15_000, h); // 止まりを見つけた
    expect(readEvents()).toHaveLength(0);
    watchCollector(cx, w, 1000 + 15_000 + 61_000, h); // 1 分続いた
    expect(readEvents().map((e) => e.state)).toEqual(["open"]);
    const a = takeEvents(cx, 0);
    expect(a.lines).toHaveLength(1);
    expect(a.lines[0]).toContain("収集役が止まっている（12 分）");
    expect(takeEvents(cx, a.total).lines).toEqual([]);
    down = false;
    watchCollector(cx, w, 1000 + 15_000 + 80_000, h);
    expect(takeEvents(cx, a.total).lines[0]).toContain("直った");
  });
  test("catchupLines は読む先ごとの件数と範囲", () => {
    const cx = ctxOf();
    const mk = (a: number): NewsItem => ({ source: "s1", place: "p", id: String(a), arrival: a, sender: null, text: "", fromMe: false, mentionsMe: false, placeName: "", url: "", ref: "" });
    expect(catchupLines(cx, [mk(NOW), mk(NOW + 3600_000)])).toEqual([expect.stringContaining("S1 2 件（11/24 12:00〜11/24 13:00）")]);
  });
});
