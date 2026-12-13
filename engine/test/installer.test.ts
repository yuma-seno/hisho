// 1 行の入れ役（install/install.sh・install.ps1）。どちらも関数だけを定義して（HISHO_INSTALL_NO_MAIN=1）、部品を 1 つずつ動かす。
// 通し（本物の tar.gz・bun・レジストリ）は dev/e2e/installer.test.ts。ここは数秒で終わる範囲：機械の見分け・bun.lock の読み・sha512・PATH の書き方
// sh は git-bash か /bin/sh があれば、powershell は Windows の powershell.exe（5.1）だけ。無ければ飛ばす
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createHash } from "node:crypto";
import * as setup from "../../install/setup.ts";

const REPO = resolve(import.meta.dir, "..", "..");
const SH_FILE = join(REPO, "install", "install.sh");
const PS_FILE = join(REPO, "install", "install.ps1");
const LOCK_FILE = join(REPO, "bun.lock");
const LOCK_TEXT = readFileSync(LOCK_FILE, "utf8");
const base = mkdtempSync(join(tmpdir(), "installer-test-"));
afterAll(() => rmSync(base, { recursive: true, force: true }));
let n = 0;
const fresh = (name: string) => {
  const d = join(base, `${name}-${++n}`);
  mkdirSync(d, { recursive: true });
  return d;
};

// sh を探す（Windows は git の sh。見つからなければ null）
const SH = (() => {
  for (const p of ["C:\\Program Files\\Git\\bin\\sh.exe", "C:\\Program Files\\Git\\usr\\bin\\sh.exe"]) if (process.platform === "win32" && existsSync(p)) return p;
  return process.platform === "win32" ? null : (Bun.which("sh") ?? null);
})();
const PS = process.platform === "win32" ? Bun.which("powershell.exe") ?? join(process.env.SystemRoot ?? "C:\\Windows", "System32", "WindowsPowerShell", "v1.0", "powershell.exe") : null;
const shTest = SH ? test : test.skip;
const psTest = PS && existsSync(PS) ? test : test.skip;
// install.ps1 が使うのと同じ tar（Windows の System32\tar.exe は bsdtar）。tar 自身の文面を試験の中で作るのに使う
const TAR = join(process.env.SystemRoot ?? "C:\\Windows", "System32", "tar.exe");

// 偽のコマンド（uname・ldd・sysctl）は、シェルの関数で差し替える（関数は PATH より先に使われる）。値は環境変数 FAKE_* で渡す
const FAKES = [
  'uname() { case "$1" in -s) echo "$FAKE_OS" ;; -m) echo "$FAKE_M" ;; esac; }',
  'ldd() { echo "$FAKE_LDD" >&2; return 1; }',
  'sysctl() { echo "${FAKE_TRANSLATED:-0}"; }',
].join("\n");
function sh(script: string, env: Record<string, string> = {}) {
  const r = spawnSync(SH!, ["-c", `${FAKES}\n. "${SH_FILE.replace(/\\/g, "/")}"; ${script}`], {
    encoding: "utf8",
    env: { ...process.env, ...env, HISHO_INSTALL_NO_MAIN: "1" },
  });
  return { status: r.status, out: (r.stdout ?? "").trim(), err: (r.stderr ?? "").trim() };
}
// 手元の小さなサーバー（HTTP 404 の見え方を見る）に当てる試験は、子プロセスを待つ間もサーバーが動くよう、非同期で起動する
const NO_PROXY_ENV = { HTTPS_PROXY: "", https_proxy: "", HTTP_PROXY: "", http_proxy: "", ALL_PROXY: "", all_proxy: "" };
async function runAsync(cmd: string[], env: Record<string, string>) {
  const full: Record<string, string | undefined> = { ...process.env, ...env, HISHO_INSTALL_NO_MAIN: "1" };
  for (const [k, v] of Object.entries(env)) if (v === "") delete full[k];
  const p = Bun.spawn(cmd, { env: full as any, stdout: "pipe", stderr: "pipe", stdin: "ignore" });
  const [out, err, status] = await Promise.all([new Response(p.stdout).text(), new Response(p.stderr).text(), p.exited]);
  return { status, out: out.trim(), err: err.trim() };
}
async function with404<T>(f: (url: string) => Promise<T>) {
  const server = Bun.serve({ port: 0, hostname: "127.0.0.1", fetch: () => new Response("nope", { status: 404 }) });
  try {
    return await f(`http://127.0.0.1:${server.port}/hisho.tar.gz`);
  } finally {
    server.stop(true);
  }
}
// 一度開いて閉じた 127.0.0.1 のポート（つながらない宛先。本物の DNS・OS のプロキシの設定に左右されない）
async function closedPortUrl() {
  const server = Bun.serve({ port: 0, hostname: "127.0.0.1", fetch: () => new Response("") });
  const port = server.port;
  server.stop(true);
  return `http://127.0.0.1:${port}/hisho.tar.gz`;
}
const posix = (p: string) => p.replace(/\\/g, "/");
const hostHasMusl = existsSync("/lib") && (() => { try { return require("node:fs").readdirSync("/lib").some((f: string) => f.startsWith("ld-musl-")); } catch { return false; } })();

