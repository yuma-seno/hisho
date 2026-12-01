import "./preload.ts";
// 取り込み口の登録（adapters/registry.ts）。プラグインの部品（同梱）とワークスペースの部品（receivers/adapters/）を読み込み、設定に書いたものだけが動く
import { describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadAdapterDir, loadAdapters, mergeAdapters, readerSources } from "../../lib/archive/adapters/registry.ts";
import { buildSources, readerDeps } from "../../lib/archive/lib/sources.ts";
import type { Settings } from "../../lib/archive/lib/paths.ts";
import type { Adapter, ReadError, Source } from "../../lib/archive/lib/source.ts";
import { ADAPTERS, tempDb } from "./fake.ts";

const base = { userName: "山田", nameRe: "山田" };
// 組み立てに失敗した読む先は、全体を投げず、読むたびに設定の誤り（ReadError config）を返す読む先になる。その理由の文
const detailOf = async (sources: Source[]) => ((await sources[0]!.readRound(new AbortController().signal).then(() => null, (e) => e)) as ReadError).detail;
const build = (sources: Settings["sources"], adapters: Adapter[] = ADAPTERS, errors: { dir: string; error: string }[] = []) => buildSources({ ...base, sources }, adapters, readerDeps(tempDb(), { ...base, sources }), errors);

// 部品のフォルダ（<dir>/<名前>/index.ts）を一時フォルダに作る。index.ts の中身は body（核を import しない、単独で読める形）
function partsDir(parts: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), "chat-archive-parts-"));
  for (const [name, body] of Object.entries(parts)) {
    mkdirSync(join(dir, name));
    writeFileSync(join(dir, name, "index.ts"), body);
  }
  return dir;
}
const adapterSrc = (name: string, tag: string) => `export default { name: ${JSON.stringify(name)}, tag: ${JSON.stringify(tag)}, create: () => ({ key: "k", tag: ${JSON.stringify(tag)} }) };`;

describe("登録", () => {
  test("プラグインに入っている部品は GitHub と WebSocket の見本だけ（それ以外はワークスペースの部品）", () => {
    expect(ADAPTERS.map((a) => a.name)).toEqual(["github", "websocket"]);
  });
  test("設定に書いた読む先だけが作られる", () => {
    expect(build({ gh: { label: "GitHub", adapter: "github" } }).map((s) => [s.key, s.label])).toEqual([["gh", "GitHub"]]);
  });
  test("adapter を省いた読む先は、あるものを挙げて設定の誤りになる（既定の部品はない。ほかの読む先は作られる）", async () => {
    const built = build({ x: { label: "x" } as never, gh: { label: "GitHub", adapter: "github" } });
    expect(built.map((s) => s.key)).toEqual(["x", "gh"]);
    expect(await detailOf(built)).toMatch(/adapter がない（あるのは github・websocket）/);
  });
  test("登録されていない adapter は、あるものを挙げて設定の誤りになる", async () => {
    expect(await detailOf(build({ x: { label: "x", adapter: "nothing" } }))).toMatch(/github/);
  });
});

