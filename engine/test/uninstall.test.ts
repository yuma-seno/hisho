// hisho uninstall：エンジン側（lib/boot/uninstall.ts：止める → 登録を外す）と、node 側（install/uninstall.cjs：版の写しを消す・一覧を出す）。
// OS の登録（タスク・自動起動）・プロセスの停止・bun の実行は差し替える。fs は一時フォルダの本物（junction も本物）。本物の APPDATA・LOCALAPPDATA には触れない
import "./preload.ts";
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { appHome } from "../lib/os/app-home.ts";
import { leftoverList, uninstallEngine, type UninstallDeps } from "../lib/boot/uninstall.ts";
import { runUninstallStep } from "../lib/boot/uninstall-run.ts";
import * as stage from "../../install/stage.cjs";
import * as unRaw from "../../install/uninstall.cjs";
// @ts-ignore（型宣言を置いていない node 用のファイル）
import * as links from "./uninstall-links.cjs";

// 入口（~/.local/bin の hisho・hisho.cmd）の置き場の既定は、一時フォルダ（本物の入口を消さない）。入口の試験は、自分の binDir を渡す
const SAFE_BIN = join(process.env.HISHO_TEST_SANDBOX!, "bin");
const un = {
  ...unRaw,
  runUninstall: (root: string, home: string, deps: any = {}) => unRaw.runUninstall(root, home, { binDir: SAFE_BIN, ...deps }),
  deleteCopies: (home: string, deps: any = {}) => unRaw.deleteCopies(home, { binDir: SAFE_BIN, ...deps }),
};

let base = "";
let n = 0;
beforeAll(() => void (base = mkdtempSync(join(tmpdir(), "uninstall-test-"))));
afterAll(() => rmSync(base, { recursive: true, force: true }));
const fresh = (name: string) => {
  const d = join(base, `${name}-${++n}`);
  mkdirSync(d, { recursive: true });
  return d;
};

describe("uninstallEngine：止める → 登録を外す の順（差し替えた道具で呼び順を見る）", () => {
  const setup = (o: { ws?: string | null; wsReady?: boolean; platform?: string; archive?: boolean; fail?: string[]; autostartThrows?: boolean } = {}) => {
    const calls: string[] = [];
    const logs: string[] = [];
    const d: UninstallDeps = {
      ws: o.ws === undefined ? "C:\\ws" : o.ws,
      wsReady: o.wsReady ?? true,
      platform: o.platform ?? "win32",
      exec: (cmd) => {
        const k = cmd.join(" ");
        calls.push(k);
        return { code: o.fail?.some((f) => k.includes(f)) ? 1 : 0, text: "出力" };
      },
      selfCmd: (...r) => ["hisho", ...r],
      archiveHomeExists: () => o.archive ?? true,
      autostartOff: (ws) => {
        calls.push(`autostartOff ${ws}`);
        if (o.autostartThrows) throw new Error("外せない");
        return "hisho-x";
      },
      log: (s) => logs.push(s),
    };
    return { d, calls, logs };
  };

  test("順番：サーバー停止 → 保存庫の親・収集役の停止 → 自動起動を外す（空の \\hisho\\ フォルダの片づけは最後）", () => {
    const { d, calls } = setup();
    const steps = uninstallEngine(d);
    expect(calls).toEqual(["hisho stop --workspace C:\\ws", "hisho archive supervise stop", "autostartOff C:\\ws"]);
    expect(steps.every((s) => s.ok)).toBe(true);
  });
  test("ワークスペースが分からなければ、サーバー停止・自動起動の解除は飛ばす（理由を出す）", () => {
    const { d, calls, logs } = setup({ ws: null });
    uninstallEngine(d);
    expect(calls).toEqual(["hisho archive supervise stop"]);
    expect(logs.join("\n")).toContain("飛ばした");
  });
  test("覚えているワークスペースが init された形でなくても、自動起動の登録は外す。サーバー停止だけ飛ばす（hisho stop は形が崩れた場所では動かない）。失敗にはしない", () => {
    const { d, calls, logs } = setup({ wsReady: false });
    const steps = uninstallEngine(d);
    expect(calls).toEqual(["hisho archive supervise stop", "autostartOff C:\\ws"]);
    expect(steps.every((s) => s.ok)).toBe(true);
    expect(logs.join("\n")).toContain("init された形ではない");
  });
  test("Windows 以外は、保存庫の手順を飛ばす（保存庫は Windows のみ）", () => {
    const { d, calls } = setup({ platform: "linux" });
    uninstallEngine(d);
    expect(calls).toEqual(["hisho stop --workspace C:\\ws", "autostartOff C:\\ws"]);
  });
  test("保存庫の家が無ければ、親を止めに行かない", () => {
    const { d, calls } = setup({ archive: false });
    uninstallEngine(d);
    expect(calls).not.toContain("hisho archive supervise stop");
  });
  test("1 つ失敗しても、あとの手順は続け、失敗したものに ok:false を付ける", () => {
    const { d, calls } = setup({ fail: ["stop --workspace"] });
    const steps = uninstallEngine(d);
    expect(calls).toHaveLength(3);
    expect(steps.map((s) => s.ok)).toEqual([false, true, true]); // サーバー停止だけが失敗
  });
  test("自動起動を外せない（投げる）ときも続け、ok:false", () => {
    const a = setup({ autostartThrows: true });
    expect(uninstallEngine(a.d).map((s) => s.ok)).toEqual([true, true, false]);
  });
});

