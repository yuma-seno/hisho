// Claude Code の実行体の決め方（lib/adapters/claude-code/claude-path.ts）の試験：偽の .cmd shim（npm が作る形）と偽の exe を一時フォルダに置いて、関数を直接呼ぶ
import { afterAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { findClaude, resolveShim } from "../lib/adapters/claude-code/claude-path.ts";

const root = mkdtempSync(join(tmpdir(), "aw-claude-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const put = (rel: string, text = "x") => {
  const f = join(root, rel);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, text);
  return f;
};
const win = process.platform === "win32";
const envOf = (...dirs: string[]) => ({ Path: dirs.map((d) => join(root, d)).join(win ? ";" : ":") });

// npm が作る shim の形。pkg は shim のフォルダからの相対（/ 区切りで渡す）
const nodeShim = (pkg: string) =>
  [
    "@ECHO off",
    "GOTO start",
    ":find_dp0",
    "SET dp0=%~dp0",
    "EXIT /b",
    ":start",
    "SETLOCAL",
    "CALL :find_dp0",
    "",
    'IF EXIST "%dp0%\\node.exe" (',
    '  SET "_prog=%dp0%\\node.exe"',
    ") ELSE (",
    '  SET "_prog=node"',
    "  SET PATHEXT=%PATHEXT:;.JS;=;%",
    ")",
    "",
    `endLocal & goto #_undefined_# 2>NUL || title %COMSPEC% & "%_prog%"  "%dp0%\\${pkg.replaceAll("/", "\\")}" %*`,
    "",
  ].join("\r\n"); // cli.js を node で動かす形
const exeShim = (pkg: string) => ["@ECHO off", "SETLOCAL", "CALL :find_dp0", "", `endLocal & goto #_undefined_# 2>NUL || title %COMSPEC% & "%dp0%\\${pkg.replaceAll("/", "\\")}"   %*`, ""].join("\r\n"); // 本体の exe を直接呼ぶ形

describe.skipIf(!win)("Windows：claude.exe を先に、無ければ .cmd の shim から本体を引く", () => {
  test("同じフォルダに claude.exe と claude.cmd があれば exe", () => {
    put("a/claude.exe");
    put("a/claude.cmd", nodeShim("node_modules/pkg/cli.js"));
    expect(findClaude(envOf("a"), "win32")).toEqual({ ok: true, launch: { path: join(root, "a", "claude.exe") } });
  });
  test("npm の shim（cli.js を node で動かす形）：cli.js を本体にし、PATH の node を実行役にする", () => {
    put("b/claude.cmd", nodeShim("node_modules/@anthropic-ai/claude-code/cli.js"));
    put("b/node_modules/@anthropic-ai/claude-code/cli.js");
    put("nodebin/node.exe");
    const r = findClaude(envOf("b", "nodebin"), "win32");
    expect(r).toEqual({ ok: true, launch: { path: join(root, "b", "node_modules", "@anthropic-ai", "claude-code", "cli.js"), node: join(root, "nodebin", "node.exe") } });
  });
  test("shim のフォルダに node.exe があればそれを使う。node が無ければ、何をすればよいかが分かる文で止まる", () => {
    put("c/claude.cmd", nodeShim("node_modules/pkg/cli.js"));
    put("c/node_modules/pkg/cli.js");
    expect(findClaude(envOf("c"), "win32")).toMatchObject({ ok: false, message: expect.stringContaining("node が PATH に見つからない") });
    put("c/node.exe");
    expect(findClaude(envOf("c"), "win32")).toEqual({ ok: true, launch: { path: join(root, "c", "node_modules", "pkg", "cli.js"), node: join(root, "c", "node.exe") } });
  });
  test("shim が本体の exe を直接呼ぶ形なら、その exe（node は要らない）", () => {
    put("d/claude.cmd", exeShim("node_modules/@anthropic-ai/claude-code/bin/claude.exe"));
    put("d/node_modules/@anthropic-ai/claude-code/bin/claude.exe");
    expect(findClaude(envOf("d"), "win32")).toEqual({ ok: true, launch: { path: join(root, "d", "node_modules", "@anthropic-ai", "claude-code", "bin", "claude.exe") } });
  });
  test("本体が引けない shim は、バッチは起こせないと伝えて止まる（.cmd をそのまま返さない）", () => {
    put("e/claude.cmd", nodeShim("node_modules/gone/cli.js"));
    const r = findClaude(envOf("e"), "win32");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toContain("HISHO_CLAUDE");
    put("f/claude.cmd", "@echo hi\r\n");
    expect(findClaude(envOf("f"), "win32").ok).toBe(false);
  });
  test("PATH の前のフォルダにあるものが勝つ（フォルダごとに exe → cmd の順）", () => {
    put("g1/claude.cmd", nodeShim("node_modules/pkg/cli.js"));
    put("g1/node_modules/pkg/cli.js");
    put("g1/node.exe");
    put("g2/claude.exe");
    expect(findClaude(envOf("g1", "g2"), "win32")).toMatchObject({ ok: true, launch: { node: join(root, "g1", "node.exe") } });
    expect(findClaude(envOf("g2", "g1"), "win32")).toEqual({ ok: true, launch: { path: join(root, "g2", "claude.exe") } });
  });
  test("HISHO_CLAUDE：.cmd のパス・cli.js・実在しないパス", () => {
    const cmd = join(root, "d", "claude.cmd");
    expect(findClaude({ ...envOf("nodebin"), HISHO_CLAUDE: cmd }, "win32")).toEqual({ ok: true, launch: { path: join(root, "d", "node_modules", "@anthropic-ai", "claude-code", "bin", "claude.exe") } });
    const js = put("h/cli.js");
    expect(findClaude({ ...envOf("nodebin"), HISHO_CLAUDE: js }, "win32")).toEqual({ ok: true, launch: { path: js, node: join(root, "nodebin", "node.exe") } });
    expect(findClaude({ ...envOf("nodebin"), HISHO_CLAUDE: join(root, "none", "claude.exe") }, "win32")).toMatchObject({ ok: false, message: expect.stringContaining("HISHO_CLAUDE") });
  });
  test("resolveShim：node.exe の行は本体にしない", () => {
    put("i/claude.cmd", nodeShim("node_modules/pkg/cli.js"));
    put("i/node.exe");
    put("i/node_modules/pkg/cli.js");
    expect(resolveShim(join(root, "i", "claude.cmd"), "win32")?.target).toBe(join(root, "i", "node_modules", "pkg", "cli.js"));
  });
});

test("PATH に claude が無ければ、入れ方か HISHO_CLAUDE を伝えて止まる", () => {
  const r = findClaude(envOf("none"), process.platform);
  expect(r.ok).toBe(false);
  if (!r.ok) expect(r.message).toMatch(/HISHO_CLAUDE/);
});
