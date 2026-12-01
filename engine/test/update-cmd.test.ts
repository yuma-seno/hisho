// hisho update（install/update.cjs）：引数の読み方・--to の完全一致・落とす → 展開 → setup.ts の手順・失敗のときの言い方。
// 落とす・tar・bun は差し替えた deps で動かす（本物のネットワークも bun も呼ばない）。家と一時フォルダは本物の fs の一時フォルダ
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
// @ts-ignore（型宣言を置いていない node 用のファイル）
import * as upd from "../../install/update.cjs";
import * as stage from "../../install/stage.cjs";

const base = mkdtempSync(join(tmpdir(), "update-cmd-test-"));
afterAll(() => rmSync(base, { recursive: true, force: true }));
let n = 0;

const REPO_PKG = JSON.stringify({ name: "hisho", version: "0.1.0", repository: { type: "git", url: "git+https://github.com/yuma-seno/hisho.git" } });

// 揃った版（.complete と bin\bun）を家に作る
function makeVersion(home: string, name: string, complete = true) {
  const v = join(home, "versions", name);
  mkdirSync(join(v, "bin"), { recursive: true });
  writeFileSync(join(v, "bin", stage.bunName()), "bun");
  if (complete) writeFileSync(join(v, ".complete"), JSON.stringify({ version: name.split("-")[0], hash: "h", at: 1 }));
}

type Call = { cmd: string; args: string[]; opts: any };
type Opt = { local?: string[]; incomplete?: string[]; current?: string; download?: (url: string) => Promise<Buffer>; setup?: boolean; tarStatus?: number; bunStatus?: number; bad?: string[]; lock?: string };
async function drive(args: string[], o: Opt = {}) {
  const d = join(base, `c${++n}`);
  const home = join(d, "home");
  const root = join(d, "root");
  const tmp = join(d, "tmp");
  for (const x of [home, root, tmp]) mkdirSync(x, { recursive: true });
  writeFileSync(join(root, "package.json"), REPO_PKG);
  for (const v of o.local ?? []) makeVersion(home, v);
  for (const v of o.incomplete ?? []) makeVersion(home, v, false);
  if (o.current) stage.flipCurrent(home, o.current);
  for (const b of o.bad ?? []) stage.addBadVersion(home, b);
  if (o.lock !== undefined) writeFileSync(join(home, "update.lock"), o.lock); // 別の更新の鍵（その pid は生きている）
  const calls: Call[] = [];
  const urls: string[] = [];
  const out: string[] = [];
  const err: string[] = [];
  const run = (cmd: string, a: string[], opts: any) => {
    calls.push({ cmd, args: a, opts });
    if (a.includes("-xzf")) {
      if (o.tarStatus) return { status: o.tarStatus, stderr: "tar 失敗" };
      const dest = a[a.indexOf("-C") + 1];
      if (o.setup !== false) {
        mkdirSync(join(dest, "install"), { recursive: true });
        writeFileSync(join(dest, "install", "setup.ts"), "");
      }
      return { status: 0 };
    }
    return { status: o.bunStatus ?? 0 };
  };
  const download = async (url: string) => {
    urls.push(url);
    return o.download ? o.download(url) : Buffer.from("TARBALL");
  };
  const code: number = await upd.runUpdate(root, args, { run, download, bun: "BUN", home, tmpdir: tmp, log: (m: string) => out.push(m), err: (m: string) => err.push(m), pid: 1, alive: (p: number) => p === 4242 });
  return { code, calls, urls, out: out.join("\n"), err: err.join("\n"), home, tmp };
}
const setupCall = (calls: Call[]) => calls.find((c) => c.cmd === "BUN");
const notFound = () => Promise.reject(Object.assign(new Error("HTTP 404"), { status: 404 }));
const cur = (home: string) => basename(realpathSync(join(home, "current")));

