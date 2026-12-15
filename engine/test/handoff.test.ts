// 置き場所・OS の口の受け渡しと共通トランスクリプトストア（core/transcript.ts + claudeProfile）の試験。
import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { AgentApp } from "@agentclientprotocol/sdk/unstable";
import { claudeDir, projectDirName, projectName, transcriptPathOf } from "../lib/adapters/claude-code/claude-home.ts";
import { claudeDriver, claudeProfile } from "../lib/adapters/claude-code/driver.ts";
import { cleanEnv } from "../lib/adapters/claude-code/env.ts";
import { appendEntry, transcriptIn } from "../lib/core/transcript.ts";
import type { LaunchSpec, ProcessHost, RuntimeHost } from "../lib/core/ports.ts";
import { TAG_ENV, tagOf, untagged } from "../lib/os/proc.ts";

const NO_CLAUDE = () => ({ ok: false as const, message: "試験" });
const root = mkdtempSync(join(tmpdir(), "aw-handoff-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

describe("Claude Code の置き場所（claude-home.ts）", () => {
  test("会話ファイルは <置き場所>/projects/<ルートの英数字以外を - にした名前>/<会話 ID>.jsonl", () => {
    expect(transcriptPathOf("/h/.claude", "/a/b-c")("sid1")).toBe(join("/h/.claude", "projects", "-a-b-c", "sid1.jsonl"));
    expect(projectDirName("C:\\claude-workspace")).toBe("C--claude-workspace");
  });
  test("置き場所は CLAUDE_CONFIG_DIR、なければホームの .claude", () => {
    expect(claudeDir({ CLAUDE_CONFIG_DIR: "/x/y" })).toBe("/x/y");
    expect(claudeDir({})).toMatch(/\.claude$/);
  });
  test("200 文字を超える名前は決められない（null）。メモリの前の置き場所の規則", () => {
    expect(projectName("a".repeat(200))).toBe("a".repeat(200));
    expect(projectName("a".repeat(201))).toBeNull();
    expect(projectName("/ab c")).toBe(projectDirName("/ab c"));
  });
});

describe("環境変数（env.ts・os/proc.ts）", () => {
  test("親の Claude Code・VS Code から引き継いだ変数を外し、利用者が決める CLAUDE_CODE_* と普通の変数は残す", () => {
    const out = cleanEnv({ CLAUDECODE: "1", CLAUDE_CODE_ENTRYPOINT: "x", CLAUDE_AGENT_SDK_VERSION: "1", CLAUDE_PID: "9", CLAUDE_EFFORT: "high", VSCODE_PID: "3", CLAUDE_CODE_GIT_BASH_PATH: "C:\g", CLAUDE_CODE_USE_BEDROCK: "1", PATH: "/bin", CLAUDE_CONFIG_DIR: "/c" });
    expect(out).toEqual({ CLAUDE_CODE_GIT_BASH_PATH: "C:\g", CLAUDE_CODE_USE_BEDROCK: "1", PATH: "/bin", CLAUDE_CONFIG_DIR: "/c" });
  });
  test("untagged は会話の印だけを外す", () => {
    expect(untagged({ [TAG_ENV]: "x/y", A: "1" })).toEqual({ A: "1" });
    expect(tagOf("scope", "bob")).toBe("scope/bob");
  });
});

function fakeOs(cmdline = "") {
  const calls: string[] = [];
  const os: ProcessHost = {
    detached: true,
    tagEnv: (a) => ({ [TAG_ENV]: `S/${a}` }),
    group: (a) => ({ add: (pid) => (calls.push(`add:${a}:${pid}`), true), kill: () => void calls.push(`kill:${a}`) }),
    killTree: (pid) => void calls.push(`tree:${pid}`),
    cmdlineOf: () => cmdline,
  };
  return { os, calls };
}
const host: RuntimeHost = { requestPermission: async () => ({ decision: "deny" }), log() {}, onSpawn() {} };
const spec = (agent: string, home = join(root, "a")): LaunchSpec => ({
  agent,
  resume: false,
  title: "t",
  cwd: root,
  instructions: "i",
  tools: [],
  toolInstructions: "",
  toolKits: [],
  memoryDir: join(root, "memory"),
  agentHome: home,
  hishoHome: root,
});

const noopTransport = () => ({ stream: new AgentApp().onRequest("initialize", () => ({ protocolVersion: 1, agentCapabilities: {} })).onRequest("session/new", () => ({ sessionId: "s1" })), close() {} });

describe("ドライバーが受け取る場所・口", () => {
  test("会話の有無・配達確認は共通トランスクリプトストア（<agentHome>/transcripts/）を見る", () => {
    const home = join(root, "tp-1");
    const d = claudeDriver({ homes: () => [home], claudeDir: root, os: fakeOs().os, transport: noopTransport });
    expect(d.hasConversation("abc")).toBe(false);
    appendEntry(transcriptIn(home, "abc"), { k: "u", id: "1", ts: new Date().toISOString(), text: "x", dId: "u-1" });
    expect(d.hasConversation("abc")).toBe(true);
    expect([...d.confirmDelivered("abc", ["u-1", "u-2"])]).toEqual(["u-1"]);
  });

  test("取り込みの印の確かめ（readMarks）：起こしたあとに書かれた印だけを返し、ツール結果と発言で answered が進む", () => {
    const home = join(root, "tp-marks");
    const ts = new Date().toISOString();
    const d = claudeDriver({ homes: () => [home], claudeDir: root, os: fakeOs().os, find: NO_CLAUDE, transport: noopTransport });
    const file = transcriptIn(home, "abc");
    appendEntry(file, { k: "u", id: "0", ts, text: "old", dId: "old-1" });
    const s1 = d.readMarks!("abc", ["old-1", "n-1"]);
    expect([...s1.seen]).toEqual(["old-1"]);
    d.readMarks!("abc", []);
    appendEntry(file, { k: "u", id: "1", ts, text: "new", dId: "n-1" });
    expect([...d.readMarks!("abc", ["old-1", "n-1"]).seen]).toEqual(["n-1"]);
    const base = d.readMarks!("abc", ["x"]);
    expect(base.answered).toBe(base.results);
    appendEntry(file, { k: "t", id: "t1", ts, tool: "Bash", summary: "ls" });
    expect(d.readMarks!("abc", ["x"])).toEqual({ seen: new Set(), results: base.results + 1, answered: base.results });
    appendEntry(file, { k: "a", id: "a1", ts, text: "done" });
    expect(d.readMarks!("abc", ["x"])).toEqual({ seen: new Set(), results: base.results + 1, answered: base.results + 1 });
  });

  test("起こすときは渡された OS の口の印を環境変数に付け、親の Claude Code の変数は引き継がない", () => {
    const before = process.env.CLAUDECODE;
    process.env.CLAUDECODE = "1";
    try {
      const cfg = claudeProfile({ claudeDir: root, os: fakeOs().os, find: NO_CLAUDE }).launch(spec("bob"), []);
      expect(cfg.env[TAG_ENV]).toBe("S/bob");
      expect(cfg.env.CLAUDECODE).toBeUndefined();
      expect(cfg.env.CLAUDE_CODE_EMIT_SESSION_STATE_EVENTS).toBe("1");
    } finally {
      if (before === undefined) delete process.env.CLAUDECODE;
      else process.env.CLAUDECODE = before;
    }
  });

  test("閉じると、その会話のプロセスの組を止める", () => {
    const { os, calls } = fakeOs();
    const d = claudeDriver({ homes: () => [root], claudeDir: root, os, find: NO_CLAUDE, transport: noopTransport });
    d.start(spec("bob"), host).close();
    expect(calls).toContain("kill:bob");
  });

  test("前のサーバーの残りは、コマンドラインに会話 ID があるときだけ止める", () => {
    const a = fakeOs("claude --resume SID-1");
    claudeDriver({ homes: () => [root], claudeDir: root, os: a.os }).reap({ pid: 42, sessionId: "SID-1" });
    expect(a.calls).toEqual(["tree:42"]);
    const b = fakeOs("notepad.exe other");
    claudeDriver({ homes: () => [root], claudeDir: root, os: b.os }).reap({ pid: 42, sessionId: "SID-1" });
    expect(b.calls).toEqual([]);
  });

  test("メモリは、渡された Claude Code の置き場所の前のメモリを、ワークスペースの memory/ に写す", async () => {
    const ws = join(root, "ws-mem");
    const claude = join(root, "home", ".claude");
    mkdirSync(ws, { recursive: true });
    const old = join(claude, "projects", projectName(ws)!, "memory");
    mkdirSync(old, { recursive: true });
    writeFileSync(join(old, "a.md"), "好み");
    const d = claudeDriver({ homes: () => [root], claudeDir: claude, os: fakeOs().os });
    await d.attachMemory(ws, join(ws, "memory"));
    expect(readFileSync(join(ws, "memory", "a.md"), "utf8")).toBe("好み");
    expect(existsSync(join(ws, ".claude", "settings.local.json"))).toBe(true);
  });
});
