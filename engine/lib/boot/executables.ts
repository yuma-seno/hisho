// 使える実行体（Claude Code・Antigravity・Codex）の有無を 1 か所で判定する。PATH の stat と、Windows の shim を読むだけ（spawn しない）。
// 判定は各実行体の find（claude-path.ts・agy-path.ts・codex-path.ts）をそのまま使う：見つからないときの文も、driver が会話を止めるときと同じ文になる。
// id は runtime の名前（agent.md の runtime: と同じ）。起動のたび・毎分の見回りに呼んでよい（hisho status・init の聞き取り・秘書への状況渡しが使う）
// 置き場所が boot なのは、層の決まり（engine/test/boot.test.ts）で実行体の adapters を読めるのが boot だけだから（core・app は読めない）。
// app（秘書へ渡す道具）から使うときは、ほかの口と同じく組み立て（boot）から渡す
import { findAgy } from "../adapters/antigravity/agy-path.ts";
import { findClaude } from "../adapters/claude-code/claude-path.ts";
import { findCodex } from "../adapters/codex/codex-path.ts";

// 秘書の実行体の既定（app/paths.ts の DEFAULT_RUNTIME と同じ値）。paths.ts は HISHO_WORKSPACE が決まっていないと読めないので、
// init が通る boot 側ではここに書く（boot の中ではここが 1 か所の写し。init の層・runtime-setup もここを見る）
export const DEFAULT_RUNTIME = "claude-code";

export type ExecutableId = "claude-code" | "antigravity" | "codex";
// 使える（path は起こすもの）か、見つからない（message は driver と同じ文）か
export type Executable =
  | { id: ExecutableId; label: string; ok: true; path: string }
  | { id: ExecutableId; label: string; ok: false; message: string };

// 表示名（hisho status の行と、秘書に渡す文で使う）。コマンド名を添えた長い形。
// 画面に出す短い表示名は、実行体（driver）が label として名乗る（こちらは boot の文だけで、web は読めない。二重に見えるが読み手が違う）
const LABEL: Record<ExecutableId, string> = { "claude-code": "Claude Code（claude）", antigravity: "Antigravity CLI（agy）", codex: "Codex CLI（codex）" };

const found = (id: ExecutableId, path: string): Executable => ({ id, label: LABEL[id], ok: true, path });
const missing = (id: ExecutableId, message: string): Executable => ({ id, label: LABEL[id], ok: false, message });

// 3 つの実行体を、秘書の既定（claude-code）から順に判定する。env・platform は試験のために渡せる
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

// 使える実行体が 1 つも無いときは、現行どおり [異常] を 1 行足す
export function executableLines(list: Executable[]): string[] {
  const lines = list.map((e) => (e.ok ? `使える：${e.label} ${e.path}` : `見つからない：${e.label} ${e.message}`));
  if (!list.some((e) => e.ok)) lines.push("[異常] 使える実行体が 1 つも見つからない（Claude Code・Antigravity・Codex のどれも入っていない。会話が動かないので、どれかを入れて hisho restart）");
  return lines;
}

// 秘書・エージェントが使う実行体（runtime: を書いていないものは既定の claude-code）。同じ名前は 1 つにまとめる
export function runtimesInUse(agents: { runtime?: string }[]): string[] {
  return [...new Set(agents.map((a) => a.runtime ?? DEFAULT_RUNTIME))];
}

// claude-code を使うエージェントがいるか（CLAUDE.md の入口の確かめのように、claude-code にだけ意味があるものに使う）
export const usesClaude = (agents: { runtime?: string }[]) => runtimesInUse(agents).includes(DEFAULT_RUNTIME);

// claude-code を使う筋があるか（claude が無いときの [異常] を上げてよいか）。ほかに使える実行体があれば、claude が無くても会話は動くので上げない。
// claude-code を使うエージェント（runtime を書いていないものを含む）がいれば、そのエージェントの話として上げる
export function claudeNeeded(agents: { runtime?: string }[], list: Executable[]): boolean {
  if (!list.some((e) => e.id !== "claude-code" && e.ok)) return true; // claude-code 以外が 1 つも使えないなら、claude が唯一の望み
  return usesClaude(agents);
}
