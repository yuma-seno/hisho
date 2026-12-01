import "./preload.ts";
// 保存庫 DB の形の番号の試験：新しい版（user_version・取り込み口の schema:<名前>）は読み取り専用で開く・版を下げない・上げる移行の前だけ DB を写す（写せなければ移さない）。
// Db を直接開く（一時フォルダ）。収集の回は偽物の読む先で、時計は偽物
import { describe, expect, test } from "bun:test";
import { Database } from "bun:sqlite";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Collector, READONLY_KIND } from "../../lib/archive/lib/collect.ts";
import { CORE_VERSION, Db, backupDb, migrateAdapters, type AdapterSchema } from "../../lib/archive/lib/db.ts";
import { collectorStale, COLLECTOR_STALE_MS } from "../../lib/archive/lib/health.ts";
import { collectorUp } from "../../lib/archive/lib/image.ts";
import { FakeClock } from "./fake-clock.ts";
import { FakeSourceImpl, fakeDeps, item, MemAlerts, MemStore, newStatus } from "./fake-source.ts";

const dir = () => mkdtempSync(join(tmpdir(), "chat-archive-ver-"));
const AT = new Date("2026-11-30T01:02:03.000Z");
const STAMP = "20261130T010203";
// 取り込み口の表の偽物：migrate が呼ばれた from を控える
function adapter(name: string, schemaVersion: number | undefined, calls: number[] = []): AdapterSchema {
  return {
    name,
    schemaVersion,
    migrate: (db, from) => {
      calls.push(from);
      db.exec(`CREATE TABLE IF NOT EXISTS t_${name}(x)`);
    },
  };
}
const baks = (p: string) => readdirSync(dirname(p)).filter((f) => f.includes(".bak-"));
const metaOf = (d: Database, name: string) => (d.query("SELECT value FROM meta WHERE source='' AND key=?").get(`schema:${name}`) as any)?.value ?? null;
const readOnly = <T>(p: string, f: (d: Database) => T): T => {
  const d = new Database(p, { readonly: true });
  try {
    return f(d);
  } finally {
    d.close();
  }
};
const meta = (p: string, name: string) => readOnly(p, (d) => metaOf(d, name));
const uv = (p: string) => readOnly(p, (d) => (d.query("PRAGMA user_version").get() as any).user_version as number);
const seed = (p: string, adapters: AdapterSchema[] = []) => {
  const d = new Db(p, { adapters });
  d.put("s", "p", item("1", 1, "あ", 1000), 10);
  d.close();
};

describe("保存庫 DB：新しい版は読み取り専用", () => {
  test("user_version が今より大きい DB は、読み取り専用で開く：読める・書けない（put・setMeta・接続そのもの）・DB も版も変わらない・取り込み口の表も移さない", () => {
    const p = join(dir(), "a.db");
    seed(p);
    const x = new Database(p);
    x.exec(`PRAGMA user_version=${CORE_VERSION + 1}`);
    x.close();
    const calls: number[] = [];
    const d = new Db(p, { adapters: [adapter("a1", 1, calls)] });
    expect(d.readOnlyReason).toContain(`user_version ${CORE_VERSION + 1}`);
    expect(d.query("SELECT text FROM messages")).toEqual([{ text: "あ" }]); // 読める
    expect(() => d.put("s", "p", item("2", 1, "い", 1000), 20)).toThrow();
    expect(() => d.setMeta("s", "k", "v")).toThrow();
    expect(() => d.db.exec("INSERT INTO meta(source,key,value) VALUES('x','y','z')")).toThrow(); // 接続そのものが読み取り専用
    expect(calls).toEqual([]);
    d.close();
    expect(uv(p)).toBe(CORE_VERSION + 1);
    expect(meta(p, "a1")).toBeNull();
    expect(baks(p)).toEqual([]);
  });

  test("user_version が今と同じ DB は、今までどおり書ける（読み取り専用の理由は付かない）", () => {
    const p = join(dir(), "b.db");
    seed(p);
    const d = new Db(p);
    expect(d.readOnlyReason).toBeUndefined();
    expect(d.put("s", "p", item("2", 1, "い", 1000), 20)).toBe("new");
    d.close();
  });

  test("取り込み口の schema:<名前> が、その取り込み口の版より大きいときは、版を下げず・移さず・読み取り専用で開く（ほかの取り込み口の表も移さない）", () => {
    const p = join(dir(), "c.db");
    seed(p, [adapter("n1", 3)]);
    expect(meta(p, "n1")).toBe("3");
    const calls: number[] = [];
    const other: number[] = [];
    const d = new Db(p, { adapters: [adapter("n1", 2, calls), adapter("o1", 1, other)] });
    expect(d.readOnlyReason).toContain("n1 3 > 2");
    expect(() => d.put("s", "p", item("2", 1, "い", 1000), 20)).toThrow();
    d.close();
    expect(meta(p, "n1")).toBe("3"); // 下げない
    expect(calls).toEqual([]);
    expect(other).toEqual([]);
    expect(meta(p, "o1")).toBeNull();
  });

  test("migrateAdapters：from が版より大きいものは migrate せず、版も書き換えない。同じ・小さいものは今までどおり", () => {
    const p = join(dir(), "d.db");
    seed(p, [adapter("m1", 5)]);
    const d = new Database(p);
    const calls: number[] = [];
    migrateAdapters(d, [adapter("m1", 4, calls)]);
    expect(calls).toEqual([]);
    expect(metaOf(d, "m1")).toBe("5");
    migrateAdapters(d, [adapter("m1", 5, calls)]);
    migrateAdapters(d, [adapter("m1", 6, calls)]);
    expect(calls).toEqual([5, 5]);
    expect(metaOf(d, "m1")).toBe("6");
    d.close();
  });
});

