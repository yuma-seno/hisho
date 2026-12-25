// つなぎ合わせ（boot）：使う実行体（Claude Code・Antigravity・Codex）の ACP ドライバーと定義の読み方を登録し、
// 核の出来事を画面（WebSocket）につなぐ。道具は Streamable HTTP MCP 端点（lib/mcp/endpoint.ts）で全実行体に配る。
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { antigravityDefReader } from "../adapters/antigravity/definition.ts";
import { antigravityDriver } from "../adapters/antigravity/driver.ts";
import { claudeDefReader } from "../adapters/claude-code/definition.ts";
import { claudeDriver } from "../adapters/claude-code/driver.ts";
import { claudeDir } from "../adapters/claude-code/claude-home.ts";
import { codexDefReader } from "../adapters/codex/definition.ts";
import { codexDriver } from "../adapters/codex/driver.ts";
import { broadcast, changed } from "../web/hub.ts";
import { setSecretaryBase } from "../app/agents.ts";
import { setExecutableFinder } from "../app/runtime-status.ts";
import { AGENTS_DIR } from "../app/paths.ts";
import { coreEvents, registerDriver, setRuntimeRules } from "../app/session.ts";
import { setWatchHost } from "../app/watch.ts";
import { log } from "../core/util.ts";
import { quotaHome } from "../os/app-home.ts";
import { createMcpEndpoint } from "../mcp/endpoint.ts";
import { bridge } from "../web/bridge.ts";
import { findExecutables } from "./executables.ts";
import { processHost } from "./os-host.ts";
import { baseOpenPath, baseText } from "./assets.ts";
import { runtimeRules } from "./base.ts";

const claude = claudeDir();

// 会話ファイルはエージェントの家の下（<agentHome>/transcripts/<会話ID>.jsonl）。
const agentHomes = () => {
  const homes: string[] = [];
  try {
    for (const d of readdirSync(AGENTS_DIR, { withFileTypes: true })) if (d.isDirectory() && !d.name.startsWith("_")) homes.push(join(AGENTS_DIR, d.name));
  } catch {}
  return homes;
};

const quotaDir = quotaHome();
const mcp = createMcpEndpoint(log);
process.on("exit", () => mcp.close());

registerDriver(claudeDriver({ homes: agentHomes, claudeDir: claude, os: processHost, mcp, quotaDir }), claudeDefReader);
registerDriver(antigravityDriver({ homes: agentHomes, os: processHost, mcp, quotaDir }), antigravityDefReader);
registerDriver(codexDriver({ homes: agentHomes, os: processHost, mcp, quotaDir }), codexDefReader);

// 前のサーバーが落ちて残った、利用枠を聞く一時接続のプロセスを止める（印は quota:<実行体>。保存した pid の reap は使わない）
for (const id of ["claude-code", "antigravity", "codex"]) processHost.group(`quota:${id}`).kill();

bridge(coreEvents, { broadcast, changed });
setSecretaryBase(() => baseText("common/secretary.md"), baseOpenPath("common/secretary.md"));
setRuntimeRules(runtimeRules);
setWatchHost(processHost);
setExecutableFinder(() => findExecutables());
