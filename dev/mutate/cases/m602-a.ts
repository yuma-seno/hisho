// m602 A（Claude Code の exe を抱えない）の変異試験。findClaude を常に通る・無いとき／古いときの知らせ・見つからないあいだ配達を持つ・Claude Code の本体の包みを入れない（入れ役の bun install の --omit=optional）、を壊すと試験が落ちるか
//   bun dev/mutate/mutate.ts dev/mutate/cases/m602-a.ts
import { join, resolve } from "node:path";

const D = "engine/lib/adapters/claude-code/driver.ts";
const S = "engine/lib/adapters/claude-code/startup-check.ts";
const Y = "engine/lib/core/delivery.ts";
const SS = "engine/lib/app/session.ts";
const SU = "install/setup.ts";
const m = (file: string, label: string, from: string | string[], to: string | string[]) => ({ file, label, from, to });
const T = (w: string, f: string) => ({ name: f, cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, `test/${f}`] });

export default {
  src: resolve(import.meta.dir, "../../.."),
  copy: ["engine", "install", "base", "package.json", "bunfig.toml", "bun.lock"],
  tests: (w: string) => [T(w, "claude-startup.test.ts"), T(w, "delivery.test.ts"), T(w, "delivery-settle.test.ts"), T(w, "session.test.ts"), T(w, "wiring.test.ts"), T(w, "setup.test.ts")],
  killMs: 60000,
  mutations: [
    m(D, "driver：HISHO_CLAUDE があるときだけ findClaude を通る（同梱の exe に落ちる）", "const find = deps.find ?? (() => findClaude());", "const find = deps.find ?? (() => (process.env.HISHO_CLAUDE ? findClaude() : ({ ok: false, message: \"\" } as ClaudeResult)));"),
    m(D, "driver：見つけた claude を SDK に渡さない", "...(cl.ok ? { pathToClaudeCodeExecutable", "...(false ? { pathToClaudeCodeExecutable"),
    m(D, "driver：node で動かす claude のとき executable を渡さない", "...(cl.launch.node ? { executable: cl.launch.node } : {})", ""),
    m(D, "driver：見つからなくても preflight が止めない", "return !cl.ok ? { ok: false, message: cl.message } : { ok: true };", "return { ok: true };"),
    m(S, "版：古い判定を逆にする（新しいほうを古いとする）", "if (a[i] !== b[i]) return a[i] < b[i];", "if (a[i] !== b[i]) return a[i] > b[i];"),
    m(S, "版：同じ版を古いとする", "  return false;\n};", "  return true;\n};"),
    m(S, "版：古くても知らせない", "if (!isOlder(got, want)) return null;", "return null;"),
    m(S, "版：SDK の版が分からなくても claude を動かす", "if (!want) return null;", ""),
    m(S, "見つからないとき：[異常] を上げない", "o.alerts.raise(CLAUDE_MISSING,", "((..._a: unknown[]) => false)(CLAUDE_MISSING,"),
    m(S, "claude 不在の文に、失う件数を添えない", "const heldNote = (n: number) => (n > 0 ?", "const heldNote = (n: number) => (false ?"),
    m(S, "見つかっても [異常] を下げない", "o.alerts.resolve(CLAUDE_MISSING,", "((..._a: unknown[]) => false)(CLAUDE_MISSING,"),
    m(S, "見つかっても、持っていた配達を起こさない", "  o.reopen();\n}", "}"),
    m(S, "見つからなくても、配達を起こす（見つかるまで待たない）", "    return;\n  }\n  o.alerts.resolve", "    o.reopen();\n    return;\n  }\n  o.alerts.resolve"),
    m(S, "起動のとき：見つからなくても・要らなくても版の確かめを続ける", "  if (!cl.ok || (o.need && !o.need.needed())) return Promise.resolve();", "  if (false) return Promise.resolve();"),
    m(S, "版の確かめが投げると起動が止まる（捕まえない）", '    .catch((e) => o.log(`claude の版を確かめられなかった: ${e instanceof Error ? e.message : String(e)}`));', ""),
    m(S, "runVersion：node のとき cli.js を渡さない（引数の並びが違う）", "l.node ? [l.node, [l.path, \"--version\"]]", "l.node ? [l.node, [\"--version\", l.path]]"),
    m(Y, "配達：実行体の準備ができないとき、持たずに捨てる（giveUp に戻す）", '    if (!pre.ok) {\n      this.phase = "closed";', '    if (!pre.ok) {\n      this.phase = "closed";\n      this.giveUp(pre.message);\n      return;'),
    m(Y, "配達：理由が変わらなくても、届くたびに err を出す", "if (this.blocked !== pre.message) {", "if (true) {"),
    m(Y, "配達：準備ができても、持っている理由を外さない", '    this.blocked = "";\n    const r = this.rec;', "    const r = this.rec;"),
    m(SU, "入れ役：bun install に --omit=optional を付けない（Claude Code 本体の包みが入る）", '"--frozen-lockfile", "--omit=optional", "--ignore-scripts"', '"--frozen-lockfile", "--ignore-scripts"'),
    m(SS, "reopenBlocked：持っていても起こさない", "    if (s.waiting.length) s.open();", "    if (false) s.open();"),
    m(SS, "reopenBlocked：持っているものが無いとき、理由の控えを外さない", "    else s.blocked = \"\";", ""),
  ],
};
