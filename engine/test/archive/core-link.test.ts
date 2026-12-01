import "./preload.ts";
// 家の .core（核へのジャンクション）の張り直し・版のずれの判定・子の起こし方・cli の呼び先・タスクの命令の組み立て。
// 道具は関数を直接呼ぶ（親・タスクは起こさない）。一時フォルダの中だけを触る（家・タスクは本物に触らない）
import { afterEach, describe, expect, test } from "bun:test";
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, rmdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { childScript, coreDrifted, coreTarget, ensureCoreLink, exitIfDrifted, realRoot } from "../../lib/archive/lib/core-link.ts";
import { resolveScript } from "../../lib/archive/lib/resolve-script.ts";

const made: string[] = [];
const links: string[] = [];
const tmp = (p = "cl-") => { const d = mkdtempSync(join(tmpdir(), p)); made.push(d); return d; };
// 版のフォルダ（プラグインの根の代わり）。中身の目印に version.txt を置く
const ver = (name: string) => { const d = join(tmp("cl-ver-"), name); mkdirSync(d); writeFileSync(join(d, "version.txt"), name); return d; };
// ジャンクションは rmdir で外す（rm -r だと先の中身まで消える）
afterEach(() => {
  for (const l of links.splice(0)) try { rmdirSync(l); } catch {}
  for (const d of made.splice(0)) rmSync(d, { recursive: true, force: true });
});
const at = (link: string) => readFileSync(join(link, "version.txt"), "utf8");

describe("ensureCoreLink：張る・張り直す・触らない", () => {
  test("家がなければ skipped（create でなければ家を作らない）。create なら家を作って張る", () => {
    const base = tmp(), home = join(base, "home"), link = join(home, ".core"), v1 = ver("v1");
    expect(ensureCoreLink({ home, link, target: v1 })).toBe("skipped");
    expect(existsSync(home)).toBe(false);
    expect(ensureCoreLink({ home, link, target: v1, create: true })).toBe("linked");
    links.push(link);
    expect(at(link)).toBe("v1");
  });
  test("同じ版を指していれば same（何もしない）。別の版を指していれば relinked で、先の版の中身は消えない", () => {
    const home = tmp(), link = join(home, ".core"), v1 = ver("v1"), v2 = ver("v2");
    expect(ensureCoreLink({ home, link, target: v1 })).toBe("linked");
    links.push(link);
    expect(ensureCoreLink({ home, link, target: v1 })).toBe("same");
    expect(ensureCoreLink({ home, link, target: v2 })).toBe("relinked");
    expect(at(link)).toBe("v2");
    expect(existsSync(join(v1, "version.txt")), "張り直しで前の版の中身を消した").toBe(true);
  });
  test("先が消えたジャンクション（古い版が片づけられた）も張り直す", () => {
    const home = tmp(), link = join(home, ".core"), v1 = ver("v1"), v2 = ver("v2");
    ensureCoreLink({ home, link, target: v1 });
    links.push(link);
    rmSync(v1, { recursive: true });
    expect(ensureCoreLink({ home, link, target: v2 })).toBe("relinked");
    expect(at(link)).toBe("v2");
  });
  test(".core が普通のフォルダなら触らず投げる（利用者が置いたものを消さない）", () => {
    const home = tmp(), link = join(home, ".core");
    mkdirSync(link);
    writeFileSync(join(link, "mine.txt"), "x");
    expect(() => ensureCoreLink({ home, link, target: ver("v1") })).toThrow("ジャンクションでない");
    expect(lstatSync(link).isDirectory() && !lstatSync(link).isSymbolicLink()).toBe(true);
    expect(existsSync(join(link, "mine.txt"))).toBe(true);
  });
});

