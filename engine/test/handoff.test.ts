// 置き場所・OS の口の受け渡しの試験（k118 3b2）。実行体（adapters/claude-code）は paths.ts を読まず、boot が引数で渡した場所・口だけで動く。
// ここでは関数・ドライバーを直接呼び、本物の claude・プロセスは起こさない（子を起こす spawnClaudeCodeProcess は呼ばない）
import { afterAll, describe, expect, test } from "bun:test";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { claudeDir, projectDirName, projectName, transcriptPathOf } from "../lib/adapters/claude-code/claude-home.ts";
import { claudeDriver } from "../lib/adapters/claude-code/driver.ts";
import { cleanEnv } from "../lib/adapters/claude-code/env.ts";
import type { LaunchSpec, ProcessHost, RuntimeHost } from "../lib/core/ports.ts";
import { TAG_ENV, tagOf, untagged } from "../lib/os/proc.ts";
import { FakeQuery } from "./fake-query.ts";

// 試験が、この PC の PATH に claude があるかに左右されないように（start は find を呼ぶ。見つからなくても起動はできる）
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
  test("200 文字を超える名前は決められない（null）。会話ファイルの名前とメモリの前の置き場所は同じ規則から作る", () => {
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
  test("untagged は会話の印だけを外す（子が、会話のプロセスとして一緒に止められないように）", () => {
    expect(untagged({ [TAG_ENV]: "x/y", A: "1" })).toEqual({ A: "1" });
    expect(tagOf("scope", "bob")).toBe("scope/bob");
  });
});

// 偽の OS の口：呼ばれたものを記録する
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
const spec = (agent: string): LaunchSpec => ({ agent, resume: false, title: "t", cwd: root, instructions: "i", tools: [], toolInstructions: "", toolKits: [], memoryDir: join(root, "memory"), agentHome: join(root, "a") });

