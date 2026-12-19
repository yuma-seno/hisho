import "./preload.ts";
// 置き場所と約束の形（核・取り込み口・ブラウザの共有部品・OS の約束）の試験。守るのは「部品が核を呼ぶ入口は 1 つ」「核はブラウザを知らない」「古い版の DB は開かない」
import { describe, expect, spyOn, test } from "bun:test";
import { Database } from "bun:sqlite";
import { existsSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import { appHome } from "../../lib/os/app-home.ts";
import * as api from "../../lib/archive/adapters/api.ts";
import { checkBrowserAdapter, socketHostsOf, wsHoldPort } from "../../lib/archive/shared/browser/contract.ts";
import { clearHold, markHeld } from "../../lib/archive/shared/browser/ws-hold.ts";
import { Db, LEGACY_MSG } from "../../lib/archive/lib/db.ts";
import { COLLECTOR_MARK, COLLECTOR_SCRIPT, CORE_LINK, DB_PATH, SUPERVISOR_MARK, SUPERVISOR_SCRIPT, dataDirOf } from "../../lib/archive/lib/paths.ts";
import { childScript } from "../../lib/archive/lib/core-link.ts";
import { isOurs } from "../../lib/archive/lib/lock.ts";
import { os } from "../../lib/archive/lib/os/index.ts";
import { buildSources } from "../../lib/archive/lib/sources.ts";
import type { ReadError, Source } from "../../lib/archive/lib/source.ts";

const ROOT = join(import.meta.dir, "../../lib/archive");
const tsFiles = (dir: string): string[] => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? tsFiles(p) : p.endsWith(".ts") ? [p] : [];
});
const importsOf = (file: string) => [...readFileSync(file, "utf8").matchAll(/(?:^|\n)\s*(?:import|export)\s[^;]*?from\s+"([^"]+)"/g)].map((m) => m[1]!);

