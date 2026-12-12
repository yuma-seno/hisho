// Antigravity の実行体（adapters/antigravity）の試験。本物の agy は無い環境でも動くよう、子のプロセスは偽物にして、
// stream-json のやり取り（起こす引数・送信・出来事への写し・自前 JSONL の読み出し・再開）を確かめる
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PassThrough } from "node:stream";
import { findAgy } from "../lib/adapters/antigravity/agy-path.ts";
import { antigravityDefReader } from "../lib/adapters/antigravity/definition.ts";
import { antigravityDriver, effortLabel, modelLabel, type AntigravityDeps } from "../lib/adapters/antigravity/driver.ts";
import type { LaunchSpec, ProcessHost, RuntimeEvent, RuntimeHost, RuntimeSession } from "../lib/core/ports.ts";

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

function mk(home: string, bridge?: AntigravityDeps["bridge"]) {
  const made: FakeChild[] = [];
  const calls: { cmd: string; args: string[]; o: { cwd: string; env: Record<string, string | undefined> } }[] = [];
  const killed: string[] = [];
  const d = antigravityDriver({
    homes: () => [home],
    os: fakeOs(killed),
    find: () => ({ ok: true, path: "/usr/local/bin/agy" }),
    bridge,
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
    const rt = d.start(spec({ instructions: "", toolInstructions: "" }), host());
    expect(calls[0].cmd).toBe("/usr/local/bin/agy");
    expect(calls[0].args).toEqual(["--input-format", "stream-json", "--output-format", "stream-json", "--model", "gemini-4-hydrogen-high", "--effort", "high"]);
    expect(calls[0].o.cwd).toBe(root);
    rt.send({ id: "d-1", text: "こんにちは", fromHuman: true });
    expect(JSON.parse(made[0].written[0])).toEqual({ event: "user", message: { content: "こんにちは" } });
    rt.close();
  });

  test("新しい会話の 1 通目に、役目と道具の使い方を前置きする（2 通目からは本文だけ）", async () => {
    const { d, made, spec } = mk(homeOf());
    const rt = d.start(spec({ instructions: "# あなたの役目: ボブ", toolInstructions: "send は相手を待たずにすぐ戻る" }), host());
    rt.send({ id: "d-1", text: "こんにちは", fromHuman: true });
    rt.send({ id: "d-2", text: "もう一度", fromHuman: true });
    const content = made[0].written.map((w) => JSON.parse(w).message.content as string);
    expect(content[0]).toContain("# あなたの役目: ボブ");
    expect(content[0]).toContain("send は相手を待たずにすぐ戻る");
    expect(content[0].endsWith("こんにちは")).toBe(true);
    expect(content[1]).toBe("もう一度");
    // 会話の写しに残るのは、届けた本文だけ（前置きは混ぜない）
    const child = made[0];
    child.emit({ event: "init", conversation_id: "agy-b", init: {} });
    child.emit(userStep(0));
    child.emit(userStep(1));
    await tick();
    expect(d.readTranscript("conv-1", undefined, { label: "ボブ", labelOf: (n) => n }).items.map((i) => i.text)).toEqual(["こんにちは", "もう一度"]);
    rt.close();
  });

  test("続き（前の agy の会話を開く）では前置きしない", () => {
    const home = join(root, "agents", "erin");
    mkdirSync(join(home, "antigravity"), { recursive: true });
    writeFileSync(join(home, "antigravity", "conv-7.jsonl"), `${JSON.stringify({ event: "init", conversation_id: "agy-7", init: {} })}\n`);
    const { d, made, spec } = mk(home);
    const rt = d.start(spec({ agent: "erin", sessionId: "conv-7", resume: true, instructions: "役目", toolInstructions: "道具" }), host());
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

  test("自前の JSONL：本文は result の response を採る（text_delta の連結は、それより短い）", async () => {
    const { d, made, spec } = mk(homeOf());
    const view = { label: "ボブ", labelOf: (n: string) => n };
    const rt = d.start(spec(), host());
    rt.send({ id: "d-1", text: "こんにちは", fromHuman: true });
    const child = made[0];
    child.emit({ event: "init", conversation_id: "agy-1", init: {} });
    child.emit(userStep(0));
    // 実機の stream は、本文の先頭しか text_delta に載せない（#213 の確認 5：全部連結しても result.response より短い）
    child.emit(textStep(1, "今日は", "ACTIVE"));
    child.emit(textStep(1, "いい天気", "ACTIVE"));
    child.emit({ event: "step_update", step_update: { conversation_id: "agy-1", step_index: 1, state: "DONE", step_type: "agent_response" } });
    child.emit({ event: "result", result: { conversation_id: "agy-1", status: "SUCCESS", response: "今日はいい天気ですね。明日も晴れるといいです。" } });
    await tick();
    const items = d.readTranscript("conv-1", undefined, view).items;
    expect(items.map((i) => [i.kind, i.text])).toEqual([
      ["user", "こんにちは"],
      ["assistant", "今日はいい天気ですね。明日も晴れるといいです。"],
    ]);
    rt.close();
  });

  test("自前の JSONL：result が来ないターン（中断）は、運転手の目印（hisho-turn-end）で確定する", async () => {
    const { d, made, spec } = mk(homeOf());
    const view = { label: "ボブ", labelOf: (n: string) => n };
    const rt = d.start(spec(), host());
    rt.send({ id: "d-1", text: "こんにちは", fromHuman: true });
    const child = made[0];
    child.emit({ event: "init", conversation_id: "agy-1", init: {} });
    child.emit(userStep(0));
    child.emit(textStep(1, "今日は", "ACTIVE"));
    child.emit(textStep(1, "いい天気", "ACTIVE"));
    child.emit({ event: "step_update", step_update: { conversation_id: "agy-1", step_index: 1, state: "DONE", step_type: "agent_response" } });
    await tick();
    // 1 回目の読み：result は来ない。本文はまだ確定しない（pending は読みをまたぐ）
    const first = d.readTranscript("conv-1", undefined, view);
    expect(first.items.map((i) => i.kind)).toEqual(["user"]);
    await rt.interrupt(); // 中断：目印の行が書かれる
    await tick();
    const second = d.readTranscript("conv-1", first.next, view);
    expect(second.items.map((i) => [i.kind, i.text])).toEqual([["assistant", "今日はいい天気"]]);
    rt.close();
  });

  test("自前の JSONL：DONE と result のあいだで読みが挟まっても、本文は result.response で確定する（見回しの読みの切り分け）", async () => {
    const { d, made, spec } = mk(homeOf());
    const view = { label: "ボブ", labelOf: (n: string) => n };
    const rt = d.start(spec(), host());
    rt.send({ id: "d-1", text: "こんにちは", fromHuman: true });
    const child = made[0];
    child.emit({ event: "init", conversation_id: "agy-1", init: {} });
    child.emit(userStep(0));
    child.emit(textStep(1, "今日は", "ACTIVE"));
    child.emit(textStep(1, "いい天気", "ACTIVE"));
    child.emit({ event: "step_update", step_update: { conversation_id: "agy-1", step_index: 1, state: "DONE", step_type: "agent_response" } });
    await tick();
    // 1 回目の読み：見回し（catchUp）が DONE のあと、result の前に挟まる。ここでは本文を確定させない
    const first = d.readTranscript("conv-1", undefined, view);
    expect(first.items.map((i) => [i.kind, i.text])).toEqual([["user", "こんにちは"]]);
    // result は次の読みで来る
    child.emit({ event: "result", result: { conversation_id: "agy-1", status: "SUCCESS", response: "今日はいい天気ですね。明日も晴れるといいです。" } });
    await tick();
    const second = d.readTranscript("conv-1", first.next, view);
    expect(second.items.map((i) => [i.kind, i.text])).toEqual([["assistant", "今日はいい天気ですね。明日も晴れるといいです。"]]);
    rt.close();
  });

  test("自前の JSONL：DONE のあとに別の step（checkpoint）が挟まり、result がその後でも、本文は result.response で確定する", async () => {
    const { d, made, spec } = mk(homeOf());
    const view = { label: "ボブ", labelOf: (n: string) => n };
    const rt = d.start(spec(), host());
    rt.send({ id: "d-1", text: "こんにちは", fromHuman: true });
    const child = made[0];
    child.emit({ event: "init", conversation_id: "agy-1", init: {} });
    child.emit(userStep(0));
    child.emit(textStep(1, "今日はいい天気", "ACTIVE"));
    child.emit({ event: "step_update", step_update: { conversation_id: "agy-1", step_index: 1, state: "DONE", step_type: "agent_response" } });
    child.emit({ event: "step_update", step_update: { conversation_id: "agy-1", step_index: 2, state: "DONE", step_type: "checkpoint" } });
    child.emit({ event: "result", result: { conversation_id: "agy-1", status: "SUCCESS", response: "今日はいい天気ですね。明日も晴れるといいです。" } });
    await tick();
    const items = d.readTranscript("conv-1", undefined, view).items;
    expect(items.map((i) => [i.kind, i.text])).toEqual([
      ["user", "こんにちは"],
      ["assistant", "今日はいい天気ですね。明日も晴れるといいです。"],
    ]);
    rt.close();
  });

  test("自前の JSONL：中断の目印（hisho-turn-end）で、読みをまたいだ pending を確定させる", async () => {
    const { d, made, spec } = mk(homeOf());
    const view = { label: "ボブ", labelOf: (n: string) => n };
    const rt = d.start(spec(), host());
    rt.send({ id: "d-1", text: "こんにちは", fromHuman: true });
    const child = made[0];
    child.emit({ event: "init", conversation_id: "agy-1", init: {} });
    child.emit(userStep(0));
    child.emit(textStep(1, "今日は", "ACTIVE"));
    child.emit(textStep(1, "いい天気", "ACTIVE"));
    child.emit({ event: "step_update", step_update: { conversation_id: "agy-1", step_index: 1, state: "DONE", step_type: "agent_response" } });
    await tick();
    const first = d.readTranscript("conv-1", undefined, view);
    expect(first.items.map((i) => i.kind)).toEqual(["user"]); // 本文はまだ確定しない
    await rt.interrupt(); // 中断：目印の行が書かれる
    await tick();
    const second = d.readTranscript("conv-1", first.next, view);
    expect(second.items.map((i) => [i.kind, i.text])).toEqual([["assistant", "今日はいい天気"]]);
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

  test("道具の中継：この会話の控えの場所を agy に渡し、閉じたら橋を閉じる", () => {
    const opened: { agent: string; tools: number }[] = [];
    const closed: string[] = [];
    const rec = { HISHO_MCP_RECORD: "/tmp/antigravity-record.json" };
    const bridge: AntigravityDeps["bridge"] = {
      open: (a) => {
        opened.push({ agent: a.agent, tools: a.tools.length });
        return { env: rec, close: () => void closed.push(a.agent) };
      },
    };
    const { d, calls, spec } = mk(homeOf(), bridge);
    const rt = d.start(spec(), host());
    expect(opened).toEqual([{ agent: "bob", tools: 0 }]);
    expect(calls[0].o.env.HISHO_MCP_RECORD).toBe(rec.HISHO_MCP_RECORD);
    rt.close();
    rt.close();
    expect(closed).toEqual(["bob"]);
    // 橋を渡さなければ、控えの場所も渡さない（道具の中継をしない）
    const plain = mk(homeOf());
    plain.d.start(plain.spec(), host()).close();
    expect(plain.calls[0].o.env.HISHO_MCP_RECORD).toBeUndefined();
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
