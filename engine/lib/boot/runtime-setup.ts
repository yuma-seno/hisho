// hisho init が、選んだ実行体（秘書の runtime:）に対してする設定（メモリの置き場所）。init.ts は実行体を直接読まず、組み立てる側（boot）のここを通す
// メモリの置き場所を実行体に教える口があるのは、今のところ claude-code だけ（.claude/settings.local.json の autoMemoryDirectory）。
// codex・antigravity にはその口が無い（driver の attachMemory が空なのと同じ）ので、何もしない
import { claudeDir } from "../adapters/claude-code/claude-home.ts";
import { setupMemory } from "../adapters/claude-code/memory.ts";

export const setupRuntimeMemory = (ws: string, runtime: string, env: Record<string, string | undefined> = process.env): string[] =>
  runtime === "claude-code" ? setupMemory(ws, claudeDir(env)) : [];
