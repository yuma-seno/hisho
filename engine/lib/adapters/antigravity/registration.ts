// hisho の道具の中継（bridge.ts）を、agy の global の設定に登録する。冪等で、利用者の項目は消さない。
// agy は MCP サーバを ~/.gemini/config/mcp_config.json から起こす（workspace ごとの .agents/mcp_config.json は
// 効かなかった：docs/antigravity-verification.md の確認 3）。MCP の道具は既定が Ask で、headless では承認を
// 取れないので、~/.gemini/antigravity-cli/settings.json の permissions.allow に mcp(workspace/*) も足す。
// どちらのファイルも hisho だけのものではない（利用者が agy を対話で使う設定と共有する）。読めないファイルは
// 書き換えず、理由を log に残して諦める。
// 道具は既定では lazy で読まれる（agy は道具名だけを system prompt に並べ、呼ぶときは内蔵の call_mcp_tool を
// 通す）。それだと会話の道具一覧には並ばないので、その会話の道具に eager を付けて、名前と入力を先に登録する
// （docs/antigravity-verification.md の確認 4）。
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

export const SERVER = "workspace"; // 道具の名前空間（claude-code の mcp__workspace__<名前> と揃える）
export const ALLOW = `mcp(${SERVER}/*)`;
// tools は、その会話の道具の名前。env は、その会話のブリッジに渡す口（agy は登録の env を子に注入する）
export type Bridge = { command: string; args: string[]; tools?: string[]; env?: Record<string, string> };

export const mcpConfigIn = (home: string) => join(home, ".gemini", "config", "mcp_config.json");
export const settingsIn = (home: string) => join(home, ".gemini", "antigravity-cli", "settings.json");

type Json = Record<string, any>;

// 設定を読む。無ければ空。読めないときは fail に理由を渡して null（呼び出し側は触らずに諦める）。
// 先頭の BOM は剥がす：PowerShell 5.1 の `Set-Content -Encoding UTF8` は BOM を書き、JSON.parse は
// それを受け付けない（実機で踏んだ。Windows の利用者の設定ファイルは BOM 付きになりうる）。
// 空白だけのファイルは「項目が 1 つも無い」と同じなので {} として扱う（agy の片付けで 0 バイトになる。実機で踏んだ）
function readJson(path: string, fail: (why: string) => void): Json | null {
  if (!existsSync(path)) return {};
  let text = "";
  try {
    text = readFileSync(path, "utf8");
  } catch (e) {
    fail(`を読めない（${String((e as Error)?.message ?? e)}）`);
    return null;
  }
  const body = text.replace(/^\uFEFF/, "");
  if (!body.trim()) return {};
  try {
    const o = JSON.parse(body);
    if (o && typeof o === "object" && !Array.isArray(o)) return o as Json;
    fail("の中身がオブジェクトでない");
  } catch {
    fail(`を JSON として読めない（先頭: ${JSON.stringify(body.slice(0, 30))}）`);
  }
  return null;
}

// 書く。BOM は付けない（agy にも利用者にも、素の UTF-8 の JSON として読める形で残す）
function writeJson(path: string, o: Json) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(o, null, 2)}\n`);
}

// hisho が書いた項目か（この印が無い「workspace」は利用者のもの。上書きしない）
const isBridge = (entry: any) => Array.isArray(entry?.args) && entry.args.some((a: unknown) => typeof a === "string" && a.replace(/\\/g, "/").endsWith("/antigravity/bridge.ts"));

export function registerTools(home: string, bridge: Bridge, log: (s: string) => void) {
  const mcpPath = mcpConfigIn(home);
  const cfg = readJson(mcpPath, (why) => log(`MCP の設定（${mcpPath}）${why}ので、道具の中継を登録しない`));
  if (!cfg) return;
  const servers: Json = cfg.mcpServers && typeof cfg.mcpServers === "object" ? cfg.mcpServers : (cfg.mcpServers = {});
  const cur = servers[SERVER];
  if (cur && !isBridge(cur)) return log(`MCP の設定（${mcpPath}）の「${SERVER}」は hisho のものではないので、道具の中継を登録しない（名前がぶつかっている）`);
  // 利用者が足した欄（disabled など）は残す。hisho が決めるのは command と args と tools と env（口の場所だけ）
  const next: Json = { ...(cur ?? {}), command: bridge.command, args: bridge.args };
  // 道具は既定で lazy。会話の道具一覧に並べるため、その会話の道具だけを eager にする（前の会話の名前は残さない）
  if (bridge.tools?.length) next.tools = Object.fromEntries(bridge.tools.map((n) => [n, { eager: true }]));
  else delete next.tools;
  // 口の場所は、agy の親の env ではなく登録の env で渡す（agy が自分の env を子に写すかは未確認のまま。
  // 登録の env は agy が子に注入する、と仕様に書かれている）。利用者の env は残す
  if (bridge.env) next.env = { ...(cur?.env && typeof cur.env === "object" ? cur.env : {}), ...bridge.env };
  if (!cur || JSON.stringify(cur) !== JSON.stringify(next)) {
    servers[SERVER] = next;
    writeJson(mcpPath, cfg);
  }

  const settingsPath = settingsIn(home);
  const settings = readJson(settingsPath, (why) => log(`agy の設定（${settingsPath}）${why}ので、道具の許可を足さない（道具は承認待ちのまま断られる）`));
  if (!settings) return;
  const perms: Json = settings.permissions && typeof settings.permissions === "object" ? settings.permissions : (settings.permissions = {});
  const allow: unknown[] = Array.isArray(perms.allow) ? perms.allow : (perms.allow = []);
  if (!allow.includes(ALLOW)) {
    allow.push(ALLOW);
    writeJson(settingsPath, settings);
  }
}
