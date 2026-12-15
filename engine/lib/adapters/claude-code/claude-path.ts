// 使う Claude Code の実行体を決める（共通の findBinary を使う）。
import { findBinary, type BinaryLaunch, type BinaryResult } from "../../core/find-binary.ts";
import { resolveShim } from "../../core/npm-shim.ts";

export type ClaudeLaunch = BinaryLaunch;
export type ClaudeResult = BinaryResult;
export { resolveShim };

const SPEC = {
  bin: "claude",
  missingName: "claude（Claude Code）",
  overrideEnv: "HISHO_CLAUDE",
  hint: "Claude Code（claude）を入れる（npm i -g @anthropic-ai/claude-code）か、環境変数 HISHO_CLAUDE に claude.exe か cli.js の場所を渡す",
  resolveShims: true,
};

export const findClaude = (env: Record<string, string | undefined> = process.env, platform: string = process.platform): ClaudeResult =>
  findBinary(SPEC, env, platform);
