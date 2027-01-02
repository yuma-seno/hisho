// install/setup.ts（版のフォルダを作る入れ役。1 行の入れ役と hisho update が同じものを動かす）。
// tar・bun・ネットワークは差し替えた deps で動かし（本物の bun install は呼ばない）、家・一時フォルダ・current のリンクは本物の fs の一時フォルダ。時計は使わない
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import * as nodeFs from "node:fs";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import * as setup from "../../install/setup.ts";
import * as stage from "../../install/stage.cjs";
import * as un from "../../install/uninstall.cjs";

const REPO = resolve(import.meta.dir, "..", "..");
const base = mkdtempSync(join(tmpdir(), "setup-test-"));
afterAll(() => rmSync(base, { recursive: true, force: true }));
let n = 0;
const fresh = (name: string) => {
  const d = join(base, `${name}-${++n}`);
  mkdirSync(d, { recursive: true });
  return d;
};

const lockFile = (home: string) => join(home, "update.lock");
const LOCK_TEXT = readFileSync(join(REPO, "bun.lock"), "utf8");
const WIN = process.platform === "win32";
const TARGET = WIN ? "windows-x64" : process.platform === "darwin" ? "darwin-x64" : "linux-x64"; // 試験の機械（arch は x64 で固定して渡す）
const LOCK = setup.parseBunLock(LOCK_TEXT, TARGET);
const EXE = WIN ? "bun.exe" : "bun";
const GIVEN = join(base, "given-bun");
writeFileSync(GIVEN, "bun");

// ---------------- 部品 ----------------

describe("parseArgs：約束（引数は --tarball・--bun・--only-newer・--home。知らない引数は無視する）", () => {
  test("読む。順番は問わない。知らない引数・値つきの知らない引数は無視する（後で足した引数を古い setup.ts が断らない）", () => {
    expect(setup.parseArgs(["--tarball", "t.tgz", "--bun", "b", "--only-newer", "--home", "H"])).toEqual({ tarball: "t.tgz", bun: "b", onlyNewer: true, home: "H" });
    expect(setup.parseArgs(["--bun", "b", "--future", "x", "--tarball", "t.tgz", "--another"])).toEqual({ tarball: "t.tgz", bun: "b", onlyNewer: false });
  });
  test("--tarball と --bun は必須", () => {
    expect(() => setup.parseArgs(["--bun", "b"])).toThrow(/--tarball/);
    expect(() => setup.parseArgs(["--tarball", "t"])).toThrow(/--bun/);
  });
  test("入口として動かすと、知らない引数を断らない（必須の引数が無いことだけを言う）。終了コード 1", () => {
    const r = spawnSync(process.execPath, [join(REPO, "install", "setup.ts"), "--future-flag", "x"], { encoding: "utf8" });
    expect(r.status).toBe(1);
    expect(r.stderr).toContain("--tarball");
    expect(r.stderr).not.toContain("future");
  });
});

describe("parseBunLock：実物の bun.lock から、対象ごとの bun の版と sha512 を読む", () => {
  test("対象ごとの行を読む。-musl・-baseline の行と取り違えない。\"bun\": [ の行（全部の名前を並べている）は拾わない", () => {
    for (const t of ["windows-x64", "windows-aarch64", "darwin-x64", "darwin-aarch64", "linux-x64", "linux-aarch64", "linux-x64-musl", "linux-aarch64-musl"]) {
      const r = setup.parseBunLock(LOCK_TEXT, t);
      expect(r.version).toMatch(/^\d+\.\d+\.\d+$/);
      expect(r.integrity).toMatch(/^sha512-/);
    }
    const a = setup.parseBunLock(LOCK_TEXT, "linux-x64");
    const b = setup.parseBunLock(LOCK_TEXT, "linux-x64-musl");
    expect(a.integrity).not.toBe(b.integrity);
    const line = LOCK_TEXT.split("\n").find((l) => l.trimStart().startsWith('"@oven/bun-linux-x64": ['))!;
    expect(line).toContain(a.integrity);
  });
  test("無い対象は投げる", () => {
    expect(() => setup.parseBunLock(LOCK_TEXT, "linux-riscv64")).toThrow(/bun.lock/);
    expect(() => setup.parseBunLock("", "windows-x64")).toThrow();
  });
});