describe("保存庫 DB：上げる移行の前だけ DB を写す", () => {
  test("既にある表を新しい版へ上げるときは、移す前に <DB>.bak-v<旧>-to-v<新>-<時刻> へ写す（写しは移す前の中身。移したあとの版は上がる）", () => {
    const p = join(dir(), "e.db");
    seed(p, [adapter("u1", 1)]);
    const calls: number[] = [];
    const d = new Db(p, { adapters: [adapter("u1", 2, calls)], at: AT });
    expect(d.readOnlyReason).toBeUndefined();
    expect(calls).toEqual([1]);
    expect(meta(p, "u1")).toBe("2");
    d.close();
    expect(baks(p)).toEqual([`e.db.bak-v1-to-v2-${STAMP}`]);
    const bak = `${p}.bak-v1-to-v2-${STAMP}`;
    expect(meta(bak, "u1")).toBe("1"); // 写しは移す前の版
    expect(readOnly(bak, (c) => c.query("SELECT text FROM messages").all())).toEqual([{ text: "あ" }]);
  });

  test("表を初めて作るとき（from が 0）・版が同じとき・新しい DB のとき・:memory: のときは、写さない", () => {
    const p = join(dir(), "f.db");
    new Db(p, { adapters: [adapter("z1", 2)], at: AT }).close(); // 新しい DB
    new Db(p, { adapters: [adapter("z1", 2)], at: AT }).close(); // 同じ版
    new Db(p, { adapters: [adapter("z2", 3)], at: AT }).close(); // 新しい取り込み口（from 0）
    expect(baks(p)).toEqual([]);
    new Db(":memory:", { adapters: [adapter("z1", 2)] }).close();
  });

  test("控えを作れないときは、何も移さず・版も上げず・読み取り専用で開く（控えの名前をフォルダで塞いで失敗させる）", () => {
    const p = join(dir(), "g.db");
    seed(p, [adapter("w1", 1)]);
    mkdirSync(`${p}.bak-v1-to-v2-${STAMP}`);
    const calls: number[] = [];
    const d = new Db(p, { adapters: [adapter("w1", 2, calls)], at: AT });
    expect(d.readOnlyReason).toContain("控えを作れなかった");
    expect(calls).toEqual([]);
    expect(() => d.put("s", "p", item("2", 1, "い", 1000), 20)).toThrow();
    expect(d.query("SELECT text FROM messages")).toEqual([{ text: "あ" }]); // 読める
    d.close();
    expect(meta(p, "w1")).toBe("1");
  });

  test("backupDb：写せたら名前を返す。毎回新しく取る（同じ旧・新の控えが前にあっても使い回さない）：別の時刻なら別の控えが増え、同じ名前なら今の中身で置き換わる。同じ名前がフォルダなら投げる", () => {
    const p = join(dir(), "h.db");
    seed(p);
    const d = new Database(p);
    const bak = `${p}.bak-v1-to-v2-${STAMP}`;
    expect(backupDb(d, p, 1, 2, AT)).toBe(bak);
    d.exec("INSERT INTO messages(source,place,id,version,fetched_at) VALUES('s','p','2',1,1)"); // 控えのあとに増えた中身
    const later = new Date(AT.getTime() + 5000);
    const second = backupDb(d, p, 1, 2, later);
    expect(second).toBe(`${p}.bak-v1-to-v2-20261130T010208`); // 前の控えを使わず、新しく取る
    expect(readOnly(second, (c) => c.query("SELECT count(*) n FROM messages").get())).toEqual({ n: 2 });
    expect(readOnly(bak, (c) => c.query("SELECT count(*) n FROM messages").get())).toEqual({ n: 1 }); // 前の控えは触らない
    expect(backupDb(d, p, 1, 2, AT)).toBe(bak); // 同じ名前は置き換える
    expect(readOnly(bak, (c) => c.query("SELECT count(*) n FROM messages").get())).toEqual({ n: 2 });
    expect(baks(p)).toHaveLength(2);
    mkdirSync(`${p}.bak-v2-to-v3-${STAMP}`);
    expect(() => backupDb(d, p, 2, 3, AT)).toThrow("もうある");
    d.close();
  });

  test("別の取り込み口を同じ旧・新の版に上げるときも、古い控えを使い回さず、今の DB の控えを新しく取る（何週間も前の控えを今回の控えにしない）", () => {
    const p = join(dir(), "h3.db");
    seed(p, [adapter("A", 1), adapter("B", 1)]);
    let d = new Db(p, { adapters: [adapter("A", 2), adapter("B", 1)], at: new Date("2026-11-01T00:00:00Z") });
    const first = d.backupPath!;
    for (let i = 0; i < 5; i++) d.put("s", "p", item(`n${i}`, 1, "い", 1000), 20);
    d.close();
    d = new Db(p, { adapters: [adapter("A", 2), adapter("B", 2)], at: new Date("2026-11-30T00:00:00Z") });
    expect(d.backupPath).not.toBe(first);
    expect(d.backupPath).toContain("20261130T000000");
    expect(readOnly(d.backupPath!, (c) => c.query("SELECT count(*) n FROM messages").get())).toEqual({ n: 6 }); // 今の DB と同じ中身
    d.close();
    expect(baks(p)).toHaveLength(2);
  });

  test("backupDb：写すのは .tmp で、写し終えてから名前を付ける。同じ名前の前の .tmp が残っていても、それを消して新しく取る", () => {
    const p = join(dir(), "h2.db");
    seed(p);
    const d = new Database(p);
    const stale = `${p}.bak-v1-to-v2-${STAMP}.tmp`;
    writeFileSync(stale, "途中");
    const out = backupDb(d, p, 1, 2, AT);
    expect(out).toBe(`${p}.bak-v1-to-v2-${STAMP}`);
    expect(existsSync(stale)).toBe(false);
    expect(baks(p)).toEqual([`h2.db.bak-v1-to-v2-${STAMP}`]);
    expect(readOnly(out, (c) => c.query("SELECT text FROM messages").all())).toEqual([{ text: "あ" }]); // 名前の付いたものは、最後まで写してある
    d.close();
  });

  test("起動のとき、控えの .tmp は旧・新の組を問わず全部消す（ほかの DB の控え・控えでないファイルは消さない）", () => {
    const p = join(dir(), "h4.db");
    seed(p, [adapter("u1", 1)]);
    const d0 = dirname(p);
    const stale = ["h4.db.bak-v1-to-v2-20200101T000000.tmp", "h4.db.bak-v1-to-v3-20200102T000000.tmp", "h4.db.bak-v7-to-v9-20200103T000000.tmp"];
    for (const n of stale) writeFileSync(join(d0, n), "途中");
    writeFileSync(join(d0, "other.db.bak-v1-to-v2-20200101T000000.tmp"), "別の DB");
    writeFileSync(join(d0, "h4.db.bak-v1-to-v2-20200101T000000"), "控え");
    writeFileSync(join(d0, "h4.db.note.tmp"), "控えでない");
    new Db(p, { adapters: [adapter("u1", 1)], at: AT }).close(); // 上げる移行がない起動でも掃除する
    expect(readdirSync(d0).filter((n) => n.endsWith(".tmp")).sort()).toEqual(["h4.db.note.tmp", "other.db.bak-v1-to-v2-20200101T000000.tmp"]);
    expect(existsSync(join(d0, "h4.db.bak-v1-to-v2-20200101T000000"))).toBe(true);
  });

  test("backupDb：空きが DB の大きさの 1.2 倍に足りなければ、写し始めずに投げる（足りていれば写す）", () => {
    const p = join(dir(), "i.db");
    seed(p);
    const d = new Database(p);
    const size = statSync(p).size;
    expect(() => backupDb(d, p, 1, 2, AT, () => Math.floor(size * 1.2) - 1)).toThrow("空きが足りない");
    expect(baks(p)).toEqual([]);
    expect(backupDb(d, p, 1, 2, AT, () => Math.ceil(size * 1.2))).toContain(".bak-v1-to-v2-");
    d.close();
  });

  test("backupDb：写し損ねたら、自分が作った途中のファイルを消して投げる", () => {
    const p = join(dir(), "j.db");
    seed(p);
    const seen: string[] = [];
    const broken = { query: () => ({ run: (out: string) => (seen.push(out), writeFileSync(out, "途中"), (() => { throw new Error("写せない"); })()) }) };
    expect(() => backupDb(broken as any, p, 1, 2, AT)).toThrow("写せない");
    expect(seen[0]!.endsWith(".tmp")).toBe(true); // 控えの名前には直接書かない
    expect(baks(p)).toEqual([]);
  });
});