describe("install.sh", () => {
  shTest("文法が通る（sh -n）。最後の行は、関数だけ定義する印（HISHO_INSTALL_NO_MAIN）が無ければ主処理を動かす", () => {
    expect(spawnSync(SH!, ["-n", posix(SH_FILE)], { encoding: "utf8" }).status).toBe(0);
    const src = readFileSync(SH_FILE, "utf8").trimEnd().split("\n");
    expect(src[src.length - 1]).toBe('[ "${HISHO_INSTALL_NO_MAIN:-}" = 1 ] || hi_main "$@"');
  });
  shTest("機械の見分け：OS と CPU。Rosetta の下の x64 は arm64（aarch64）。musl は ldd の出力で見分ける", () => {
    const t = (e: Record<string, string>) => sh("hi_target", e);
    expect(t({ FAKE_OS: "Darwin", FAKE_M: "arm64" }).out).toBe("darwin-aarch64");
    expect(t({ FAKE_OS: "Darwin", FAKE_M: "x86_64", FAKE_TRANSLATED: "1" }).out).toBe("darwin-aarch64");
    expect(t({ FAKE_OS: "Darwin", FAKE_M: "x86_64", FAKE_TRANSLATED: "0" }).out).toBe("darwin-x64");
    expect(t({ FAKE_OS: "Linux", FAKE_M: "aarch64", FAKE_LDD: "musl libc (aarch64)" }).out).toBe("linux-aarch64-musl");
    expect(t({ FAKE_OS: "Linux", FAKE_M: "x86_64", FAKE_LDD: "musl libc (x86_64)\nVersion 1.2.5" }).out).toBe("linux-x64-musl");
    if (!hostHasMusl) {
      expect(t({ FAKE_OS: "Linux", FAKE_M: "x86_64", FAKE_LDD: "ldd (GNU libc) 2.36" }).out).toBe("linux-x64");
      expect(t({ FAKE_OS: "Linux", FAKE_M: "amd64", FAKE_LDD: "ldd (Debian GLIBC 2.36-9) 2.36" }).out).toBe("linux-x64");
    }
  });
  shTest("対応していない CPU・OS は、理由を出して 1 で止まる", () => {
    const a = sh("hi_target", { FAKE_OS: "Linux", FAKE_M: "riscv64" });
    expect(a.status).toBe(1);
    expect(a.err).toContain("not supported");
    const b = sh("hi_target", { FAKE_OS: "FreeBSD", FAKE_M: "x86_64" });
    expect(b.status).toBe(1);
    expect(b.err).toContain("FreeBSD");
  });
  shTest("bun.lock の読み：実物の bun.lock で、対象ごとに setup.ts（parseBunLock）と同じ版と sha512 を返す。-musl・-baseline と取り違えない", () => {
    // 起動が重いので、8 つの対象を 1 回の sh で流す（1 行ずつ出る）
    const targets = ["linux-x64", "linux-x64-musl", "linux-aarch64", "linux-aarch64-musl", "darwin-x64", "darwin-aarch64", "windows-x64", "windows-aarch64"];
    const r = sh(targets.map((t) => `hi_lock "${posix(LOCK_FILE)}" ${t}`).join("; "));
    expect(r.out.split(/\r?\n/)).toEqual(
      targets.map((t) => {
        const want = setup.parseBunLock(LOCK_TEXT, t);
        return `${want.version} ${want.integrity}`;
      }),
    );
    const bad = sh(`hi_lock "${posix(LOCK_FILE)}" linux-riscv64`);
    expect(bad.status).toBe(1);
    expect(bad.err).toContain("not supported");
  });
  shTest("sha512 の照合：合えば成功、1 文字でも違えば失敗", () => {
    const f = join(fresh("sum"), "x.tgz");
    writeFileSync(f, "hello hisho");
    const good = "sha512-" + createHash("sha512").update("hello hisho").digest("base64");
    expect(sh(`hi_check_sha512 "${posix(f)}" "${good}"`).status).toBe(0);
    const wrong = "sha512-" + createHash("sha512").update("hello hishp").digest("base64");
    expect(sh(`hi_check_sha512 "${posix(f)}" "${wrong}"`).status).toBe(1);
    expect(sh(`hi_check_sha512 "${posix(f)}" "sha512-"`).status).toBe(1);
  });
  shTest("sha512 の照合（openssl が無い機械：sha512sum と od で比べる道）：合えば成功、違えば失敗", () => {
    const f = join(fresh("sum"), "x.tgz");
    writeFileSync(f, "hello hisho");
    // command -v openssl だけ「無い」ことにする（ほかの command -v はそのまま）
    const hide = 'command() { if [ "$1" = -v ] && [ "$2" = openssl ]; then return 1; fi; builtin command "$@"; }';
    const good = "sha512-" + createHash("sha512").update("hello hisho").digest("base64");
    const wrong = "sha512-" + createHash("sha512").update("hello hishp").digest("base64");
    expect(sh(`${hide}; hi_check_sha512 "${posix(f)}" "${good}"`).status).toBe(0);
    expect(sh(`${hide}; hi_check_sha512 "${posix(f)}" "${wrong}"`).status).toBe(1);
  });
  shTest("HTTP 404 の文は呼び出し側で変わる：hisho.tar.gz は「まだ版が出ていない」、それ以外（bun など）は「無い」だけ。つながらないときは理由を出して止まる", async () => {
    await with404(async (url) => {
      // 本物の家・HOME に触れないよう、HOME・XDG_DATA_HOME・TMPDIR は一時フォルダへ
      const home = fresh("sh-home");
      const env = { ...NO_PROXY_ENV, FAKE_OS: "Linux", FAKE_M: "x86_64", FAKE_LDD: "ldd (GNU libc) 2.36", HOME: home, XDG_DATA_HOME: join(home, "share"), TMPDIR: home, HISHO_SOURCE: url };
      const run = (script: string, over: Record<string, string> = {}) => runAsync([SH!, "-c", `${FAKES}
. "${posix(SH_FILE)}"; ${script}`], { ...env, ...over });
      const tgz = await run("hi_main");
      expect(tgz.status).toBe(1);
      expect(tgz.err).toContain("no version has been published yet");
      const other = await run(`hi_get "${url}" "${posix(join(fresh("get404"), "out"))}"`);
      expect(other.status).toBe(1);
      expect(other.err).toContain(`not found (${url})`);
      expect(other.err).not.toContain("no version has been published yet");
      const down = await run("hi_main", { HISHO_SOURCE: await closedPortUrl() });
      expect(down.status).toBe(1);
      expect(down.err).toContain("cannot connect");
    });
  });
  shTest("ファイルの取り方：HISHO_SOURCE が手元のファイルなら写す。無いファイルは理由つきで止まる", () => {
    const d = fresh("get");
    writeFileSync(join(d, "a.tgz"), "AAA");
    expect(sh(`hi_get "${posix(join(d, "a.tgz"))}" "${posix(join(d, "out"))}"`).status).toBe(0);
    expect(readFileSync(join(d, "out"), "utf8")).toBe("AAA");
    const miss = sh(`hi_get "${posix(join(d, "none.tgz"))}" "${posix(join(d, "out2"))}"`);
    expect(miss.status).toBe(1);
    expect(miss.err).toContain("file not found");
  });
  shTest("PATH の案内：~/.local/bin が PATH に入っていれば何も出さない。無ければ 1 行の書き方を出す", () => {
    expect(sh("HOME=/home/u; PATH=/home/u/.local/bin:$PATH; hi_path_note").out).toBe("");
    const out = sh("HOME=/home/u; hi_path_note").out;
    expect(out).toContain("export PATH");
    expect(out).toContain(".local/bin");
  });
});

