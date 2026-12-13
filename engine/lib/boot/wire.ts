// つなぎ合わせ（boot）：使う実行体（Claude Code・Antigravity・Codex）のドライバーと定義の読み方を登録し、核の出来事を画面（WebSocket）につなぐ。
// 置き場所（ROOT・Claude Code の置き場所）を知るのは boot だけなので、ここで決めて渡す。サーバーの入口（server.ts）が最初に読み込む
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { antigravityDefReader } from "../adapters/antigravity/definition.ts";
import { antigravityDriver } from "../adapters/antigravity/driver.ts";
import { antigravityBridge } from "../adapters/antigravity/mcp-endpoint.ts";
import { claudeDefReader } from "../adapters/claude-code/definition.ts";
import { claudeDriver } from "../adapters/claude-code/driver.ts";
import { claudeDir, transcriptPathOf } from "../adapters/claude-code/claude-home.ts";
import { codexDefReader } from "../adapters/codex/definition.ts";
import { codexDriver } from "../adapters/codex/driver.ts";
import { broadcast, changed } from "../web/hub.ts";
import { setSecretaryBase } from "../app/agents.ts";
import { setExecutableFinder } from "../app/runtime-status.ts";
import { AGENTS_DIR, ROOT, SECRETARY } from "../app/paths.ts";
import { coreEvents, registerDriver } from "../app/session.ts";
import { appHome } from "../os/app-home.ts";
import { log, sha } from "../core/util.ts";
import { bridge } from "../web/bridge.ts";
import { findExecutables } from "./executables.ts";
import { processHost } from "./os-host.ts";
import { currentCommand } from "./self-cmd.ts";
import { baseOpenPath, baseText } from "./assets.ts";

const claude = claudeDir();
registerDriver(claudeDriver({ transcriptPath: transcriptPathOf(claude, ROOT), claudeDir: claude, os: processHost }), claudeDefReader);

// Antigravity・Codex の会話ファイルはエージェントの家の下（<agentHome>/antigravity|codex/<会話ID>.jsonl）。
// 読み出しは会話 ID しか受け取らないので、家を順に探す
const agentHomes = () => {
  const homes = [join(ROOT, SECRETARY)];
  try {
    for (const d of readdirSync(AGENTS_DIR, { withFileTypes: true })) if (d.isDirectory() && !d.name.startsWith("_")) homes.push(join(AGENTS_DIR, d.name));
  } catch {}
  return homes;
};
// Antigravity の道具は、エンジンの localhost の端点と、agy が起こす橋（main.ts の antigravity-mcp）で渡す。
// 控えは同じ PC の別のワークスペースとぶつからないよう、ワークスペースのパスの要約ごとに置く。
// 登録する起動コマンドは、自動起動と同じく版で変わらない形（版の写しから動いていれば <家>/current）
const antigravity = antigravityBridge({ home: appHome("hisho"), scope: sha(ROOT), workspace: ROOT, command: currentCommand("antigravity-mcp"), log });
registerDriver(antigravityDriver({ homes: agentHomes, os: processHost, bridge: antigravity }), antigravityDefReader);
registerDriver(codexDriver({ homes: agentHomes, os: processHost }), codexDefReader);

bridge(coreEvents, { broadcast, changed });
setSecretaryBase(() => baseText("common/secretary.md"), baseOpenPath("common/secretary.md")); // 秘書の定義の前につなぐ共通の部分（base/）
setExecutableFinder(() => findExecutables()); // 秘書の道具 runtime_status に渡す、使える実行体の判定口（app は boot を読めないので、ここで差し込む）
