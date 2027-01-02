// 版のフォルダを作る入れ役（1 行の入れ役 install.ps1・install.sh と、hisho update が、同じこれを動かす）。
//
//   bun setup.ts --tarball <hisho.tar.gz> --bun <bun のパス> [--only-newer] [--home <家>]
//
// 約束（古い hisho update が新しい setup.ts を呼ぶ道と、--to で新しい hisho update が古い setup.ts を呼ぶ道の、両方で効く。試験で固めてある）：
//   - 引数は上の 4 つ。知らない引数は無視する（後で足した引数を、古い setup.ts が断らないように）。足すのはよい。消したり、意味を変えたりしない
//   - tar.gz の中は先頭 1 段（hisho/）の下で、この setup.ts は hisho/install/setup.ts にある
//   - Release の資産の名前（hisho.tar.gz・install.ps1・install.sh）も、この約束の内
// 古い bun でも動くよう、node の標準の API と OS の tar だけで書く（Bun.* の API を使わない。import.meta.main は除く）。
//
// 手順：鍵（update.lock）→ versions\.tmp-<乱数> に展開して見回す → 版を決める → bun を置く → bun install → .complete → 置き場所へ rename
//       → source.json を消す → current を向ける → 悪い版の控えから外す → 入口を書く → 古い版を片づける。どの段で失敗しても tmp を消し、current は触らない
import * as nodeFs from "node:fs";
import * as nodePath from "node:path";
import * as os from "node:os";
import * as crypto from "node:crypto";
import * as cp from "node:child_process";
import * as stage from "./stage.cjs";
import * as release from "./release.cjs";
import { fetchBuffer, fetchFfmpeg, FFMPEG_BUILDS, ffmpegPath, usableForMp4, type FfmpegBuild } from "./ffmpeg.ts";

type RunResult = { status: number | null; stdout: string; stderr: string; error?: Error };
export type Deps = {
  fs?: typeof nodeFs;
  platform?: string;
  arch?: string;
  env?: Record<string, string | undefined>;
  homedir?: string;
  run?: (cmd: string, args: string[], o?: { cwd?: string; env?: Record<string, string | undefined> }) => RunResult;
  download?: (url: string) => Promise<Buffer>; // 失敗は Error（HTTP の応答なら status を持つ）
  ffmpegBuilds?: Record<string, FfmpegBuild>; // 試験が ffmpeg の取得元を差し替える
  out?: (line: string) => void;
  warn?: (line: string) => void;
  pid?: number;
  alive?: (pid: number) => boolean;
  rand?: () => string;
  now?: () => number;
  sleep?: (ms: number) => void;
  procs?: () => stage.Proc[] | null; // 動いているプロセスの一覧（片づけが使用中の版を決めるのに使う。既定は本物の PowerShell を動かす。試験は差し替える）
};
export type Opts = { tarball: string; bun: string; onlyNewer: boolean; home?: string };
export type Result = { status: "installed" | "latest" | "bad"; version: string; name?: string };

export const REQUIRED = ["package.json", "bun.lock", "engine/main.ts", "install/hisho.cjs", "install/setup.ts"];
const PROXY_HINT = "プロキシの下では HTTPS_PROXY を設定して、もう一度";

function mk(d: Deps = {}) {
  const platform = d.platform || process.platform;
  const env = d.env || process.env;
  const fs = d.fs || nodeFs;
  const sleep = d.sleep || ((ms: number) => void Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms));
  const pid = d.pid ?? process.pid;
  const alive =
    d.alive ||
    ((p: number) => {
      try {
        process.kill(p, 0);
        return true;
      } catch (e: any) {
        return !!e && e.code === "EPERM";
      }
    });
  const rand = d.rand || (() => crypto.randomBytes(4).toString("hex"));
  const now = d.now || (() => Date.now());
  return {
    fs,
    platform,
    arch: d.arch || process.arch,
    env,
    homedir: d.homedir || os.homedir(),
    run:
      d.run ||
      ((cmd: string, args: string[], o: { cwd?: string; env?: Record<string, string | undefined> } = {}): RunResult => {
        const r = cp.spawnSync(cmd, args, { encoding: "utf8", windowsHide: true, cwd: o.cwd, env: (o.env || env) as NodeJS.ProcessEnv, timeout: 30 * 60 * 1000, maxBuffer: 64 * 1024 * 1024 });
        return { status: r.status, stdout: String(r.stdout || ""), stderr: String(r.stderr || ""), error: r.error };
      }),
    download: d.download || fetchBuffer,
    ffmpegBuilds: d.ffmpegBuilds || FFMPEG_BUILDS,
    out: d.out || ((s: string) => console.log(s)),
    warn: d.warn || ((s: string) => console.error(s)),
    pid,
    alive,
    rand,
    now,
    sleep,
    // stage.cjs の部品へ渡す差し替え
    sd: { fs, platform, pid, alive, rand, now, sleep, procs: d.procs } as stage.Deps,
  };
}
type C = ReturnType<typeof mk>;

