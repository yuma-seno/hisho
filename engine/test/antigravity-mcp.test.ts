// 道具の中継（lib/mcp の endpoint と bridge）の試験。Antigravity と Codex が使う。
// 橋は本物のプロセスとして起こし（main.ts の mcp-bridge）、MCP のクライアント（SDK の stdio）で話す。
// 端点・控え・登録はすべて一時フォルダへ向ける（本物の ~/.gemini と hisho の家には触れない）
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { z } from "zod";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { mcpBridge } from "../lib/mcp/endpoint.ts";
import type { ToolDef } from "../lib/core/ports.ts";

const MAIN = join(import.meta.dir, "..", "main.ts");
const CMD = [process.execPath, MAIN, "mcp-bridge"]; // agy に登録し、codex に -c で渡す起動コマンド（本物は boot が版に応じて決める）
const root = mkdtempSync(join(tmpdir(), "aw-mcp-bridge-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
let seq = 0;
const homeOf = () => join(root, `hisho-${++seq}`);

// 試験に使う道具。入力の形（必須・説明・union）と、isError の返し方を確かめられる 2 つ
const tools = (): ToolDef[] => [
  { name: "echo", description: "もらった文を返す", input: z.object({ text: z.string().describe("返す文") }), handle: async (a) => ({ text: `返事: ${a.text}` }) },
  { name: "broken", description: "断る", input: z.object({ terms: z.union([z.string(), z.array(z.string())]).optional() }), handle: async () => ({ text: "だめだった", isError: true }) },
];

// 設定の書き先（mcp_config.json の登録と settings.json の許可・trust）。本物の ~/.gemini に触れないよう、どの試験も両方とも一時フォルダへ向ける。
// workspace は agy を起こすワークスペース。trust はその親フォルダ（`<home>/pj`）で決まる
const geminiPaths = (home: string) => ({
  configPath: join(home, "gemini", "mcp_config.json"),
  settingsPath: join(home, "gemini", "antigravity-cli", "settings.json"),
  workspace: join(home, "pj", "hisho"),
});
// agy を起こすワークスペースの親フォルダ（trustedWorkspaces に入る値）
const trustFolder = (home: string) => join(home, "pj");

const childEnv = (over: Record<string, string>) =>
  Object.fromEntries(Object.entries({ ...process.env, ...over }).filter((e): e is [string, string] => typeof e[1] === "string"));

// 橋（別プロセス）を起こしてつなぐ。stderr は親に流さない（MCP の出力と混ぜない）
async function connect(recordPath: string) {
  const client = new Client({ name: "hisho-test", version: "1" });
  await client.connect(new StdioClientTransport({ command: process.execPath, args: [MAIN, "mcp-bridge"], env: childEnv({ HISHO_MCP_RECORD: recordPath }), stderr: "pipe" }));
  return client;
}

describe("橋とエンジンの端点", () => {
  test("tools/list は渡した道具の一覧を返し、tools/call はエンジン側の handle に届く", async () => {
    const home = homeOf();
    const bridge = mcpBridge({ home, scope: "ws", command: CMD, ...geminiPaths(home) });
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

  test("道具の使い方（instructions）は、MCP の初期化で橋が返す（Codex はこれをサーバー全体の案内として読む）", async () => {
    const home = homeOf();
    const bridge = mcpBridge({ home, scope: "ws", command: CMD, configPath: join(home, "gemini", "mcp_config.json") });
    const h = bridge.open({ agent: "bob", tools: tools(), instructions: "道具の使い方の説明" });
    const client = await connect(h.env.HISHO_MCP_RECORD);
    expect(client.getInstructions()).toBe("道具の使い方の説明");
    await client.close();
    h.close();
  }, 20000);

  test("違うトークンの橋は道具を呼べない", async () => {
    const home = homeOf();
    const bridge = mcpBridge({ home, scope: "ws", command: CMD, ...geminiPaths(home) });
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
    const first = mcpBridge({ home, scope: "ws", command: CMD, ...geminiPaths(home) });
    const a = first.open({ agent: "bob", tools: tools() });
    const old = JSON.parse(readFileSync(a.env.HISHO_MCP_RECORD, "utf8"));
    const second = mcpBridge({ home, scope: "ws", command: CMD, ...geminiPaths(home) }); // エンジンの起こし直し（控えを捨てる）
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
    const bridge = mcpBridge({ home, scope: "ws", command: CMD, ...geminiPaths(home) });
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
    const r = Bun.spawnSync([process.execPath, MAIN, "mcp-bridge"], { env: childEnv({}), stdin: "ignore", stdout: "pipe", stderr: "pipe" });
    expect(r.exitCode).toBe(2);
    expect(r.stderr.toString()).toContain("HISHO_MCP_RECORD");
  }, 20000);
});

describe("global の設定（mcp_config.json の登録・settings.json の許可）", () => {
  test("開いただけでは agy の設定は書かれない（登録は agy のドライバが呼ぶ。codex の会話は agy の設定に触らない）", () => {
    const home = homeOf();
    const configPath = join(home, "gemini", "mcp_config.json");
    const bridge = mcpBridge({ home, scope: "ws", command: CMD, configPath });
    bridge.open({ agent: "bob", tools: tools() }).close();
    expect(existsSync(configPath)).toBe(false);
  });

  test("hisho の項目だけを書き、利用者の項目とキーはそのまま。同じ中身なら書き直さない", () => {
    const home = homeOf();
    const { configPath } = geminiPaths(home);
    mkdirSync(join(home, "gemini"), { recursive: true });
    writeFileSync(configPath, `${JSON.stringify({ mcpServers: { mine: { command: "x", args: ["y"] } }, other: 1 }, null, 2)}\n`);
    const bridge = mcpBridge({ home, scope: "ws", command: CMD, ...geminiPaths(home) });
    bridge.open({ agent: "bob", tools: tools() }).close();
    bridge.register(); // 登録は agy の会話を起こすドライバが呼ぶ（codex の会話は呼ばない）

    const cfg = JSON.parse(readFileSync(configPath, "utf8"));
    expect(cfg.other).toBe(1);
    expect(cfg.mcpServers.mine).toEqual({ command: "x", args: ["y"] });
    expect(cfg.mcpServers["hisho-bridge"]).toEqual({ command: process.execPath, args: [MAIN, "mcp-bridge"] });

    // 同じ中身のときは書かない（起こし直したエンジンからもう一度書いても、更新時刻は動かない）
    const before = statSync(configPath, { bigint: true }).mtimeNs;
    mcpBridge({ home, scope: "ws", command: CMD, ...geminiPaths(home) }).open({ agent: "alice", tools: tools() }).close();
    expect(statSync(configPath, { bigint: true }).mtimeNs).toBe(before);
  });

  test("読めない設定は触らず、理由を残す", () => {
    const home = homeOf();
    const { configPath } = geminiPaths(home);
    mkdirSync(join(home, "gemini"), { recursive: true });
    writeFileSync(configPath, "{ 壊れている");
    const logs: string[] = [];
    const bridge = mcpBridge({ home, scope: "ws", command: CMD, ...geminiPaths(home), log: (s) => void logs.push(s) });
    bridge.open({ agent: "bob", tools: tools() }).close();
    bridge.register(); // agy の会話を起こすドライバが呼ぶ（codex は呼ばない）
    expect(readFileSync(configPath, "utf8")).toBe("{ 壊れている");
    expect(logs.join("\n")).toContain("JSON として読めない");
  });

  // 許可と trust の話：#269 はこの 2 つで詰まった。agy の MCP の道具の既定は Ask で headless では承認できないので
  // permissions.allow に 1 本無いと、道具は一覧に見えるのに呼ぶたびに「user denied permission」で断られる。
  // trustedWorkspaces に親フォルダが無いと trust 未決のまま、手動の承認を求められる
  test("許可と trust を足し、利用者の規則・項目・字下げはそのまま。既にあれば書き直さない", () => {
    const home = homeOf();
    const { settingsPath, workspace } = geminiPaths(home);
    mkdirSync(dirname(settingsPath), { recursive: true });
    const mine = { allowNonWorkspaceAccess: true, trustedWorkspaces: ["/elsewhere"], permissions: { allow: ["read_file(README.md)"], deny: ["write_file(bin)"] } };
    writeFileSync(settingsPath, `${JSON.stringify(mine, null, 4)}\n`); // 利用者のファイルは 4 つ字下げ

    const bridge = mcpBridge({ home, scope: "ws", command: CMD, ...geminiPaths(home) });
    bridge.open({ agent: "bob", tools: tools() }).close();
    bridge.register(); // agy の会話を起こすドライバが呼ぶ（codex は呼ばない）

    // trust に入るのはワークスペースの親フォルダ（agy の trust の単位）。利用者の項目はそのまま後ろに残る
    const want = {
      allowNonWorkspaceAccess: true,
      trustedWorkspaces: ["/elsewhere", trustFolder(home)],
      permissions: { allow: ["read_file(README.md)", "mcp(hisho-bridge/*)"], deny: ["write_file(bin)"] },
    };
    expect(readFileSync(settingsPath, "utf8")).toBe(`${JSON.stringify(want, null, 4)}\n`); // 字下げも 4 つのまま
    expect(readFileSync(settingsPath, "utf8")).not.toContain(workspace); // ワークスペースそのものは足さない

    const before = statSync(settingsPath, { bigint: true }).mtimeNs;
    mcpBridge({ home, scope: "ws", command: CMD, ...geminiPaths(home) }).register(); // もう 1 回の agy の会話
    expect(statSync(settingsPath, { bigint: true }).mtimeNs).toBe(before);
  });

  test("permissions も allow も trustedWorkspaces も無ければ作り、ほかのキーはそのまま", () => {
    const home = homeOf();
    const { settingsPath } = geminiPaths(home);
    mkdirSync(dirname(settingsPath), { recursive: true });
    writeFileSync(settingsPath, `${JSON.stringify({ theme: "dark" }, null, 2)}\n`);
    const bridge = mcpBridge({ home, scope: "ws", command: CMD, ...geminiPaths(home) });
    bridge.open({ agent: "bob", tools: tools() }).close();
    bridge.register(); // agy の会話を起こすドライバが呼ぶ（codex は呼ばない）
    const want = { theme: "dark", trustedWorkspaces: [trustFolder(home)], permissions: { allow: ["mcp(hisho-bridge/*)"] } };
    expect(readFileSync(settingsPath, "utf8")).toBe(`${JSON.stringify(want, null, 2)}\n`);
  });

  test("settings.json が無ければ、許可と trust だけを持つファイルを作る（agy が起動時に書き戻す）", () => {
    const home = homeOf();
    const { settingsPath } = geminiPaths(home);
    const bridge = mcpBridge({ home, scope: "ws", command: CMD, ...geminiPaths(home) });
    bridge.open({ agent: "bob", tools: tools() }).close();
    bridge.register(); // agy の会話を起こすドライバが呼ぶ（codex は呼ばない）
    expect(JSON.parse(readFileSync(settingsPath, "utf8"))).toEqual({ trustedWorkspaces: [trustFolder(home)], permissions: { allow: ["mcp(hisho-bridge/*)"] } });
  });

  // 許可と trust は同じ 1 回の書き換えにまとめてある。だから片方が読めない形なら、もう片方も書かない（2 回に分けていない証拠）
  test("trustedWorkspaces が配列でないときは 1 バイトも変えず、理由を残す。同じ 1 回なので許可も書かない", () => {
    const home = homeOf();
    const { configPath, settingsPath } = geminiPaths(home);
    mkdirSync(dirname(settingsPath), { recursive: true });
    const mine = { trustedWorkspaces: "/elsewhere" };
    writeFileSync(settingsPath, JSON.stringify(mine));
    const logs: string[] = [];
    mcpBridge({ home, scope: "ws", command: CMD, ...geminiPaths(home), log: (s) => void logs.push(s) }).open({ agent: "bob", tools: tools() }).close();
    mcpBridge({ home, scope: "ws", command: CMD, ...geminiPaths(home), log: (s) => void logs.push(s) }).register(); // agy の会話を起こすドライバが呼ぶ
    expect(readFileSync(settingsPath, "utf8")).toBe(JSON.stringify(mine)); // 1 バイトも変わらない
    expect(logs.join("\n")).toContain("trustedWorkspaces が配列でない");
    expect(JSON.parse(readFileSync(configPath, "utf8")).mcpServers["hisho-bridge"]).toBeTruthy(); // 登録は別のファイルなので書く
  });

  test("settings.json が読めない・形が違うときは触らず、理由を残す。登録は別のファイルなので書く", () => {
    const home = homeOf();
    const { configPath, settingsPath } = geminiPaths(home);
    mkdirSync(dirname(settingsPath), { recursive: true });
    writeFileSync(settingsPath, "{ 壊れている");
    const logs: string[] = [];
    const bridge = mcpBridge({ home, scope: "ws", command: CMD, ...geminiPaths(home), log: (s) => void logs.push(s) });
    bridge.open({ agent: "bob", tools: tools() }).close();
    bridge.register(); // agy の会話を起こすドライバが呼ぶ（codex は呼ばない）
    expect(readFileSync(settingsPath, "utf8")).toBe("{ 壊れている");
    expect(logs.join("\n")).toContain("JSON として読めない");
    expect(JSON.parse(readFileSync(configPath, "utf8")).mcpServers["hisho-bridge"]).toBeTruthy();

    // allow が配列でないときも、利用者の書き方を壊さずに諦める
    writeFileSync(settingsPath, JSON.stringify({ permissions: { allow: "read_file(README.md)" } }));
    const logs2: string[] = [];
    mcpBridge({ home, scope: "ws", command: CMD, ...geminiPaths(home), log: (s) => void logs2.push(s) }).open({ agent: "alice", tools: tools() }).close();
    mcpBridge({ home, scope: "ws", command: CMD, ...geminiPaths(home), log: (s) => void logs2.push(s) }).register();
    expect(readFileSync(settingsPath, "utf8")).toBe(JSON.stringify({ permissions: { allow: "read_file(README.md)" } }));
    expect(logs2.join("\n")).toContain("permissions.allow が配列でない");
  });
});
