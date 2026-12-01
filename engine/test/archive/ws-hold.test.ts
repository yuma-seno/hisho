import "./preload.ts";
// WebSocket がすり抜けたときの「Edge を開くのを止める印」（shared/browser/ws-hold.ts）と、それを見る側（収集役の知らせ・収集役のつなぎ）。
// Edge は起こさない（Edge を起こす試験は ws-guard.test.ts）。印の場所は preload の一時フォルダ。時計は偽物。
import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { EdgeHeld, heldNow, makeEdge, openBrowser } from "../../lib/archive/shared/browser/browser.ts";
import { Collector } from "../../lib/archive/lib/collect.ts";
import { holder } from "../../lib/archive/lib/lock.ts";
import { DATA_DIR, EDGE_LOCK, WS_HOLD_PATH } from "../../lib/archive/lib/paths.ts";
import { ReadError } from "../../lib/archive/lib/source.ts";
import { denyPatterns } from "../../lib/archive/shared/browser/ws-guard.ts";
import { wsHoldPort } from "../../lib/archive/shared/browser/contract.ts";
import { clearHold, markHeld, RELEASE_HOWTO } from "../../lib/archive/shared/browser/ws-hold.ts";
import { FakeClock } from "./fake-clock.ts";
import { MIN } from "./fake-clock.ts";
import { FakeSourceImpl, fakeDeps, MemAlerts, MemStore, newStatus } from "./fake-source.ts";

beforeEach(() => void clearHold());
afterEach(() => void clearHold());

const heldEdge = () => {
  let opens = 0;
  const edge = { open: async () => { opens++; throw new EdgeHeld(heldNow() ?? { since: 0, detail: "試験", raw: "", persisted: true }); }, newPage: async () => { throw new Error("開かない"); } } as any;
  return { edge, opens: () => opens };
};

describe("印（shared/browser/ws-hold.ts）：あるかないかだけで止める", () => {
  test("書く・読む・消す。中身はホスト名・時刻・理由だけ（URL・トークンを入れない）", () => {
    expect(heldNow()).toBeNull();
    expect(markHeld({ hosts: ["a.push.example"], detail: "WebSocket が作られた（a.push.example）" })).toBe(true);
    const h = heldNow()!;
    expect(h.persisted).toBe(true);
    expect(h.detail).toContain("a.push.example");
    expect(existsSync(WS_HOLD_PATH)).toBe(true);
    expect(clearHold()).toBe(true);
    expect(heldNow()).toBeNull();
    expect(clearHold(), "止めていないときに解いても、止めていたとは言わない").toBe(false);
  });

  test("空・壊れたファイルでも止める（中身は判断に使わない）", () => {
    for (const body of ["", "{壊れ", "[]", "null"]) {
      writeFileSync(WS_HOLD_PATH, body);
      const h = heldNow();
      expect(h, `中身 ${JSON.stringify(body)}`).not.toBeNull();
      expect(h!.persisted).toBe(true);
      clearHold();
    }
  });

  test("書けないとき（置き場所の親がファイル）は、このプロセスの中だけで止める。persisted は false。解けば消える", () => {
    const blocker = join(mkdtempSync(join(tmpdir(), "chat-archive-hold-")), "file");
    writeFileSync(blocker, "x");
    const path = join(blocker, "ws-hold");
    expect(markHeld({ hosts: ["x.example"], detail: "試験" }, path)).toBe(false);
    const h = heldNow(path);
    expect(h, "書けなかったのに止めていない").not.toBeNull();
    expect(h!.persisted).toBe(false);
    expect(clearHold(path)).toBe(true);
    expect(heldNow(path)).toBeNull();
  });

  test("断る型（EdgeHeld）の文に、理由・解き方・「ユーザーが判断してから」が入る", () => {
    const e = new EdgeHeld({ since: 1, detail: "理由の文", raw: "", persisted: true });
    expect(e.message).toContain("理由の文");
    expect(e.message).toContain("hisho archive ws-leak release");
    expect(e.message).toContain("ユーザーが判断してから解く");
    expect(e.message).toContain("秘書・エージェントは自分では流さない");
    expect(RELEASE_HOWTO).toContain("ユーザーが判断してから解く");
  });
});