describe("部品のフォルダ（<置き場所>/<名前>/index.ts）の読み込み", () => {
  test("フォルダの index.ts を名前順に読み込み、配列の export は複数の部品として入る", async () => {
    const dir = partsDir({
      b: adapterSrc("part-b", "b"),
      a: `export default [{ name: "part-a1", create: () => ({}) }, { name: "part-a2", create: () => ({}) }];`,
    });
    expect((await loadAdapterDir(dir)).map((a) => a.name)).toEqual(["part-a1", "part-a2", "part-b"]);
  });
  test("フォルダがなければ空。index.ts のないフォルダは飛ばす", async () => {
    expect(await loadAdapterDir(join(tmpdir(), "chat-archive-no-such-dir"))).toEqual([]);
    const dir = mkdtempSync(join(tmpdir(), "chat-archive-parts-"));
    mkdirSync(join(dir, "empty"));
    expect(await loadAdapterDir(dir)).toEqual([]);
  });
  test("読み込めない部品・形の違う部品は一覧に入れず、理由を残す（ほかの部品は読み込む）", async () => {
    const errs: { dir: string; error: string }[] = [];
    const dir = partsDir({ broken: `throw new Error("壊れている");`, shape: `export default { name: "x" };`, ok: adapterSrc("part-ok", "ok") });
    expect((await loadAdapterDir(dir, errs)).map((a) => a.name)).toEqual(["part-ok"]);
    expect(errs.length).toBe(2);
    expect(errs.some((e) => e.dir.endsWith("broken") && e.error.includes("壊れている"))).toBe(true);
    expect(errs.some((e) => e.dir.endsWith("shape"))).toBe(true);
  });
  test("同じ名前ならワークスペースの部品が勝ち、並びは最初の位置のまま。ワークスペースにだけある部品は足される", async () => {
    const plugin = await loadAdapterDir(partsDir({ github: adapterSrc("github", "プラグイン"), other: adapterSrc("other", "プラグイン") }));
    const ws = await loadAdapterDir(partsDir({ github: adapterSrc("github", "ワークスペース"), extra: adapterSrc("extra", "ワークスペース") }));
    const merged = mergeAdapters(plugin, ws);
    expect(merged.map((a) => a.name)).toEqual(["github", "other", "extra"]);
    expect(merged.map((a) => (a as unknown as { tag: string }).tag)).toEqual(["ワークスペース", "プラグイン", "ワークスペース"]);
  });
  test("ワークスペースの部品が読み込めなかったとき、その部品を指す設定は理由つきの設定の誤りになる", async () => {
    const errs: { dir: string; error: string }[] = [];
    await loadAdapterDir(partsDir({ chat: `throw new Error("核の版が合わない");` }), errs);
    expect(await detailOf(build({ t: { label: "t", adapter: "chat" } }, ADAPTERS, errs))).toMatch(/核の版が合わない/);
  });
});

describe("起動時の読み込み（loadAdapters：呼んだときだけ読む。import では読まない）", () => {
  test("プラグインの部品にワークスペースの部品が足され、同名はワークスペースが勝つ。読めなかった部品の理由は errors に返る", async () => {
    const pluginDir = partsDir({ github: adapterSrc("github", "プラグイン"), other: adapterSrc("other", "プラグイン") });
    const wsDir = partsDir({ github: adapterSrc("github", "ワークスペース"), extra: adapterSrc("extra", "ワークスペース"), broken: `throw new Error("壊れている");` });
    const got = await loadAdapters([pluginDir, wsDir]);
    expect(got.adapters.map((a) => a.name)).toEqual(["github", "other", "extra"]);
    expect(got.adapters.map((a) => (a as unknown as { tag: string }).tag)).toEqual(["ワークスペース", "プラグイン", "ワークスペース"]);
    expect(got.errors.length).toBe(1);
    expect(got.errors[0]!.dir.endsWith("broken")).toBe(true);
  });
  test("呼ぶたびに読み直し、前の呼び出しの errors を引きずらない", async () => {
    const bad = partsDir({ broken: `throw new Error("壊れている");` });
    expect((await loadAdapters([bad])).errors.length).toBe(1);
    expect((await loadAdapters([bad])).errors.length).toBe(1);
    expect((await loadAdapters([partsDir({})])).errors).toEqual([]);
  });
  test("readerSources は読み込んだ一覧と errors で読む先を作る（errors は設定の誤りの文に入る）", async () => {
    const loaded = await loadAdapters([partsDir({ chat: `throw new Error("核の版が合わない");` })]);
    const settings = { ...base, sources: { t: { label: "t", adapter: "chat" } } };
    expect(await detailOf(readerSources(loaded, tempDb(), settings))).toMatch(/核の版が合わない/);
  });
});

