// hisho の版のフォルダ（<hisho の家>/versions・<hisho の家>/current）への書き込みを、会話の中から止める。
// 版のフォルダは更新のたびに上書きされるので、そこを直しても消える。直すなら、ワークスペースの書き足しのファイルへ。
import { realpathSync } from "node:fs";
import { basename, dirname, join, resolve, sep } from "node:path";

export const GUARDED_TOOLS = ["Write", "Edit", "MultiEdit", "NotebookEdit"];
const PATH_KEYS = ["file_path", "notebook_path"];
export const VERSION_DENY_REASON =
  "ここは hisho の版のフォルダで、更新のたびに上書きされます。直すなら、ワークスペースの書き足しのファイル（`agents/secretary/agent.md`・`CLAUDE.md`・別名のスキル）へ書いてください。";

export type Verdict = { deny: false } | { deny: true; reason: string };
export type HookEvent = string;
export type HookCallback = (input: any) => Promise<any>;
export type HookCallbackMatcher = { matcher: string; hooks: HookCallback[] };

function realish(p: string): string {
  if (isUnc(p)) return p;
  const tail: string[] = [];
  let cur = p;
  for (;;) {
    try {
      return join(realpathSync.native(cur), ...tail.reverse());
    } catch {
      const up = dirname(cur);
      if (up === cur) return p;
      tail.push(cur.slice(up.length).replace(/^[\\/]+/, ""));
      cur = up;
    }
  }
}

const keyOf = (p: string, platform: string) => (platform === "win32" || platform === "darwin" ? p.toLowerCase() : p);
const stripExtPrefix = (p: string) => p.replace(/^\\\\[?.]\\UNC\\/i, "\\\\").replace(/^\\\\[?.]\\(?=[A-Za-z]:)/, "");
const isUnc = (p: string) => /^[\\/]{2}/.test(p);
function uncHitsHome(target: string, home: string): boolean {
  const name = basename(resolve(home)).toLowerCase();
  const segs = target.toLowerCase().split(/[\\/]+/);
  return segs.some((x, i) => x === name && (segs[i + 1] === "versions" || segs[i + 1] === "current"));
}
const under = (target: string, root: string) => target === root || target.startsWith(root + sep);

export function versionFolderVerdict(tool: string, input: unknown, cwd: string, home: string, platform: string = process.platform): Verdict {
  if (!GUARDED_TOOLS.includes(tool)) return { deny: false };
  if (!input || typeof input !== "object") return { deny: false };
  const roots = ["versions", "current"].map((d) => resolve(home, d));
  const rootKeys = roots.flatMap((r) => [r, realish(r)]).map((r) => keyOf(r, platform));
  for (const k of PATH_KEYS) {
    const v = (input as Record<string, unknown>)[k];
    if (typeof v !== "string" || !v) continue;
    const abs = resolve(cwd, platform === "win32" ? stripExtPrefix(v) : v);
    const rawTargets = [abs, realish(abs)];
    const targets = rawTargets.map((t) => keyOf(t, platform));
    if (targets.some((t) => rootKeys.some((r) => under(t, r)))) return { deny: true, reason: VERSION_DENY_REASON };
    if (platform === "win32" && rawTargets.some((t) => isUnc(t) && uncHitsHome(t, home))) return { deny: true, reason: VERSION_DENY_REASON };
  }
  return { deny: false };
}

export function versionGuardMatcher(cwd: string, home: string): HookCallbackMatcher {
  const hook: HookCallback = async (input) => {
    if (input.hook_event_name !== "PreToolUse") return { continue: true };
    const v = versionFolderVerdict(input.tool_name, input.tool_input, input.cwd || cwd, home);
    if (!v.deny) return { continue: true };
    return { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: v.reason } };
  };
  return { matcher: GUARDED_TOOLS.join("|"), hooks: [hook] };
}

export function withVersionGuard(existing: Partial<Record<HookEvent, HookCallbackMatcher[]>> | undefined, cwd: string, home: string) {
  return { ...existing, PreToolUse: [...(existing?.PreToolUse ?? []), versionGuardMatcher(cwd, home)] };
}
