// agy が stdio で起こす MCP サーバ（bun engine/main.ts antigravity-mcp）。状態は持たない。
// 控え（環境変数 HISHO_MCP_RECORD。エンジンが会話を起こすときに渡す）のトークンを付けて、
// エンジンの localhost の端点に tools/list・tools/call を回し、答えを MCP の形にして返すだけ。
// agent の名前は名乗らない：どの会話の道具かは、エンジンがトークンから決める。
import { readFileSync } from "node:fs";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";

// エンジンが道具の処理を終えるまでの待ち。道具（保存庫の検索など）は数秒かかることがある
const TIMEOUT_MS = 120_000;

type Record = { url: string; token: string };

type Listed = { name: string; description: string; inputSchema: Record<string, unknown> };

export async function runAntigravityMcp(env: NodeJS.ProcessEnv = process.env): Promise<void> {
  const file = env.HISHO_MCP_RECORD;
  if (!file) {
    console.error("HISHO_MCP_RECORD が無い。agy の会話からではなく直接起こされた（道具は渡せない）");
    process.exit(2);
  }
  let rec: Record;
  try {
    rec = JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    console.error(`控えを読めない（${file}）：${(e as Error)?.message ?? e}`);
    process.exit(2);
  }
  if (!rec?.url || !rec?.token) {
    console.error(`控えに url か token が無い（${file}）`);
    process.exit(2);
  }

  async function ask(body: unknown): Promise<any> {
    const r = await fetch(rec.url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${rec.token}` },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const o = await r.json().catch(() => null);
    if (!r.ok) throw new Error(`エンジンが断った（${r.status}）${o?.error ? `: ${o.error}` : ""}`);
    return o;
  }

  const server = new Server({ name: "hisho-bridge", version: "1" }, { capabilities: { tools: {} } });
  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: (await ask({ op: "list" })).tools as Listed[] }));
  server.setRequestHandler(CallToolRequestSchema, async (req) => {
    const r = await ask({ op: "call", name: req.params.name, input: req.params.arguments ?? {} });
    return { content: [{ type: "text" as const, text: String(r?.text ?? "") }], ...(r?.isError ? { isError: true } : {}) };
  });
  // agy が stdin を閉じたら（会話が終わったら）、橋も終わる（agy より長く居座らない）
  process.stdin.on("end", () => process.exit(0));
  await server.connect(new StdioServerTransport());
  // stdin が閉じるまで動かす
  await new Promise<void>(() => {});
}
