// 使う実行体（今は Claude Code）が親から引き継ぐ環境変数を外す規則を集めて、サーバー（hisho）を起こす側（service.ts）に渡す。
// 実行体の登録（wire.ts）は画面・会話を読み込むので、起こすだけの側は読まない。そのため規則の一覧はここに置く（実行体を足すときは、ここにも足す）
import { claudeEnvRule } from "../adapters/claude-code/env.ts";
import { cleanEnvBy, type EnvRule } from "../core/env.ts";

export const RUNTIME_ENV_RULES: EnvRule[] = [claudeEnvRule];
export const cleanEnv = (src: Record<string, string | undefined> = process.env) => cleanEnvBy(src, RUNTIME_ENV_RULES);