// ---------------- 引数 ----------------

export function parseArgs(argv: string[]): Opts {
  const o: Opts = { tarball: "", bun: "", onlyNewer: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--tarball") o.tarball = argv[++i] ?? "";
    else if (a === "--bun") o.bun = argv[++i] ?? "";
    else if (a === "--home") o.home = argv[++i];
    else if (a === "--only-newer") o.onlyNewer = true;
    // 知らない引数は無視する（約束）
  }
  if (!o.tarball) throw new Error("--tarball <hisho.tar.gz> が要る");
  if (!o.bun) throw new Error("--bun <bun のパス> が要る");
  return o;
}

// ---------------- 機械の種類・bun.lock・bun の置き方 ----------------

// bun.lock の対象名（windows-x64・darwin-aarch64・linux-x64-musl など）
// 入れ役（install.sh・install.ps1）にも同じ処理がある。結果は installer.test で突き合わせている
export function detectTarget(c: Pick<C, "platform" | "arch" | "env" | "run" | "fs">): string {
  if (c.platform === "win32") {
    const a = (c.env.PROCESSOR_ARCHITEW6432 || c.env.PROCESSOR_ARCHITECTURE || (c.arch === "arm64" ? "ARM64" : "AMD64")).toUpperCase();
    if (a === "AMD64" || a === "X64") return "windows-x64";
    if (a === "ARM64") return "windows-aarch64";
    throw new Error(`この CPU（${a}）には対応していない`);
  }
  let arch = c.arch === "arm64" ? "aarch64" : c.arch === "x64" ? "x64" : "";
  if (!arch) throw new Error(`この CPU（${c.arch}）には対応していない`);
  if (c.platform === "darwin") {
    if (arch === "x64") {
      const r = c.run("sysctl", ["-n", "sysctl.proc_translated"]);
      if (r.stdout.trim() === "1") arch = "aarch64"; // Rosetta の下の x64 の bun。本当の機械は arm64
    }
    return `darwin-${arch}`;
  }
  if (c.platform === "linux") {
    let musl = false;
    try {
      const r = c.run("ldd", ["--version"]);
      musl = /musl/i.test(r.stdout + r.stderr);
    } catch {}
    if (!musl) {
      try {
        musl = c.fs.readdirSync("/lib").some((n) => n.startsWith("ld-musl-"));
      } catch {}
    }
    return `linux-${arch}${musl ? "-musl" : ""}`;
  }
  throw new Error(`この OS（${c.platform}）には対応していない`);
}

// 入れ役（install.sh・install.ps1）にも同じ処理がある。結果は installer.test で突き合わせている
// bun.lock の、行頭が "@oven/bun-<対象>": [ の 1 行から版と sha512。"bun": [ の行・別の対象（-musl・-baseline）の行は拾わない
export function parseBunLock(text: string, target: string): { version: string; integrity: string } {
  const name = `@oven/bun-${target}`;
  const head = `"${name}": ["${name}@`;
  for (const line of text.split(/\r?\n/)) {
    const t = line.trimStart();
    if (!t.startsWith(head)) continue; // 行頭が "@oven/bun-<対象>": ["@oven/bun-<対象>@ の行だけ（-musl・-baseline は、対象名の直後の " で区別される）
    const version = t.slice(head.length).split('"')[0];
    const m = /"(sha512-[A-Za-z0-9+/=]+)"\]/.exec(t);
    if (version && m) return { version, integrity: m[1] };
  }
  throw new Error(`bun.lock に ${name} が無い。この機械には対応していない`);
}

export const sha512Integrity = (buf: Buffer) => "sha512-" + crypto.createHash("sha512").update(buf).digest("base64");

function untar(c: C, tarball: string, dest: string, strip: boolean) {
  c.fs.mkdirSync(dest, { recursive: true });
  const r = c.run(stage.tarExe(c.platform, c.env), ["-xzf", tarball, "-C", dest, ...(strip ? ["--strip-components=1"] : [])]);
  if (r.error || r.status !== 0) throw new Error(`tar で展開できなかった（${tarball}）：${r.error ? r.error.message : r.stderr.trim() || `終了コード ${r.status}`}`);
}

