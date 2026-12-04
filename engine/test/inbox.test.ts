// 新着の見回り（app/inbox.ts）：子・配送・時計・控えを差し替えて、位置を進める条件・失敗の扱い・[異常] を確かめる
import { describe, expect, test } from "bun:test";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInbox, CHILD_ALERT, DELIVER_ALERT, readPos, type ChildRun } from "../lib/app/inbox.ts";
import { posArgs, type Pos } from "../lib/archive/lib/inbox-proto.ts";

const MIN = 60_000;
const pos = (rowid: number, events = 0, extra: Partial<Pos> = {}): Pos => ({ rowid, marker: "m", events, downSince: 0, collectorDown: false, ...extra });
const line = (text: string, next: Pos) => JSON.stringify({ text, next }) + "\n";

function setup(o: { saved?: Pos; enabled?: boolean; childTimeoutMs?: number; paused?: () => boolean } = {}) {
  const en = { on: o.enabled ?? true };
  const file = join(mkdtempSync(join(tmpdir(), "inbox-")), "inbox.json");
  if (o.saved) writeFileSync(file, JSON.stringify(o.saved));
  const t = { now: 1_000_000 };
  const spawned: { args: string[]; finish: (code: number | null, stdout?: string, stderr?: string) => void; killed: boolean }[] = [];
  const delivered: { text: string; settle: (ok: boolean) => void }[] = [];
  const acked: number[] = [];
  const raised: string[] = [];
  const resolved: string[] = [];
  const logs: string[] = [];
  const inbox = createInbox({
    enabled: () => en.on,
    childTimeoutMs: o.childTimeoutMs,
    file,
    spawn: (args): ChildRun => {
      let finish!: (v: { code: number | null; stdout: string; stderr: string }) => void;
      const done = new Promise<{ code: number | null; stdout: string; stderr: string }>((r) => (finish = r));
      const rec = { args, killed: false, finish: (code: number | null, stdout = "", stderr = "") => finish({ code, stdout, stderr }) };
      spawned.push(rec);
      return { pid: 100 + spawned.length, done, kill: () => (rec.killed = true) };
    },
    deliver: (text) => new Promise<boolean>((r) => delivered.push({ text, settle: r })),
    ackEvents: (n) => acked.push(n),
    alerts: { raise: (k) => (raised.push(k), true), resolve: (k) => (resolved.push(k), true) },
    now: () => t.now,
    log: (s) => logs.push(s),
    paused: o.paused,
  });
  const flush = () => new Promise<void>((r) => setTimeout(r, 0));
  return { file, t, inbox, spawned, delivered, acked, raised, resolved, logs, flush, en };
}