describe("detectTarget：機械の種類", () => {
  const run = (map: Record<string, string>) => (cmd: string) => ({ status: 0, stdout: map[cmd] ?? "", stderr: cmd === "ldd" ? map.lddErr ?? "" : "" });
  const base_ = { fs: { readdirSync: () => [] } as any };
  test("Windows：PROCESSOR_ARCHITEW6432（32 ビットのプロセスの下の本当の機械）を先に見る", () => {
    const t = (env: any) => setup.detectTarget({ ...base_, platform: "win32", arch: "x64", env, run: run({}) } as any);
    expect(t({ PROCESSOR_ARCHITECTURE: "AMD64" })).toBe("windows-x64");
    expect(t({ PROCESSOR_ARCHITECTURE: "ARM64" })).toBe("windows-aarch64");
    expect(t({ PROCESSOR_ARCHITECTURE: "x86", PROCESSOR_ARCHITEW6432: "AMD64" })).toBe("windows-x64");
    expect(() => t({ PROCESSOR_ARCHITECTURE: "x86" })).toThrow(/対応していない/);
  });
  test("Mac：Rosetta の下の x64（sysctl.proc_translated が 1）は、本当の機械の arm64（aarch64）", () => {
    const t = (arch: string, translated: string) => setup.detectTarget({ ...base_, platform: "darwin", arch, env: {}, run: run({ sysctl: translated }) } as any);
    expect(t("x64", "1\n")).toBe("darwin-aarch64");
    expect(t("x64", "0\n")).toBe("darwin-x64");
    expect(t("x64", "")).toBe("darwin-x64");
    expect(t("arm64", "0")).toBe("darwin-aarch64");
  });
  test("Linux：ldd が musl と言えば -musl。ldd が使えなくても /lib/ld-musl-* があれば -musl。どちらも無ければ glibc", () => {
    const t = (r: Record<string, string>, lib: string[] = [], arch = "x64") => setup.detectTarget({ fs: { readdirSync: () => lib } as any, platform: "linux", arch, env: {}, run: run(r) } as any);
    expect(t({ lddErr: "musl libc (x86_64)\nVersion 1.2.5" })).toBe("linux-x64-musl");
    expect(t({ ldd: "ldd (GNU libc) 2.36" })).toBe("linux-x64");
    expect(t({}, ["ld-musl-x86_64.so.1"])).toBe("linux-x64-musl");
    expect(t({}, ["libc.so.6"], "arm64")).toBe("linux-aarch64");
    const throwing = setup.detectTarget({ fs: { readdirSync: () => ["ld-musl-aarch64.so.1"] } as any, platform: "linux", arch: "arm64", env: {}, run: () => { throw new Error("ldd 無し"); } } as any);
    expect(throwing).toBe("linux-aarch64-musl");
  });
  test("対応していない OS・CPU は投げる", () => {
    expect(() => setup.detectTarget({ ...base_, platform: "freebsd", arch: "x64", env: {}, run: run({}) } as any)).toThrow(/対応していない/);
    expect(() => setup.detectTarget({ ...base_, platform: "linux", arch: "ia32", env: {}, run: run({}) } as any)).toThrow(/対応していない/);
  });
});

describe("scanTree：展開した中のリンクは止める", () => {
  test("ふつうの木は通る。リンク（junction・symlink）があれば投げる", () => {
    const d = fresh("scan");
    mkdirSync(join(d, "a"));
    writeFileSync(join(d, "a", "f"), "x");
    expect(() => setup.scanTree(d)).not.toThrow();
    const outside = fresh("outside");
    symlinkSync(outside, join(d, "a", "link"), WIN ? "junction" : "dir");
    expect(() => setup.scanTree(d)).toThrow(/リンク/);
  });
});