describe("runUninstallStep：覚えている場所・--workspace の渡し方（エンジンの手順は差し替え。本物の登録・サーバーには触れない）", () => {
  const drive = (argv: string[], o: { remembered?: string | null; ready?: (p: string) => boolean } = {}) => {
    const home = fresh("lad");
    const env: any = { LOCALAPPDATA: home, XDG_DATA_HOME: home, HISHO_WORKSPACE: undefined };
    if (o.remembered) {
      mkdirSync(appHome("hisho", env), { recursive: true });
      writeFileSync(join(appHome("hisho", env), "config.json"), JSON.stringify({ workspace: o.remembered }));
    }
    let seen: UninstallDeps | null = null;
    const code = runUninstallStep(argv, { env, isWorkspace: o.ready ?? (() => false), engine: (d) => ((seen = d), [{ name: "x", ok: true, note: "" }]) });
    return { code, seen: seen as UninstallDeps | null };
  };
  test("覚えている場所が init された形なら、ws・wsReady を渡す（サーバーを止め、登録を外す）", () => {
    const r = drive(["uninstall"], { remembered: "C:\\w1", ready: () => true });
    expect(r.seen!.ws).toBe(resolve("C:\\w1"));
    expect(r.seen!.wsReady).toBe(true);
  });
  test("覚えている場所の形が崩れていても、ws は渡す（自動起動の登録を外すため）。wsReady だけ偽（旧：ws ごと null にして、登録を外さず成功にしていた）", () => {
    const r = drive(["uninstall"], { remembered: "C:\\w2", ready: () => false });
    expect(r.seen!.ws).toBe(resolve("C:\\w2"));
    expect(r.seen!.wsReady).toBe(false);
  });
  test("--workspace は覚えている場所より優先する", () => {
    const r = drive(["--workspace", "C:\\w3"], { remembered: "C:\\w2", ready: (p) => p === resolve("C:\\w3") });
    expect(r.seen!.ws).toBe(resolve("C:\\w3"));
    expect(r.seen!.wsReady).toBe(true);
  });
  test("覚えていなくて --workspace も無ければ、ws は null", () => {
    const r = drive(["uninstall"]);
    expect(r.seen!.ws).toBeNull();
    expect(r.seen!.wsReady).toBe(false);
  });
  test("1 つでも失敗すれば 1。全部通れば 0", () => {
    const home = fresh("lad");
    const env: any = { LOCALAPPDATA: home, XDG_DATA_HOME: home, HISHO_WORKSPACE: undefined };
    expect(runUninstallStep([], { env, engine: () => [{ name: "x", ok: false, note: "" }] })).toBe(1);
    expect(runUninstallStep([], { env, engine: () => [{ name: "x", ok: true, note: "" }] })).toBe(0);
  });
});