describe("新着の見回り：位置を進める条件", () => {
  test("全エージェント停止中は、子も起こさず、位置も進めない（再開した次の見回りから出す）", () => {
    let on = true;
    const s = setup({ saved: pos(5, 1), paused: () => on });
    expect(s.inbox.tick()).toBeUndefined();
    expect(s.spawned.length).toBe(0); // 子を起こさない（起こさない会話へ渡して ng にしない）
    expect(readPos(s.file)).toEqual(pos(5, 1));
    on = false;
    s.inbox.tick();
    expect(s.spawned.length).toBe(1);
  });

  test("届いた（ok）：次の位置を控え、events を alert-cursor へ写し、すぐ次の子を起こす", async () => {
    const s = setup({ saved: pos(5, 1) });
    const p = s.inbox.tick()!;
    expect(s.spawned[0].args).toEqual(["--after", "5", "--marker", "m", "--events", "1", "--down-since", "0", "--down", "0"]);
    s.spawned[0].finish(0, line("新着 2 件", pos(9, 4)));
    await s.flush();
    expect(s.delivered.map((d) => d.text)).toEqual(["新着 2 件"]);
    expect(readPos(s.file)).toEqual(pos(5, 1)); // 決着まで進めない
    expect(s.acked).toEqual([]);
    expect(s.inbox.tick()).toBe(p); // 決着を待つ間は次の子を起こさない
    expect(s.spawned.length).toBe(1);
    s.delivered[0].settle(true);
    await p;
    expect(readPos(s.file)).toEqual(pos(9, 4));
    expect(s.acked).toEqual([4]);
    s.inbox.tick();
    expect(s.spawned.length).toBe(2);
    expect(s.spawned[1].args.slice(0, 2)).toEqual(["--after", "9"]);
  });

  test("届かなかった（ng）：rowid・events は進めず、見張りの状態だけ控え、5 分あけて同じ位置から", async () => {
    const s = setup({ saved: pos(5, 1) });
    const p = s.inbox.tick()!;
    s.spawned[0].finish(0, line("新着", pos(9, 4, { downSince: 777, collectorDown: true })));
    await s.flush();
    s.delivered[0].settle(false);
    await p;
    expect(readPos(s.file)).toEqual(pos(5, 1, { downSince: 777, collectorDown: true }));
    expect(s.acked).toEqual([]);
    expect(s.inbox.tick()).toBeUndefined(); // 5 分たつまで起こさない
    s.t.now += 5 * MIN - 1;
    expect(s.inbox.tick()).toBeUndefined();
    s.t.now += 1;
    s.inbox.tick();
    expect(s.spawned.length).toBe(2);
    expect(s.spawned[1].args.slice(0, 2)).toEqual(["--after", "5"]);
    expect(s.spawned[1].args).toContain("777");
  });

  test("続けて失敗すると間が倍になり、60 分で頭打ち。通れば元に戻る", async () => {
    const s = setup({ saved: pos(1) });
    const fail = async () => {
      const p = s.inbox.tick()!;
      s.spawned[s.spawned.length - 1].finish(1, "", "boom");
      await p;
      return s.inbox.status().resumeAt - s.t.now;
    };
    const waits: number[] = [];
    for (let i = 0; i < 6; i++) {
      waits.push(await fail());
      s.t.now = s.inbox.status().resumeAt;
    }
    expect(waits.map((w) => w / MIN)).toEqual([5, 10, 20, 40, 60, 60]);
    const p = s.inbox.tick()!;
    s.spawned[s.spawned.length - 1].finish(0, line("", pos(1)));
    await p;
    expect(s.inbox.status().failures).toBe(0);
    expect(s.inbox.tick()).toBeDefined(); // すぐ次の子
  });

  test("時間切れ（text が空）：配らずに次の位置を控え、すぐ次の子", async () => {
    const s = setup({ saved: pos(5) });
    const p = s.inbox.tick()!;
    s.spawned[0].finish(0, line("", pos(8, 2)));
    await p;
    expect(s.delivered).toEqual([]);
    expect(readPos(s.file)).toEqual(pos(8, 2));
    expect(s.acked).toEqual([2]);
    expect(s.inbox.tick()).toBeDefined();
  });

  test("位置の控えがないとき：引数なしで子を起こす。最初の知らせが届いたら控える。届かなければ控えない", async () => {
    const s = setup();
    let p = s.inbox.tick()!;
    expect(s.spawned[0].args).toEqual([]);
    s.spawned[0].finish(0, line("x", pos(3)));
    await s.flush();
    s.delivered[0].settle(false);
    await p;
    expect(readPos(s.file)).toBeNull();
    s.t.now += 5 * MIN;
    p = s.inbox.tick()!;
    s.spawned[1].finish(0, line("x", pos(3)));
    await s.flush();
    s.delivered[1].settle(true);
    await p;
    expect(readPos(s.file)).toEqual(pos(3));
  });
});