// 展開した中身の見回し：リンク（symlink・junction）が 1 つでもあれば止める（リンクが無ければ、外を指すパスも無い）
export function scanTree(root: string, fs: typeof nodeFs = nodeFs) {
  const walk = (dir: string) => {
    for (const e of fs.readdirSync(dir)) {
      const p = nodePath.join(dir, e);
      const rel = nodePath.relative(root, p);
      const st = fs.lstatSync(p);
      if (st.isSymbolicLink()) throw new Error(`展開した中にリンクがある（${rel}）。入れない`);
      if (st.isDirectory()) walk(p);
    }
  };
  walk(root);
}

const bunFile = (c: Pick<C, "platform">) => (c.platform === "win32" ? "bun.exe" : "bun");
const versionOfBun = (c: C, bun: string) => {
  const r = c.run(bun, ["--version"]);
  return r.error || r.status !== 0 ? null : r.stdout.trim();
};

// tmp\bin\bun(.exe) を置く。--bun の版が bun.lock の版と同じなら写し、違えば registry から落として sha512 を確かめて置く
async function placeBun(c: C, tmp: string, given: string, target: string, lock: { version: string; integrity: string }) {
  const dst = nodePath.join(tmp, "bin", bunFile(c));
  c.fs.mkdirSync(nodePath.dirname(dst), { recursive: true });
  if (given && versionOfBun(c, given) === lock.version) {
    c.fs.copyFileSync(given, dst);
  } else {
    const url = `https://registry.npmjs.org/@oven/bun-${target}/-/bun-${target}-${lock.version}.tgz`;
    let buf: Buffer;
    try {
      buf = await c.download(url);
    } catch (e: any) {
      throw new Error(`bun を落とせなかった（${url}：${e.message}）。${PROXY_HINT}`);
    }
    const got = sha512Integrity(buf);
    if (got !== lock.integrity) throw new Error(`落とした bun の sha512 が bun.lock と違う（${got} ≠ ${lock.integrity}）。入れない`);
    const dl = nodePath.join(tmp, ".dl");
    c.fs.mkdirSync(dl, { recursive: true });
    c.fs.writeFileSync(nodePath.join(dl, "bun.tgz"), buf);
    untar(c, nodePath.join(dl, "bun.tgz"), nodePath.join(dl, "x"), true);
    const bin = nodePath.join(dl, "x", "bin");
    const f = ["bun.exe", "bun"].map((n) => nodePath.join(bin, n)).find((p) => c.fs.existsSync(p));
    if (!f) throw new Error("落とした bun に bin/bun が無い");
    c.fs.copyFileSync(f, dst);
    c.fs.rmSync(dl, { recursive: true, force: true });
  }
  if (c.platform !== "win32") c.fs.chmodSync(dst, 0o755);
  const v = versionOfBun(c, dst);
  if (v !== lock.version) throw new Error(`置いた bun の版（${v}）が bun.lock の版（${lock.version}）と違う`);
  return dst;
}

// ---------------- 入口 ----------------

// 入口（~/.local/bin）の中身。ASCII。版で変わらない。uninstall は、hisho.cjs を含むものだけを消す
export function entryFiles(platform: string, repo: string): { name: string; body: string; exec: boolean }[] {
  const installUrl = (ext: string) => `https://github.com/${repo}/releases/latest/download/install.${ext}`;
  const sh = (home: string, exe: string) =>
    [
      "#!/bin/sh",
      `d="${home}"`,
      `if [ ! -x "$d/current/bin/${exe}" ]; then`,
      `  echo "hisho: not installed (or broken). Run the one-line installer: curl -fsSL ${installUrl("sh")} | sh" >&2`,
      "  exit 1",
      "fi",
      `exec "$d/current/bin/${exe}" "$d/current/install/hisho.cjs" "$@"`,
      "",
    ].join("\n");
  if (platform === "win32") {
    const b = `%LOCALAPPDATA%\\hisho\\current\\bin\\bun.exe`;
    // 行の終わりの `& call exit /b %%errorlevel%%`：cmd は動かしながらファイルを読み進める。動いている最中に hisho update がこのファイルを長い中身に置き換えても、
    // この行の中で抜ければ、後ろ（新しい中身の途中）を実行しない。call を挟むのは、%errorlevel% を行の読み込みでなく実行の時点で展開させるため（終了コードを保つ）
    const cmd = `@if not exist "${b}" (echo hisho: not installed or broken. Run the one-line installer in PowerShell: irm ${installUrl("ps1")} ^| iex & exit /b 1) else "${b}" "%LOCALAPPDATA%\\hisho\\current\\install\\hisho.cjs" %* & call exit /b %%errorlevel%%\r\n`;
    return [
      { name: "hisho.cmd", body: cmd, exec: false },
      { name: "hisho", body: sh("$LOCALAPPDATA/hisho", "bun.exe"), exec: true },
    ];
  }
  return [{ name: "hisho", body: sh("${XDG_DATA_HOME:-$HOME/.local/share}/hisho", "bun"), exec: true }];
}

