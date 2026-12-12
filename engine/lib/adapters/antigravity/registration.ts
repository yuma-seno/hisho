// hisho の道具の中継（bridge.ts）を、agy の global の設定に登録する。冪等で、利用者の項目は消さない。
// agy は MCP サーバを ~/.gemini/config/mcp_config.json から起こす（workspace ごとの .agents/mcp_config.json は
// 効かなかった：docs/antigravity-verification.md の確認 3）。MCP の道具は既定が Ask で、headless では承認を
// 取れないので、~/.gemini/antigravity-cli/settings.json の permissions.allow に mcp(workspace/*) も足す。
// どちらのファイルも hisho だけのものではない（利用者が agy を対話で使う設定と共有する）。読めないファイル
// （JSON が壊れている）は書き換えず、理由を log に残して諦める。
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

export const SERVER = "workspace"; // 道具の名前空間（claude-code の mcp__workspace__<名前> と揃える）
export const ALLOW = `mcp(${SERVER}/*)`;
export type Bridge = { command: string; args: string[] };

export const mcpConfigIn = (home: string) => join(home, ".gemini", "config", "mcp_config.json");
export const settingsIn = (home: string) => join(home, ".gemini", "antigravity-cli", "settings.json");

type Json = Record<string, any>;

function readJson(path: string): Json | null {
  if (!existsSync(path)) return {};
  try {
    const o = JSON.parse(readFileSync(path, "utf8"));
    return o && typeof o === "object" && !Array.isArray(o) ? (o as Json) : null;
  } catch {
    return null;
  }
}

function writeJson(path: string, o: Json) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(o, null, 2)}\n`);
}

// hisho が書いた項目か（この印が無い「workspace」は利用者のもの。上書きしない）
const isBridge = (entry: any) => Array.isArray(entry?.args) && entry.args.some((a: unknown) => typeof a === "string" && a.replace(/\\/g, "/").endsWith("/antigravity/bridge.ts"));

export function registerTools(home: string, bridge: Bridge, log: (s: string) => void) {
  const mcpPath = mcpConfigIn(home);
  const cfg = readJson(mcpPath);
  if (!cfg) return log(`MCP の設定（${mcpPath}）を JSON として読めないので、道具の中継を登録しない`);
  const servers: Json = cfg.mcpServers && typeof cfg.mcpServers === "object" ? cfg.mcpServers : (cfg.mcpServers = {});
  const cur = servers[SERVER];
  if (cur && !isBridge(cur)) return log(`MCP の設定（${mcpPath}）の「${SERVER}」は hisho のものではないので、道具の中継を登録しない（名前がぶつかっている）`);
  // 利用者が足した欄（disabled など）は残す。hisho が決めるのは command と args だけ
  const next = { ...(cur ?? {}), command: bridge.command, args: bridge.args };
  if (!cur || JSON.stringify(cur) !== JSON.stringify(next)) {
    servers[SERVER] = next;
    writeJson(mcpPath, cfg);
  }

  const settingsPath = settingsIn(home);
  const settings = readJson(settingsPath);
  if (!settings) return log(`agy の設定（${settingsPath}）を JSON として読めないので、道具の許可を足さない（道具は承認待ちのまま断られる）`);
  const perms: Json = settings.permissions && typeof settings.permissions === "object" ? settings.permissions : (settings.permissions = {});
  const allow: unknown[] = Array.isArray(perms.allow) ? perms.allow : (perms.allow = []);
  if (!allow.includes(ALLOW)) {
    allow.push(ALLOW);
    writeJson(settingsPath, settings);
  }
}
