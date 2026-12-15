// Claude Code の確かめ。exe は Claude Code を抱えない（利用者の claude を使う）ので、無いときは [異常]（alerts）、古いときは秘書とログに知らせる。
// 無いときは会話が動かない（配達の前の確かめ preflight が止める）が、届いたものは捨てずに持ち、見つかったら届ける。古いだけなら止めない（知らせるだけ）。
import { execFile } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { findClaude, type ClaudeLaunch, type ClaudeResult } from "./claude-path.ts";

// [異常] の口（app/alerts.ts の raise・resolve）。上げたままの key をもう一度上げても、下がっている key を下げても、何も起きない
export type Alerts = { raise(key: string, msg: string): boolean; resolve(key: string, msg?: string): boolean };
export const CLAUDE_MISSING = "claude:missing";

// "2.1.319 (Claude Code)" のような出力から [2, 1, 319] を取る。読めなければ null
export function parseVersion(s: string): [number, number, number] | null {
  const m = /(\d+)\.(\d+)\.(\d+)/.exec(s);
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}
export const isOlder = (a: number[], b: number[]) => {
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] < b[i];
  return false;
};

// 依存の ACP アダプタ（@agentclientprotocol/claude-agent-acp）が組にしている Claude Code の版（@anthropic-ai/claude-agent-sdk の package.json の claudeCodeVersion）。読めなければ null（確かめない）
export function sdkClaudeVersion(): string | null {
  try {
    const acpPkg = createRequire(import.meta.url).resolve("@agentclientprotocol/claude-agent-acp/package.json");
    const acpReq = createRequire(acpPkg);
    let dir = dirname(acpReq.resolve("@anthropic-ai/claude-agent-sdk"));
    for (let i = 0; i < 4; i++, dir = dirname(dir)) {
      const f = join(dir, "package.json");
      if (!existsSync(f)) continue;
      const j = JSON.parse(readFileSync(f, "utf8"));
      if (j.name === "@anthropic-ai/claude-agent-sdk") return typeof j.claudeCodeVersion === "string" ? j.claudeCodeVersion : null;
    }
  } catch {}
  return null;
}

// claude --version を 1 回動かして、出力の文字を返す（動かせなければ null）。上限 15 秒
export const runVersion = (l: ClaudeLaunch) =>
  new Promise<string | null>((resolve) => {
    const [cmd, args] = l.node ? [l.node, [l.path, "--version"]] : [l.path, ["--version"]];
    execFile(cmd, args, { timeout: 15000, windowsHide: true, encoding: "utf8" }, (err, stdout) => resolve(err ? null : String(stdout)));
  });

// SDK の組より古ければ知らせの文を返す。同じか新しい・読めないときは null（読めなかった理由は log へ）
export async function versionProblem(launch: ClaudeLaunch, sdk: string | null, run: (l: ClaudeLaunch) => Promise<string | null> = runVersion, log: (m: string) => void = () => {}): Promise<string | null> {
  const want = sdk ? parseVersion(sdk) : null;
  if (!want) return null;
  const out = await run(launch);
  const got = out ? parseVersion(out) : null;
  if (!got) {
    log(`claude --version の出力を読めなかった（Claude Code の版は確かめていない）`);
    return null;
  }
  if (!isOlder(got, want)) return null;
  return `Claude Code の版が古い（${got.join(".")}。このエンジンの Agent SDK は ${want.join(".")} の組）。会話は止めないが、動きが合わないことがある。claude update か npm i -g @anthropic-ai/claude-code で上げる`;
}

const heldNote = (n: number) => (n > 0 ? `。新しい版の控えの会話 ${n} 件は、起動し直すと持っている届け物を失う` : "");
// claude が無いときに [異常] を上げてよいか。need は boot/executables.ts の claudeNeeded が、使える実行体の一覧と claude-code を使うエージェントの有無から決める
export type ClaudeNeed = { needed(): boolean };
// Claude Code（claude）が無いあいだ [異常] を上げ、見つかったら下げて、持っていた配達を起こす（reopen）。毎分呼んでよい（find は stat だけ。raise・resolve は同じ状態では何も出さない）。
// held：新しい版の控えの会話で、届け物を持っている数（起動し直すと失う。文に添える）。
// need を渡すと、claude-code を使う筋が無い（ほかの実行体で間に合う）ときは [異常] を上げず、上げていれば下げる。必要かどうかにかかわらず、見つかったときの起こし（reopen）は同じ道で行う
export function watchClaude(o: { find?: () => ClaudeResult; alerts: Alerts; reopen: () => void; held?: () => number; need?: ClaudeNeed }): void {
  const cl = (o.find ?? findClaude)();
  if (!cl.ok) {
    if (o.need && !o.need.needed()) {
      o.alerts.resolve(CLAUDE_MISSING); // いまは必要でない。上げていたときだけ下がる
      return;
    }
    o.alerts.raise(CLAUDE_MISSING, `${cl.message}。見つかるまでこの実行体（claude-code）を使う会話は動かない（届いたものは持っていて、見つかったら届ける）。PATH を足したときは hisho restart${heldNote(o.held?.() ?? 0)}`);
    return;
  }
  o.alerts.resolve(CLAUDE_MISSING, "Claude Code（claude）が見つかった。持っていたものを届ける");
  o.reopen();
}

// 起動のとき：Claude Code が無ければ [異常] に出す（watchClaude。必要でなければ上げない）。必要で（claude-code を使う筋があり）あれば版を 1 回確かめ、古ければ log と tell（秘書への知らせ）に出す（待たない。失敗しても起動は続く）
// 版の監視を持つのは claude-code だけ。ほかの実行体は、起動のたびのバイナリの有無（boot/executables.ts の findExecutables）だけでよい
export function reportClaude(o: { log: (m: string) => void; tell: (m: string) => unknown; alerts: Alerts; reopen: () => void; find?: () => ClaudeResult; run?: (l: ClaudeLaunch) => Promise<string | null>; sdkVersion?: string | null; held?: () => number; need?: ClaudeNeed }): Promise<void> {
  const cl = (o.find ?? findClaude)();
  watchClaude({ find: () => cl, alerts: o.alerts, reopen: o.reopen, held: o.held, need: o.need });
  if (!cl.ok || (o.need && !o.need.needed())) return Promise.resolve();
  return versionProblem(cl.launch, o.sdkVersion === undefined ? sdkClaudeVersion() : o.sdkVersion, o.run, o.log)
    .then((p) => {
      if (!p) return;
      o.log(`[警告] ${p}`);
      o.tell(p);
    })
    .catch((e) => o.log(`claude の版を確かめられなかった: ${e instanceof Error ? e.message : String(e)}`));
}