// 中身が違うときだけ書く（一時の名前に書いて rename）。書けなかったら false
function writeEntry(c: C, dir: string, e: { name: string; body: string; exec: boolean }): boolean {
  const f = nodePath.join(dir, e.name);
  try {
    if (c.fs.readFileSync(f, "utf8") === e.body) return true;
  } catch {}
  const tmp = `${f}.tmp-${c.pid}-${c.rand()}`;
  try {
    c.fs.mkdirSync(dir, { recursive: true });
    c.fs.writeFileSync(tmp, e.body);
    if (e.exec && c.platform !== "win32") c.fs.chmodSync(tmp, 0o755);
    stage.renameRetry(c.sd, tmp, f);
    return true;
  } catch (err: any) {
    stage.rmQuiet(c.fs, tmp);
    c.warn(`入口 ${f} を書けなかった：${err.message}`);
    return false;
  }
}

// ---------------- ffmpeg（video が使う） ----------------

// PATH に mp4 を書ける ffmpeg が無ければ、家の下に取得しておく。失敗しても入れるのは成功（video make がもう一度取りに行く）
async function placeFfmpeg(c: C, home: string) {
  try {
    if (c.env.HISHO_FFMPEG) return;
    const found = c.run("ffmpeg", ["-hide_banner", "-encoders"]);
    if (!found.error && found.status === 0 && usableForMp4(found.stdout)) return;
    const target = detectTarget(c).split("-")[1]; // bun が Rosetta の下でも、本当の CPU で選ぶ
    const build = c.ffmpegBuilds[`${c.platform}-${target === "aarch64" ? "arm64" : target}`];
    if (!build || c.fs.existsSync(ffmpegPath(home, build, c.platform))) return;
    c.out(`動画に使う ffmpeg を取得する（初回だけ）：${build.url}`);
    await fetchFfmpeg(home, build, c.platform, c.download);
  } catch (e: any) {
    c.warn(`ffmpeg を取得できなかった（${e.message}）。動画を作るときに、もう一度取りに行く。${PROXY_HINT}`);
  }
}

// ---------------- 本体 ----------------

