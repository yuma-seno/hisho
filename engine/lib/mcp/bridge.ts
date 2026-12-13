// 実行体（agy・codex）が stdio で起こす MCP サーバ（hisho mcp-bridge）。状態は持たない。
// 控え（環境変数 HISHO_MCP_RECORD。エンジンが会話を起こすときに渡す）のトークンを付けて、
// エンジンの localhost の端点に tools/list・tools/call を回し、答えを MCP の形にして返すだけ。
// 道具の使い方（instructions）は MCP の初期化で 1 回しか返せないので、先に 1 度引いてサーバーに持たせる
// （Codex はこれをサーバー全体の案内として読む。公式 docs の Model Context Protocol）。
// agent の名前は名乗らない：どの会話の道具かは、エンジンがトークンから決める。
import { readFileSync } from "node:fs";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";

// エンジンが道具の処理を終えるまでの待ち。道具（保存庫の検索など）は数秒かかることがある
const TIMEOUT_MS = 120_000;

type Stored = { url: string; token: string };

type Listed = { name: string; description: string; inputSchema: Record<string, unknown> };

export async function runMcpBridge(env: NodeJS.ProcessEnv = process.env): Promise<void> {
  const file = env.HISHO_MCP_RECORD;
  if (!file) {
    console.error("HISHO_MCP_RECORD が無い。会話からではなく直接起こされた（道具は渡せない）");
    process.exit(2);
  }
  let rec: Stored;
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

  // instructions は初期化で 1 回しか返せないので、先に引いておく。引けなくても（トークンが古いなど）橋は起こし、
  // 一覧・呼び出しのときにエンジンの断りをそのまま返す（ここで落とすと、理由が相手に届かない）
  let instructions = "";
  try {
    instructions = String((await ask({ op: "list" })).instructions ?? "");
  } catch {}
  const server = new Server({ name: "hisho-bridge", version: "1" }, { capabilities: { tools: {} }, ...(instructions ? { instructions } : {}) });
  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: (await ask({ op: "list" })).tools as Listed[] }));
  server.setRequestHandler(CallToolRequestSchema, async (req) => {
    const r = await ask({ op: "call", name: req.params.name, input: req.params.arguments ?? {} });
    return { content: [{ type: "text" as const, text: String(r?.text ?? "") }], ...(r?.isError ? { isError: true } : {}) };
  });
  // 相手が stdin を閉じたら（会話が終わったら）、橋も終わる（相手より長く居座らない）
  process.stdin.on("end", () => process.exit(0));
  await server.connect(new StdioServerTransport());
  // stdin が閉じるまで動かす
  await new Promise<void>(() => {});
}
