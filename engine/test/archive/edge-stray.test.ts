// 残っている専用プロファイルの Edge は、起こす前に止める（edge.pid に頼らず、プロファイルのパスで見分ける）。
// Edge の代わりに、実行ファイル名が msedge の本物のプロセス（中身は bun）を使う。CI に Edge がなくても流れる。
// 起こすほうの Edge は、わざと「ない場所」にする（残りを止めたあとで「Edge が見つからない」になる）
import "../preload.ts";
import { afterAll, afterEach, describe, expect, spyOn, test } from "bun:test";
import { copyFileSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, parse, sep } from "node:path";
import { os } from "../../lib/archive/lib/os/index.ts";
import { DATA_DIR, PROFILE_DIR } from "../../lib/archive/lib/paths.ts";
import { openBrowser } from "../../lib/archive/shared/browser/browser.ts";

const bin = mkdtempSync(join(tmpdir(), "fake-edge-"));
const fakeEdge = join(bin, process.platform === "win32" ? "msedge.exe" : "msedge");
if (process.platform === "win32") copyFileSync(process.execPath, fakeEdge);
else symlinkSync(process.execPath, fakeEdge);
afterAll(() => rmSync(bin, { recursive: true, force: true }));

const started: Bun.Subprocess[] = [];
afterEach(() => {
  for (const p of started.splice(0)) os.killTree(p.pid);
});

// 引数 args（指定がなければ --user-data-dir=dir）を持って動き続けるプロセス。動き出して 1 行出すまで待つ
async function leftover(exe: string, dir: string, args = [`--user-data-dir=${dir}`]) {
  const p = Bun.spawn([exe, "-e", "console.log('up'); setInterval(() => {}, 1000)", "--", ...args], { stdout: "pipe", stderr: "ignore", detached: process.platform !== "win32" });
  started.push(p);
  await p.stdout.getReader().read();
  return p;
}

const running = (p: Bun.Subprocess) => p.exitCode === null && p.signalCode === null;

// 起こすところまで進ませる（起こす Edge はないので、そこで断られる）
const open = () => expect(openBrowser({ headless: true, lockWaitMs: 30_000, edgePath: join(bin, "ない") })).rejects.toThrow("Edge が見つからない");

// 引数の形ごとに残った Edge を起こし、openBrowser のあとに、止める側は止まり、残す側は動いていることを見る
async function expectStopped(stop: string[][], keep: string[][]) {
  const start = (forms: string[][]) => Promise.all(forms.map(async (args) => ({ form: args.join(" "), p: await leftover(fakeEdge, "", args) })));
  const [stopped, kept] = [await start(stop), await start(keep)];
  await open();
  await Promise.race([Promise.all(stopped.map((x) => x.p.exited)), Bun.sleep(10_000)]);
  expect(stopped.filter((x) => running(x.p)).map((x) => x.form), "止まっていない").toEqual([]);
  expect(kept.filter((x) => !running(x.p)).map((x) => x.form), "止めてはいけないものを止めた").toEqual([]);
}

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

    await open();

    await Promise.race([left.exited, Bun.sleep(10_000)]);
    expect(running(left), "残っていた Edge が止まっていない").toBe(false);
    expect(running(similar), "別のプロファイルの Edge を止めた").toBe(true);
    expect(running(notEdge), "Edge でないプロセスを止めた").toBe(true);
  }, 60_000);
});

describe("専用プロファイルの見分け（--user-data-dir がパス全体で一致）", () => {
  const flag = `--user-data-dir=${PROFILE_DIR}`;

  test("引用符や末尾の区切りがあっても、後ろに別の引数が続いても止める。パスが一部だけ同じものは止めない", async () => {
    await expectStopped(
      [
        [flag, "about:blank"],
        [flag, "--type=renderer"],
        // Windows では、argv に書いた引用符がコマンドラインで \" になり、本物の Edge の形にならない
        ...(process.platform === "win32" ? [] : [[`--user-data-dir="${PROFILE_DIR}"`, "about:blank"]]),
        [`${flag}${sep}`, "about:blank"],
      ],
      [
        [`${flag}-x`, "about:blank"],
        [`${flag} x`, "about:blank"],
        [`--user-data-dir=${join(PROFILE_DIR, "sub")}`, "about:blank"],
        [`--user-data-dir=${join(bin, PROFILE_DIR.slice(parse(PROFILE_DIR).root.length))}`, "about:blank"],
        ["about:blank"],
        [PROFILE_DIR],
      ],
    );
  }, 60_000);

  test.skipIf(process.platform === "win32")("Mac・Linux：大文字小文字が違うパスは、別のプロファイルとして残す", async () => {
    await expectStopped([], [[`--user-data-dir=${PROFILE_DIR.toUpperCase()}`, "about:blank"]]);
  }, 60_000);

  test.skipIf(process.platform !== "win32")("Windows：大文字小文字と区切り文字が違っても止める", async () => {
    await expectStopped([[`--user-data-dir=${PROFILE_DIR.toLowerCase().replaceAll("\\", "/")}`, "about:blank"]], []);
  }, 60_000);
});

describe("プロセスの一覧が取れないとき", () => {
  const result = (exitCode: number, text: string) => ({ exitCode, stdout: new TextEncoder().encode(text), stderr: new Uint8Array() }) as never;
  test.each([
    ["外部コマンドが失敗する", () => result(1, "")],
    ["外部コマンドの出力が空", () => result(0, "  \n")],
    ["外部コマンドを起動できない", (): never => { throw new Error("ない"); }],
  ])("%s：何も止めず、起こすところまで進む", async (_, answer) => {
    const left = await leftover(fakeEdge, PROFILE_DIR);
    rmSync(join(DATA_DIR, "edge.pid"), { force: true });
    const spy = spyOn(Bun, "spawnSync").mockImplementation(answer);
    try {
      await open();
    } finally {
      spy.mockRestore();
    }
    await Bun.sleep(500); // 止められていれば、この間に終わる
    expect(running(left)).toBe(true);
  }, 60_000);
});
