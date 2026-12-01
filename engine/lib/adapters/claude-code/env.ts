// Claude Code を起こすときの環境変数。親（VS Code の Claude Code など）から引き継いだ変数を外す。残すとその親のセッションの一部として扱われる。
// 利用者が自分で決める CLAUDE_CODE_*（Git Bash の場所・Bedrock / Vertex を使うなど）は残す
import { cleanEnvBy, type EnvRule } from "../../core/env.ts";

const USER_SET = /^CLAUDE_CODE_(GIT_BASH_PATH|USE_BEDROCK|USE_VERTEX|USE_FOUNDRY|SKIP_BEDROCK_AUTH|SKIP_VERTEX_AUTH|SKIP_FOUNDRY_AUTH|MAX_OUTPUT_TOKENS)$/;
const INHERITED = /^(CLAUDECODE|CLAUDE_CODE_|CLAUDE_AGENT_|CLAUDE_PID|CLAUDE_EFFORT|VSCODE_)/;

// 外す規則（boot/env.ts が、使う実行体の分を集めて、サーバーを起こす側でも使う）
export const claudeEnvRule: EnvRule = { drop: INHERITED, keep: USER_SET };

export const cleanEnv = (src: Record<string, string | undefined> = process.env) => cleanEnvBy(src, [claudeEnvRule]);
