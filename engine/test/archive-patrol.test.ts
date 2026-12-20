// 保存庫の見回りの束ね（app/patrol.ts）・hisho status の保存庫の行（app/archive-status.ts）・切り離して起こす（os/proc.ts の spawnFree）
import { describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { archiveStatusLines, livePids, readArchiveStatus, writeArchiveStatus, type PatrolStatus } from "../lib/app/archive-status.ts";
import { createPatrol } from "../lib/app/patrol.ts";
import { WIN, spawnFree } from "../lib/os/proc.ts";
import { inboxDeps, type ArchiveIo } from "../lib/boot/archive-patrol.ts";

describe("見回りの束ね", () => {
  function make() {
    const calls: string[] = [];
    const timers: { ms: number; fn: () => void; stopped: boolean }[] = [];
    const p = createPatrol({
      inbox: { tick: () => (calls.push("inbox"), undefined), stop: () => calls.push("inbox-stop"), status: () => ({ state: "idle", pos: null, failures: 0, resumeAt: 0 }) },
      receiver: { tick: () => calls.push("receiver"), status: () => ({ parent: "off", pid: 0, fails: 0, stale: 0 }) },
      every: (ms, fn) => { const t = { ms, fn, stopped: false }; timers.push(t); return () => (t.stopped = true); },
      write: () => calls.push("write"),
    });
    return { p, calls, timers };
  }
  test("始めるとまず 1 回ずつ見て、受信機は 1 分・新着は 5 秒ごと。止めると間隔が止まり、新着の子も止める", () => {
    const { p, calls, timers } = make();
    p.start();
    expect(calls).toEqual(["receiver", "inbox", "write"]);
    expect(timers.map((t) => t.ms)).toEqual([60_000, 5_000]);
    calls.length = 0;
    timers[0].fn();
    expect(calls).toEqual(["receiver"]);
    calls.length = 0;
    timers[1].fn();
    expect(calls).toEqual(["inbox", "write"]);
    p.stop();
    expect(timers.every((t) => t.stopped)).toBe(true);
    expect(calls).toContain("inbox-stop");
  });
  test("片方が投げても、もう片方は続く", () => {
    const calls: string[] = [];
    const p = createPatrol({
      inbox: { tick: () => { throw new Error("x"); }, stop: () => {}, status: () => ({ state: "idle", pos: null, failures: 0, resumeAt: 0 }) },
      receiver: { tick: () => calls.push("receiver"), status: () => ({ parent: "off", pid: 0, fails: 0, stale: 0 }) },
      every: () => () => {},
      write: () => calls.push("write"),
    });
    p.start();
    expect(calls).toEqual(["receiver", "write"]);
  });
  test("サーバーは SERVER_READY を書いたあとで見回りを始め、shutdown で止める（入れ替えで古いサーバーが止まったあとに始まる）", () => {
    const src = readFileSync(join(import.meta.dir, "..", "lib", "boot", "server.ts"), "utf8");
    const ready = src.indexOf("writeFileSync(SERVER_READY");
    const start = src.indexOf("startArchivePatrol()");
    expect(ready).toBeGreaterThan(0);
    expect(start).toBeGreaterThan(ready);
    expect(src.slice(src.indexOf("const shutdown"), src.indexOf("const poll"))).toContain("patrol?.stop()");
  });
});

describe("hisho status の保存庫の行", () => {
  const status = (over: Partial<PatrolStatus> = {}): PatrolStatus => ({
    at: 10_000_000,
    inbox: { state: "child", pid: 77, pos: { rowid: 120, marker: "m", events: 3, downSince: 0, collectorDown: false }, failures: 0, resumeAt: 0 },
    receiver: { parent: "fresh", pid: 5, fails: 0, stale: 0 },
    ...over,
  });
  const base = () => {
    const dir = mkdtempSync(join(tmpdir(), "ast-"));
    const home = join(dir, "home");
    mkdirSync(home);
    writeFileSync(join(home, "supervise.pid"), "5");
    writeFileSync(join(home, "collector.pid"), "6");
    writeFileSync(join(home, "edge.pid"), "999"); // 死んでいる
    writeFileSync(join(home, "settings.json"), "{}");
    const file = join(dir, "archive-status.json");
    const holder = (f: string) => Number(readFileSync(f, "utf8"));
    return { home, file, holder };
  };
  const alive = (pid: number) => pid !== 999;

  test("設定のない PC では何も出さない", () => {
    const b = base();
    expect(archiveStatusLines({ settings: false, file: b.file, home: b.home, now: 10_000_000, alive, holder: b.holder, serverUp: true })).toEqual([]);
  });
  test("親の様子・動いているもの（死んだ pid は出さない）・新着の位置を出す", () => {
    const b = base();
    writeArchiveStatus(b.file, status());
    const lines = archiveStatusLines({ settings: true, file: b.file, home: b.home, now: 10_010_000, alive, holder: b.holder, serverUp: true });
    expect(lines[0]).toBe("保存庫：親 今の版・動いているもの collector 6・supervise 5");
    expect(lines[1]).toBe("保存庫の新着：新着を待っている（子 77）・位置 rowid 120・events 3");
  });
  test("失敗中は回数と次の時刻、記録が古い・サーバーが止まっていればその旨", () => {
    const b = base();
    const s = status();
    s.inbox = { ...s.inbox, state: "backoff", pid: undefined, failures: 2, resumeAt: Date.UTC(2025, 11, 31, 0, 30) }; // 日本時間の 12/31 09:30
    s.receiver = { ...s.receiver, parent: "down", fails: 2 };
    writeArchiveStatus(b.file, s);
    const lines = archiveStatusLines({ settings: true, file: b.file, home: b.home, now: 10_000_000 + 4 * 60_000, alive, holder: b.holder, serverUp: true });
    expect(lines[0]).toContain("親 起きていない（起動に 2 回続けて失敗）");
    expect(lines[1]).toContain("2 回続けて失敗（次は 09:30）");
    expect(lines[1]).toContain("サーバーが止まっている");
    const fresh = archiveStatusLines({ settings: true, file: b.file, home: b.home, now: 10_000_000 + 1000, alive, holder: b.holder, serverUp: true });
    expect(fresh[1]).not.toContain("サーバーが止まっている");
  });
  test("時刻は PC の地域に関わらず日本時間で出す", () => {
    const tz = process.env.TZ;
    process.env.TZ = "America/New_York";
    try {
      const b = base();
      const s = status();
      s.inbox = { ...s.inbox, state: "backoff", pid: undefined, failures: 1, resumeAt: Date.UTC(2025, 11, 31, 0, 30) };
      writeArchiveStatus(b.file, s);
      const lines = archiveStatusLines({ settings: true, file: b.file, home: b.home, now: 10_000_000 + 1000, alive, holder: b.holder, serverUp: true });
      expect(lines[1]).toContain("次は 09:30");
    } finally {
      if (tz === undefined) delete process.env.TZ;
      else process.env.TZ = tz;
    }
  });
  test("記録がまだ無い・壊れている：親は不明", () => {
    const b = base();
    writeFileSync(b.file, "{壊れ");
    expect(readArchiveStatus(b.file)).toBeNull();
    const lines = archiveStatusLines({ settings: true, file: b.file, home: b.home, now: 1, alive, holder: b.holder, serverUp: false });
    expect(lines).toEqual(["保存庫：親 不明・動いているもの collector 6・supervise 5"]);
    expect(livePids(join(b.home, "無い"), alive, b.holder)).toEqual([]);
  });
});

// 本物のプロセスで確かめる（Windows のジョブ）。待つのは「起きた」「書いた」を 50 ms ごとに見る形（固定の sleep で時機を決めない。上限 20 秒）
async function until(cond: () => boolean, what: string, limitMs = 20_000) {
  const end = Date.now() + limitMs;
  while (!cond()) {
    if (Date.now() > end) throw new Error(`待っても起きなかった: ${what}`);
    await Bun.sleep(50);
  }
}
describe.skipIf(!WIN)("サーバーが落ちても生き残る子（spawnFree）", () => {
  test("サーバーのジョブに入れた普通の子は道連れで止まり、spawnFree で起こした子は残る（印の環境変数は引き継がない）", async () => {
    const dir = mkdtempSync(join(tmpdir(), "free-"));
    const slash = (p: string) => p.replace(/\\/g, "/");
    const WINDOW = 1500; // 子が起きてから書くまで。親が終わって道連れが効く間
    // 子：起きたら <名前>.up に時刻を書き、WINDOW ミリ秒後に <名前>.txt を書く
    writeFileSync(join(dir, "child.ts"), `import { writeFileSync } from "node:fs";\nconst d = ${JSON.stringify(slash(dir))} + "/" + Bun.argv[2];\nwriteFileSync(d + ".up", String(Date.now()));\nawait Bun.sleep(${WINDOW});\nwriteFileSync(d + ".txt", "tag=" + (process.env.CLAUDE_WORKSPACE_PROC ?? "none") + " x=" + (process.env.XTEST ?? ""));\n`);
    // 親：2 つの子が起きたのを見てから、終わる（ジョブが閉じる）
    writeFileSync(join(dir, "parent.ts"), `import { existsSync } from "node:fs";\nimport { bindSelf, spawnFree } from ${JSON.stringify(slash(join(import.meta.dir, "..", "lib", "os", "proc.ts")))};\nbindSelf();\nconst r = spawnFree(process.execPath, [${JSON.stringify(slash(join(dir, "child.ts")))}, "free"], { cwd: ${JSON.stringify(slash(dir))}, env: { XTEST: "あいう" } });\nBun.spawn([process.execPath, ${JSON.stringify(slash(join(dir, "child.ts")))}, "normal"], { stdout: "ignore", stderr: "ignore" });\nconsole.log(JSON.stringify(r));\nconst end = Date.now() + 15000;\nwhile (!(existsSync(${JSON.stringify(slash(dir))} + "/free.up") && existsSync(${JSON.stringify(slash(dir))} + "/normal.up")) && Date.now() < end) await Bun.sleep(50);\nprocess.exit(0);\n`);
    const p = Bun.spawnSync([process.execPath, join(dir, "parent.ts")], { env: { ...process.env, CLAUDE_WORKSPACE_PROC: "scope/x" } });
    const r = JSON.parse(p.stdout.toString().trim().split("\n").pop()!);
    expect(r.breakaway).toBe(true);
    expect(r.pid).toBeGreaterThan(0);
    await until(() => existsSync(join(dir, "free.txt")), "free.txt");
    expect(readFileSync(join(dir, "free.txt"), "utf8")).toBe("tag=none x=あいう");
    // 道連れの子が生きていれば書いているはずの時刻（起きた時刻 + WINDOW）を過ぎるまで待ってから、書いていないことを見る
    const normalUp = Number(readFileSync(join(dir, "normal.up"), "utf8"));
    await until(() => Date.now() > normalUp + WINDOW + 300, "道連れの子が書くはずの時刻");
    expect(existsSync(join(dir, "normal.txt"))).toBe(false);
  }, 30_000);
});

describe("新着の配送先（archive: notify のエージェント）", () => {
  const io = (recipients: string[], sent: string[], ok = true) =>
    ({ recipients: () => recipients, notify: (to: string, _t: string, o: any) => (sent.push(to), o.onSettled(ok)) }) as unknown as ArchiveIo;
  test("設定のあるエージェントにだけ渡る。設定のないものには渡らない", async () => {
    const sent: string[] = [];
    expect(await inboxDeps(io(["secretary", "memo"], sent)).deliver("新着")).toBe(true);
    expect(sent).toEqual(["secretary", "memo"]);
  });
  test("受け取り手がいなければ誰にも渡さず、届かなかった扱い（位置は進まない）", async () => {
    const sent: string[] = [];
    expect(await inboxDeps(io([], sent)).deliver("新着")).toBe(false);
    expect(sent).toEqual([]);
  });
  test("1 人でも届かなければ届かなかった扱い", async () => {
    expect(await inboxDeps(io(["a"], [], false)).deliver("新着")).toBe(false);
  });
});
