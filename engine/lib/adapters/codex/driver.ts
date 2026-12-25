// Codex CLI（@agentclientprotocol/codex-acp）の ACP ドライバー定義。
// 共通の ACP クライアント（lib/acp/client.ts）上で動き、codex app-server 経由で対話許可カード・利用枠（quota/status）・
// サブエージェント（subagent_update）・スキルディレクトリをそのまま使う。
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { acpDriver, type AcpDriverDeps, type AcpProfile } from "../../acp/client.ts";
import { onPath } from "../../core/find-binary.ts";
import type { ProcessHost, RuntimeDriver } from "../../core/ports.ts";
import { findCodex, type CodexResult } from "./codex-path.ts";
import { EFFORTS, MODEL_RE, type CodexConfig } from "./definition.ts";

const req = createRequire(import.meta.url);
// codex-acp は _meta.mcpStartupAwaitTimeoutMs が無いと起動を待たずに返り、Codex が 1 秒で遅い MCP サーバーを外す。
// 既定の起動上限 30 秒（DEFAULT_STARTUP_TIMEOUT）より少し長く待ち、起動完了か失敗の通知まで待つ。
const MCP_STARTUP_AWAIT_TIMEOUT_MS = 35_000;

export function codexAcpEntry(): string {
  return join(dirname(req.resolve("@agentclientprotocol/codex-acp/package.json")), "dist", "index.js");
}

function codexEnvPath(found: CodexResult): string | undefined {
  if (!found.ok) return undefined;
  if (!found.launch.node) return found.launch.path;
  // Windows の npm shim (.cmd) 経由は cross-spawn がそのまま動かせるので .cmd を渡す
  const exts = process.platform === "win32" ? [".exe", ".cmd", ".bat", ""] : [""];
  return onPath("codex", exts, process.env, process.platform) ?? undefined;
}

function resolveMode(cfg: CodexConfig, autoApprove: boolean): string {
  if (cfg.sandbox === "read-only") return "read-only";
  if (autoApprove || cfg.yolo === true || cfg.sandbox === "danger-full-access") return "agent-full-access";
  // `agent` は使わない。聞くかどうかを Codex の自動の審査が決めるため、確認カードが出ないまま実行される
  return "workspace-write";
}

export type CodexDeps = AcpDriverDeps & {
  find?: () => CodexResult;
};

export function codexProfile(deps: Pick<CodexDeps, "find"> & { os: ProcessHost }): AcpProfile {
  const find = deps.find ?? (() => findCodex());
  return {
    id: "codex",
    label: "Codex",
    agentMcp: true,
    capabilities: {
      model: "actual",
      subagents: "separated",
      permission: "interactive",
      usage: { tokens: true, cost: false },
      gaps: {
        usage: { by: "cli", text: "Codex CLI が金額の見積もりを返さない（トークン数・利用枠は取れる）" },
      },
    },
    preflight() {
      const r = find();
      return r.ok ? { ok: true } : { ok: false, message: r.message };
    },
    modelLabel: (m) => m,
    effortLabel: (e) => e,
    effortConfigId: "reasoning_effort",
    checkDef({ model, effort }) {
      if (model && !MODEL_RE.test(model)) return `Codex の model の形が合っていない: ${model}`;
      if (effort && !EFFORTS.includes(effort)) return `Codex の effort が合っていない: ${effort}（使える値: ${EFFORTS.join("・")}）`;
      return null;
    },
    launch(spec, mcpServers) {
      const cfg = (spec.driverConfig ?? {}) as CodexConfig;
      const found = find();
      const autoApprove = spec.autoApprove !== false;
      const codexPath = codexEnvPath(found);
      const env: NodeJS.ProcessEnv = {
        ...process.env,
        ...deps.os.tagEnv(spec.agent),
        ...(codexPath ? { CODEX_PATH: codexPath } : {}),
      };
      const mode = resolveMode(cfg, autoApprove);
      const additionalDirectories = spec.agentSkills ? [spec.agentSkills] : [];
      const common = {
        cwd: spec.cwd,
        mcpServers,
        ...(additionalDirectories.length ? { additionalDirectories } : {}),
        ...(mcpServers.length ? { _meta: { mcpStartupAwaitTimeoutMs: MCP_STARTUP_AWAIT_TIMEOUT_MS } } : {}),
        systemPrompt: { mode: "append", content: [{ type: "text", text: spec.instructions }] },
      };
      const initialConfigOptions: { configId: string; value: string }[] = [{ configId: "mode", value: mode }];
      if (spec.model) initialConfigOptions.push({ configId: "model", value: spec.model });
      // model の後に置く：選べる effort は model ごとに違い、Codex はその時点の model で確かめる
      if (spec.effort) initialConfigOptions.push({ configId: "reasoning_effort", value: spec.effort });
      return {
        command: process.execPath,
        args: [codexAcpEntry()],
        env,
        newSessionParams: common,
        ...(spec.sessionId ? { resumeSessionParams: { ...common, sessionId: spec.sessionId } } : {}),
        initialMode: mode,
        initialConfigOptions,
      };
    },
    modeFor: (spec, autoApprove) => ({
      configId: "mode",
      value: resolveMode((spec.driverConfig ?? {}) as CodexConfig, autoApprove),
    }),
    reap(saved, os) {
      if (saved.pid && os.cmdlineOf(saved.pid).includes("codex")) os.killTree(saved.pid);
    },
  };
}

export function codexDriver(deps: CodexDeps): RuntimeDriver {
  return acpDriver(codexProfile(deps), deps);
}
