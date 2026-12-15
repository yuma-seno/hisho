// Codex の実行体（adapters/codex）の試験。本物の codex は無い環境でも動くよう、子のプロセスは偽物にして、
// JSONL のやり取り（1 ターン 1 プロセス・起こす引数・stdin への配送・出来事への写し・自前 JSONL の読み出し・続き）を確かめる
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PassThrough } from "node:stream";
import { z } from "zod";
import { findCodex } from "../lib/adapters/codex/codex-path.ts";
import { codexDefReader } from "../lib/adapters/codex/definition.ts";
import { codexDriver } from "../lib/adapters/codex/driver.ts";
import type { LaunchSpec, ProcessHost, RuntimeEvent, RuntimeHost, RuntimeSession, ToolDef } from "../lib/core/ports.ts";
import type { McpBridge } from "../lib/mcp/endpoint.ts";

const root = mkdtempSync(join(tmpdir(), "aw-codex-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

const tick = (ms = 1) => new Promise((r) => setTimeout(r, ms));

// 試験ごとに別のエージェントの家（同じ会話 ID でも、前の試験の会話ファイルを読まない）
let seq = 0;
const homeOf = () => join(root, `home-${++seq}`);

// 偽の子：stdin に書かれたものを記録し、emit で流した行を codex の stdout として読ませる
class FakeChild {
  stdout = new PassThrough();
  stderr = new PassThrough();
  written: string[] = [];
  stdinClosed = false;
  stdin = { write: (s: string) => void this.written.push(s), end: () => void (this.stdinClosed = true) };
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

function mk(home: string, bridge?: McpBridge) {
  const made: FakeChild[] = [];
  const calls: { cmd: string; args: string[]; o: { cwd: string; env: NodeJS.ProcessEnv } }[] = [];
  const killed: string[] = [];
  const d = codexDriver({
    homes: () => [home],
    os: fakeOs(killed),
    sessions: () => join(home, "sessions"), // 本物の ~/.codex/sessions を読まない（試験ごとの家の下）
    find: () => ({ ok: true, launch: { path: "/usr/local/bin/codex" } }),
    ...(bridge ? { bridge } : {}),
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
    model: "gpt-5-codex",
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

// codex 自身の控え（~/.codex/sessions/<年>/<月>/<日>/rollout-<日時>-<thread_id>.jsonl）の合成。
// アダプタは thread_id を名前に含むファイルを探し、最後の turn_context の model を読む
function rollout(home: string, thread: string, lines: object[]) {
  const dir = join(home, "sessions", "2026", "12", "14");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `rollout-2026-12-14T00-00-00-${thread}.jsonl`), `${lines.map((l) => JSON.stringify(l)).join("\n")}\n`);
}

const started = (thread = "th-1") => ({ type: "thread.started", thread_id: thread });
const turnStarted = () => ({ type: "turn.started" });
const said = (text: string) => ({ type: "item.completed", item: { id: "item_1", type: "agent_message", text } });
const done = (usage = { input_tokens: 1200, cached_input_tokens: 800, output_tokens: 300, reasoning_output_tokens: 120 }) => ({ type: "turn.completed", usage });
const failed = (message = "model not found") => ({ type: "turn.failed", error: { message } });

describe("起こす・送る・出来事に訳す", () => {
  test("send するまで起こさない。初回は codex exec で、本文は stdin に書く", () => {
    const { d, made, calls, spec } = mk(homeOf());
    const rt = d.start(spec(), host());
    expect(calls.length).toBe(0); // 1 ターン 1 プロセス：送られてから起こす
    rt.send({ id: "d-1", text: "こんにちは", fromHuman: true });
    expect(calls[0].cmd).toBe("/usr/local/bin/codex");
    expect(calls[0].args).toEqual(["exec", "--json", "--skip-git-repo-check", "-m", "gpt-5-codex", "-c", 'model_reasoning_effort="high"', "-"]);
    expect(calls[0].o.cwd).toBe(root);
    expect(made[0].written).toEqual(["こんにちは"]);
    expect(made[0].stdinClosed).toBe(true); // 開いたままだと、codex が本文を待ち続ける
    rt.close();
  });

  test("thread.started → connected、最初の行 → taken、turn.completed → turnEnd と usage。usage はそのターンの分。input_tokens は cached の内数なので非キャッシュ分に直す（#333）", async () => {
    const { d, made, spec } = mk(homeOf());
    const rt = d.start(spec(), host());
    rt.send({ id: "d-1", text: "こんにちは", fromHuman: true });
    const child = made[0];
    child.emit(started());
    child.emit(turnStarted());
    child.emit(said("こちらこそ"));
    child.emit(done());
    await tick();
    expect(await take(rt, 4)).toEqual([
      { t: "connected", sessionId: "conv-1", model: "gpt-5-codex" },
      { t: "taken", ids: ["d-1"] },
      { t: "turnEnd", ok: true, ids: ["d-1"], usage: { cumulative: false, byModel: { "gpt-5-codex": { input: 400, output: 300, cacheRead: 800, cacheWrite: 0, reasoning: 120 } } } }, // input 400 = 1200 − 800（cached の内数）
      { t: "state", busy: false },
    ]);
    child.exit(0); // ターンが終わればプロセスも終わる
    rt.close();
  });

  // 実測（docs/codex-verification.md の確認 7、codex-cli 0.177.4）の形：input_tokens 13518、cached_input_tokens 10496、total_tokens 13523。
  // total = input + output なので cached は input の内数。重み（input + output + cacheRead）は total_tokens と一致しなければならない（#333）
  test("実測の usage で、重みの合計が total_tokens と一致する（cached を二重に数えない）", async () => {
    const { d, made, spec } = mk(homeOf());
    const rt = d.start(spec(), host());
    rt.send({ id: "d-1", text: "こんにちは", fromHuman: true });
    const child = made[0];
    child.emit(started());
    child.emit(turnStarted());
    child.emit(said("2"));
    child.emit(done({ input_tokens: 13518, cached_input_tokens: 10496, cache_write_input_tokens: 0, output_tokens: 5, reasoning_output_tokens: 0 }));
    await tick();
    const events = await take(rt, 4);
    const u = events.find((e) => e.t === "turnEnd")!.usage!.byModel["gpt-5-codex"];
    expect(u).toEqual({ input: 3022, output: 5, cacheRead: 10496, cacheWrite: 0, reasoning: 0 });
    expect(u.input + u.output + u.cacheRead).toBe(13523); // total_tokens と一致
    child.exit(0);
    rt.close();
  });

  test("控えの最後の turn_context から実モデルを読み、turnEnd の直前に model を出して usage の鍵を実モデルにする", async () => {
    const home = homeOf();
    rollout(home, "th-1", [
      { type: "session_meta", payload: { id: "th-1" } },
      { type: "turn_context", payload: { model: "gpt-5.1-codex-max" } },
      { type: "turn_context", payload: { model: "gpt-5.1-codex-mini" } }, // 最後の 1 つ（走ったモデル）を採る
    ]);
    const { d, made, spec } = mk(home);
    const rt = d.start(spec(), host());
    rt.send({ id: "d-1", text: "こんにちは", fromHuman: true });
    const child = made[0];
    child.emit(started());
    child.emit(turnStarted());
    child.emit(said("こちらこそ"));
    child.emit(done());
    await tick();
    expect(await take(rt, 5)).toEqual([
      { t: "connected", sessionId: "conv-1", model: "gpt-5-codex" }, // 起こしたときは要求値
      { t: "taken", ids: ["d-1"] },
      { t: "model", model: "gpt-5.1-codex-mini" }, // 実モデル（-m で指定した値ではない）
      { t: "turnEnd", ok: true, ids: ["d-1"], usage: { cumulative: false, byModel: { "gpt-5.1-codex-mini": { input: 400, output: 300, cacheRead: 800, cacheWrite: 0, reasoning: 120 } } } },
      { t: "state", busy: false },
    ]);
    child.exit(0);
    rt.close();
  });

  test("控えが無い・欄が無いときは model を出さず、要求したモデルのまま報告する（ログは会話ごとに 1 行まで）", async () => {
    const home = homeOf();
    rollout(home, "th-1", [{ type: "session_meta", payload: { id: "th-1" } }]); // turn_context が無い控え
    const logs: string[] = [];
    const { d, made, spec } = mk(home);
    const rt = d.start(spec(), host(logs));
    rt.send({ id: "d-1", text: "1 回目", fromHuman: true });
    const first = made[0];
    first.emit(started());
    first.emit(turnStarted());
    first.emit(said("はい"));
    first.emit(done());
    first.exit(0);
    rt.send({ id: "d-2", text: "2 回目", fromHuman: true });
    const second = made[1];
    second.emit(started());
    second.emit(turnStarted());
    second.emit(said("はい"));
    second.emit(done());
    await tick();
    const events = await take(rt, 7);
    expect(events.filter((e) => e.t === "model")).toEqual([]); // 実モデルが分からないので何も出さない
    expect(events.flatMap((e) => (e.t === "turnEnd" && e.usage ? Object.keys(e.usage.byModel) : []))).toEqual(["gpt-5-codex", "gpt-5-codex"]); // 要求値のまま
    expect(logs.filter((l) => l.includes("実モデルを読めない")).length).toBe(1); // 2 ターン目は出さない
    second.exit(0);
    rt.close();
  });

  // 利用枠（rate limits）は codex exec --json の出来事には乗らず、控えの event_msg/token_count にだけ残る（実測。確認 7）。
  // 実測の形（free プランの 1 ターン）をそのまま置いて読む口（usage()）を確かめる
  test("控えの token_count の rate_limits を usage() で読む。primary が窓になり、secondary: null は窓を出さない", async () => {
    const home = homeOf();
    // 実測（docs/codex-verification.md の確認 7、codex-cli 0.177.4）の行の形。free プランは primary が 30 日（43200 分）で secondary は null
    rollout(home, "th-1", [
      { type: "session_meta", payload: { id: "th-1" } },
      { timestamp: "2026-12-15T00:00:00.000Z", type: "event_msg", payload: { type: "token_count", info: { total_token_usage: {} }, rate_limits: { limit_id: "codex", limit_name: null, primary: { used_percent: 4.0, window_minutes: 43200, resets_at: 1799846272 }, secondary: null, credits: { has_credits: false, unlimited: false, balance: null }, individual_limit: null, spend_control_reached: null, plan_type: "free", rate_limit_reached_type: null } } },
    ]);
    const { d, made, spec } = mk(home);
    const rt = d.start(spec(), host());
    rt.send({ id: "d-1", text: "こんにちは", fromHuman: true });
    const child = made[0];
    child.emit(started()); // thread_id が決まってから控えを引く
    await tick();
    expect(await rt.usage!()).toEqual({
      windows: [{ id: "window_43200", label: "30 日", usedPercent: 4, resetsAt: new Date(1799846272 * 1000).toISOString(), windowMinutes: 43200 }],
    });
    child.exit(0);
    rt.close();
  });

  test("rate_limits に 5 時間と 7 日の窓があるプランでは、推移の控えが読む id（five_hour・seven_day）で出す", async () => {
    const home = homeOf();
    rollout(home, "th-1", [
      { type: "session_meta", payload: { id: "th-1" } },
      { type: "event_msg", payload: { type: "token_count", rate_limits: { primary: { used_percent: 12.5, window_minutes: 300, resets_at: 1799800000 }, secondary: { used_percent: 3.2, window_minutes: 10080, resets_at: 1799900000 } } } },
    ]);
    const { d, made, spec } = mk(home);
    const rt = d.start(spec(), host());
    rt.send({ id: "d-1", text: "こんにちは", fromHuman: true });
    const child = made[0];
    child.emit(started());
    await tick();
    expect((await rt.usage!()).windows.map((w) => [w.id, w.label, w.usedPercent])).toEqual([
      ["five_hour", "5 時間", 12.5],
      ["seven_day", "7 日", 3.2],
    ]);
    child.exit(0);
    rt.close();
  });

  test("控えが無い・rate_limits が無い・thread がまだ無いときは、窓を空で返す（「取れなかった」ではなく「まだ無い」）", async () => {
    const home = homeOf();
    rollout(home, "th-1", [{ type: "session_meta", payload: { id: "th-1" } }]); // token_count の無い控え
    const { d, made, spec } = mk(home);
    const rt = d.start(spec(), host());
    expect(await rt.usage!()).toEqual({ windows: [] }); // まだ thread.started が来ていない
    rt.send({ id: "d-1", text: "こんにちは", fromHuman: true });
    const child = made[0];
    child.emit(started());
    await tick();
    expect(await rt.usage!()).toEqual({ windows: [] }); // 控えに rate_limits が無い
    child.exit(0);
    rt.close();
  });

  test("自前の JSONL：送った本文と応答が、会話 ID で読める項目になる", async () => {
    const { d, made, spec } = mk(homeOf());
    const rt = d.start(spec(), host());
    rt.send({ id: "d-1", text: "こんにちは", fromHuman: true });
    const child = made[0];
    child.emit(started());
    child.emit(turnStarted());
    child.emit(said("こちらこそ"));
    child.emit(done());
    child.exit(0);
    rt.send({ id: "d-2", text: '<workspace-message from="秘書" agent="secretary">\n報告です\n</workspace-message>', fromHuman: false });
    const second = made[1];
    second.emit(started());
    second.emit(turnStarted());
    second.emit(said("了解"));
    second.emit(done());
    await tick();
    const view = { label: "ボブ", labelOf: (n: string) => n };
    const first = d.readTranscript("conv-1", undefined, view);
    expect(first.items.map((i) => [i.kind, i.text, i.from])).toEqual([
      ["user", "こんにちは", undefined],
      ["assistant", "こちらこそ", undefined],
      ["peer-in", "報告です", "秘書"],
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

  test("子（サブエージェント）の行は、本体の項目にしない", async () => {
    const { d, made, spec } = mk(homeOf());
    const rt = d.start(spec(), host());
    rt.send({ id: "d-1", text: "調べて", fromHuman: true });
    const child = made[0];
    child.emit(started());
    child.emit(turnStarted());
    // 子を起こした記録（collab_tool_call の spawn_agent）と、そのあとの子の動き。どちらも親の thread に来るが、子の本文ではない
    child.emit({
      type: "item.completed",
      item: { id: "item_2", type: "collab_tool_call", tool: "spawn_agent", sender_thread_id: "th-1", receiver_thread_ids: ["th-child"], prompt: null, agents_states: {}, status: "completed" },
    });
    child.emit({ type: "item.completed", item: { id: "item_3", type: "sub_agent_activity", kind: "completed" } });
    child.emit(said("子の報告では、こうでした"));
    child.emit(done());
    await tick();
    const view = { label: "ボブ", labelOf: (n: string) => n };
    // 子の本文が本体の assistant の行になることはない（本文は親の応答だけ）
    const items = d.readTranscript("conv-1", undefined, view).items;
    expect(items.filter((i) => i.kind === "assistant").map((i) => i.text)).toEqual(["子の報告では、こうでした"]);
    expect(items.filter((i) => i.kind === "user").map((i) => i.text)).toEqual(["調べて"]);
    child.exit(0);
    rt.close();
  });

  test("2 通目は次のプロセス。1 本目が終わるまでは起こさず、控えた thread_id で続きを開く", async () => {
    const { d, made, calls, spec } = mk(homeOf());
    const rt = d.start(spec(), host());
    rt.send({ id: "d-1", text: "1 通目", fromHuman: true });
    rt.send({ id: "d-2", text: "2 通目", fromHuman: true });
    expect(calls.length).toBe(1); // 1 ターン 1 プロセス
    const child = made[0];
    child.emit(started());
    child.emit(turnStarted());
    child.emit(done());
    await tick();
    // 次の配送が残っているので、手すきにはしない
    expect((await take(rt, 3)).map((e) => e.t)).toEqual(["connected", "taken", "turnEnd"]);
    child.exit(0);
    expect(calls.length).toBe(2);
    expect(calls[1].args.slice(-3)).toEqual(["resume", "th-1", "-"]);
    expect(made[1].written).toEqual(["2 通目"]);
    made[1].emit(started());
    made[1].emit(turnStarted());
    made[1].emit(done());
    await tick();
    const ev = await take(rt, 3);
    expect(ev[0]).toEqual({ t: "taken", ids: ["d-2"] });
    expect(ev[1]).toMatchObject({ t: "turnEnd", ok: true, ids: ["d-2"] });
    expect(ev[2]).toEqual({ t: "state", busy: false });
    rt.close();
  });

  test("失敗した turn は ok:false と理由。ids で、そのターンが取り込んだ配送を知らせる", async () => {
    const { d, made, spec } = mk(homeOf());
    const rt = d.start(spec(), host());
    rt.send({ id: "d-1", text: "x", fromHuman: true });
    const child = made[0];
    child.emit(started());
    child.emit(turnStarted());
    child.emit(failed());
    await tick();
    const ev = await take(rt, 3);
    expect(ev[2]).toMatchObject({ t: "turnEnd", ok: false, ids: ["d-1"] });
    if (ev[2].t === "turnEnd") expect(ev[2].message).toContain("model not found");
    rt.close();
  });

  test("error の出来事も失敗として訳す。取り込みの印が出る前なら、その配送は取り込まれていない", async () => {
    const { d, made, spec } = mk(homeOf());
    const rt = d.start(spec(), host());
    rt.send({ id: "d-1", text: "x", fromHuman: true });
    const child = made[0];
    child.emit(started());
    child.emit({ type: "error", message: "stream interrupted" });
    await tick();
    const ev = await take(rt, 2);
    expect(ev[1]).toMatchObject({ t: "turnEnd", ok: false }); // ids が無い＝どの配送のターンか分からない
    if (ev[1].t === "turnEnd") expect(ev[1].message).toContain("stream interrupted");
    rt.close();
  });

  test("stdout のチャンクが文字の途中で切れても、本文が化けない", async () => {
    const { d, made, spec } = mk(homeOf());
    const rt = d.start(spec(), host());
    rt.send({ id: "d-1", text: "x", fromHuman: true });
    const line = `${JSON.stringify(said("日本語の本文です"))}\n`;
    const bytes = Buffer.from(line, "utf8");
    const cut = bytes.indexOf(Buffer.from("本", "utf8")) + 1; // 「本」の 3 バイトの途中で切る
    made[0].stdout.write(bytes.subarray(0, cut));
    await tick();
    made[0].stdout.write(bytes.subarray(cut));
    await tick();
    const items = d.readTranscript("conv-1", undefined, { label: "ボブ", labelOf: (n: string) => n }).items;
    expect(items.map((i) => i.text)).toEqual(["x", "日本語の本文です"]); // 送った本文も同じファイルに残る
    rt.close();
  });
});

describe("道具（MCP ブリッジ）", () => {
  const tool = (name: string): ToolDef => ({ name, description: `${name} の説明`, input: z.object({}), handle: async () => ({ text: "" }) });
  // 偽の橋：開いた会話（渡した道具と使い方）と、閉じられた会話を控える
  const fakeBridge = (opened: { agent: string; tools: ToolDef[]; instructions?: string }[], closed: string[]): McpBridge => ({
    command: ["/usr/bin/bun", "/eng/main.ts", "mcp-bridge"],
    open({ agent, tools, instructions }) {
      opened.push({ agent, tools, instructions });
      return { env: { HISHO_MCP_RECORD: `/mcp/${agent}.json` }, close: () => void closed.push(agent) };
    },
  });
  // codex に渡す MCP サーバの設定（-c の組）。控えの場所は引数ではなく環境で渡す
  const MCP = [
    "-c", 'mcp_servers.hisho-bridge.command="/usr/bin/bun"',
    "-c", 'mcp_servers.hisho-bridge.args=["/eng/main.ts","mcp-bridge"]',
    "-c", 'mcp_servers.hisho-bridge.env_vars=["HISHO_MCP_RECORD"]',
    "-c", 'mcp_servers.hisho-bridge.default_tools_approval_mode="approve"',
  ];

  test("道具は MCP サーバとして起動引数で渡す。控えの場所は環境、使い方は MCP の instructions に載せる", () => {
    const opened: { agent: string; tools: ToolDef[]; instructions?: string }[] = [];
    const closed: string[] = [];
    const { d, calls, spec } = mk(homeOf(), fakeBridge(opened, closed));
    const rt = d.start(spec({ tools: [tool("send"), tool("todo_add")], toolInstructions: "道具の使い方の説明" }), host());
    rt.send({ id: "d-1", text: "x", fromHuman: true });
    expect(opened.length).toBe(1); // 会話で 1 回だけ開く
    expect(opened[0].agent).toBe("bob");
    expect(opened[0].tools.map((t) => t.name)).toEqual(["send", "todo_add"]);
    expect(opened[0].instructions).toBe("道具の使い方の説明");
    expect(calls[0].args).toEqual(["exec", "--json", "--skip-git-repo-check", "-m", "gpt-5-codex", "-c", 'model_reasoning_effort="high"', ...MCP, "-"]);
    expect(calls[0].o.env.HISHO_MCP_RECORD).toBe("/mcp/bob.json"); // 橋は控えの場所を環境で受け取る
    rt.close();
    expect(closed).toEqual(["bob"]); // 終わった会話のトークンは残さない
  });

  test("続きのターンも、同じ控え・同じ MCP の設定で起こす（控えは会話で 1 つ、プロセスはターンごと）", async () => {
    const opened: { agent: string; tools: ToolDef[]; instructions?: string }[] = [];
    const closed: string[] = [];
    const { d, made, calls, spec } = mk(homeOf(), fakeBridge(opened, closed));
    const rt = d.start(spec({ tools: [tool("send")] }), host());
    rt.send({ id: "d-1", text: "1 通目", fromHuman: true });
    const first = made[0];
    first.emit(started());
    first.emit(turnStarted());
    first.emit(done());
    await tick();
    first.exit(0);
    rt.send({ id: "d-2", text: "2 通目", fromHuman: true });
    expect(opened.length).toBe(1);
    expect(calls.length).toBe(2);
    expect(calls[1].args.join(" ")).toContain('mcp_servers.hisho-bridge.env_vars=["HISHO_MCP_RECORD"]');
    // 許可の事前設定（承認を聞く相手がいないので approve）も、続きのプロセスに同じように載る。
    // codex の許可は設定ファイルではなくそのプロセスの引数で渡すので、載せ忘れると、そのターンの道具が呼べない
    expect(calls[1].args.join(" ")).toContain('mcp_servers.hisho-bridge.default_tools_approval_mode="approve"');
    expect(calls[1].args.slice(-3)).toEqual(["resume", "th-1", "-"]);
    expect(calls[1].o.env.HISHO_MCP_RECORD).toBe("/mcp/bob.json");
    rt.close();
  });

  test("渡す道具が無い会話（spawn の子）は中継しない", () => {
    const opened: { agent: string; tools: ToolDef[]; instructions?: string }[] = [];
    const { d, calls, spec } = mk(homeOf(), fakeBridge(opened, []));
    const rt = d.start(spec(), host()); // tools: []
    rt.send({ id: "d-1", text: "x", fromHuman: true });
    expect(opened).toEqual([]);
    expect(calls[0].args).toEqual(["exec", "--json", "--skip-git-repo-check", "-m", "gpt-5-codex", "-c", 'model_reasoning_effort="high"', "-"]);
    expect(calls[0].o.env.HISHO_MCP_RECORD).toBeUndefined();
    rt.close();
  });

  test("中断でも控えを閉じる（残った codex や橋から道具を呼べない）", async () => {
    const closed: string[] = [];
    const { d, spec } = mk(homeOf(), fakeBridge([], closed));
    const rt = d.start(spec({ tools: [tool("send")] }), host());
    rt.send({ id: "d-1", text: "x", fromHuman: true });
    await rt.interrupt();
    expect(closed).toEqual(["bob"]);
  });
});

describe("続き・止める", () => {
  test("続きは、前の会話ファイルの thread_id を resume に渡す。無ければ新しい会話として起こし、log に書く", () => {
    const home = join(root, "agents", "carol");
    const { d, calls, spec } = mk(home);
    const logs: string[] = [];
    const noThread = d.start(spec({ agent: "carol", sessionId: "conv-9", resume: true }), host(logs));
    noThread.send({ id: "d-1", text: "x", fromHuman: true });
    expect(calls.at(-1)!.args).not.toContain("resume");
    expect(logs.join("\n")).toContain("thread_id が無い");
    noThread.close();
    mkdirSync(join(home, "codex"), { recursive: true });
    writeFileSync(join(home, "codex", "conv-9.jsonl"), `${JSON.stringify(started("th-9"))}\n`);
    const cont = d.start(spec({ agent: "carol", sessionId: "conv-9", resume: true }), host());
    cont.send({ id: "d-2", text: "続き", fromHuman: true });
    expect(calls.at(-1)!.args.slice(-3)).toEqual(["resume", "th-9", "-"]);
    cont.close();
  });

  test("中断はプロセスを止め、ターンの終わり（中断）と手すきを知らせて、出来事の列を終える", async () => {
    const { d, made, killed, spec } = mk(homeOf());
    const rt = d.start(spec(), host());
    rt.send({ id: "d-1", text: "x", fromHuman: true });
    made[0].emit(started());
    made[0].emit(turnStarted());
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
    rt.send({ id: "d-1", text: "x", fromHuman: true });
    made[0].stderr.write("authentication required\n");
    made[0].exit(1);
    await tick();
    const it = rt.events[Symbol.asyncIterator]();
    await expect(it.next()).rejects.toThrow(/終了コード 1.*authentication required/);
  });

  test("ターンの終わりを出さずに終わったら、失敗として知らせる（結果が分からない）", async () => {
    const { d, made, spec } = mk(homeOf());
    const rt = d.start(spec(), host());
    rt.send({ id: "d-1", text: "x", fromHuman: true });
    const child = made[0];
    child.emit(started());
    child.emit(turnStarted());
    await tick();
    child.exit(0);
    await tick();
    const ev = await take(rt, 3);
    expect(ev[2]).toMatchObject({ t: "turnEnd", ok: false, ids: ["d-1"] });
    if (ev[2].t === "turnEnd") expect(ev[2].message).toContain("ターンの終わりを出さずに終わった");
    rt.close();
  });

  test("reap は、コマンドラインが codex の exec だと分かるときだけ残りを止める", () => {
    const killed: string[] = [];
    const d = codexDriver({ homes: () => [], os: { ...fakeOs(killed), cmdlineOf: (pid) => (pid === 1 ? "/usr/local/bin/codex exec --json -" : "node x.js") } });
    d.reap({ pid: 1, sessionId: "conv-1" });
    d.reap({ pid: 2, sessionId: "conv-1" });
    expect(killed).toEqual(["tree:1"]);
  });

  test("spawnFn が投げたら、その配送は失敗の turnEnd に訳す（列から消して例外だけ返さない）", async () => {
    const home = join(root, "agents", "spawn-throw");
    const killed: string[] = [];
    let throwNext = true;
    const d = codexDriver({
      homes: () => [home],
      os: fakeOs(killed),
      find: () => ({ ok: true, launch: { path: "/usr/local/bin/codex" } }),
      spawn: (cmd, args, o) => {
        if (throwNext) throw new Error("EINVAL");
        const c = new FakeChild();
        made.push(c);
        calls.push({ cmd, args, o });
        return c;
      },
    });
    const made: FakeChild[] = [];
    const calls: { cmd: string; args: string[] }[] = [];
    const { spec } = mk(home);
    const rt = d.start(spec({ agent: "spawn-throw", sessionId: "conv-t" }), host());
    rt.send({ id: "d-1", text: "1 通目", fromHuman: true });
    await tick();
    // 1 通目は spawn に失敗したので、その配送の失敗が流れる（ids に入り、取り込まれた印は出ない）
    const ev = await take(rt, 1);
    expect(ev[0]).toMatchObject({ t: "turnEnd", ok: false, ids: ["d-1"] });
    if (ev[0].t === "turnEnd") expect(ev[0].message).toContain("EINVAL");
    expect([...d.confirmDelivered("conv-t", ["d-1"])]).toEqual([]); // codex に届いていない
    // 次の配送は、失敗が核に伝わったうえで普通に進む（inflight に残った文が「処理済み」にならない）
    throwNext = false;
    rt.send({ id: "d-2", text: "2 通目", fromHuman: true });
    const c = made[0];
    c.emit(started("th-t"));
    c.emit(turnStarted());
    c.emit(done());
    await tick();
    const ev2 = await take(rt, 4);
    expect(ev2.map((e) => e.t)).toEqual(["state", "connected", "taken", "turnEnd"]);
    expect(ev2[2]).toMatchObject({ t: "taken", ids: ["d-2"] });
    rt.close();
  });

  test("find が ok:false を返したら、配送は失敗の turnEnd に訳す（例外は流さない）", async () => {
    const home = join(root, "agents", "find-miss");
    const d = codexDriver({ homes: () => [home], os: fakeOs(), find: () => ({ ok: false, message: "codex が見つからない。" }) });
    const rt = d.start({
      ...(mk(home).spec() as LaunchSpec),
      agent: "find-miss",
      sessionId: "conv-f",
      agentHome: home,
    }, host());
    rt.send({ id: "d-1", text: "x", fromHuman: true });
    await tick();
    const ev = await take(rt, 1);
    expect(ev[0]).toMatchObject({ t: "turnEnd", ok: false, ids: ["d-1"] });
    if (ev[0].t === "turnEnd") expect(ev[0].message).toContain("codex が見つからない");
    expect([...d.confirmDelivered("conv-f", ["d-1"])]).toEqual([]);
    rt.close();
  });
});

describe("定義の読み方・置き場所", () => {
  test("model・effort を確かめ、yolo・sandbox を driverConfig に写す（既定は書かない）", () => {
    expect(codexDefReader.read(root, { model: "gpt-5-codex", effort: "High", yolo: true })).toMatchObject({
      model: "gpt-5-codex",
      effort: "high",
      driverConfig: { yolo: true },
    });
    expect(codexDefReader.read(root, { sandbox: "workspace-write" }).driverConfig).toEqual({ sandbox: "workspace-write" });
    expect(codexDefReader.read(root, { model: "bad model", effort: "huge", yolo: false })).toMatchObject({ model: undefined, effort: undefined, driverConfig: {} });
    expect(codexDefReader.read(root, { sandbox: "nope" }).driverConfig).toEqual({});
    expect(codexDefReader.restore(root, { label: "x", body: "y", driverConfig: { sandbox: "workspace-write" } }).driverConfig).toEqual({ sandbox: "workspace-write" });
    expect(codexDefReader.persist({ yolo: true })).toEqual({ driverConfig: { yolo: true } });
  });

  test("許可は既定で渡さない。yolo か sandbox を明示したときだけ渡す（--full-auto は使わない）", () => {
    const home = join(root, "agents", "dave");
    const { d, calls, spec } = mk(home);
    const start = (over: Partial<LaunchSpec>) => {
      const rt = d.start(spec({ agent: "dave", ...over }), host());
      rt.send({ id: "d-1", text: "x", fromHuman: true });
      rt.close();
      return calls.at(-1)!.args;
    };
    const plain = start({ sessionId: "conv-a" });
    expect(plain.some((a) => a.startsWith("--sandbox") || a.startsWith("--dangerously") || a === "--full-auto")).toBe(false);
    expect(start({ sessionId: "conv-b", driverConfig: { yolo: true } })).toContain("--dangerously-bypass-approvals-and-sandbox");
    const writable = start({ sessionId: "conv-c", driverConfig: { sandbox: "workspace-write" } });
    expect(writable[writable.indexOf("--sandbox") + 1]).toBe("workspace-write");
    expect(writable).not.toContain("--dangerously-bypass-approvals-and-sandbox");
  });

  test("readMarks・readMore は持たない（核はこの 2 つが無くても動く）", () => {
    const { d } = mk(homeOf());
    expect(d.readMarks).toBeUndefined();
    expect(d.readMore).toBeUndefined();
  });

  test("checkDef は model・effort・driverConfig の形を断る", () => {
    const { d } = mk(homeOf());
    expect(d.checkDef({})).toBeNull();
    expect(d.checkDef({ model: "gpt-5-codex", effort: "high", driverConfig: { sandbox: "workspace-write" } })).toBeNull();
    expect(d.checkDef({ model: "bad model" })).toContain("model");
    expect(d.checkDef({ effort: "huge" })).toContain("effort");
    expect(d.checkDef({ driverConfig: null })).toContain("driverConfig");
  });

  test("codex は PATH か HISHO_CODEX から探す。無ければ入れ方を添えて止める（preflight も理由を返す）", () => {
    const bin = join(root, "bin");
    mkdirSync(bin, { recursive: true });
    const exe = join(bin, process.platform === "win32" ? "codex.exe" : "codex");
    writeFileSync(exe, "x");
    expect(findCodex({ PATH: bin }, process.platform)).toEqual({ ok: true, launch: { path: exe } });
    expect(findCodex({ PATH: join(root, "empty"), HISHO_CODEX: exe }, process.platform)).toEqual({ ok: true, launch: { path: exe } });
    const miss = findCodex({ PATH: join(root, "empty") }, process.platform);
    expect(miss.ok).toBe(false);
    if (!miss.ok) expect(miss.message).toContain("codex が見つからない");
    const d = codexDriver({ homes: () => [], os: fakeOs(), find: () => miss });
    expect(d.preflight()).toEqual({ ok: false, message: miss.ok ? "" : miss.message });
  });

  test("node で動かす本体（bin/codex.js）は、node を実行役にして起こす", () => {
    const home = join(root, "agents", "js-launch");
    const calls: { cmd: string; args: string[] }[] = [];
    const d = codexDriver({
      homes: () => [home],
      os: fakeOs(),
      find: () => ({ ok: true, launch: { path: "/usr/local/bin/codex.js", node: "/usr/bin/node" } }),
      spawn: (cmd, args, o) => {
        const c = new FakeChild();
        calls.push({ cmd, args, o });
        return c;
      },
    });
    const rt = d.start(mk(home).spec({ sessionId: "conv-js" }), host());
    rt.send({ id: "d-1", text: "x", fromHuman: true });
    expect(calls[0].cmd).toBe("/usr/bin/node");
    expect(calls[0].args[0]).toBe("/usr/local/bin/codex.js");
    expect(calls[0].args[1]).toBe("exec");
    rt.close();
  });

  test("Windows の npm shim（codex.cmd）は本体に引き、.cmd をそのまま返さない", () => {
    if (process.platform !== "win32") return; // win32.join が /tmp のパスを壊すので、Windows の実機でだけ流す（claude-path.test.ts と同じ）
    const shimOf = (pkg: string) =>
      ["@ECHO off", "GOTO start", ":find_dp0", "SET dp0=%~dp0", "EXIT /b", ":start", "SETLOCAL", "CALL :find_dp0", "", 'IF EXIST "%dp0%\\node.exe" (', '  SET "_prog=%dp0%\\node.exe"', ") ELSE (", '  SET "_prog=node"', "  SET PATHEXT=%PATHEXT:;.JS;=;%", ")", "", `endLocal & goto #_undefined_# 2>NUL || title %COMSPEC% & "%_prog%"  "%dp0%\\${pkg.replaceAll("/", "\\")}" %*`, ""].join("\r\n");
    const envOf = (...dirs: string[]) => ({ Path: dirs.map((d) => join(root, d)).join(";") });
    // npm の配置: codex.cmd（shim）→ bin/codex.js（node で動かす）。shim のフォルダの node.exe を実行役にする
    mkdirSync(join(root, "w", "node_modules", "@openai", "codex", "bin"), { recursive: true });
    writeFileSync(join(root, "w", "codex.cmd"), shimOf("node_modules/@openai/codex/bin/codex.js"));
    writeFileSync(join(root, "w", "node_modules", "@openai", "codex", "bin", "codex.js"), "x");
    writeFileSync(join(root, "w", "node.exe"), "x");
    const r = findCodex(envOf("w"), "win32");
    expect(r).toEqual({ ok: true, launch: { path: join(root, "w", "node_modules", "@openai", "codex", "bin", "codex.js"), node: join(root, "w", "node.exe") } });
    // 本体が exe を直接呼ぶ shim なら、その exe（node は要らない）
    mkdirSync(join(root, "e", "node_modules", "@openai", "codex", "bin"), { recursive: true });
    writeFileSync(join(root, "e", "codex.cmd"), ["@ECHO off", "SETLOCAL", "CALL :find_dp0", "", `endLocal & goto #_undefined_# 2>NUL || title %COMSPEC% & "%dp0%\\node_modules\\@openai\\codex\\bin\\codex.exe"   %*`, ""].join("\r\n"));
    writeFileSync(join(root, "e", "node_modules", "@openai", "codex", "bin", "codex.exe"), "x");
    expect(findCodex(envOf("e"), "win32")).toEqual({ ok: true, launch: { path: join(root, "e", "node_modules", "@openai", "codex", "bin", "codex.exe") } });
    // 本体が引けない shim は、バッチは起こせないと伝えて止まる（.cmd をそのまま返さない）
    mkdirSync(join(root, "gone"), { recursive: true });
    writeFileSync(join(root, "gone", "codex.cmd"), shimOf("node_modules/gone/bin/codex.js"));
    const bad = findCodex(envOf("gone"), "win32");
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.message).toContain("HISHO_CODEX");
    // node が無ければ、node を入れるように伝える
    mkdirSync(join(root, "nonode", "node_modules", "@openai", "codex", "bin"), { recursive: true });
    writeFileSync(join(root, "nonode", "codex.cmd"), shimOf("node_modules/@openai/codex/bin/codex.js"));
    writeFileSync(join(root, "nonode", "node_modules", "@openai", "codex", "bin", "codex.js"), "x");
    expect(findCodex(envOf("nonode"), "win32")).toMatchObject({ ok: false, message: expect.stringContaining("node が PATH に見つからない") });
    // exe が先（同じフォルダに codex.exe と codex.cmd があれば exe）
    mkdirSync(join(root, "both"), { recursive: true });
    writeFileSync(join(root, "both", "codex.exe"), "x");
    writeFileSync(join(root, "both", "codex.cmd"), shimOf("node_modules/@openai/codex/bin/codex.js"));
    expect(findCodex(envOf("both"), "win32")).toEqual({ ok: true, launch: { path: join(root, "both", "codex.exe") } });
  });
});
