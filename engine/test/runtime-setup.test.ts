// hisho init が、選んだ実行体（秘書の runtime:）に対してする設定（boot/runtime-setup.ts）の試験。一時フォルダの中だけで動かす
// メモリの置き場所を実行体に教える口があるのは claude-code だけ（.claude/settings.local.json）。codex・antigravity には何もしない
import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setupRuntimeMemory } from "../lib/boot/runtime-setup.ts";

const root = mkdtempSync(join(tmpdir(), "aw-runtime-setup-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

describe("実行体ごとの init の設定（runtime-setup.ts）", () => {
  test("claude-code：ワークスペースのメモリの置き場所を .claude/settings.local.json に書き、したことを文で返す", () => {
    const ws = join(root, "claude");
    const out = setupRuntimeMemory(ws, "claude-code", { CLAUDE_CONFIG_DIR: join(root, "claude-home") });
    expect(JSON.parse(readFileSync(join(ws, ".claude", "settings.local.json"), "utf8")).autoMemoryDirectory).toBe(join(ws, "memory"));
    expect(out.join("\n")).toContain("メモリの置き場所を設定した");
  });

  test("codex・antigravity：教える口が無いので、何も書かず、何も言わない（claude-code の設定を作らない）", () => {
    for (const runtime of ["codex", "antigravity"]) {
      const ws = join(root, runtime);
      expect(setupRuntimeMemory(ws, runtime, {})).toEqual([]);
      expect(existsSync(join(ws, ".claude")), runtime).toBe(false);
      expect(existsSync(join(ws, "data")), runtime).toBe(false);
      expect(existsSync(join(ws, "memory")), runtime).toBe(false);
    }
  });
});
