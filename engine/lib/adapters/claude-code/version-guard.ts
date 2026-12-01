// hisho の版のフォルダ（<hisho の家>/versions・<hisho の家>/current）への書き込みを、会話の中から止める（SDK の PreToolUse フック）。
// 版のフォルダは更新のたびに上書きされるので、そこを直しても消える。直すなら、ワークスペースの書き足しのファイルへ。
// - 判定（versionFolderVerdict）は純粋：道具の名前・入力・cwd・hisho の家だけで決める。フックは、それを SDK の形に包むだけ
// - 止められるのは Write・Edit・MultiEdit・NotebookEdit だけ。Bash（sed -i・リダイレクトなど）は、コマンド文字列の解釈になり抜けが出るので、ここでは見ない
import type { HookCallback, HookCallbackMatcher, HookEvent } from "@anthropic-ai/claude-agent-sdk";
import { realpathSync } from "node:fs";
import { basename, dirname, join, resolve, sep } from "node:path";

export const GUARDED_TOOLS = ["Write", "Edit", "MultiEdit", "NotebookEdit"];
const PATH_KEYS = ["file_path", "notebook_path"];
export const VERSION_DENY_REASON =
  "ここは hisho の版のフォルダで、更新のたびに上書きされます。直すなら、ワークスペースの書き足しのファイル（`secretary/agent.md`・`CLAUDE.md`・別名のスキル）へ書いてください。";

export type Verdict = { deny: false } | { deny: true; reason: string };

// 存在する一番近い親で realpath（ジャンクション・シンボリックリンクの先を見る）をとり、残りをつなぐ。まだ無いファイルへの書き込みも、リンク先で判定できる
// UNC（\\server\share\…）は呼ばない：届かない相手だと realpathSync.native がイベントループごと止まる
function realish(p: string): string {
  if (isUnc(p)) return p;
  const tail: string[] = [];
  let cur = p;
  for (;;) {
    try {
      return join(realpathSync.native(cur), ...tail.reverse());
    } catch {
      const up = dirname(cur);
      if (up === cur) return p; // 根まで存在しない
      tail.push(cur.slice(up.length).replace(/^[\\/]+/, ""));
      cur = up;
    }
  }
}

// 比べるための形：Windows は大文字小文字を区別しない（スラッシュの向きは resolve が \ にそろえる）
const keyOf = (p: string, platform: string) => (platform === "win32" || platform === "darwin" ? p.toLowerCase() : p);
// \\?\C:\…・\\.\C:\… → C:\…、\\?\UNC\server\share → \\server\share
const stripExtPrefix = (p: string) => p.replace(/^\\\\[?.]\\UNC\\/i, "\\\\").replace(/^\\\\[?.]\\(?=[A-Za-z]:)/, "");
const isUnc = (p: string) => /^[\\/]{2}/.test(p);
// UNC の経路は実の場所をたどれない（realpath を呼ばない）ので、経路の中に <家の名前>\versions・<家の名前>\current（そのものも）があれば断る
function uncHitsHome(target: string, home: string): boolean {
  const name = basename(resolve(home)).toLowerCase();
  const segs = target.toLowerCase().split(/[\\/]+/);
  return segs.some((x, i) => x === name && (segs[i + 1] === "versions" || segs[i + 1] === "current"));
}
const under = (target: string, root: string) => target === root || target.startsWith(root + sep);

// 断る対象か。home は hisho の家（LaunchSpec.hishoHome。app/session.ts が appHome("hisho") で渡す）。cwd は相対パスを解く基準（会話の cwd）
export function versionFolderVerdict(tool: string, input: unknown, cwd: string, home: string, platform: string = process.platform): Verdict {
  if (!GUARDED_TOOLS.includes(tool)) return { deny: false };
  if (!input || typeof input !== "object") return { deny: false };
  const roots = ["versions", "current"].map((d) => resolve(home, d));
  const rootKeys = roots.flatMap((r) => [r, realish(r)]).map((r) => keyOf(r, platform));
  for (const k of PATH_KEYS) {
    const v = (input as Record<string, unknown>)[k];
    if (typeof v !== "string" || !v) continue;
    const abs = resolve(cwd, platform === "win32" ? stripExtPrefix(v) : v); // 相対は cwd から。.. も正規化
    const rawTargets = [abs, realish(abs)];
    const targets = rawTargets.map((t) => keyOf(t, platform));
    if (targets.some((t) => rootKeys.some((r) => under(t, r)))) return { deny: true, reason: VERSION_DENY_REASON };
    if (platform === "win32" && rawTargets.some((t) => isUnc(t) && uncHitsHome(t, home))) return { deny: true, reason: VERSION_DENY_REASON };
  }
  return { deny: false };
}

// SDK の PreToolUse フック（HookCallbackMatcher）。cwd は、フックの入力にあればそれ（Claude Code が今いる所）、なければ会話の cwd
export function versionGuardMatcher(cwd: string, home: string): HookCallbackMatcher {
  const hook: HookCallback = async (input) => {
    if (input.hook_event_name !== "PreToolUse") return { continue: true };
    const v = versionFolderVerdict(input.tool_name, input.tool_input, input.cwd || cwd, home);
    if (!v.deny) return { continue: true };
    return { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: v.reason } };
  };
  return { matcher: GUARDED_TOOLS.join("|"), hooks: [hook] };
}

// 既にあるフックに、PreToolUse の見張りを足す（ほかのフックは消さない。同じ種類は並べる）
export function withVersionGuard(existing: Partial<Record<HookEvent, HookCallbackMatcher[]>> | undefined, cwd: string, home: string) {
  return { ...existing, PreToolUse: [...(existing?.PreToolUse ?? []), versionGuardMatcher(cwd, home)] };
}
