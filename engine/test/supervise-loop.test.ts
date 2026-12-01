// 見守り役の本体の繰り返し（boot/supervise-loop.ts）：引き継ぎは EXIT_RESTART のあとだけ・「stay」のあとも続く・
// 試用中（--handoff で起こされた見守り役）はサーバーが使える状態になる前に終わっても、共有の置き場に何も書かずに exit 1（H1）。
// 時計・サーバー・ファイルは全部差し替える（待たない・本物を起こさない）
import "./preload.ts";
import { describe, expect, test } from "bun:test";
import { EXIT_RESTART, superviseLoop, type LoopDeps } from "../lib/boot/supervise-loop.ts";

type Server = { code: number; exitAt: number; readyAt: number }; // 起こしてからの経過ミリ秒（readyAt が Infinity なら、使える状態にならない）
type Script = { probation?: boolean; servers: Server[]; drifted?: () => boolean; handOff?: () => "handed" | "stay"; stopAt?: number; stopWhenOut?: boolean; pauseFirst?: string; restartAt?: number; stopFirst?: boolean; sweep?: () => Promise<void> | void };

function run(s: Script) {
  const st = {
    now: 0,
    pause: (s.pauseFirst ?? null) as string | null,
    stop: !!s.stopFirst,
    restart: false,
    spawned: 0,
    events: [] as string[],
    writes: [] as string[],
    kills: 0,
    handOffs: 0,
    logs: [] as string[],
    current: null as null | { pid: number; srv: Server; startedAt: number; resolve: (c: number) => void },
  };
  const deps: LoopDeps = {
    probation: !!s.probation,
    stopRequested: () => st.stop,
    restartRequested: () => st.restart,
    pausedWhy: () => st.pause,
    clearPauseAndRestart: () => {
      st.events.push("clearPause");
      st.pause = null;
      st.restart = false;
    },
    writePause: (why) => {
      st.writes.push(why);
      st.events.push(`writePause:${why}`);
      st.pause = why;
    },
    drifted: s.drifted ?? (() => false),
    handOff: async () => {
      st.handOffs++;
      st.events.push("handOff");
      return s.handOff ? s.handOff() : "stay";
    },
    spawnServer: () => {
      const srv = s.servers[st.spawned];
      if (!srv) throw new Error(`サーバーの台本が足りない（${st.spawned + 1} 回目）`);
      st.spawned++;
      st.events.push(`spawn:${st.spawned}`);
      let resolve!: (c: number) => void;
      const exited = new Promise<number>((r) => (resolve = r));
      st.current = { pid: 1000 + st.spawned, srv, startedAt: st.now, resolve };
      return { pid: 1000 + st.spawned, exited };
    },
    ready: (pid) => !!st.current && st.current.pid === pid && st.now - st.current.startedAt >= st.current.srv.readyAt,
    killWorkspace: () => {
      st.kills++;
      st.events.push("killWorkspace");
    },
    tray: { set: (p) => void st.events.push(`tray:${p}`) },
    sleep: async (ms) => {
      st.now += ms;
      const c = st.current;
      if (c && st.now - c.startedAt >= c.srv.exitAt) {
        st.current = null;
        c.resolve(c.srv.code);
      }
      if (s.stopAt !== undefined && st.now >= s.stopAt) st.stop = true;
      if (s.restartAt !== undefined && st.now >= s.restartAt) st.restart = true;
      if (s.stopWhenOut && st.spawned >= s.servers.length && !st.current) st.stop = true;
    },
    now: () => st.now,
    log: (m) => void st.logs.push(m),
    ...(s.sweep ? { sweepVersions: () => (st.events.push(`sweep@${st.now}`), s.sweep!()) } : {}),
  };
  return { st, deps, done: superviseLoop(deps) };
}