describe("entryFiles：入口", () => {
  test("Windows：hisho.cmd（CRLF・ASCII）と、git-bash 用の hisho。どちらも current の bun で install/hisho.cjs を動かす。入っていないときの案内は install.ps1 の 1 行", () => {
    const e = setup.entryFiles("win32", "yuma-seno/hisho");
    expect(e.map((x) => x.name)).toEqual(["hisho.cmd", "hisho"]);
    const cmd = e[0].body;
    expect(cmd).toContain("%LOCALAPPDATA%\\hisho\\current\\bin\\bun.exe");
    expect(cmd).toContain("hisho.cjs");
    expect(cmd).toContain("%*");
    expect(cmd.endsWith("\r\n")).toBe(true);
    expect(cmd).toContain("install.ps1");
    expect(e[1].body).toContain('exec "$d/current/bin/bun.exe"');
    for (const x of e) expect(x.body).toMatch(/^[\x00-\x7f]*$/);
  });
  // 本物の cmd.exe で再現する：動いている入口（hisho.cmd）が、hisho update で長い中身に置き換えられても、後ろを実行せず、終了コードが残る。
  // 入口の中の bun.exe は本物の bun（ハードリンク）。hisho.cjs の代わりのスクリプトが、入口を自分で書き換えて終了コード 4 で終わる
  test.skipIf(!WIN)("Windows の hisho.cmd：動いている最中に長い中身へ置き換わっても、後ろを実行しない。終了コードは保たれる（本物の cmd.exe）", () => {
    const la = fresh("cmdhome");
    const cur = join(la, "hisho", "current");
    mkdirSync(join(cur, "bin"), { recursive: true });
    mkdirSync(join(cur, "install"), { recursive: true });
    try {
      nodeFs.linkSync(process.execPath, join(cur, "bin", "bun.exe"));
    } catch {
      nodeFs.copyFileSync(process.execPath, join(cur, "bin", "bun.exe"));
    }
    const entry = join(fresh("cmdbin"), "hisho.cmd");
    writeFileSync(entry, setup.entryFiles("win32", "yuma-seno/hisho")[0].body);
    // hisho.cjs の代わり：入口を、1 行目と同じ長さの空の行 ＋ 目印の行 に置き換えて、終了コード 4 で終わる（cmd が 1 行目の終わりの位置から読み進めると、目印に当たる）
    writeFileSync(
      join(cur, "install", "hisho.cjs"),
      [
        `const fs = require("node:fs");`,
        `const old = fs.readFileSync(process.env.TEST_ENTRY, "utf8");`,
        `fs.writeFileSync(process.env.TEST_ENTRY, "@rem" + " ".repeat(old.length - 6) + "\\r\\n@echo REPLACED-ENTRY-RAN\\r\\n@exit /b 0\\r\\n");`,
        `process.exit(4);`,
      ].join("\n"),
    );
    const r = spawnSync("cmd.exe", ["/d", "/c", entry], { encoding: "utf8", env: { ...process.env, LOCALAPPDATA: la, TEST_ENTRY: entry } });
    expect(readFileSync(entry, "utf8")).toContain("REPLACED-ENTRY-RAN"); // 書き換えは実際に起きた（試験が空振りでない）
    expect(r.stdout).not.toContain("REPLACED-ENTRY-RAN");
    expect(r.status).toBe(4);
  });
  test("Mac・Linux：hisho（sh）1 つ。XDG_DATA_HOME か ~/.local/share の hisho。案内は install.sh の 1 行", () => {
    const e = setup.entryFiles("linux", "yuma-seno/hisho");
    expect(e.map((x) => x.name)).toEqual(["hisho"]);
    expect(e[0].exec).toBe(true);
    expect(e[0].body).toContain("${XDG_DATA_HOME:-$HOME/.local/share}/hisho");
    expect(e[0].body).toContain('exec "$d/current/bin/bun" "$d/current/install/hisho.cjs" "$@"');
    expect(e[0].body).toContain("install.sh");
  });
});

// ---------------- 通し（runSetup） ----------------

type Fx = { version: string; extra?: string; drop?: string[]; lock?: string; noRepo?: boolean };
// hisho.tar.gz の中身（hisho/ の下）の代わりの木
function fixture(o: Fx) {
  const d = fresh("fx");
  mkdirSync(join(d, "engine"), { recursive: true });
  mkdirSync(join(d, "install"), { recursive: true });
  writeFileSync(join(d, "package.json"), JSON.stringify({ name: "hisho", version: o.version, ...(o.noRepo ? {} : { repository: { type: "git", url: "git+https://github.com/yuma-seno/hisho.git" } }), dependencies: { zod: "4.0.0", "@scope/pkg": "1.0.0" } }));
  writeFileSync(join(d, "bun.lock"), o.lock ?? LOCK_TEXT);
  writeFileSync(join(d, "engine", "main.ts"), `main ${o.extra ?? ""}`);
  writeFileSync(join(d, "install", "hisho.cjs"), "");
  writeFileSync(join(d, "install", "setup.ts"), "");
  for (const f of o.drop ?? []) rmSync(join(d, f));
  return d;
}

