import "./preload.ts";
// 芯の試験：収集の回（lib/collect.ts）・共通の表への入れ口（lib/db.ts）・新着の引き方（lib/news.ts）。
// 取り込み口は偽物（実在の取り込み口のコードは読まない）。時計は偽物で、本物の時間は待たない
import { describe, expect, test } from "bun:test";
import { Database } from "bun:sqlite";
import { existsSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Collector, HANG_GRACE_MS, HANG_MS, NO_SUCCESS_MS } from "../../lib/archive/lib/collect.ts";
import { Db } from "../../lib/archive/lib/db.ts";
import { newsAfter } from "../../lib/archive/lib/news.ts";
import { ReadError, type Source, type SourceStatus } from "../../lib/archive/lib/source.ts";
import { FakeClock } from "./fake-clock.ts";
import { FakeSourceImpl, fakeDeps, item, MemAlerts, MemStore, newStatus } from "./fake-source.ts";

const MIN = 60_000;
const flush = () => new Promise<void>((r) => setTimeout(r, 0)); // 待たされている処理が進む分だけ譲る（本物の時間は待たない）

// 偽の読む先を、芯の収集の回に載せる
function rig(keys: string[] = ["a", "b"], over: { wokeAt?: () => number } = {}) {
  const clock = new FakeClock();
  const store = new MemStore();
  const alerts = new Map<string, MemAlerts>();
  const statuses = new Map<string, SourceStatus>(keys.map((k) => [k, newStatus()]));
  const logs: string[] = [];
  let saves = 0;
  const exits: number[] = [];
  const sources = keys.map((k) => new FakeSourceImpl(fakeDeps({ store, clock }), k));
  const col = new Collector({
    sources, store, clock, log: (s) => logs.push(s), progress: () => {}, exit: (c) => void exits.push(c),
    alerts: (k) => alerts.get(k) ?? (alerts.set(k, new MemAlerts()), alerts.get(k)!),
    statusOf: (k) => statuses.get(k) ?? (statuses.set(k, newStatus()), statuses.get(k)!),
    startedAt: clock.now(), wokeAt: over.wokeAt ?? (() => 0), checkWake: () => {}, save: () => { saves++; },
  });
  const al = (k: string) => alerts.get(k)!;
  return { clock, store, sources, col, logs, exits, al, st: (k: string) => statuses.get(k)!, saves: () => saves };
}

