// どの取り込み口にも同じに流す共通の試験。登録した全部の fake（adapters の Adapter.fake）に、同じ約束を確かめる
import { describe, expect, test } from "bun:test";
import { ReadError, type Deps, type FakeSource } from "../../lib/archive/lib/source.ts";
import { fakeDeps, item, newStatus, type MemStore } from "./fake-source.ts";

export function contract(name: string, make: (deps: Deps) => FakeSource) {
  const setup = () => {
    const deps = fakeDeps();
    return { deps, src: make(deps), store: deps.store as MemStore };
  };
  describe(`取り込み口の共通の約束：${name}`, () => {
    test("読む先の項目が揃っている", () => {
      const { src } = setup();
      expect(src.key).toBeTruthy();
      expect(src.label).toBeTruthy();
      expect(src.intervalMs).toBeGreaterThan(0);
      expect(src.staleMs).toBeGreaterThanOrEqual(src.intervalMs);
      expect(src.clearOnOk.every((k) => typeof k === "string" && k)).toBe(true);
      expect(src.quietWorkHours === null || src.quietWorkHours > 0).toBe(true);
    });

    test("読むと項目が入り、同じものをもう一度読んでも増えない", async () => {
      const { src, store } = setup();
      const ac = new AbortController();
      src.feed("p1", [item("100"), item("200")]);
      await src.readRound(ac.signal);
      expect(store.has(src.key, "p1", "100") && store.has(src.key, "p1", "200")).toBe(true);
      expect(store.counts(src.key).messages).toBe(2);
      src.feed("p1", [item("100"), item("200")]);
      await src.readRound(ac.signal);
      expect(store.counts(src.key).messages).toBe(2);
      expect(src.rounds).toBe(2);
    });

    test("新しい版だけが古い版を置き換える", async () => {
      const { src, store } = setup();
      const ac = new AbortController();
      src.feed("p1", [item("100", 2, "新")]);
      await src.readRound(ac.signal);
      src.feed("p1", [item("100", 1, "古")]);
      await src.readRound(ac.signal);
      expect(store.rows.get([src.key, "p1", "100"].join("\u0000"))!.item.text).toBe("新");
    });

    test("読めない理由は ReadError の種類で渡る（throttle は待つ秒数つき）", async () => {
      const { src } = setup();
      const ac = new AbortController();
      for (const kind of ["auth", "throttle", "network", "shape", "empty", "config"] as const) {
        src.failNext(new ReadError(kind, "理由", kind === "throttle" ? { retryAfterSec: 30 } : {}));
        const e = await src.readRound(ac.signal).catch((x) => x);
        expect(e).toBeInstanceOf(ReadError);
        expect(e.kind).toBe(kind);
        if (kind === "throttle") expect(e.retryAfterSec).toBe(30);
      }
      expect(() => new ReadError("bogus" as never, "x")).toThrow();
      // 失敗のあとも、次の回は読める
      src.feed("p1", [item("100")]);
      await src.readRound(ac.signal);
    });

    test("signal が立てば、返らない読みも速やかに戻る", async () => {
      const { src } = setup();
      const ac = new AbortController();
      src.hangNext(true);
      const p = src.readRound(ac.signal);
      ac.abort();
      await p; // 戻らなければ、この試験が終わらない
      const done = new AbortController();
      done.abort();
      src.hangNext(true);
      await src.readRound(done.signal);
    });

    test("知らせの条件・名前・リンク・検索用の ID を返す", () => {
      const { src } = setup();
      const c = src.newsCondition();
      expect(c.sql.split("?").length - 1).toBe(c.params.length);
      expect(src.placeName("p1")).toBeTruthy();
      expect(src.link("p1", "100")).toMatch(/^https?:\/\//);
      expect(src.ref("p1", "100")).toContain("100");
      const why = src.urgentWhy({ source: src.key, place: "p1", id: "1", arrival: 0, sender: null, text: "", fromMe: false, mentionsMe: false, placeName: "", url: "", ref: "" });
      expect(why === null || typeof why === "string").toBe(true);
      expect(typeof src.allowWrite({ method: "POST", url: "https://x.example/" })).toBe("boolean");
      expect(typeof src.summary(newStatus())).toBe("string");
    });
  });
}