describe("新着の見回り：失敗と [異常]", () => {
  test("子の異常終了・読めない出力は失敗。3 回続けたときに [異常] を 1 度だけ上げ、通ったら [直った]", async () => {
    const s = setup({ saved: pos(1) });
    const run = async (code: number | null, out: string) => {
      const p = s.inbox.tick()!;
      s.spawned[s.spawned.length - 1].finish(code, out, "err");
      await p;
      s.t.now = s.inbox.status().resumeAt;
    };
    await run(1, "");
    await run(0, "これは JSON ではない");
    expect(s.raised).toEqual([]);
    await run(0, line("x", { rowid: -1 } as unknown as Pos)); // 位置の形が違う
    expect(s.raised).toEqual([CHILD_ALERT]);
    await run(1, "");
    expect(s.raised).toEqual([CHILD_ALERT]); // 4 回目では重ねない
    expect(s.inbox.status().pos).toEqual(pos(1)); // 失敗では進めない
    const p = s.inbox.tick()!;
    s.spawned[s.spawned.length - 1].finish(0, line("", pos(1)));
    await p;
    expect(s.resolved).toContain(CHILD_ALERT);
  });

  test("途中で通れば数え直し（2 回失敗→通る→2 回失敗では [異常] を上げない）", async () => {
    const s = setup({ saved: pos(1) });
    const run = async (code: number, out = "") => {
      const p = s.inbox.tick()!;
      s.spawned[s.spawned.length - 1].finish(code, out);
      await p;
      s.t.now = Math.max(s.t.now, s.inbox.status().resumeAt);
    };
    await run(1);
    await run(1);
    await run(0, line("", pos(1)));
    await run(1);
    await run(1);
    expect(s.raised).toEqual([]);
  });

  test("配送が 3 回続けて届かなければ [異常]（子の異常とは別の key）", async () => {
    const s = setup({ saved: pos(1) });
    for (let i = 0; i < 3; i++) {
      const p = s.inbox.tick()!;
      s.spawned[s.spawned.length - 1].finish(0, line("x", pos(2)));
      await s.flush();
      s.delivered[i].settle(false);
      await p;
      s.t.now = s.inbox.status().resumeAt;
    }
    expect(s.raised).toEqual([DELIVER_ALERT]);
    const p = s.inbox.tick()!;
    s.spawned[s.spawned.length - 1].finish(0, line("x", pos(2)));
    await s.flush();
    s.delivered[3].settle(true);
    await p;
    expect(s.resolved).toContain(DELIVER_ALERT);
  });

  test("起こせない（spawn が投げる）も失敗として数える", async () => {
    const file = join(mkdtempSync(join(tmpdir(), "inbox-")), "i.json");
    const raised: string[] = [];
    let now = 1;
    const inbox = createInbox({
      enabled: () => true, file, spawn: () => { throw new Error("no bun"); }, deliver: async () => true, ackEvents: () => {},
      alerts: { raise: (k) => (raised.push(k), true), resolve: () => false }, now: () => now, log: () => {},
    });
    for (let i = 0; i < 3; i++) {
      await inbox.tick();
      now = inbox.status().resumeAt;
    }
    expect(raised).toEqual([CHILD_ALERT]);
  });
});

