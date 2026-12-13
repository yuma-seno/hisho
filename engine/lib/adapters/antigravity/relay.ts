// agy（Antigravity CLI）が起こすブリッジ（bridge.ts）と、この会話の道具（ToolDef）をつなぐ中継の口。
// agy は MCP サーバを mcp_config.json の command から別のプロセスとして起こし、stdio で話す（実機確認 1）。
// そのプロセスはエンジンの道具を持てないので、127.0.0.1 の TCP でここへ繋ぎ、道具の一覧と、道具の呼び出しだけを写す。
// 口は会話ごとに 1 つ開く。port は listen が終わるまで決まらない（start は同期で、agy の env はその場で決まる）ので、
// 口の場所を書いた小さなファイルを env で渡し、ブリッジがそれを読んで繋ぎに来る。
// どの会話の道具に写すかは、この口（を開いた会話）が決める：ブリッジ側からは選べない。
// 守りは 127.0.0.1 と、0600 のファイルだけ。同じユーザーのプロセスはこれを読める（同じユーザーは信頼の内側）。
import { randomBytes } from "node:crypto";
import { unlinkSync, writeFileSync } from "node:fs";
import { createServer, type Server, type Socket } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { StringDecoder } from "node:string_decoder";
import { z } from "zod";
import type { ToolDef } from "../../core/ports.ts";

export type ToolAnswer = { text: string; isError?: boolean };
type Described = { name: string; description: string; inputSchema: Record<string, unknown> };

const text = (e: unknown) => String((e as Error)?.message ?? e);

// agy の道具一覧での名前の付け方（実機で確認）。これを書かないと、モデルは `send` を探して見つけられない
const NAMING =
  "このサーバーの道具は、agy の道具一覧では `mcp_workspace_<名前>` として直接並ぶ（`send` なら `mcp_workspace_send`、" +
  "`list_agents` なら `mcp_workspace_list_agents`）。素の名前で見つからないときは、頭に `mcp_workspace_` を付けた名前で呼ぶ。" +
  "もし `mcp_workspace_` の名前が見つからないときは、agy 内蔵の `call_mcp_tool` に ServerName `workspace`・" +
  "ToolName には素の名前（`send` など）を渡して呼ぶ。";

export class McpRelay {
  readonly file: string; // エンジンが口の場所（port）を書くファイル。agy の env（HISHO_AGY_MCP）でブリッジに渡す
  private server: Server;
  private described: Described[];
  private sockets = new Set<Socket>();
  private queues = new WeakMap<Socket, Promise<void>>(); // 同じ繋ぎの呼び出しは、届いた順に 1 つずつ返す
  private instructions: string; // agy に渡す指示文（hisho の指示文＋agy の道具名の対応）

  constructor(
    private tools: ToolDef[],
    instructions: string,
    private log: (s: string) => void,
  ) {
    // hisho の指示文は道具を素の名前（`send`）で呼ぶ。agy は MCP の道具を `mcp_<サーバ名>_<道具名>` として並べるので、
    // そのままではモデルが名前を見つけられない（実機で、モデルは「list_agents は登録されていない」と答えた）。
    // 対応を指示文の末尾に添える：名前が分かれば、モデルは自分で正しい道具を呼べる
    this.instructions = [instructions.trim(), tools.length ? NAMING : ""].filter(Boolean).join("\n\n");
    this.described = tools.map((t) => {
      const inputSchema = z.toJSONSchema(t.input) as Record<string, unknown>;
      delete inputSchema.$schema; // 道具 1 つの schema に draft の印は要らない（入力の形は勿論、そのまま agy が読む）
      return { name: t.name, description: t.description, inputSchema };
    });
    this.file = join(tmpdir(), `hisho-agy-mcp-${process.pid}-${randomBytes(6).toString("hex")}.json`);
    this.server = createServer((s) => this.serve(s));
    this.server.on("error", (e) => this.log(`道具の中継の口を開けない: ${text(e)}`));
    this.server.listen(0, "127.0.0.1", () => {
      const a = this.server.address();
      if (!a || typeof a === "string") return this.log("道具の中継の口の port が分からない");
      try {
        writeFileSync(this.file, JSON.stringify({ port: a.port }), { mode: 0o600 });
      } catch (e) {
        this.log(`道具の中継の口の場所を書けない（${this.file}）: ${text(e)}`);
      }
    });
  }

  close() {
    this.server.close();
    for (const s of this.sockets) s.destroy();
    this.sockets.clear();
    try {
      unlinkSync(this.file);
    } catch {} // 消えていればそれでよい（会話を閉じるのは何度でもよい）
  }

  // ブリッジが繋いできた: 最初に道具の一覧を渡し、そのあとは 1 行 1 つの呼び出しを待つ
  private serve(sock: Socket) {
    this.sockets.add(sock);
    sock.on("close", () => this.sockets.delete(sock));
    sock.on("error", () => {}); // 相手が落ちただけ。こちらは会話を続ける
    const dec = new StringDecoder("utf8");
    let buf = "";
    sock.on("data", (d) => {
      buf += typeof d === "string" ? d : dec.write(d);
      for (;;) {
        const nl = buf.indexOf("\n");
        if (nl < 0) break;
        const line = buf.slice(0, nl);
        buf = buf.slice(nl + 1);
        if (line.trim()) this.call(sock, line);
      }
    });
    sock.write(`${JSON.stringify({ instructions: this.instructions, tools: this.described })}\n`);
  }

  private call(sock: Socket, line: string) {
    const next = (this.queues.get(sock) ?? Promise.resolve()).then(() => this.answer(sock, line));
    this.queues.set(sock, next);
  }

  private async answer(sock: Socket, line: string) {
    let out: ToolAnswer;
    try {
      const req = JSON.parse(line) as { name?: unknown; arguments?: unknown };
      const tool = this.tools.find((t) => t.name === req.name);
      out = tool ? await tool.handle(req.arguments ?? {}) : { text: `道具がない: ${String(req.name)}`, isError: true };
    } catch (e) {
      out = { text: text(e), isError: true };
    }
    if (!sock.destroyed) sock.write(`${JSON.stringify(out)}\n`);
  }
}
