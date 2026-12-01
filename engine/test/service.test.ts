// service.ts：読み込んだだけでは何も起きない（別のプロセスで読み込んで確かめる）。動かす前の仕度（ポートの決め方・data/ を作る）
import "./preload.ts";
import { afterAll, expect, test } from "bun:test";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { TAG_ENV } from "../lib/os/proc.ts";
import { childEnv, portOf, setup } from "../lib/boot/service.ts";

const root = mkdtempSync(join(tmpdir(), "aw-service-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

test("読み込んだだけでは、ワークスペースの data/ を作らない", () => {
  const ws = join(root, "ws");
  const r = Bun.spawnSync([process.execPath, "-e", `const m = await import(${JSON.stringify(join(import.meta.dir, "..", "lib", "boot", "service.ts"))}); console.log(typeof m.runCommand);`], {
    env: { ...process.env, HISHO_WORKSPACE: ws },
    stdout: "pipe",
    stderr: "pipe",
    windowsHide: true,
  });
  expect(r.stderr.toString()).toBe("");
  expect(r.stdout.toString().trim()).toBe("function");
  expect(existsSync(join(ws, "data"))).toBe(false);
  expect(existsSync(ws)).toBe(false);
});

test("起こすサーバーの環境変数：会話の印（TAG_ENV）と、Claude Code が親から引き継いだ変数を外し、ほかと利用者が決めたものは残す", () => {
  const out = childEnv({ [TAG_ENV]: "S/alice", CLAUDECODE: "1", CLAUDE_CODE_ENTRYPOINT: "x", VSCODE_PID: "3", CLAUDE_CODE_GIT_BASH_PATH: "/git/bash", PATH: "/bin", CLAUDE_CONFIG_DIR: "/c" });
  expect(out).toEqual({ CLAUDE_CODE_GIT_BASH_PATH: "/git/bash", PATH: "/bin", CLAUDE_CONFIG_DIR: "/c" });
  expect(TAG_ENV in out).toBe(false);
  expect(Object.keys(childEnv({ UNSET: undefined, KEPT: "1" }))).toEqual(["KEPT"]); // 値のない変数は、キーごと残さない
});

test("ポート：--port（--port=も）が先。なければ設定の port（--port がある間は設定を読まない）", () => {
  let read = 0;
  const cfg = () => (read++, 8801);
  expect(portOf(["start", "--port", "9000"], cfg)).toBe(9000);
  expect(portOf(["start", "--port=9001"], cfg)).toBe(9001);
  expect(read).toBe(0);
  expect(portOf(["start"], cfg)).toBe(8801);
  expect(read).toBe(1);
});

test("仕度：ポートを決め、data/ を（無ければ・深くても）作る。作ってあっても失敗しない", () => {
  const data = join(root, "x", "y", "data");
  expect(setup(["run", "--port", "9002"], data, () => 1)).toBe(9002);
  expect(existsSync(data)).toBe(true);
  expect(setup(["run"], data, () => 8803)).toBe(8803);
});
