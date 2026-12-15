// Codex CLI（codex）の置き場所（共通の findBinary を使う）。
import { findBinary, type BinaryLaunch, type BinaryResult } from "../../core/find-binary.ts";

export type CodexLaunch = BinaryLaunch;
export type CodexResult = BinaryResult;

const SPEC = {
  bin: "codex",
  overrideEnv: "HISHO_CODEX",
  hint: "Codex CLI（codex）を入れる（npm install -g @openai/codex）か、環境変数 HISHO_CODEX に codex.exe か codex.js の場所を渡す",
  resolveShims: true,
};

export const findCodex = (env: Record<string, string | undefined> = process.env, platform: string = process.platform): CodexResult =>
  findBinary(SPEC, env, platform);