describe("openBrowser：印の確かめは、鍵を取ったあと・Edge を起こす直前", () => {
  test("鍵を待っている間に印が書かれたら、鍵が取れたあとに断る（確かめを鍵の前に置くと、すり抜ける）。断ったら鍵を返す", async () => {
    mkdirSync(DATA_DIR, { recursive: true });
    const sleeper = Bun.spawn([process.execPath, "-e", "setTimeout(() => {}, 60000)"], { stdout: "ignore", stderr: "ignore" });
    try {
      writeFileSync(EDGE_LOCK, String(sleeper.pid)); // 別の持ち主（生きているプロセス）が鍵を持っている
      const order: string[] = [];
      const p = openBrowser({ headless: true, lockWaitMs: 20_000, wsGuardTest: { trace: (e) => order.push(e) } }).then((s) => { void s.close(); return null; }, (e) => e as Error); // 断られず開いたら閉じる（試験が落ちるときも Edge を残さない）
      await Bun.sleep(300);
      markHeld({ hosts: ["x.example"], detail: "待っている間に書かれた" }); // 待っている間に、ほかのプロセスがすり抜けを記録した
      rmSync(EDGE_LOCK, { force: true }); // 持ち主が鍵を手放す
      const err = await p;
      expect(err).toBeInstanceOf(EdgeHeld);
      expect(order, "Edge を起こした").toEqual([]);
      expect(holder(EDGE_LOCK), "断ったのに鍵を持ったまま").toBe(0);
    } finally {
      sleeper.kill();
      rmSync(EDGE_LOCK, { force: true });
    }
  }, 30_000);
});

describe("openBrowser：印がメモリだけ（ファイルに書けない）でも断る", () => {
  test("印のファイルがなくメモリだけに印があるとき、EdgeHeld で断り、鍵を返す（ファイルだけを見ると、書けない環境ですり抜ける）", async () => {
    const blocker = join(mkdtempSync(join(tmpdir(), "chat-archive-hold-")), "file");
    writeFileSync(blocker, "x");
    expect(markHeld({ hosts: ["x.example"], detail: "試験" }, join(blocker, "ws-hold"))).toBe(false); // 書けない → メモリだけ
    expect(existsSync(WS_HOLD_PATH), "ファイルがある（試験の前提が違う）").toBe(false);
    const order: string[] = [];
    const err = await openBrowser({ headless: true, lockWaitMs: 5000, wsGuardTest: { trace: (e) => order.push(e) } }).then((s) => { void s.close(); return null; }, (e) => e as Error);
    expect(err).toBeInstanceOf(EdgeHeld);
    expect(order, "Edge を起こした").toEqual([]);
    expect(holder(EDGE_LOCK), "断ったのに鍵を持ったまま").toBe(0);
  });
});

describe("openBrowser：規則の組み立て", () => {
  test("規則の組み立てで投げても（宛先に ? など）、鍵を持ったままにならない", async () => {
    const err = await openBrowser({ headless: true, lockWaitMs: 5000, denyHosts: ["bad?.example"] }).then((s) => { void s.close(); return null; }, (e) => e as Error);
    expect(err?.message).toContain("?");
    expect(holder(EDGE_LOCK), "投げたのに鍵を持ったまま").toBe(0);
  });
});

