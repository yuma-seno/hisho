#!/usr/bin/env bun
// agy が mcp_config.json から起こす、道具の中継のブリッジ（エンジンとは別のプロセス）。
// stdin/stdout で MCP（JSON-RPC 2.0 を 1 行 1 つ）を話し、道具の呼び出しだけをエンジンの中継の口
// （relay.ts。127.0.0.1 の TCP）へ写す。名前と説明の一覧は、繋いだときにエンジンから受け取る。
// 繋ぎ先は env HISHO_AGY_MCP が指すファイル（エンジンが会話を始めるときに書く。relay.ts を参照）。
// 何も喋らずに落ちたときは、理由を stderr に 1 行残す（agy の stderr は hisho の記録に残る）。
import { appendFileSync, readFileSync } from "node:fs";
import { connect, type Socket } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { StringDecoder } from "node:string_decoder";

// 名乗る MCP の版。agy が求めた版がこの中にあれば、その版で返す
const PROTOCOLS = ["2025-06-18", "2025-03-26", "2024-11-05"];
const SERVER_NAME = "workspace"; // 道具の名前空間（claude-code の mcp__workspace__<名前> と揃える）
type Hello = { instructions?: string; tools: { name: string; description: string; inputSchema: unknown }[] };
type Answer = { text: string; isError?: boolean };

class RpcError extends Error {
  constructor(
    readonly code: number,
    message: string,
  ) {
    super(message);
  }
}

const die = (why: string): never => {
  process.stderr.write(`hisho の道具の中継: ${why}\n`);
  process.exit(1);
};

// 行に分ける（MCP の stdio と、エンジンとの口は、どちらも 1 行 1 つの JSON）
async function* lines(r: AsyncIterable<Buffer | string>): AsyncGenerator<string> {
  const dec = new StringDecoder("utf8");
  let buf = "";
  for await (const chunk of r) {
    buf += typeof chunk === "string" ? chunk : dec.write(chunk);
    for (;;) {
      const nl = buf.indexOf("\n");
      if (nl < 0) break;
      yield buf.slice(0, nl);
      buf = buf.slice(nl + 1);
    }
  }
  if (buf.trim()) yield buf;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// エンジンが書いた口の場所を読む。agy は会話を始めた直後にこのプロセスを起こすので、listen が終わるまで少し待つ
async function endpoint(file: string): Promise<number> {
  for (let i = 0; i < 200; i++) {
    try {
      const o = JSON.parse(readFileSync(file, "utf8")) as { port?: unknown };
      if (typeof o.port === "number" && o.port > 0) return o.port;
    } catch {} // まだ書かれていない（ENOENT・書きかけ）
    await sleep(50);
  }
  return die(`中継の口の場所（${file}）を読めない。hisho の会話が閉じているかもしれない`);
}

function dial(port: number): Promise<Socket> {
  return new Promise((res, rej) => {
    const s = connect({ host: "127.0.0.1", port }, () => res(s));
    s.once("error", rej);
  });
}

// 起こされたことを 1 行残す。agy は子の stderr を hisho の記録に残さない（実機で、何も出ないまま道具が
// 載らない状態になった）。これがあると「起こされていない」と「起こされたが口を渡されていない」を後から分けられる。
// 置き場所は OS の一時ディレクトリ（利用者のワークスペースには何も書かない）
try {
  appendFileSync(join(tmpdir(), "hisho-agy-bridge.log"), `${new Date().toISOString()} pid=${process.pid} env=${process.env.HISHO_AGY_MCP ? "yes" : "no"}\n`);
} catch {} // 記録できなくても中継は続ける

const file = process.env.HISHO_AGY_MCP ?? "";
if (!file) die("HISHO_AGY_MCP が無い（hisho のエンジンから起こされていない）");

const sock = await dial(await endpoint(file)).catch((e) => die(`エンジンの中継に繋がらない: ${String((e as Error)?.message ?? e)}`));
sock.on("error", () => {}); // エンジンが閉じただけ。呼び出しの側で「切れた」として返す
const fromEngine = lines(sock)[Symbol.asyncIterator]();
const first = await fromEngine.next();
if (first.done) die("中継の口が、道具の一覧を渡す前に閉じた");
const hello = JSON.parse(String(first.value)) as Hello;

// 道具の呼び出し 1 つ。エンジンには 1 つずつ聞く（向こうも繋ぎごとに順に返す）
async function callTool(name: string, args: unknown): Promise<Answer> {
  sock.write(`${JSON.stringify({ name, arguments: args })}\n`);
  const r = await fromEngine.next();
  if (r.done) throw new RpcError(-32603, "エンジンの中継が切れた（hisho の会話が閉じた）");
  return JSON.parse(String(r.value)) as Answer;
}

async function handle(msg: any): Promise<unknown> {
  switch (String(msg?.method ?? "")) {
    case "initialize": {
      const asked = String(msg.params?.protocolVersion ?? "");
      return {
        protocolVersion: PROTOCOLS.includes(asked) ? asked : PROTOCOLS[0],
        capabilities: { tools: {} },
        serverInfo: { name: SERVER_NAME, version: "1" },
        ...(hello.instructions ? { instructions: hello.instructions } : {}),
      };
    }
    case "ping":
      return {};
    case "tools/list":
      return { tools: hello.tools };
    case "tools/call": {
      const r = await callTool(String(msg.params?.name ?? ""), msg.params?.arguments ?? {});
      return { content: [{ type: "text", text: r.text }], ...(r.isError ? { isError: true } : {}) };
    }
    default:
      throw new RpcError(-32601, `知らない method: ${String(msg?.method)}`);
  }
}

const send = (m: unknown) => process.stdout.write(`${JSON.stringify(m)}\n`);

for await (const line of lines(process.stdin)) {
  if (!line.trim()) continue;
  let msg: any;
  try {
    msg = JSON.parse(line);
  } catch {
    send({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "JSON として読めない" } });
    continue;
  }
  if (msg?.id === undefined || msg.id === null) continue; // 通知（initialized など）には返さない
  try {
    send({ jsonrpc: "2.0", id: msg.id, result: await handle(msg) });
  } catch (e) {
    const code = e instanceof RpcError ? e.code : -32603;
    send({ jsonrpc: "2.0", id: msg.id, error: { code, message: String((e as Error)?.message ?? e) } });
  }
}