type Call = { cmd: string; args: string[]; cwd?: string; env?: any };
function sandbox() {
  const home = join(fresh("sb"), "hisho");
  const homedir = fresh("userhome");
  const tarballs = new Map<string, string>();
  const calls: Call[] = [];
  const out: string[] = [];
  const warn: string[] = [];
  const downloads: string[] = [];
  let bunInstall: { fail?: boolean; skip?: string[] } = {};
  let givenVersion = LOCK.version;
  let dl: (url: string) => Promise<Buffer> = async () => Buffer.from("never");
  let alive = (_p: number) => false;
  let pid = 1000;
  // PATH の ffmpeg：usable（libx264 と aac がある）・poor（libx264 が無い）・none（PATH に無い）
  let pathFfmpeg: "usable" | "poor" | "none" = "usable";
  let env: Record<string, string> = {};
  let ffmpegBuilds: Record<string, unknown> | undefined;
  const run = (cmd: string, args: string[], o: any = {}) => {
    calls.push({ cmd, args, cwd: o.cwd, env: o.env });
    const ok = { status: 0, stdout: "", stderr: "" };
    if (cmd === "ffmpeg") {
      if (pathFfmpeg === "none") return { status: null, stdout: "", stderr: "", error: new Error("ENOENT") };
      return { ...ok, stdout: ` A....D aac\n${pathFfmpeg === "usable" ? " V....D libx264\n" : ""}` };
    }
    if (args[0] === "-xzf") {
      const [tarball, dest] = [args[1], args[args.indexOf("-C") + 1]];
      mkdirSync(dest, { recursive: true });
      if (basename(tarball) === "bun.tgz") {
        mkdirSync(join(dest, "bin"), { recursive: true });
        writeFileSync(join(dest, "bin", EXE), "downloaded bun");
      } else cpSync(tarballs.get(tarball) ?? "/no/such", dest, { recursive: true });
      return ok;
    }
    if (args[0] === "--version") return { ...ok, stdout: (cmd === GIVEN ? givenVersion : LOCK.version) + "\n" };
    if (args[0] === "install") {
      if (bunInstall.fail) return { status: 1, stdout: "", stderr: "network down" };
      const pkg = JSON.parse(readFileSync(join(o.cwd, "package.json"), "utf8"));
      for (const dep of Object.keys(pkg.dependencies)) {
        if (bunInstall.skip?.includes(dep)) continue;
        mkdirSync(join(o.cwd, "node_modules", ...dep.split("/")), { recursive: true });
        writeFileSync(join(o.cwd, "node_modules", ...dep.split("/"), "package.json"), "{}");
      }
      return ok;
    }
    return ok; // sysctl・ldd
  };
  let fsOverride: typeof nodeFs | undefined;
  const deps = () => ({
    ...(fsOverride ? { fs: fsOverride } : {}),
    platform: process.platform,
    arch: "x64",
    env: { ...process.env, PROCESSOR_ARCHITECTURE: "AMD64", PROCESSOR_ARCHITEW6432: "", HISHO_FFMPEG: "", ...env } as any,
    ...(ffmpegBuilds ? { ffmpegBuilds: ffmpegBuilds as any } : {}),
    homedir,
    run,
    download: async (url: string) => (downloads.push(url), dl(url)),
    out: (s: string) => out.push(s),
    warn: (s: string) => warn.push(s),
    pid,
    alive,
    sleep: () => {},
    procs: () => [], // 動いているプロセスの一覧。本物の PowerShell を動かさない
  });
  const tarOf = (fx: string) => {
    const t = join(fresh("tgz"), "hisho.tar.gz");
    writeFileSync(t, "tgz");
    tarballs.set(t, fx);
    return t;
  };
  return {
    home,
    homedir,
    calls,
    out,
    warn,
    downloads,
    set: (o: { pathFfmpeg?: typeof pathFfmpeg; env?: typeof env; ffmpegBuilds?: typeof ffmpegBuilds; bunInstall?: typeof bunInstall; givenVersion?: string; download?: typeof dl; alive?: typeof alive; pid?: number; fs?: typeof nodeFs }) => {
      if (o.fs) fsOverride = o.fs;
      if (o.pathFfmpeg) pathFfmpeg = o.pathFfmpeg;
      if (o.env) env = o.env;
      if (o.ffmpegBuilds) ffmpegBuilds = o.ffmpegBuilds;
      if (o.bunInstall) bunInstall = o.bunInstall;
      if (o.givenVersion) givenVersion = o.givenVersion;
      if (o.download) dl = o.download;
      if (o.alive) alive = o.alive;
      if (o.pid) pid = o.pid;
    },
    install: (fx: Fx, o: { onlyNewer?: boolean; bun?: string } = {}) => setup.runSetup({ tarball: tarOf(fixture(fx)), bun: o.bun ?? GIVEN, onlyNewer: !!o.onlyNewer, home }, deps()),
    installTar: (tarball: string, o: { onlyNewer?: boolean } = {}) => setup.runSetup({ tarball, bun: GIVEN, onlyNewer: !!o.onlyNewer, home }, deps()),
    tarOf: (fx: Fx) => tarOf(fixture(fx)),
    installs: () => calls.filter((c) => c.args[0] === "install"),
    cur: () => (existsSync(join(home, "current")) ? basename(realpathSync(join(home, "current"))) : null),
    versions: () => (existsSync(join(home, "versions")) ? readdirSync(join(home, "versions")).sort() : []),
  };
}

