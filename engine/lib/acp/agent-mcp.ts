// エージェントのフォルダの .mcp.json（Claude Code の形）のうち stdio の道具を、ACP の mcpServers の形にする。
// 読むのはそのエージェントのフォルダの 1 枚だけ（ほかのエージェントのフォルダや、実行体の外部設定は読まない）。
// ログには名前だけを書く（値には秘密が入りうる）。
import { existsSync } from "node:fs";
import { join } from "node:path";
import { readJson } from "../core/read-text.ts";
import { SERVER_NAME } from "../mcp/endpoint.ts";

export type McpServerStdio = { name: string; command: string; args: string[]; env: { name: string; value: string }[] };

const isObject = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const isText = (v: unknown): v is string => typeof v === "string";

// 渡せない理由を返すか、ACP の形にする
function stdioServer(name: string, def: unknown): McpServerStdio | string {
  if (name === SERVER_NAME) return "hisho の道具と同じ名前";
  if (!isObject(def)) return "{ ... } の形になっていない";
  const { type = "stdio", command, args = [], env = {} } = def;
  if (type !== "stdio" || "url" in def) return "stdio ではない";
  if (!isText(command) || !command) return "command が無い";
  if (!Array.isArray(args) || !args.every(isText)) return "args が文字の並びになっていない";
  if (!isObject(env) || !Object.values(env).every(isText)) return "env が { 名前: 文字 } の形になっていない";
  const values = env as Record<string, string>;
  // Claude Code は ${VAR} を置き換えるが、ここでは置き換えない。文字のまま渡すと別のものが起きる
  if ([command, ...args, ...Object.values(values)].some((v) => v.includes("${"))) return "${...} の置き換えに対応していない";
  return { name, command, args, env: Object.entries(values).map(([k, value]) => ({ name: k, value })) };
}

export function agentMcpServers(agentHome: string, log: (message: string) => void): McpServerStdio[] {
  const file = join(agentHome, ".mcp.json");
  if (!existsSync(file)) return [];
  let servers: unknown;
  try {
    servers = (readJson(file) as { mcpServers?: unknown } | null)?.mcpServers;
  } catch {
    // 例外の文は中身の一部を含むことがあるので出さない
    log(`${file} を JSON として読めないので、その道具は渡さない`);
    return [];
  }
  if (!isObject(servers)) {
    log(`${file} に mcpServers が無いので、道具は渡さない`);
    return [];
  }
  return Object.entries(servers).flatMap(([name, def]) => {
    const server = stdioServer(name, def);
    if (isText(server)) {
      log(`${file} の「${name}」は渡さない: ${server}`);
      return [];
    }
    const dropped = Object.keys(def as object).filter((k) => !["type", "command", "args", "env"].includes(k));
    if (dropped.length) log(`${file} の「${name}」の ${dropped.join("・")} は渡せないので外した`);
    return [server];
  });
}