// 置き場所を決めて読む（dirs を渡さない既定の読み方）。hisho の家の記録（config.json の workspace）だけを見る：--workspace・HISHO_WORKSPACE・家の adapters/ は見ない
describe("既定の読み込み（loadAdapters()）：同梱と、記録のワークスペースの receivers/adapters/", () => {
  const mk = (p: string) => mkdtempSync(join(tmpdir(), p));
  // 疑似の hisho の家と、その記録のワークスペース。env は loadAdapters の第 2 引数で渡す（本物の環境変数は触らない）
  function world(parts: Record<string, string>, record = true) {
    const local = mk("reg-local-"), ws = mk("reg-ws-");
    for (const [name, body] of Object.entries(parts)) {
      mkdirSync(join(ws, "receivers", "adapters", name), { recursive: true });
      writeFileSync(join(ws, "receivers", "adapters", name, "index.ts"), body);
    }
    if (record) { mkdirSync(join(local, "hisho"), { recursive: true }); writeFileSync(join(local, "hisho", "config.json"), JSON.stringify({ workspace: ws })); }
    return { local, ws, env: { LOCALAPPDATA: local, XDG_DATA_HOME: local } };
  }
  test("同梱の github・websocket のあとにワークスペースの部品が足され、同名は同梱でなくワークスペースが勝つ。起動の行に数が出る", async () => {
    const w = world({ chat: adapterSrc("chat", "ws"), github: adapterSrc("github", "ワークスペースの github") });
    const got = await loadAdapters(undefined, w.env);
    expect(got.adapters.map((a) => a.name)).toEqual(["github", "websocket", "chat"]);
    expect((got.adapters[0] as unknown as { tag?: string }).tag).toBe("ワークスペースの github");
    expect(got.line).toContain("部品：同梱 2・ワークスペース 2");
    expect(got.errors).toEqual([]);
  });
  test("記録がなければ同梱だけ。記録のない PC で、環境変数のワークスペースは読まない", async () => {
    const w = world({ chat: adapterSrc("chat", "ws") }, false);
    const got = await loadAdapters(undefined, { ...w.env, HISHO_WORKSPACE: w.ws });
    expect(got.adapters.map((a) => a.name)).toEqual(["github", "websocket"]);
    expect(got.line).toContain("ワークスペースの記録なし");
  });
  test("記録と環境変数が食い違えば記録が勝つ", async () => {
    const w = world({ chat: adapterSrc("chat", "記録") });
    const other = world({ other: adapterSrc("other", "環境変数") }, false);
    const got = await loadAdapters(undefined, { ...w.env, HISHO_WORKSPACE: other.ws });
    expect(got.adapters.map((a) => a.name)).toEqual(["github", "websocket", "chat"]);
  });
  test("家（<家>/adapters/）に置いた古い場所の部品は、もう読まない（読んだ置き場所にも出ない）", async () => {
    const w = world({});
    const homeAdapters = join(w.local, "hisho", "chat-archive", "adapters", "old");
    mkdirSync(homeAdapters, { recursive: true });
    writeFileSync(join(homeAdapters, "index.ts"), adapterSrc("old", "家"));
    const got = await loadAdapters(undefined, { ...w.env, CHAT_ARCHIVE_HOME: join(w.local, "hisho", "chat-archive") });
    expect(got.adapters.map((a) => a.name)).toEqual(["github", "websocket"]);
    expect((got.dirs ?? []).some((d) => d.includes(join("chat-archive", "adapters")))).toBe(false);
  });
  test("読めなかった部品の理由は errors に返り、起動の行に数が出る。設定がそれを指せば、読んだ置き場所つきの設定の誤りになる", async () => {
    const w = world({ chat: `throw new Error("核の版が合わない");` });
    const got = await loadAdapters(undefined, w.env);
    expect(got.errors.length).toBe(1);
    expect(got.line).toContain("読めなかったもの 1");
    const settings = { ...base, sources: { t: { label: "t", adapter: "chat" } } };
    expect(await detailOf(readerSources(got, tempDb(), settings))).toMatch(/核の版が合わない/);
    const none = await loadAdapters(undefined, world({}).env);
    expect(await detailOf(readerSources(none, tempDb(), settings))).toMatch(/読んだ置き場所：.*receivers/);
  });
  test(".core が普通のフォルダなら、ワークスペースの部品は読まず、理由を errors に返す。ジャンクションでも無くても、同梱は読む", async () => {
    const w = world({ chat: adapterSrc("chat", "ws") });
    mkdirSync(join(w.ws, "receivers", ".core"));
    const got = await loadAdapters(undefined, w.env);
    expect(got.adapters.map((a) => a.name)).toEqual(["github", "websocket"]);
    expect(got.errors.length).toBe(1);
    expect(got.errors[0]!.error).toContain("ジャンクションでない");
    expect(dirname(got.errors[0]!.dir).endsWith("receivers")).toBe(true);
  });
  test(".core がまだない（サーバーが張る前）ことで部品が落ちたら、理由に張られるまで待つ案内が付く", async () => {
    const w = world({ chat: `import "../../.core/adapters/api.ts";` });
    const got = await loadAdapters(undefined, w.env);
    expect(got.errors.length).toBe(1);
    expect(got.errors[0]!.error).toContain("receivers/.core がまだない");
  });
});