describe("runSetup：入れる", () => {
  test("展開 → bun を置く → bun install → .complete → versions\\<版> → current。依存・bun・入口がそろい、鍵と一時フォルダは残らない", async () => {
    const s = sandbox();
    const r = await s.install({ version: "0.5.0" });
    expect(r).toEqual({ status: "installed", version: "0.5.0", name: "0.5.0" });
    const v = join(s.home, "versions", "0.5.0");
    expect(JSON.parse(readFileSync(join(v, ".complete"), "utf8")).version).toBe("0.5.0");
    expect(existsSync(join(v, "bin", EXE))).toBe(true);
    expect(existsSync(join(v, "node_modules", "zod", "package.json"))).toBe(true);
    expect(existsSync(join(v, "node_modules", "@scope", "pkg", "package.json"))).toBe(true);
    expect(existsSync(join(v, "engine", "main.ts"))).toBe(true);
    expect(s.cur()).toBe("0.5.0");
    expect(s.versions()).toEqual(["0.5.0"]); // .tmp-* は残らない
    expect(existsSync(lockFile(s.home))).toBe(false);
    expect(s.downloads).toEqual([]); // --bun が bun.lock の版と同じなら、落とさない
    for (const e of setup.entryFiles(process.platform, "yuma-seno/hisho")) expect(readFileSync(join(s.homedir, ".local", "bin", e.name), "utf8")).toBe(e.body);
    expect(s.out.join("\n")).toContain("hisho 0.5.0 を入れた");
    expect(s.out.join("\n")).toContain("hisho init");
  });
  test("package.json の repository を読めないときは、入口を書かず、書けなかったと 1 行知らせる（入れること自体は成り立つ）", async () => {
    const s = sandbox();
    const r = await s.install({ version: "0.5.0", noRepo: true });
    expect(r.status).toBe("installed");
    expect(s.cur()).toBe("0.5.0");
    expect(existsSync(join(s.homedir, ".local", "bin"))).toBe(false);
    expect(s.warn).toEqual(["入口を書けなかった：package.json の repository を読めない"]);
  });
  test("bun install は、凍結した lock・本番の依存だけ・optional なし（Claude Code 本体の包みが入らない）・スクリプトなし・写しで、展開先（一時フォルダ）の中で動かす", async () => {
    const s = sandbox();
    await s.install({ version: "0.5.0" });
    const i = s.installs();
    expect(i).toHaveLength(1);
    expect(i[0].args).toEqual(["install", "--production", "--frozen-lockfile", "--omit=optional", "--ignore-scripts", "--backend=copyfile"]);
    expect(i[0].cwd).toContain(join("versions", ".tmp-"));
    expect(i[0].env.BUN_INSTALL_CACHE_DIR).toContain(".tmp-");
    expect(i[0].cmd).toMatch(/\.tmp-[^\\/]+[\\/]bin[\\/]bun/);
  });
  test("設定（config.json）にワークスペースがあれば「動いているサーバーは手すきになると移る」と言い、init は勧めない", async () => {
    const s = sandbox();
    mkdirSync(s.home, { recursive: true });
    writeFileSync(join(s.home, "config.json"), JSON.stringify({ workspace: "C:\\ws" }));
    await s.install({ version: "0.5.0" });
    expect(s.out.join("\n")).toContain("全員が手すきになると");
    expect(s.out.join("\n")).not.toContain("hisho init");
  });
  test("npm の時代の控え（source.json）は、向け直す前に消す", async () => {
    const s = sandbox();
    mkdirSync(s.home, { recursive: true });
    writeFileSync(join(s.home, "source.json"), "{}");
    await s.install({ version: "0.5.0" });
    expect(existsSync(join(s.home, "source.json"))).toBe(false);
  });
  test("入口は、入れ役が書いた後の uninstall で消える（hisho.cjs を動かすものだけ）。~/.local/bin のほかのものは残る", async () => {
    const s = sandbox();
    await s.install({ version: "0.5.0" });
    const bin = join(s.homedir, ".local", "bin");
    writeFileSync(join(bin, "claude.exe"), "c");
    const r = un.deleteCopies(s.home, { alive: () => false, binDir: bin });
    expect(r.failed).toEqual([]);
    expect(readdirSync(bin)).toEqual(["claude.exe"]);
  });
});

describe("runSetup：bun", () => {
  test("--bun の版が bun.lock と違えば、registry から落とす（URL は対象と版から決まる）。sha512 が合えば、それを置く", async () => {
    const s = sandbox();
    const buf = Buffer.from("fake bun package");
    const lockText = LOCK_TEXT.replace(LOCK.integrity, setup.sha512Integrity(buf));
    s.set({ givenVersion: "0.0.1", download: async () => buf });
    const r = await s.install({ version: "0.5.0", lock: lockText });
    expect(r.status).toBe("installed");
    expect(s.downloads).toEqual([`https://registry.npmjs.org/@oven/bun-${TARGET}/-/bun-${TARGET}-${LOCK.version}.tgz`]);
    expect(readFileSync(join(s.home, "versions", "0.5.0", "bin", EXE), "utf8")).toBe("downloaded bun");
  });
  test("落とした bun の sha512 が bun.lock と違えば、入れない。current は動かさず、一時フォルダ・鍵も残らない", async () => {
    const s = sandbox();
    await s.install({ version: "0.4.0" });
    s.set({ givenVersion: "0.0.1", download: async () => Buffer.from("tampered") });
    await expect(s.install({ version: "0.5.0" })).rejects.toThrow(/sha512/);
    expect(s.cur()).toBe("0.4.0");
    expect(s.versions()).toEqual(["0.4.0"]);
    expect(existsSync(lockFile(s.home))).toBe(false);
  });
  test("落とせなければ（つながらない）、HTTPS_PROXY を案内して投げる", async () => {
    const s = sandbox();
    s.set({ givenVersion: "0.0.1", download: async () => { throw new Error("ECONNREFUSED"); } });
    await expect(s.install({ version: "0.5.0" })).rejects.toThrow(/HTTPS_PROXY/);
    expect(s.cur()).toBeNull();
  });
});

