// 核（core/delivery.ts の Sess）だけの試験：実行体は偽物（RuntimeDriver）。Claude Code・置き場所・画面・本物の時計の置き場に頼らない
// 道筋の細かい決まり（失敗の数え方など）は session.test.ts（Claude の駆動役と合わせた通し）が守る。ここは核の口（ports）の約束だけを見る
import { describe, expect, test } from "bun:test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createAlerts } from "../lib/app/alerts.ts";
import { turnCauseHandler } from "../lib/app/turn-alert.ts";
import { newDelivery, Sess } from "../lib/core/delivery.ts";
import type { DeliveryEnv } from "../lib/core/delivery.ts";
import { Emitter } from "../lib/core/events.ts";
import { PermissionBook } from "../lib/core/permission.ts";
import type { CoreEvent, LaunchSpec, RuntimeDriver, RuntimeEvent, RuntimeHost, RuntimeSession } from "../lib/core/ports.ts";
import type { Rec } from "../lib/core/agent-state.ts";

class FakeSession implements RuntimeSession {
  sent: { id: string; text: string; fromHuman: boolean }[] = [];
  closed = 0;
  calls = 0; // send を呼ばれた回数（throwAt 番目の呼び出しで例外を投げる：閉じた会話に send した実行体の真似）
  throwAt = -1;
  onSend?: (m: { id: string }) => void;
  private queue: RuntimeEvent[] = [];
  private wake: (() => void) | null = null;
  private done = false;
  constructor(readonly spec: LaunchSpec, readonly host: RuntimeHost, readonly driverId = "fake") {}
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
  send(m: { id: string; text: string; fromHuman: boolean }) {
    this.onSend?.(m);
    if (this.calls++ === this.throwAt) throw new Error("会話が閉じている");
    this.sent.push(m);
  }
  async interrupt() {}
  close() {
    this.closed++;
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

// 偽の実行体は 2 つ（fake が既定、alt）。どちらも、呼ばれた口を calls に残す。conv はその実行体に会話ファイルがあるか、seen は会話ファイルに出ている入力の ID
type Fake = RuntimeDriver & { calls: string[]; conv: boolean; seen: Set<string>; marks: Set<string> | Error; results: number; answered: number };

function setup(o: { has?: boolean; conversation?: boolean; preflight?: { ok: true } | { ok: false; message: string }; idleCloseMs?: number; runtime?: string; name?: string; onTurnCause?: DeliveryEnv["onTurnCause"]; paused?: () => boolean } = {}) {
  const sessions: FakeSession[] = [];
  const events: CoreEvent[] = [];
  const told: [string, string][] = [];
  const recs: Record<string, Rec> = {};
  let saves = 0;
  const mk = (id: string, conv: boolean): Fake => {
    const d: Fake = {
      id,
      label: id,
      // 偽の実行体は 4 軸とも最上位（能力の試験は capabilities.test.ts）
      capabilities: { model: "actual", subagents: "separated", permission: "interactive", usage: { tokens: true, cost: true } },
      calls: [],
      conv,
      seen: new Set(),
      marks: new Set(), // 起こしてから会話ファイルに印が出た入力（Error＝読めない）
      results: 5, // 会話ファイルに出たツール結果の数
      answered: 5, // 本体のモデルが最後に発言した時点の results（これが増えれば、モデルは結果を受け取って次に進んだ）
      preflight: () => o.preflight ?? { ok: true },
      checkDef: () => null,
      hasConversation: (x) => (d.calls.push(`has ${x}`), d.conv),
      confirmDelivered: (x, ids) => (d.calls.push(`confirm ${x}`), new Set(ids.filter((i) => d.seen.has(i)))),
      readMarks: (x, ids) => {
        d.calls.push(`readMarks ${x} ${ids.length}`);
        if (d.marks instanceof Error) throw d.marks;
        const m = d.marks;
        return { seen: new Set(ids.filter((i) => m.has(i))), results: d.results, answered: d.answered };
      },
      readTranscript: (x) => (d.calls.push(`read ${x}`), { items: [], next: "0" }),
      release: (x) => void d.calls.push(`release ${x}`),
      start: (spec, host) => {
        const s = new FakeSession(spec, host, id);
        sessions.push(s);
        return s;
      },
      reap: () => {},
      attachMemory: async () => {},
    };
    return d;
  };
  const driver = mk("fake", o.conversation ?? false);
  const alt = mk("alt", false);
  const drivers = new Map<string, Fake>([[driver.id, driver], [alt.id, alt]]);
  const emitter = new Emitter<CoreEvent>(() => {});
  emitter.on((e) => events.push(e));
  const book = new PermissionBook({ emit: (e) => emitter.emit(e), notifier: { notify: async () => ({ sent: 0, failed: 0 }) }, log: () => {}, answerTimeoutMs: 600000, secretary: "sec" });
  const env: DeliveryEnv = {
    driverOf: (r) => drivers.get(r ?? "fake"),
    events: emitter,
    cards: book,
    timing: { idleCloseMs: o.idleCloseMs ?? 20, startTimeoutMs: 60000 },
    secretary: "sec",
    agents: { has: (n) => (n === (o.name ?? "a1") ? (o.has ?? true) : n === "peer"), runtimeOf: () => o.runtime, labelOf: (n) => `L-${n}`, defHash: () => "H", defNotice: (n) => `NOTICE ${n}` },
    rec: (a) => (recs[a] ??= {} as Rec),
    save: () => void saves++,
    saveSoon: () => void saves++,
    lowMemory: () => false,
    paused: () => o.paused?.() ?? false,
    launchSpec: () => ({ cwd: "/x", instructions: "I", tools: [], toolInstructions: "", toolKits: [], memoryDir: "/m", agentHome: "/h" }),
    notifyAgent: (to, body) => void told.push([to, body]),
    recordUsage: () => {},
    onConnected: () => {},
    ...(o.onTurnCause ? { onTurnCause: o.onTurnCause } : {}),
    log: () => {},
  };
  const s = new Sess(o.name ?? "a1", "id-1", env);
  return { s, sessions, events, told, recs, env, driver, alt, saves: () => saves };
}

describe("核の配達（偽の実行体）", () => {
  test("届くと実行体を起こし、起こす指定に新規か続きかを 1 度だけ決めて渡す。つながる前のものは起こした直後に渡す", async () => {
    const a = setup({ conversation: false });
    a.s.deliver("U1", { user: true });
    expect(a.sessions.length).toBe(1);
    expect(a.sessions[0].spec).toMatchObject({ agent: "a1", sessionId: "id-1", resume: false, title: "L-a1" });
    expect(a.sessions[0].sent.map((m) => [m.text, m.fromHuman])).toEqual([["U1", true]]);
    expect(a.s.phase).toBe("starting");
    const b = setup({ conversation: true });
    b.s.deliver("U1", { user: true });
    expect(b.sessions[0].spec.resume).toBe(true);
  });

  test("connected でつながり、taken で「送信中」が外れ、手すきで渡したものが片づく", async () => {
    const a = setup();
    a.s.deliver("U1", { user: true });
    const rt = a.sessions[0];
    expect(a.s.queuedUser.length).toBe(1);
    rt.emit({ t: "connected", sessionId: "id-1", model: "m1" });
    await until(() => a.s.phase === "running", "つながる");
    expect(a.s.model).toBe("m1");
    rt.emit({ t: "state", busy: true });
    rt.emit({ t: "taken", ids: [rt.sent[0].id] });
    await until(() => a.s.queuedUser.length === 0, "送信中が外れる");
    expect(a.s.inflight[0].taken).toBe(true);
    rt.emit({ t: "state", busy: false });
    await until(() => a.s.inflight.length === 0, "手すき");
    expect(a.recs.a1.pending).toBeUndefined();
  });

  test("手すきが続けば閉じる（実行体の close を呼ぶ）。次に届けば新しく起こす", async () => {
    const a = setup({ idleCloseMs: 10 });
    a.s.deliver("U1", { user: true });
    const rt = a.sessions[0];
    rt.emit({ t: "connected", sessionId: "id-1" });
    rt.emit({ t: "state", busy: true });
    rt.emit({ t: "state", busy: false });
    await until(() => a.s.phase === "closed", "閉じる");
    expect(rt.closed).toBe(1);
    a.s.deliver("U2", { user: true });
    expect(a.sessions.length).toBe(2);
  });

  test("つながる前に実行体が終わったら失敗として数え、本文は届け直しに戻す。3 回続けて失敗した本文は諦めて送り主に知らせる", async () => {
    const a = setup();
    a.s.deliver("P", { from: "peer" });
    for (let i = 0; i < 3; i++) {
      const rt = a.sessions[i];
      expect(rt).toBeDefined();
      rt.end();
      await until(() => a.s.phase === "closed", `終わる ${i}`);
      if (i < 2) {
        expect(a.s.waiting.map((d) => d.text)).toEqual(["P"]);
        a.s.open(); // 5 秒待たずに、起こし直しの中身を手で呼ぶ
        expect(a.sessions.length).toBe(i + 2);
      }
    }
    expect(a.s.waiting.length).toBe(0);
    expect(a.told.length).toBe(1);
    expect(a.told[0][0]).toBe("peer");
    expect(a.told[0][1]).toContain("届けられなかった");
  });

  test("実行体の準備ができていなければ、起こさずに届けるものを持つ（送り主に諦めた知らせを返さない）。準備ができて open すると届く。err の知らせは理由が変わったときだけ", () => {
    const o: { preflight: { ok: true } | { ok: false; message: string } } = { preflight: { ok: false, message: "claude が見つからない" } };
    const a = setup(o);
    a.s.deliver("U", { user: true });
    a.s.deliver("P", { from: "peer" });
    expect(a.sessions.length).toBe(0);
    expect(a.s.phase).toBe("closed");
    expect(a.told).toEqual([]);
    expect(a.s.waiting.map((d) => d.text)).toEqual(["U", "P"]);
    expect(a.recs.a1.pending?.map((p) => p.text)).toEqual(["U", "P"]); // 控えにも残る（落ちても失わない）
    expect(a.s.blocked).toContain("見つからない");
    const errs = () => a.s.notes.filter((n) => n.kind === "notice" && n.tone === "err").map((n) => (n as { text: string }).text);
    expect(errs()).toEqual(["claude が見つからない"]); // 2 通届いても 1 回
    o.preflight = { ok: false, message: "別の理由" };
    a.s.open();
    expect(errs()).toEqual(["claude が見つからない", "別の理由"]);
    expect(a.sessions.length).toBe(0);
    o.preflight = { ok: true };
    a.s.open();
    expect(a.s.blocked).toBe("");
    expect(a.sessions.length).toBe(1);
    expect(a.sessions[0].sent.map((m) => m.text)).toEqual(["U", "P"]);
    expect(a.s.waiting.length).toBe(0);
  });

  test("定義がしまわれていれば、起こさずに諦める。許可の待ちは会話が閉じるとき全部断られる", async () => {
    const a = setup({ has: false });
    a.s.deliver("P", { from: "peer" });
    expect(a.sessions.length).toBe(0);
    const b = setup();
    b.s.deliver("U", { user: true });
    const rt = b.sessions[0];
    rt.emit({ t: "connected", sessionId: "id-1" });
    await until(() => b.s.phase === "running", "つながる");
    const answer = rt.host.requestPermission({ tool: "Bash", signal: new AbortController().signal, extra: { title: "t", text: "x" } } as never);
    expect(b.events.some((e) => e.t === "card")).toBe(true);
    b.s.close("閉じる");
    expect(await answer).toMatchObject({ decision: "deny" });
    expect(b.events.some((e) => e.t === "resolved")).toBe(true);
  });

  test("会話 ID が変わった知らせで、控えの ID が新しくなる。実行体の変わった ID は核が 1 か所で受ける", async () => {
    const a = setup();
    a.s.deliver("U1", { user: true });
    a.sessions[0].emit({ t: "connected", sessionId: "id-1" });
    a.sessions[0].emit({ t: "sessionChanged", sessionId: "id-2" });
    await until(() => a.s.id === "id-2", "ID が変わる");
    expect(a.recs.a1.id).toBe("id-2");
    expect(a.driver.calls).toContain("release id-1"); // 前の ID の読み進みの控えは捨てる
  });

  test("send が例外を投げても（閉じた会話）、控えを先に書き、入力は渡したものに残る。落ちると 3 件とも届け直しに戻る", async () => {
    const a = setup();
    a.s.deliver("A", { from: "peer" });
    const rt = a.sessions[0];
    const atSend: boolean[] = [];
    rt.onSend = (m) => atSend.push(!!a.recs.a1.pending?.some((p) => p.id === m.id)); // send の時点で、もう控えに入っている
    rt.throwAt = 1; // 2 件目（B）の send が投げる
    a.s.deliver("B", { from: "peer" });
    a.s.deliver("C", { from: "peer" });
    expect(atSend).toEqual([true, true]);
    expect(rt.sent.map((m) => m.text)).toEqual(["A", "C"]);
    expect(a.s.inflight.map((d) => d.text)).toEqual(["A", "B", "C"]);
    rt.end();
    await until(() => a.s.phase === "closed", "終わる");
    expect(a.s.waiting.map((d) => d.text)).toEqual(["A", "B", "C"]);
    expect(a.recs.a1.pending?.map((p) => p.text)).toEqual(["A", "B", "C"]);
    a.s.close();
  });

  test("落ちたあとの届け直しは、待っていたものより先に届く（落ちる前に渡していたものが先）", async () => {
    const a = setup();
    a.s.deliver("A", { from: "peer" });
    const rt = a.sessions[0];
    rt.emit({ t: "connected", sessionId: "id-1" });
    await until(() => a.s.phase === "running", "つながる");
    // 公の入口では、動いている間は待ちに積まれない。順の決まりだけを見るため、待ちに直接積む
    a.s.waiting.push(newDelivery("B", { from: "peer" }));
    rt.end();
    await until(() => a.s.phase === "closed", "終わる");
    expect(a.s.waiting.map((d) => d.text)).toEqual(["A", "B"]);
    a.s.open(); // 5 秒待たずに、起こし直しの中身を手で呼ぶ
    expect(a.sessions[1].sent.map((m) => m.text)).toEqual(["A", "B"]);
    a.s.close();
  });

  test("会話を作った実行体（控えの runtime）が今の定義と違えば、前の会話を続けず新しい会話で始める。同じなら続きから", () => {
    const a = setup({ runtime: "alt", conversation: true });
    a.recs.a1 = { id: "id-1", runtime: "fake", lastTs: "2026-01-01T00:00:00Z", defHash: "H" };
    a.s.deliver("U", { user: true });
    expect(a.s.id).not.toBe("id-1");
    expect(a.recs.a1.id).toBe(a.s.id);
    expect(a.recs.a1.runtime).toBe("alt");
    expect(a.sessions[0].driverId).toBe("alt");
    expect(a.sessions[0].spec).toMatchObject({ resume: false, sessionId: a.s.id });
    expect(a.driver.calls).toContain("release id-1"); // 前の実行体の読み進みの控えを捨てる
    expect(a.alt.calls.some((c) => c.endsWith(" id-1"))).toBe(false); // 前の会話 ID を、新しい実行体で開かない
    const b = setup({ runtime: "alt" });
    b.alt.conv = true;
    b.recs.a1 = { id: "id-1", runtime: "alt", lastTs: "2026-01-01T00:00:00Z", defHash: "H" };
    b.s.deliver("U", { user: true });
    expect(b.s.id).toBe("id-1");
    expect(b.sessions[0].spec.resume).toBe(true);
  });

  test("会話を新しく始めたとき、作った実行体を控える。控えのない古い記録は既定の実行体のものとして続ける", () => {
    const a = setup();
    a.s.deliver("U", { user: true });
    expect(a.recs.a1.runtime).toBe("fake");
    const b = setup({ conversation: true });
    b.recs.a1 = { id: "id-1", lastTs: "2026-01-01T00:00:00Z", defHash: "H" };
    b.s.deliver("U", { user: true });
    expect(b.s.id).toBe("id-1");
    expect(b.sessions[0].spec.resume).toBe(true);
    expect(b.recs.a1.runtime).toBeUndefined();
  });

  test("落ちたあと・しまうときの確かめは、その会話を作った実行体で行う", async () => {
    const a = setup({ runtime: "alt" });
    a.s.deliver("U", { user: true });
    const rt = a.sessions[0];
    a.alt.seen.add(rt.sent[0].id); // 会話ファイルに出ている
    rt.emit({ t: "connected", sessionId: "id-1" });
    rt.emit({ t: "state", busy: true });
    await until(() => a.s.busy, "忙しい");
    rt.end();
    await until(() => a.s.phase === "closed", "落ちる");
    expect(a.alt.calls).toContain("confirm id-1");
    expect(a.driver.calls.some((c) => c.startsWith("confirm"))).toBe(false);
    expect(a.s.waiting.map((d) => d.kind)).toEqual(["resume"]); // 出ているものは本文を送り直さず「続きをやる」
    a.s.close();
    // しまうとき：会話を作った実行体は alt（定義は消えているので、今の定義からは引けない）
    const b = setup();
    b.recs.a1 = { id: "id-1", runtime: "alt", lastTs: "2026-01-01T00:00:00Z" };
    b.s.waiting.push(newDelivery("W", { from: "peer" }));
    b.s.retire();
    expect(b.alt.calls).toEqual(expect.arrayContaining(["confirm id-1", "release id-1"]));
    expect(b.driver.calls).toEqual([]);
  });

  test("裏の処理の知らせは、数える一覧が変わったときだけ手すきの判定をやり直す（途中経過のたびにタイマーを張り直さない）", async () => {
    const a = setup({ idleCloseMs: 10000 });
    a.s.deliver("U", { user: true });
    const rt = a.sessions[0];
    rt.emit({ t: "connected", sessionId: "id-1" });
    rt.emit({ t: "state", busy: true });
    rt.emit({ t: "state", busy: false });
    await until(() => a.s.idleTimer, "手すきで閉じる予定が張られる");
    const t = a.s.idleTimer;
    const task = (id: string, countsForIdle: boolean) => ({ id, title: id, kind: "other" as const, foreground: false, countsForIdle });
    rt.emit({ t: "tasks", list: [task("amb", false)] }); // 数えないものが増えただけ
    await until(() => a.s.tasks.length === 1, "一覧が入る");
    expect(a.s.idleTimer).toBe(t);
    rt.emit({ t: "tasks", list: [task("amb", false), task("bg", true)] }); // 数えるものが増えた：手すきの判定をやり直す（裏の処理があるので予定は外れる）
    await until(() => a.s.bg === 1, "数える");
    expect(a.s.idleTimer).toBeNull();
    a.s.close();
  });
});

describe("秘書が書く前の確かめ（takeUnseenChat）", () => {
  // チャットの書き込み（m）を渡して、つながって作業中にする。返すのは渡した配送の ID
  async function working(chat: string[] = ["m1"]) {
    const a = setup();
    for (const m of chat) a.s.deliver(`ユーザーから ${m}：本文${m}`, { user: true, chat: m });
    const rt = a.sessions[0];
    rt.emit({ t: "connected", sessionId: "id-1" });
    rt.emit({ t: "state", busy: true });
    await until(() => a.s.phase === "running", "つながる");
    return { a, rt, ids: rt.sent.map((m) => m.id) };
  }

  test("渡したが印の出ていないチャットの書き込みを、m と届けた文で返す。断りの結果をモデルが受け取るまでは、同じ書き込みでも返し続ける。受け取ったあとは通す", async () => {
    const { a } = await working(["m1", "m2"]);
    const both = [{ m: "m1", text: "ユーザーから m1：本文m1" }, { m: "m2", text: "ユーザーから m2：本文m2" }];
    expect(a.s.takeUnseenChat()).toEqual(both);
    // 並べて呼んだ 2 本目（モデルはまだ断りの結果を受け取っていない）も断る
    expect(a.s.takeUnseenChat()).toEqual(both);
    a.driver.results = 6; // 断りのツール結果が会話に出た
    expect(a.s.takeUnseenChat()).toEqual(both); // 結果だけでは、モデルはまだ次に進んでいない
    a.driver.answered = 6; // モデルが結果を受け取って次に発言した
    expect(a.s.takeUnseenChat()).toEqual([]);
    // 断ったあとに届いた別の書き込みは、また断る
    a.s.deliver("ユーザーから m3：本文m3", { user: true, chat: "m3" });
    expect(a.s.takeUnseenChat().map((u) => u.m)).toEqual(["m3"]);
    expect(a.s.takeUnseenChat().map((u) => u.m)).toEqual(["m3"]);
    a.driver.answered = 7;
    expect(a.s.takeUnseenChat()).toEqual([]);
    a.s.close();
  });

  test("断る前から会話に出ていた発言（answered が断った時点以下）では、受け取ったとみなさない", async () => {
    const { a } = await working(["m1"]);
    a.driver.answered = 2; // 断る前の発言
    expect(a.s.takeUnseenChat().map((u) => u.m)).toEqual(["m1"]);
    a.driver.answered = 5; // 断った時点のツール結果の数と同じ＝断ったあとの発言はまだない
    expect(a.s.takeUnseenChat().map((u) => u.m)).toEqual(["m1"]);
    a.s.close();
  });

  test("会話ファイルに印が出たもの・実行体が取り込んだ（taken）ものは返さない。出ていないものだけ返す", async () => {
    const { a, rt, ids } = await working(["m1", "m2", "m3"]);
    a.driver.marks = new Set([ids[0]]); // m1 は会話ファイルに出た
    rt.emit({ t: "taken", ids: [ids[1]] }); // m2 は取り込んだと知らせが来た
    await until(() => a.s.inflight[1].taken, "taken が立つ");
    expect(a.s.takeUnseenChat().map((u) => u.m)).toEqual(["m3"]);
    a.s.close();
  });

  test("ユーザーのチャット以外（ほかのエージェント・サーバーの知らせ・チャットでない直接の書き込み）は断らない。聞くものがないので、読み位置を進めるだけ", async () => {
    const a = setup();
    a.s.deliver("P", { from: "peer" });
    a.s.deliver("N", { kind: "notice" });
    a.s.deliver("D", { user: true }); // ユーザーが会話に直接書いた（chat なし）
    a.sessions[0].emit({ t: "connected", sessionId: "id-1" });
    await until(() => a.s.phase === "running", "つながる");
    expect(a.s.inflight.map((d) => d.kind)).toEqual(["peer", "notice", "user"]);
    a.driver.calls.length = 0;
    expect(a.s.takeUnseenChat()).toEqual([]);
    expect(a.driver.calls).toEqual(["readMarks id-1 0"]);
    a.s.close();
  });

  test("手すきになると、読み位置を進める（手すきの間の印は数えない）。手すきの確かめも通す。断った控えは消える", async () => {
    const { a, rt } = await working();
    expect(a.s.takeUnseenChat().length).toBe(1);
    a.driver.calls.length = 0;
    rt.emit({ t: "state", busy: false });
    await until(() => !a.s.inflight.length, "手すきで片づく");
    expect(a.driver.calls).toContain("readMarks id-1 0");
    a.driver.calls.length = 0;
    expect(a.s.takeUnseenChat()).toEqual([]);
    expect(a.driver.calls).toEqual(["readMarks id-1 0"]);
    // 手すきのあとの新しい書き込みは、新しく断る（前の断りの控えを引きずらない）
    a.s.deliver("ユーザーから m2：本文m2", { user: true, chat: "m2" });
    a.driver.answered = 99;
    expect(a.s.takeUnseenChat().map((u) => u.m)).toEqual(["m2"]);
    a.s.close();
  });

  test("断った直後に落ちて届け直したら、もう一度断る（落ちる前の断りで、確かめから外さない）", async () => {
    const { a, rt } = await working(["m1"]);
    expect(a.s.takeUnseenChat().map((u) => u.m)).toEqual(["m1"]);
    a.driver.answered = 99; // 会話ファイルの数え直しで、断った時点より新しい数になる
    rt.end();
    await until(() => a.s.phase === "closed", "落ちる");
    a.s.open(); // 5 秒待たずに、起こし直しの中身を手で呼ぶ
    a.sessions[1].emit({ t: "connected", sessionId: "id-1" });
    await until(() => a.s.phase === "running", "つながる");
    expect(a.s.inflight.map((d) => d.chat)).toEqual(["m1"]); // 同じ書き込みの届け直し
    expect(a.s.takeUnseenChat().map((u) => u.m)).toEqual(["m1"]);
    a.s.close();
  });

  test("読めない（例外）・実行体が確かめを持たないなら通す", async () => {
    const { a } = await working();
    a.driver.marks = new Error("読めない");
    expect(a.s.takeUnseenChat()).toEqual([]);
    a.driver.marks = new Set();
    expect(a.s.takeUnseenChat().map((u) => u.m)).toEqual(["m1"]); // 読めない間に断った控えは付かない
    delete (a.driver as Partial<Fake>).readMarks;
    a.driver.answered = 99;
    a.s.deliver("ユーザーから m2：本文m2", { user: true, chat: "m2" });
    expect(a.s.takeUnseenChat()).toEqual([]);
    a.s.close();
  });

  test("チャットの書き込みの ID（chat）は届け途中の控えに残る（起こし直したあとも、同じ確かめがかかる）", async () => {
    const { a } = await working(["m1"]);
    expect(a.recs.a1.pending).toMatchObject([{ user: true, kind: "user", chat: "m1" }]);
    a.s.close();
  });
});

// ターンの原因（使用量の上限・ログイン切れ）：核は、ターンが終わるたびに env.onTurnCause へ（実行体の名前と一緒に）渡す。[異常]・[直った] の通り道は、本物の createAlerts と turnCauseHandler を使う
describe("ターンの原因の知らせ", () => {
  type Ev = Extract<RuntimeEvent, { t: "turnEnd" }>;
  const limit = (scope: string): Pick<Ev, "cause"> => ({ cause: { kind: "limit", scope, text: "上限です" } });
  function world() {
    const pushes: string[] = [];
    const state = { now: Date.now() }; // quiet の期限を跨ぐために、時計は手で進める
    const alerts = createAlerts({ file: join(mkdtempSync(join(tmpdir(), "aw-deliv-alert-")), "alerts.json"), notify: () => {}, push: (n) => void pushes.push(n.title), now: () => state.now, log: () => {} });
    return { pushes, alerts, state, handle: turnCauseHandler(alerts) };
  }
  // 1 本の会話を起こし、1 ターンを流して手すきにする
  async function runTurn(name: string, handle: DeliveryEnv["onTurnCause"], end: Omit<Ev, "t">) {
    const a = setup({ name, onTurnCause: handle });
    a.s.deliver("U", { user: true });
    const rt = a.sessions[0];
    rt.emit({ t: "connected", sessionId: "id-1" });
    rt.emit({ t: "state", busy: true });
    rt.emit({ t: "turnEnd", ...end });
    rt.emit({ t: "state", busy: false });
    await until(() => a.s.inflight.length === 0, "手すき");
    a.s.close();
    return a;
  }

  test("別のエージェントの会話が同じ範囲で失敗しても、[異常] は 1 回（key にエージェント名を混ぜない）。同じ範囲の成功で [直った] が 1 回", async () => {
    const w = world();
    for (const n of ["x1", "x2", "x3"]) await runTurn(n, w.handle, { ok: false, message: "API エラー", ...limit("seven_day_opus") });
    expect(w.pushes).toEqual(["[異常]"]);
    expect(w.alerts.list().map((x) => x.key)).toEqual(["fake:limit:seven_day_opus"]); // 実行体の名前が頭に付く
    w.state.now += 5 * 60 * 60 * 1000; // quiet が過ぎた（本当に解けたことを知らせる）
    await runTurn("x4", w.handle, { ok: true, clears: ["five_hour", "seven_day_opus"] });
    expect(w.pushes).toEqual(["[異常]", "[直った]"]);
  });

  test("モデルごとの上限：opus の会話が失敗・sonnet の会話が成功、を 3 回繰り返しても、[異常] 1 回だけで [直った] は出ない", async () => {
    const w = world();
    for (let i = 0; i < 3; i++) {
      await runTurn("opus-a", w.handle, { ok: false, message: "API エラー", ...limit("seven_day_opus") });
      await runTurn("sonnet-a", w.handle, { ok: true, clears: ["five_hour", "seven_day", "seven_day_overage_included", "overage", "seven_day_sonnet", "model:claude-sonnet-5"] });
    }
    expect(w.pushes).toEqual(["[異常]"]);
  });

  test("原因の無い失敗・中断のターンでは、[異常] も [直った] も出ない", async () => {
    const w = world();
    await runTurn("y1", w.handle, { ok: false, message: "API エラー" });
    await runTurn("y2", w.handle, { ok: false, interrupted: true, message: "中断", ...limit("five_hour") });
    expect(w.pushes).toEqual([]);
  });

  test("ログイン切れの失敗で [異常]、成功したターンで [直った]", async () => {
    const w = world();
    await runTurn("z1", w.handle, { ok: false, message: "API エラー", cause: { kind: "auth", text: "ログイン切れ" } });
    await runTurn("z1", w.handle, { ok: false, message: "API エラー", cause: { kind: "auth", text: "ログイン切れ" } });
    expect(w.pushes).toEqual(["[異常]"]);
    await runTurn("z2", w.handle, { ok: true, clears: [] });
    expect(w.pushes).toEqual(["[異常]", "[直った]"]);
  });

  test("知らせ口が例外を投げても、会話は終わらない（異常終了にならず、手すきまで進む）", async () => {
    const seen: string[] = [];
    const a = setup({
      name: "w1",
      onTurnCause: (rt) => {
        seen.push(rt);
        throw new Error("boom");
      },
    });
    a.s.deliver("U", { user: true });
    const rt = a.sessions[0];
    rt.emit({ t: "connected", sessionId: "id-1" });
    rt.emit({ t: "state", busy: true });
    rt.emit({ t: "turnEnd", ok: false, message: "API エラー", ...limit("five_hour") });
    rt.emit({ t: "state", busy: false });
    await until(() => a.s.inflight.length === 0, "手すき");
    expect(seen).toEqual(["fake"]);
    expect(a.s.phase).toBe("running"); // 例外で会話の受信が終わると、closed になる
    expect(a.s.notes.some((n) => "text" in n && String(n.text).includes("異常終了"))).toBe(false);
    a.s.close();
  });
});

describe("全エージェント停止中（Web 画面から）", () => {
  test("届けは待ちに置いて起こさない（控えにも残る）。再開して open すると、まとめて届く", () => {
    let on = true;
    const a = setup({ paused: () => on });
    a.s.deliver("U", { user: true });
    a.s.deliver("P", { from: "peer" });
    expect(a.sessions.length).toBe(0); // 起こさない
    expect(a.s.phase).toBe("closed");
    expect(a.s.waiting.map((d) => d.text)).toEqual(["U", "P"]);
    expect(a.recs.a1.pending?.map((p) => p.text)).toEqual(["U", "P"]); // 停止中にサーバーが落ちても失わない
    a.s.open(); // 停止中の open は何もしない
    expect(a.sessions.length).toBe(0);
    on = false;
    a.s.open();
    expect(a.sessions.length).toBe(1);
    expect(a.sessions[0].sent.map((m) => m.text)).toEqual(["U", "P"]);
  });

  test("止めると、動いている会話のプロセスを閉じ、作業の途中だったものに「続きをやる」（停止の文面）を待ちに置く。異常としては数えない", async () => {
    let on = false;
    const a = setup({ paused: () => on });
    a.s.deliver("U", { user: true });
    const rt = a.sessions[0];
    rt.emit({ t: "connected", sessionId: "id-1" });
    rt.emit({ t: "state", busy: true });
    await until(() => a.s.phase === "running", "つながる");
    a.driver.seen.add(a.s.inflight[0].id); // 渡したものは会話ファイルに出ている（途中まで処理したかもしれない）
    on = true; // 止めた（控えを置いてから閉じる）
    a.s.closeForPause();
    await until(() => a.s.phase === "closed", "閉じる");
    expect(rt.closed).toBeGreaterThanOrEqual(1); // 止めたときに 1 回（後始末でもう 1 回呼ぶが、実行体は同じ会話を 2 度閉じても構わない）
    expect(a.s.failures).toBe(0); // 停止は異常ではない
    expect(a.s.retryTimer).toBeNull(); // 停止中は起こし直すタイマーを張らない
    const resume = a.s.waiting[0];
    expect(resume.kind).toBe("resume");
    expect(resume.text).toContain("全エージェント停止で作業が止まった");
    expect(resume.text).not.toContain("異常終了");
    expect(a.s.notes.some((n) => "text" in n && String(n.text).includes("異常終了"))).toBe(false);
    const pending = a.recs.a1.pending ?? [];
    expect(pending.map((p) => p.kind)).toEqual(["resume"]);
  });

  test("止めたときの「続きをやる」は、届け直しの回数（3 回で諦める）を数えない。解除して落ちたら、また数え始める", async () => {
    let on = false;
    const a = setup({ paused: () => on });
    a.s.deliver("P", { from: "peer" });
    const rt = a.sessions[0];
    rt.end(); // つながる前に落ちた（1 回目）
    await until(() => a.s.phase === "closed", "終わる");
    expect(a.s.waiting.map((d) => d.text)).toEqual(["P"]);
    on = true;
    a.s.closeForPause(); // 閉じているので何もしない（待ちはそのまま）
    expect(a.s.waiting[0].attempts).toBe(1);
    on = false;
    a.s.open();
    a.sessions[1].end();
    await until(() => a.s.waiting.length === 1 && a.sessions.length === 2 && a.s.phase === "closed", "2 回目");
    expect(a.s.waiting[0].attempts).toBe(2);
  });
});
