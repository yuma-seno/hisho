// Codex の実行体（adapters/codex）の ACP プロファイル試験。
// codexProfile・codexAcpEntry・sandbox / yolo / autoApprove のモード切替・定義読み・quota/status を検証する。
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { AgentApp } from "@agentclientprotocol/sdk/unstable";
import { findCodex } from "../lib/adapters/codex/codex-path.ts";
import { codexDefReader } from "../lib/adapters/codex/definition.ts";
import { codexAcpEntry, codexDriver, codexProfile } from "../lib/adapters/codex/driver.ts";
import type { LaunchSpec, ProcessHost, RuntimeHost } from "../lib/core/ports.ts";

const root = mkdtempSync(join(tmpdir(), "aw-codex-acp-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));

const os: ProcessHost = {
  detached: true,
  tagEnv: (a) => ({ HISHO_TEST_PROC: `S/${a}` }),
  group: () => ({ add: () => true, kill() {} }),
  killTree() {},
  cmdlineOf: () => "",
};

const spec = (home: string, over: Partial<LaunchSpec> = {}): LaunchSpec => ({
  agent: "bob",
  sessionId: "conv-1",
  resume: false,
  title: "ボブ",
  cwd: root,
  instructions: "指示文",
  model: "gpt-6-luna",
  effort: "medium",
  tools: [],
  toolInstructions: "",
  toolKits: [{ id: "hisho", root: join(root, "kit") }],
  agentSkills: join(root, "agent-skills"),
  autoApprove: true,
  agentHome: home,
  hishoHome: join(root, "hisho"),
  ...over,
});

describe("Codex ACP プロファイル", () => {
  test("codexAcpEntry は実在する dist/index.js を返す", () => {
    expect(existsSync(codexAcpEntry())).toBe(true);
  });

  test("launch は autoApprove・sandbox・yolo に応じて ACP モードと systemPrompt・additionalDirectories を組む", () => {
    const home = join(root, "c1");
    const p = codexProfile({ os, find: () => ({ ok: true, launch: { path: "/usr/bin/codex" } }) });

    const autoCfg = p.launch(spec(home, { autoApprove: true }), []);
    expect(autoCfg.env.CODEX_PATH).toBe("/usr/bin/codex");
    expect(autoCfg.initialMode).toBe("agent-full-access");
    expect(autoCfg.initialConfigOptions).toContainEqual({ configId: "model", value: "gpt-6-luna[medium]" });
    expect((autoCfg.newSessionParams.systemPrompt as any).mode).toBe("append");
    expect(autoCfg.newSessionParams.additionalDirectories).toEqual([join(root, "agent-skills")]); // 道具の根は渡さない（コマンドは PATH で届く）

    const roCfg = p.launch(spec(home, { autoApprove: false, driverConfig: { sandbox: "read-only" } }), []);
    expect(roCfg.initialMode).toBe("read-only");

    const wsCfg = p.launch(spec(home, { autoApprove: false, driverConfig: { sandbox: "workspace-write" } }), []);
    expect(wsCfg.initialMode).toBe("workspace-write");

    const askCfg = p.launch(spec(home, { autoApprove: false }), []);
    // Codex の自動の審査（mode の agent）ではなく、ユーザーに確認が届くモードで起こす
    expect(askCfg.initialMode).toBe("workspace-write");
    // 会話の途中で自動承認を切ったときも同じ
    expect(p.modeFor!(spec(home), false)).toEqual({ configId: "mode", value: "workspace-write" });
  });

  test("launch は mcpServers があるときだけ _meta.mcpStartupAwaitTimeoutMs を session/new・session/resume に渡す", () => {
    const home = join(root, "c-mcp-meta");
    const p = codexProfile({ os, find: () => ({ ok: true, launch: { path: "/usr/bin/codex" } }) });

    const withoutMcp = p.launch(spec(home), []);
    expect(withoutMcp.newSessionParams._meta).toBeUndefined();
    expect(withoutMcp.resumeSessionParams?._meta).toBeUndefined();

    const mcpServers = [{ name: "slow", command: "node", args: ["slow.js"], env: [] }];
    const withMcp = p.launch(spec(home), mcpServers);
    const newTimeout = (withMcp.newSessionParams._meta as any)?.mcpStartupAwaitTimeoutMs;
    const resumeTimeout = (withMcp.resumeSessionParams?._meta as any)?.mcpStartupAwaitTimeoutMs;
    expect(typeof newTimeout).toBe("number");
    expect(newTimeout).toBeGreaterThan(30_000);
    expect(newTimeout).toBeLessThan(120_000);
    expect(resumeTimeout).toBe(newTimeout);
  });

  test("session/new 中の mcp__<name>__startup 失敗がエラーの道具行として記録に残る", async () => {
    const home = join(root, "c-mcp-fail-new");
    mkdirSync(home, { recursive: true });
    const sessionId = "conv-mcp-new";
    const errorText = "[codex-acp forwarded startup error] MCP server `slow` failed to start: timed out";
    const app = new AgentApp()
      .onRequest("initialize", () => ({ protocolVersion: 1, agentCapabilities: {} }))
      .onRequest("session/new", async (ctx) => {
        await ctx.client.notify("session/update", {
          sessionId,
          update: {
            sessionUpdate: "tool_call",
            toolCallId: "mcp_startup.slow.1",
            kind: "other",
            title: "mcp__slow__startup",
            status: "failed",
            content: [{ type: "content", content: { type: "text", text: errorText } }],
          } as any,
        });
        return { sessionId };
      })
      .onRequest("session/prompt", () => ({ stopReason: "end_turn" }));
    const d = codexDriver({ homes: () => [home], os, find: () => ({ ok: true, launch: { path: "/usr/bin/codex" } }), transport: () => ({ stream: app, close() {} }) });
    const host: RuntimeHost = { requestPermission: async () => ({ decision: "allow" }), log() {}, onSpawn() {} };
    const rt = d.start(spec(home, { sessionId }), host);
    rt.send({ id: "p1", text: "hi", fromHuman: true });
    for await (const e of rt.events) {
      if (e.t === "turnEnd") break;
    }
    const tx = d.readTranscript(sessionId, undefined, { label: "ボブ", labelOf: (x) => x });
    const item = tx.items.find((i) => i.kind === "tool" && i.tool === "mcp__slow__startup");
    expect(item).toBeDefined();
    expect(d.readMore!(sessionId, item!)).toMatchObject({ error: true, result: errorText });
    rt.close();
  });

  test("session/resume 中の mcp__<name>__startup 失敗は再生として捨てず、通常の再生 tool_call は捨てる", async () => {
    const home = join(root, "c-mcp-fail-resume");
    mkdirSync(home, { recursive: true });
    const sessionId = "conv-mcp-resume";
    const errorText = "[codex-acp forwarded startup error] MCP server `slow` failed to start: timed out";
    const app = new AgentApp()
      .onRequest("initialize", () => ({ protocolVersion: 1, agentCapabilities: {} }))
      .onRequest("session/resume" as any, async (ctx) => {
        await ctx.client.notify("session/update", {
          sessionId,
          update: {
            sessionUpdate: "tool_call",
            toolCallId: "replay-1",
            kind: "read",
            title: "read_file",
            status: "completed",
            rawOutput: "old output",
          } as any,
        });
        await ctx.client.notify("session/update", {
          sessionId,
          update: {
            sessionUpdate: "tool_call",
            toolCallId: "mcp_startup.slow.2",
            kind: "other",
            title: "mcp__slow__startup",
            status: "failed",
            content: [{ type: "content", content: { type: "text", text: errorText } }],
          } as any,
        });
        return { sessionId };
      })
      .onRequest("session/prompt", () => ({ stopReason: "end_turn" }));
    const d = codexDriver({ homes: () => [home], os, find: () => ({ ok: true, launch: { path: "/usr/bin/codex" } }), transport: () => ({ stream: app, close() {} }) });
    const host: RuntimeHost = { requestPermission: async () => ({ decision: "allow" }), log() {}, onSpawn() {} };
    const rt = d.start(spec(home, { sessionId, resume: true }), host);
    rt.send({ id: "p1", text: "hi", fromHuman: true });
    for await (const e of rt.events) {
      if (e.t === "turnEnd") break;
    }
    const tx = d.readTranscript(sessionId, undefined, { label: "ボブ", labelOf: (x) => x });
    expect(tx.items.find((i) => i.kind === "tool" && i.tool === "read_file")).toBeUndefined();
    const item = tx.items.find((i) => i.kind === "tool" && i.tool === "mcp__slow__startup");
    expect(item).toBeDefined();
    expect(d.readMore!(sessionId, item!)).toMatchObject({ error: true, result: errorText });
    rt.close();
  });

  test("ACP 経由で quota/status を返せる", async () => {
    const home = join(root, "c2");
    const app = new AgentApp()
      .onRequest("initialize", () => ({ protocolVersion: 1, agentCapabilities: { quota: {} } }))
      .onRequest("session/new", () => ({ sessionId: "cx-1" }))
      .onRequest("quota/status" as any, () => ({
        pools: [{ poolId: "codex", meters: [{ meterId: "primary", label: "30d limit", usedPercent: 12, window: "P30D" }] }],
      }));
    const d = codexDriver({ homes: () => [home], os, find: () => ({ ok: true, launch: { path: "/usr/bin/codex" } }), transport: () => ({ stream: app, close() {} }) });
    const host: RuntimeHost = { requestPermission: async () => ({ decision: "allow" }), log() {}, onSpawn() {} };
    const rt = d.start(spec(home), host);
    for await (const e of rt.events) {
      if (e.t === "connected") break;
    }
    const q = await d.usage!();
    expect(q.windows).toEqual([{ id: "codex:primary", label: "30d limit", usedPercent: 12, resetsAt: null, windowMinutes: 30 * 24 * 60 }]);
    rt.close();
  });

  test("会話が無くても、一時接続（initialize と quota/status だけ）で枠を取り、プロセスの group を止める", async () => {
    const home = join(root, "c3");
    const asked: string[] = [];
    const app = new AgentApp()
      .onRequest("initialize", () => (asked.push("initialize"), { protocolVersion: 1, agentCapabilities: { quota: {} } }))
      .onRequest("session/new", () => (asked.push("session/new"), { sessionId: "cx-1" }))
      .onRequest("quota/status" as any, () => (asked.push("quota/status"), { pools: [{ poolId: "codex", meters: [{ meterId: "primary", label: "30d limit", usedPercent: 12, window: "P30D" }] }] }));
    const groups: string[] = [];
    let killed = 0;
    const tempOs: ProcessHost = { ...os, group: (a) => (groups.push(a), { add: () => true, kill: () => void killed++ }) };
    const d = codexDriver({ homes: () => [home], os: tempOs, quotaDir: join(root, "quota"), find: () => ({ ok: true, launch: { path: "/usr/bin/codex" } }), transport: () => ({ stream: app, close() {} }) });
    const q = await d.usage!();
    expect(q?.windows).toEqual([{ id: "codex:primary", label: "30d limit", usedPercent: 12, resetsAt: null, windowMinutes: 30 * 24 * 60 }]);
    expect(asked).toEqual(["initialize", "quota/status"]);
    expect(groups).toEqual(["quota:codex"]);
    expect(killed).toBeGreaterThan(0);
  });

  test("codexDefReader・checkDef・findCodex の検証", () => {
    const p = codexProfile({ os, find: () => ({ ok: false, message: "missing" }) });
    expect(p.preflight()).toEqual({ ok: false, message: "missing" });
    expect(p.checkDef({ model: "gpt-6-luna", effort: "high" })).toBeNull();
    expect(p.checkDef({ model: "bad model" })).toContain("model");
    expect(p.checkDef({ effort: "xhigh" })).toContain("effort");
    expect(codexDefReader.read(root, { model: "gpt-6-luna", effort: "LOW", sandbox: "workspace-write", yolo: true }).driverConfig).toEqual({ yolo: true, sandbox: "workspace-write" });
    expect(findCodex({ HISHO_CODEX: "/nonexistent/codex" }).ok).toBe(false);
  });
});
