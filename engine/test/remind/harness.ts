// リマインドの試験の共通部分。時刻・待ち・休みは差し替えて、本当には待たない。時刻帯（TZ）を変えて同じ試験を流す
// （日本時間の暦で数えるので、どの時刻帯でも同じ結果になる）。表は一時フォルダに置き、本物の時計の家には触らない
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as rule from "../../lib/remind/rule.ts";
import * as store from "../../lib/remind/store.ts";
import * as patrol from "../../lib/remind/patrol.ts";

export const tmp = mkdtempSync(join(tmpdir(), "aw-remind-"));
afterAll(() => rmSync(tmp, { recursive: true, force: true }));

// 旧 clock の試験が使っていた名前（R）。fireDue は、見回りが ok のあとにやること（選ぶ → 印 → 書く）を 1 つにしたもの
function fireDue(file: string, now: number, isOff: (d: string) => boolean = rule.lazyOff()) {
  const l = store.loadChecked(file);
  if (l.error) return { list: [] as any[], readError: l.error, transient: l.transient };
  const list = patrol.selectDue(l.data, now, isOff);
  if (list.length) store.save(patrol.markFired(l.data, list.map((r) => r.id), now, isOff), file, now);
  return { list: list as any[] };
}
export const R: any = { ...rule, ...store, ...patrol, fireDue, load: (f: string) => store.loadChecked(f).data };

let tzTag = "";
export const baseTz = () => tzTag === "既定"; // 時刻帯に関わらない重い確かめは、既定の回だけ
export const check = (label: string, ok: boolean, info: unknown = "") => {
  if (!ok) throw new Error(`${label} ${JSON.stringify(info, (_k, v) => (typeof v === "bigint" ? String(v) : v))}`);
  expect(ok).toBe(true);
};
export const sec = (name: string, fn: () => unknown) => test(name, fn as () => void);
export const TZS = [undefined, "UTC", "America/Los_Angeles", "Pacific/Kiritimati"] as const;
export function runTz(suite: () => void) {
  for (const tz of TZS)
    describe(`TZ=${tz ?? "既定"}`, () => {
      let orig: string | undefined;
      beforeAll(() => {
        orig = process.env.TZ;
        if (tz) process.env.TZ = tz;
        else if (orig === undefined) delete process.env.TZ;
        tzTag = tz ?? "既定";
      });
      afterAll(() => {
        if (orig === undefined) delete process.env.TZ;
        else process.env.TZ = orig;
        tzTag = "";
      });
      suite();
    });
}

export const MIN = 60_000;
export const DAYMS = 86_400_000;
export const tk = (ms: number) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(ms);
export const fileN = (() => { let i = 0; return () => join(tmp, `r${i++}.json`); })();
export const readF = (f: string) => JSON.parse(readFileSync(f, "utf8"));
export const ms = (at: string) => rule.parseAt(at) as number;
export const J = (s: string) => new Date(ms(s));
export const none = () => false;
// 項目（表の 1 行）。rec はくり返し（every は決まった書き方で渡す。登録は at の 1 分前）
export const mk = (id: string, at: string, extra: object = {}) => ({ id, at, text: `文${id}`, createdAt: "2026-11-01T00:00:00.000Z", ...extra });
export const rec = (id: string, at: string, every: string, extra: object = {}) => ({ ...mk(id, at), createdAt: new Date(ms(at) - MIN).toISOString(), every, ...extra });
export const wr = (f: string, items: object[], next = 99, extra: object = {}) => writeFileSync(f, JSON.stringify({ next, items, ...extra }));

// 差し替える時計。sleepSync は本当には待たず、時計を進めるだけ。slept に待った長さが残る。進まないまま呼ばれ続けたら投げる
export type FakeClock = { t: number; calls: number; slept: number[]; now: () => number; sleepSync: (ms: number) => void; advance: (ms: number) => void };
export function fakeClock(start: number = ms("2026-11-17 09:00")): FakeClock {
  const c: FakeClock = {
    t: start, calls: 0, slept: [],
    now: () => { if (++c.calls > 50_000) throw new Error("時計が進まないまま呼ばれ続けた"); return c.t; },
    sleepSync: (m: number) => { c.slept.push(m); c.t += m; },
    advance: (m: number) => { c.t += m; },
  };
  return c;
}
export { mkdirSync, writeFileSync };