// ---------------- install.ps1（PowerShell 5.1） ----------------

function ps(script: string, env: Record<string, string> = {}) {
  const dir = fresh("ps");
  const file = join(dir, "t.ps1");
  // PowerShell 5.1 は BOM なしの UTF-8 を ANSI で読む（一時フォルダの名前に日本語が入る）ので、BOM を付けて書く
  writeFileSync(file, `﻿. '${PS_FILE}'\n${script}\n`);
  const full: Record<string, string | undefined> = { ...process.env, ...env, HISHO_INSTALL_NO_MAIN: "1" };
  for (const [k, v] of Object.entries(env)) if (v === "") delete full[k]; // 空の値は「無い」にする（空の環境変数の渡し方は OS で違う）
  const r = spawnSync(PS!, ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-File", file], { encoding: "utf8", env: full as any });
  return { status: r.status, out: (r.stdout ?? "").trim(), err: (r.stderr ?? "").trim() };
}

describe("install.ps1", () => {
  test("ファイルは ASCII だけ（BOM なしで落とすと ANSI として読まれる）", () => {
    const bytes = readFileSync(PS_FILE);
    expect(bytes.every((b) => b < 0x80)).toBe(true);
    const lines = readFileSync(PS_FILE, "utf8").trimEnd().split("\n");
    expect(lines[lines.length - 1]).toBe("if ($env:HISHO_INSTALL_NO_MAIN -ne '1') { Install-Hisho }");
    expect(readFileSync(PS_FILE, "utf8")).not.toMatch(/^\s*exit\b/m); // irm | iex で、使う人の PowerShell を閉じない
  });
  psTest("機械の見分け：PROCESSOR_ARCHITEW6432（32 ビットのプロセスの下の本当の機械）を先に見る", () => {
    const t = (a: string, w: string) => ps("Get-HishoTarget", { PROCESSOR_ARCHITECTURE: a, PROCESSOR_ARCHITEW6432: w });
    expect(t("AMD64", "").out).toBe("windows-x64");
    expect(t("ARM64", "").out).toBe("windows-aarch64");
    expect(t("x86", "AMD64").out).toBe("windows-x64");
    expect(t("x86", "").status).not.toBe(0);
  });
  psTest("bun.lock の読み：実物の bun.lock で、setup.ts（parseBunLock）と同じ版と sha512。-musl の行と取り違えない", () => {
    const targets = ["windows-x64", "windows-aarch64", "linux-x64", "linux-x64-musl"];
    const r = ps(targets.map((t) => `$p = Get-HishoBunLock '${LOCK_FILE}' '${t}'; Write-Output ($p[0] + ' ' + $p[1])`).join("\n"));
    expect(r.out.split(/\r?\n/)).toEqual(
      targets.map((t) => {
        const w = setup.parseBunLock(LOCK_TEXT, t);
        return `${w.version} ${w.integrity}`;
      }),
    );
    expect(ps(`Get-HishoBunLock '${LOCK_FILE}' 'linux-riscv64'`).status).not.toBe(0);
  });
  psTest("sha512 の照合：合えば True、違えば False", () => {
    const f = join(fresh("sum"), "x.tgz");
    writeFileSync(f, "hello hisho");
    const good = "sha512-" + createHash("sha512").update("hello hisho").digest("base64");
    const wrong = "sha512-" + createHash("sha512").update("hello hishp").digest("base64");
    expect(ps(`Test-HishoSha512 '${f}' '${good}'\nTest-HishoSha512 '${f}' '${wrong}'`).out.split(/\r?\n/)).toEqual(["True", "False"]);
  });
  psTest("tar が失敗したら止まる（壊れた・途中で切れた hisho.tar.gz）。理由は tar 自身の出力を添えて出す", () => {
    const junk = join(fresh("junk"), "hisho.tar.gz");
    writeFileSync(junk, "this is not a tarball");
    const r = ps(`Expand-HishoTar '${junk}' '${join(fresh("dest"), "src")}' 'hisho.tar.gz'
Write-Output 'went-on'`);
    expect(r.status).not.toBe(0);
    expect(r.err).toContain("cannot extract hisho.tar.gz");
    expect(r.out).not.toContain("went-on");
    // 何と言うかは tar に決めさせる（bsdtar と GNU tar で文面が違うので、決め打ちにしない）。同じ失敗を tar にもう一度起こし、
    // その最初の 1 行がエラー文に含まれることを見る（含まれなければ、tar の stderr を捨てている）。
    // PowerShell は長いエラー文を折り返すことがあるので、空白の入り方は問わない
    const dest = join(fresh("dest-said"), "src");
    mkdirSync(dest, { recursive: true });
    const said = spawnSync(TAR, ["-xzf", junk, "-C", dest, "--strip-components=1"], { encoding: "utf8" });
    expect(said.status).not.toBe(0);
    const reason = (said.stderr ?? "")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .find((l) => l);
    expect(reason).toBeTruthy();
    const flat = (s: string) => s.replace(/\s+/g, " ");
    expect(flat(r.err)).toContain(flat(reason!));
  });
  psTest("HTTP 404 の文は呼び出し側で変わる：hisho.tar.gz は「まだ版が出ていない」、それ以外は「無い」だけ。つながらないときは理由を出して止まる（プロキシは OS の設定に任せ、-Proxy は渡さない）", async () => {
    await with404(async (url) => {
      // 本物の家・PATH に触れないよう、LOCALAPPDATA・USERPROFILE・TEMP は一時フォルダへ、PATH の鍵は試験用へ
      const home = fresh("ps-home");
      const homeEnv = { LOCALAPPDATA: home, USERPROFILE: home, TEMP: home, TMP: home, HISHO_PATH_KEY: `HKCU:\\Software\\hisho-installer-test\\${process.pid}-${Date.now()}-404` };
      const run = (script: string, env: Record<string, string> = {}) => {
        const file = join(fresh("ps404"), "t.ps1");
        writeFileSync(file, `﻿. '${PS_FILE}'
${script}
`);
        return runAsync([PS!, "-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-File", file], { ...NO_PROXY_ENV, ...homeEnv, HISHO_SOURCE: url, ...env });
      };
      const tgz = await run("Install-Hisho");
      expect(tgz.status).not.toBe(0);
      expect(tgz.err).toContain("no version has been published yet");
      const other = await run(`Get-HishoFile '${url}' '${join(fresh("out"), "x")}'`);
      expect(other.status).not.toBe(0);
      expect(other.err).toContain(`not found (${url})`);
      expect(other.err).not.toContain("no version has been published yet");
      const down = await run("Install-Hisho", { HISHO_SOURCE: await closedPortUrl() });
      expect(down.status).not.toBe(0);
      expect(down.err).toContain("cannot connect");
      expect(down.err).toContain("Check the network and proxy settings");
      expect(down.err).not.toContain("HTTPS_PROXY");
      expect(readFileSync(PS_FILE, "utf8")).not.toContain("-Proxy");
    });
  });
  psTest("PATH を変えても窓への知らせ（WM_SETTINGCHANGE）は送らない（送るのは Install-Hisho だけ）", () => {
    const src = readFileSync(PS_FILE, "utf8");
    const addPath = src.slice(src.indexOf("function Add-HishoPath"), src.indexOf("function Install-Hisho"));
    expect(addPath).not.toContain("SendMessageTimeout");
    expect(addPath).not.toContain("Send-HishoEnvironmentChange");
    expect(src.slice(src.indexOf("function Install-Hisho"))).toContain("if (Add-HishoPath) { Send-HishoEnvironmentChange }");
  });
  psTest("PATH：試験用のキーに、~\\.local\\bin を 1 回だけ先頭に足す。種類は ExpandString のまま・元の値（%変数%）は展開しない。2 回目は足さない。本物の HKCU\\Environment には触れない", () => {
    const key = `HKCU:\\Software\\hisho-installer-test\\${process.pid}-${Date.now()}`;
    const prof = fresh("profile");
    const bin = join(prof, ".local", "bin");
    const env = { HISHO_PATH_KEY: key, USERPROFILE: prof };
    // 1 回の PowerShell で全部流す（起動が重い）。各場面のあとの Path の値と種類を 1 行ずつ出す
    const show = `$k = Get-Item -LiteralPath '${key}'; Write-Output ($k.GetValue('Path', '', 'DoNotExpandEnvironmentNames') + '|' + $k.GetValueKind('Path'))`;
    const set = (v: string) => `Set-ItemProperty -LiteralPath '${key}' -Name Path -Value '${v}' -Type ExpandString`;
    const HAS = "C:\\x;%USERPROFILE%\\.local\\bin"; // 既に %USERPROFILE% の形で入っている
    const NOT = "C:\\x;%SystemRoot%\\bin";
    const UPPER = bin.toUpperCase() + "\\"; // 末尾の \・大文字小文字の違い
    try {
      const r = ps(
        [
          "Add-HishoPath", show, // キーも Path も無い → 作って bin だけ
          `${set(HAS)}; Add-HishoPath`, show, // 同じものとみなして、変えない
          `${set(NOT)}; Add-HishoPath; Add-HishoPath`, show, // 先頭に足す。元の %SystemRoot% は展開しない。2 回呼んでも 1 回
          `${set(UPPER)}; Add-HishoPath`, show, // 同じものとみなして、変えない
        ].join("\n"),
        env,
      );
      expect(r.out.split(/\r?\n/).filter((l) => l.includes("|"))).toEqual([`${bin}|ExpandString`, `${HAS}|ExpandString`, `${bin};${NOT}|ExpandString`, `${UPPER}|ExpandString`]);
    } finally {
      // 自分のキーだけ消す。親（hisho-installer-test）は、ほかの試験のキーが残っていなければ（空になれば）消す
      const parent = key.slice(0, key.lastIndexOf("\\"));
      ps(`Remove-Item -LiteralPath '${key}' -Recurse -Force -ErrorAction SilentlyContinue\nif ((Test-Path -LiteralPath '${parent}') -and -not (Get-ChildItem -LiteralPath '${parent}')) { Remove-Item -LiteralPath '${parent}' -Force -ErrorAction SilentlyContinue }`, env);
    }
  });
});
