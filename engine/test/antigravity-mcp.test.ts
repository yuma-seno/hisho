// Streamable HTTP MCP 端点（lib/mcp/endpoint.ts）の試験。
// stdio ブリッジや外部ファイル（~/.gemini）を触らず、ローカル HTTP エンドポイントに直接接続して道具の公開・認可・終了を確かめる。
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { z } from "zod";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { createMcpEndpoint, SERVER_NAME } from "../lib/mcp/endpoint.ts";
import type { ToolDef } from "../lib/core/ports.ts";

const tools = (): ToolDef[] => [
  { name: "echo", description: "もらった文を返す", input: z.object({ text: z.string().describe("返す文") }), handle: async (a) => ({ text: `返事: ${a.text}` }) },
  { name: "broken", description: "断る", input: z.object({ terms: z.union([z.string(), z.array(z.string())]).optional() }), handle: async () => ({ text: "だめだった", isError: true }) },
];

const endpoint = createMcpEndpoint();
afterAll(() => endpoint.close());

async function connectHttp(url: string, token: string) {
  const client = new Client({ name: "hisho-test", version: "1" });
  await client.connect(
    new StreamableHTTPClientTransport(new URL(url), {
      requestInit: { headers: { Authorization: `Bearer ${token}` } },
    }),
  );
  return client;
}

describe("Streamable HTTP MCP 端点", () => {
  test("tools/list は渡した道具の一覧を返し、tools/call は handle に届く", async () => {
    const h = endpoint.open({ agent: "bob", tools: tools() });
    expect(h.server).toEqual({
      type: "http",
      name: SERVER_NAME,
      url: h.url,
      headers: [{ name: "Authorization", value: `Bearer ${h.token}` }],
    });

    const client = await connectHttp(h.url, h.token);
    const list = await client.listTools();
    expect(list.tools.map((t) => t.name)).toEqual(["echo", "broken"]);
    expect(list.tools[0].description).toBe("もらった文を返す");
    expect(list.tools[0].inputSchema).toMatchObject({ type: "object", properties: { text: { type: "string", description: "返す文" } }, required: ["text"] });

    const ok = await client.callTool({ name: "echo", arguments: { text: "やあ" } });
    expect(ok.content).toEqual([{ type: "text", text: "返事: やあ" }]);
    expect(ok.isError).toBeFalsy();

    const bad = await client.callTool({ name: "broken", arguments: { terms: ["a", "b"] } });
    expect(bad.content).toEqual([{ type: "text", text: "だめだった" }]);
    expect(bad.isError).toBe(true);

    await client.close();
    h.close();
  });

  test("道具の使い方（instructions）は初期化の案内に載る", async () => {
    const h = endpoint.open({ agent: "bob", tools: tools(), instructions: "道具の使い方の説明" });
    const client = await connectHttp(h.url, h.token);
    expect(client.getInstructions()).toBe("道具の使い方の説明");
    await client.close();
    h.close();
  });

  test("違うトークン・閉じたセッションは通らない", async () => {
    const h = endpoint.open({ agent: "bob", tools: tools() });
    const res401 = await fetch(h.url, { method: "POST", headers: { Authorization: "Bearer wrong", "Content-Type": "application/json" }, body: "{}" });
    expect(res401.status).toBe(401);

    h.close();
    const res404 = await fetch(h.url, { method: "POST", headers: { Authorization: `Bearer ${h.token}`, "Content-Type": "application/json" }, body: "{}" });
    expect(res404.status).toBe(404);
  });
});
