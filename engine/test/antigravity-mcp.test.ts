// Antigravity の道具の中継（adapters/antigravity の mcp-endpoint と mcp-bridge）の試験。
// 橋は本物のプロセスとして起こし（main.ts の antigravity-mcp）、MCP のクライアント（SDK の stdio）で話す。
// 端点・控え・登録はすべて一時フォルダへ向ける（本物の ~/.gemini と hisho の家には触れない）
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { z } from "zod";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { antigravityBridge } from "../lib/adapters/antigravity/mcp-endpoint.ts";
import type { ToolDef } from "../lib/core/ports.ts";

const MAIN = join(import.meta.dir, "..", "main.ts");
const CMD = [process.execPath, MAIN, "antigravity-mcp"]; // agy に登録される起動コマンド（本物は boot が版に応じて決める）
const root = mkdtempSync(join(tmpdir(), "aw-antigravity-mcp-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
let seq = 0;
const homeOf = () => join(root, `hisho-${++seq}`);

// 試験に使う道具。入力の形（必須・説明・union）と、isError の返し方を確かめられる 2 つ
const tools = (): ToolDef[] => [
  { name: "echo", description: "もらった文を返す", input: z.object({ text: z.string().describe("返す文") }), handle: async (a) => ({ text: `返事: ${a.text}` }) },
  { name: "broken", description: "断る", input: z.object({ terms: z.union([z.string(), z.array(z.string())]).optional() }), handle: async () => ({ text: "だめだった", isError: true }) },
];

const childEnv = (over: Record<string, string>) =>
  Object.fromEntries(Object.entries({ ...process.env, ...over }).filter((e): e is [string, string] => typeof e[1] === "string"));

// 橋（別プロセス）を起こしてつなぐ。stderr は親に流さない（MCP の出力と混ぜない）
async function connect(recordPath: string) {
  const client = new Client({ name: "hisho-test", version: "1" });
  await client.connect(new StdioClientTransport({ command: process.execPath, args: [MAIN, "antigravity-mcp"], env: childEnv({ HISHO_MCP_RECORD: recordPath }), stderr: "pipe" }));
  return client;
}

describe("橋とエンジンの端点", () => {
  test("tools/list は渡した道具の一覧を返し、tools/call はエンジン側の handle に届く", async () => {
    const home = homeOf();
    const bridge = antigravityBridge({ home, scope: "ws", command: CMD, configPath: join(home, "gemini", "mcp_config.json") });
    const h = bridge.open({ agent: "bob", tools: tools() });
    const client = await connect(h.env.HISHO_MCP_RECORD);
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

    await expect(client.callTool({ name: "nope", arguments: {} })).rejects.toThrow(/道具がない/);
    await client.close();
    h.close();
    expect(existsSync(h.env.HISHO_MCP_RECORD)).toBe(false); // 閉じた会話の控えは残さない
  }, 20000);

  test("違うトークンの橋は道具を呼べない", async () => {
    const home = homeOf();
    const bridge = antigravityBridge({ home, scope: "ws", command: CMD, configPath: join(home, "gemini", "mcp_config.json") });
    const h = bridge.open({ agent: "bob", tools: tools() });
    const rec = JSON.parse(readFileSync(h.env.HISHO_MCP_RECORD, "utf8"));
    writeFileSync(h.env.HISHO_MCP_RECORD, JSON.stringify({ ...rec, token: "0".repeat(32) }));
    const client = await connect(h.env.HISHO_MCP_RECORD);
    await expect(client.listTools()).rejects.toThrow(/401/);
    await client.close();
  }, 20000);

  test("エンジンを起こし直すとトークンが変わり、前のトークンは通らない", async () => {
    const home = homeOf();
    const configPath = join(home, "gemini", "mcp_config.json");
    const first = antigravityBridge({ home, scope: "ws", command: CMD, configPath });
    const a = first.open({ agent: "bob", tools: tools() });
    const old = JSON.parse(readFileSync(a.env.HISHO_MCP_RECORD, "utf8"));
    const second = antigravityBridge({ home, scope: "ws", command: CMD, configPath }); // エンジンの起こし直し（控えを捨てる）
    const b = second.open({ agent: "bob", tools: tools() });
    const fresh = JSON.parse(readFileSync(b.env.HISHO_MCP_RECORD, "utf8"));
    expect(fresh.token).not.toBe(old.token);
    expect([fresh.agent, old.agent]).toEqual(["bob", "bob"]); // 控えは「トークン → エージェント」を書く

    const post = (token: string) =>
      fetch(fresh.url, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ op: "list" }) });
    expect((await post(old.token)).status).toBe(401);
    const ok = await post(fresh.token);
    expect(ok.status).toBe(200);
    expect(((await ok.json()) as any).tools.map((t: any) => t.name)).toEqual(["echo", "broken"]);
  });

  test("会話が違えば、控えのトークンで返る道具も違う", async () => {
    const home = homeOf();
    const bridge = antigravityBridge({ home, scope: "ws", command: CMD, configPath: join(home, "gemini", "mcp_config.json") });
    const all = tools();
    const bob = bridge.open({ agent: "bob", tools: [all[0]] });
    const alice = bridge.open({ agent: "alice", tools: [all[1]] });
    const names = async (recordPath: string) => {
      const rec = JSON.parse(readFileSync(recordPath, "utf8"));
      const r = await fetch(rec.url, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${rec.token}` }, body: JSON.stringify({ op: "list" }) });
      return ((await r.json()) as any).tools.map((t: any) => t.name);
    };
    expect(await names(bob.env.HISHO_MCP_RECORD)).toEqual(["echo"]);
    expect(await names(alice.env.HISHO_MCP_RECORD)).toEqual(["broken"]);
    bob.close();
    alice.close();
  });

  test("控えの場所が無ければ、橋は理由を出して起動しない", () => {
    const r = Bun.spawnSync([process.execPath, MAIN, "antigravity-mcp"], { env: childEnv({}), stdin: "ignore", stdout: "pipe", stderr: "pipe" });
    expect(r.exitCode).toBe(2);
    expect(r.stderr.toString()).toContain("HISHO_MCP_RECORD");
  }, 20000);
});

describe("global の登録（mcp_config.json）", () => {
  test("hisho の項目だけを書き、利用者の項目とキーはそのまま。同じ中身なら書き直さない", () => {
    const home = homeOf();
    const configPath = join(home, "gemini", "mcp_config.json");
    mkdirSync(join(home, "gemini"), { recursive: true });
    writeFileSync(configPath, `${JSON.stringify({ mcpServers: { mine: { command: "x", args: ["y"] } }, other: 1 }, null, 2)}\n`);
    const bridge = antigravityBridge({ home, scope: "ws", command: CMD, configPath });
    bridge.open({ agent: "bob", tools: tools() }).close();

    const cfg = JSON.parse(readFileSync(configPath, "utf8"));
    expect(cfg.other).toBe(1);
    expect(cfg.mcpServers.mine).toEqual({ command: "x", args: ["y"] });
    expect(cfg.mcpServers["hisho-bridge"]).toEqual({ command: process.execPath, args: [MAIN, "antigravity-mcp"] });

    const before = statSync(configPath, { bigint: true }).mtimeNs;
    bridge.open({ agent: "alice", tools: tools() }).close();
    expect(statSync(configPath, { bigint: true }).mtimeNs).toBe(before);
  });

  test("読めない設定は触らず、理由を残す", () => {
    const home = homeOf();
    const configPath = join(home, "gemini", "mcp_config.json");
    mkdirSync(join(home, "gemini"), { recursive: true });
    writeFileSync(configPath, "{ 壊れている");
    const logs: string[] = [];
    const bridge = antigravityBridge({ home, scope: "ws", command: CMD, configPath, log: (s) => void logs.push(s) });
    bridge.open({ agent: "bob", tools: tools() }).close();
    expect(readFileSync(configPath, "utf8")).toBe("{ 壊れている");
    expect(logs.join("\n")).toContain("JSON として読めない");
  });
});