describe("保存庫 DB：移行が落ちたとき・版が数でないとき", () => {
  // 表を 1 つ作ってから落ちる取り込み口（from が 1 以上で上げる移行になる）
  const failing = (calls: number[] = []): AdapterSchema => ({
    name: "u1",
    schemaVersion: 2,
    migrate: (db, from) => {
      calls.push(from);
      db.exec("CREATE TABLE half_done(x)");
      throw new Error("移行がこける");
    },
  });
  test("上げる移行が落ちたら、巻き戻して読み取り専用で開く（throw しない・作りかけの表が残らない・版は古いまま）。取った控えは消す（DB は元のままで要らない）：起こし直しても控えは残らない・増えない。理由に戻し方", () => {
    const p = join(dir(), "k.db");
    seed(p, [adapter("u1", 1)]);
    const calls: number[] = [];
    for (let i = 0; i < 3; i++) {
      const d = new Db(p, { adapters: [failing(calls)], at: new Date(AT.getTime() + i * 1000) });
      expect(d.readOnlyReason).toContain("上げられなかった");
      expect(d.readOnlyReason).toContain("DB は元のまま");
      expect(d.readOnlyReason).toContain("移行がこける");
      expect(d.readOnlyReason).toContain("hisho restart"); // 戻し方
      expect(d.backupPath).toBeUndefined();
      expect(() => d.put("s", "p", item("2", 1, "い", 1000), 20)).toThrow(); // 読み取り専用
      expect(d.query("SELECT text FROM messages")).toEqual([{ text: "あ" }]);
      expect(d.query("SELECT name FROM sqlite_master WHERE name='half_done'")).toEqual([]); // 巻き戻した
      d.close();
      expect(baks(p)).toEqual([]); // 失敗した回の控えは残らない
    }
    expect(calls).toEqual([1, 1, 1]);
    expect(meta(p, "u1")).toBe("1");
  });
  test("失敗した上げる移行のあとに直して上げ直すと、控えは新しく取り直され、成功した回だけ残る", () => {
    const p = join(dir(), "k3.db");
    seed(p, [adapter("u1", 1)]);
    new Db(p, { adapters: [failing()], at: AT }).close();
    expect(baks(p)).toEqual([]);
    const d = new Db(p, { adapters: [adapter("u1", 2)], at: new Date(AT.getTime() + 60_000) });
    expect(d.readOnlyReason).toBeUndefined();
    expect(d.backupPath).toContain("20261130T010303");
    d.close();
    expect(baks(p)).toEqual([`k3.db.bak-v1-to-v2-20261130T010303`]);
    expect(meta(p, "u1")).toBe("2");
  });
  test("上げる移行のない普段の起動で、移行が落ちたら、読み取り専用にせず投げる（supervise が起こし直す）。新しい DB を作るときも同じ。巻き戻しているので、直った取り込み口で開き直せば普通に作れる", () => {
    const p = join(dir(), "k2.db");
    const bad: AdapterSchema = { name: "z", schemaVersion: 1, migrate: (db) => (db.exec("CREATE TABLE half_done(x)"), (() => { throw new Error("こける"); })()) };
    expect(() => new Db(p, { adapters: [bad] })).toThrow("こける");
    expect(uv(p)).toBe(0);
    // 版が同じ起動（上げる移行ではない）の一時的な失敗
    const ok = new Db(p, { adapters: [adapter("z", 1)] });
    expect(ok.readOnlyReason).toBeUndefined();
    expect(ok.put("s", "p", item("1", 1, "あ", 1000), 10)).toBe("new");
    ok.close();
    expect(uv(p)).toBe(CORE_VERSION);
    let fail = true;
    const flaky: AdapterSchema = { name: "z", schemaVersion: 1, migrate: (db) => (db.exec("CREATE TABLE IF NOT EXISTS t_z(x)"), fail && (() => { throw new Error("一時的"); })()) };
    expect(() => new Db(p, { adapters: [flaky] })).toThrow("一時的");
    expect(baks(p)).toEqual([]);
    fail = false;
    const again = new Db(p, { adapters: [flaky] });
    expect(again.readOnlyReason).toBeUndefined();
    again.close();
  });
  test("取り込み口の版（meta の schema:<名前>）が数でない・小数・負のときは、新しい版と同じに読み取り専用（理由に生の値）：移さず・控えも作らない・版も書き換えない", () => {
    for (const [raw, tag] of [["abc", "a"], ["1.5", "b"], ["-1", "c"], ["", "d"]] as const) {
      const p = join(dir(), `v${tag}.db`);
      seed(p, [adapter("u1", 1)]);
      const x = new Database(p);
      x.query("UPDATE meta SET value=? WHERE source='' AND key='schema:u1'").run(raw);
      x.close();
      const calls: number[] = [];
      const d = new Db(p, { adapters: [adapter("u1", 2, calls)], at: AT });
      expect(d.readOnlyReason).toContain(`u1 ${JSON.stringify(raw)} > 2`);
      expect(() => d.put("s", "p", item("2", 1, "い", 1000), 20)).toThrow();
      d.close();
      expect(calls).toEqual([]);
      expect(baks(p)).toEqual([]);
      expect(meta(p, "u1")).toBe(raw);
    }
  });
});

