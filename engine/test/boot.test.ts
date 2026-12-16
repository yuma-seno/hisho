// boot 層（自分を起こす命令・プロセスの印の範囲）と、層の import の向き。偽物の kill・環境変数の写しだけで、何も起こさない
import "./preload.ts";
import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import { currentCommandFor, selfCommand } from "../lib/boot/self-cmd.ts";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { SCOPE, killWorkspace, processHost } from "../lib/boot/os-host.ts";
import { RUNTIME_ENV_RULES, cleanEnv } from "../lib/boot/env.ts";
import { TAG_ENV, inScope, tagOf } from "../lib/os/proc.ts";

describe("自分を起こす命令（boot/self-cmd.ts）", () => {
  test("ソースから動かすときは、実行体の次が engine/main.ts（あるファイル）", () => {
    const [exe, main] = selfCommand();
    expect(exe).toBe(process.execPath);
    expect(basename(main)).toBe("main.ts");
    expect(basename(dirname(main))).toBe("engine");
    expect(existsSync(main)).toBe(true);
  });
  test("引数は、その後ろに並ぶ", () => {
    expect(selfCommand("supervise", "--port", "1").slice(2)).toEqual(["supervise", "--port", "1"]);
  });
});

describe("版で変わらない命令（currentCommand。自動起動の登録に使う）", () => {
  const home = mkdtempSync(join(tmpdir(), "cc-test-"));
  mkdirSync(join(home, "versions", "1.0.0"), { recursive: true });
  const exe = process.platform === "win32" ? "bun.exe" : "bun";
  test("版の写しから動いているときは、<家>/current の bun と engine/main.ts（版のパスにしない）", () => {
    const cmd = currentCommandFor(home, join(home, "versions", "1.0.0"));
    expect(cmd("start", "--workspace", "W")).toEqual([join(home, "current", "bin", exe), join(home, "current", "engine", "main.ts"), "start", "--workspace", "W"]);
  });
  test("版の写しの外（リポジトリから動かすとき）は selfCommand に戻る", () => {
    expect(currentCommandFor(home, join(import.meta.dir, "..", ".."))("start")).toEqual(selfCommand("start"));
    expect(currentCommandFor(join(home, "nothing"), join(home, "versions", "1.0.0"))("start")).toEqual(selfCommand("start"));
  });
  test("後始末", () => rmSync(home, { recursive: true, force: true }));
});

describe("プロセスの印の範囲（boot/os-host.ts）", () => {
  test("会話に付ける印（tagEnv）の範囲は、killWorkspace が止める範囲（SCOPE）と同じ", () => {
    let killed: string | undefined;
    killWorkspace((scope) => (killed = scope));
    expect(killed).toBe(SCOPE);
    const tag = processHost.tagEnv("alice")[TAG_ENV];
    expect(tag).toBe(tagOf(SCOPE, "alice"));
    expect(inScope(killed!, tag)).toBe(true); // 止める範囲に、付けた印が入る
  });
  test("範囲の判定：別の範囲の印・範囲の頭だけが同じ印は入らない", () => {
    expect(inScope("abc", tagOf("abc", "x"))).toBe(true);
    expect(inScope("abc", tagOf("abd", "x"))).toBe(false);
    expect(inScope("abc", "abcd/x")).toBe(false);
  });
});

describe("サーバーを起こす環境変数（boot/env.ts）", () => {
  test("規則は実行体ごと。親から引き継いだ変数を外す規則を持つのは claude-code だけで、codex・antigravity は持たない", () => {
    expect(Object.keys(RUNTIME_ENV_RULES).sort()).toEqual(["antigravity", "claude-code", "codex"]);
    expect(RUNTIME_ENV_RULES["claude-code"]).toHaveLength(1);
    expect(RUNTIME_ENV_RULES.codex).toEqual([]);
    expect(RUNTIME_ENV_RULES.antigravity).toEqual([]);
  });
  test("サーバーの環境変数は、全実行体の規則の和で外す（規則を持つのは claude-code だけなので、今はその分だけ）", () => {
    expect(cleanEnv({ CLAUDECODE: "1", CLAUDE_AGENT_SDK_VERSION: "1", CLAUDE_CODE_USE_BEDROCK: "1", PATH: "/bin" })).toEqual({ CLAUDE_CODE_USE_BEDROCK: "1", PATH: "/bin" });
  });
});