describe("parseArgs", () => {
  test("引数なし＝最新。--to <版>・--source <ファイル>。それ以外は使い方", () => {
    expect(upd.parseArgs([])).toEqual({ kind: "latest" });
    expect(upd.parseArgs(["--to", "0.2.0"])).toEqual({ kind: "to", version: "0.2.0" });
    expect(upd.parseArgs(["--to", "0.2.0-abcd1234"])).toEqual({ kind: "to", version: "0.2.0-abcd1234" });
    expect(upd.parseArgs(["--source", "a.tar.gz"])).toEqual({ kind: "source", file: "a.tar.gz" });
    for (const bad of [["v0.2.0"], ["--to"], ["--to", "v0.2.0"], ["--to", "0.2"], ["--to", "0.2.0-xyz"], ["--to", "0.2.0", "x"], ["--source"], ["--source", ""], ["--x"]]) expect(upd.parseArgs(bad).kind).toBe("usage");
  });
  test("使い方の誤りは何も動かさず 1 を返す", async () => {
    const r = await drive(["--to", "v0.2.0"]);
    expect(r.code).toBe(1);
    expect(r.err).toContain("使い方");
    expect(r.calls).toEqual([]);
    expect(r.urls).toEqual([]);
  });
});

describe("hisho update（最新）", () => {
  test("最新の hisho.tar.gz を落として展開し、落とした setup.ts を今の bun で --only-newer 付きで動かす。出力は見せる。一時フォルダは残らない", async () => {
    const r = await drive([]);
    expect(r.code).toBe(0);
    expect(r.urls).toEqual(["https://github.com/yuma-seno/hisho/releases/latest/download/hisho.tar.gz"]);
    const tar = r.calls[0];
    expect(tar.args[0]).toBe("-xzf");
    expect(tar.args).toContain("--strip-components=1");
    const s = setupCall(r.calls)!;
    expect(basename(s.args[0])).toBe("setup.ts");
    expect(s.args[s.args.indexOf("--tarball") + 1]).toMatch(/hisho\.tar\.gz$/);
    expect(s.args[s.args.indexOf("--bun") + 1]).toBe("BUN");
    expect(s.args).toContain("--only-newer");
    expect(s.args).toContain("--home"); // 家を差し替えた試験なので、setup.ts にも渡す
    expect(s.opts.stdio).toBe("inherit");
    expect(readdirSync(r.tmp)).toEqual([]);
  });
  test("setup.ts が失敗したら 1 を返す（理由は setup.ts が出している）。一時フォルダは残らない", async () => {
    const r = await drive([], { bunStatus: 3 });
    expect(r.code).toBe(1);
    expect(r.err).toContain("入れられなかった");
    expect(readdirSync(r.tmp)).toEqual([]);
  });
  test("tar.gz に install/setup.ts が無ければ「この方法では入れられない」。setup は動かさない", async () => {
    const r = await drive([], { setup: false });
    expect(r.code).toBe(1);
    expect(r.err).toContain("この方法では入れられない");
    expect(setupCall(r.calls)).toBeUndefined();
  });
  test("展開に失敗したら 1 を返し、setup は動かさない", async () => {
    const r = await drive([], { tarStatus: 1 });
    expect(r.code).toBe(1);
    expect(r.err).toContain("展開できなかった");
    expect(setupCall(r.calls)).toBeUndefined();
  });
  test("404 は「まだ版が出ていない」。つながらないときは HTTPS_PROXY を案内する", async () => {
    const a = await drive([], { download: notFound });
    expect(a.code).toBe(1);
    expect(a.err).toContain("まだ版が出ていない");
    const b = await drive([], { download: () => Promise.reject(new Error("ECONNREFUSED")) });
    expect(b.code).toBe(1);
    expect(b.err).toContain("HTTPS_PROXY");
    expect(b.err).not.toContain("まだ版が出ていない");
  });
});