describe("親の版のずれ（coreDrifted・exitIfDrifted）と子のパス（childScript）", () => {
  test("coreDrifted：.core の先が自分の根と同じなら false・違う版なら true・.core が読めなければ true（古い版の親が居座らない。見回りが読める先を張って新しい親を起こす）", () => {
    const home = tmp(), link = join(home, ".core"), v1 = ver("v1"), v2 = ver("v2");
    expect(coreDrifted({ link, root: v1 }), ".core がないとき").toBe(true);
    ensureCoreLink({ home, link, target: v1 });
    links.push(link);
    expect(coreDrifted({ link, root: v1 })).toBe(false);
    expect(coreDrifted({ link, root: v2 })).toBe(true);
    expect(coreDrifted({ link, root: join(home, "nowhere") }), "自分の根が読めないとき").toBe(true);
    // 親が .core 越しに動いているとき（root が .core の中）は、同じ本物の場所として同じ版と見る
    expect(coreDrifted({ link, root: link })).toBe(false);
  });
  test("coreTarget：.core が別の版 B を指していれば自分の根（A）でなく B を返す（更新の待ちの間、古いサーバーが新しい版の親を古いと数えない）。.core が無ければ自分の根", () => {
    const home = tmp(), link = join(home, ".core"), a = ver("a"), b = ver("b");
    expect(coreTarget({ link, root: a }), ".core がないとき").toBe(realpathSync(a));
    expect(coreTarget({ link }), "root も省略したときは本物の自分の根").toBe(realRoot());
    ensureCoreLink({ home, link, target: a });
    links.push(link);
    expect(coreTarget({ link, root: a })).toBe(realpathSync(a));
    ensureCoreLink({ home, link, target: b });
    expect(coreTarget({ link, root: a }), "更新で .core が B へ向き直ったあと").toBe(realpathSync(b));
  });
  test("exitIfDrifted：ずれていれば子を止めてから終わる（止める→終わるの順・終わりの番号 0）。ずれていなければ何もしない", () => {
    const calls: string[] = [];
    const o = (drifted: boolean) => ({ drifted: () => drifted, stop: () => void calls.push("stop"), log: () => void calls.push("log"), exit: (c: number) => void calls.push(`exit${c}`) });
    expect(exitIfDrifted(o(false))).toBe(false);
    expect(calls).toEqual([]);
    expect(exitIfDrifted(o(true))).toBe(true);
    expect(calls).toEqual(["log", "stop", "exit0"]);
  });
  test("exitIfDrifted：子を止める途中で投げても、終わる（親が居座って .core を取り合わない）", () => {
    const calls: string[] = [];
    exitIfDrifted({ drifted: () => true, stop: () => { throw new Error("失敗"); }, log: (s) => calls.push(s), exit: (c) => calls.push(`exit${c}`) });
    expect(calls.at(-1)).toBe("exit0");
    expect(calls.some((s) => s.includes("失敗"))).toBe(true);
  });
  test("childScript：.core が使えれば <.core>/<script>（子は .core 越し）。使えなければ自分の根のもの", () => {
    const home = tmp(), link = join(home, ".core"), v1 = ver("v1");
    expect(childScript("collector.ts", { link, root: v1 })).toBe(join(v1, "collector.ts"));
    ensureCoreLink({ home, link, target: v1 });
    links.push(link);
    expect(childScript("collector.ts", { link, root: v1 })).toBe(join(link, "collector.ts"));
    expect(realpathSync(childScript("", { link, root: v1 }))).toBe(realpathSync(v1));
  });
});

describe("cli の呼び先（resolveScript）", () => {
  const mkRoot = () => { const d = tmp("cl-root-"); for (const sub of ["bin", "daemon"]) mkdirSync(join(d, sub)); for (const f of ["bin/health.ts", "bin/notify.ts", "bin/search.ts", "bin/cli.ts", "daemon/supervise.ts", "daemon/ws-leak.ts"]) writeFileSync(join(d, f), ""); return d; };
  const adapters = async () => [{ name: "x", scripts: { "x-tool": "/abs/x-tool.ts" } } as any];
  test("利用者が打てる名前（health・image・login・supervise・ws-leak）は bin/ か daemon/ の <名前>.ts を返す（bin が先）", async () => { const root = mkRoot();
    expect(await resolveScript("health", { root, adapters })).toEqual({ script: join(root, "bin", "health.ts") });
    expect(await resolveScript("supervise", { root, adapters })).toEqual({ script: join(root, "daemon", "supervise.ts") });
    expect(await resolveScript("ws-leak", { root, adapters })).toEqual({ script: join(root, "daemon", "ws-leak.ts") });
    writeFileSync(join(root, "daemon", "health.ts"), ""); // 同じ名前なら bin が先
    expect(await resolveScript("health", { root, adapters })).toEqual({ script: join(root, "bin", "health.ts") });
  });
  test("内部のスクリプト（notify・search・cli）と名前の形が違うもの（パスの断片）は呼ばせない。部品のスクリプト（Adapter.scripts）は返す", async () => { const root = mkRoot();
    for (const n of ["notify", "search", "cli", "../health"]) {
      const r = await resolveScript(n, { root, adapters });
      expect("script" in r, n + " を呼ばせた").toBe(false);
    }
    expect(await resolveScript("x-tool", { root, adapters })).toEqual({ script: "/abs/x-tool.ts" });
  });
  test("どれでもなければ、呼べる名前（公開のものと部品のもの）を並べて返す", async () => { const root = mkRoot();
    expect(await resolveScript("nothing", { root, adapters })).toEqual({ names: ["health", "image", "login", "supervise", "ws-leak", "x-tool"] });
  });
});