describe("runSetup：失敗しても current は動かさず、作りかけを残さない", () => {
  test("bun install が失敗", async () => {
    const s = sandbox();
    await s.install({ version: "0.4.0" });
    s.set({ bunInstall: { fail: true } });
    await expect(s.install({ version: "0.5.0" })).rejects.toThrow(/bun install/);
    expect(s.cur()).toBe("0.4.0");
    expect(s.versions()).toEqual(["0.4.0"]);
  });
  test("依存が欠けたまま（bun install は成功と言ったが入っていない）なら、.complete を書かず入れない。スコープ付きの名前も見る", async () => {
    const s = sandbox();
    s.set({ bunInstall: { skip: ["@scope/pkg"] } });
    await expect(s.install({ version: "0.5.0" })).rejects.toThrow(/@scope\/pkg/);
    expect(s.cur()).toBeNull();
    expect(s.versions()).toEqual([]);
  });
  test("tar.gz の中身が足りなければ（途中で切れた・別の包み）、入れない", async () => {
    for (const drop of ["bun.lock", "install/setup.ts", "engine/main.ts"]) {
      const s = sandbox();
      await expect(s.install({ version: "0.5.0", drop: [drop] })).rejects.toThrow(/足りない/);
      expect(s.versions()).toEqual([]);
      expect(s.calls.filter((c) => c.args[0] === "install")).toEqual([]);
    }
  });
  test("展開した中にリンクがあれば、入れない", async () => {
    const s = sandbox();
    const fx = fixture({ version: "0.5.0" });
    const outside = fresh("outside");
    const t = join(fresh("tgz"), "hisho.tar.gz");
    writeFileSync(t, "x");
    // 偽の tar：木を写してから、外を指すリンクを 1 つ足す
    await expect(
      setup.runSetup({ tarball: t, bun: GIVEN, onlyNewer: false, home: s.home }, {
        platform: process.platform,
        arch: "x64",
        env: { ...process.env, PROCESSOR_ARCHITECTURE: "AMD64", PROCESSOR_ARCHITEW6432: "" } as any,
        homedir: s.homedir,
        run: (_c: string, a: string[]) => {
          if (a[0] === "-xzf") {
            const dest = a[a.indexOf("-C") + 1];
            cpSync(fx, dest, { recursive: true });
            symlinkSync(outside, join(dest, "evil"), WIN ? "junction" : "dir");
          }
          return { status: 0, stdout: "", stderr: "" };
        },
        out: () => {},
        warn: () => {},
      } as any),
    ).rejects.toThrow(/リンク/);
    expect(s.versions()).toEqual([]);
  });
  test("ほかの更新が動いていれば（生きた pid の鍵）、何もせず止める", async () => {
    const s = sandbox();
    mkdirSync(s.home, { recursive: true });
    writeFileSync(lockFile(s.home), "4242");
    s.set({ alive: (p) => p === 4242 });
    await expect(s.install({ version: "0.5.0" })).rejects.toThrow(/ほかの更新が動いている/);
    expect(s.versions()).toEqual([]);
    expect(readFileSync(lockFile(s.home), "utf8")).toBe("4242"); // 他人の鍵は消さない
  });
});