describe("試用中の見守り役（--handoff で起こされた）：使える状態になる前にサーバーが終わったら、何も書かずに終わる（H1）", () => {
  test("サーバーが使える状態になる前に落ちる → 戻り値 1。PAUSE_REQ・会話の停止・引き継ぎなど、共有の置き場に触るものを一切呼ばない", async () => {
    const r = run({ probation: true, servers: [{ code: 1, exitAt: 500, readyAt: Infinity }] });
    expect(await r.done).toBe(1);
    expect(r.st.writes).toEqual([]);
    expect(r.st.kills).toBe(0);
    expect(r.st.handOffs).toBe(0);
    expect(r.st.events.filter((e) => e.startsWith("writePause") || e === "killWorkspace" || e === "clearPause")).toEqual([]);
    expect(r.st.spawned).toBe(1); // 起こし直さない
    expect(r.st.logs.some((l) => l.includes("使える状態になる前に終わった"))).toBe(true);
  });
  test("落ち方を問わない（終了コード 0・EXIT_RESTART でも、使える状態になる前なら 1）", async () => {
    for (const code of [0, EXIT_RESTART, 137]) {
      const r = run({ probation: true, servers: [{ code, exitAt: 500, readyAt: Infinity }] });
      expect([code, await r.done]).toEqual([code, 1]);
      expect(r.st.writes).toEqual([]);
    }
  });
  test("使える状態になったあとは、試用が明ける：落ちれば普通の見守り役として会話を止め、起こし直す。1 分に 3 回落ちたら PAUSE_REQ crashed を書く", async () => {
    const crash = { code: 1, exitAt: 1000, readyAt: 300 };
    const r = run({ probation: true, servers: [crash, crash, crash], stopAt: 60_000 });
    expect(await r.done).toBe(0);
    expect(r.st.spawned).toBe(3);
    expect(r.st.kills).toBe(3);
    expect(r.st.writes).toEqual(["crashed"]);
  });
  test("試用中でなければ（普通の見守り役）、使える状態になる前に 3 回落ちたら PAUSE_REQ crashed を書く（1 を返さない）", async () => {
    const crash = { code: 1, exitAt: 500, readyAt: Infinity };
    const r = run({ probation: false, servers: [crash, crash, crash], stopAt: 60_000 });
    expect(await r.done).toBe(0);
    expect(r.st.writes).toEqual(["crashed"]);
  });
  test("試用中でも、止めてと頼まれている（STOP_REQ）なら、使える状態になる前に終わっても 1 にしない（普通に終わる）", async () => {
    const r = run({ probation: true, servers: [{ code: 0, exitAt: 500, readyAt: Infinity }], stopAt: 400 });
    expect(await r.done).toBe(0);
    expect(r.st.writes).toEqual([]);
  });
  test("試用中のサーバーが使える状態になった瞬間に、トレイは動作中になる", async () => {
    const r = run({ probation: true, servers: [{ code: 0, exitAt: 2000, readyAt: 300 }] });
    expect(await r.done).toBe(0);
    expect(r.st.events).toContain("tray:running");
  });
});

describe("見守り役の繰り返し：引き継ぎは起こし直し（EXIT_RESTART）のあとだけ。stay のあとも続く", () => {
  const ok = (code: number, exitAt = 1000): Server => ({ code, exitAt, readyAt: 100 });
  test("EXIT_RESTART で終わって、新しい版が入っていれば、起こす前に引き継ぐ。handed なら、そこで終わる（起こさない）", async () => {
    const r = run({ servers: [ok(EXIT_RESTART)], drifted: () => true, handOff: () => "handed" });
    expect(await r.done).toBe(0);
    expect(r.st.handOffs).toBe(1);
    expect(r.st.spawned).toBe(1);
    expect(r.st.events.slice(-2)).toEqual(["tray:restarting", "handOff"]);
  });
  test("stay（戻ってきた）なら、自分の版でサーバーを起こし直して続ける。次に止めてと頼まれるまで動く", async () => {
    const r = run({ servers: [ok(EXIT_RESTART), ok(0)], drifted: () => true, handOff: () => "stay" });
    expect(await r.done).toBe(0);
    expect(r.st.handOffs).toBe(1);
    expect(r.st.spawned).toBe(2);
    expect(r.st.events.indexOf("handOff")).toBeGreaterThan(r.st.events.indexOf("spawn:1"));
    expect(r.st.events.indexOf("handOff")).toBeLessThan(r.st.events.indexOf("spawn:2"));
  });
  test("最初の起動（まだ 1 回も終わっていない）では、新しい版が入っていても引き継がない", async () => {
    const r = run({ servers: [ok(0)], drifted: () => true });
    expect(await r.done).toBe(0);
    expect(r.st.handOffs).toBe(0);
  });
  test("落ちた（EXIT_RESTART でない）あとは、新しい版が入っていても引き継がない（落ちた会話を止めて起こし直す）", async () => {
    const r = run({ servers: [ok(1), ok(0)], drifted: () => true });
    expect(await r.done).toBe(0);
    expect(r.st.handOffs).toBe(0);
    expect(r.st.kills).toBe(1);
    expect(r.st.spawned).toBe(2);
  });
  test("EXIT_RESTART でも新しい版が入っていなければ、そのまま起こし直す（引き継がない）", async () => {
    const r = run({ servers: [ok(EXIT_RESTART), ok(0)], drifted: () => false });
    expect(await r.done).toBe(0);
    expect(r.st.handOffs).toBe(0);
    expect(r.st.spawned).toBe(2);
    expect(r.st.kills).toBe(0); // 起こし直しは落ちたのではない：会話を止めない
  });
  test("起こし直しのあと、引き継ぎの 1 回だけで済む：stay のあとの普通の終わり（0）では、また引き継がない", async () => {
    const r = run({ servers: [ok(EXIT_RESTART), ok(0)], drifted: () => true, handOff: () => "stay" });
    await r.done;
    expect(r.st.handOffs).toBe(1);
  });
});