describe("ドライバーが受け取る場所・口", () => {
  test("会話の有無・読み出しは、渡された transcriptPath の場所を見る", () => {
    const file = join(root, "tp", "abc.jsonl");
    mkdirSync(join(root, "tp"), { recursive: true });
    const d = claudeDriver({ transcriptPath: (id) => join(root, "tp", `${id}.jsonl`), claudeDir: root, os: fakeOs().os });
    expect(d.hasConversation("abc")).toBe(false);
    writeFileSync(file, JSON.stringify({ type: "user", uuid: "u-1", message: { role: "user", content: "x" } }) + "\n");
    expect(d.hasConversation("abc")).toBe(true);
    expect([...d.confirmDelivered("abc", ["u-1", "u-2"])]).toEqual(["u-1"]);
  });

  // 会話ファイルの行の作り方（Claude Code の書き方に合わせる）
  const line = (o: object) => JSON.stringify(o) + "\n";
  const user = (uuid: string, extra: object = {}) => line({ type: "user", uuid, message: { role: "user", content: "x" }, ...extra });
  const toolResult = (extra: object = {}) => line({ type: "user", uuid: "r-" + Math.random(), message: { role: "user", content: [{ type: "tool_result", tool_use_id: "t", content: "ok" }] }, ...extra });
  const assistant = (extra: object = {}) => line({ type: "assistant", uuid: "a-" + Math.random(), message: { role: "assistant", content: [{ type: "text", text: "はい" }] }, ...extra });
  const marksDriver = (dir: string) => claudeDriver({ query: (a) => new FakeQuery(a.options, a.prompt), transcriptPath: (id) => join(dir, `${id}.jsonl`), claudeDir: root, os: fakeOs().os, find: NO_CLAUDE });

  test("取り込みの印の確かめ（readMarks）：起こしてから追記された印だけを、追記分だけ読んで返す", () => {
    const dir = join(root, "tp-marks");
    mkdirSync(dir, { recursive: true });
    const file = join(dir, "abc.jsonl");
    writeFileSync(file, user("old-1")); // 起こす前の印は数えない
    const d = marksDriver(dir);
    d.start({ ...spec("bob"), sessionId: "abc" }, host).close();
    const seen = (...ids: string[]) => [...d.readMarks!("abc", ids).seen].sort();
    expect(seen("old-1", "n-1")).toEqual([]);
    appendFileSync(file, user("n-1"));
    expect(seen("old-1", "n-1", "n-2")).toEqual(["n-1"]);
    appendFileSync(file, user("n-3", { mergedSendUuids: ["n-2"] })); // まとめられたものは mergedSendUuids に入る
    appendFileSync(file, line({ type: "attachment", attachment: { type: "queued_command", source_uuid: "n-4" } }));
    expect(seen("n-1", "n-2", "n-3", "n-4", "n-5")).toEqual(["n-1", "n-2", "n-3", "n-4"]);
    // 書きかけの行（改行なし）は数えない。書き終わったら数える
    appendFileSync(file, JSON.stringify({ type: "user", uuid: "n-5", message: { role: "user", content: "x" } }));
    expect(seen("n-5")).toEqual([]);
    appendFileSync(file, "\n");
    expect(seen("n-5")).toEqual(["n-5"]);
    // 印でない行に ID が出てきても（assistant の文中など）数えない
    appendFileSync(file, line({ type: "assistant", uuid: "a-1", message: { role: "assistant", content: "n-6 を読んだ" } }));
    expect(seen("n-6")).toEqual([]);
  });

  test("取り込みの印の確かめ：起こした時点で会話ファイルがなくても、あとから作られた印を読む", () => {
    const dir = join(root, "tp-marks2");
    mkdirSync(dir, { recursive: true });
    const d = marksDriver(dir);
    d.start({ ...spec("bob"), sessionId: "new" }, host).close();
    expect([...d.readMarks!("new", ["u-1"]).seen]).toEqual([]);
    writeFileSync(join(dir, "new.jsonl"), user("u-1"));
    expect([...d.readMarks!("new", ["u-1"]).seen]).toEqual(["u-1"]);
  });

  test("取り込みの印の確かめ：起こしたあとに変わった会話 ID（控えがない）は、そのファイルを頭から読む。release で控えを捨てると、また頭から読む", () => {
    const dir = join(root, "tp-marks3");
    mkdirSync(dir, { recursive: true });
    const d = marksDriver(dir);
    d.start({ ...spec("bob"), sessionId: "first" }, host).close();
    writeFileSync(join(dir, "second.jsonl"), user("s-1")); // /clear で始まった新しい会話
    expect([...d.readMarks!("second", ["s-1", "s-2"]).seen]).toEqual(["s-1"]);
    d.readMarks!("second", []); // 末尾へ進める
    expect([...d.readMarks!("second", ["s-1"]).seen]).toEqual([]); // 進めたあとは、前の印を数えない
    d.release!("second");
    expect([...d.readMarks!("second", ["s-1"]).seen]).toEqual(["s-1"]); // 捨てた控えは、頭から作り直す
  });

  test("取り込みの印の確かめ：聞くものがなければ読み位置を末尾へ進める（手すきの間の印は数えない）。進めたあとに出た印は数える", () => {
    const dir = join(root, "tp-marks4");
    mkdirSync(dir, { recursive: true });
    const file = join(dir, "abc.jsonl");
    writeFileSync(file, "");
    const d = marksDriver(dir);
    d.start({ ...spec("bob"), sessionId: "abc" }, host).close();
    appendFileSync(file, user("skipped"));
    expect([...d.readMarks!("abc", []).seen]).toEqual([]);
    appendFileSync(file, user("after"));
    expect([...d.readMarks!("abc", ["skipped", "after"]).seen]).toEqual(["after"]);
  });

  test("モデルが結果を受け取った目印：本体のツール結果のあとに本体の発言が出たときだけ、answered が results に追いつく。サブエージェントの行は数えない", () => {
    const dir = join(root, "tp-marks5");
    mkdirSync(dir, { recursive: true });
    const file = join(dir, "abc.jsonl");
    writeFileSync(file, "");
    const d = marksDriver(dir);
    d.start({ ...spec("bob"), sessionId: "abc" }, host).close();
    const scan = () => {
      const r = d.readMarks!("abc", ["x"]);
      return { results: r.results, answered: r.answered };
    };
    const base = scan();
    expect(base.answered).toBe(base.results);
    // 断った時点（base）のあと、同じ発言の続きの行（ツール結果より前の assistant 行）では進まない
    appendFileSync(file, assistant());
    expect(scan().answered).toBe(base.results);
    // サブエージェントのツール結果・発言は数えない
    appendFileSync(file, toolResult({ isSidechain: true }) + assistant({ isSidechain: true }));
    expect(scan()).toEqual({ results: base.results, answered: base.results });
    // 本体のツール結果だけでは進まない。そのあとの本体の発言で追いつく
    appendFileSync(file, toolResult());
    expect(scan()).toEqual({ results: base.results + 1, answered: base.results });
    appendFileSync(file, assistant());
    expect(scan()).toEqual({ results: base.results + 1, answered: base.results + 1 });
    // 通常のユーザー行（取り込まれた書き込み）はツール結果ではない
    appendFileSync(file, user("u-9") + assistant());
    expect(scan()).toEqual({ results: base.results + 1, answered: base.results + 1 });
  });

  test("控えを作り直すと、数えが古い目印より新しくなる（断り続ける輪にならない）", () => {
    const dir = join(root, "tp-marks6");
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "abc.jsonl"), "");
    const d = marksDriver(dir);
    d.start({ ...spec("bob"), sessionId: "abc" }, host).close();
    const old = d.readMarks!("abc", ["x"]);
    d.release!("abc");
    expect(d.readMarks!("abc", ["x"]).answered).toBeGreaterThan(old.results);
  });

  test("起こすときは、渡された OS の口の印を環境変数に付ける。親の Claude Code の変数は引き継がない", () => {
    const made: FakeQuery[] = [];
    const { os } = fakeOs();
    const d = claudeDriver({ query: (a) => (made.push(new FakeQuery(a.options, a.prompt)), made.at(-1)), transcriptPath: () => "", claudeDir: root, os, find: NO_CLAUDE });
    const before = process.env.CLAUDECODE;
    process.env.CLAUDECODE = "1";
    try {
      const s = d.start(spec("bob"), host);
      expect(made[0].options.env[TAG_ENV]).toBe("S/bob");
      expect(made[0].options.env.CLAUDECODE).toBeUndefined();
      expect(made[0].options.env.CLAUDE_CODE_EMIT_SESSION_STATE_EVENTS).toBe("1");
      s.close();
    } finally {
      if (before === undefined) delete process.env.CLAUDECODE;
      else process.env.CLAUDECODE = before;
    }
  });

  test("閉じると、その会話のプロセスの組を止める", () => {
    const { os, calls } = fakeOs();
    const d = claudeDriver({ query: (a) => new FakeQuery(a.options, a.prompt), transcriptPath: () => "", claudeDir: root, os, find: NO_CLAUDE });
    d.start(spec("bob"), host).close();
    expect(calls).toContain("kill:bob");
  });

  test("前のサーバーの残りは、コマンドラインに会話 ID があるときだけ止める（番号の使い回しを止めない）", () => {
    const a = fakeOs("claude --resume SID-1");
    claudeDriver({ transcriptPath: () => "", claudeDir: root, os: a.os }).reap({ pid: 42, sessionId: "SID-1" });
    expect(a.calls).toEqual(["tree:42"]);
    const b = fakeOs("notepad.exe other");
    claudeDriver({ transcriptPath: () => "", claudeDir: root, os: b.os }).reap({ pid: 42, sessionId: "SID-1" });
    expect(b.calls).toEqual([]);
  });

  test("メモリは、渡された Claude Code の置き場所の前のメモリを、ワークスペースの memory/ に写す", async () => {
    const ws = join(root, "ws-mem");
    const claude = join(root, "home", ".claude");
    mkdirSync(ws, { recursive: true });
    const old = join(claude, "projects", projectName(ws)!, "memory");
    mkdirSync(old, { recursive: true });
    writeFileSync(join(old, "a.md"), "好み");
    const d = claudeDriver({ transcriptPath: () => "", claudeDir: claude, os: fakeOs().os });
    await d.attachMemory(ws, join(ws, "memory"));
    expect(readFileSync(join(ws, "memory", "a.md"), "utf8")).toBe("好み");
    expect(existsSync(join(ws, ".claude", "settings.local.json"))).toBe(true);
  });
});