describe("leftoverList：消さずに残すものを、実際のパスで一覧にする", () => {
  test("あるものだけを、パス付きで出す（ワークスペース・data・設定・時計・保存庫の家と DB）", () => {
    const home = fresh("lad");
    const env = { LOCALAPPDATA: home, XDG_DATA_HOME: home, CLOCK_HOME: undefined, CHAT_ARCHIVE_HOME: undefined };
    const ws = fresh("ws");
    mkdirSync(join(ws, "data"));
    const h = appHome("hisho", env);
    mkdirSync(join(h, "clock"), { recursive: true });
    mkdirSync(join(h, "chat-archive"), { recursive: true });
    writeFileSync(join(h, "chat-archive", "archive.db"), "x");
    writeFileSync(join(h, "config.json"), "{}");
    const l = leftoverList(ws, env);
    expect(l.map((x) => x.path)).toEqual([ws, join(ws, "data"), join(h, "config.json"), join(h, "clock"), join(h, "chat-archive"), join(h, "chat-archive", "archive.db")]);
    expect(l.every((x) => x.label.length > 0)).toBe(true);
  });
  test("無いものは出さない（ワークスペースが無ければ、その 2 つも）", () => {
    const home = fresh("lad");
    expect(leftoverList(null, { LOCALAPPDATA: home, XDG_DATA_HOME: home })).toEqual([]);
  });
});

// 偽の家：current（本物の junction）→ versions\<版>。消えてはいけないもの（config.json・時計・保存庫）も置く
function makeHome(o: { versions?: string[]; current?: string | null } = {}) {
  const root = fresh("pkgroot");
  const home = fresh("home");
  const vs = o.versions ?? ["1.0.0", "1.1.0"];
  for (const v of vs) {
    const vdir = join(home, "versions", v);
    mkdirSync(join(vdir, "bin"), { recursive: true });
    mkdirSync(join(vdir, "engine"), { recursive: true });
    writeFileSync(join(vdir, "bin", stage.bunName()), "x");
    writeFileSync(join(vdir, "engine", "main.ts"), "x");
    writeFileSync(join(vdir, ".complete"), JSON.stringify({ version: v, hash: "h", at: 1 }));
  }
  const cur = o.current === undefined ? vs[vs.length - 1] : o.current;
  if (cur) stage.flipCurrent(home, cur);
  writeFileSync(join(home, "bad-versions.json"), "[]");
  writeFileSync(join(home, "source.json"), "{}");
  writeFileSync(join(home, "update.lock"), "4242");
  writeFileSync(join(home, "config.json"), '{"workspace":"x"}');
  mkdirSync(join(home, "clock"));
  writeFileSync(join(home, "clock", "reminders.json"), "[]");
  mkdirSync(join(home, "chat-archive"));
  writeFileSync(join(home, "chat-archive", "archive.db"), "DB");
  return { root, home };
}
const KEEP = ["config.json", join("clock", "reminders.json"), join("chat-archive", "archive.db")];

