// 共通 ACP ランタイム（lib/acp/client.ts・permission.ts・tasks.ts・quota.ts）の単体・結合試験。
// ACP SDK の AgentApp をインメモリで動かし、外部プロセスを起こさずに
// session/new・session/resume・subagent_update・tool_call・許可カード・autoApprove・quota/status・transcript を確かめる。
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { AgentApp, RequestError } from "@agentclientprotocol/sdk/unstable";
import { z } from "zod";
import { acpDriver, type AcpProfile } from "../lib/acp/client.ts";
import { createMcpEndpoint } from "../lib/mcp/endpoint.ts";
import type { LaunchSpec, PermissionRequest, ProcessHost, RuntimeEvent, RuntimeHost } from "../lib/core/ports.ts";

const root = mkdtempSync(join(tmpdir(), "aw-acp-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

const os: ProcessHost = {
  detached: true,
  tagEnv: (a) => ({ HISHO_TEST_PROC: `S/${a}` }),
  group: () => ({ add: () => true, kill() {} }),
  killTree() {},
  cmdlineOf: () => "",
};

function testProfile(over: Partial<AcpProfile> = {}): AcpProfile {
  return {
    id: "claude-code",
    label: "Test ACP",
    capabilities: { model: "actual", subagents: "separated", permission: "interactive", usage: { tokens: true, cost: false } },
    preflight: () => ({ ok: true }),
    modelLabel: (m) => m,
    effortLabel: (e) => e,
    checkDef: () => null,
    launch: (spec, mcpServers) => ({
      command: "fake",
      args: [],
      env: {},
      newSessionParams: { cwd: spec.cwd, mcpServers, systemPrompt: { mode: "append", content: [{ type: "text", text: spec.instructions }] } },
      resumeSessionParams: { sessionId: spec.sessionId, cwd: spec.cwd, mcpServers },
    }),
    reap: () => {},
    ...over,
  };
}

const mkSpec = (home: string, over: Partial<LaunchSpec> = {}): LaunchSpec => ({
  agent: "bob",
  sessionId: "sess-1",
  resume: false,
  title: "テスト",
  cwd: root,
  instructions: "指示文",
  tools: [],
  toolInstructions: "",
  toolKits: [],
  autoApprove: true,
  agentHome: home,
  hishoHome: join(root, "hisho"),
  ...over,
});

async function collectUntil(it: AsyncIterable<RuntimeEvent>, pred: (evs: RuntimeEvent[]) => boolean, ms = 3000): Promise<RuntimeEvent[]> {
  const out: RuntimeEvent[] = [];
  const iter = it[Symbol.asyncIterator]();
  const deadline = Date.now() + ms;
  while (!pred(out)) {
    const left = Math.max(1, deadline - Date.now());
    const next = await Promise.race([
      iter.next(),
      new Promise<never>((_, rej) => setTimeout(() => rej(new Error(`タイムアウト: これまで=${JSON.stringify(out)}`)), left)),
    ]);
    if (next.done) break;
    out.push(next.value);
  }
  return out;
}

describe("ACP 共通ドライバー（lib/acp）", () => {
  test("session/new・ストリーミング応答・tool_call・subagent_update・usage・transcript 書き出しが連動する", async () => {
    const home = join(root, "h1");
    mkdirSync(home); // エージェントのフォルダは会話の前からある（無ければ、記録は書かれない：しまわれたあとの書き込みを防ぐ）
    const app = new AgentApp()
      .onRequest("initialize", () => ({ protocolVersion: 1, agentCapabilities: { loadSession: true } }))
      .onRequest("session/new", () => ({ sessionId: "acp-uuid-1", models: { currentModelId: "model-a" } }))
      .onRequest("quota/status" as any, () => ({
        pools: [{ poolId: "plan", label: "Plan usage", meters: [{ meterId: "five_hour", usedPercent: 30, window: "PT5H" }] }],
      }))
      .onRequest("session/prompt", async (ctx) => {
        await ctx.client.notify("session/update", {
          sessionId: ctx.params.sessionId,
          update: {
            sessionUpdate: "subagent_update",
            sessionId: "sub-1",
            title: "コード調査",
            state: { state: "running" },
          } as any,
        });
        await ctx.client.notify("session/update", {
          sessionId: ctx.params.sessionId,
          update: {
            sessionUpdate: "agent_message_chunk",
            content: { type: "text", text: "こんにちは " },
            messageId: "m1",
          },
        });
        await ctx.client.notify("session/update", {
          sessionId: ctx.params.sessionId,
          update: {
            sessionUpdate: "tool_call",
            toolCallId: "tc-1",
            name: "Bash",
            rawInput: { command: "echo ok" },
            status: "in_progress",
            kind: "execute",
            title: "Run echo",
          } as any,
        });
        await ctx.client.notify("session/update", {
          sessionId: ctx.params.sessionId,
          update: {
            sessionUpdate: "tool_call_update",
            toolCallId: "tc-1",
            status: "completed",
            rawOutput: "ok\n",
          },
        });
        await ctx.client.notify("session/update", {
          sessionId: ctx.params.sessionId,
          update: {
            sessionUpdate: "subagent_update",
            sessionId: "sub-1",
            state: { state: "idle" },
          } as any,
        });
        await ctx.client.notify("session/update", {
          sessionId: ctx.params.sessionId,
          update: {
            sessionUpdate: "agent_message_chunk",
            content: { type: "text", text: "完了です。" },
            messageId: "m2",
          },
        });
        return { stopReason: "end_turn", usage: { inputTokens: 100, outputTokens: 25, cachedReadTokens: 10 } };
      });

    const d = acpDriver(testProfile(), { homes: () => [home], os, quotaDir: join(root, "quota"), transport: () => ({ stream: app, close() {} }) });
    const host: RuntimeHost = { requestPermission: async () => ({ decision: "deny" }), log() {}, onSpawn() {} };
    const rt = d.start(mkSpec(home), host);

    rt.send({ id: "d-1", text: "調べて", fromHuman: true });
    const evs = await collectUntil(rt.events, (list) => list.some((e) => e.t === "turnEnd") && list.some((e) => e.t === "state" && !e.busy));

    expect(evs.some((e) => e.t === "connected" && e.sessionId === "acp-uuid-1" && e.model === "model-a")).toBe(true);
    expect(evs.some((e) => e.t === "tasks" && e.list.some((t) => t.kind === "agent" && t.title === "コード調査"))).toBe(true);
    expect(evs.some((e) => e.t === "tasks" && e.list.length === 0)).toBe(true);
    const te = evs.find((e): e is Extract<RuntimeEvent, { t: "turnEnd" }> => e.t === "turnEnd")!;
    expect(te.ok).toBe(true);
    expect(te.usage).toEqual({ cumulative: false, byModel: { "model-a": { input: 100, output: 25, cacheRead: 10, cacheWrite: 0 } } });

    const q = await d.usage!();
    expect(q.windows[0]).toMatchObject({ id: "five_hour", usedPercent: 30 });

    const tx = d.readTranscript("acp-uuid-1", undefined, { label: "ボブ", labelOf: (x) => x });
    expect(tx.items.map((i) => [i.kind, i.text])).toEqual([
      ["user", "調べて"],
      ["assistant", "こんにちは "],
      ["tool", "Bash: echo ok"],
      ["assistant", "完了です。"],
    ]);
    expect(tx.items[0].ack).toEqual(["d-1"]);
    const more = d.readMore!("acp-uuid-1", tx.items[2]);
    expect(more).toMatchObject({ input: "command: echo ok", result: "ok\n" });

    expect(d.hasConversation("acp-uuid-1")).toBe(true);
    expect([...d.confirmDelivered("acp-uuid-1", ["d-1", "d-2"])]).toEqual(["d-1"]);
    rt.close();
  });

  test("利用枠：動いている会話の接続があれば使い回し、無ければ一時接続で聞く。一時接続に session/new が要る実行体（quotaNeedsNewSession）は session/new → quota/status → session/close の順で送る", async () => {
    const home = join(root, "h-quota");
    mkdirSync(home);
    const calls: string[] = [];
    const cwds: unknown[] = [];
    const app = new AgentApp()
      .onRequest("initialize", () => (calls.push("initialize"), { protocolVersion: 1, agentCapabilities: {} }))
      .onRequest("session/new", (ctx: any) => (calls.push("session/new"), cwds.push(ctx.params?.cwd), { sessionId: "q-1" }))
      .onRequest("session/close" as any, () => (calls.push("session/close"), {}))
      .onRequest("quota/status" as any, () => (calls.push("quota/status"), { pools: [{ poolId: "plan", meters: [{ meterId: "five_hour", usedPercent: 30, window: "PT5H" }] }] }));
    const quotaDir = join(root, "quota");
    const mk = (over: Partial<AcpProfile>) => acpDriver(testProfile(over), { homes: () => [home], os, quotaDir, transport: () => ({ stream: app, close() {} }) });
    const needs = mk({ quotaNeedsNewSession: true });
    expect((await needs.usage!())?.windows.map((w) => w.usedPercent)).toEqual([30]);
    expect(calls).toEqual(["initialize", "session/new", "quota/status", "session/close"]);
    expect(cwds).toEqual([quotaDir]); // 会話の作業場所ではなく、専用の場所で立てる
    calls.length = 0;
    const rt = needs.start(mkSpec(home), { requestPermission: async () => ({ decision: "allow" }), log() {}, onSpawn() {} });
    await collectUntil(rt.events, (evs) => evs.some((e) => e.t === "connected"));
    calls.length = 0;
    expect((await needs.usage!())?.windows.map((w) => w.usedPercent)).toEqual([30]);
    expect(calls).toEqual(["quota/status"]); // 会話の接続を使った（一時接続を張っていない）
    rt.close();
    calls.length = 0;
    const free = mk({});
    expect((await free.usage!())?.windows.map((w) => w.usedPercent)).toEqual([30]);
    expect(calls).toEqual(["initialize", "quota/status"]); // 要らない実行体には session/new を送らない
  });

  test("利用枠：一時接続の session/new が失敗したら、取れなかった理由を返す（例外にしない）", async () => {
    const app = new AgentApp()
      .onRequest("initialize", () => ({ protocolVersion: 1, agentCapabilities: {} }))
      .onRequest("session/new", () => {
        throw new Error("auth required");
      });
    const d = acpDriver(testProfile({ quotaNeedsNewSession: true }), { homes: () => [], os, quotaDir: join(root, "quota"), transport: () => ({ stream: app, close() {} }) });
    const u = await d.usage!();
    expect(u?.windows).toEqual([]);
    expect(u?.unavailable).toBeTruthy();
  });

  test("子のセッション宛ての tool_call・発言は秘書の会話ファイルに書かず、親宛てだけが書かれる", async () => {
    const home = join(root, "h-child");
    mkdirSync(home);
    const app = new AgentApp()
      .onRequest("initialize", () => ({ protocolVersion: 1, agentCapabilities: {} }))
      .onRequest("session/new", () => ({ sessionId: "acp-parent" }))
      .onRequest("session/prompt", async (ctx) => {
        const n = (sessionId: string, update: any) => ctx.client.notify("session/update", { sessionId, update });
        await n("acp-parent", { sessionUpdate: "subagent_update", sessionId: "sub-9", title: "待つ子", state: { state: "running" } });
        await n("sub-9", { sessionUpdate: "tool_call", toolCallId: "child-1", name: "Bash", rawInput: { command: "sleep 30" }, status: "in_progress" });
        await n("sub-9", { sessionUpdate: "tool_call_update", toolCallId: "child-1", status: "completed", rawOutput: "" });
        await n("sub-9", { sessionUpdate: "agent_message_chunk", content: { type: "text", text: "子の発言" }, messageId: "c1" });
        await n("acp-parent", { sessionUpdate: "tool_call", toolCallId: "p-1", name: "Bash", rawInput: { command: "echo ok" }, status: "completed", kind: "execute", title: "Run echo", rawOutput: "ok" });
        await n("acp-parent", { sessionUpdate: "agent_message_chunk", content: { type: "text", text: "親の発言" }, messageId: "p2" });
        return { stopReason: "end_turn" };
      });

    const d = acpDriver(testProfile(), { homes: () => [home], os, quotaDir: join(root, "quota"), transport: () => ({ stream: app, close() {} }) });
    const host: RuntimeHost = { requestPermission: async () => ({ decision: "deny" }), log() {}, onSpawn() {} };
    const rt = d.start(mkSpec(home), host);
    rt.send({ id: "c-1", text: "待って", fromHuman: true });
    await collectUntil(rt.events, (l) => l.some((e) => e.t === "turnEnd"));

    const tx = d.readTranscript("acp-parent", undefined, { label: "ボブ", labelOf: (x) => x });
    expect(tx.items.map((i) => [i.kind, i.text])).toEqual([
      ["user", "待って"],
      ["tool", "Bash: echo ok"],
      ["assistant", "親の発言"],
    ]);
    rt.close();
  });

  test("道具の行は呼んだ時点で途中の行として出し、出力が来るたびに伸ばす。同じ messageId の文は 1 行に伸び、messageId が変わる・次の道具が始まる・ターンが終わると閉じた 1 行になる（codex-acp の形）", async () => {
    const home = join(root, "h-progress");
    mkdirSync(home);
    let d!: ReturnType<typeof acpDriver>;
    const evs: RuntimeEvent[] = [];
    const lives = () => evs.flatMap((e) => (e.t === "live" ? [e.entry] : []));
    const texts = () => d.readTranscript("acp-progress", undefined, { label: "ボブ", labelOf: (x) => x }).items.map((i) => [i.kind, i.text]);
    // ターンの途中で、途中の行が画面へ送られたかを待つ（道具やターンの終わりを待たずに出ていること）
    const sent = async (what: string, pred: (e: any) => boolean, ms = 2000) => {
      const end = Date.now() + ms;
      while (!lives().some(pred)) {
        if (Date.now() > end) throw new Error(`ターンの途中に出なかった: ${what} / ${JSON.stringify(lives())}`);
        await new Promise((r) => setTimeout(r, 20));
      }
    };
    const term = [{ type: "terminal", terminalId: "exec-1" }];
    const delta = (data: string) => ({ sessionUpdate: "tool_call_update", toolCallId: "exec-1", _meta: { terminal_output_delta: { data, terminal_id: "exec-1" } } });
    const app = new AgentApp()
      .onRequest("initialize", () => ({ protocolVersion: 1, agentCapabilities: {} }))
      .onRequest("session/new", () => ({ sessionId: "acp-progress" }))
      .onRequest("session/prompt", async (ctx) => {
        const n = (update: any) => ctx.client.notify("session/update", { sessionId: "acp-progress", update });
        const say = (messageId: string, text: string) => n({ sessionUpdate: "agent_message_chunk", content: { type: "text", text }, messageId });
        await say("m1", "数え始めます。");
        await new Promise((r) => setTimeout(r, 350)); // 間引きの間（LIVE_MS）が明けてから道具を呼ぶ。最初の 1 通は待たずに出る
        await n({ sessionUpdate: "tool_call", toolCallId: "exec-1", title: "count 180", name: "exec_command", kind: "execute", status: "in_progress", rawInput: { command: "count 180", cwd: "C:\\w" }, content: term, _meta: { terminal_info: { cwd: "C:\\w", terminal_id: "exec-1" } } });
        await sent("道具の行（間引きを待たずにすぐ）", (e) => e.k === "t" && e.id === "exec-1" && e.summary === "exec_command: count 180", 150);
        expect(texts()).toEqual([["user", "3 分数えて"], ["assistant", "数え始めます。"]]); // 道具が始まったら前の文は閉じて記録に入る。道具の行はまだ記録に無い
        await n(delta("1"));
        await n(delta("\r\n"));
        await sent("出力 1", (e) => e.id === "exec-1" && e.result === "1");
        await say("m2", "42 まで");
        await sent("文の前半", (e) => e.k === "a" && e.id === "m2" && e.text === "42 まで");
        await say("m2", "進んだ。");
        await sent("同じ行に足した文", (e) => e.k === "a" && e.id === "m2" && e.text === "42 まで進んだ。");
        await n(delta("2\r\n"));
        await sent("出力 2", (e) => e.id === "exec-1" && e.result === "1\r\n2");
        await say("m3", "106 まで進んだ。"); // messageId が変わったら前の文を閉じる
        await say("m2", "（続き）"); // 閉じた文の続きが同じ messageId で来たら、別の ID の行にする（閉じた行を書き換えない）
        await n(delta("180\r\n"));
        await n({ sessionUpdate: "tool_call_update", toolCallId: "exec-1", status: "completed", _meta: { terminal_exit: { exit_code: 0 } } });
        await say("m4", "終わった。");
        return { stopReason: "end_turn" };
      });

    d = acpDriver(testProfile({ id: "codex" }), { homes: () => [home], os, quotaDir: join(root, "quota"), transport: () => ({ stream: app, close() {} }) });
    const host: RuntimeHost = { requestPermission: async () => ({ decision: "deny" }), log() {}, onSpawn() {} };
    const rt = d.start(mkSpec(home), host);
    rt.send({ id: "p-1", text: "3 分数えて", fromHuman: true });
    const it = rt.events[Symbol.asyncIterator]();
    const deadline = Date.now() + 15000;
    while (!evs.some((e) => e.t === "turnEnd") && Date.now() < deadline) {
      const next = await Promise.race([it.next(), new Promise<null>((r) => setTimeout(() => r(null), deadline - Date.now()))]);
      if (!next || next.done) break;
      evs.push(next.value);
    }
    expect(evs.find((e) => e.t === "turnEnd")).toMatchObject({ ok: true });
    await new Promise((r) => setTimeout(r, 500)); // 閉じたあとに古い途中の行が遅れて出ないか

    const tx = d.readTranscript("acp-progress", undefined, { label: "ボブ", labelOf: (x) => x });
    expect(tx.items.map((i) => [i.kind, i.text])).toEqual([
      ["user", "3 分数えて"],
      ["assistant", "数え始めます。"],
      ["assistant", "42 まで進んだ。"],
      ["assistant", "106 まで進んだ。"],
      ["assistant", "（続き）"],
      ["tool", "exec_command: count 180"],
      ["assistant", "終わった。"],
    ]);
    // 閉じた道具の行の時刻は、途中の行と同じ始まった時刻（読み直して時刻で並べても、その場の画面と同じ位置に来る）
    expect(tx.items[5].ts).toBe(lives().find((e) => e.id === "exec-1")!.ts);
    expect(tx.items[5].ts < tx.items[2].ts).toBe(true);
    // 閉じた行は、途中の行と同じ ID（画面はそれで置き換える）。閉じた文の続きは別の ID
    expect(tx.items[2].id).toBe("m2");
    expect(tx.items[5].id).toBe("exec-1");
    expect(tx.items[4].id).not.toBe("m2");
    expect(new Set(tx.items.map((i) => i.id)).size).toBe(tx.items.length);
    expect(d.readMore!("acp-progress", tx.items[5])).toMatchObject({ result: "1\r\n2\r\n180" });
    // 閉じた道具・文の途中の行は、あとから出ない（出ると、閉じた行が途中の形に戻る）
    expect(lives().some((e) => e.id === "exec-1" && String((e as any).result).includes("180"))).toBe(false);
    expect(lives().some((e) => e.k === "a" && e.text === "（続き）" && e.id === "m2")).toBe(false);
    rt.close();
  }, 20000);

  test("伝言（send）は途中の行にしない。Claude が動いている間に content へ入れる道具の説明は、途中の行の結果に出さない", async () => {
    const home = join(root, "h-live-skip");
    mkdirSync(home);
    const evs: RuntimeEvent[] = [];
    const app = new AgentApp()
      .onRequest("initialize", () => ({ protocolVersion: 1, agentCapabilities: {} }))
      .onRequest("session/new", () => ({ sessionId: "acp-skip" }))
      .onRequest("session/prompt", async (ctx) => {
        const n = (update: any) => ctx.client.notify("session/update", { sessionId: "acp-skip", update });
        await n({ sessionUpdate: "tool_call", toolCallId: "s-1", title: "mcp__hisho__send", status: "in_progress", rawInput: { to: "secretary", message: "やあ" }, _meta: { claudeCode: { toolName: "mcp__hisho__send" } } });
        await n({ sessionUpdate: "tool_call", toolCallId: "b-1", title: "Bash", status: "pending", rawInput: { command: "echo hello" }, content: [{ type: "content", content: { type: "text", text: "Print hello" } }], _meta: { claudeCode: { toolName: "Bash" } } });
        await new Promise((r) => setTimeout(r, 400));
        await n({ sessionUpdate: "tool_call_update", toolCallId: "s-1", status: "completed", content: [{ type: "content", content: { type: "text", text: "送った" } }] });
        await n({ sessionUpdate: "tool_call_update", toolCallId: "b-1", status: "completed", content: [{ type: "content", content: { type: "text", text: "hello" } }] });
        return { stopReason: "end_turn" };
      });
    const d = acpDriver(testProfile(), { homes: () => [home], os, quotaDir: join(root, "quota"), transport: () => ({ stream: app, close() {} }) });
    const host: RuntimeHost = { requestPermission: async () => ({ decision: "deny" }), log() {}, onSpawn() {} };
    const rt = d.start(mkSpec(home), host);
    rt.send({ id: "k-1", text: "送って", fromHuman: true });
    evs.push(...(await collectUntil(rt.events, (l) => l.some((e) => e.t === "turnEnd"))));
    const lives = evs.flatMap((e) => (e.t === "live" ? [e.entry] : []));
    expect(lives.some((e) => e.id === "s-1")).toBe(false);
    const bash = lives.filter((e) => e.id === "b-1");
    expect(bash.length).toBeGreaterThan(0);
    expect(bash.every((e) => !(e as any).result)).toBe(true);
    rt.close();
  });

  test("道具の途中でターンがエラーで終わっても、途中の行を出した道具は閉じた 1 行になる（画面に途中の行が残り続けない）", async () => {
    const home = join(root, "h-quiet");
    mkdirSync(home);
    const app = new AgentApp()
      .onRequest("initialize", () => ({ protocolVersion: 1, agentCapabilities: {} }))
      .onRequest("session/new", () => ({ sessionId: "acp-quiet" }))
      .onRequest("session/prompt", async (ctx) => {
        const n = (update: any) => ctx.client.notify("session/update", { sessionId: "acp-quiet", update });
        await n({ sessionUpdate: "tool_call", toolCallId: "t-1", title: "count", kind: "execute", status: "in_progress", rawInput: { command: "count" } });
        throw new Error("落ちた");
      });
    const d = acpDriver(testProfile(), { homes: () => [home], os, quotaDir: join(root, "quota"), transport: () => ({ stream: app, close() {} }) });
    const host: RuntimeHost = { requestPermission: async () => ({ decision: "deny" }), log() {}, onSpawn() {} };
    const rt = d.start(mkSpec(home), host);
    rt.send({ id: "q-1", text: "1 回目", fromHuman: true });
    await collectUntil(rt.events, (l) => l.some((e) => e.t === "turnEnd"));
    const tx = d.readTranscript("acp-quiet", undefined, { label: "ボブ", labelOf: (x) => x });
    expect(tx.items.map((i) => [i.kind, i.id])).toEqual([["user", tx.items[0].id], ["tool", "t-1"]]);
    rt.close();
  });

  test("サブエージェントへの依頼は 1 行に依頼と結果を示し、子の手順は中に畳む。裏で動く子は終わったとき通知行が入る", async () => {
    const home = join(root, "h-agent");
    mkdirSync(home);
    const app = new AgentApp()
      .onRequest("initialize", () => ({ protocolVersion: 1, agentCapabilities: {} }))
      .onRequest("session/new", () => ({ sessionId: "acp-p2" }))
      .onRequest("session/prompt", async (ctx) => {
        const n = (sessionId: string, update: any) => ctx.client.notify("session/update", { sessionId, update });
        const ask = { description: "30秒タイマー", prompt: "sleep 30 して時刻を報告して" };
        // 前面の子: 依頼の結果が子の終了のあとに返る
        await n("acp-p2", { sessionUpdate: "tool_call", toolCallId: "ag-1", name: "Agent", title: "Agent", rawInput: ask, status: "in_progress" });
        await n("acp-p2", { sessionUpdate: "subagent_update", sessionId: "sub-f", title: "タイマー", state: { state: "running" } });
        await n("sub-f", { sessionUpdate: "tool_call", toolCallId: "c-1", name: "Bash", title: "Bash", rawInput: { command: "sleep 30" }, status: "in_progress" });
        await n("sub-f", { sessionUpdate: "tool_call_update", toolCallId: "c-1", status: "completed", rawOutput: "" });
        await n("acp-p2", { sessionUpdate: "subagent_update", sessionId: "sub-f", state: { state: "idle" } });
        await n("acp-p2", { sessionUpdate: "tool_call_update", toolCallId: "ag-1", status: "completed", rawOutput: "12:00 です" });
        // 裏の子: 依頼は「起動した」で先に返り、子は後で終わる
        await n("acp-p2", { sessionUpdate: "tool_call", toolCallId: "ag-2", name: "Agent", title: "Agent", rawInput: ask, status: "in_progress" });
        await n("acp-p2", { sessionUpdate: "subagent_update", sessionId: "sub-b", title: "裏のタイマー", state: { state: "running" } });
        await n("acp-p2", { sessionUpdate: "tool_call_update", toolCallId: "ag-2", status: "completed", rawOutput: "起動しました" });
        await n("acp-p2", { sessionUpdate: "subagent_update", sessionId: "sub-b", state: { state: "idle" } });
        return { stopReason: "end_turn" };
      });

    const d = acpDriver(testProfile(), { homes: () => [home], os, quotaDir: join(root, "quota"), transport: () => ({ stream: app, close() {} }) });
    const host: RuntimeHost = { requestPermission: async () => ({ decision: "deny" }), log() {}, onSpawn() {} };
    const rt = d.start(mkSpec(home), host);
    rt.send({ id: "a-1", text: "呼んで", fromHuman: true });
    await collectUntil(rt.events, (l) => l.some((e) => e.t === "turnEnd"));

    const tx = d.readTranscript("acp-p2", undefined, { label: "ボブ", labelOf: (x) => x });
    expect(tx.items.map((i) => [i.kind, i.text])).toEqual([
      ["user", "呼んで"],
      ["tool", "サブエージェントへの依頼：30秒タイマー → 12:00 です"],
      ["tool", "サブエージェントへの依頼：30秒タイマー → 起動しました"],
      ["notice", "サブエージェント「裏のタイマー」が終わった（成功）"],
    ]);
    const more = d.readMore!("acp-p2", tx.items[1])!;
    expect(more.input).toContain("sleep 30 して時刻を報告して");
    expect(more.result).toContain("12:00 です");
    expect(more.result).toContain("Bash: sleep 30");
    rt.close();
  });

  test("裏の子は親のターンが終わっても一覧に残って手すきに数えられ、通知で始まるターンも busy・turnEnd に出る", async () => {
    const home = join(root, "h-bg");
    mkdirSync(home);
    let notify: ((sessionId: string, update: any) => Promise<void>) | undefined;
    const app = new AgentApp()
      .onRequest("initialize", () => ({ protocolVersion: 1, agentCapabilities: {} }))
      .onRequest("session/new", () => ({ sessionId: "acp-bg" }))
      .onRequest("session/prompt", async (ctx) => {
        const n = (sessionId: string, update: any) => ctx.client.notify("session/update", { sessionId, update });
        notify = n;
        await n("acp-bg", { sessionUpdate: "subagent_update", sessionId: "sub-bg", title: "裏の子", state: { state: "running" } });
        return { stopReason: "end_turn" };
      });
    const d = acpDriver(testProfile(), { homes: () => [home], os, quotaDir: join(root, "quota"), transport: () => ({ stream: app, close() {} }) });
    const host: RuntimeHost = { requestPermission: async () => ({ decision: "deny" }), log() {}, onSpawn() {} };
    const rt = d.start(mkSpec(home), host);
    rt.send({ id: "bg-1", text: "裏で動かして", fromHuman: true });
    const evs = await collectUntil(rt.events, (l) => l.some((e) => e.t === "turnEnd") && l.some((e) => e.t === "state" && !e.busy));
    const lists = evs.filter((e): e is Extract<RuntimeEvent, { t: "tasks" }> => e.t === "tasks").map((e) => e.list);
    expect(lists.at(-1)).toMatchObject([{ id: "sub-bg", foreground: false, countsForIdle: true }]);

    // 子の完了 → 通知で始まるターン（hisho の session/prompt を通らない）
    await notify!("acp-bg", { sessionUpdate: "subagent_update", sessionId: "sub-bg", state: { state: "idle" } });
    await notify!("acp-bg", { sessionUpdate: "usage_update", used: 1, size: 2, _meta: { "_claude/origin": { kind: "task-notification" } } });
    await notify!("acp-bg", { sessionUpdate: "agent_message_chunk", content: { type: "text", text: "終わりました" }, messageId: "n1" });
    const more = await collectUntil(rt.events, (l) => l.some((e) => e.t === "turnEnd"), 5000);
    const order = more.map((e) => (e.t === "state" ? `state:${e.busy}` : e.t)).filter((x) => x.startsWith("state") || x === "tasks" || x === "turnEnd");
    expect(order).toEqual(["tasks", "state:true", "turnEnd"]);
    expect(more.find((e): e is Extract<RuntimeEvent, { t: "tasks" }> => e.t === "tasks")!.list).toEqual([]);
    // 通知のターンの文は、ターンの終わりで閉じて記録に入る（途中の行のまま残らない）
    expect(d.readTranscript("acp-bg", undefined, { label: "ボブ", labelOf: (x) => x }).items.at(-1)).toMatchObject({ id: "n1", text: "終わりました" });
    rt.close();
  });

  test("応答のエラー（接続は生きている）で終わったターンも、動いている裏の子は一覧に残す", async () => {
    const home = join(root, "h-bg-err");
    mkdirSync(home);
    const app = new AgentApp()
      .onRequest("initialize", () => ({ protocolVersion: 1, agentCapabilities: {} }))
      .onRequest("session/new", () => ({ sessionId: "acp-bg-err" }))
      .onRequest("session/prompt", async (ctx) => {
        await ctx.client.notify("session/update", { sessionId: "acp-bg-err", update: { sessionUpdate: "subagent_update", sessionId: "sub-err", title: "裏の子", state: { state: "running" } } });
        throw new Error("upstream failed");
      });
    const d = acpDriver(testProfile(), { homes: () => [home], os, quotaDir: join(root, "quota"), transport: () => ({ stream: app, close() {} }) });
    const host: RuntimeHost = { requestPermission: async () => ({ decision: "deny" }), log() {}, onSpawn() {} };
    const rt = d.start(mkSpec(home), host);
    rt.send({ id: "bg-err-1", text: "裏で動かして", fromHuman: true });
    const evs = await collectUntil(rt.events, (l) => l.some((e) => e.t === "turnEnd") && l.some((e) => e.t === "state" && !e.busy));
    expect(evs.find((e) => e.t === "turnEnd")).toMatchObject({ ok: false });
    const lists = evs.filter((e): e is Extract<RuntimeEvent, { t: "tasks" }> => e.t === "tasks").map((e) => e.list);
    expect(lists.at(-1)).toMatchObject([{ id: "sub-err", foreground: false, countsForIdle: true }]);
    rt.close();
  });

  test("autoApprove 既定オンでは許可カードを出さず自動許可し、オフに切り替えると対話カードを出す", async () => {
    const home = join(root, "h2");
    let asked: PermissionRequest[] = [];
    const results: string[] = [];

    const app = new AgentApp()
      .onRequest("initialize", () => ({ protocolVersion: 1, agentCapabilities: {} }))
      .onRequest("session/new", () => ({ sessionId: "acp-perm-1" }))
      .onRequest("session/prompt", async (ctx) => {
        const res = await ctx.client.request("session/request_permission", {
          sessionId: ctx.params.sessionId,
          toolCall: { toolCallId: "t1", title: "Run rm", kind: "execute", rawInput: { command: "rm -rf tmp" } },
          options: [
            { optionId: "allow-once", name: "Allow", kind: "allow_once" },
            { optionId: "deny-once", name: "Deny", kind: "reject_once" },
          ],
        });
        results.push((res.outcome as any).optionId);
        return { stopReason: "end_turn" };
      });

    const d = acpDriver(testProfile(), { homes: () => [home], os, quotaDir: join(root, "quota"), transport: () => ({ stream: app, close() {} }) });
    const host: RuntimeHost = {
      requestPermission: async (req) => {
        asked.push(req);
        return { decision: "deny" };
      },
      log() {},
      onSpawn() {},
    };
    const rt = d.start(mkSpec(home, { autoApprove: true }), host);

    rt.send({ id: "d1", text: "1 回目", fromHuman: true });
    await collectUntil(rt.events, (l) => l.some((e) => e.t === "turnEnd" && e.ids?.includes("d1")));
    expect(asked).toHaveLength(0);
    expect(results[0]).toBe("allow-once");

    await rt.setAutoApprove!(false);
    rt.send({ id: "d2", text: "2 回目", fromHuman: true });
    await collectUntil(rt.events, (l) => l.some((e) => e.t === "turnEnd" && e.ids?.includes("d2")));
    expect(asked).toHaveLength(1);
    expect(asked[0].extra?.text).toContain("rm -rf tmp");
    expect(results[1]).toBe("deny-once");

    rt.close();
  });

  test("しまわれてフォルダが移ったあとは、ターンの最後の返事も控えも、元の場所に書き直さない", async () => {
    const home = join(root, "retired-while-running");
    mkdirSync(home);
    const app = new AgentApp()
      .onRequest("initialize", () => ({ protocolVersion: 1, agentCapabilities: { loadSession: true } }))
      .onRequest("session/new", () => ({ sessionId: "acp-uuid-retired" }))
      .onRequest("session/prompt", async (ctx) => {
        // send で「書いた」と返したあと、フォルダがしまわれて移される（レポートの順序）。そのあとで、ターンの最後の返事が届く
        rmSync(home, { recursive: true, force: true });
        await ctx.client.notify("session/update", {
          sessionId: ctx.params.sessionId,
          update: { sessionUpdate: "agent_message_chunk", content: { type: "text", text: "送りました。" }, messageId: "m1" },
        });
        return { stopReason: "end_turn" };
      });
    const d = acpDriver(testProfile(), { homes: () => [home], os, quotaDir: join(root, "quota"), transport: () => ({ stream: app, close() {} }) });
    const host: RuntimeHost = { requestPermission: async () => ({ decision: "deny" }), log() {}, onSpawn() {} };
    const rt = d.start(mkSpec(home), host);
    rt.send({ id: "d-r", text: "送って", fromHuman: true });
    await collectUntil(rt.events, (list) => list.some((e) => e.t === "turnEnd"));
    expect(existsSync(home)).toBe(false);
    rt.close();
  });

  test("interrupt はターン中に積まれた書き込みを捨てず、中断のあとに次のプロンプトとして届ける", async () => {
    const home = join(root, "h-int");
    const prompts: string[] = [];
    let release: () => void = () => {};
    const cancelled = new Promise<void>((r) => (release = r));
    const app = new AgentApp()
      .onRequest("initialize", () => ({ protocolVersion: 1, agentCapabilities: {} }))
      .onRequest("session/new", () => ({ sessionId: "acp-int-1" }))
      .onNotification("session/cancel" as any, () => release())
      .onRequest("session/prompt", async (ctx) => {
        prompts.push((ctx.params.prompt as any)[0].text);
        if (prompts.length === 1) {
          await cancelled;
          return { stopReason: "cancelled" };
        }
        return { stopReason: "end_turn" };
      });

    const d = acpDriver(testProfile(), { homes: () => [home], os, quotaDir: join(root, "quota"), transport: () => ({ stream: app, close() {} }) });
    const rt = d.start(mkSpec(home), { requestPermission: async () => ({ decision: "deny" }), log() {}, onSpawn() {} });

    rt.send({ id: "i1", text: "1 通目", fromHuman: true });
    await collectUntil(rt.events, (l) => l.some((e) => e.t === "taken" && e.ids.includes("i1")));
    rt.send({ id: "i2", text: "ターン中に打った", fromHuman: true });
    await rt.interrupt();
    const evs = await collectUntil(rt.events, (l) => l.some((e) => e.t === "turnEnd" && e.ids?.includes("i2")));

    expect(evs.find((e) => e.t === "turnEnd" && e.ids?.includes("i1"))).toMatchObject({ ok: false, interrupted: true });
    expect(prompts).toHaveLength(2);
    expect(prompts[1]).toEndWith("ターン中に打った"); // 割り込みで止めたので、先頭に一文が付く
    rt.close();
  });

  // 書き込みで忙しい会話を割り込む：区切りの判定（read は即・edit は終わるまで・execute は上限まで）
  async function interruptScenario(home: string, kind: string, name?: string) {
    const prompts: string[] = [];
    const log: string[] = [];
    let notifyTool: (status: string) => Promise<void> = async () => {};
    let release: () => void = () => {};
    const cancelled = new Promise<void>((r) => (release = r));
    const app = new AgentApp()
      .onRequest("initialize", () => ({ protocolVersion: 1, agentCapabilities: {} }))
      .onRequest("session/new", () => ({ sessionId: `acp-${kind}` }))
      .onNotification("session/cancel" as any, () => (log.push("cancel"), release()))
      .onRequest("session/prompt", async (ctx) => {
        prompts.push((ctx.params.prompt as any)[0].text);
        if (prompts.length > 1) return { stopReason: "end_turn" };
        notifyTool = (status) =>
          ctx.client.notify("session/update", {
            sessionId: ctx.params.sessionId,
            update: { sessionUpdate: "tool_call", toolCallId: "tc", kind, title: name ?? kind, status, ...(name ? { _meta: { claudeCode: { toolName: name } } } : {}) } as any,
          });
        await notifyTool("in_progress");
        log.push("tool-started");
        await cancelled;
        return { stopReason: "cancelled" };
      });
    const d = acpDriver(testProfile(), { homes: () => [home], os, quotaDir: join(root, "quota"), transport: () => ({ stream: app, close() {} }) });
    const rt = d.start(mkSpec(home), { requestPermission: async () => ({ decision: "deny" }), log() {}, onSpawn() {} });
    rt.send({ id: "a1", text: "1 通目", fromHuman: true });
    for (let i = 0; i < 100 && !log.includes("tool-started"); i++) await new Promise((r) => setTimeout(r, 10));
    rt.send({ id: "a2", text: "割り込み", fromHuman: true });
    await new Promise((r) => setTimeout(r, 80));
    const lines = () => d.readTranscript(`acp-${kind}`, undefined, { label: "ボブ", labelOf: (x) => x }).items.map((i) => [i.kind, i.text]);
    return { rt, prompts, log, lines, finishTool: () => notifyTool("completed"), ended: () => collectUntil(rt.events, (l) => l.some((e) => e.t === "turnEnd" && e.ids?.includes("a2"))) };
  }

  test("割り込み：read の最中に届いた書き込みは、すぐ cancel して次のプロンプトに一文を添えて流す", async () => {
    const home = join(root, "h-int-read");
    mkdirSync(home);
    const s = await interruptScenario(home, "read");
    expect(s.log).toContain("cancel");
    const evs = await s.ended();
    expect(evs.find((e) => e.t === "turnEnd" && e.ids?.includes("a1"))).toMatchObject({ ok: false, interrupted: true });
    expect(s.prompts[1]).toContain("割り込み");
    expect(s.prompts[1]).toContain("前の作業は");
    expect(s.prompts[1]).not.toContain("人が中断");
    expect(s.lines()).toContainEqual(["notice", "中断されました"]);
    s.rt.close();
  });

  test("割り込み：edit の最中は止めず、終わってから cancel する。hisho の道具も同じ", async () => {
    for (const [kind, name] of [["edit", undefined], ["other", "mcp__hisho__todo_add"]] as const) {
      const s = await interruptScenario(join(root, `h-int-${kind}`), kind, name);
      expect(s.log).not.toContain("cancel");
      await s.finishTool();
      await s.ended();
      expect(s.log).toContain("cancel");
      s.rt.close();
    }
  });

  test("割り込み：execute は上限まで待ってから cancel する", async () => {
    process.env.HISHO_INTERRUPT_EXECUTE_MS = "150";
    try {
      const s = await interruptScenario(join(root, "h-int-exec"), "execute");
      expect(s.log).not.toContain("cancel");
      await s.ended();
      expect(s.log).toContain("cancel");
      s.rt.close();
    } finally {
      delete process.env.HISHO_INTERRUPT_EXECUTE_MS;
    }
  });

  test("割り込み：待つ間に書き込みが取り下げられたら（chat_post の断り）cancel しない", async () => {
    const s = await interruptScenario(join(root, "h-int-withdraw"), "edit");
    s.rt.withdraw("a2");
    await s.finishTool();
    await new Promise((r) => setTimeout(r, 80));
    expect(s.log).not.toContain("cancel");
    s.rt.close();
  });

  // 中断の記録と知らせ：prompt の n 回目（1 始まり）の振る舞いを turn で決める。"wait" は session/cancel が来るまで返さない
  type Turn = "wait" | "end" | "fail" | "abort-error" | "wait-then-abort-error";
  function stopRig(name: string, turn: (n: number) => Turn) {
    const home = join(root, name);
    mkdirSync(home);
    const sessionId = `acp-${name}`;
    const prompts: string[] = [];
    let release: () => void = () => {};
    const app = new AgentApp()
      .onRequest("initialize", () => ({ protocolVersion: 1, agentCapabilities: {} }))
      .onRequest("session/new", () => ({ sessionId }))
      .onRequest("session/resume" as any, () => ({}))
      .onNotification("session/cancel" as any, () => release())
      .onRequest("session/prompt", async (ctx) => {
        const cancelled = new Promise<void>((r) => (release = r));
        prompts.push((ctx.params.prompt as any)[0].text);
        const how = turn(prompts.length);
        if (how === "fail") throw new Error("boom");
        if (how === "abort-error") throw RequestError.internalError(undefined, "request aborted");
        if (how === "end") return { stopReason: "end_turn" };
        await cancelled;
        if (how === "wait-then-abort-error") throw RequestError.internalError(undefined, "request aborted");
        return { stopReason: "cancelled" };
      });
    const d = acpDriver(testProfile(), { homes: () => [home], os, quotaDir: join(root, "quota"), transport: () => ({ stream: app, close() {} }) });
    const host: RuntimeHost = { requestPermission: async () => ({ decision: "deny" }), log() {}, onSpawn() {} };
    const start = (over: Partial<LaunchSpec> = {}) => d.start(mkSpec(home, over), host);
    // 画面を開き直したときに見える行（会話ファイルを頭から読む）
    const lines = () => d.readTranscript(sessionId, undefined, { label: "ボブ", labelOf: (x) => x }).items.map((i) => [i.kind, i.text]);
    return { sessionId, prompts, start, lines };
  }
  type Rt = ReturnType<ReturnType<typeof stopRig>["start"]>;
  const endOf = (rt: Rt, id: string) => collectUntil(rt.events, (l) => l.some((e) => e.t === "turnEnd" && e.ids?.includes(id)));
  // 1 通送り、agent が受け取ったところで画面の「中断」を押して、ターンの終わりまで待つ
  async function sendAndStop(rig: ReturnType<typeof stopRig>, rt: Rt, id: string, text: string) {
    const n = rig.prompts.length;
    rt.send({ id, text, fromHuman: true });
    for (let i = 0; i < 200 && rig.prompts.length === n; i++) await new Promise((r) => setTimeout(r, 5));
    await rt.interrupt();
    return endOf(rt, id);
  }
  const STOPPED = ["notice", "中断されました"];

  test("中断：止めたターンの位置に「中断されました」の行が残り、画面にも知らせる。要約のあとも残る", async () => {
    const rig = stopRig("stop-line", (n) => (n === 1 ? "wait" : "end"));
    const rt = rig.start();
    const evs = await sendAndStop(rig, rt, "s1", "長い作業");
    const busyAt = evs.findIndex((e) => e.t === "state" && e.busy);
    expect(evs.slice(busyAt).map((e) => e.t)).toContain("transcript");
    expect(rig.lines()).toEqual([["user", "長い作業"], STOPPED]);

    await rt.compact!();
    await collectUntil(rt.events, (l) => l.some((e) => e.t === "turnEnd"));
    expect(rig.lines()).toEqual([["user", "長い作業"], STOPPED, ["user", "/compact"]]);
    rt.close();
  });

  test("中断：CLI が取り消しをエラーで返しても、行が出る", async () => {
    const rig = stopRig("stop-as-error", () => "wait-then-abort-error");
    const rt = rig.start();
    await sendAndStop(rig, rt, "s1", "長い作業");
    expect(rig.lines()).toEqual([["user", "長い作業"], STOPPED]);
    rt.close();
  });

  test("中断：正常な終わり・エラー・人が止めていない打ち切りには、行も知らせの一文も出ない", async () => {
    const turns: Turn[] = ["end", "fail", "abort-error", "end"];
    const rig = stopRig("stop-none", (n) => turns[n - 1]);
    const rt = rig.start();
    for (const id of ["s1", "s2", "s3"]) {
      rt.send({ id, text: id, fromHuman: true });
      await endOf(rt, id);
    }
    await rt.interrupt(); // 手すきで押しても、何も残らない
    rt.send({ id: "s4", text: "s4", fromHuman: true });
    await endOf(rt, "s4");
    expect(rig.lines()).toEqual([["user", "s1"], ["user", "s2"], ["user", "s3"], ["user", "s4"]]);
    expect(rig.prompts).toEqual(["s1", "s2", "s3", "s4"]);
    rt.close();
  });

  test("中断：次の入力にだけ、人が中断したと添えて渡す（記録は書いたまま）", async () => {
    const rig = stopRig("stop-note", (n) => (n === 1 ? "wait" : "end"));
    const rt = rig.start();
    await sendAndStop(rig, rt, "s1", "長い作業");
    for (const [id, text] of [["s2", "次の話"], ["s3", "その次"]]) {
      rt.send({ id, text, fromHuman: true });
      await endOf(rt, id);
    }
    expect(rig.prompts[1]).toContain("人が中断");
    expect(rig.prompts[1]).not.toContain("この書き込みを先に処理するため"); // 書き込みの割り込みとは理由が違う
    expect(rig.prompts[1]).toEndWith("次の話");
    expect(rig.prompts[2]).toBe("その次");
    expect(rig.lines()).toContainEqual(["user", "次の話"]);
    rt.close();
  });

  test("中断：次のターンが人の入力でなくても添える。/compact には付けず、そのあとの入力に添える", async () => {
    const rig = stopRig("stop-note-auto", (n) => (n === 1 ? "wait" : "end"));
    const rt = rig.start();
    await sendAndStop(rig, rt, "s1", "長い作業");
    await rt.compact!();
    await collectUntil(rt.events, (l) => l.some((e) => e.t === "turnEnd"));
    rt.send({ id: "s3", text: "リマインド", fromHuman: false });
    await endOf(rt, "s3");
    expect(rig.prompts[1]).toBe("/compact");
    expect(rig.prompts[2]).toContain("人が中断");
    expect(rig.prompts[2]).toEndWith("リマインド");
    rt.close();
  });

  test("中断：会話のプロセスを閉じて開き直しても、次の入力に添える", async () => {
    const rig = stopRig("stop-note-reopen", (n) => (n === 1 ? "wait" : "end"));
    const first = rig.start();
    await sendAndStop(rig, first, "s1", "長い作業");
    first.close();
    const second = rig.start({ sessionId: rig.sessionId, resume: true });
    second.send({ id: "s2", text: "次の話", fromHuman: true });
    await endOf(second, "s2");
    expect(rig.prompts[1]).toContain("人が中断");
    expect(rig.prompts[1]).toEndWith("次の話");
    second.close();
  });

  test("resume 指定時に session/resume が失敗したら自動で session/new にフォールバックする", async () => {
    const home = join(root, "h3");
    let newCalled = 0;
    const app = new AgentApp()
      .onRequest("initialize", () => ({ protocolVersion: 1, agentCapabilities: {} }))
      .onRequest("session/resume" as any, () => {
        throw new Error("not found");
      })
      .onRequest("session/new", () => {
        newCalled++;
        return { sessionId: "fresh-id" };
      });

    const d = acpDriver(testProfile(), { homes: () => [home], os, quotaDir: join(root, "quota"), transport: () => ({ stream: app, close() {} }) });
    const logs: string[] = [];
    const rt = d.start(mkSpec(home, { sessionId: "old-id", resume: true }), {
      requestPermission: async () => ({ decision: "allow" }),
      log: (s) => logs.push(s),
      onSpawn() {},
    });
    const evs = await collectUntil(rt.events, (l) => l.some((e) => e.t === "connected"));
    expect(newCalled).toBe(1);
    expect(evs.find((e) => e.t === "connected")).toMatchObject({ sessionId: "fresh-id" });
    expect(logs.some((l) => l.includes("session/resume できなかった"))).toBe(true);
    rt.close();
  });

  test("McpEndpoint（HTTP）が LaunchSpec.tools を mcpServers として session/new に渡す", async () => {
    const home = join(root, "h4");
    const endpoint = createMcpEndpoint();
    let seenMcp: any[] = [];
    const app = new AgentApp()
      .onRequest("initialize", () => ({ protocolVersion: 1, agentCapabilities: {} }))
      .onRequest("session/new", (ctx) => {
        seenMcp = ctx.params.mcpServers ?? [];
        return { sessionId: "s-mcp" };
      });
    const d = acpDriver(testProfile(), { homes: () => [home], os, mcp: endpoint, transport: () => ({ stream: app, close() {} }) });
    const rt = d.start(
      mkSpec(home, {
        tools: [{ name: "ping", description: "pong", input: z.object({}), handle: async () => ({ text: "pong" }) }],
      }),
      { requestPermission: async () => ({ decision: "allow" }), log() {}, onSpawn() {} },
    );
    await collectUntil(rt.events, (l) => l.some((e) => e.t === "connected"));
    expect(seenMcp).toHaveLength(1);
    expect(seenMcp[0].type).toBe("http");
    expect(seenMcp[0].name).toBe("hisho");
    expect(seenMcp[0].url).toMatch(/^http:\/\/127\.0\.0\.1:\d+\/mcp\//);
    rt.close();
    endpoint.close();
  });
});

// Codex はコマンドを裏に回してターンを終える。終わりはターンの外に届くだけで、Codex は自分でターンを始めない（記録の形は fixtures/acp-capture/d-codex-background.jsonl）
describe("ACP：裏のコマンドの終わり", () => {
  function codexRig(name: string) {
    const home = join(root, name);
    mkdirSync(home);
    const prompts: string[] = [];
    let notify: (update: Record<string, unknown>) => Promise<void> = async () => {};
    let during: () => Promise<void> = async () => {};
    let release: () => void = () => {};
    const app = new AgentApp()
      .onRequest("initialize", () => ({ protocolVersion: 1, agentCapabilities: {} }))
      .onRequest("session/new", () => ({ sessionId: `acp-${name}` }))
      .onNotification("session/cancel" as any, () => release())
      .onRequest("session/prompt", async (ctx) => {
        prompts.push((ctx.params.prompt as any)[0].text);
        notify = (update) => ctx.client.notify("session/update", { sessionId: ctx.params.sessionId, update: update as any });
        await during();
        return { stopReason: "end_turn" };
      });
    const d = acpDriver(testProfile({ id: "codex" }), { homes: () => [home], os, quotaDir: join(root, "quota"), transport: () => ({ stream: app, close() {} }) });
    const rt = d.start(mkSpec(home), { requestPermission: async () => ({ decision: "deny" }), log() {}, onSpawn() {} });
    const start = (id: string, command: string) =>
      notify({ sessionUpdate: "tool_call", toolCallId: id, title: command, name: "exec_command", kind: "execute", status: "in_progress", content: [{ type: "terminal", terminalId: id }], rawInput: { command }, _meta: { terminal_info: { cwd: root, terminal_id: id } } });
    const output = (id: string, data: string) => notify({ sessionUpdate: "tool_call_update", toolCallId: id, _meta: { terminal_output_delta: { data, terminal_id: id } } });
    const exit = (id: string, code: number | null) =>
      notify({ sessionUpdate: "tool_call_update", toolCallId: id, status: code === 0 ? "completed" : "failed", _meta: { terminal_exit: { exit_code: code, signal: null, terminal_id: id } } });
    const turn = async (id: string, body: () => Promise<void>) => {
      during = body;
      rt.send({ id, text: "頼む", fromHuman: true });
      const evs = await collectUntil(rt.events, (l) => l.some((e) => e.t === "state" && !e.busy));
      during = async () => {};
      return evs;
    };
    const idle = () => collectUntil(rt.events, (l) => l.some((e) => e.t === "state" && !e.busy));
    const blockUntilCancel = () => new Promise<void>((r) => (release = r));
    return { rt, prompts, start, output, exit, turn, idle, blockUntilCancel };
  }
  const shells = (evs: RuntimeEvent[]) => evs.filter((e) => e.t === "tasks").at(-1)?.list.map((t) => [t.kind, t.title, t.countsForIdle]);

  test("ターンの外で終わると、コマンド・終了コード・出力の末尾を 1 通の依頼にしてターンを始める。動いている間は裏の処理に数える", async () => {
    const s = codexRig("h-bg-exit");
    const first = await s.turn("p1", async () => {
      await s.start("exec-1", "sleep 30; echo done");
    });
    expect(shells(first)).toEqual([["shell", "sleep 30; echo done", true]]);

    await s.output("exec-1", "done\n");
    await s.exit("exec-1", 0);
    const evs = await s.idle();
    expect(s.prompts).toHaveLength(2);
    expect(s.prompts[1]).toContain("sleep 30; echo done");
    expect(s.prompts[1]).toContain("終了コード: 0");
    expect(s.prompts[1]).toContain("done");
    expect(evs.filter((e) => e.t === "state").map((e) => e.busy)).toEqual([true, false]);
    expect(evs.some((e) => e.t === "turnEnd" && e.ok)).toBe(true);
    expect(shells(evs)).toEqual([]);
    s.rt.close();
  });

  test("長い出力は末尾だけにして、略した字数を書く。失敗したコマンドも知らせる", async () => {
    const s = codexRig("h-bg-long");
    await s.turn("p1", async () => {
      await s.start("exec-1", "bun run long");
    });
    await s.output("exec-1", `先頭の行\n${"x".repeat(100_000)}\n末尾の行\n`);
    await s.exit("exec-1", 1);
    await s.idle();
    const text = s.prompts[1];
    expect(text).toContain("終了コード: 1");
    expect(text).toContain("末尾の行");
    expect(text).not.toContain("先頭の行");
    expect(text.length).toBeLessThan(6000);
    const omitted = Number(/先頭の (\d+) 字を略/.exec(text)![1]);
    expect(omitted).toBeGreaterThan(90_000);
    s.rt.close();
  });

  test("別のターンの最中に終わったら、そのターンのあとで知らせる。ターンの中で終わったコマンドは知らせない", async () => {
    const s = codexRig("h-bg-during");
    await s.turn("p1", async () => {
      await s.start("fg", "echo now");
      await s.exit("fg", 0);
      await s.start("exec-1", "sleep 30");
    });
    expect(s.prompts).toHaveLength(1);
    await s.turn("p2", async () => {
      await s.exit("exec-1", 0);
    });
    expect(s.prompts).toHaveLength(3);
    expect(s.prompts[2]).toContain("sleep 30");
    s.rt.close();
  });

  test("知らせない終わり：Codex が打ち切ったもの（終了コードなし）と、人が中断したターンのコマンド", async () => {
    const s = codexRig("h-bg-stop");
    await s.turn("p1", async () => {
      await s.start("exec-1", "sleep 30");
    });
    await s.exit("exec-1", null);
    let started = () => {};
    const running = new Promise<void>((r) => (started = r));
    const stopped = s.turn("p2", async () => {
      await s.start("exec-2", "sleep 60");
      const cancelled = s.blockUntilCancel();
      started();
      await cancelled;
    });
    await running;
    await s.rt.interrupt();
    await stopped;
    await s.exit("exec-2", 0);
    await new Promise((r) => setTimeout(r, 100));
    expect(s.prompts).toHaveLength(2);
    s.rt.close();
  });
});