describe("見守り役の繰り返し：落ち続けたとき・一時停止", () => {
  const ok = (code: number, exitAt = 1000): Server => ({ code, exitAt, readyAt: 100 });
  test("1 分に 3 回落ちたら PAUSE_REQ crashed を書いて待つ。起こし直す頼み（RESTART_REQ）が来たら、印を消して起こす", async () => {
    const r = run({ servers: [ok(1), ok(1), ok(1), ok(0)], restartAt: 30_000 });
    expect(await r.done).toBe(0);
    expect(r.st.writes).toEqual(["crashed"]);
    expect(r.st.events.indexOf("clearPause")).toBeGreaterThan(r.st.events.indexOf("writePause:crashed"));
    expect(r.st.spawned).toBe(4);
  });
  test("落ちる間隔が 1 分より空いていれば、3 回目でも PAUSE_REQ を書かない", async () => {
    const slow = ok(1, 40_000);
    const r = run({ servers: [slow, slow, slow, ok(0)] });
    expect(await r.done).toBe(0);
    expect(r.st.writes).toEqual([]);
    expect(r.st.spawned).toBe(4);
  });
  test("一時停止（PAUSE_REQ が空）で始まれば、頼みが消える（再開）まで起こさない", async () => {
    const r = run({ servers: [ok(0)], pauseFirst: "", restartAt: 5000 });
    expect(await r.done).toBe(0);
    expect(r.st.events[0]).not.toBe("spawn:1");
    expect(r.st.events.indexOf("clearPause")).toBeLessThan(r.st.events.indexOf("spawn:1"));
    expect(r.st.now).toBeGreaterThanOrEqual(5000);
  });
  test("止めてと頼まれたら（STOP_REQ）、起こさずに終わる", async () => {
    const r = run({ servers: [], stopFirst: true });
    expect(await r.done).toBe(0);
    expect(r.st.spawned).toBe(0);
  });
});

describe("古い版の写しの片づけ（m602）：新しい版のサーバーが使える状態になったとき、1 回だけ。待たず、投げても起動は止めない。試し直しはしない", () => {
  const sweeps = (r: ReturnType<typeof run>) => r.st.events.filter((e) => e.startsWith("sweep@")).map((e) => Number(e.slice(6)));
  test("使える状態になる前は呼ばない。なった時点で 1 回だけ呼び、長く動いても試し直さない", async () => {
    const r = run({ servers: [{ code: 0, exitAt: 60 * 60_000, readyAt: 1000 }], sweep: () => {} });
    expect(await r.done).toBe(0);
    const at = sweeps(r);
    expect(at).toHaveLength(1);
    expect(at[0]).toBeGreaterThanOrEqual(1000);
  });
  test("使える状態にならないサーバーでは、一度も呼ばない", async () => {
    const r = run({ servers: [{ code: 0, exitAt: 5000, readyAt: Infinity }], sweep: () => {} });
    expect(await r.done).toBe(0);
    expect(sweeps(r)).toEqual([]);
  });
  test("片づけが終わるのを待たない（終わらない片づけでも、見守りは続いて終われる）", async () => {
    const r = run({ servers: [{ code: 0, exitAt: 5000, readyAt: 500 }], sweep: () => new Promise<void>(() => {}) });
    expect(await r.done).toBe(0);
    expect(sweeps(r)).toHaveLength(1);
  });
  test("片づけが投げても（同期でも非同期でも）、サーバーの見守りは続き、記録して試し直さない", async () => {
    for (const bad of [() => { throw new Error("だめ"); }, () => Promise.reject(new Error("だめ"))]) {
      const r = run({ servers: [{ code: 0, exitAt: 20 * 60_000, readyAt: 1000 }], sweep: bad });
      expect(await r.done).toBe(0);
      expect(sweeps(r)).toHaveLength(1);
      expect(r.st.logs.some((l) => l.includes("古い版の片づけに失敗した") && l.includes("だめ"))).toBe(true);
    }
  });
  test("起こし直したサーバーが使える状態になれば、また片づける（サーバーごとに 1 回）", async () => {
    const r = run({ servers: [{ code: EXIT_RESTART, exitAt: 3000, readyAt: 500 }, { code: 0, exitAt: 3000, readyAt: 500 }], sweep: () => {} });
    expect(await r.done).toBe(0);
    expect(sweeps(r)).toHaveLength(2);
  });
});
