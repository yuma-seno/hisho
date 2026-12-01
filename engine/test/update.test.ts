// 更新（新しい版が入ったとき）の起こし直し：時機の決まり（core/update.ts）・見張りのつなぎ（boot/update-watch.ts）・見守り役の引き継ぎと戻り（boot/handoff.ts・service.ts）。
// 時計・プロセス・ファイルは差し替えて、待たない・本物を起こさない
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { allIdle, nextIdleSince, updateDue, type UpdateDueIn } from "../lib/core/update.ts";
import { handOff, type HandoffDeps } from "../lib/boot/handoff.ts";
import { cleanupNewSide } from "../lib/boot/handoff-files.ts";
import * as stage from "../../install/stage.cjs";
import { currentCommandFor, selfCommandFor } from "../lib/boot/self-cmd.ts";
import { handoffCmd, handoffDeps, isRival, stopTray, superviseLoopDeps } from "../lib/boot/service.ts";
import { addBadVersion, badVersionsFile, createUpdateWatch, currentVersionName, driftedIfSupervised, driftedNow, markSelfInUse, readBadVersions, restoreCurrent, sweepVersions } from "../lib/boot/update-watch.ts";

const MIN = 60_000;
const root = mkdtempSync(join(tmpdir(), "aw-update-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

const due = (o: Partial<UpdateDueIn>) => updateDue({ since: 0, now: 0, allIdle: false, idleSince: null, capMs: 30 * MIN, quietMs: MIN, ...o });

describe("updateDue：全会話が手すきのまま 1 分、または気づいてから 30 分", () => {
  test("作業中・許可のカードありで手すきでないあいだは、起こし直さない（上限まで）", () => {
    expect(due({ now: 10 * MIN, allIdle: false, idleSince: null })).toBe(false);
    expect(due({ now: 29 * MIN, allIdle: false, idleSince: null })).toBe(false);
  });
  test("手すきが 1 分続いたら起こす。59 秒では起こさない", () => {
    expect(due({ now: 5 * MIN + 59_000, allIdle: true, idleSince: 5 * MIN })).toBe(false);
    expect(due({ now: 6 * MIN, allIdle: true, idleSince: 5 * MIN })).toBe(true);
  });
  test("いまは手すきでない（allIdle=false）なら、前に続いた時間があっても起こさない", () => {
    expect(due({ now: 10 * MIN, allIdle: false, idleSince: 1 * MIN })).toBe(false);
  });
  test("上限：ずっと作業中でも、気づいてから 30 分で起こす（29 分 59 秒では起こさない）", () => {
    expect(due({ now: 30 * MIN - 1000, allIdle: false, idleSince: null })).toBe(false);
    expect(due({ now: 30 * MIN, allIdle: false, idleSince: null })).toBe(true);
    expect(due({ since: 100, now: 100 + 30 * MIN, allIdle: false, idleSince: null })).toBe(true);
  });
  test("手すきが続き始めた時刻：続いていれば前のまま、途切れたら null", () => {
    expect(nextIdleSince(null, true, 100)).toBe(100);
    expect(nextIdleSince(100, true, 200)).toBe(100);
    expect(nextIdleSince(100, false, 200)).toBeNull();
  });
});

describe("allIdle：作業中・許可のカード・起こし中は手すきでない", () => {
  const idle = { busy: false, cards: 0, phase: "running" };
  test("全員手すき（閉じているものを含む）・誰もいない", () => {
    expect(allIdle([idle, { ...idle, phase: "closed" }])).toBe(true);
    expect(allIdle([])).toBe(true);
  });
  test("1 人でも作業中・カード 1 枚・起こし中・待ちなら false", () => {
    expect(allIdle([idle, { ...idle, busy: true }])).toBe(false);
    expect(allIdle([idle, { ...idle, cards: 1 }])).toBe(false);
    expect(allIdle([idle, { ...idle, phase: "starting" }])).toBe(false);
    expect(allIdle([idle, { ...idle, phase: "queued" }])).toBe(false);
  });
  test("新しい版の控えで、閉じて届け物を持っている会話（holds）は手すきと数えない（起こし直すと黙って失うため）。持っていなければ数える", () => {
    expect(allIdle([idle, { ...idle, phase: "closed", holds: true }])).toBe(false);
    expect(allIdle([idle, { ...idle, phase: "closed", holds: false }])).toBe(true);
  });
});

describe("見張りのつなぎ（createUpdateWatch）：ずれ → 手すき → 起こし直しが 1 回", () => {
  function setup(o: { capMs?: number } = {}) {
    const st = { drifted: false, idle: true, now: 1_000_000, restarts: 0, logs: [] as string[] };
    const w = createUpdateWatch({ drifted: () => st.drifted, allIdle: () => st.idle, now: () => st.now, restart: () => void st.restarts++, log: (m) => st.logs.push(m), capMs: o.capMs ?? 30 * MIN, quietMs: MIN });
    const tick = (ms = 30_000) => {
      st.now += ms;
      w.tick();
    };
    return { st, tick, w };
  }
  test("ずれていなければ、手すきでも何も起きない", () => {
    const { st, tick } = setup();
    for (let i = 0; i < 10; i++) tick();
    expect(st.restarts).toBe(0);
  });
  test("ずれに気づいて、手すきが 1 分続いたら起こし直す。そのあとは何度 tick しても 1 回だけ", () => {
    const { st, tick, w } = setup();
    st.drifted = true;
    w.tick(); // 気づく（手すきの始まり）
    expect(st.restarts).toBe(0);
    tick(); // 30 秒
    expect(st.restarts).toBe(0);
    tick(); // 60 秒
    expect(st.restarts).toBe(1);
    for (let i = 0; i < 5; i++) tick();
    expect(st.restarts).toBe(1);
  });
  test("作業中のあいだは待つ。途中で作業が入ると 1 分を数え直す", () => {
    const { st, tick, w } = setup();
    st.drifted = true;
    st.idle = false;
    w.tick();
    for (let i = 0; i < 10; i++) tick();
    expect(st.restarts).toBe(0);
    st.idle = true;
    tick(); // 手すき 0 秒
    tick(); // 30 秒
    st.idle = false;
    tick(); // 途切れる
    st.idle = true;
    tick();
    tick();
    expect(st.restarts).toBe(0);
    tick();
    expect(st.restarts).toBe(1);
  });
  test("ずっと作業中でも、気づいてから上限で起こし直す", () => {
    const { st, tick, w } = setup({ capMs: 10 * MIN });
    st.drifted = true;
    st.idle = false;
    w.tick();
    for (let i = 0; i < 19; i++) tick(); // 9 分 30 秒
    expect(st.restarts).toBe(0);
    tick(); // 10 分
    expect(st.restarts).toBe(1);
    expect(st.logs.some((l) => l.includes("上限"))).toBe(true);
  });
  test("ずれが消えたら（悪い版になった・戻した）待つのをやめ、あとでまたずれたら気づいた時刻から数え直す", () => {
    const { st, tick, w } = setup({ capMs: 2 * MIN });
    st.drifted = true;
    st.idle = false;
    w.tick();
    tick(); // 30 秒
    st.drifted = false;
    tick(90_000);
    expect(st.restarts).toBe(0);
    st.drifted = true;
    tick(); // 気づく直し
    tick();
    expect(st.restarts).toBe(0);
  });
});

describe("版のずれ（driftedNow）と悪い版の控え", () => {
  const home = join(root, "home");
  const v1 = join(home, "versions", "1.0.0");
  const v2 = join(home, "versions", "2.0.0");
  mkdirSync(v1, { recursive: true });
  mkdirSync(v2, { recursive: true });
  const point = (to: string) => {
    rmSync(join(home, "current"), { recursive: true, force: true });
    symlinkSync(to, join(home, "current"), "junction");
  };
  test("current が自分の版を指していればずれていない。別の版を指せばずれている", () => {
    point(v1);
    expect(driftedNow(home, v1)).toBe(false);
    point(v2);
    expect(driftedNow(home, v1)).toBe(true);
    expect(currentVersionName(home)).toBe("2.0.0");
  });
  test("悪い版として控えると、その版へはずれていないとみなす（くり返し起こし直さない）。ほかの版が入れば、またずれる", () => {
    point(v2);
    expect(readBadVersions(home)).toEqual([]);
    addBadVersion(home, "2.0.0");
    addBadVersion(home, "2.0.0"); // 二重に書かない
    expect(readBadVersions(home)).toEqual(["2.0.0"]);
    expect(driftedNow(home, v1)).toBe(false);
    const v3 = join(home, "versions", "3.0.0");
    mkdirSync(v3, { recursive: true });
    point(v3);
    expect(driftedNow(home, v1)).toBe(true);
  });
  test("版の写しの外（リポジトリから動かしている）では、ずれていても見ない。控えが壊れていても空として扱う", () => {
    point(v2);
    expect(driftedNow(home, join(root, "repo"))).toBe(false);
    writeFileSync(badVersionsFile(home), "{ not json");
    expect(readBadVersions(home)).toEqual([]);
    writeFileSync(badVersionsFile(home), JSON.stringify(["a", 3, null, "b"]));
    expect(readBadVersions(home)).toEqual(["a", "b"]);
  });
  test("控えは家の bad-versions.json に書く", () => {
    const h2 = join(root, "home2");
    addBadVersion(h2, "9.9.9");
    expect(JSON.parse(readFileSync(join(h2, "bad-versions.json"), "utf8"))).toEqual(["9.9.9"]);
  });
});

describe("古い版の写しの片づけ（sweepVersions）：新しい版のサーバーが動き出したとき、自分の版が current のときだけ。写しの外では何もしない（m602）", () => {
  type P = { pid: number; exe: string; cmd: string };
  const mk = (h: string, specs: [string, number][], cur: string) => {
    for (const [n, at] of specs) {
      const d = join(h, "versions", n);
      mkdirSync(join(d, "bin"), { recursive: true });
      writeFileSync(join(d, "bin", stage.bunName()), "bun");
      writeFileSync(join(d, ".complete"), JSON.stringify({ version: n, hash: "h", at }));
    }
    symlinkSync(join(h, "versions", cur), join(h, "current"), "junction");
    return (n: string) => join(h, "versions", n);
  };
  const names = (h: string) => readdirSync(join(h, "versions")).filter((x) => !x.startsWith(".")).sort();
  const none = async (): Promise<P[]> => [];
  const onWin = process.platform === "win32";

  test("写しの外（リポジトリから動かしている）では、何も消さない（一覧も取らない）", async () => {
    const h = join(root, "sw1");
    mk(h, [["0.1.10", 1], ["0.1.11", 2], ["0.1.13", 3]], "0.1.13");
    let asked = 0;
    await sweepVersions(h, join(root, "repo"), () => {}, async () => (asked++, []));
    expect(asked).toBe(0);
    expect(names(h)).toEqual(["0.1.10", "0.1.11", "0.1.13"]);
  });
  test("自分の版が current のとき：古い 0.1.10 を消し、0.1.11 と current の 0.1.13 は残す", async () => {
    const h = join(root, "sw2");
    const v = mk(h, [["0.1.10", 1], ["0.1.11", 2], ["0.1.13", 3]], "0.1.13");
    const logs: string[] = [];
    await sweepVersions(h, v("0.1.13"), (m) => logs.push(m), none);
    expect(names(h)).toEqual(["0.1.11", "0.1.13"]);
    expect(logs.join(" ")).toContain("0.1.10");
    expect(readdirSync(join(h, "versions")).filter((x) => x.startsWith(".trash"))).toEqual([]); // 非同期の rm まで済んでいる
  });
  test("自分の版が current でない（引き継ぎの途中の古い見守り役・戻した後など）：何も消さず、一覧も取らない", async () => {
    const h = join(root, "sw3");
    const v = mk(h, [["1.0.0", 1], ["2.0.0", 2], ["3.0.0", 3]], "3.0.0");
    let asked = 0;
    await sweepVersions(h, v("1.0.0"), () => {}, async () => (asked++, []));
    expect(asked).toBe(0);
    expect(names(h)).toEqual(["1.0.0", "2.0.0", "3.0.0"]);
  });
  test("current が読めない（向け直しの途中）：何も消さない", async () => {
    const h = join(root, "sw4");
    const v = mk(h, [["1.0.0", 1], ["2.0.0", 2], ["3.0.0", 3]], "3.0.0");
    rmSync(join(h, "current"), { recursive: true, force: true });
    await sweepVersions(h, v("3.0.0"), () => {}, none);
    expect(names(h)).toEqual(["1.0.0", "2.0.0", "3.0.0"]);
  });
  test("Windows：動いているプロセスのある版は消さない。一覧が取れなければ（null）何も消さず、理由を記録する", async () => {
    if (!onWin) return;
    const h = join(root, "sw5");
    const v = mk(h, [["1.0.0", 1], ["2.0.0", 2], ["3.0.0", 3]], "3.0.0");
    const logs: string[] = [];
    await sweepVersions(h, v("3.0.0"), (m) => logs.push(m), async () => null);
    expect(names(h)).toEqual(["1.0.0", "2.0.0", "3.0.0"]);
    expect(logs.join(" ")).toContain("プロセス");
    await sweepVersions(h, v("3.0.0"), () => {}, async () => [{ pid: 1, exe: join(v("1.0.0"), "bin", stage.bunName()), cmd: "" }]);
    expect(names(h)).toEqual(["1.0.0", "3.0.0"]); // 2.0.0 は消え、動いている 1.0.0 は残る
  });
});

describe("見守り役が古い版の片づけを呼ぶ（service.ts のつなぎ・m602）", () => {
  test("superviseLoopDeps が組む sweepVersions は、片づけを（自分の版・既定の家で）呼び、log を渡す", async () => {
    const calls: unknown[][] = [];
    const deps = superviseLoopDeps(0, { set() {}, async stop() {} }, (async (...a: unknown[]) => void calls.push(a)) as never);
    expect(typeof deps.sweepVersions).toBe("function");
    await deps.sweepVersions!();
    expect(calls).toHaveLength(1);
    expect(calls[0].slice(0, 2)).toEqual([undefined, undefined]); // 既定の家・今の版の置き場
    (calls[0][2] as (m: string) => void)("x"); // 3 つ目は log
  });
  test("superviseLoopDeps：引き継ぎで起こされたとき（handoff が 0 でない）だけ試用中", () => {
    const t = { set() {}, async stop() {} };
    expect(superviseLoopDeps(0, t).probation).toBe(false);
    expect(superviseLoopDeps(123, t).probation).toBe(true);
  });
});

describe("トレイを止める（stopTray）：2 秒で止まらなければ、補助プロセスの pid を止める（m602）", () => {
  test("止まれば、何も止めない", async () => {
    const killed: number[] = [];
    await stopTray({ set() {}, stop: async () => {}, helperPid: () => 77 }, (p) => void killed.push(p), 50);
    expect(killed).toEqual([]);
  });
  test("止まらなければ（stop が終わらない）、待ち時間で打ち切って、補助プロセスの pid を止める。pid が分からなければ何も止めない", async () => {
    const killed: number[] = [];
    const hang = () => new Promise<void>(() => {});
    const t0 = Date.now();
    await stopTray({ set() {}, stop: hang, helperPid: () => 77 }, (p) => void killed.push(p), 30);
    expect(Date.now() - t0).toBeLessThan(1000);
    expect(killed).toEqual([77]);
    await stopTray({ set() {}, stop: hang, helperPid: () => undefined }, (p) => void killed.push(p), 30);
    await stopTray({ set() {}, stop: hang }, (p) => void killed.push(p), 30);
    expect(killed).toEqual([77]);
  });
  test("pid を止める道具が投げても、終わりを止めない", async () => {
    await stopTray({ set() {}, stop: () => new Promise<void>(() => {}), helperPid: () => 5 }, () => { throw new Error("x"); }, 20);
  });
});

describe("見守り役の引き継ぎ（handOff）：使える状態（ready）になって初めて handed（H3）、失敗なら戻る（H2・M1）", () => {
  type O = { newSupAlive?: () => boolean; readyAt?: number | null; serverAt?: number | null; spawn?: () => number | undefined; version?: string | null; cleanupThrows?: boolean; restoreThrows?: boolean; stubborn?: boolean };
  function setup(o: O = {}) {
    const st = { now: 0, kills: [] as number[], dead: new Set<number>(), bad: [] as string[], told: [] as string[], logs: [] as string[], order: [] as string[], spawned: 0, aliveAtCleanup: null as null | boolean };
    const deps: HandoffDeps = {
      spawnNew: () => {
        st.spawned++;
        return o.spawn ? o.spawn() : 555;
      },
      alive: (p) => !st.dead.has(p) && (p === 555 && o.newSupAlive ? o.newSupAlive() : true),
      ready: () => o.readyAt != null && st.now >= o.readyAt,
      serverPid: () => (o.serverAt != null && st.now >= o.serverAt ? 777 : 0),
      kill: (p) => {
        st.kills.push(p);
        st.order.push(`kill:${p}`);
        if (!o.stubborn) st.dead.add(p);
      },
      sleep: async (ms) => {
        st.now += ms;
        if (o.stubborn && st.kills.length && st.now >= 4000) for (const p of st.kills) st.dead.add(p); // 止まるのに数秒かかる
      },
      now: () => st.now,
      version: () => (o.version === undefined ? "2.0.0" : o.version),
      recordBad: (v) => {
        st.bad.push(v);
        st.order.push("bad");
      },
      cleanupNewSide: () => {
        st.order.push("cleanup");
        st.aliveAtCleanup = deps.alive(555) || deps.alive(777);
        if (o.cleanupThrows) throw new Error("EBUSY");
      },
      restoreCurrent: () => {
        st.order.push("restore");
        if (o.restoreThrows) throw new Error("EPERM");
      },
      tellSecretary: (t) => void st.told.push(t),
      log: (m) => void st.logs.push(m),
      waitMs: 60_000,
      stepMs: 1000,
    };
    return { st, deps };
  }
  test("新しいサーバーが使える状態になれば handed。止めない・片づけない・戻さない・悪い版にしない・知らせない", async () => {
    const { st, deps } = setup({ readyAt: 5000, serverAt: 1000 });
    expect(await handOff(deps)).toBe("handed");
    expect(st.kills).toEqual([]);
    expect(st.order).toEqual([]);
    expect(st.bad).toEqual([]);
    expect(st.told).toEqual([]);
    expect(st.spawned).toBe(1);
  });
  test("H3：サーバーの PID が書かれても（SERVER_PID はある）、使える状態でなければ handed にしない。待ち時間で stay", async () => {
    const { st, deps } = setup({ serverAt: 1000, readyAt: null });
    expect(await handOff(deps)).toBe("stay");
    expect(st.now).toBeGreaterThanOrEqual(60_000);
    expect(st.kills.sort()).toEqual([555, 777]); // 新しい見守り役と、止め残しのサーバー
    expect(st.bad).toEqual(["2.0.0"]);
  });
  test("H3：PID を書いたあとサーバーが死ぬ（新しい見守り役は先に終わる）→ すぐ stay。handed にしない", async () => {
    const { st, deps } = setup({ serverAt: 1000, readyAt: null, newSupAlive: () => st.now < 3000 });
    expect(await handOff(deps)).toBe("stay");
    expect(st.now).toBeLessThan(10_000);
    expect(st.bad).toEqual(["2.0.0"]);
    expect(st.order).toContain("restore");
  });
  test("新しい版が起動で落ちる（見守り役が先に終わる）→ stay：残りを止め、片づけ、current を戻し、悪い版に控え、秘書に知らせ、server.log に残す", async () => {
    const { st, deps } = setup({ newSupAlive: () => false });
    expect(await handOff(deps)).toBe("stay");
    expect(st.kills).toEqual([555]);
    expect(st.order).toEqual(["kill:555", "cleanup", "restore", "bad"]);
    expect(st.bad).toEqual(["2.0.0"]);
    expect(st.told).toHaveLength(1);
    expect(st.told[0]).toContain("2.0.0");
    expect(st.logs.some((l) => l.includes("移れなかった"))).toBe(true);
  });
  test("新しいサーバーがいつまでも来ない → 待ち時間（60 秒）で stay。それまでは待つ。止め、片づけ、戻す", async () => {
    const { st, deps } = setup();
    expect(await handOff(deps)).toBe("stay");
    expect(st.now).toBeGreaterThanOrEqual(60_000);
    expect(st.now).toBeLessThan(62_000);
    expect(st.kills).toEqual([555]);
    expect(st.order).toEqual(["kill:555", "cleanup", "restore", "bad"]);
  });
  test("片づけは、新しい側が止まったのを確かめてから（止まる前に消すと、また書かれる）。止まるのに数秒かかっても待つ（H1）", async () => {
    const { st, deps } = setup({ serverAt: 1000, stubborn: true });
    expect(await handOff(deps)).toBe("stay");
    expect(st.aliveAtCleanup).toBe(false);
    expect(st.order.indexOf("cleanup")).toBeGreaterThan(st.order.indexOf("kill:777"));
  });
  test("来るのが遅れても、待ち時間の内なら handed", async () => {
    const late = setup({ readyAt: 59_000 });
    expect(await handOff(late.deps)).toBe("handed");
    expect(late.st.order).toEqual([]);
  });
  test("起こせなかった（pid が取れない・投げる）→ 待たずに stay。戻す・片づける。版の名前が読めなければ控えは書かない", async () => {
    const a = setup({ spawn: () => undefined });
    expect(await handOff(a.deps)).toBe("stay");
    expect(a.st.now).toBe(0);
    expect(a.st.kills).toEqual([]);
    expect(a.st.order).toEqual(["cleanup", "restore", "bad"]);
    const b = setup({
      spawn: () => {
        throw new Error("ENOENT");
      },
      version: null,
    });
    expect(await handOff(b.deps)).toBe("stay");
    expect(b.st.bad).toEqual([]);
    expect(b.st.told[0]).toContain("ENOENT");
  });
  test("current を戻せなかった・片づけられなかったら、それも秘書に知らせる（残りの手順は続ける）", async () => {
    const a = setup({ newSupAlive: () => false, restoreThrows: true });
    expect(await handOff(a.deps)).toBe("stay");
    expect(a.st.order).toEqual(["kill:555", "cleanup", "restore", "bad"]);
    expect(a.st.told[0]).toContain("current を今の版へ戻せなかった");
    expect(a.st.told[0]).toContain("EPERM");
    const b = setup({ newSupAlive: () => false, cleanupThrows: true });
    expect(await handOff(b.deps)).toBe("stay");
    expect(b.st.order).toEqual(["kill:555", "cleanup", "restore", "bad"]);
    expect(b.st.told[0]).toContain("片づけられなかった");
  });
});

describe("handoff-files：引き継ぎに失敗して戻るとき、新しい側が共有の置き場に書いたものの片づけ（H1・M1）", () => {
  const files = (name: string) => {
    const d = join(root, name);
    mkdirSync(d, { recursive: true });
    return { dir: d, f: { pauseReq: join(d, "PAUSE_REQ"), serverPid: join(d, "SERVER_PID"), serverReady: join(d, "server.ready"), supervisorPid: join(d, "SUPERVISOR_PID") } };
  };
  test("新しい側が書いた PAUSE_REQ（crashed）・server.ready・SERVER_PID を消し、会話のプロセスを止め、SUPERVISOR_PID を古い側（自分）に書き戻す", () => {
    const { f } = files("hf1");
    writeFileSync(f.pauseReq, "crashed");
    writeFileSync(f.serverPid, "777");
    writeFileSync(f.serverReady, "777");
    writeFileSync(f.supervisorPid, "555"); // 新しい見守り役の番号
    let killed = 0;
    cleanupNewSide(f, 4242, () => void killed++);
    expect(existsSync(f.pauseReq)).toBe(false);
    expect(existsSync(f.serverPid)).toBe(false);
    expect(existsSync(f.serverReady)).toBe(false);
    expect(killed).toBe(1);
    expect(readFileSync(f.supervisorPid, "utf8")).toBe("4242");
  });
  test("利用者の「一時停止」（PAUSE_REQ の中身が空）は、新しい側が書いたものではないので消さない", () => {
    const { f } = files("hf2");
    writeFileSync(f.pauseReq, "");
    cleanupNewSide(f, 1, () => {});
    expect(existsSync(f.pauseReq)).toBe(true);
  });
  test("何も無くても投げない（ファイルが無いものは飛ばす）。SUPERVISOR_PID は書く", () => {
    const { f } = files("hf3");
    cleanupNewSide(f, 9, () => {});
    expect(readFileSync(f.supervisorPid, "utf8")).toBe("9");
  });
});

describe("版を戻す・使用中の印・サーバーの見るずれ（update-watch.ts）", () => {
  const mkHome = (name: string) => {
    const home = join(root, name);
    for (const v of ["1.0.0", "2.0.0"]) {
      mkdirSync(join(home, "versions", v, "bin"), { recursive: true });
      writeFileSync(join(home, "versions", v, "bin", stage.bunName()), "b");
      writeFileSync(join(home, "versions", v, ".complete"), JSON.stringify({ version: v, hash: "h", at: 1 }));
    }
    return home;
  };
  test("restoreCurrent（H2）：current が新しい版を指していても、自分の版（動いている版）へ戻す。戻したあとは、ずれていない", () => {
    const home = mkHome("rc1");
    const v1 = join(home, "versions", "1.0.0");
    stage.flipCurrent(home, "2.0.0"); // 新しい側が current を向けた
    expect(driftedNow(home, v1)).toBe(true);
    restoreCurrent(home, v1);
    expect(currentVersionName(home)).toBe("1.0.0");
    expect(driftedNow(home, v1)).toBe(false);
  });
  test("restoreCurrent：自分の版が <版>-<hash> の置き場所でも、その名前へ戻す（M3）", () => {
    const home = mkHome("rc2");
    cpSync(join(home, "versions", "1.0.0"), join(home, "versions", "1.0.0-abcd1234"), { recursive: true });
    stage.flipCurrent(home, "2.0.0");
    restoreCurrent(home, join(home, "versions", "1.0.0-abcd1234"));
    expect(currentVersionName(home)).toBe("1.0.0-abcd1234");
  });
  test("restoreCurrent：自分の版が揃っていなければ投げる（current は動かさない）", () => {
    const home = mkHome("rc3");
    stage.flipCurrent(home, "2.0.0");
    rmSync(join(home, "versions", "1.0.0", ".complete"));
    expect(() => restoreCurrent(home, join(home, "versions", "1.0.0"))).toThrow();
    expect(currentVersionName(home)).toBe("2.0.0");
  });
  test("restoreCurrent：試していた版（tried）を渡したとき、current がまだそれを指していれば戻す（戻したら true）", () => {
    const home = mkHome("rc4");
    const v1 = join(home, "versions", "1.0.0");
    stage.flipCurrent(home, "2.0.0");
    expect(restoreCurrent(home, v1, currentVersionName(home))).toBe(true);
    expect(currentVersionName(home)).toBe("1.0.0");
  });
  test("restoreCurrent：試している間に人が別の版へ切り替えていたら（current が試していた版でない）、戻さない（false）。切り替えた先のまま", () => {
    const home = mkHome("rc5");
    cpSync(join(home, "versions", "2.0.0"), join(home, "versions", "3.0.0"), { recursive: true });
    const v1 = join(home, "versions", "1.0.0");
    stage.flipCurrent(home, "2.0.0"); // 引き継ぎ先として試した版
    stage.flipCurrent(home, "3.0.0"); // 試している間に、人が --to で別の版へ
    expect(restoreCurrent(home, v1, "2.0.0")).toBe(false);
    expect(currentVersionName(home)).toBe("3.0.0");
    // 試した版の名前が読めなかった（null）ときは、current も読めなければ戻す
    expect(restoreCurrent(home, v1, null)).toBe(false);
  });
  test("service.ts の引き継ぎのつなぎ：version() で読んだ版を試した版として、restoreCurrent に渡す（別の版へ切り替わっていたら戻さない・同じなら戻す）", () => {
    const home = mkHome("rc6");
    cpSync(join(home, "versions", "2.0.0"), join(home, "versions", "3.0.0"), { recursive: true });
    const v1 = join(home, "versions", "1.0.0");
    const deps = handoffDeps(home, v1);
    stage.flipCurrent(home, "2.0.0");
    expect(deps.version()).toBe("2.0.0"); // 試した版
    stage.flipCurrent(home, "3.0.0"); // 試している間に人が別の版へ
    deps.restoreCurrent();
    expect(currentVersionName(home)).toBe("3.0.0");
    // 試した版のまま失敗したときは、自分の版へ戻す
    stage.flipCurrent(home, "2.0.0");
    deps.version();
    deps.restoreCurrent();
    expect(currentVersionName(home)).toBe("1.0.0");
  });
  test("selfCommandFor：bun は実のパス。current（junction・symlink）越しの execPath を渡しても、実の先の bun を返す。引けなければそのまま", () => {
    const real = join(root, "sc", "versions", "1.0.0", "bin");
    mkdirSync(real, { recursive: true });
    writeFileSync(join(real, "bun-fake"), "b");
    const link = join(root, "sc", "current");
    symlinkSync(join(root, "sc", "versions", "1.0.0"), link, "junction");
    const cmd = selfCommandFor(join(link, "bin", "bun-fake"), "run", "--x");
    expect(cmd[0]).toBe(realpathSync(join(real, "bun-fake")));
    expect(cmd[0]).not.toContain("current");
    expect(cmd.slice(2)).toEqual(["run", "--x"]);
    expect(cmd[1]).toMatch(/main.ts$/);
    expect(selfCommandFor(join(root, "sc", "無い", "bun"))[0]).toBe(join(root, "sc", "無い", "bun"));
  });
  test("driftedIfSupervised（サーバーが見る）：--supervised が無いとき（見守り役なしの hisho run）は、ずれていても false。drifted を呼びもしない", () => {
    let calls = 0;
    const d = () => (calls++, true);
    expect(driftedIfSupervised(["bun", "main.ts", "run"], d)).toBe(false);
    expect(calls).toBe(0);
    expect(driftedIfSupervised(["bun", "main.ts", "run", "--supervised"], d)).toBe(true);
    expect(calls).toBe(1);
    expect(driftedIfSupervised(["bun", "main.ts", "run", "--supervised"], () => false)).toBe(false);
  });
  test("サーバーは、見守り役の下かを見る driftedIfSupervised を使う。起動の最後（会話の立て直しのあと・定期の処理の前）に server.ready を置く", () => {
    const src = readFileSync(join(import.meta.dir, "..", "lib", "boot", "server.ts"), "utf8");
    expect(src).toContain("drifted: () => driftedIfSupervised(Bun.argv)");
    expect(src).not.toMatch(/drifted: \(\) => driftedNow\(/);
    const ready = src.indexOf("writeFileSync(SERVER_READY, String(process.pid))");
    expect(ready).toBeGreaterThan(src.indexOf("recoverAtBoot({"));
    expect(ready).toBeLessThan(src.indexOf("wireAfterReady({")); // 定期の処理（poll など）は wireAfterReady の中で始まる
    expect(src).toContain("rm(SERVER_READY); // 前のサーバーの印"); // 前のサーバーの印が残っていると、起動の途中で「使える」と見える
    const svc = readFileSync(join(import.meta.dir, "..", "lib", "boot", "service.ts"), "utf8");
    expect(svc.slice(svc.indexOf("spawnNew() {"), svc.indexOf("spawnNew() {") + 80)).toContain("rm(SERVER_READY)"); // 引き継ぎで新しい見守り役を起こす前に、前の印を消す
    expect(svc).toContain("probation: handoff > 0,"); // --handoff で起こされた見守り役は試用中
  });
  test("markSelfInUse：版の写しの中から呼ぶと自分の pid の印を置く。写しの外（リポジトリ）では何もしない", () => {
    const home = mkHome("mu1");
    const v1 = join(home, "versions", "1.0.0");
    expect(markSelfInUse(home, v1)).toBeTypeOf("function");
    expect(readdirSync(join(v1, ".inuse"))).toEqual([String(process.pid)]);
    expect(markSelfInUse(home, join(root, "repo"))).toBeNull();
    rmSync(join(v1, ".inuse"), { recursive: true, force: true });
  });
});

describe("見守り役の起こし方（service.ts）", () => {
  test("引き継ぎの命令は <家>/current/ の bun と main.ts で、--handoff に古い見守り役の pid を渡す（自分の版の execPath ではない）", () => {
    const home = join(root, "hh");
    const self = join(home, "versions", "1.0.0");
    mkdirSync(self, { recursive: true });
    const cmd = handoffCmd(currentCommandFor(home, self, "win32"), 8801, 4242);
    expect(cmd[0]).toBe(join(home, "current", "bin", "bun.exe"));
    expect(cmd[1]).toBe(join(home, "current", "engine", "main.ts"));
    expect(cmd.slice(2, 4)).toEqual(["supervise", "--port"]);
    expect(cmd).toContain("8801");
    expect(cmd.slice(cmd.indexOf("--handoff"))).toEqual(["--handoff", "4242"]);
    expect(cmd[0]).not.toBe(process.execPath);
  });
  test("ほかの見守り役：自分・引き継ぎ元（--handoff の pid）は競合でない。それ以外の生きている pid は競合", () => {
    expect(isRival(0, 10, 0)).toBe(false);
    expect(isRival(10, 10, 0)).toBe(false);
    expect(isRival(20, 10, 20)).toBe(false);
    expect(isRival(20, 10, 0)).toBe(true);
    expect(isRival(20, 10, 30)).toBe(true);
  });
});