describe("収集役の知らせ（Collector.checkHold）：Edge のプロファイル 1 つの異常を、key all で 1 つだけ", () => {
  function rig(alerts = new Map<string, MemAlerts>()) {
    const clock = new FakeClock();
    const store = new MemStore();
    const al = (k: string) => alerts.get(k) ?? (alerts.set(k, new MemAlerts()), alerts.get(k)!);
    const sources = ["a", "b"].map((k) => new FakeSourceImpl(fakeDeps({ store, clock }), k));
    const statuses = new Map(sources.map((s) => [s.key, newStatus()]));
    const col = new Collector({
      sources, store, clock, log: () => {}, progress: () => {}, exit: () => {}, alerts: al,
      statusOf: (k) => statuses.get(k)!, startedAt: clock.now(), wokeAt: () => 0, checkWake: () => {}, save: () => {},
      hold: wsHoldPort(() => al("all").openKinds.get("ws_leak")),
    });
    return { clock, sources, col, al, alerts, st: (k: string) => statuses.get(k)! };
  }

  test("印があれば、読む先が何であっても all の ws_leak を 1 つだけ開く（毎周期は重ねない）。印が消えたら閉じる", async () => {
    const r = rig();
    await r.col.round();
    expect(r.al("all").isOpen("ws_leak")).toBe(false);
    markHeld({ hosts: ["x.example"], detail: "x.example に作られた" }, undefined, 1000);
    await r.col.round();
    expect(r.al("all").isOpen("ws_leak")).toBe(true);
    expect(r.al("all").openKinds.get("ws_leak")).toContain("ユーザーが判断してから解く");
    expect(r.al("all").openKinds.get("ws_leak")).toContain("x.example");
    expect(r.al("a").openKinds.size + r.al("b").openKinds.size, "読む先ごとには開かない").toBe(0);
    for (let i = 0; i < 3; i++) { r.clock.advance(10 * MIN); await r.col.round(); }
    expect(r.al("all").onces, "同じ印で知らせを重ねた").toEqual([]);
    clearHold();
    r.clock.advance(10 * MIN);
    await r.col.round();
    expect(r.al("all").isOpen("ws_leak")).toBe(false);
  });

  test("開いたまま印の中身（時刻）が変わったら、once で知らせ直す（解いた直後の再漏れを、閉じ忘れで見逃さない）", async () => {
    const r = rig();
    markHeld({ hosts: ["x.example"], detail: "1 回目" }, undefined, 1000);
    await r.col.round();
    markHeld({ hosts: ["y.example"], detail: "2 回目" }, undefined, 2000);
    r.clock.advance(10 * MIN);
    await r.col.round();
    expect(r.al("all").onces).toHaveLength(1);
    expect(r.al("all").onces[0]!.kind).toBe("ws_leak");
    expect(r.al("all").onces[0]!.msg).toContain("2 回目");
    r.clock.advance(10 * MIN);
    await r.col.round();
    expect(r.al("all").onces, "中身が同じなら、もう知らせない").toHaveLength(1);
  });

  test("収集役を起こし直しても、同じ印なら知らせ直さない（開いたまま残っている）。中身が違えば知らせ直す", async () => {
    markHeld({ hosts: ["x.example"], detail: "1 回目" }, undefined, 1000);
    const r1 = rig();
    await r1.col.round();
    expect(r1.al("all").isOpen("ws_leak")).toBe(true);
    const r2 = rig(r1.alerts); // 起こし直し：開いた知らせは status.open に残っている
    await r2.col.round();
    r2.clock.advance(10 * MIN);
    await r2.col.round();
    expect(r2.al("all").onces, "同じ印を知らせ直した").toEqual([]);
    markHeld({ hosts: ["y.example"], detail: "2 回目" }, undefined, 2000);
    const r3 = rig(r1.alerts); // 止めている間に別の印に変わっていた
    await r3.col.round();
    expect(r3.al("all").onces).toHaveLength(1);
    expect(r3.al("all").onces[0]!.msg).toContain("2 回目");
  });

  test("印を書けず、このプロセスの中だけで止めているときは、知らせの文にそう書く", async () => {
    const r = rig();
    const blocker = join(mkdtempSync(join(tmpdir(), "chat-archive-hold-")), "file");
    writeFileSync(blocker, "x");
    markHeld({ hosts: ["x.example"], detail: "試験" }, join(blocker, "ws-hold")); // 書けない → メモリだけ
    await r.col.round();
    expect(r.al("all").openKinds.get("ws_leak")).toContain("印のファイルは書けず");
  });

  test("止めている間は、読めない失敗が続いても no_success を開かない（原因は ws_leak で分かっている）。解けば、また開く", async () => {
    const r = rig();
    const fail = () => { for (const s of r.sources) s.failNext(new ReadError("network", "取れない")); };
    markHeld({ hosts: ["x.example"], detail: "試験" });
    for (let i = 0; i < 8; i++) { fail(); r.clock.advance(10 * MIN); await r.col.round(); }
    expect(r.al("a").isOpen("no_success"), "止めている間に no_success を開いた").toBe(false);
    clearHold();
    fail();
    r.clock.advance(10 * MIN);
    await r.col.round();
    expect(r.al("a").isOpen("no_success")).toBe(true);
  });

  test("止めても、読む先の読み（有効なトークンでの読み取り）は止めない", async () => {
    const r = rig();
    markHeld({ hosts: ["x.example"], detail: "試験" });
    r.sources[0]!.feed("p", [{ id: "100", version: 1, type: "Text", sender: "u", senderName: "n", composeMs: 1, arrivalMs: 1, editedMs: null, deleted: false, text: "t", raw: {} }]);
    await r.col.round();
    expect(r.st("a").last_ok).toBe(r.clock.now());
    expect(r.st("a").messages).toBe(1);
  });
});