describe("収集の回：DB が読み取り専用なら、読まずに異常で知らせ続ける", () => {
  function rig(reason: () => string | null) {
    const clock = new FakeClock();
    const store = new MemStore();
    const alerts = new Map<string, MemAlerts>();
    const src = new FakeSourceImpl(fakeDeps({ store, clock }), "a");
    src.feed("p", [item("100")]);
    let progress = 0,
      saves = 0;
    const col = new Collector({
      sources: [src],
      store,
      clock,
      log: () => {},
      progress: () => void progress++,
      exit: () => {},
      alerts: (k) => alerts.get(k) ?? (alerts.set(k, new MemAlerts()), alerts.get(k)!),
      statusOf: () => newStatus(),
      startedAt: clock.now(),
      wokeAt: () => 0,
      checkWake: () => {},
      save: () => void saves++,
      readOnly: reason,
    });
    return { col, store, all: () => alerts.get("all")!, progress: () => progress, saves: () => saves };
  }
  test("理由があるあいだは、何も読まず（件数が増えない）、全体の異常 db_readonly を開き、進んだ印・状態の保存は続ける。理由が消えたら閉じて、読む", async () => {
    let reason: string | null = "新しい版";
    const r = rig(() => reason);
    await r.col.round();
    expect(r.store.counts("a").messages).toBe(0);
    expect(r.all().openKinds.get(READONLY_KIND)).toBe("新しい版");
    expect(r.progress()).toBeGreaterThanOrEqual(1);
    expect(r.saves()).toBeGreaterThanOrEqual(1);
    reason = null;
    await r.col.round();
    expect(r.all().isOpen(READONLY_KIND)).toBe(false);
    expect(r.store.counts("a").messages).toBe(1);
  });
  test("読み取り専用のあいだは、次の回までの待ちを 1 分にする（1 秒ごとに回って状態を書き続けない）。そうでなければ最短 1 秒", () => {
    let reason: string | null = "新しい版";
    const r = rig(() => reason);
    expect(r.col.nextWait()).toBe(60_000);
    reason = null;
    expect(r.col.nextWait()).toBe(1000);
  });
});

describe("収集役の状態：DB を開く間（控えは同期で、状態を書き直せない）の busy_until", () => {
  test("updated_at が古くても、busy_until の前なら止まっているとみなさない（health・画像の頼みの収集役の確かめの両方）。busy_until を過ぎたら、また古さで見る。busy_until が無ければ従来どおり", () => {
    const now = 10_000_000;
    const old = now - COLLECTOR_STALE_MS - 1;
    expect(collectorStale({ updated_at: old }, now)).toBe(true);
    expect(collectorStale({ updated_at: now - COLLECTOR_STALE_MS }, now)).toBe(false);
    expect(collectorStale({ updated_at: old, busy_until: now + 1 }, now)).toBe(false);
    expect(collectorStale({ updated_at: old, busy_until: now }, now)).toBe(true);
    expect(collectorUp({ updated_at: old, pid: 1, busy_until: now + 1 }, now, () => true)).toBe(true);
    expect(collectorUp({ updated_at: old, pid: 1, busy_until: now + 1 }, now, () => false)).toBe(false); // プロセスが死んでいれば、猶予があっても動いていない
    expect(collectorUp({ updated_at: old, pid: 1 }, now, () => true)).toBe(false);
  });
});