describe("hisho update --to <版>", () => {
  test("手元に、名前が完全に一致する揃った版があれば、落とさず setup も動かさずに current を向け直す。悪い版の控えは外す。古い版へ戻したと言う", async () => {
    const r = await drive(["--to", "0.2.0"], { local: ["0.2.0", "0.3.0"], current: "0.3.0", bad: ["0.2.0", "0.9.9"] });
    expect(r.code).toBe(0);
    expect(r.urls).toEqual([]);
    expect(r.calls).toEqual([]);
    expect(cur(r.home)).toBe("0.2.0");
    expect(stage.readBadVersions(r.home)).toEqual(["0.9.9"]);
    expect(r.out).toContain("0.3.0 より古い版へ戻した");
  });
  test("向け直す間は update.lock を取り、終わったら外す。生きた入れ役の鍵があれば、current を動かさず悪い版の控えも触らず、setup.ts と同じ文で 1 を返す", async () => {
    const a = await drive(["--to", "0.2.0"], { local: ["0.2.0", "0.3.0"], current: "0.3.0" });
    expect(a.code).toBe(0);
    expect(existsSync(join(a.home, "update.lock"))).toBe(false);
    const r = await drive(["--to", "0.2.0"], { local: ["0.2.0", "0.3.0"], current: "0.3.0", bad: ["0.2.0"], lock: "4242" });
    expect(r.code).toBe(1);
    expect(r.err).toContain("ほかの更新が動いている（pid 4242");
    expect(cur(r.home)).toBe("0.3.0");
    expect(stage.readBadVersions(r.home)).toEqual(["0.2.0"]);
    expect(readFileSync(join(r.home, "update.lock"), "utf8")).toBe("4242"); // 他人の鍵は消さない
  });
  test("新しい版へ向けるときは「古い版」と言わない", async () => {
    const r = await drive(["--to", "0.3.0"], { local: ["0.2.0", "0.3.0"], current: "0.2.0" });
    expect(r.code).toBe(0);
    expect(r.out).not.toContain("古い版");
  });
  test("名前が完全に一致しなければ、前方一致の揃った版（0.2.0-abcd1234）があっても使わず、その版の Release を落とす。setup には --only-newer を付けない", async () => {
    const r = await drive(["--to", "0.2.0"], { local: ["0.2.0-abcd1234"], current: "0.2.0-abcd1234" });
    expect(r.code).toBe(0);
    expect(r.urls).toEqual(["https://github.com/yuma-seno/hisho/releases/download/v0.2.0/hisho.tar.gz"]);
    expect(setupCall(r.calls)!.args).not.toContain("--only-newer");
    expect(cur(r.home)).toBe("0.2.0-abcd1234"); // setup（偽）は向け直していない
  });
  test(".complete の無い版は手元にあるとみなさず、落とす", async () => {
    const r = await drive(["--to", "0.2.0"], { incomplete: ["0.2.0"] });
    expect(r.urls).toHaveLength(1);
  });
  test("ハッシュ付きの名前は、手元に無ければ落とさずに断る。手元にあれば、その名前のまま向ける", async () => {
    const a = await drive(["--to", "0.2.0-abcd1234"], { local: ["0.2.0"] });
    expect(a.code).toBe(1);
    expect(a.urls).toEqual([]);
    expect(a.err).toContain("手元に無い");
    const b = await drive(["--to", "0.2.0-abcd1234"], { local: ["0.2.0-abcd1234", "0.3.0"], current: "0.3.0" });
    expect(b.code).toBe(0);
    expect(cur(b.home)).toBe("0.2.0-abcd1234");
  });
  test("手元に無く、その版の Release も無ければ（404）「その版は無い」", async () => {
    const r = await drive(["--to", "0.0.1"], { download: notFound });
    expect(r.code).toBe(1);
    expect(r.err).toContain("その版（0.0.1）は無い");
  });
});

describe("hisho update --source <tar.gz>", () => {
  test("落とさず、手元の tar.gz で setup を動かす。--only-newer は付けない（公開前に試す口）。無いファイルは 1", async () => {
    const f = join(base, "mine.tar.gz");
    writeFileSync(f, "x");
    const r = await drive(["--source", f]);
    expect(r.code).toBe(0);
    expect(r.urls).toEqual([]);
    const s = setupCall(r.calls)!;
    expect(s.args[s.args.indexOf("--tarball") + 1]).toBe(resolve(f));
    expect(s.args).not.toContain("--only-newer");
    const m = await drive(["--source", join(base, "nothing.tar.gz")]);
    expect(m.code).toBe(1);
    expect(m.err).toContain("ファイルが無い");
  });
});
