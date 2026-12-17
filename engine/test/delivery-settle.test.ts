// 配送の決着の知らせ（onSettled）と控えに入れない配送（volatile）、[異常]・[直った] の口（app/alerts.ts）の試験。実行体は偽物
import { describe, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Sess } from "../lib/core/delivery.ts";
import type { DeliveryEnv } from "../lib/core/delivery.ts";
import { Emitter } from "../lib/core/events.ts";
import { PermissionBook } from "../lib/core/permission.ts";
import type { CoreEvent, LaunchSpec, RuntimeDriver, RuntimeEvent, RuntimeSession } from "../lib/core/ports.ts";
import type { Rec } from "../lib/core/agent-state.ts";
import { createAlerts, readAlerts } from "../lib/app/alerts.ts";

class Fake implements RuntimeSession {
  private queue: RuntimeEvent[] = [];
  private wake: (() => void) | null = null;
  private done = false;
  constructor(readonly spec: LaunchSpec) {}
  emit(e: RuntimeEvent) {
    this.queue.push(e);
    this.wake?.();
  }
  end() {
    this.done = true;
    this.wake?.();
  }
  events: AsyncIterable<RuntimeEvent> = {
    [Symbol.asyncIterator]: () => ({
      next: async () => {
        while (!this.queue.length && !this.done) await new Promise<void>((r) => (this.wake = r));
        this.wake = null;
        return this.queue.length ? { value: this.queue.shift()!, done: false } : { value: undefined, done: true };
      },
    }),
  };
  send() {}
  withdraw() {}
  async interrupt() {}
  close() {
    this.end();
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function until(cond: () => unknown, what: string, ms = 3000) {
  const t0 = Date.now();
  while (!cond()) {
    if (Date.now() - t0 > ms) throw new Error(`待ち切れない: ${what}`);
    await sleep(1);
  }
}

function setup(o: { settleMs?: number; preflight?: { ok: true } | { ok: false; message: string }; has?: boolean; seen?: (id: string) => boolean; runtimeMissing?: boolean } = {}) {
  const sessions: Fake[] = [];
  const recs: Record<string, Rec> = {};
  const driver: RuntimeDriver = {
    id: "fake",
    label: "Fake",
    capabilities: { model: "actual", subagents: "separated", permission: "interactive", usage: { tokens: true, cost: true } },
    preflight: () => o.preflight ?? { ok: true },
    checkDef: () => null,
    hasConversation: () => false,
    confirmDelivered: (_x, ids) => new Set(ids.filter((i) => o.seen?.(i))),
    readTranscript: () => ({ items: [], next: "0" }),
    start: (spec) => {
      const s = new Fake(spec);
      sessions.push(s);
      return s;
    },
    reap: () => {},
    attachMemory: async () => {},
  };
  const emitter = new Emitter<CoreEvent>(() => {});
  const book = new PermissionBook({ emit: (e) => emitter.emit(e), notifier: { notify: async () => ({ sent: 0, failed: 0 }) }, log: () => {}, answerTimeoutMs: 600000, secretary: "sec" });
  const env: DeliveryEnv = {
    driverOf: () => (o.runtimeMissing ? undefined : driver), // 登録されていない実行体（定義の間違い）
    events: emitter,
    cards: book,
    timing: { idleCloseMs: 5, startTimeoutMs: 60000, settleMs: o.settleMs },
    secretary: "sec",
    agents: { has: () => o.has ?? true, runtimeOf: () => undefined, labelOf: (n) => n, defHash: () => "H", defNotice: () => "N" },
    rec: (a) => (recs[a] ??= {} as Rec),
    save: () => {},
    saveSoon: () => {},
    lowMemory: () => false,
    paused: () => false,
    launchSpec: () => ({ cwd: "/x", instructions: "I", tools: [], toolInstructions: "", toolKits: [], memoryDir: "/m", agentHome: "/h" }),
    notifyAgent: () => {},
    recordUsage: () => {},
    onConnected: () => {},
    log: () => {},
  };
  const s = new Sess("a1", "id-1", env);
  const calls: boolean[] = [];
  const watch = { onSettled: (ok: boolean) => void calls.push(ok), volatile: true };
  return { s, sessions, calls, watch, recs };
}
type A = ReturnType<typeof setup>;
const connect = (a: A, n = 0) => a.sessions[n].emit({ t: "connected", sessionId: "id-1" } as RuntimeEvent);
const busy = (a: A, b: boolean, n = 0) => a.sessions[n].emit({ t: "state", busy: b } as RuntimeEvent);

describe("決着の知らせ（onSettled）", () => {
  test("ターンがエラーなく終われば ok を 1 回だけ", async () => {
    const a = setup();
    a.s.deliver("N", a.watch);
    connect(a);
    busy(a, true);
    busy(a, false);
    await until(() => a.calls.length, "ok");
    busy(a, true);
    busy(a, false);
    await sleep(20);
    expect(a.calls).toEqual([true]);
  });

  test("エラーで終わったターン・中断されたターンは ng", async () => {
    for (const interrupted of [false, true]) {
      const a = setup();
      a.s.deliver("N", a.watch);
      connect(a);
      busy(a, true);
      a.sessions[0].emit({ t: "turnEnd", ok: false, interrupted, message: "x" } as RuntimeEvent);
      busy(a, false);
      await until(() => a.calls.length, "ng");
      expect(a.calls).toEqual([false]);
    }
  });

  test("渡して手すきになる前に閉じたら ng（あとで手すきになっても重ねない）", async () => {
    const a = setup();
    a.s.deliver("N", a.watch);
    connect(a);
    busy(a, true);
    await until(() => a.s.phase === "running", "つながった");
    a.s.close("閉じた");
    expect(a.calls).toEqual([false]);
    await sleep(20);
    expect(a.calls).toEqual([false]);
  });

  test("実行体の準備ができないあいだは持つ（すぐ ng にしない）。決着の上限で取り下げて ng。準備ができて open すれば届いて ok", async () => {
    const o: { preflight: { ok: true } | { ok: false; message: string } } = { preflight: { ok: false, message: "使えない" } };
    const a = setup({ ...o, settleMs: 30 });
    a.s.deliver("N", a.watch);
    expect(a.calls).toEqual([]);
    expect(a.s.waiting.length).toBe(1);
    await until(() => a.calls.length, "決着の上限で ng");
    expect(a.calls).toEqual([false]);
    expect(a.s.waiting.length).toBe(0); // 取り下げた（あとで届いて、持ち主の出し直しと二重にならない）
  });

  test("準備ができないあいだに持ったものは、準備ができて open すれば届き、手すきで ok", async () => {
    const o: { preflight: { ok: true } | { ok: false; message: string } } = { preflight: { ok: false, message: "使えない" } };
    const a = setup(o);
    a.s.deliver("N", a.watch);
    expect(a.calls).toEqual([]);
    o.preflight = { ok: true };
    a.s.open();
    connect(a);
    busy(a, true);
    busy(a, false);
    await until(() => a.calls.length, "ok");
    expect(a.calls).toEqual([true]);
  });

  test("諦めた（実行体が登録されていない・定義がしまわれている）・しまわれたら ng", async () => {
    const a = setup({ runtimeMissing: true });
    a.s.deliver("N", a.watch);
    expect(a.calls).toEqual([false]);
    const b = setup();
    b.s.deliver("N", b.watch);
    connect(b);
    busy(b, true);
    await until(() => b.s.inflight.length, "渡した");
    b.s.retire();
    expect(b.calls).toEqual([false]);
    const c = setup({ has: false });
    c.s.deliver("N", c.watch);
    expect(c.calls).toEqual([false]);
  });

  test("落ちたとき：会話に出ていたもの（途中まで処理した）は ng、出ていないものは届け直して手すきで ok", async () => {
    const seen = new Set<string>(["d-seen"]);
    const a = setup({ seen: (id) => seen.has(id) });
    const calls2: boolean[] = [];
    a.s.deliver("seen", { ...a.watch, id: "d-seen" });
    a.s.deliver("unseen", { onSettled: (ok) => void calls2.push(ok), volatile: true, id: "d-unseen" });
    connect(a);
    busy(a, true);
    await until(() => a.s.inflight.length === 2, "2 通渡した");
    a.sessions[0].end(); // 手すきになる前に落ちた
    await until(() => a.calls.length, "会話に出ていたものの決着");
    expect(a.calls).toEqual([false]);
    expect(calls2).toEqual([]); // 届け直し待ち
    await until(() => a.sessions.length === 2, "起こし直し", 8000);
    connect(a, 1);
    busy(a, true, 1);
    busy(a, false, 1);
    await until(() => calls2.length, "届け直して ok");
    expect(calls2).toEqual([true]);
    expect(a.calls).toEqual([false]);
  }, 12000);

  test("決着の上限（settleMs）を過ぎたら ng。まだ待っているだけのものは取り下げる（あとで届いて二重にならない）", async () => {
    const a = setup({ settleMs: 15 });
    a.s.deliver("N", a.watch); // つながらないまま待たせる
    expect(a.s.waiting.length + a.s.inflight.length).toBe(1);
    await sleep(60);
    expect(a.calls).toEqual([false]);
    expect(a.s.waiting.length).toBe(0);
  });

  test("上限の時間切れで ng にしたあと、手すきになっても ok を重ねない", async () => {
    const a = setup({ settleMs: 15 });
    a.s.deliver("N", a.watch);
    connect(a);
    busy(a, true);
    await until(() => a.s.inflight.length, "渡した");
    await until(() => a.calls.length, "時間切れの ng");
    busy(a, false);
    await sleep(30);
    expect(a.calls).toEqual([false]);
  });

  test("onSettled が例外を投げても、同じ手すきで決着するほかの配送には届く", async () => {
    const a = setup();
    const second: boolean[] = [];
    a.s.deliver("1", { onSettled: () => { throw new Error("x"); }, volatile: true });
    a.s.deliver("2", { onSettled: (ok) => void second.push(ok), volatile: true });
    connect(a);
    busy(a, true);
    await until(() => a.s.inflight.length === 2, "2 通渡した");
    busy(a, false);
    await until(() => second.length, "2 通目の決着");
    expect(second).toEqual([true]);
  });

  test("onSettled が例外を投げても、配送は止まらず 1 回だけ", async () => {
    const a = setup();
    let n = 0;
    a.s.deliver("N", {
      onSettled: () => {
        n++;
        throw new Error("x");
      },
      volatile: true,
    });
    connect(a);
    busy(a, true);
    busy(a, false);
    await until(() => n, "呼ばれた");
    busy(a, true);
    busy(a, false);
    await sleep(15);
    expect(n).toBe(1);
  });
});

describe("ターン終わりでの決着（idle を待たない）", () => {
  const taken = (a: A, ids: string[]) => a.sessions[0].emit({ t: "taken", ids } as RuntimeEvent);
  const turnEnd = (a: A, o: object = { ok: true }) => a.sessions[0].emit({ t: "turnEnd", ...o } as RuntimeEvent);
  const start = async (a: A, ids: string[]) => {
    for (const id of ids) a.s.deliver(id, { ...a.watch, id });
    connect(a);
    busy(a, true);
    await until(() => a.s.inflight.length === ids.length, "渡した");
  };

  test("裏の処理が残って手すきが来なくても、取り込んだターンが ok で終われば onSettled(true)", async () => {
    const a = setup();
    await start(a, ["d1"]);
    taken(a, ["d1"]);
    turnEnd(a);
    await until(() => a.calls.length, "ターン終わりの決着");
    expect(a.calls).toEqual([true]);
    expect(a.s.inflight.length).toBe(1); // 後始末は手すきで（inflight は残る）
  });

  test("失敗のターンは onSettled(false)：ids に入っているとき・ids が空のとき", async () => {
    for (const ids of [["d1"], []]) {
      const a = setup();
      await start(a, ["d1"]);
      taken(a, ["d1"]);
      turnEnd(a, { ok: false, interrupted: false, message: "x", ids });
      await until(() => a.calls.length, "ng");
      expect(a.calls).toEqual([false]);
    }
  });

  test("失敗のターンでは、取り込み済みの配送は ids に入っていなくても ng（出し直しになるだけで取りこぼさない側）", async () => {
    const a = setup();
    await start(a, ["d1", "d2"]);
    taken(a, ["d1", "d2"]);
    turnEnd(a, { ok: false, interrupted: false, message: "x", ids: ["d1"] });
    await until(() => a.calls.length === 2, "両方決着");
    expect(a.calls).toEqual([false, false]);
  });

  test("失敗の印（failed）が付いた配送は、あとの ok のターン終わりでも ng", async () => {
    const a = setup();
    await start(a, ["d1"]);
    turnEnd(a, { ok: false, interrupted: false, message: "x", ids: ["d1"] }); // 取り込みの知らせより先に失敗の印だけ付いた
    taken(a, ["d1"]);
    turnEnd(a);
    await until(() => a.calls.length, "ng");
    expect(a.calls).toEqual([false]);
  });

  test("取り込み前（taken なし）は ok のターン終わりで決着せず、手すきで決着する", async () => {
    const a = setup();
    await start(a, ["d1"]);
    turnEnd(a);
    await sleep(20);
    expect(a.calls).toEqual([]);
    busy(a, false);
    await until(() => a.calls.length, "手すきの決着");
    expect(a.calls).toEqual([true]);
  });

  test("あとのターンで取り込まれたものは、そのターンの終わりで決着する", async () => {
    const a = setup();
    await start(a, ["d1"]);
    turnEnd(a);
    await sleep(10);
    expect(a.calls).toEqual([]);
    taken(a, ["d1"]);
    turnEnd(a);
    await until(() => a.calls.length, "あとのターン終わり");
    expect(a.calls).toEqual([true]);
  });

  test("決着は 1 回だけ：ターン終わりで決着したあと手すきが来ても重ねない", async () => {
    const a = setup();
    await start(a, ["d1"]);
    taken(a, ["d1"]);
    turnEnd(a);
    await until(() => a.calls.length, "ターン終わりの決着");
    busy(a, false);
    await until(() => a.s.inflight.length === 0, "手すき");
    await sleep(20);
    expect(a.calls).toEqual([true]);
  });
});

describe("控えに入れない配送（volatile）", () => {
  test("volatile は session.json の届け途中に入らず、ふつうの知らせは入る", () => {
    const a = setup();
    a.s.deliver("V", { kind: "notice", volatile: true });
    expect(a.recs.a1.pending).toBeUndefined();
    a.s.deliver("P", { kind: "notice" });
    expect(a.recs.a1.pending?.map((p) => p.text)).toEqual(["P"]);
  });
});

describe("[異常]・[直った]", () => {
  const mk = () => {
    const dir = mkdtempSync(join(tmpdir(), "alerts-"));
    const file = join(dir, "alerts.json");
    const out: { notify: string[]; push: { title: string; tag: string; urgency: string }[] } = { notify: [], push: [] };
    const make = () =>
      createAlerts({ file, notify: (b) => void out.notify.push(b), push: (n) => void out.push.push(n), now: () => Date.parse("2026-11-24T00:00:00Z"), log: () => {} });
    return { dir, file, out, make };
  };
  test("同じ key は直るまで 2 回上げず、直ったときだけ [直った] を出す。status 用の控えに残る", () => {
    const t = mk();
    const al = t.make();
    expect(al.raise("child:notify", "新着の子が 3 回続けて落ちた")).toBe(true);
    expect(al.raise("child:notify", "新着の子が 3 回続けて落ちた")).toBe(false);
    expect(t.out.notify).toEqual(["[異常] 新着の子が 3 回続けて落ちた"]);
    expect(t.out.push.map((p) => [p.title, p.urgency])).toEqual([["[異常]", "high"]]);
    expect(readAlerts(t.file).map((a) => a.key)).toEqual(["child:notify"]);
    expect(al.resolve("child:other")).toBe(false);
    expect(al.resolve("child:notify", "戻った")).toBe(true);
    expect(al.resolve("child:notify")).toBe(false);
    expect(t.out.notify).toEqual(["[異常] 新着の子が 3 回続けて落ちた", "[直った] 戻った"]);
    expect(readAlerts(t.file)).toEqual([]);
    rmSync(t.dir, { recursive: true, force: true });
  });
  test("起動し直しても、上げたままの key は重ねない", () => {
    const t = mk();
    t.make().raise("receiver", "受信機が落ちている");
    const again = t.make();
    expect(again.raise("receiver", "受信機が落ちている")).toBe(false);
    expect(t.out.notify.length).toBe(1);
    expect(again.resolve("receiver")).toBe(true);
    expect(JSON.parse(readFileSync(t.file, "utf8"))).toEqual([]);
    rmSync(t.dir, { recursive: true, force: true });
  });
});