export async function runSetup(o: Opts, d: Deps = {}): Promise<Result> {
  const c = mk(d);
  const { fs } = c;
  const home = o.home || stage.hishoHome(c.env, c.platform, c.homedir);
  const vdir = stage.versionsDir(home);
  fs.mkdirSync(vdir, { recursive: true });
  const unlock = stage.acquireLock(home, c.sd);
  const tmp = nodePath.join(vdir, `.tmp-${c.rand()}`);
  try {
    // 展開して見回す
    untar(c, o.tarball, tmp, true);
    scanTree(tmp, fs);
    const missing = REQUIRED.filter((f) => !fs.existsSync(nodePath.join(tmp, f)));
    if (missing.length) throw new Error(`tar.gz の中身が足りない（${missing.join("・")}）。途中で切れたか、この方法では入れられない版かもしれない`);
    const version = release.engineVersion(tmp);
    const bad = stage.readBadVersions(home, c.sd);

    // --only-newer：新しくなければ終わる。悪い版は入れない
    if (o.onlyNewer) {
      const cur = stage.currentVersion(home, c.sd);
      if (cur && release.compareVersion(version, cur) <= 0) {
        c.out(`最新（${cur}）`);
        return { status: "latest", version: cur };
      }
      if (cur && !release.isNewer(version, cur, bad)) {
        c.out(`${version} は引き継ぎに失敗した版なので入れない。入れるなら hisho update --to ${version}`);
        return { status: "bad", version };
      }
    }

    // 置き場所：揃った同じものがあれば、それを使う
    const hash = stage.contentHash(tmp, c.sd);
    const plain = nodePath.join(vdir, version);
    const hashed = nodePath.join(vdir, stage.hashedName(version, hash));
    let dest = [plain, hashed].find((p) => stage.isComplete(p, version, hash, c.sd));
    if (dest) {
      fs.rmSync(tmp, { recursive: true, force: true });
    } else {
      dest = plain;
      if (fs.existsSync(plain)) {
        if (stage.isComplete(plain, version, undefined, c.sd) || stage.liveMarkers(plain, stage.ctx(c.sd)).length) dest = hashed; // 別の中身の揃った写し・使用中の写しは退けない
        else stage.trashDir(plain, home, stage.ctx(c.sd)); // 揃っていない・使われていない写し
      }
      if (dest === hashed && fs.existsSync(hashed)) stage.trashDir(hashed, home, stage.ctx(c.sd));

      // bun を置く → 依存を入れる
      const target = detectTarget(c);
      const lock = parseBunLock(fs.readFileSync(nodePath.join(tmp, "bun.lock"), "utf8"), target);
      const bun = await placeBun(c, tmp, o.bun, target, lock);
      const cache = nodePath.join(tmp, ".cache");
      const r = c.run(bun, ["install", "--production", "--frozen-lockfile", "--omit=optional", "--ignore-scripts", "--backend=copyfile"], { cwd: tmp, env: { ...c.env, BUN_INSTALL_CACHE_DIR: cache } });
      fs.rmSync(cache, { recursive: true, force: true });
      if (r.error || r.status !== 0) throw new Error(`依存を入れられなかった（bun install）：${r.error ? r.error.message : (r.stderr || r.stdout).trim().slice(-600)}\n${PROXY_HINT}`);
      const deps = Object.keys(stage.readJson(fs, nodePath.join(tmp, "package.json"))?.dependencies || {});
      const lacking = deps.filter((n) => !fs.existsSync(nodePath.join(tmp, "node_modules", ...n.split("/"), "package.json")));
      if (lacking.length) throw new Error(`依存がそろっていない（${lacking.join("・")}）。${PROXY_HINT}`);

      // .complete を最後に書いて、置き場所へ（86MB の bun.exe を Defender が掴むことがあるので、30 秒まで待つ）
      fs.writeFileSync(nodePath.join(tmp, ".complete"), JSON.stringify({ version, hash, at: c.now() }) + "\n");
      const final = dest;
      if (!stage.renameRetry(c.sd, tmp, final, () => stage.isComplete(final, version, hash, c.sd), 100)) fs.rmSync(tmp, { recursive: true, force: true }); // 先に別の者が作り終えた
    }
    const name = nodePath.basename(dest);

    // npm の時代の控え。向け直す直前に消す（どこで失敗しても控えは残る）。この PC の npm からの切り替えが済んだら、setup.ts と uninstall.cjs の両方から消す
    stage.rmQuiet(fs, nodePath.join(home, "source.json"));

    stage.flipCurrent(home, name, c.sd);
    // 明示で入れたときは、悪い版の控えから外す（--only-newer の自動の道は外さない）。向け直せたあとに外す（向け直せなかったのに外すと、悪い版が次の自動の更新でまた入る）
    if (!o.onlyNewer) {
      try {
        stage.removeBadVersion(home, name, c.sd);
      } catch {}
    }
    let repo = "";
    try {
      repo = release.repository(nodePath.join(vdir, name));
    } catch {}
    if (repo) for (const e of entryFiles(c.platform, repo)) writeEntry(c, nodePath.join(c.homedir, ".local", "bin"), e);
    else c.warn("入口を書けなかった：package.json の repository を読めない");
    try {
      stage.cleanupVersions(home, { keep: 2, protect: [name] }, c.sd);
    } catch {}

    c.out(`hisho ${version} を入れた：${nodePath.join(vdir, name)}`);
    const ws = stage.readJson(fs, nodePath.join(home, "config.json"))?.workspace;
    c.out(typeof ws === "string" && ws ? "動いているサーバーは、全員が手すきになると新しい版へ移る" : "次は `hisho init <フォルダ>` → `hisho start`");
    await placeFfmpeg(c, home);
    return { status: "installed", version, name };
  } finally {
    stage.rmQuiet(fs, tmp);
    unlock();
  }
}

if (import.meta.main) {
  try {
    const r = await runSetup(parseArgs(process.argv.slice(2)));
    void r;
    process.exit(0);
  } catch (e: any) {
    console.error(`hisho：入れられなかった：${e && e.message ? e.message : e}`);
    process.exit(1);
  }
}
