// ワークスペースの道具（send・list_agents・TODO など）を、実行体（Claude Code・Antigravity・Codex）に Streamable HTTP MCP として配る端点。
// 会話ごとに URL の鍵（/mcp/<key>）と Bearer トークンを発行し、ACP の session/new・session/resume に mcpServers: [{ type: "http", ... }] として渡す。
// 相手の ~/.gemini/ や .mcp.json などの外部設定ファイルには一切触らない。
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import type { ToolDef } from "../core/ports.ts";

// "workspace" は Claude Code 2.1.341 以降で予約名（黙って捨てられ、道具が秘書に見えない）。使わないこと
export const SERVER_NAME = "hisho";

export type McpServerHttp = {
  type: "http";
  name: string;
  url: string;
  headers: { name: string; value: string }[];
};

export type McpHandle = {
  server: McpServerHttp;
  url: string;
  token: string;
  close(): void;
};

export type McpEndpoint = {
  open(o: { agent: string; tools: ToolDef[]; instructions?: string }): McpHandle;
  close(): void;
};

type McpSession = {
  server: McpServer;
  transport: WebStandardStreamableHTTPServerTransport;
};

type Route = {
  key: string;
  agent: string;
  token: string;
  tools: Map<string, ToolDef>;
  instructions?: string;
  sessions: Map<string, McpSession>;
};

const MATCH_PREFIX = "/mcp/";

function sameSecret(a: string, b: string): boolean {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  return ba.length === bb.length && timingSafeEqual(ba, bb);
}

function bearerToken(req: Request): string {
  const auth = req.headers.get("authorization") ?? "";
  const m = /^Bearer\s+(.+)$/i.exec(auth.trim());
  return m ? m[1] : "";
}

function buildMcpServer(route: Route): McpServer {
  const mcp = new McpServer(
    { name: SERVER_NAME, version: "1.0.0" },
    route.instructions ? { instructions: route.instructions } : undefined,
  );
  for (const t of route.tools.values()) {
    mcp.registerTool(
      t.name,
      {
        description: t.description,
        inputSchema: t.input as any,
      },
      async (args: Record<string, unknown>, extra?: { signal?: AbortSignal }) => {
        const res = await t.handle(args ?? {}, extra?.signal);
        return {
          content: [{ type: "text" as const, text: res.text }],
          ...(res.isError ? { isError: true } : {}),
        };
      },
    );
  }
  return mcp;
}

export function createMcpEndpoint(log: (s: string) => void = () => {}): McpEndpoint {
  const routes = new Map<string, Route>();
  let server: ReturnType<typeof Bun.serve> | null = null;
  let baseUrl = "";

  const ensureListening = () => {
    if (server) return baseUrl;
    server = Bun.serve({
      hostname: "127.0.0.1",
      port: 0,
      idleTimeout: 0,
      async fetch(req) {
        try {
          const url = new URL(req.url);
          if (!url.pathname.startsWith(MATCH_PREFIX)) return new Response("Not Found", { status: 404 });
          const key = url.pathname.slice(MATCH_PREFIX.length);
          const route = routes.get(key);
          if (!route) return new Response("Unknown session", { status: 404 });
          if (!sameSecret(bearerToken(req), route.token)) return new Response("Unauthorized", { status: 401 });

          const sid = req.headers.get("mcp-session-id") ?? "";
          if (sid) {
            const existing = route.sessions.get(sid);
            if (!existing) return new Response("MCP session not found", { status: 404 });
            return await existing.transport.handleRequest(req);
          }

          if (req.method !== "POST") return new Response("Method Not Allowed", { status: 405 });

          const mcp = buildMcpServer(route);
          let entry: McpSession;
          const transport = new WebStandardStreamableHTTPServerTransport({
            sessionIdGenerator: () => randomUUID(),
            enableJsonResponse: true,
            onsessioninitialized: (id) => {
              route.sessions.set(id, entry);
            },
            onsessionclosed: (id) => {
              route.sessions.delete(id);
            },
          });
          entry = { server: mcp, transport };
          transport.onclose = () => {
            if (transport.sessionId) route.sessions.delete(transport.sessionId);
          };
          await mcp.connect(transport);
          return await transport.handleRequest(req);
        } catch (e) {
          log(`[MCP] リクエスト処理に失敗: ${e instanceof Error ? e.message : String(e)}`);
          return new Response("Internal Server Error", { status: 500 });
        }
      },
    });
    server.unref();
    baseUrl = `http://127.0.0.1:${server.port}`;
    return baseUrl;
  };

  return {
    open(o) {
      const origin = ensureListening();
      const key = randomBytes(12).toString("hex");
      const token = randomBytes(16).toString("hex");
      const route: Route = {
        key,
        agent: o.agent,
        token,
        tools: new Map(o.tools.map((t) => [t.name, t])),
        instructions: o.instructions,
        sessions: new Map(),
      };
      routes.set(key, route);
      const url = `${origin}${MATCH_PREFIX}${key}`;
      const serverCfg: McpServerHttp = {
        type: "http",
        name: SERVER_NAME,
        url,
        headers: [{ name: "Authorization", value: `Bearer ${token}` }],
      };
      return {
        server: serverCfg,
        url,
        token,
        close() {
          routes.delete(key);
          for (const s of [...route.sessions.values()]) {
            route.sessions.delete(s.transport.sessionId ?? "");
            void s.transport.close().catch(() => {});
            void s.server.close().catch(() => {});
          }
          route.sessions.clear();
        },
      };
    },
    close() {
      for (const r of [...routes.values()]) {
        routes.delete(r.key);
        for (const s of r.sessions.values()) {
          void s.transport.close().catch(() => {});
          void s.server.close().catch(() => {});
        }
        r.sessions.clear();
      }
      if (server) {
        server.stop(true);
        server = null;
        baseUrl = "";
      }
    },
  };
}
