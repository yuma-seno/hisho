// 1 行の入れ役（install/install.ps1・install.sh）の通し。作業ツリーから hisho.tar.gz を作り（HISHO_SOURCE）、本物の bun・bun install（registry へつなぐ）で入れて、
// 入口・PATH・hisho update（--source・--to）・github-watch までを確かめる。1 本ずつ数十秒かかるので、普段の bun test には入れない（流し方：bun test dev/e2e/installer.test.ts）。
// Windows：powershell.exe（5.1）で install.ps1。家・~\.local\bin・TEMP は一時フォルダ、PATH の書き先は試験用のレジストリキー（HISHO_PATH_KEY）。本物の HKCU\Environment の Path は、前後で同じか確かめ、変わっていれば戻す。
// Linux：docker（glibc＝node の Debian、musl＝alpine。どちらも root でない利用者）。docker が無ければ飛ばす。
import { afterAll, describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { pack } from "../release/pack.ts";

const REPO = resolve(import.meta.dir, "..", "..");
const base = mkdtempSync(join(tmpdir(), "hisho-installer-e2e-"));
afterAll(() => rmSync(base, { recursive: true, force: true }), 180_000);

// 関所：1 行の入れ役の部品の試験（数秒）が通らなければ、数十秒かかる通しは始めない
{
  const gate = spawnSync(process.execPath, ["test", "test/installer.test.ts"], { cwd: join(REPO, "engine"), encoding: "utf8" });
  if (gate.status !== 0) throw new Error(`engine/test/installer.test.ts が通らない。通しは始めない\n${gate.stdout ?? ""}${gate.stderr ?? ""}`);
}

const TAR = process.platform === "win32" ? join(process.env.SystemRoot ?? "C:\\Windows", "System32", "tar.exe") : "tar";
// Release の hisho.tar.gz と同じ作り方（dev/release/pack.ts の一覧）：HEAD（コミット済みのもの）から、入れた後に使うものだけを hisho/ の下に固める。
// 固めたあとに足すものは無い（ビルドの成果は入れない）。version だけ差し替えるときは、展開して package.json を書き換え、固め直す
function makeTarball(out: string, version?: string): string {
  pack(out, "HEAD", REPO);
  if (version) {
    const tree = `${out}-tree`;
    mkdirSync(tree, { recursive: true });
    expect(spawnSync(TAR, ["-xzf", out, "-C", tree], { encoding: "utf8" }).status).toBe(0);
    const p = join(tree, "hisho", "package.json");
    writeFileSync(p, JSON.stringify({ ...JSON.parse(readFileSync(p, "utf8")), version }, null, 2));
    expect(spawnSync(TAR, ["-czf", out, "-C", tree, "hisho"], { encoding: "utf8" }).status).toBe(0);
  }
  return out;
}
const V1 = JSON.parse(readFileSync(join(REPO, "package.json"), "utf8")).version as string;
const V2 = V1.replace(/\d+$/, (m) => String(Number(m) + 1));
const dir = join(base, "tar");
mkdirSync(dir, { recursive: true });
let tar1 = "";
let tar2 = "";
const tars = () => {
  tar1 ||= makeTarball(join(dir, "v1.tar.gz"));
  tar2 ||= makeTarball(join(dir, "v2.tar.gz"), V2);
};

// ---------------- Windows ----------------

const PS = process.platform === "win32" ? join(process.env.SystemRoot ?? "C:\\Windows", "System32", "WindowsPowerShell", "v1.0", "powershell.exe") : "";
const winTest = PS && existsSync(PS) ? test : test.skip;

function psRun(args: string[], env: Record<string, string>) {
  const r = spawnSync(PS, ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", ...args], { encoding: "utf8", env: { ...process.env, ...env } as any });
  return { status: r.status, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
}
// 本物の HKCU\Environment の Path の控え・比べ・書き戻しは、PowerShell の中で完結させる（Node を通して文字を変えない・trim しない）。
// 控えるのは、値（%変数% を展開しない生の文字列）と種類（String / ExpandString）と「値が無かった」こと。値は UTF-8 のファイルへ、種類は <ファイル>.kind へ（無かったときは None）
const REAL_SAVE = join(base, "real-path.txt");
const PS_REAL_READ = "$k = Get-Item -LiteralPath 'HKCU:\\Environment'; if ($k.GetValueNames() -contains 'Path') { $kind = $k.GetValueKind('Path').ToString(); $val = $k.GetValue('Path', '', 'DoNotExpandEnvironmentNames') } else { $kind = 'None'; $val = '' }; ";
const PS_SAVED = "$enc = [Text.Encoding]::UTF8; $savedVal = [IO.File]::ReadAllText($env:HISHO_E2E_SAVE, $enc); $savedKind = [IO.File]::ReadAllText($env:HISHO_E2E_SAVE + '.kind', $enc); ";
const saveRealPath = () => psRun(["-Command", PS_REAL_READ + "$enc = [Text.Encoding]::UTF8; [IO.File]::WriteAllText($env:HISHO_E2E_SAVE, $val, $enc); [IO.File]::WriteAllText($env:HISHO_E2E_SAVE + '.kind', $kind, $enc)"], { HISHO_E2E_SAVE: REAL_SAVE });
const realPathUnchanged = () => psRun(["-Command", PS_REAL_READ + PS_SAVED + "if (($val -ceq $savedVal) -and ($kind -ceq $savedKind)) { exit 0 } else { exit 1 }"], { HISHO_E2E_SAVE: REAL_SAVE }).status === 0;
const restoreRealPath = () => psRun(["-Command", PS_SAVED + "if ($savedKind -eq 'None') { Remove-ItemProperty -LiteralPath 'HKCU:\\Environment' -Name Path -ErrorAction SilentlyContinue } else { Set-ItemProperty -LiteralPath 'HKCU:\\Environment' -Name Path -Value $savedVal -Type $savedKind }"], { HISHO_E2E_SAVE: REAL_SAVE });
// 試験用のキーだけ消す。親は、ほかの試験のキーが残っていなければ（空になれば）消す
const removeTestKey = (key: string) => {
  const parent = key.slice(0, key.lastIndexOf("\\"));
  psRun(["-Command", `Remove-Item -LiteralPath '${key}' -Recurse -Force -ErrorAction SilentlyContinue; if ((Test-Path -LiteralPath '${parent}') -and -not (Get-ChildItem -LiteralPath '${parent}')) { Remove-Item -LiteralPath '${parent}' -Force -ErrorAction SilentlyContinue }`], {});
};

describe("Windows：install.ps1", () => {
  winTest(
    "入れる → 入口・PATH → もう一度 → hisho update --source → --to で前の版へ（落とさない）。本物の PATH は変えない",
    () => {
      tars();
      const la = join(base, "la");
      const up = join(base, "up");
      const tmp = join(base, "tmp");
      for (const d of [la, up, tmp]) mkdirSync(d, { recursive: true });
      const key = `HKCU:\\Software\\hisho-installer-e2e\\${process.pid}`;
      const env = { LOCALAPPDATA: la, USERPROFILE: up, TEMP: tmp, TMP: tmp, HISHO_PATH_KEY: key, HISHO_SOURCE: tar1, XDG_DATA_HOME: la };
      expect(saveRealPath().status).toBe(0);
      const bin = join(up, ".local", "bin");
      const readKey = () => psRun(["-Command", `$k = Get-Item -LiteralPath '${key}'; Write-Output ($k.GetValue('Path','','DoNotExpandEnvironmentNames') + '|' + $k.GetValueKind('Path'))`], env).out.trim();
      const cmd = (args: string[], e: Record<string, string> = {}) => {
        const r = spawnSync(join(bin, "hisho.cmd"), args, { encoding: "utf8", env: { ...process.env, ...env, ...e } as any, shell: true });
        return { status: r.status, out: `${r.stdout ?? ""}${r.stderr ?? ""}` };
      };
      const current = () => basename(realpathSync(join(la, "hisho", "current")));
      try {
        const i1 = psRun(["-File", join(REPO, "install", "install.ps1")], env);
        expect(i1.status).toBe(0);
        expect(i1.out).toContain(`hisho ${V1} を入れた`);
        expect(existsSync(join(bin, "hisho.cmd"))).toBe(true);
        expect(existsSync(join(bin, "hisho"))).toBe(true);
        expect(current()).toBe(V1);
        expect(existsSync(join(la, "hisho", "current", "tools", "github-watch", "bin", "gh-watch.cmd"))).toBe(true);
        expect(readKey()).toBe(`${bin}|ExpandString`);
        expect(readdirSync(join(la, "hisho", "versions")).filter((n) => n.startsWith("."))).toEqual([]); // 作りかけを残さない
        expect(readdirSync(tmp).filter((n) => n.startsWith("hisho-install-"))).toEqual([]); // 入れ役の一時フォルダも

        // 入口から動く（家がまだワークスペースを持たないので、案内を出して 2）
        const st = cmd(["status"]);
        expect(st.out).toContain("hisho init");

        // もう一度 → 同じ版。PATH は 1 回のまま
        const i2 = psRun(["-File", join(REPO, "install", "install.ps1")], env);
        expect(i2.status).toBe(0);
        expect(readKey()).toBe(`${bin}|ExpandString`);
        expect(current()).toBe(V1);

        // hisho update --source：新しい版へ
        const u = cmd(["update", "--source", tar2]);
        expect(u.status).toBe(0);
        expect(u.out).toContain(`hisho ${V2} を入れた`);
        expect(current()).toBe(V2);

        // --to <前の版>：手元にあるので落とさない（つながらないプロキシを指しても通る）
        const back = cmd(["update", "--to", V1], { HTTPS_PROXY: "http://127.0.0.1:9", HTTP_PROXY: "http://127.0.0.1:9" });
        expect(back.status).toBe(0);
        expect(current()).toBe(V1);

        // 悪い版（無い版）は、落とせず断る。current は動かさない
        const miss = cmd(["update", "--to", "0.0.1"], { HTTPS_PROXY: "http://127.0.0.1:9", HTTP_PROXY: "http://127.0.0.1:9" });
        expect(miss.status).not.toBe(0);
        expect(current()).toBe(V1);

        expect(realPathUnchanged()).toBe(true);
      } finally {
        removeTestKey(key);
        // 試験が本物の PATH を変えてしまった場合の復旧（控えた種類のまま書き戻す。無かったなら消す）
        if (!realPathUnchanged()) restoreRealPath();
      }
    },
    600_000,
  );
});

// ---------------- Linux（docker） ----------------

const docker = spawnSync("docker", ["version", "--format", "{{.Server.Os}}"], { encoding: "utf8" });
const hasDocker = docker.status === 0 && docker.stdout.trim() === "linux";
const dockTest = hasDocker ? test : test.skip;

// 中で動かす手順（root でない利用者 u の HOME で）。gh-watch は「ある」ことだけ見る（実行権は pack.ts が index の権限のまま持つ）
const RUN_SH = `set -e
sh /in/install.sh
export PATH="$HOME/.local/bin:$PATH"
hisho status || echo "status-exit=$?"
test -f "$HOME/.local/share/hisho/current/tools/github-watch/bin/gh-watch" && echo "gh-watch=ok"
hisho update --source /in/v2.tar.gz
echo "after-update=$(basename "$(readlink -f "$HOME/.local/share/hisho/current")")"
HTTPS_PROXY=http://127.0.0.1:9 hisho update --to "$V1"
echo "after-to=$(basename "$(readlink -f "$HOME/.local/share/hisho/current")")"
ls -A "$HOME/.local/share/hisho/versions"
`;

describe("Linux：install.sh（docker）", () => {
  for (const [name, image, root] of [
    ["glibc（Debian）", "node:24.22.2", ""],
    ["musl（Alpine）", "alpine:latest", "apk add --no-cache curl libgcc libstdc++ >/dev/null && adduser -D u && "],
  ] as const) {
    dockTest(
      `${name}：入れる → hisho status → github-watch → update --source → --to`,
      () => {
        tars();
        const mount = join(base, `in-${name.slice(0, 4)}`);
        mkdirSync(mount, { recursive: true });
        cpSync(join(REPO, "install", "install.sh"), join(mount, "install.sh"));
        cpSync(tar1, join(mount, "v1.tar.gz"));
        cpSync(tar2, join(mount, "v2.tar.gz"));
        writeFileSync(join(mount, "run.sh"), RUN_SH);
        const inner = root ? `${root}su u -c "HISHO_SOURCE=/in/v1.tar.gz V1=${V1} sh /in/run.sh"` : `HOME=/tmp/h HISHO_SOURCE=/in/v1.tar.gz V1=${V1} sh -c 'mkdir -p /tmp/h && sh /in/run.sh'`;
        const args = ["run", "--rm", ...(root ? [] : ["--user", "1000:1000"]), "-v", `${mount}:/in:ro`, image, "sh", "-c", inner];
        const r = spawnSync("docker", args, { encoding: "utf8", env: { ...process.env, MSYS_NO_PATHCONV: "1" } });
        const out = `${r.stdout}${r.stderr}`;
        if (r.status !== 0) throw new Error(out);
        expect(out).toContain(`hisho ${V1} を入れた`);
        expect(out).toContain("hisho init"); // status：ワークスペースが無い
        expect(out).toContain("gh-watch=ok");
        expect(out).toContain(`hisho ${V2} を入れた`);
        expect(out).toContain(`after-update=${V2}`);
        expect(out).toContain(`after-to=${V1}`);
        expect(out).toContain(musl(image) ? "linux-x64-musl" : "linux-x64");
      },
      600_000,
    );
  }
});
const musl = (image: string) => image.startsWith("alpine");