describe("収集の回（Collector）", () => {
  test("読む先の 1 つが読めなくても、ほかの読む先は読む（失敗は状態に残るだけで、回は落ちない）", async () => {
    const r = rig();
    r.sources[0]!.failNext(new ReadError("network", "切れた"));
    r.sources[1]!.feed("p", [item("100"), item("200")]);
    await r.col.round();
    expect(r.st("a").last_error).toBe("network");
    expect(r.st("a").last_ok).toBe(0);
    expect(r.st("b").last_error).toBeNull();
    expect(r.st("b").last_ok).toBe(r.clock.now());
    expect([r.st("b").messages, r.st("a").messages]).toEqual([2, 0]); // 件数は読む先ごとに数える
    expect(r.saves()).toBeGreaterThanOrEqual(2);
  });

  test("読めた回で、最後に読めた時刻・最新の発言の時刻・件数が状態に入る", async () => {
    const r = rig(["a"]);
    r.sources[0]!.feed("p", [item("100", 1, "x", 5000), item("200", 1, "y", 9000)]);
    await r.col.round();
    expect([r.st("a").last_try, r.st("a").last_ok, r.st("a").messages, r.st("a").last_arrival]).toEqual([r.clock.now(), r.clock.now(), 2, 9000]);
  });

  test("想定外のエラー（ReadError でないもの）は bug として記録して知らせ、次に読めれば閉じる", async () => {
    const r = rig(["a"]);
    r.sources[0]!.failNext(new Error("壊れた") as never);
    await r.col.round();
    expect(r.st("a").last_error).toBe("bug");
    expect(r.al("a").isOpen("bug")).toBe(true);
    r.clock.advance(5 * MIN);
    await r.col.round();
    expect([r.st("a").last_error, r.al("a").isOpen("bug")]).toEqual([null, false]);
  });

  test("ReadError の種類ごと：shape・empty は異常を開いて次に読めれば閉じる。auth・network は種類を記録するだけ（HTTP の状態つき）", async () => {
    const r = rig(["a"]);
    const s = r.sources[0]!;
    s.failNext(new ReadError("shape", "形が違う"));
    await r.col.round();
    expect([r.st("a").last_error, r.al("a").isOpen("shape")]).toEqual(["shape", true]);
    expect(r.al("a").openKinds.get("shape")).toContain("形が違う");
    r.clock.advance(5 * MIN);
    s.failNext(new ReadError("empty", "0 件だった"));
    await r.col.round();
    expect([r.st("a").last_error, r.al("a").isOpen("empty"), r.al("a").isOpen("shape")]).toEqual(["empty", true, true]); // shape は読めるまで開いたまま
    expect(r.al("a").openKinds.get("empty")).toContain("0 件だった");
    r.clock.advance(5 * MIN);
    await r.col.round();
    expect([r.st("a").last_error, r.al("a").isOpen("empty"), r.al("a").isOpen("shape")]).toEqual([null, false, false]);
    r.clock.advance(5 * MIN);
    s.failNext(new ReadError("auth", "認証", { status: 401 }));
    await r.col.round();
    expect([r.st("a").last_error, r.al("a").openKinds.size]).toEqual(["auth 401", 0]);
  });

  test("throttle は、言われた秒数（1〜10 分に収める）が過ぎるまで、その読む先だけ読まない", async () => {
    for (const [sec, waitMs] of [[30, MIN], [200, 200_000], [9999, 10 * MIN]] as const) {
      const r = rig();
      r.sources[0]!.failNext(new ReadError("throttle", "待て", { retryAfterSec: sec }));
      await r.col.round();
      expect(r.st("a").last_error).toBe("throttle");
      expect(r.al("a").openKinds.size).toBe(0);
      expect(r.sources.map((s) => s.rounds)).toEqual([1, 1]);
      r.clock.advance(waitMs - 1);
      await r.col.round();
      expect(r.sources.map((s) => s.rounds)).toEqual([1, r.sources[1]!.intervalMs <= waitMs - 1 ? 2 : 1]); // a はまだ待つ
      r.clock.advance(1);
      await r.col.round();
      expect(r.sources[0]!.rounds).toBe(2);
    }
  });

  test("throttle で待ちを言われないときは、1 分から続くたびに倍にする（10 分まで）。読めれば 1 分に戻る", async () => {
    const r = rig(["a"]);
    const s = r.sources[0]!;
    const readsAfter = async (waitMin: number) => {
      s.failNext(new ReadError("throttle", "待て"));
      const n = s.rounds;
      await r.col.round();
      expect(s.rounds).toBe(n + 1); // この回は読んだ
      r.clock.advance(waitMin * MIN - 1);
      await r.col.round();
      expect(s.rounds).toBe(n + 1); // 待ちの途中は読まない
      r.clock.advance(1);
    };
    for (const m of [1, 2, 4, 8, 10, 10]) await readsAfter(m);
    await r.col.round(); // 読めた
    expect(r.st("a").last_error).toBeNull();
    r.clock.advance(5 * MIN);
    await readsAfter(1); // 倍にした数え方は、読めたところで 1 分に戻る
    const n = s.rounds;
    await r.col.round();
    expect(s.rounds).toBe(n + 1); // 1 分たてば読む（10 分のままではない）
  });

  test("固まった読む先は HANG_MS で打ち切って、その読む先だけに hang を開く。ほかの読む先は読み、次に読めれば hang を閉じる", async () => {
    const r = rig();
    r.sources[0]!.hangNext(true);
    r.sources[1]!.feed("p", [item("1")]);
    const p = r.col.round();
    await flush();
    expect(r.sources.map((s) => s.rounds)).toEqual([1, 0]); // a が返らないので b はまだ
    r.clock.advance(HANG_MS - 1);
    await flush();
    expect(r.al("a")?.isOpen("hang") ?? false).toBe(false); // 時間が来るまでは打ち切らない
    r.clock.advance(1);
    await p;
    expect([r.al("a").isOpen("hang"), r.st("a").last_error]).toEqual([true, "hang"]);
    expect(r.al("a").openKinds.get("hang")).toContain("8 分");
    expect(r.sources.map((s) => s.rounds)).toEqual([1, 1]); // b は同じ回に読めた
    expect([r.al("b")?.isOpen("hang") ?? false, r.st("b").last_error, r.st("b").messages]).toEqual([false, null, 1]);
    expect(r.exits).toEqual([]);
    r.clock.advance(5 * MIN);
    await r.col.round();
    expect([r.al("a").isOpen("hang"), r.st("a").last_error]).toEqual([false, null]); // 次に読めれば閉じる
    expect(r.sources.map((s) => s.rounds)).toEqual([2, 2]);
  });

  test("読む先が進んだ（touch）ら、固まりの数え直し。打ち切りに応じない読む先は、猶予（HANG_GRACE_MS）のあと収集役を終わらせる（コード 3）", async () => {
    const r = rig(["a", "b"]);
    r.sources[0]!.hangNext(false); // 打ち切りに応じない
    const p = r.col.round();
    await flush();
    r.clock.advance(HANG_MS - 1000);
    r.col.touch(); // 進んだ
    r.clock.advance(HANG_MS - 1000);
    await flush();
    expect(r.exits).toEqual([]);
    expect(r.al("a")?.isOpen("hang") ?? false).toBe(false); // 進んでいるので打ち切らない
    r.clock.advance(1000);
    await flush();
    r.clock.advance(HANG_GRACE_MS - 1);
    await flush();
    expect(r.exits).toEqual([]); // 猶予の途中
    r.clock.advance(1);
    await p;
    expect(r.exits).toEqual([3]);
    expect(r.al("a").isOpen("hang")).toBe(true);
  });

  test("synthetic の行（取り込み口が作った行）は、件数と最新の発言の時刻に数えない（それだけが入っていても quiet を隠さない）", async () => {
    const r = rig(["a"]);
    r.sources[0]!.feed("p", [item("1", 1, "x", 5000), { ...item("2", 1, "y", 9000), synthetic: true }]);
    await r.col.round();
    expect([r.st("a").messages, r.st("a").last_arrival]).toEqual([1, 5000]);
  });

  test("読む間隔（intervalMs）が来るまでは読まない。次の回までの待ちは 1 秒〜1 分", async () => {
    const r = rig(["a"]);
    await r.col.round();
    expect(r.col.nextWait()).toBe(MIN); // 間隔 5 分 → 上限の 1 分
    r.clock.advance(r.sources[0]!.intervalMs - 500);
    expect(r.col.nextWait()).toBe(1000); // あと 0.5 秒 → 下限の 1 秒
    await r.col.round();
    expect(r.sources[0]!.rounds).toBe(1);
    r.clock.advance(500);
    await r.col.round();
    expect(r.sources[0]!.rounds).toBe(2);
    r.clock.advance(r.sources[0]!.intervalMs - 30_000);
    expect(r.col.nextWait()).toBe(30_000);
  });

  test("読めない時間が続くと no_success を開く。サインイン切れ（login_required）のときは開かず、スリープ明けは戻った時刻から数える", async () => {
    const r = rig(["a"]);
    const s = r.sources[0]!;
    s.failNext(new ReadError("network", "切れた"));
    await r.col.round();
    expect(r.al("a").isOpen("no_success")).toBe(false);
    r.clock.advance(NO_SUCCESS_MS + MIN);
    s.failNext(new ReadError("network", "切れた"));
    await r.col.round();
    expect(r.al("a").openKinds.get("no_success")).toContain("16 分読めていない");
    s.feed("p", [item("1")]);
    r.clock.advance(5 * MIN);
    await r.col.round();
    expect(r.al("a").isOpen("no_success")).toBe(false); // 読めれば閉じる

    const q = rig(["a"]);
    q.clock.advance(NO_SUCCESS_MS + MIN);
    q.st("a").login_required = true; // サインイン切れ（本物では読む先が立てる）
    q.sources[0]!.failNext(new ReadError("auth", "x"));
    await q.col.round();
    expect(q.al("a").isOpen("no_success")).toBe(false);

    let woke = 0;
    const w = rig(["a"], { wokeAt: () => woke });
    w.clock.advance(NO_SUCCESS_MS + MIN);
    woke = w.clock.now(); // スリープから戻ったところ
    w.sources[0]!.failNext(new ReadError("network", "x"));
    await w.col.round();
    expect(w.al("a").isOpen("no_success")).toBe(false);
  });

  test("読めたとき、その読む先の clearOnOk の異常も閉じる（ほかの異常は閉じない）", async () => {
    const r = rig(["a"]);
    r.sources[0]!.failNext(new ReadError("network", "x"));
    await r.col.round();
    const al = r.al("a");
    al.open("auth", "認証");
    al.open("other", "ほか");
    r.sources[0]!.clearOnOk = ["auth"];
    r.clock.advance(5 * MIN);
    await r.col.round();
    expect([al.isOpen("auth"), al.isOpen("other")]).toEqual([false, true]);
  });
});

