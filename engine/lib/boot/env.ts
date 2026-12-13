// 実行体ごとに、親から引き継いだ環境変数を外す規則を集めて、サーバー（hisho）を起こす側（service.ts）に渡す。
// 実行体の登録（wire.ts）は画面・会話を読み込むので、起こすだけの側は読まない。そのため規則の一覧はここに置く（実行体を足すときは、ここにも足す）
import { claudeEnvRule } from "../adapters/claude-code/env.ts";
import { cleanEnvBy, type EnvRule } from "../core/env.ts";
import type { ExecutableId } from "./executables.ts";

// 実行体ごとの規則。親の変数を外す必要があるのは今のところ claude-code だけ（codex・antigravity は、親の変数をそのまま子に渡す）
export const RUNTIME_ENV_RULES: Record<ExecutableId, EnvRule[]> = {
  "claude-code": [claudeEnvRule],
  antigravity: [],
  codex: [],
};

// サーバーは 1 つのプロセスからどの実行体の会話も起こすので、子に渡る環境変数は実行体によらず同じ。外すのは全実行体の規則の和
const ALL_RULES = Object.values(RUNTIME_ENV_RULES).flat();

export const cleanEnv = (src: Record<string, string | undefined> = process.env) => cleanEnvBy(src, ALL_RULES);