describe("runUninstall（node 側）：エンジンの終了 → 版の写しの削除 → 一覧", () => {
  const setup = (h: ReturnType<typeof makeHome>, o: { engineCode?: number; alive?: (pid: number) => boolean } = {}) => {
    const events: string[] = [];
    const out: string[] = [];
    const errs: string[] = [];
    const run = (_bun: string, args: string[]) => {
      const kind = args.includes("--list") ? "list" : "engine";
      // エンジンが動いている間は、写しはまだ在る（動いている bun.exe の下は消せない。消すのはエンジンが終わってから）
      events.push(`${kind}:versions=${existsSync(join(h.home, "versions", "1.1.0"))}`);
      if (kind === "list") return { status: 0, stdout: JSON.stringify([{ label: "ワークスペース", path: "C:\\ws" }, { label: "保存庫の DB", path: "C:\\d\\archive.db" }]) };
      return { status: o.engineCode ?? 0 };
    };
    const code = () => un.runUninstall(h.root, h.home, { run, log: (s: string) => out.push(s), err: (s: string) => errs.push(s), bun: "BUN", alive: o.alive ?? (() => false) });
    return { events, out, errs, code };
  };

  test("エンジン（止める・登録を外す）が先、そのあとに版の写しを消す。current・控えも消える", () => {
    const h = makeHome();
    const s = setup(h);
    expect(s.code()).toBe(0);
    expect(s.events).toEqual(["list:versions=true", "engine:versions=true"]);
    expect(existsSync(join(h.home, "versions"))).toBe(false);
    expect(() => lstatSync(join(h.home, "current"))).toThrow();
    expect(existsSync(join(h.home, "bad-versions.json"))).toBe(false);
    expect(existsSync(join(h.home, "source.json"))).toBe(false);
    expect(existsSync(join(h.home, "update.lock"))).toBe(false);
  });
  test("データは消さない：config.json・時計の記録・保存庫の家と DB は中身ごと残る", () => {
    const h = makeHome();
    setup(h).code();
    for (const f of KEEP) expect(existsSync(join(h.home, f))).toBe(true);
    expect(readFileSync(join(h.home, "chat-archive", "archive.db"), "utf8")).toBe("DB");
  });
  test("エンジンの手順が失敗したら、何も消さず 1（直して、もう一度動かせる）", () => {
    const h = makeHome();
    const s = setup(h, { engineCode: 1 });
    expect(s.code()).toBe(1);
    expect(existsSync(join(h.home, "versions", "1.1.0", ".complete"))).toBe(true);
    expect(existsSync(join(h.home, "current"))).toBe(true);
    expect(s.errs.join("\n")).toContain("消していない");
  });
  test("最後に、残したものの一覧（実際のパス）と「消したいときは手で消してください」「データは手で消してください。入れ直すときは入れ役の 1 行」を出す", () => {
    const h = makeHome();
    const s = setup(h);
    s.code();
    const text = s.out.join("\n");
    expect(text).toContain("C:\\ws");
    expect(text).toContain("C:\\d\\archive.db");
    expect(text).toContain("消したいときは手で消してください");
    expect(text).toContain("入れ直すときは");
    expect(text).not.toContain("npm");
    expect(text.indexOf("版の写し")).toBeLessThan(text.indexOf("残したもの"));
  });
  test("一覧が取れなかったときも、データを消していないことと案内を出す", () => {
    const h = makeHome();
    const run = (_b: string, args: string[]) => (args.includes("--list") ? { status: 1, stdout: "" } : { status: 0 });
    const out: string[] = [];
    expect(un.runUninstall(h.root, h.home, { run, log: (s: string) => out.push(s), err: () => {}, alive: () => false })).toBe(0);
    expect(out.join("\n")).toContain("消していません");
    expect(out.join("\n")).toContain("入れ直すときは");
  });
  test("使用中の版（.inuse の pid が生きている）は消さず、名前を出して 1。ほかの版は消し、データは残る", () => {
    const h = makeHome();
    mkdirSync(join(h.home, "versions", "1.0.0", ".inuse"));
    writeFileSync(join(h.home, "versions", "1.0.0", ".inuse", "4242"), "");
    const s = setup(h, { alive: (pid) => pid === 4242 });
    expect(s.code()).toBe(1);
    expect(existsSync(join(h.home, "versions", "1.0.0"))).toBe(true);
    expect(existsSync(join(h.home, "versions", "1.1.0"))).toBe(false);
    expect(s.errs.join("\n")).toContain(join("versions", "1.0.0"));
    for (const f of KEEP) expect(existsSync(join(h.home, f))).toBe(true);
  });
  test("死んだ pid の .inuse は、使用中として数えない", () => {
    const h = makeHome();
    mkdirSync(join(h.home, "versions", "1.0.0", ".inuse"));
    writeFileSync(join(h.home, "versions", "1.0.0", ".inuse", "4242"), "");
    expect(setup(h, { alive: () => false }).code()).toBe(0);
    expect(existsSync(join(h.home, "versions"))).toBe(false);
  });
  test("current も版の写しも無い家（入れただけで一度も動かしていない）でも通る。データは残る", () => {
    const h = makeHome({ versions: [], current: null });
    expect(setup(h).code()).toBe(0);
    for (const f of KEEP) expect(existsSync(join(h.home, f))).toBe(true);
  });
  test("エンジンは、動かしている自分の bun で動かす。main.ts は、current が使えればその版の、使えなければ入れ役の版のフォルダ（root）の（写しは作らない）", () => {
    const h = makeHome();
    const seen: string[][] = [];
    const curMain = join(realpathSync(join(h.home, "current")), "engine", "main.ts").toLowerCase(); // 消す前に控える
    un.runUninstall(h.root, h.home, { bun: "BUN", run: (bun: string, args: string[]) => (seen.push([bun, args[0]]), { status: 0, stdout: "[]" }), log: () => {}, err: () => {}, alive: () => false });
    expect(seen[0][0]).toBe("BUN");
    expect(seen[0][1].toLowerCase()).toBe(curMain);
    const h2 = makeHome({ versions: [], current: null });
    const seen2: string[][] = [];
    un.runUninstall(h2.root, h2.home, { bun: "BUN", run: (bun: string, args: string[]) => (seen2.push([bun, args[0]]), { status: 0, stdout: "[]" }), log: () => {}, err: () => {}, alive: () => false });
    expect(seen2[0]).toEqual(["BUN", join(h2.root, "engine", "main.ts")]);
    expect(existsSync(join(h2.home, "versions"))).toBe(false);
  });
});