describe("共通の表への入れ口（Db）", () => {
  test(":memory: で開ける。まだないフォルダの下の DB も作れる", () => {
    const m = new Db(":memory:");
    expect(m.put("s1", "p", item("100", 1, "初め", 1000), 10)).toBe("new");
    const p = join(mkdtempSync(join(tmpdir(), "chat-archive-core-")), "a", "b", "x.db");
    const d = new Db(p);
    expect(d.put("s1", "p", item("100", 1, "初め", 1000), 10)).toBe("new");
    expect(existsSync(p)).toBe(true);
  });
  const db = () => new Db(join(mkdtempSync(join(tmpdir(), "chat-archive-core-")), "c.db"));
  test("新しい版だけが上書きする。同じ版・古い版は変えない。件数と最新の発言の時刻は読む先ごとに数える", () => {
    const d = db();
    expect(d.put("s1", "p", item("100", 1, "初め", 1000), 10)).toBe("new");
    expect(d.put("s1", "p", item("100", 1, "同じ版", 1000), 20)).toBe("same");
    expect(d.put("s1", "p", item("100", 2, "直した", 1000), 30)).toBe("updated");
    expect(d.put("s1", "p", item("100", 1, "古い版", 1000), 40)).toBe("same");
    expect(d.query("SELECT text, fetched_at FROM messages WHERE id='100'")).toEqual([{ text: "直した", fetched_at: 30 }]);
    d.put("s1", "p", item("200", 1, "x", 5000), 50);
    d.put("s2", "p", item("100", 1, "別の読む先", 9000), 50); // 場所と ID が同じでも、読む先が違えば別の発言
    expect([d.counts("s1"), d.counts("s2"), d.counts("s3")]).toEqual([{ messages: 2, lastArrival: 5000 }, { messages: 1, lastArrival: 9000 }, { messages: 0, lastArrival: 0 }]);
    expect([d.has("s1", "p", "100"), d.has("s1", "q", "100"), d.has("s3", "p", "100")]).toEqual([true, false, false]);
    expect(d.putMany("s1", "p", [item("100", 2), item("300"), item("100", 3, "更に直した")], 60)).toEqual({ new: 1, updated: 1, same: 1 });
    d.setMeta("s1", "me", "m1");
    d.setMeta("s1", "me", "m2");
    expect([d.getMeta("s1", "me"), d.getMeta("s2", "me")]).toEqual(["m2", null]);
  });
  test("synthetic の行（取り込み口が作った行）は数えない。版が上がって synthetic が変われば、数え方も変わる。fetched_at の索引がある", () => {
    const d = db();
    d.put("s1", "p", item("1", 1, "x", 7000), 1);
    d.put("s1", "p", { ...item("2", 1, "x", 8000), synthetic: true }, 2);
    expect(d.counts("s1")).toEqual({ messages: 1, lastArrival: 7000 }); // synthetic は数えない
    expect(d.query("SELECT synthetic FROM messages WHERE id='2'")).toEqual([{ synthetic: 1 }]);
    expect(d.query("EXPLAIN QUERY PLAN SELECT * FROM messages WHERE source='s1' AND fetched_at>=5").map((x: any) => x.detail).join(" ")).toContain("messages_fetched");
    d.put("s1", "p", { ...item("2", 2, "x", 8000), synthetic: false }, 3); // 版が上がって synthetic でなくなった行は数える
    expect(d.counts("s1")).toEqual({ messages: 2, lastArrival: 8000 });
    d.put("s1", "p", { ...item("2", 3, "x", 8000), synthetic: true }, 4); // 逆に、synthetic になった行は数えない
    expect(d.counts("s1")).toEqual({ messages: 1, lastArrival: 7000 });
  });
});

