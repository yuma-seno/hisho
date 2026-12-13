// Antigravity（agy）の会話に hisho の道具を渡す、エンジン側の口。
// agy は SDK の in-process MCP サーバを持てないので、道具は別プロセス（main.ts の antigravity-mcp。mcp-bridge.ts）の橋から届く。
// ここはエンジン側：会話を起こすたびにランダムなトークンを配り、その会話の ToolContext に結び付いた ToolDef を localhost の端点で見せる。
// 橋は控え（<hishoHome>/antigravity-mcp/<scope>/<agent>.json）のトークンを付けて呼び、エンジンはトークンから会話を引く。
// 橋や agy が名乗る agent 名は使わない（名前を書けば道具に届く形にすると、誤った会話の道具を呼べてしまう）。
// agy の道具の既定は Ask で headless では承認できないので、会話を起こす前に settings.json の permissions.allow へ
// 橋の道具の許可を 1 本足す（これが無いと、道具は一覧に見えるのに呼ぶたびに断られる）。
// 同じ settings.json の trustedWorkspaces には、ワークスペースの親フォルダを足す（trust の単位が親フォルダで、
// 決まらないと headless では手動の承認を求められ、会話そのものが始まらない）。
// 端点とトークンはエンジンが動いている間だけ。起こし直すと控えを捨てて作り直す。
import { randomBytes } from "node:crypto";
import { chmodSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { z } from "zod";
import type { ToolDef } from "../../core/ports.ts";

// agy の登録（mcp_config.json）で hisho の項目だと分かる固定名。利用者が自分で入れた項目には触らない
const SERVER_NAME = "hisho-bridge";
// agy の allow に書く規則。1 本で橋の道具すべてを指す（mcp の既定は Ask で、headless では承認できない）
const ALLOW_RULE = `mcp(${SERVER_NAME}/*)`;

export type BridgeHandle = { env: Record<string, string>; close(): void };
export type AntigravityBridge = { open(a: { agent: string; tools: ToolDef[] }): BridgeHandle };

export type EndpointOptions = {
  home: string; // hisho の家（控えを置く）
  scope: string; // 同じ PC の別のワークスペースと控えがぶつからないようにする印
  command: string[]; // agy に登録する起動コマンド（bun と main.ts と antigravity-mcp。版で変わらない形は boot が決める）
  workspace: string; // agy を起こすワークスペース（この親フォルダを trustedWorkspaces に足す）
  configPath?: string; // 省略は ~/.gemini/config/mcp_config.json
  settingsPath?: string; // 省略は ~/.gemini/antigravity-cli/settings.json（許可と trust を書く先）
  log?: (s: string) => void;
};

type Live = { tools: Map<string, ToolDef> };

// 道具の入力を、MCP の tools/list が返す JSON Schema にする（SDK の in-process と違い、ここでは自分で作る）
function inputSchema(input: z.ZodObject<any>): Record<string, unknown> {
  const s = z.toJSONSchema(input) as Record<string, unknown>;
  delete s.$schema;
  return s;
}

// 利用者の JSON 設定に、hisho の分だけを書き足す。読めない・形が違うファイルは触らずに理由を投げる（呼び手が記録に残す）。
// 同じ中身なら書かない（起こすたびに更新時刻が動くと、agy の見張りを無駄に起こす）。
// 字下げは既にあるファイルの形（空白の数・タブ）に合わせる。agy が起動のたびに書き戻すとしても、
// hisho が触ったせいで利用者のファイルの形が変わった、という差分は作らない
function updateJson(path: string, change: (cfg: any) => void) {
  const text = existsSync(path) ? readFileSync(path, "utf8") : "";
  let cfg: any = {};
  if (text.trim()) {
    // 先頭の BOM は剥がす：PowerShell 5.1 の `Set-Content -Encoding UTF8` は BOM を書き、JSON.parse は
    // それを受け付けない（実機で踏んだ。Windows の利用者の設定ファイルは BOM 付きになりうる）
    try {
      cfg = JSON.parse(text.replace(/^\uFEFF/, ""));
    } catch {
      throw new Error(`JSON として読めないので触らない: ${path}`);
    }
  }
  if (!cfg || typeof cfg !== "object" || Array.isArray(cfg)) throw new Error(`中身がオブジェクトでないので触らない: ${path}`);
  const before = JSON.stringify(cfg);
  change(cfg);
  if (JSON.stringify(cfg) === before) return;
  mkdirSync(dirname(path), { recursive: true });
  const tmp = `${path}.tmp-${process.pid}`;
  writeFileSync(tmp, `${JSON.stringify(cfg, null, indentOf(text))}\n`);
  renameSync(tmp, path);
}

// 既にあるファイルの字下げ（最初に字下げされた行の空白かタブ）。無ければ 2 つ
function indentOf(text: string): string {
  return /^([ \t]+)\S/m.exec(text)?.[1] ?? "  ";
}

// 利用者の mcp_config.json に、hisho の 1 項目だけを書く。ほかの項目・キーはそのまま
function writeRegistration(path: string, entry: unknown) {
  updateJson(path, (cfg) => {
    if (!cfg.mcpServers || typeof cfg.mcpServers !== "object" || Array.isArray(cfg.mcpServers)) {
      if (cfg.mcpServers !== undefined) throw new Error(`mcpServers がオブジェクトでないので触らない: ${path}`);
      cfg.mcpServers = {};
    }
    cfg.mcpServers[SERVER_NAME] = entry;
  });
}

// 利用者の agy の settings.json に、hisho の分だけを 1 回の書き換えで足す。ほかの項目・キーはそのまま。
// 足すのは 2 つ：trustedWorkspaces の親フォルダ（trust が決まらないと headless では手動の承認を求められる）と、
// permissions.allow の橋の道具の許可 1 本（これが無いと、道具は一覧に見えるのに呼ぶたびに「user denied permission」で断られる）。
// 2 つとも「決まらないと headless で詰む」ものなので、1 回の updateJson にまとめる（2 回書くと、片方が書けたときに
// もう片方の失敗が利用者のファイルの更新時刻だけを動かす）。
// 形が違えば触らずに理由を投げる（同じ 1 回なので、片方が読めなければ両方とも書かない＝ファイルは 1 バイトも変わらない）
function writeSettings(path: string, workspace: string) {
  const trust = dirname(workspace); // trust の単位はワークスペースの親フォルダ
  updateJson(path, (cfg) => {
    const trusted = cfg.trustedWorkspaces;
    if (trusted === undefined) cfg.trustedWorkspaces = [trust];
    else if (!Array.isArray(trusted)) throw new Error(`trustedWorkspaces が配列でないので触らない: ${path}`);
    else if (!trusted.includes(trust)) trusted.push(trust);
    if (!cfg.permissions || typeof cfg.permissions !== "object" || Array.isArray(cfg.permissions)) {
      if (cfg.permissions !== undefined) throw new Error(`permissions がオブジェクトでないので触らない: ${path}`);
      cfg.permissions = {};
    }
    const allow = cfg.permissions.allow;
    if (allow === undefined) cfg.permissions.allow = [ALLOW_RULE];
    else if (!Array.isArray(allow)) throw new Error(`permissions.allow が配列でないので触らない: ${path}`);
    else if (!allow.includes(ALLOW_RULE)) allow.push(ALLOW_RULE);
  });
}

export function antigravityBridge(opts: EndpointOptions): AntigravityBridge {
  const records = join(opts.home, "antigravity-mcp", opts.scope);
  const configPath = opts.configPath ?? join(homedir(), ".gemini", "config", "mcp_config.json");
  const settingsPath = opts.settingsPath ?? join(homedir(), ".gemini", "antigravity-cli", "settings.json");
  const log = opts.log ?? (() => {});
  const live = new Map<string, Live>(); // トークン → その会話の道具
  let prepared = false; // 前のエンジンの控えを捨てたか
  let registered = false; // 利用者の agy の設定（mcp_config.json と settings.json）を見たか
  let server: ReturnType<typeof Bun.serve> | null = null;
  let port = 0;

  const json = (v: unknown, status = 200) => new Response(JSON.stringify(v), { status, headers: { "Content-Type": "application/json; charset=utf-8" } });
  const fail = (msg: string, status: number) => json({ error: msg }, status);

  async function handle(req: Request): Promise<Response> {
    // 同じ PC の別の者（DNS rebinding を含む）に呼ばせない。Host は 127.0.0.1:<port> だけ
    if ((req.headers.get("host") ?? "") !== `127.0.0.1:${port}`) return fail("127.0.0.1 の、この端点宛てではない", 403);
    if (req.method !== "POST") return fail("POST だけ", 405);
    const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
    const at = live.get(token);
    if (!at) return fail("このトークンの会話は無い（エンジンが起こし直したかもしれない）", 401);
    let body: any;
    try {
      body = await req.json();
    } catch {
      return fail("本文を JSON として読めない", 400);
    }
    if (body?.op === "list")
      return json({ tools: [...at.tools.values()].map((d) => ({ name: d.name, description: d.description, inputSchema: inputSchema(d.input) })) });
    if (body?.op === "call") {
      const d = at.tools.get(String(body.name ?? ""));
      if (!d) return fail(`道具がない: ${String(body.name ?? "")}`, 404);
      const r = await d.handle(body.input ?? {});
      return json(r);
    }
    return fail("op は list か call", 400);
  }

  // 端点は 1 本だけ立て、会話ごとのトークンで振り分ける（ポートを会話ごとに増やさない）
  function ensureServer() {
    if (server) return;
    server = Bun.serve({ hostname: "127.0.0.1", port: 0, fetch: handle });
    port = server.port ?? 0;
  }

  // 前のエンジンが残した控えを捨てる（トークンは作り直すので、古い控えは使えない）
  function prepare() {
    if (prepared) return;
    prepared = true;
    rmSync(records, { recursive: true, force: true });
    mkdirSync(records, { recursive: true });
  }

  // agy の global の設定（登録と許可）。antigravity の会話を最初に起こすときに 1 度だけ書く。
  // 2 つのファイルは別の話（道具が届くか・道具を呼べるか）なので、片方が書けなくても、もう片方は試す
  function register() {
    if (registered) return;
    registered = true;
    try {
      writeRegistration(configPath, { command: opts.command[0], args: opts.command.slice(1) });
    } catch (e) {
      log(`Antigravity の MCP の登録を書けなかった（道具は渡らない）: ${(e as Error)?.message ?? e}`);
    }
    try {
      writeSettings(settingsPath, opts.workspace);
    } catch (e) {
      log(`Antigravity の許可と trust を書けなかった（道具を呼ぶたびに承認待ちで断られ、trust 未決なら手動の承認を求められる）: ${(e as Error)?.message ?? e}`);
    }
  }

  return {
    open({ agent, tools }) {
      prepare();
      ensureServer();
      register();
      const token = randomBytes(24).toString("base64url");
      const file = join(records, `${agent}.json`);
      const url = `http://127.0.0.1:${port}/`;
      writeFileSync(file, `${JSON.stringify({ url, token, agent }, null, 2)}\n`, { mode: 0o600 });
      try {
        chmodSync(file, 0o600); // Windows では効かないことがある（控えの中身はトークンだけ）
      } catch {}
      live.set(token, { tools: new Map(tools.map((d) => [d.name, d])) });
      let closed = false;
      return {
        env: { HISHO_MCP_RECORD: file },
        close() {
          if (closed) return;
          closed = true;
          live.delete(token);
          // 同じ agent の次の会話が先に控えを書き換えていることがある（作り直し）。そのときは消さない
          try {
            if (JSON.parse(readFileSync(file, "utf8"))?.token === token) rmSync(file, { force: true });
          } catch {}
        },
      };
    },
  };
}