describe("入口（~/.local/bin の hisho.cmd・hisho）：hisho.cjs を動かすものだけ消す", () => {
  const entries = (bin: string) => {
    mkdirSync(bin, { recursive: true });
    writeFileSync(join(bin, "hisho.cmd"), '@"%LOCALAPPDATA%\\hisho\\current\\bin\\bun.exe" "%LOCALAPPDATA%\\hisho\\current\\install\\hisho.cjs" %*\r\n');
    writeFileSync(join(bin, "hisho"), '#!/bin/sh\nexec "$d/current/bin/bun" "$d/current/install/hisho.cjs" "$@"\n');
    writeFileSync(join(bin, "claude.exe"), "claude"); // ~/.local/bin は Claude Code なども使う
  };
  test("消す。ほかのファイル（claude.exe）と ~/.local/bin 自体は残す", () => {
    const home = fresh("home");
    const bin = fresh("bin");
    entries(bin);
    const r = un.deleteCopies(home, { alive: () => false, binDir: bin });
    expect(r.failed).toEqual([]);
    expect(existsSync(join(bin, "hisho.cmd"))).toBe(false);
    expect(existsSync(join(bin, "hisho"))).toBe(false);
    expect(readFileSync(join(bin, "claude.exe"), "utf8")).toBe("claude");
  });
  test("同じ名前でも、hisho.cjs を動かすものでなければ（別の人が置いたもの）消さない", () => {
    const home = fresh("home");
    const bin = fresh("bin");
    entries(bin);
    writeFileSync(join(bin, "hisho"), "#!/bin/sh\necho 別のもの\n");
    un.deleteCopies(home, { alive: () => false, binDir: bin });
    expect(existsSync(join(bin, "hisho"))).toBe(true);
    expect(existsSync(join(bin, "hisho.cmd"))).toBe(false);
  });
  test("入口が無くても通る（入れ役が書けなかった・もう消した）", () => {
    expect(un.deleteCopies(fresh("home"), { alive: () => false, binDir: join(fresh("bin"), "none") })).toEqual({ removed: [], failed: [] });
  });
});

describe("deleteCopies：リンクは外すだけで、先の中身に触れない", () => {
  test("current（junction・symlink）を消しても、先のフォルダの中身は残る", () => {
    const home = fresh("home");
    const target = fresh("target");
    writeFileSync(join(target, "keep.txt"), "k");
    symlinkSync(target, join(home, "current"), process.platform === "win32" ? "junction" : "dir");
    const r = un.deleteCopies(home, { alive: () => false });
    expect(r.failed).toEqual([]);
    expect(() => lstatSync(join(home, "current"))).toThrow();
    expect(readFileSync(join(target, "keep.txt"), "utf8")).toBe("k");
  });
  test("current の途中の残り（current.tmp-*・current.old-*）も消す。ほかのものは消さない", () => {
    const home = fresh("home");
    mkdirSync(join(home, "current.tmp-1-a"));
    mkdirSync(join(home, "current.old-1-a"));
    mkdirSync(join(home, "clock"));
    un.deleteCopies(home, { alive: () => false });
    expect(existsSync(join(home, "current.tmp-1-a"))).toBe(false);
    expect(existsSync(join(home, "current.old-1-a"))).toBe(false);
    expect(existsSync(join(home, "clock"))).toBe(true);
  });
});

