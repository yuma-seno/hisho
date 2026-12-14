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
import type { McpBridge } from "../lib/mcp/endpoint.ts";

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
  // 実機が返した行を、組み直さずにそのまま流す（鍵の綴りまで固定するため）
  emitRaw(line: string) {
    this.stdout.write(`${line}\n`);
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

function mk(home: string, opts: { bridge?: McpBridge; trace?: string[] } = {}) {
  const made: FakeChild[] = [];
  const calls: { cmd: string; args: string[]; o: { cwd: string; env: NodeJS.ProcessEnv } }[] = [];
  const killed: string[] = [];
  const d = antigravityDriver({
    homes: () => [home],
    os: fakeOs(killed),
    find: () => ({ ok: true, path: "/usr/local/bin/agy" }),
    bridge: opts.bridge,
    spawn: (cmd, args, o) => {
      opts.trace?.push("spawn");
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
    const rt = d.start(spec({ instructions: "", toolInstructions: "" }), host());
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

  // 実機 1.5.30 が `agy -p "/usage" --output-format json` に返した出力（アカウントのある実機で測った。長い description と応答の本文は短くした）。
  // 枠は「残りの割合」（remaining_fraction）で返る
  const USAGE_JSON =
    '{"conversation_id":"","status":"SUCCESS","response":"Gemini Models weekly 97%","duration_seconds":0,"num_turns":0,"usage":{"input_tokens":0,"output_tokens":0,"thinking_tokens":0,"cache_read_tokens":0,"total_tokens":0},"command":{"name":"usage","data":{"description":"Within each group, models share a weekly limit and a 5-hour limit.","groups":[{"name":"Gemini Models","description":"Models within this group: Gemini 4 Neon, Gemini 4 Carbon, Gemini 4 Hydrogen","buckets":[{"id":"gemini-weekly","name":"Weekly Limit Remaining","description":"You have used some of your weekly limit, it will fully refresh in 4 days, 22 hours.","window":"weekly","remaining_fraction":0.9682348370552063,"reset_time":"2026-12-19T11:28:00Z"},{"id":"gemini-5h","name":"Five Hour Limit Remaining","window":"5h","remaining_fraction":0.9293850660324097,"reset_time":"2026-12-14T15:26:10Z"}]},{"name":"Claude and GPT models","description":"Models within this group: Claude Opus 5.5, Claude Sonnet 5.5","buckets":[{"id":"3p-weekly","name":"Weekly Limit Remaining","window":"weekly","remaining_fraction":1},{"id":"3p-5h","name":"Five Hour Limit Remaining","window":"5h","remaining_fraction":1}]}]}}}';

  // 実機の agy 1.5.30 が返した result の行（`agy -p "say hi" --output-format stream-json` の出力そのまま。値だけ 2 ターン分）。
  // usage の鍵の綴りと「会話ごとの累計」が、こちらの読み方（usageOf）と一致することを固定する。
  // #291 の「鍵名が実機とずれていて usage が落ちる」という仮説は、この行で否定された（docs/antigravity-verification.md の確認 9）
  const REAL_RESULT_1 =
    '{"event":"result","result":{"conversation_id":"agy-1","status":"SUCCESS","response":"hello\\n","duration_seconds":0.017524276,"num_turns":1,"usage":{"input_tokens":400,"output_tokens":34,"thinking_tokens":12,"cache_read_tokens":800,"total_tokens":434}}}';
  const REAL_RESULT_2 =
    '{"event":"result","result":{"conversation_id":"agy-1","status":"SUCCESS","response":"hello\\n","duration_seconds":5.015540889,"num_turns":2,"usage":{"input_tokens":800,"output_tokens":68,"thinking_tokens":24,"cache_read_tokens":1600,"total_tokens":868}}}';

  test("実機 agy 1.5.30 の result をそのまま読む：usage の鍵が合い、会話ごとの累計として写る", async () => {
    const { d, made, spec } = mk(homeOf());
    const rt = d.start(spec(), host());
    rt.send({ id: "d-1", text: "1+1", fromHuman: true });
    const child = made[0];
    child.emit({ event: "init", conversation_id: "agy-1", init: {} });
    child.emit(userStep(0));
    child.emitRaw(REAL_RESULT_1);
    rt.send({ id: "d-2", text: "もう一度", fromHuman: true });
    child.emit(userStep(2));
    child.emitRaw(REAL_RESULT_2);
    // 2 ターン目の turnEnd が来たら止める（来ない場合に待ち続けない）
    const all: RuntimeEvent[] = [];
    for await (const e of rt.events) {
      all.push(e);
      if (all.filter((x) => x.t === "turnEnd").length === 2) break;
    }
    const got = all.filter((e) => e.t === "turnEnd");
    expect(got).toEqual([
      { t: "turnEnd", ok: true, ids: ["d-1"], usage: { cumulative: true, byModel: { "gemini-4-hydrogen-high": { input: 400, output: 34, cacheRead: 800, cacheWrite: 0, reasoning: 12 } } } },
      { t: "turnEnd", ok: true, ids: ["d-2"], usage: { cumulative: true, byModel: { "gemini-4-hydrogen-high": { input: 800, output: 68, cacheRead: 1600, cacheWrite: 0, reasoning: 24 } } } },
    ]);
    rt.close();
  });

  // 利用枠は、会話のプロセスとは別に `agy -p "/usage" --output-format json` を 1 回だけ起こして読む
  test("実機の /usage を、5 時間・週間の 4 本に写す（残りの割合を使った割合に直し、きつい方に five_hour・seven_day を付ける）", async () => {
    const { d, made, calls, spec } = mk(homeOf());
    const rt = d.start(spec(), host());
    const pending = rt.usage!();
    await tick();
    expect(calls[1].args).toEqual(["-p", "/usage", "--output-format", "json"]);
    made[1].emitRaw(USAGE_JSON);
    made[1].exit(0);
    expect(await pending).toEqual({
      windows: [
        { id: "five_hour", label: "5 時間（Gemini Models）", usedPercent: 7.1, resetsAt: "2026-12-14T15:26:10Z", windowMinutes: 300, main: true },
        { id: "3p-5h", label: "5 時間（Claude and GPT models）", usedPercent: 0, resetsAt: null, windowMinutes: 300 },
        { id: "seven_day", label: "週間（Gemini Models）", usedPercent: 3.2, resetsAt: "2026-12-19T11:28:00Z", windowMinutes: 10080, main: true },
        { id: "3p-weekly", label: "週間（Claude and GPT models）", usedPercent: 0, resetsAt: null, windowMinutes: 10080 },
      ],
    });
    rt.close();
  });

  test("サインインしていない agy は、その理由をそのまま返す（枠を 0 として出さない）", async () => {
    const { d, made, spec } = mk(homeOf());
    const rt = d.start(spec(), host());
    const pending = rt.usage!();
    await tick();
    made[1].stderr.write("Error: Please sign in to view account usage\n");
    made[1].exit(1);
    const r = await pending;
    expect(r.windows).toEqual([]);
    expect(r.unavailable).toContain("Please sign in");
    rt.close();
  });

  // 実機（サインインしていない agy 1.5.30）が返した行。`result` だけが ERROR で来る
  test("利用枠を取れなかったときの agy の理由を、そのまま見せる", async () => {
    const { d, made, spec } = mk(homeOf());
    const rt = d.start(spec(), host());
    const pending = rt.usage!();
    await tick();
    made[1].emitRaw('{"conversation_id":"","status":"ERROR","response":"","error":"authentication failed or timed out","duration_seconds":0,"num_turns":0,"usage":{"input_tokens":0,"output_tokens":0,"thinking_tokens":0,"cache_read_tokens":0,"total_tokens":0},"finished_reason":"error"}');
    made[1].exit(0);
    const r = await pending;
    expect(r.windows).toEqual([]);
    expect(r.unavailable).toBe("authentication failed or timed out");
    rt.close();
  });

  test("枠が空のとき（アカウントが枠を持たない）は、窓を出さずに理由を返す", async () => {
    const { d, made, spec } = mk(homeOf());
    const rt = d.start(spec(), host());
    const pending = rt.usage!();
    await tick();
    made[1].emitRaw('{"status":"SUCCESS","command":{"name":"usage","data":{"groups":[]}}}');
    made[1].exit(0);
    const r = await pending;
    expect(r.windows).toEqual([]);
    expect(r.unavailable).toBe("利用枠の情報が無い");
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

  test("子（サブエージェント）の歩と、子が終わった合図は、本体の項目にしない", async () => {
    const { d, made, spec } = mk(homeOf());
    const rt = d.start(spec(), host());
    const child = made[0];
    rt.send({ id: "d-1", text: "調べて", fromHuman: true });
    child.emit({ event: "init", conversation_id: "agy-1", init: {} });
    child.emit(userStep(0));
    // 子を起こした歩（agy 1.3.1 は最初から subagent、1.3.3 は DONE で subagent になる）と、子が終わったときの空の system_message
    child.emit({
      event: "step_update",
      step_update: {
        conversation_id: "agy-1",
        step_index: 1,
        state: "DONE",
        step_type: "subagent",
        tool_name: "invoke_subagent",
        subagent_info: { subagents: [{ type_name: "research", role: "Alpha", conversation_id: "agy-child-1", log_uri: "file:///tmp/child/transcript.jsonl" }] },
      },
    });
    child.emit({ event: "step_update", step_update: { conversation_id: "agy-1", step_index: 2, state: "DONE", step_type: "system_message" } });
    child.emit(textStep(3, "子の報告では、こうでした", "DONE"));
    child.emit(result());
    await tick();
    const view = { label: "ボブ", labelOf: (n: string) => n };
    // 子の本文が本体の assistant の行になることはない（本文は親の応答だけ）
    const items = d.readTranscript("conv-1", undefined, view).items;
    expect(items.filter((i) => i.kind === "assistant").map((i) => i.text)).toEqual(["子の報告では、こうでした"]);
    expect(items.filter((i) => i.kind === "user").map((i) => i.text)).toEqual(["調べて"]);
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
    await rt.interrupt(); // 目印で確定させる（pending は result や目印を待つ）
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

// agy の子（サブエージェント）は親の許可の範囲と sandbox の設定を継承する（agy の docs: Subagents の Permissions and configuration inheritance）。
// 子は同じ global の設定を読むので、「子にも効く」の下限は、agy を起こす前に書き終えていること（新しい会話でも続きでも）。
// 何を書くかは lib/mcp/endpoint.ts の writeSettings、順番と、どの会話で書くかはこのドライバの持ち分
describe("事前設定（許可と trust）を書いてから起こす", () => {
  test("新しい会話でも続きでも、agy を起こす前に global の設定を書く", () => {
    const trace: string[] = [];
    const bridge: McpBridge = {
      command: ["/usr/bin/bun", "/eng/main.ts", "mcp-bridge"],
      register: () => void trace.push("register"),
      open: ({ agent }) => {
        trace.push(`open:${agent}`);
        return { env: {}, close: () => {} };
      },
    };
    const home = homeOf();
    const { d, spec } = mk(home, { bridge, trace });
    d.start(spec({ sessionId: "conv-1", resume: false }), host()).close();
    mkdirSync(join(home, "antigravity"), { recursive: true });
    writeFileSync(join(home, "antigravity", "conv-2.jsonl"), `${JSON.stringify({ event: "init", conversation_id: "agy-2", init: {} })}\n`);
    d.start(spec({ sessionId: "conv-2", resume: true }), host()).close();
    expect(trace).toEqual(["register", "open:bob", "spawn", "register", "open:bob", "spawn"]);
  });

  test("道具を渡さない会話でも書く（設定は会話ではなく機械に 1 本で、子もそれを読む）", () => {
    const trace: string[] = [];
    const bridge: McpBridge = { command: [], register: () => void trace.push("register"), open: () => ({ env: {}, close: () => {} }) };
    const { d, spec } = mk(homeOf(), { bridge });
    d.start(spec({ tools: [] }), host()).close();
    expect(trace).toEqual(["register"]);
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

