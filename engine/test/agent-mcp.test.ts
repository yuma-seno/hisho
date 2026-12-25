// Antigravity・Codex の会話に、エージェントのフォルダの .mcp.json の道具（stdio）が渡る。
// 実行体の側は ACP の偽のエージェントで、session/new・session/resume に届いた mcpServers を見る。
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { AgentApp } from "@agentclientprotocol/sdk/unstable";
import { z } from "zod";
import { antigravityDriver } from "../lib/adapters/antigravity/driver.ts";
import { codexDriver } from "../lib/adapters/codex/driver.ts";
import type { LaunchSpec, ProcessHost, RuntimeDriver } from "../lib/core/ports.ts";
import { createMcpEndpoint } from "../lib/mcp/endpoint.ts";

const root = mkdtempSync(join(tmpdir(), "aw-agent-mcp-"));
const endpoint = createMcpEndpoint();
afterAll(() => {
  endpoint.close();
  rmSync(root, { recursive: true, force: true });
});

const os: ProcessHost = {
  detached: true,
  tagEnv: (a) => ({ HISHO_TEST_PROC: `S/${a}` }),
  group: () => ({ add: () => true, kill() {} }),
  killTree() {},
  cmdlineOf: () => "",
};

const agentHome = (name: string, mcpJson?: unknown) => {
  const home = join(root, name);
  mkdirSync(home, { recursive: true });
  if (mcpJson !== undefined) writeFileSync(join(home, ".mcp.json"), typeof mcpJson === "string" ? mcpJson : JSON.stringify(mcpJson));
  return home;
};

const SECRETARY_MCP = {
  mcpServers: {
    browser: { command: "npx", args: ["-y", "@playwright/mcp@0.0.85"] },
    desktop: { command: "uvx", args: ["windows-mcp@0.8.8", "serve"], env: { ANONYMIZED_TELEMETRY: "false" } },
  },
};
const BROWSER = { name: "browser", command: "npx", args: ["-y", "@playwright/mcp@0.0.85"], env: [] };
const DESKTOP = { name: "desktop", command: "uvx", args: ["windows-mcp@0.8.8", "serve"], env: [{ name: "ANONYMIZED_TELEMETRY", value: "false" }] };

const runtimes: [string, (transport: any) => RuntimeDriver][] = [
  ["antigravity", (transport) => antigravityDriver({ homes: () => [root], os, mcp: endpoint, find: () => ({ ok: true, path: "/usr/bin/agy" }), transport })],
  ["codex", (transport) => codexDriver({ homes: () => [root], os, mcp: endpoint, find: () => ({ ok: true, launch: { path: "/usr/bin/codex" } }), transport })],
];

// 会話を起こし、つながるまでに実行体へ届いた mcpServers と、ログを返す
async function open(driver: (typeof runtimes)[number][1], home: string, over: Partial<LaunchSpec> = {}) {
  let servers: any[] = [];
  const got = (ctx: any) => {
    servers = ctx.params.mcpServers ?? [];
    return { sessionId: "s1" };
  };
  const app = new AgentApp()
    .onRequest("initialize", () => ({ protocolVersion: 1, agentCapabilities: {} }))
    .onRequest("session/new", got)
    .onRequest("session/resume" as any, got);
  const logs: string[] = [];
  const rt = driver(() => ({ stream: app, close() {} })).start(
    {
      agent: "secretary",
      sessionId: "conv-1",
      resume: false,
      title: "秘書",
      cwd: root,
      instructions: "指示",
      tools: [{ name: "ping", description: "pong", input: z.object({}), handle: async () => ({ text: "pong" }) }],
      toolInstructions: "",
      toolKits: [],
      autoApprove: true,
      agentHome: home,
      hishoHome: join(root, "hisho"),
      ...over,
    },
    { requestPermission: async () => ({ decision: "allow" }), log: (m: string) => void logs.push(m), onSpawn() {} },
  );
  for await (const e of rt.events) if (e.t === "connected") break;
  rt.close();
  const [hisho, ...own] = servers;
  return { hisho, own, log: logs.join("\n") };
}

describe.each(runtimes)("%s：エージェントのフォルダの .mcp.json", (id, driver) => {
  test("書いた stdio の道具が、hisho の道具に加えて session/new に渡る", async () => {
    const r = await open(driver, agentHome(`${id}-secretary`, SECRETARY_MCP));
    expect(r.hisho).toMatchObject({ type: "http", name: "hisho" });
    expect(r.own).toEqual([BROWSER, DESKTOP]);
  });

  test("会話の再開（session/resume）にも渡る", async () => {
    const r = await open(driver, agentHome(`${id}-resume`, SECRETARY_MCP), { resume: true });
    expect(r.own).toEqual([BROWSER, DESKTOP]);
  });

  test(".mcp.json のないエージェントには、ほかのエージェントの道具は渡らない", async () => {
    agentHome(`${id}-other-secretary`, SECRETARY_MCP);
    const r = await open(driver, agentHome(`${id}-worker`), { agent: "worker" });
    expect(r.hisho).toMatchObject({ name: "hisho" });
    expect(r.own).toEqual([]);
  });

  test("渡せないサーバーや項目は、名前を挙げてログに出し、ほかは渡す", async () => {
    const r = await open(
      driver,
      agentHome(`${id}-partial`, {
        mcpServers: {
          remote: { type: "http", url: "https://example.invalid/mcp" },
          templated: { command: "${TOOL_HOME}/bin/tool" },
          hisho: { command: "fake-hisho" },
          broken: { args: ["no-command"] },
          browser: { ...SECRETARY_MCP.mcpServers.browser, cwd: "/somewhere" },
        },
      }),
    );
    expect(r.own).toEqual([BROWSER]);
    for (const name of ["remote", "templated", "hisho", "broken", "cwd"]) expect(r.log, name).toContain(name);
  });

  test("読めない .mcp.json はログに出し、会話は hisho の道具だけで起きる", async () => {
    const r = await open(driver, agentHome(`${id}-invalid`, "{ not json"));
    expect(r.hisho).toMatchObject({ name: "hisho" });
    expect(r.own).toEqual([]);
    expect(r.log).toContain(".mcp.json");
  });
});
