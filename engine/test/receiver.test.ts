// 受信機の親の見回り（app/receiver.ts）：錠・版・起こし方を差し替えて、起こす条件・失敗の数え方を確かめる
import { describe, expect, test } from "bun:test";
import { createReceiver, RECEIVER_ALERT } from "../lib/app/receiver.ts";

const NEW = "C:\\v\\2\\engine\\lib\\archive";
const OLD = "C:\\v\\1\\engine\\lib\\archive";

function setup() {
  const st = { pid: 0, ver: null as string | null, enabled: true, parentOk: true as boolean | null, started: 0, startPid: 4242 as number | undefined, breakaway: true, linkThrows: false };
  const calls: string[] = [];
  const raised: string[] = [];
  const resolved: string[] = [];
  const logs: string[] = [];
  const r = createReceiver({
    enabled: () => st.enabled,
    holder: () => st.pid,
    isParent: () => st.parentOk,
    parentVersion: () => st.ver,
    myVersion: () => NEW,
    sameVersion: (a, b) => a.toLowerCase() === b.toLowerCase(),
    parts: () => { calls.push("parts"); },
    link: () => { calls.push("link"); if (st.linkThrows) throw new Error("普通のフォルダ"); },
    start: () => { calls.push("start"); st.started++; return { pid: st.startPid, breakaway: st.breakaway }; },
    alerts: { raise: (k) => (raised.push(k), true), resolve: (k) => (resolved.push(k), true) },
    log: (x) => { logs.push(x); },
  });
  return { st, r, calls, raised, resolved, logs };
}

describe("受信機の親の見回り", () => {
  test("親が居ない：.core を張り直してから起こす（順序）", () => {
    const s = setup();
    s.r.tick();
    expect(s.calls).toEqual(["parts", "link", "start"]); // 部品の .core が先（親の様子に関わらず）
    expect(s.r.status().parent).toBe("down");
  });

  test("今の版の親が居る：何も起こさない", () => {
    const s = setup();
    s.st.pid = 10; s.st.ver = NEW.toUpperCase();
    s.r.tick();
    expect(s.calls).not.toContain("start");
    expect(s.calls).not.toContain("link");
    expect(s.r.status().parent).toBe("fresh");
  });

  test("古い版の親が居る：張り直して待つだけ（重ねて起こさない）。5 分居座れば [異常]、終わって新しい親が来れば [直った]", () => {
    const s = setup();
    s.st.pid = 10; s.st.ver = OLD;
    for (let i = 0; i < 4; i++) s.r.tick();
    expect(s.calls.filter((c) => c === "start").length).toBe(0);
    expect(s.calls.filter((c) => c === "link").length).toBe(4);
    expect(s.raised).toEqual([]);
    s.r.tick();
    expect(s.raised).toEqual([RECEIVER_ALERT]);
    s.st.ver = NEW;
    s.r.tick();
    expect(s.resolved).toEqual([RECEIVER_ALERT]);
  });

  test("pid が親でない（使い回し）なら居ないものとして起こす。確かめられない（null）なら居るものとして重ねない", () => {
    const s = setup();
    s.st.pid = 10; s.st.ver = NEW; s.st.parentOk = false;
    s.r.tick();
    expect(s.st.started).toBe(1);
    const t = setup();
    t.st.pid = 10; t.st.ver = OLD; t.st.parentOk = null;
    t.r.tick();
    expect(t.st.started).toBe(0);
  });

  test("起こしたのに次の見回りで居ない：3 回続けたら [異常] を 1 度だけ。今の版の親が来れば [直った]", () => {
    const s = setup();
    s.r.tick(); // 起こす（1 回目）
    s.r.tick(); // 居ない：失敗 1・起こし直す
    s.r.tick(); // 失敗 2
    expect(s.raised).toEqual([]);
    s.r.tick(); // 失敗 3
    expect(s.raised).toEqual([RECEIVER_ALERT]);
    s.r.tick(); // 失敗 4：重ねない
    expect(s.raised).toEqual([RECEIVER_ALERT]);
    expect(s.st.started).toBe(5);
    s.st.pid = 9; s.st.ver = NEW;
    s.r.tick();
    expect(s.resolved).toEqual([RECEIVER_ALERT]);
  });

  test("起こして居座れば（途中で今の版になれば）失敗を数え直す", () => {
    const s = setup();
    s.r.tick(); s.r.tick(); s.r.tick(); // 失敗 2
    s.st.pid = 9; s.st.ver = NEW;
    s.r.tick();
    s.st.pid = 0;
    s.r.tick(); // 起こす
    s.r.tick(); // 失敗 1
    s.r.tick(); // 失敗 2
    expect(s.raised).toEqual([]);
  });

  test("pid が取れない・張れない・起こせないも失敗として数える", () => {
    const a = setup();
    a.st.startPid = undefined;
    for (let i = 0; i < 3; i++) a.r.tick();
    expect(a.raised).toEqual([RECEIVER_ALERT]);
    const b = setup();
    b.st.linkThrows = true;
    for (let i = 0; i < 3; i++) b.r.tick();
    expect(b.raised).toEqual([RECEIVER_ALERT]);
    expect(b.st.started).toBe(0); // 張れないうちは起こさない
  });

  test("部品の .core の見回りは、親が今の版でも古くても居なくても、毎回呼ぶ（親が元気だと張られない、にならない）", () => {
    const fresh = setup();
    fresh.st.pid = 10; fresh.st.ver = NEW;
    fresh.r.tick(); fresh.r.tick();
    expect(fresh.calls).toEqual(["parts", "parts"]);
    const stale = setup();
    stale.st.pid = 10; stale.st.ver = OLD;
    stale.r.tick();
    expect(stale.calls).toContain("parts");
    const down = setup();
    down.st.linkThrows = true;
    down.r.tick();
    expect(down.calls.filter((c) => c === "parts").length, "親の .core が張れなくても、部品の見回りは先に済んでいる").toBe(1);
  });

  test("設定がない PC では何もしない", () => {
    const s = setup();
    s.st.enabled = false;
    s.r.tick();
    expect(s.calls, "部品の見回りだけ（設定を足したときにすぐ読める）。親は起こさない").toEqual(["parts"]);
    expect(s.r.status().parent).toBe("off");
  });

  test("設定を外した最初の見回りで [異常] を下げ、数えをやり直す（1 度だけ）。付け直せば、また最初から数える", () => {
    const s = setup();
    for (let i = 0; i < 3; i++) s.r.tick(); // 起こす・失敗 1・失敗 2
    s.r.tick(); // 失敗 3：[異常]
    expect(s.raised).toEqual([RECEIVER_ALERT]);
    s.st.enabled = false;
    s.r.tick(); s.r.tick();
    expect(s.resolved, "1 度だけ下げる").toEqual([RECEIVER_ALERT]);
    expect(s.r.status().fails).toBe(0);
    s.st.enabled = true;
    s.r.tick(); // 起こす：前の「起こした」が残っていれば、ここで失敗に数えられる
    expect(s.r.status().fails).toBe(0);
  });

  test("サーバーのジョブから抜けられずに起こしたら、1 度だけ記録に残す（抜けられたら残さない）", () => {
    const a = setup();
    a.st.breakaway = false;
    a.r.tick(); a.r.tick(); a.r.tick();
    expect(a.logs.filter((l) => l.includes("ジョブから抜けられなかった")).length).toBe(1);
    const b = setup();
    b.r.tick(); b.r.tick();
    expect(b.logs.filter((l) => l.includes("ジョブから抜けられなかった")).length).toBe(0);
  });
});