describe("取り込み口の入口（adapters/api.ts）", () => {
  test("出している値の名前を固定する（足す・消すときは、ワークスペースの部品の置き換えと合わせる）", () => {
    expect(Object.keys(api).sort()).toEqual([
      "COLLECTOR_LOCK", "DATA_DIR", "DB_PATH", "Db", "EdgeHeld", "POKE_DIR", "RECONCILE_PATH", "REASON", "MAX_BYTES", "RELEASE_HOWTO", "ReadError", "SETTINGS_PATH",
      "acquire", "appendEvent", "authReason", "chromium", "execEach", "heldNow", "holder", "httpReason", "isOurs", "isWorkHours", "isWorkday", "leakDetail", "loadAdapters", "loadSettings",
      "makeEdge", "maskPath", "newPage", "noAlerts", "openBrowser", "readCapped", "readStatus", "realClock", "release", "resolveEdgeExe", "socketHostsOf", "writeAllowed", "writeJson",
    ].sort());
  });
  test("プラグインの中の取り込み口は、核を api.ts からだけ呼ぶ（同じ部品の中の相対 import は可）", () => {
    for (const f of tsFiles(join(ROOT, "adapters")).filter((p) => !/registry\.ts$|api\.ts$/.test(p))) {
      for (const spec of importsOf(f)) if (spec.startsWith("..")) expect(spec, f).toBe("../api.ts");
    }
  });
  test("核（lib/）はブラウザ・playwright・共有部品を知らない", () => {
    for (const f of tsFiles(join(ROOT, "lib"))) for (const spec of importsOf(f)) {
      expect(spec, f).not.toMatch(/playwright|shared\//);
    }
  });
  test("Windows の呼び出し（powershell・taskkill・schtasks）は lib/os/ だけ（shared/ の Edge 部品も os.killTree を呼ぶ）", () => {
    for (const dir of ["lib", "bin", "daemon", "adapters", "shared"]) for (const f of tsFiles(join(ROOT, dir)).filter((p) => !p.includes(join("lib", "os")))) {
      expect(readFileSync(f, "utf8"), f).not.toMatch(/\[\s*"(powershell|taskkill|schtasks)"/);
    }
  });
});

describe("核の入口の置き場所", () => {
  test("利用者が打つものは bin/、常駐の管理は daemon/", () => {
    expect(readdirSync(join(ROOT, "bin")).filter((n) => n.endsWith(".ts")).sort()).toEqual(["health.ts", "image.ts", "login.ts", "notify.ts", "read.ts", "search.ts"]);
    expect(readdirSync(join(ROOT, "daemon")).sort()).toEqual(["collector.ts", "supervise.ts", "ws-leak.ts"]);
  });
});

describe("ブラウザを使う取り込み口の約束（shared/browser/contract.ts）", () => {
  test("socketHosts を集める（重複は 1 つ）。空・「*」だけの宛先を持つ部品は断る", () => {
    expect(socketHostsOf([{ socketHosts: ["a.example", "*.b.example"] }, { socketHosts: ["a.example"] }, {}])).toEqual(["a.example", "*.b.example"]);
    expect(() => checkBrowserAdapter({ name: "x", create: () => ({}) as never, socketHosts: ["*"] } as never)).toThrow("全部に当たる");
    expect(() => checkBrowserAdapter({ name: "x", create: () => ({}) as never } as never)).not.toThrow();
  });
  test("ws-hold の印を、収集役の知らせ（HoldPort）にする：印がなければ null、あれば文を返す", () => {
    clearHold();
    const hp = wsHoldPort(() => "開いている文");
    expect(hp.kind).toBe("ws_leak");
    expect(hp.opened()).toBe("開いている文");
    expect(hp.check()).toBeNull();
    markHeld({ hosts: ["x.example"], detail: "x.example に作られた" }, undefined, 1000);
    expect(hp.check()).toContain("x.example に作られた");
    expect(hp.check()).toContain("ユーザーが判断してから解く");
    clearHold();
  });
});

describe("古い版（v0）の DB", () => {
  const legacy = () => {
    const path = join(mkdtempSync(join(tmpdir(), "chat-archive-legacy-")), "a.db");
    const raw = new Database(path, { create: true });
    raw.exec("CREATE TABLE messages(id TEXT); PRAGMA user_version=0;");
    raw.close();
    return path;
  };
  test("書く側・読む側のどちらでも、移さずに断る（DB は壊さない）", () => {
    const p = legacy();
    expect(() => new Db(p)).toThrow(LEGACY_MSG);
    expect(() => new Db(p, { readonly: true })).toThrow(LEGACY_MSG);
    const raw = new Database(p);
    expect((raw.query("SELECT name FROM sqlite_master WHERE name='meta'").get())).toBeNull(); // 共通の表を足していない
    raw.close();
  });
  test("新しい DB は断らず、開き直せる", () => {
    const p = join(mkdtempSync(join(tmpdir(), "chat-archive-fresh-")), "a.db");
    new Db(p).close();
    new Db(p).close();
    new Db(p, { readonly: true }).close();
  });
});

describe("取り込み口を作る（buildSources）の失敗", () => {
  test("設定にない部品名・読み込めなかった部品は、全体を投げず、理由つきの設定の誤りの読む先になる", async () => {
    const settings = { userName: "山田", nameRe: "山田", sources: { t: { label: "t", adapter: "chat" } } };
    const deps = (() => ({})) as never;
    const detail = async (s: Source[]) => ((await s[0]!.readRound(new AbortController().signal).then(() => null, (e) => e)) as ReadError).detail;
    expect(await detail(buildSources(settings, [], deps, [{ dir: "x/chat", error: "核の版が合わない" }]))).toMatch(/核の版が合わない/);
    expect(await detail(buildSources(settings, [], deps))).toMatch(/adapter「chat」は登録されていない/);
  });
});

describe("OS の約束（lib/os/）", () => {
  test("Windows の実装が入っていて、約束の口がそろっている", () => {
    for (const k of ["dataRoot", "edgeCandidates", "commandLine", "killTree", "linkDir", "unlinkDir"] as const) expect(typeof os[k], k).toBe("function");
  });
});

describe("常駐の入口（親・収集役）", () => {
  test("置き場所・錠の印が食い違わない", () => {
    expect(existsSync(join(ROOT, COLLECTOR_SCRIPT))).toBe(true); // 親が子として起こす収集役
    expect(existsSync(join(ROOT, SUPERVISOR_SCRIPT))).toBe(true); // サーバーが起こす親
    expect(childScript(COLLECTOR_SCRIPT, { link: ROOT, root: "x" })).toBe(join(ROOT, COLLECTOR_SCRIPT)); // 子は .core 越し
    // 錠の持ち主の確かめは、コマンドラインに印が含まれるか。置き場所・家の .core 越しのどちらにも当たる
    for (const c of [join(ROOT, COLLECTOR_SCRIPT), join(CORE_LINK, "collector.ts"), join(CORE_LINK, COLLECTOR_SCRIPT)]) expect(c).toContain(COLLECTOR_MARK);
    for (const c of [join(ROOT, "daemon/supervise.ts"), join(CORE_LINK, SUPERVISOR_SCRIPT)]) expect(c).toContain(SUPERVISOR_MARK);
  });
  test("保存庫の家：環境変数 CHAT_ARCHIVE_HOME があればそれ、なければ OS の置き場所の下の hisho/chat-archive", () => {
    expect(dataDirOf({ CHAT_ARCHIVE_HOME: "X" })).toBe("X");
    expect(dataDirOf({})).toBe(join(os.dataRoot(), "hisho", "chat-archive"));
    expect(os.dataRoot(), "posix は appHome（engine/lib/os/app-home.ts）と同じ解き方（posix.ts に写して持ち合わせた）。Windows は LOCALAPPDATA").toBe(
      dirname(appHome("hisho")),
    );
  });
  test("錠の持ち主の確かめ（isOurs）：コマンドラインの印で決める。確かめられなければ null", () => {
    const spy = spyOn(os, "commandLine");
    try {
      spy.mockReturnValue("bun C:/h/.core/collector.ts");
      expect(isOurs(process.pid, "collector.ts")).toBe(true);
      expect(isOurs(process.pid, ["x.ts", "collector.ts"])).toBe(true);
      expect(isOurs(process.pid, "supervise.ts")).toBe(false);
      spy.mockReturnValue(null);
      expect(isOurs(process.pid, "collector.ts")).toBeNull();
      expect(isOurs(0, "collector.ts")).toBe(false);
    } finally {
      spy.mockRestore();
    }
  });
  test("os.killTree：指したプロセスを落とす", async () => {
    const p = Bun.spawn([process.execPath, "-e", "setInterval(() => {}, 1000)"], { stdout: "ignore", stderr: "ignore" });
    os.killTree(p.pid);
    const done = await Promise.race([p.exited.then(() => true), Bun.sleep(8_000).then(() => false)]);
    if (!done) p.kill();
    expect(done).toBe(true);
  });
});

describe("入口を起動する（引数の読み・終了コード）", () => {
  // 起動が重いので（取り込み口の読み込み）、全部を並べて走らせる
  const run = async (args: string[], home: string = mkdtempSync(join(tmpdir(), "chat-archive-entry-"))) => {
    const p = Bun.spawn([process.execPath, ...args], { cwd: ROOT, env: { ...process.env, CHAT_ARCHIVE_HOME: home }, stdout: "pipe", stderr: "pipe" });
    const [out, err] = await Promise.all([new Response(p.stdout).text(), new Response(p.stderr).text(), p.exited]);
    return { code: p.exitCode, out: out + err };
  };
  const notifyHome = () => {
    const home = mkdtempSync(join(tmpdir(), "chat-archive-entry-"));
    writeFileSync(join(home, "settings.json"), JSON.stringify({ userName: "山田", nameRe: "山田", sources: { gh: { label: "GitHub", adapter: "github" } } }));
    new Db(join(home, basename(DB_PATH))).close();
    return home;
  };
  test("hisho archive：知らない名前は断る（2）。search：消した前の名前は黙って全件にせず断る。notify：時間切れは空の知らせと次の位置を出す（控えは書かない）", async () => {
    const home = notifyHome();
    const [bad, fwd, tenant, notify] = await Promise.all([
      run(["../../main.ts", "archive", "nosuch"]), // hisho archive の入口（ワークスペースは要らない）
      run(["bin/search.ts", "--chat", "x", "語"]),
      run(["bin/search.ts", "語", "--tenant", "x"]),
      run(["bin/notify.ts", "--minutes", "0"], home),
    ]);
    expect([bad.code, bad.out]).toEqual([2, expect.stringContaining("知らない名前（nosuch）")]);
    expect([fwd.code, fwd.out]).toEqual([2, expect.stringContaining("--chat は使えない（--place に替わった）")]);
    expect([tenant.code, tenant.out]).toEqual([2, expect.stringContaining("--tenant は使えない（--source に替わった）")]);
    expect(notify.code).toBe(0);
    const o = JSON.parse(notify.out.trim().split("\n").filter((l) => l.startsWith("{")).at(-1)!);
    expect([o.text, o.next.rowid, typeof o.next.marker]).toEqual(["", 0, "string"]);
    expect(existsSync(join(home, "notify-state.json"))).toBe(false);
  }, 30_000);
  test("常駐の錠：収集役は、印を含む持ち主がいる錠では始まらず、supervise stop は親と収集役を止める", async () => {
    const dir = mkdtempSync(join(tmpdir(), "chat-archive-fake-"));
    const fake = (name: string) => {
      const f = join(dir, name);
      writeFileSync(f, "setInterval(() => {}, 1000)");
      return Bun.spawn([process.execPath, f], { stdout: "ignore", stderr: "ignore" }); // コマンドラインに <name> を含む
    };
    const homeWith = (locks: Record<string, number>) => {
      const h = mkdtempSync(join(tmpdir(), "chat-archive-entry-"));
      for (const [n, pid] of Object.entries(locks)) writeFileSync(join(h, n), String(pid));
      return h;
    };
    const alive = (p: { pid: number }) => { try { process.kill(p.pid, 0); return true; } catch { return false; } };
    const col = fake("collector.ts"), sup = fake("supervise.ts"), held = fake("collector.ts");
    try {
      const [stop, second] = await Promise.all([
        run(["../../main.ts", "archive", "supervise", "stop"], homeWith({ "collector.pid": col.pid, "supervise.pid": sup.pid })),
        Promise.race([run(["daemon/collector.ts"], homeWith({ "collector.pid": held.pid })), Bun.sleep(25_000).then(() => ({ code: -1, out: "始まってしまった" }))]),
      ]);
      expect([stop.code, stop.out]).toEqual([0, expect.stringContaining("親と子")]);
      expect([alive(col), alive(sup)]).toEqual([false, false]);
      expect([second.code, second.out]).toEqual([0, expect.stringContaining("収集役はもう動いている")]);
    } finally {
      for (const p of [col, sup, held]) p.kill();
    }
  }, 60_000);
});

describe("読み取りだけの道具", () => {
  test("読む先に渡す道具に、ブラウザ（edge）を入れない（開く道がない）", async () => {
    const { readerDeps } = await import("../../lib/archive/lib/sources.ts");
    const d = readerDeps({} as never, { userName: "山田", nameRe: "山田", sources: {} })("k");
    expect("edge" in d).toBe(false);
  });
});
