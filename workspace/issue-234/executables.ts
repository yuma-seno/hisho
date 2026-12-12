// TEMPORARY (see /tmp/atomaton-workspace): lives on atomaton/issue-234, materialised to compile/test this run's change.
import { findAgy } from "../adapters/antigravity/agy-path.ts";
import { findClaude } from "../adapters/claude-code/claude-path.ts";
import { findCodex } from "../adapters/codex/codex-path.ts";

export type ExecutableId = "claude-code" | "antigravity" | "codex";
export type Executable = { id: ExecutableId; label: string; ok: true; path: string } | { id: ExecutableId; label: string; ok: false; message: string };

const LABEL: Record<ExecutableId, string> = { "claude-code": "Claude Code（claude）", antigravity: "Antigravity CLI（agy）", codex: "Codex CLI（codex）" };
const found = (id: ExecutableId, path: string): Executable => ({ id, label: LABEL[id], ok: true, path });
const missing = (id: ExecutableId, message: string): Executable => ({ id, label: LABEL[id], ok: false, message });

export function findExecutables(env: Record<string, string | undefined> = process.env, platform: string = process.platform): Executable[] {
  const claude = findClaude(env, platform);
  const agy = findAgy(env, platform);
  const codex = findCodex(env, platform);
  return [
    claude.ok ? found("claude-code", claude.launch.path) : missing("claude-code", claude.message),
    agy.ok ? found("antigravity", agy.path) : missing("antigravity", agy.message),
    codex.ok ? found("codex", codex.launch.path) : missing("codex", codex.message),
  ];
}

export function executableLines(list: Executable[]): string[] {
  const lines = list.map((e) => (e.ok ? `使える：${e.label} ${e.path}` : `見つからない：${e.label} ${e.message}`));
  if (!list.some((e) => e.ok)) lines.push("[異常] 使える実行体が 1 つも見つからない（Claude Code・Antigravity・Codex のどれも入っていない。会話が動かないので、どれかを入れて hisho restart）");
  return lines;
}
