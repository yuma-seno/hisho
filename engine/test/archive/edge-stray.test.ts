// 残っている専用プロファイルの Edge は、起こす前に止める（edge.pid に頼らず、プロファイルのパスで見分ける）。
// Edge の代わりに、実行ファイル名が msedge の本物のプロセス（中身は bun）を使う。CI に Edge がなくても流れる。
// 起こすほうの Edge は、わざと「ない場所」にする（残りを止めたあとで「Edge が見つからない」になる）
import "../preload.ts";
import { afterAll, afterEach, describe, expect, spyOn, test } from "bun:test";
import { copyFileSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { posix } from "../../lib/archive/lib/os/posix.ts";
import { win32 } from "../../lib/archive/lib/os/win32.ts";
import { os } from "../../lib/archive/lib/os/index.ts";
import { DATA_DIR, PROFILE_DIR } from "../../lib/archive/lib/paths.ts";
import * as browser from "../../lib/archive/shared/browser/browser.ts";

const bin = mkdtempSync(join(tmpdir(), "fake-edge-"));
const fakeEdge = join(bin, process.platform === "win32" ? "msedge.exe" : "msedge");
if (process.platform === "win32") copyFileSync(process.execPath, fakeEdge);
else symlinkSync(process.execPath, fakeEdge);
afterAll(() => rmSync(bin, { recursive: true, force: true }));

const started: Bun.Subprocess[] = [];
afterEach(() => {
  for (const p of started.splice(0)) os.killTree(p.pid);
});

// --user-data-dir=dir を持って動き続けるプロセス。動き出して 1 行出すまで待つ
async function leftover(exe: string, dir: string) {
  const p = Bun.spawn([exe, "-e", "console.log('up'); setInterval(() => {}, 1000)", "--", `--user-data-dir=${dir}`], { stdout: "pipe", stderr: "ignore", detached: process.platform !== "win32" });
  started.push(p);
  await p.stdout.getReader().read();
  return p;
}

const running = (p: Bun.Subprocess) => p.exitCode === null && p.signalCode === null;

describe("openBrowser：残っている専用プロファイルの Edge", () => {
  test.each([
    ["ない", () => null],
    ["壊れている", () => "こわれた"],
    ["別のプロセスを指す", (other: number) => String(other)],
  ])("edge.pid が%sときも、止めてから起動する。別のプロファイルの Edge と Edge でないプロセスは止めない", async (_, mark) => {
    const notEdge = await leftover(process.execPath, PROFILE_DIR);
    const similar = await leftover(fakeEdge, `${PROFILE_DIR}-x`);
    const left = await leftover(fakeEdge, PROFILE_DIR);
    const pidFile = join(DATA_DIR, "edge.pid");
    const text = mark(notEdge.pid);
    if (text === null) rmSync(pidFile, { force: true });
    else writeFileSync(pidFile, text);

    await expect(browser.openBrowser({ headless: true, lockWaitMs: 30_000, edgePath: join(bin, "ない") })).rejects.toThrow("Edge が見つからない");

    await Promise.race([left.exited, Bun.sleep(10_000)]);
    expect(running(left), "残っていた Edge が止まっていない").toBe(false);
    expect(running(similar), "別のプロファイルの Edge を止めた").toBe(true);
    expect(running(notEdge), "Edge でないプロセスを止めた").toBe(true);
  }, 60_000);
});

describe("専用プロファイルの見分け（--user-data-dir がパス全体で一致）", () => {
  const dir = "/home/a b/.local/share/hisho/chat-archive/edge-profile";
  const exe = "/opt/microsoft/msedge/msedge";
  test.each([
    [`${exe} --headless --user-data-dir=${dir} about:blank`, true],
    [`${exe} --type=renderer --user-data-dir=${dir} --lang=ja`, true],
    [`${exe} --user-data-dir=${dir}`, true],
    [`${exe} --user-data-dir="${dir}" about:blank`, true],
    [`${exe} --user-data-dir=${dir}/ about:blank`, true],
    [`${exe} --user-data-dir=${dir}-x about:blank`, false],
    [`${exe} --user-data-dir=${dir} x about:blank`, false],
    [`${exe} --user-data-dir=${dir}/sub about:blank`, false],
    [`${exe} --user-data-dir=/other${dir} about:blank`, false],
    [`${exe} --user-data-dir=${dir.toUpperCase()} about:blank`, false],
    [`${exe} --headless about:blank`, false],
    [`${exe} ${dir}`, false],
  ])("Mac・Linux：%s → %p", (line, same) => {
    expect(browser.usesProfile(line, dir, false)).toBe(same);
  });

  const winDir = "C:\\Users\\A B\\AppData\\Local\\hisho\\chat-archive\\edge-profile";
  const winExe = '"C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe"';
  test.each([
    [`${winExe} --headless "--user-data-dir=${winDir}" about:blank`, true],
    [`${winExe} --type=renderer --user-data-dir="${winDir}" --lang=ja`, true],
    [`${winExe} "--user-data-dir=${winDir.toLowerCase().replaceAll("\\", "/")}" about:blank`, true],
    [`${winExe} --user-data-dir="${winDir}\\" about:blank`, true],
    [`${winExe} "--user-data-dir=${winDir}-x" about:blank`, false],
    [`${winExe} "--user-data-dir=${winDir} x" about:blank`, false],
    [`${winExe} --user-data-dir="${winDir}\\sub" about:blank`, false],
    [`${winExe} about:blank`, false],
  ])("Windows：%s → %p", (line, same) => {
    expect(browser.usesProfile(line, winDir, true)).toBe(same);
  });
});

describe("Edge のプロセスの一覧（取れない・空のときは空にする＝何も止めない）", () => {
  const out = (s: string, exitCode = 0) => ({ exitCode, stdout: new TextEncoder().encode(s), stderr: new Uint8Array() }) as never;
  const listed = (platform: typeof os, result: () => never) => {
    const spy = spyOn(Bun, "spawnSync").mockImplementation(result);
    try {
      return platform.edgeProcesses();
    } finally {
      spy.mockRestore();
    }
  };

  test.each([["Windows", win32], ["Mac・Linux", posix]])("%s：失敗・空の出力・起動できない", (_, platform) => {
    expect(listed(platform, () => out("x", 1))).toEqual([]);
    expect(listed(platform, () => out("  \n"))).toEqual([]);
    expect(listed(platform, () => { throw new Error("ない"); })).toEqual([]);
  });

  test("Windows：1 件でも複数でも読む。コマンドラインが読めないもの・JSON でない出力は入れない", () => {
    const one = { ProcessId: 12, CommandLine: "msedge.exe a" };
    expect(listed(win32, () => out(JSON.stringify(one)))).toEqual([{ pid: 12, commandLine: "msedge.exe a" }]);
    expect(listed(win32, () => out(JSON.stringify([one, { ProcessId: 13, CommandLine: null }])))).toEqual([{ pid: 12, commandLine: "msedge.exe a" }]);
    expect(listed(win32, () => out("エラー"))).toEqual([]);
  });
});