describe("deleteCopies：リンクの先（外のカナリア）を消さない（試験の bun でも、別の bun の子プロセスでも）", () => {
  const ALL = ["versionLinkFailedNone", "versionLinkRemoved", "versionLinkTargetIntact", "nestedLinkTargetIntact", "realVersionRemoved", "versionsDirRemoved", "versionsLinkFailedNone", "versionsLinkRemoved", "versionsLinkTargetIntact", "currentLinkRemoved", "currentLinkTargetIntact"];
  test("bun：versions\<版>・版の中の node_modules・versions 自体・current が junction でも、リンクだけ外れ、先は残る。実の版は消える", () => {
    const r = links.run(un, fresh("links"));
    for (const k of ALL) expect(r[k], k).toBe(true);
  });
  test("別の bun のプロセス：同じ（本番の入口と同じく、bun が動かす）", () => {
    const r = spawnSync(process.execPath, [join(import.meta.dir, "uninstall-links.cjs"), fresh("links-node")], { encoding: "utf8" });
    expect(r.status, r.stderr + r.stdout).toBe(0);
    const out = JSON.parse(r.stdout.trim().split(/\r?\n/).pop()!);
    for (const k of ALL) expect(out[k], k).toBe(true);
  });
  test("versions が空のフォルダなら、そのフォルダも消す（旧：版が 1 つも無いと vdir が残った）", () => {
    const home = fresh("home");
    mkdirSync(join(home, "versions"));
    const r = un.deleteCopies(home, { alive: () => false });
    expect(existsSync(join(home, "versions"))).toBe(false);
    expect(r.removed).toContain(join(home, "versions"));
  });
  test("何も無い家では「消した」に何も数えない（removed が空）", () => {
    expect(un.deleteCopies(fresh("home"), { alive: () => false })).toEqual({ removed: [], failed: [] });
  });
  test("使用中の版が 1 つでもあれば、versions 自体は残す", () => {
    const home = fresh("home");
    mkdirSync(join(home, "versions", "1.0.0", ".inuse"), { recursive: true });
    writeFileSync(join(home, "versions", "1.0.0", ".inuse", "4242"), "");
    const r = un.deleteCopies(home, { alive: (p: number) => p === 4242 });
    expect(r.failed).toHaveLength(1);
    expect(existsSync(join(home, "versions", "1.0.0"))).toBe(true);
  });
});

describe("runUninstall：引数の渡し方と、何も無いときの表示", () => {
  test("--workspace などの後ろの引数を、エンジンの --list と本体の両方にそのまま渡す", () => {
    const h = makeHome();
    const seen: string[][] = [];
    un.runUninstall(h.root, h.home, { args: ["--workspace", "C:\ws"], run: (_b: string, args: string[]) => (seen.push(args.slice(1)), { status: 0, stdout: "[]" }), log: () => {}, err: () => {}, alive: () => false });
    expect(seen).toEqual([["uninstall", "--list", "--workspace", "C:\ws"], ["uninstall", "--workspace", "C:\ws"]]);
  });
  test("入口（hisho.cjs）は、uninstall の後ろの引数（--workspace など）を runUninstall に渡す（落とすと、指定した場所が効かない）", () => {
    expect(readFileSync(join(import.meta.dir, "..", "..", "install", "hisho.cjs"), "utf8")).toContain("runUninstall(root, home, { args: argv.slice(1) })");
  });
  test("消す写しが何も無かったときは「消した」と出さず、「無かった」と出す。あったときは「消した」", () => {
    const empty = { root: fresh("pkgroot"), home: fresh("home") }; // 版の写しも控えも無い（入れただけ）
    const out: string[] = [];
    expect(un.runUninstall(empty.root, empty.home, { run: () => ({ status: 0, stdout: "[]" }), log: (s: string) => out.push(s), err: () => {}, bun: "BUN", alive: () => false })).toBe(0);
    expect(out.join("\n")).toContain("消す版の写しは無かった");
    expect(out.join("\n")).not.toContain("を消した");
    const full = makeHome();
    const out2: string[] = [];
    un.runUninstall(full.root, full.home, { run: () => ({ status: 0, stdout: "[]" }), log: (s: string) => out2.push(s), err: () => {}, alive: () => false });
    expect(out2.join("\n")).toContain("を消した");
  });
});