describe("新着の見回り：動かす条件", () => {
  test("設定がない PC では何も起こさない", () => {
    const s = setup({ enabled: false });
    expect(s.inbox.tick()).toBeUndefined();
    expect(s.spawned).toEqual([]);
    expect(s.inbox.status().state).toBe("off");
  });
  test("子が固まって終わらないとき、120 分たつと止める（以後の見回りが素通りして新着が止まらない）。止めると失敗として数え、3 回で [異常]", async () => {
    const s = setup({ saved: pos(1) });
    for (let i = 1; i <= 3; i++) {
      const p = s.inbox.tick()!;
      expect(s.spawned.length).toBe(i);
      s.t.now += 120 * MIN;
      s.inbox.tick();
      expect(s.spawned[i - 1].killed, "120 分ちょうどまでは止めない").toBe(false);
      s.t.now += 1;
      s.inbox.tick();
      expect(s.spawned[i - 1].killed).toBe(true);
      s.t.now += MIN;
      s.inbox.tick();
      expect(s.logs.filter((l) => l.includes("終わらない")).length, "止めるのは 1 度（見回りのたびに止め直して記録しない）").toBe(i);
      s.spawned[i - 1].finish(null, "", "killed"); // 止められて終わる
      await p;
      expect(s.inbox.status().failures).toBe(i);
      s.t.now = Math.max(s.t.now, s.inbox.status().resumeAt);
    }
    expect(s.raised).toEqual([CHILD_ALERT]);
  });
  test("子が時間内に終われば止めない", async () => {
    const s = setup({ saved: pos(1) });
    const p = s.inbox.tick()!;
    s.t.now += 100 * MIN;
    s.inbox.tick();
    expect(s.spawned[0].killed).toBe(false);
    s.spawned[0].finish(0, line("", pos(1)));
    await p;
  });
  test("設定を外すと、上げていた [異常] を下げ、数えをやり直す（外した最初の見回りだけ）", async () => {
    const s = setup({ saved: pos(1) });
    for (let i = 0; i < 3; i++) {
      const p = s.inbox.tick()!;
      s.spawned[i].finish(1, "", "落ちた");
      await p;
      s.t.now = Math.max(s.t.now, s.inbox.status().resumeAt);
    }
    expect(s.raised).toEqual([CHILD_ALERT]);
    s.resolved.length = 0;
    s.en.on = false;
    expect(s.inbox.tick()).toBeUndefined();
    expect(s.resolved).toContain(CHILD_ALERT);
    expect(s.inbox.status().failures).toBe(0);
    s.resolved.length = 0;
    s.inbox.tick();
    expect(s.resolved, "2 回目以降は下げ直さない").toEqual([]);
    // 付け直せば、失敗の数えは 0 から（数えが残っていると、3 回続けても [異常] が上がらない）
    s.en.on = true;
    s.raised.length = 0;
    for (let i = 0; i < 3; i++) {
      const p = s.inbox.tick()!;
      s.spawned[s.spawned.length - 1].finish(1, "", "落ちた");
      await p;
      s.t.now = Math.max(s.t.now, s.inbox.status().resumeAt);
    }
    expect(s.raised).toEqual([CHILD_ALERT]);
  });
  test("前の子が走っている間は次の子を起こさない。stop で子を止め、決着後の書き込みもしない", async () => {
    const s = setup({ saved: pos(1) });
    const p = s.inbox.tick()!;
    expect(s.inbox.tick()).toBe(p);
    expect(s.spawned.length).toBe(1);
    s.inbox.stop();
    expect(s.spawned[0].killed).toBe(true);
    s.spawned[0].finish(0, line("x", pos(9)));
    await p;
    expect(s.delivered).toEqual([]);
    expect(readPos(s.file)).toEqual(pos(1));
    expect(s.inbox.tick()).toBeUndefined();
  });
  test("配送の決着を待つ間に stop すると、決着後に控えを書かない・次の子も起こさない", async () => {
    const s = setup({ saved: pos(1) });
    const p = s.inbox.tick()!;
    s.spawned[0].finish(0, line("x", pos(9, 4)));
    await s.flush();
    s.inbox.stop();
    s.delivered[0].settle(true);
    await p;
    expect(readPos(s.file)).toEqual(pos(1));
    expect(s.acked).toEqual([]);
    expect(s.spawned.length).toBe(1);
  });
  test("配送の失敗は、間に 1 度通れば数え直す（2 回失敗→通る→2 回失敗では [異常] を上げない）", async () => {
    const s = setup({ saved: pos(1) });
    let n = 0;
    const round = async (ok: boolean) => {
      const p = s.inbox.tick()!;
      s.spawned[s.spawned.length - 1].finish(0, line("x", pos(2)));
      await s.flush();
      s.delivered[n++].settle(ok);
      await p;
      s.t.now = Math.max(s.t.now, s.inbox.status().resumeAt);
    };
    await round(false);
    await round(false);
    await round(true);
    await round(false);
    await round(false);
    expect(s.raised).toEqual([]);
  });
  test("posArgs と控えの往復（控えが壊れていれば null）", () => {
    expect(posArgs(null)).toEqual([]);
    const file = join(mkdtempSync(join(tmpdir(), "inbox-")), "i.json");
    writeFileSync(file, "{壊れた");
    expect(readPos(file)).toBeNull();
    writeFileSync(file, JSON.stringify(pos(3, 2)));
    expect(JSON.parse(readFileSync(file, "utf8")).rowid).toBe(3);
  });
});