describe("runSetup --only-newer：新しくなければ入れない・悪い版は入れない", () => {
  test("同じ版・古い版なら「最新」で終わる（展開した中の版で決める）。何も変えない", async () => {
    const s = sandbox();
    await s.install({ version: "0.5.0" });
    const before = s.installs().length;
    for (const v of ["0.5.0", "0.4.9"]) {
      const r = await s.install({ version: v }, { onlyNewer: true });
      expect(r.status).toBe("latest");
      expect(r.version).toBe("0.5.0");
    }
    expect(s.out.join("\n")).toContain("最新（0.5.0）");
    expect(s.installs().length).toBe(before);
    expect(s.cur()).toBe("0.5.0");
    expect(s.versions()).toEqual(["0.5.0"]);
  });
  test("新しければ入れて、current を向ける。版は数として比べる（0.10.0 は 0.9.0 より新しい）", async () => {
    const s = sandbox();
    await s.install({ version: "0.9.0" });
    const r = await s.install({ version: "0.10.0" }, { onlyNewer: true });
    expect(r.status).toBe("installed");
    expect(s.cur()).toBe("0.10.0");
  });
  test("悪い版（引き継ぎに失敗した版）は、新しくても入れない。入れ方を言う。控えはそのまま", async () => {
    const s = sandbox();
    await s.install({ version: "0.5.0" });
    stage.addBadVersion(s.home, "0.6.0");
    const r = await s.install({ version: "0.6.0" }, { onlyNewer: true });
    expect(r.status).toBe("bad");
    expect(s.out.join("\n")).toContain("hisho update --to 0.6.0");
    expect(s.cur()).toBe("0.5.0");
    expect(s.versions()).toEqual(["0.5.0"]);
    expect(stage.readBadVersions(s.home)).toEqual(["0.6.0"]);
    // 別の（悪くない）新しい版は入る
    expect((await s.install({ version: "0.7.0" }, { onlyNewer: true })).status).toBe("installed");
  });
  test("--only-newer なし（hisho update --to・--source・1 行の入れ役）は、古くても悪い版でも入れ、悪い版の控えから外す。ほかの控えは残す", async () => {
    const s = sandbox();
    await s.install({ version: "0.5.0" });
    stage.addBadVersion(s.home, "0.6.0");
    stage.addBadVersion(s.home, "0.9.9");
    await s.install({ version: "0.6.0" });
    expect(s.cur()).toBe("0.6.0");
    expect(stage.readBadVersions(s.home)).toEqual(["0.9.9"]);
    await s.install({ version: "0.4.0" });
    expect(s.cur()).toBe("0.4.0"); // 古い版へも戻せる
  });
  test("向け直し（current）に失敗したら、悪い版の控えは外さない（外すと、悪い版が次の自動の更新でまた入る）", async () => {
    const s = sandbox();
    await s.install({ version: "0.5.0" });
    stage.addBadVersion(s.home, "0.6.0");
    // current を作るリンクだけ失敗させる
    s.set({ fs: { ...nodeFs, symlinkSync: (...a: any[]) => { if (String(a[1]).includes("current")) throw Object.assign(new Error("denied"), { code: "EACCES" }); return (nodeFs.symlinkSync as any)(...a); } } as any });
    await expect(s.install({ version: "0.6.0" })).rejects.toThrow(/denied/);
    expect(s.cur()).toBe("0.5.0");
    expect(stage.readBadVersions(s.home)).toEqual(["0.6.0"]);
  });
  test("current が無い（初めて）ときは、--only-newer でも入れる", async () => {
    const s = sandbox();
    expect((await s.install({ version: "0.5.0" }, { onlyNewer: true })).status).toBe("installed");
  });
});

describe("runSetup：置き場所（版・ハッシュ）", () => {
  test("同じ tar.gz をもう一度入れても、bun install は動かさず、同じ版を使う（揃った同じ中身があれば作り直さない）", async () => {
    const s = sandbox();
    const t = s.tarOf({ version: "0.5.0" });
    await s.installTar(t);
    await s.installTar(t);
    expect(s.installs()).toHaveLength(1);
    expect(s.versions()).toEqual(["0.5.0"]);
    expect(s.cur()).toBe("0.5.0");
  });
  test("同じ版で中身が違い、<版> が揃っていれば、動かしているかもしれない写しを退けず、<版>-<hash 8 文字> に別に作る。current は新しい方", async () => {
    const s = sandbox();
    await s.install({ version: "0.5.0", extra: "a" });
    await s.install({ version: "0.5.0", extra: "b" });
    const vs = s.versions();
    expect(vs).toHaveLength(2);
    expect(vs).toContain("0.5.0");
    const hashed = vs.find((x) => x !== "0.5.0")!;
    expect(hashed).toMatch(/^0\.5\.0-[0-9a-f]{8}$/);
    expect(s.cur()).toBe(hashed);
    expect(readFileSync(join(s.home, "versions", "0.5.0", "engine", "main.ts"), "utf8")).toBe("main a"); // 元の写しは触らない
    expect(readFileSync(join(s.home, "versions", hashed, "engine", "main.ts"), "utf8")).toBe("main b");
  });
  test("<版> が揃っていない写し（作りかけの残り）で、使われていなければ、退けて作り直す。生きた使用中の印があれば、退けず別の名前に作る", async () => {
    const s = sandbox();
    mkdirSync(join(s.home, "versions", "0.5.0"), { recursive: true });
    writeFileSync(join(s.home, "versions", "0.5.0", "half"), "x");
    await s.install({ version: "0.5.0" });
    expect(s.cur()).toBe("0.5.0");
    expect(existsSync(join(s.home, "versions", "0.5.0", "half"))).toBe(false);
    expect(existsSync(join(s.home, "versions", "0.5.0", ".complete"))).toBe(true);

    const t = sandbox();
    mkdirSync(join(t.home, "versions", "0.5.0", ".inuse"), { recursive: true });
    writeFileSync(join(t.home, "versions", "0.5.0", ".inuse", String(process.pid)), String(Date.now())); // 生きた印（試験の自分の pid）
    t.set({ alive: () => true });
    await t.install({ version: "0.5.0" });
    expect(t.cur()).toMatch(/^0\.5\.0-[0-9a-f]{8}$/);
    expect(existsSync(join(t.home, "versions", "0.5.0", ".inuse"))).toBe(true);
  });
  test("入れたあと、古い版を片づける（current と 1 つ前だけ残る）。入れた版は消さない", async () => {
    const s = sandbox();
    for (const v of ["0.1.0", "0.2.0", "0.3.0", "0.4.0"]) await s.install({ version: v });
    expect(s.cur()).toBe("0.4.0");
    expect(s.versions()).toEqual(["0.3.0", "0.4.0"]);
  });
});