describe("解除の道具（ws-leak.ts）", () => {
  const run = (dir: string, ...args: string[]) => {
    const r = Bun.spawnSync([process.execPath, join(import.meta.dir, "../../lib/archive/daemon/ws-leak.ts"), ...args], { env: { ...process.env, CHAT_ARCHIVE_HOME: dir }, stdout: "pipe", stderr: "pipe", windowsHide: true });
    return { code: r.exitCode, out: new TextDecoder().decode(r.stdout) };
  };
  test("引数なしは確かめるだけ（印を消さない）・release は印を消す（止めていなければ 1 で終わる）・知らない引数は 2", () => {
    const dir = mkdtempSync(join(tmpdir(), "chat-archive-leakcli-"));
    expect(run(dir).out).toContain("止めていない");
    writeFileSync(join(dir, "ws-hold"), JSON.stringify({ since: 1, hosts: ["x.example"], detail: "試験のすり抜け" }));
    const st = run(dir);
    expect(st.out).toContain("試験のすり抜け");
    expect(st.out).toContain("ユーザーが判断してから解く");
    expect(existsSync(join(dir, "ws-hold")), "確かめただけで消えた").toBe(true);
    expect(run(dir, "foo").code).toBe(2);
    expect(existsSync(join(dir, "ws-hold"))).toBe(true);
    expect(run(dir, "release").code).toBe(0);
    expect(existsSync(join(dir, "ws-hold"))).toBe(false);
    expect(run(dir, "release").code).toBe(1);
  });
});

describe("収集役のつなぎ（collector.ts を 1 回だけ回す。印があるので Edge は起こさない）", () => {
  test("止める宛先の一覧をログに出し、印があれば all の ws_leak を 1 つ開く（解き方つき）。no_success は開かない", () => {
    const dir = mkdtempSync(join(tmpdir(), "chat-archive-collector-"));
    // 読む先は、ワークスペースの部品（偽物。外には出ない）。核の読み込みが、hisho の家の記録のワークスペースの部品を拾うことも一緒に確かめる
    const ws = join(dir, "ws");
    const parts = join(ws, "receivers", "adapters", "fake");
    mkdirSync(parts, { recursive: true });
    mkdirSync(join(dir, "local", "hisho"), { recursive: true });
    writeFileSync(join(dir, "local", "hisho", "config.json"), JSON.stringify({ workspace: ws }));
    writeFileSync(join(parts, "index.ts"), `import { FakeSourceImpl } from ${JSON.stringify(join(import.meta.dir, "fake-source.ts").replace(/\\/g, "/"))};
export default { name: "fake", socketHosts: ["fake-socket.example"], create: (key: string, _cfg: unknown, deps: never) => new FakeSourceImpl(deps, key) };`);
    writeFileSync(join(dir, "settings.json"), JSON.stringify({ userName: "山田", nameRe: "山田", sources: { f: { label: "偽物", adapter: "fake" } } }));
    writeFileSync(join(dir, "ws-hold"), JSON.stringify({ since: 1, hosts: ["x.example"], detail: "試験のすり抜け" }));
    const r = Bun.spawnSync([process.execPath, join(import.meta.dir, "../../lib/archive/daemon/collector.ts"), "--once"], {
      env: { ...process.env, CHAT_ARCHIVE_HOME: dir, LOCALAPPDATA: join(dir, "local"), XDG_DATA_HOME: join(dir, "local") }, stdout: "pipe", stderr: "pipe", cwd: dir, timeout: 60_000, windowsHide: true,
    });
    expect(existsSync(join(dir, ".core")) || existsSync(join(ws, "receivers", ".core")), "収集役は .core を張らない（張るのはサーバーの見回りだけ）").toBe(false);
    expect(r.exitCode, new TextDecoder().decode(r.stderr)).toBe(0);
    const log = readFileSync(join(dir, "collector.log"), "utf8");
    expect(log).toContain("止める WebSocket の宛先");
    expect(log).toContain("部品：同梱 2・ワークスペース 1");
    expect(log).toContain("fake-socket.example");
    const events = readFileSync(join(dir, "events.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
    const leaks = events.filter((e) => e.kind === "ws_leak");
    expect(leaks).toHaveLength(1);
    expect(leaks[0]).toMatchObject({ key: "all", state: "open" });
    expect(leaks[0].msg).toContain("ユーザーが判断してから解く");
    expect(events.filter((e) => e.kind === "no_success")).toEqual([]);
    expect(events.filter((e) => e.kind === "token")).toEqual([]);
  }, 90_000);
});
