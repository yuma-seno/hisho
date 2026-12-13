// Antigravity の実行体（adapters/antigravity）の試験。本物の agy は無い環境でも動くよう、子のプロセスは偽物にして、
// stream-json のやり取り（起こす引数・送信・出来事への写し・自前 JSONL の読み出し・再開）を確かめる
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { connect, type Socket } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { StringDecoder } from "node:string_decoder";
import { PassThrough } from "node:stream";
import { z } from "zod";
import { findAgy } from "../lib/adapters/antigravity/agy-path.ts";
import { antigravityDefReader } from "../lib/adapters/antigravity/definition.ts";
import { antigravityDriver, effortLabel, modelLabel } from "../lib/adapters/antigravity/driver.ts";
import type { LaunchSpec, ProcessHost, RuntimeEvent, RuntimeHost, RuntimeSession, ToolDef } from "../lib/core/ports.ts";

const root = mkdtempSync(join(tmpdir(), "aw-antigravity-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

const tick = (ms = 1) => new Promise((r) => setTimeout(r, ms));

// 試験ごとに別のエージェントの家（同じ会話 ID でも、前の試験の会話ファイルを読まない）
let seq = 0;
const homeOf = () => join(root, `home-${++seq}`);

// 偽の子：stdin に書かれたものを記録し、emit で流した行を agy の stdout として読ませる
class FakeChild {
  stdout = new PassThrough();
  stderr = new PassThrough();
  written: string[] = [];
  stdin = { write: (s: string) => void this.written.push(s), end: () => {} };
  pid = 4242;
  private closes: ((code: number | null) => void)[] = [];
  private errors: ((e: unknown) => void)[] = [];
  on(e: string, f: (a?: any) => void) {
    if (e === "close") this.closes.push(f);
    else this.errors.push(f);
  }
  emit(line: object) {
    this.stdout.write(`${JSON.stringify(line)}\n`);
  }
  exit(code: number | null = 0) {
    for (const f of this.closes) f(code);
  }
}

const host = (logs: string[] = []): RuntimeHost => ({ requestPermission: async () => ({ decision: "deny" }), log: (s) => void logs.push(s), onSpawn() {} });

function fakeOs(killed: string[] = []) {
  const os: ProcessHost = {
    detached: true,
    tagEnv: (a) => ({ HISHO_TEST_PROC: `S/${a}` }),
    group: (a) => ({ add: () => true, kill: () => void killed.push(`group:${a}`) }),
    killTree: (pid) => void killed.push(`tree:${pid}`),
    cmdlineOf: () => "",
  };
  return os;
}

function mk(home: string, userHome = join(root, `user-${++seq}`)) {
  const made: FakeChild[] = [];
  const calls: { cmd: string; args: string[]; o: { cwd: string; env: NodeJS.ProcessEnv } }[] = [];
  const killed: string[] = [];
  const d = antigravityDriver({
    homes: () => [home],
    home: () => userHome,
    os: fakeOs(killed),
    find: () => ({ ok: true, path: "/usr/local/bin/agy" }),
    spawn: (cmd, args, o) => {
      const c = new FakeChild();
      made.push(c);
      calls.push({ cmd, args, o });
      return c;
    },
  });
  const spec = (over: Partial<LaunchSpec> = {}): LaunchSpec => ({
    agent: "bob",
    sessionId: "conv-1",
    resume: false,
    title: "ボブ",
    cwd: root,
    instructions: "i",
    model: "gemini-4-hydrogen-high",
    effort: "high",
    tools: [],
    toolInstructions: "",
    toolKits: [],
    memoryDir: join(root, "memory"),
    agentHome: home,
    hishoHome: join(root, "hisho"),
    ...over,
  });
  return { d, made, calls, killed, spec };
}

async function take(rt: RuntimeSession, n: number): Promise<RuntimeEvent[]> {
  const it = rt.events[Symbol.asyncIterator]();
  const out: RuntimeEvent[] = [];
  for (let i = 0; i < n; i++) {
    const r = await it.next();
    if (r.done) break;
    out.push(r.value);
  }
  return out;
}

const userStep = (idx: number) => ({ event: "step_update", step_update: { conversation_id: "agy-1", step_index: idx, state: "DONE", step_type: "user_input" } });
const textStep = (idx: number, delta: string, state: "ACTIVE" | "DONE") => ({ event: "step_update", step_update: { conversation_id: "agy-1", step_index: idx, state, step_type: "agent_response", text_delta: delta } });
const result = (status = "SUCCESS", ok = true) => ({
  event: "result",
  result: {
    conversation_id: "agy-1",
    status,
    response: "ok",
    ...(ok ? {} : { error: "model not found" }),
    usage: { input_tokens: 10, output_tokens: 4, thinking_tokens: 2, cache_read_tokens: 3, total_tokens: 14 },
  },
});

describe("起こす・送る・出来事に訳す", () => {
  test("起動の引数は仕様どおり。送信は stdin の user イベント", () => {
    const { d, made, calls, spec } = mk(homeOf());
    const rt = d.start(spec(), host());
    expect(calls[0].cmd).toBe("/usr/local/bin/agy");
    expect(calls[0].args).toEqual(["--input-format", "stream-json", "--output-format", "stream-json", "--model", "gemini-4-hydrogen-high", "--effort", "high"]);
    expect(calls[0].o.cwd).toBe(root);
    rt.send({ id: "d-1", text: "こんにちは", fromHuman: true });
    expect(JSON.parse(made[0].written[0])).toEqual({ event: "user", message: { content: "こんにちは" } });
    rt.close();
  });

  test("init → connected、user_input → taken、result → turnEnd と手すき。usage は累計で写す", async () => {
    const { d, made, spec } = mk(homeOf());
    const rt = d.start(spec(), host());
    rt.send({ id: "d-1", text: "こんにちは", fromHuman: true });
    const child = made[0];
    child.emit({ event: "init", conversation_id: "agy-1", init: { cwd: root, tools: [], permission_mode: "auto" } });
    child.emit(userStep(0));
    child.emit(textStep(1, "こんにちは、", "ACTIVE"));
    child.emit(textStep(1, "こちらこそ\n", "DONE"));
    child.emit(result());
    await tick();
    expect(await take(rt, 4)).toEqual([
      { t: "connected", sessionId: "conv-1", model: "gemini-4-hydrogen-high" },
      { t: "taken", ids: ["d-1"] },
      { t: "turnEnd", ok: true, ids: ["d-1"], usage: { cumulative: true, byModel: { "gemini-4-hydrogen-high": { input: 10, output: 4, cacheRead: 3, cacheWrite: 0, reasoning: 2 } } } },
      { t: "state", busy: false },
    ]);
    rt.close();
  });

  test("自前の JSONL：送った本文と応答・道具の行が、会話 ID で読める項目になる", async () => {
    const { d, made, spec } = mk(homeOf());
    const rt = d.start(spec(), host());
    const child = made[0];
    rt.send({ id: "d-1", text: "こんにちは", fromHuman: true });
    child.emit({ event: "init", conversation_id: "agy-1", init: {} });
    child.emit(userStep(0));
    child.emit(textStep(1, "こちらこそ", "DONE"));
    child.emit(result());
    rt.send({ id: "d-2", text: '<workspace-message from="秘書" agent="secretary">\n報告です\n</workspace-message>', fromHuman: false });
    child.emit(userStep(2));
    child.emit({ event: "step_update", step_update: { conversation_id: "agy-1", step_index: 3, state: "DONE", step_type: "tool", tool_name: "run_command", tool_info: { name: "run_command", parameters: { CommandLine: "echo hi" }, output: "hi\n" } } });
    child.emit(textStep(4, "了解", "DONE"));
    child.emit(result());
    await tick();
    const view = { label: "ボブ", labelOf: (n: string) => n };
    const first = d.readTranscript("conv-1", undefined, view);
    expect(first.items.map((i) => [i.kind, i.text, i.from])).toEqual([
      ["user", "こんにちは", undefined],
      ["assistant", "こちらこそ", undefined],
      ["peer-in", "報告です", "秘書"],
      ["tool", "run_command: echo hi", undefined],
      ["assistant", "了解", undefined],
    ]);
    // 同じ位置からは何も増えない（cursor はバイト位置）
    expect(d.readTranscript("conv-1", first.next, view).items).toEqual([]);
    // 届いた印は、user_input に写した配送の ID だけ
    expect([...d.confirmDelivered("conv-1", ["d-1", "d-2", "d-3"])].sort()).toEqual(["d-1", "d-2"]);
    expect(d.hasConversation("conv-1")).toBe(true);
    expect(d.hasConversation("conv-2")).toBe(false);
    rt.close();
  });

  test("同じターンに取り込んだ配送は、全部 turnEnd.ids に入る", async () => {
    const { d, made, spec } = mk(homeOf());
    const rt = d.start(spec(), host());
    rt.send({ id: "d-1", text: "1 通目", fromHuman: true });
    rt.send({ id: "d-2", text: "2 通目", fromHuman: true });
    const child = made[0];
    child.emit({ event: "init", conversation_id: "agy-1", init: {} });
    child.emit(userStep(0));
    child.emit(userStep(1));
    child.emit(result());
    await tick();
    const ev = await take(rt, 5);
    expect(ev.map((e) => e.t)).toEqual(["connected", "taken", "taken", "turnEnd", "state"]);
    expect(ev[3]).toMatchObject({ t: "turnEnd", ok: true, ids: ["d-1", "d-2"] });
    // 届いた印も 2 通とも残る（user_input の行に、それぞれの配送 ID を写している）
    expect([...d.confirmDelivered("conv-1", ["d-1", "d-2"])].sort()).toEqual(["d-1", "d-2"]);
    rt.close();
  });

  test("stdout のチャンクが文字の途中で切れても、本文が化けない", async () => {
    const { d, made, spec } = mk(homeOf());
    const rt = d.start(spec(), host());
    const line = `${JSON.stringify(textStep(1, "日本語の本文です", "DONE"))}\n`;
    const bytes = Buffer.from(line, "utf8");
    const cut = bytes.indexOf(Buffer.from("本", "utf8")) + 1; // 「本」の 3 バイトの途中で切る
    made[0].stdout.write(bytes.subarray(0, cut));
    await tick();
    made[0].stdout.write(bytes.subarray(cut));
    await tick();
    const items = d.readTranscript("conv-1", undefined, { label: "ボブ", labelOf: (n: string) => n }).items;
    expect(items.map((i) => i.text)).toEqual(["日本語の本文です"]);
    rt.close();
  });

  test("失敗した result は ok:false と理由。ids で、そのターンが取り込んだ配送を知らせる", async () => {
    const { d, made, spec } = mk(homeOf());
    const rt = d.start(spec(), host());
    rt.send({ id: "d-1", text: "x", fromHuman: true });
    const child = made[0];
    child.emit({ event: "init", conversation_id: "agy-1", init: {} });
    child.emit(userStep(0));
    child.emit(result("ERROR", false));
    await tick();
    const ev = await take(rt, 3);
    expect(ev[2]).toMatchObject({ t: "turnEnd", ok: false, ids: ["d-1"] });
    if (ev[2].t === "turnEnd") expect(ev[2].message).toContain("model not found");
    rt.close();
  });
});

describe("続き・止める", () => {
  test("続きは、前の会話ファイルの agy の ID を --conversation で開く。無ければ新しい会話", () => {
    const home = join(root, "agents", "carol");
    const { d, calls, spec } = mk(home);
    d.start(spec({ agent: "carol", sessionId: "conv-9", resume: false }), host()).close();
    expect(calls.at(-1)!.args).not.toContain("--conversation");
    mkdirSync(join(home, "antigravity"), { recursive: true });
    writeFileSync(join(home, "antigravity", "conv-9.jsonl"), `${JSON.stringify({ event: "init", conversation_id: "agy-9", init: {} })}\n`);
    d.start(spec({ agent: "carol", sessionId: "conv-9", resume: true }), host()).close();
    const args = calls.at(-1)!.args;
    expect(args[args.indexOf("--conversation") + 1]).toBe("agy-9");
  });

  test("中断はプロセスを止め、ターンの終わり（中断）と手すきを知らせて、出来事の列を終える", async () => {
    const { d, made, killed, spec } = mk(homeOf());
    const rt = d.start(spec(), host());
    rt.send({ id: "d-1", text: "x", fromHuman: true });
    made[0].emit({ event: "init", conversation_id: "agy-1", init: {} });
    made[0].emit(userStep(0));
    await tick();
    await rt.interrupt();
    expect(killed).toContain("group:bob");
    const it = rt.events[Symbol.asyncIterator]();
    expect((await it.next()).value).toMatchObject({ t: "connected" });
    expect((await it.next()).value).toMatchObject({ t: "taken", ids: ["d-1"] });
    expect((await it.next()).value).toMatchObject({ t: "turnEnd", ok: false, interrupted: true, ids: ["d-1"] });
    expect((await it.next()).value).toEqual({ t: "state", busy: false });
    expect((await it.next()).done).toBe(true);
  });

  test("close はプロセスを止め、以後の送信を断り、出来事の列を終える", async () => {
    const { d, killed, spec } = mk(homeOf());
    const rt = d.start(spec(), host());
    rt.close();
    rt.close(); // 何度呼んでもよい
    expect(killed).toContain("group:bob");
    expect(() => rt.send({ id: "d-1", text: "x", fromHuman: true })).toThrow();
    const it = rt.events[Symbol.asyncIterator]();
    expect((await it.next()).done).toBe(true);
  });

  test("落ちた（結果を出さずに異常終了した）ときは、理由を例外として流す", async () => {
    const { d, made, spec } = mk(homeOf());
    const rt = d.start(spec(), host());
    made[0].stderr.write("authentication required\n");
    made[0].exit(1);
    await tick();
    const it = rt.events[Symbol.asyncIterator]();
    await expect(it.next()).rejects.toThrow(/終了コード 1.*authentication required/);
  });

  test("reap は、コマンドラインが agy の stream 入力だと分かるときだけ残りを止める", () => {
    const killed: string[] = [];
    const d = antigravityDriver({ homes: () => [], os: { ...fakeOs(killed), cmdlineOf: (pid) => (pid === 1 ? "/usr/local/bin/agy --input-format stream-json --output-format stream-json" : "node x.js") } });
    d.reap({ pid: 1, sessionId: "conv-1" });
    d.reap({ pid: 2, sessionId: "conv-1" });
    expect(killed).toEqual(["tree:1"]);
  });
});

describe("定義の読み方・表示名・置き場所", () => {
  test("model・effort を確かめ、skipPermissions を driverConfig に写す（既定は書かない）", () => {
    expect(antigravityDefReader.read(root, { model: "gemini-4-hydrogen-high", effort: "High", skipPermissions: true })).toMatchObject({
      model: "gemini-4-hydrogen-high",
      effort: "high",
      driverConfig: { skipPermissions: true },
    });
    expect(antigravityDefReader.read(root, { model: "bad model", effort: "huge" })).toMatchObject({ model: undefined, effort: undefined, driverConfig: {} });
    expect(antigravityDefReader.restore(root, { label: "x", body: "y", driverConfig: { skipPermissions: true } }).driverConfig).toEqual({ skipPermissions: true });
    expect(antigravityDefReader.persist({ skipPermissions: true })).toEqual({ driverConfig: { skipPermissions: true } });
  });

  test("--dangerously-skip-permissions は既定で渡さない。driverConfig で明示したときだけ渡す", () => {
    const home = join(root, "agents", "dave");
    const { d, calls, spec } = mk(home);
    d.start(spec({ agent: "dave", sessionId: "conv-a" }), host()).close();
    expect(calls.at(-1)!.args).not.toContain("--dangerously-skip-permissions");
    d.start(spec({ agent: "dave", sessionId: "conv-b", driverConfig: { skipPermissions: true } }), host()).close();
    expect(calls.at(-1)!.args).toContain("--dangerously-skip-permissions");
  });

  test("readMarks・readMore は持たない（核はこの 2 つが無くても動く）", () => {
    const { d } = mk(homeOf());
    expect(d.readMarks).toBeUndefined();
    expect(d.readMore).toBeUndefined();
  });

  test("表示名は slug を短くする", () => {
    expect(modelLabel("gemini-4-hydrogen-high")).toBe("Gemini 4 Hydrogen High");
    expect(modelLabel("gemini-3.1-pro-xhigh")).toBe("Gemini 3.1 Pro XHigh");
    expect(modelLabel("")).toBe("");
    expect(effortLabel("xhigh")).toBe("XHigh");
    expect(effortLabel("odd")).toBe("odd");
  });

  test("agy は PATH か HISHO_AGY から探す。無ければ入れ方を添えて止める", () => {
    const bin = join(root, "bin");
    mkdirSync(bin, { recursive: true });
    const exe = join(bin, process.platform === "win32" ? "agy.exe" : "agy");
    writeFileSync(exe, "x");
    expect(findAgy({ PATH: bin }, process.platform)).toEqual({ ok: true, path: exe });
    expect(findAgy({ PATH: join(root, "empty"), HISHO_AGY: exe }, process.platform)).toEqual({ ok: true, path: exe });
    const miss = findAgy({ PATH: join(root, "empty") }, process.platform);
    expect(miss.ok).toBe(false);
    if (!miss.ok) expect(miss.message).toContain("HISHO_AGY");
  });
});

// 1 行ずつ読む（中継の口と、ブリッジの stdout の両方に使う）
class LineReader {
  private buf = "";
  private dec = new StringDecoder("utf8");
  private queued: string[] = [];
  private waiting: ((l: string) => void)[] = [];
  constructor(r: NodeJS.ReadableStream) {
    r.on("data", (d) => {
      this.buf += typeof d === "string" ? d : this.dec.write(d as Buffer);
      for (;;) {
        const nl = this.buf.indexOf("\n");
        if (nl < 0) break;
        const line = this.buf.slice(0, nl);
        this.buf = this.buf.slice(nl + 1);
        const w = this.waiting.shift();
        if (w) w(line);
        else this.queued.push(line);
      }
    });
  }
  next(): Promise<string> {
    const line = this.queued.shift();
    return line === undefined ? new Promise((r) => this.waiting.push(r)) : Promise.resolve(line);
  }
}

// エンジンが口の場所を書くまで待つ（listen は start のあとに終わる）
async function relayPort(file: string): Promise<number> {
  for (let i = 0; i < 200; i++) {
    try {
      const o = JSON.parse(readFileSync(file, "utf8"));
      if (typeof o.port === "number" && o.port > 0) return o.port;
    } catch {}
    await tick(10);
  }
  throw new Error(`中継の口が開かない: ${file}`);
}

function dial(port: number): Promise<Socket> {
  return new Promise((res, rej) => {
    const s = connect({ host: "127.0.0.1", port }, () => res(s));
    s.once("error", rej);
  });
}

// 試験で使う偽の道具（呼ばれた入力を seen に残す）
function fakeTools(seen: { name: string; input: any }[]): ToolDef[] {
  return [
    {
      name: "send",
      description: "ほかのエージェントに伝える",
      input: z.object({ to: z.string(), message: z.string() }),
      handle: async (input) => {
        seen.push({ name: "send", input });
        return { text: `送った: ${input.to}` };
      },
    },
    {
      name: "list_agents",
      description: "エージェントの一覧",
      input: z.object({}),
      handle: async () => {
        seen.push({ name: "list_agents", input: {} });
        return { text: "secretary | 秘書" };
      },
    },
  ];
}

describe("道具の中継", () => {
  test("道具を渡すと、agy の env に中継の口が載り、ブリッジからの呼び出しが ToolDef.handle に届く", async () => {
    const seen: { name: string; input: any }[] = [];
    const { d, calls, spec } = mk(homeOf());
    const rt = d.start(spec({ tools: fakeTools(seen), toolInstructions: "道具の使い方" }), host());
    const file = calls[0].o.env.HISHO_AGY_MCP ?? "";
    expect(file).toContain("hisho-agy-mcp-");
    const sock = await dial(await relayPort(file));
    const lines = new LineReader(sock);

    // 繋いだ合図と一緒に、道具の一覧と使い方が来る
    const hello = JSON.parse(await lines.next());
    // 指示文はそのまま渡し、末尾に agy の道具名（mcp_workspace_<名前>）の対応を添える。これが無いと
    // モデルは `send` という名前を探して「登録されていない」と答える（実機で踏んだ）
    expect(hello.instructions).toStartWith("道具の使い方");
    expect(hello.instructions).toContain("mcp_workspace_send");
    expect(hello.tools.map((t: any) => t.name)).toEqual(["send", "list_agents"]);
    expect(hello.tools[0].inputSchema).toEqual({
      type: "object",
      properties: { to: { type: "string" }, message: { type: "string" } },
      required: ["to", "message"],
      additionalProperties: false,
    });

    sock.write(`${JSON.stringify({ name: "send", arguments: { to: "secretary", message: "こんにちは" } })}\n`);
    expect(JSON.parse(await lines.next())).toEqual({ text: "送った: secretary" });
    expect(seen).toEqual([{ name: "send", input: { to: "secretary", message: "こんにちは" } }]);

    // 知らない道具は、道具の側の断りとして返る（会話は止めない）
    sock.write(`${JSON.stringify({ name: "nope", arguments: {} })}\n`);
    expect(JSON.parse(await lines.next())).toMatchObject({ isError: true });
    sock.destroy();
    rt.close();
  });

  test("道具を渡さなければ、中継の口を開かないし、agy の設定にも書かない", () => {
    const userHome = join(root, `user-${++seq}`);
    const { d, calls, spec } = mk(homeOf(), userHome);
    d.start(spec(), host()).close();
    expect(calls[0].o.env.HISHO_AGY_MCP).toBeUndefined();
    expect(existsSync(join(userHome, ".gemini"))).toBe(false);
  });

  test("agy の global の設定に中継を登録する。利用者の項目は消さず、何度起こしても 1 つ", () => {
    const userHome = join(root, `user-${++seq}`);
    const mcpPath = join(userHome, ".gemini", "config", "mcp_config.json");
    const settingsPath = join(userHome, ".gemini", "antigravity-cli", "settings.json");
    mkdirSync(join(userHome, ".gemini", "config"), { recursive: true });
    mkdirSync(join(userHome, ".gemini", "antigravity-cli"), { recursive: true });
    writeFileSync(mcpPath, JSON.stringify({ mcpServers: { mine: { command: "x", args: ["y"] } } }));
    writeFileSync(settingsPath, JSON.stringify({ allowNonWorkspaceAccess: true, permissions: { allow: ["read_file(*)"] } }));

    const seen: { name: string; input: any }[] = [];
    const tools = fakeTools(seen);
    const first = mk(homeOf(), userHome);
    first.d.start(first.spec({ tools }), host()).close();
    const second = mk(homeOf(), userHome);
    second.d.start(second.spec({ tools, sessionId: "conv-2" }), host()).close();

    const cfg = JSON.parse(readFileSync(mcpPath, "utf8"));
    expect(Object.keys(cfg.mcpServers).sort()).toEqual(["mine", "workspace"]);
    expect(cfg.mcpServers.mine).toEqual({ command: "x", args: ["y"] });
    expect(String(cfg.mcpServers.workspace.args[0])).toContain(join("antigravity", "bridge.ts"));
    expect(cfg.mcpServers.workspace.command).toBeTruthy();
    // agy の既定は lazy（道具の一覧に並ばない）ので、その会話の道具に eager を付ける
    expect(cfg.mcpServers.workspace.tools).toEqual({ send: { eager: true }, list_agents: { eager: true } });
    // 口の場所は、agy の親の env ではなく登録の env に書く（agy が親の env を子に写すかは未確認のため）
    expect(cfg.mcpServers.workspace.env.HISHO_AGY_MCP).toBe(String(second.calls[0].o.env.HISHO_AGY_MCP));

    // MCP の道具は既定が Ask で headless では承認を取れないので、許可を 1 本だけ足す
    const st = JSON.parse(readFileSync(settingsPath, "utf8"));
    expect(st.allowNonWorkspaceAccess).toBe(true);
    expect(st.permissions.allow).toEqual(["read_file(*)", "mcp(workspace/*)"]);
  });

  test("「workspace」が利用者のサーバなら、上書きせずに理由を残す", () => {
    const userHome = join(root, `user-${++seq}`);
    const mcpPath = join(userHome, ".gemini", "config", "mcp_config.json");
    mkdirSync(join(userHome, ".gemini", "config"), { recursive: true });
    writeFileSync(mcpPath, JSON.stringify({ mcpServers: { workspace: { command: "mine", args: ["z"] } } }));
    const logs: string[] = [];
    const { d, spec } = mk(homeOf(), userHome);
    d.start(spec({ tools: fakeTools([]) }), host(logs)).close();
    expect(JSON.parse(readFileSync(mcpPath, "utf8")).mcpServers.workspace).toEqual({ command: "mine", args: ["z"] });
    expect(logs.join("\n")).toContain("hisho のものではない");
  });

  test("ブリッジ（別のプロセス）が、MCP の initialize・tools/list・tools/call を中継する", async () => {
    const seen: { name: string; input: any }[] = [];
    const { d, calls, spec } = mk(homeOf());
    const rt = d.start(spec({ tools: fakeTools(seen), toolInstructions: "使い方" }), host());
    const file = String(calls[0].o.env.HISHO_AGY_MCP);
    const bridge = join(import.meta.dir, "../lib/adapters/antigravity/bridge.ts");
    const child = spawn(process.execPath, [bridge], { env: { ...process.env, HISHO_AGY_MCP: file }, stdio: ["pipe", "pipe", "pipe"] });
    const out = new LineReader(child.stdout!);
    const errs: string[] = [];
    child.stderr?.on("data", (d) => errs.push(String(d)));
    const rpc = async (m: unknown) => {
      child.stdin!.write(`${JSON.stringify(m)}\n`);
      return JSON.parse(await out.next());
    };

    const init = (await rpc({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "t", version: "0" } } })).result;
    expect(init).toMatchObject({ protocolVersion: "2025-06-18", serverInfo: { name: "workspace" } });
    expect(init.instructions).toStartWith("使い方"); // 指示文はそのまま
    expect(init.instructions).toContain("mcp_workspace_send"); // agy の道具名の対応を添える
    child.stdin!.write(`${JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" })}\n`); // 通知には返さない
    expect((await rpc({ jsonrpc: "2.0", id: 2, method: "tools/list" })).result.tools.map((t: any) => t.name)).toEqual(["send", "list_agents"]);
    expect(await rpc({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "send", arguments: { to: "secretary", message: "こんにちは" } } })).toEqual({
      jsonrpc: "2.0",
      id: 3,
      result: { content: [{ type: "text", text: "送った: secretary" }] },
    });
    expect(seen).toEqual([{ name: "send", input: { to: "secretary", message: "こんにちは" } }]);
    child.kill();
    rt.close();
    expect(errs.join("")).toBe("");
    // 起こされたことが一時ディレクトリの記録に残る（agy は子の stderr を hisho の記録に残さないので、
    // 「起こされていない」と「起こされたが口を渡されていない」を分ける唯一の手がかり）
    const marker = join(tmpdir(), "hisho-agy-bridge.log");
    expect(existsSync(marker)).toBe(true);
    expect(readFileSync(marker, "utf8")).toContain("env=yes");
  });
});