// ---------------- ffmpeg の取得（PATH に使えるものが無いとき） ----------------

describe("runSetup：ffmpeg", () => {
  const BINARY = Buffer.from("fake ffmpeg binary");
  const ARCHIVE = gzipSync(BINARY);
  const URL_ = "https://example.invalid/ffmpeg.gz";
  const builds = { [`${process.platform}-x64`]: { version: "test", url: URL_, sha256: createHash("sha256").update(ARCHIVE).digest("hex"), pack: "gz" } };
  const prepared = (o: { pathFfmpeg?: "usable" | "poor" | "none"; download?: (url: string) => Promise<Buffer>; env?: Record<string, string> } = {}) => {
    const s = sandbox();
    s.set({ pathFfmpeg: "none", download: async () => ARCHIVE, ffmpegBuilds: builds, ...o });
    return s;
  };
  const dir = (s: { home: string }) => join(s.home, "ffmpeg");
  const files = (s: { home: string }) => (existsSync(dir(s)) ? (readdirSync(dir(s), { recursive: true }) as string[]).filter((f) => lstatSync(join(dir(s), f)).isFile()) : []);
  const file = (s: { home: string }) => join(dir(s), "test", WIN ? "ffmpeg.exe" : "ffmpeg");

  for (const pathFfmpeg of ["none", "poor"] as const) {
    test(`PATH の ffmpeg が ${pathFfmpeg === "none" ? "無い" : "libx264 を持たない"}なら、指定の家の下に取得する。次に入れるときは取り直さない`, async () => {
      const s = prepared({ pathFfmpeg });
      await s.install({ version: "0.5.0" });
      expect(s.downloads).toEqual([URL_]);
      expect(readFileSync(file(s))).toEqual(BINARY);
      if (!WIN) expect(lstatSync(file(s)).mode & 0o111).not.toBe(0);
      await s.install({ version: "0.6.0" });
      expect(s.downloads).toEqual([URL_]);
    });
  }
  test("PATH の ffmpeg が使えるなら取得しない", async () => {
    const s = prepared({ pathFfmpeg: "usable" });
    await s.install({ version: "0.5.0" });
    expect(s.downloads).toEqual([]);
    expect(files(s)).toEqual([]);
  });
  test("HISHO_FFMPEG の指定があれば取得しない", async () => {
    const s = prepared({ env: { HISHO_FFMPEG: "/my/ffmpeg" } });
    await s.install({ version: "0.5.0" });
    expect(s.downloads).toEqual([]);
  });
  const failures: [string, () => Promise<Buffer>][] = [
    ["取得に失敗しても", async () => { throw new Error("つながらない"); }],
    ["sha256 が違っても", async () => gzipSync(Buffer.from("すり替え"))],
  ];
  for (const [name, download] of failures) {
    test(`${name}、警告を出して入れ終え、ファイルは残さない`, async () => {
      const s = prepared({ download });
      expect((await s.install({ version: "0.5.0" })).status).toBe("installed");
      expect(s.cur()).toBe("0.5.0");
      expect(s.warn.join("\n")).toContain("ffmpeg");
      expect(files(s)).toEqual([]);
    });
  }
  test("uninstall は、取得した ffmpeg と読み上げの部品の置き場所も消す", async () => {
    const s = prepared();
    await s.install({ version: "0.5.0" });
    mkdirSync(join(s.home, "tts", "supertonic"), { recursive: true });
    expect(existsSync(file(s))).toBe(true);
    const r = un.deleteCopies(s.home, { binDir: join(s.homedir, ".local", "bin") });
    expect(r.failed).toEqual([]);
    expect(existsSync(dir(s))).toBe(false);
    expect(existsSync(join(s.home, "tts"))).toBe(false);
  });
});