describe("新着の引き方（newsAfter）：取り込み口の条件は、芯の条件を破れない", () => {
  test("条件が OR を含んでも、消された発言・別の読む先の発言は出ない。位置（rowid）より後のものだけ出る", () => {
    const d = new Db(join(mkdtempSync(join(tmpdir(), "chat-archive-core-")), "n.db"));
    const NOW = Date.UTC(2026, 10, 16, 3, 0, 0);
    const mk = (id: string, over: Partial<ReturnType<typeof item>> = {}) => ({ ...item(id, 1, `本文 ${id}`, NOW), ...over });
    d.put("s1", "p", mk("1"), NOW);
    d.put("s1", "p", mk("2", { deleted: true }), NOW); // 消された
    d.put("s1", "p", mk("3", { arrivalMs: NOW - 3 * 86400_000 }), NOW); // 古い発言でも、位置のあとに入ったなら新着
    d.put("s2", "p", mk("4"), NOW); // 別の読む先
    const src = new FakeSourceImpl(fakeDeps({ store: d, clock: new FakeClock(NOW) }), "s1") as FakeSourceImpl & Source;
    src.newsCondition = () => ({ sql: "1=1 OR m.deleted=1", params: [] });
    const got = newsAfter(d, src, 0);
    expect(got.map((x) => x.id)).toEqual(["1", "3"]);
    expect(got.map((x) => x.rowid)).toEqual([1, 3]);
    expect(newsAfter(d, src, 1).map((x) => x.id)).toEqual(["3"]); // 位置より前は出ない
    expect(newsAfter(d, src, 0, 1).map((x) => x.id)).toEqual(["1"]); // upto より後は出ない
    expect(newsAfter(d, src, 3)).toEqual([]);
    expect([got[0]!.source, got[0]!.place, got[0]!.placeName, got[0]!.url, got[0]!.ref]).toEqual(["s1", "p", "場所 p", "https://fake.example/p/1", "p・1"]);
  });

  test("読む先が fromMe を決められる（本人の ID が控えになくても、読む先が「本人が送った」と言えば fromMe）", () => {
    const d = new Db(join(mkdtempSync(join(tmpdir(), "chat-archive-core-")), "f.db"));
    const NOW = Date.UTC(2026, 10, 16, 3, 0, 0);
    d.put("s1", "sent", item("1", 1, "x", NOW), NOW);
    d.put("s1", "in", item("2", 1, "y", NOW), NOW);
    const src = new FakeSourceImpl(fakeDeps({ store: d, clock: new FakeClock(NOW) }), "s1") as FakeSourceImpl & Source;
    expect(newsAfter(d, src, 0).map((x) => x.fromMe)).toEqual([false, false]);
    src.fromMe = (it) => it.place === "sent";
    expect(newsAfter(d, src, 0).map((x) => [x.place, x.fromMe])).toEqual([["sent", true], ["in", false]]);
  });
});
