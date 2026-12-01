// hisho init が実行体（今は Claude Code）に対してする設定（メモリの置き場所）。init.ts は実行体を直接読まず、組み立てる側（boot）のここを通す
import { claudeDir } from "../adapters/claude-code/claude-home.ts";
import { setupMemory } from "../adapters/claude-code/memory.ts";

export const setupRuntimeMemory = (ws: string, env: Record<string, string | undefined> = process.env): string[] => setupMemory(ws, claudeDir(env));