// ---------------- 層の import の向き ----------------
// lib/ 直下の層（core・os・remind・adapters・mcp・app・archive・web・boot）が、どの層を読んでよいか。表にない向きは禁止（docs/dev/design.md の層の図と同じ）。
//   core               core だけ
//   os                 os と core/util.ts（置き場所・実行体の命令・画面のファイルは引数で受ける）
//   adapters/<実行体>   core・mcp と自分のフォルダ
//   mcp                core だけ（道具の中継。実行体から道具を渡す端点と橋で、core の ToolDef を外のプロセスに見せる）
//   remind             os・remind と core/form.ts（データの形の番号の判定だけ。lib のほかの部品は読まない。node:fs だけ読む）（リマインドの表と見回りの中身。届け先・知らせ・時刻は引数で受ける）
//   archive            archive と core/form.ts（同じ）だけ（チャットの保存庫。OS の呼び出しも自分の lib/os で持つ）
//   app                core・os・remind・app・archive（adapters・boot・web は読まない。web は下の既知の負債だけ）
//   web                core・app・web
//   boot               全部（組み立て・入口。boot を読んでよいのは boot だけ）
const LIB = join(import.meta.dir, "..", "lib");
const ts = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? ts(p) : p.endsWith(".ts") ? [p] : [];
  });
// 相対 import（static・dynamic・再公開）の行き先の絶対パス
const importsOf = (file: string) =>
  [...readFileSync(file, "utf8").matchAll(/(?:from|import)\s*\(?\s*["'](\.\.?\/[^"']+)["']/g)].map((m) => resolve(dirname(file), m[1]));
const rel = (p: string) => relative(LIB, p).split(sep).join("/");

// 層の名前（adapters は実行体ごとに別の層）
const layerOf = (r: string) => {
  const [a, b] = r.split("/");
  return a === "adapters" ? `adapters/${b}` : a;
};
// 読んでよい先（from の層 → to の相対パスが許されるか）
const ALLOWED: Record<string, (to: string) => boolean> = {
  core: (to) => layerOf(to) === "core",
  os: (to) => layerOf(to) === "os" || to === "core/util.ts",
  mcp: (to) => layerOf(to) === "core",
  acp: (to) => ["core", "mcp", "acp"].includes(layerOf(to)),
  remind: (to) => ["os", "remind"].includes(layerOf(to)) || to === "core/form.ts",
  archive: (to) => layerOf(to) === "archive" || to === "core/form.ts",
  app: (to) => ["core", "os", "remind", "app", "archive"].includes(layerOf(to)),
  web: (to) => ["core", "app", "web"].includes(layerOf(to)),
  boot: () => true,
};
const allowed = (from: string, to: string) => (from.startsWith("adapters/") ? ["core", "mcp", "acp", layerOf(from)].includes(layerOf(to)) : ALLOWED[layerOf(from)](to));

// 既知の負債（直す段取りは docs の arch-review の B1・B2・C1）。直したらここからも消す（古い項目があると下の試験が落ちる）
const DEBT = [
  "app/session.ts → web/hub.ts",
  "app/session.ts → web/push-notifier.ts",
  "app/tool-context.ts → web/hub.ts",
  "app/tool-context.ts → web/push-notifier.ts",
  "app/desk-instance.ts → web/hub.ts",
  "app/desk-instance.ts → adapters/files/desk-store.ts",
];

// lib/ の外（public/js/protocol.js など）への import は層の決まりの外
const edges = ts(LIB).flatMap((f) => importsOf(f).map((t) => ({ from: rel(f), to: rel(t) }))).filter((e) => !e.to.startsWith("../"));

describe("層の import の向き", () => {
  test("lib/ 直下は層のフォルダだけ（平らなファイルを残さない）", () => {
    expect(readdirSync(LIB).filter((n) => !statSync(join(LIB, n)).isDirectory())).toEqual([]);
    expect(readdirSync(LIB).sort()).toEqual(["acp", "adapters", "app", "archive", "boot", "core", "mcp", "os", "remind", "web"]);
  });
  test("どの import も、表で許された向きか、既知の負債のどちらか", () => {
    const bad = edges.filter((e) => !allowed(e.from, e.to) && !DEBT.includes(`${e.from} → ${e.to}`)).map((e) => `${e.from} → ${e.to}`);
    expect(bad).toEqual([]);
  });
  test("既知の負債の一覧に、もう残っていないものがない（直したら一覧から消す）", () => {
    const live = new Set(edges.map((e) => `${e.from} → ${e.to}`));
    expect(DEBT.filter((d) => !live.has(d))).toEqual([]);
    // 負債は、表で許されない向きのものだけ（許される向きは一覧に置かない）
    expect(DEBT.filter((d) => { const [f, t] = d.split(" → "); return allowed(f, t); })).toEqual([]);
  });
  test("実行体（adapters/claude-code）を読むのは boot だけ", () => {
    const hits = edges.filter((e) => e.to.startsWith("adapters/claude-code/") && layerOf(e.from) !== "adapters/claude-code" && layerOf(e.from) !== "boot");
    expect(hits).toEqual([]);
  });
});
