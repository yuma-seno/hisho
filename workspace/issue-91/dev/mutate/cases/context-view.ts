// 画面の「押すと全文を開く」（transcript.ts の more・fullOf、more.ts、search-hit.ts、view.ts の moreMsg、driver.ts の差分読み）の変異試験。壊すと試験が落ちるか
//   bun dev/mutate/mutate.ts dev/mutate/cases/context-view.ts
import { join, resolve } from "node:path";

const T = "engine/lib/adapters/claude-code/transcript.ts";
const m = (file: string, label: string, from: string | string[], to: string | string[]) => ({ file, label, from, to });

export default {
  src: resolve(import.meta.dir, "../../.."),
  copy: ["engine", "install", "base", "package.json", "bunfig.toml"],
  tests: (w: string) => [
    { name: "transcript-more.test.ts", cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, "test/transcript-more.test.ts"] },
    { name: "session.test.ts", cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, "test/session.test.ts"] },
  ],
  killMs: 60000,
  mutations: [
    m(T, "1 報告：作業中に届いた <agent-message> を知らせにしない", 'if (s.startsWith("<agent-message")) {', "if (false) {"),
    m(T, "1 知らせ：1 行目が長くて切れても全文にしない", "lines[0].length <= 120 ? lines.slice(1)", "true ? lines.slice(1)"),
    m(T, "2 報告：返し以外の isMeta も出す", 'b !== null && b.includes("[Subagent hand-back]")', "b !== null"),
    m(T, "2 報告：isMeta を全部読み飛ばす", "const p = handBack(contentText(c));", "const p = null as Part | null;"),
    m(T, "2 報告：閉じタグを行頭に限らない（後ろの定型文が入る）", String.raw`(?:^<\/agent-message>|`, String.raw`(?:<\/agent-message>|`),
    m(T, "3 結果：tool_use_id を見ずに最初の結果を取る", 'x?.type === "tool_result" && x.tool_use_id === b.id', 'x?.type === "tool_result"'),
    m(T, "4 上限：ちょうどの字数も切る", "if (s.length <= max) return s;", "if (s.length < max) return s;"),
    m(T, "5 uuid：行が項目のものか確かめない", "!sameLine(o, item.id)", "false"),
    m(T, "5 秘密：MultiEdit を断りの対象から外す", '"NotebookEdit", "MultiEdit"]', '"NotebookEdit"]'),
    m(T, "5 秘密：Write を断りの対象から外す", '"Edit", "Write", "NotebookEdit"', '"Edit", "NotebookEdit"'),
    m(T, "5 秘密：Grep の探す場所を見ない", 'if (name === "Grep") return', 'if (false) return'),
    m(T, "6 場所：開始を 1 ずらす", "const at = { start: base + from, len: nl - from };", "const at = { start: base + from + 1, len: nl - from };"),
    m(T, "6 場所：長さを 1 ずらす", "const at = { start: base + from, len: nl - from };", "const at = { start: base + from, len: nl - from + 1 };"),
    m(T, "6 知らせ：開いた本文に 1 行目が残る", "lines.slice(1).join", "lines.slice(0).join"),
    m(T, "6 報告：開いた本文に 1 行目が残る", "lines.slice(at + 1).join", "lines.slice(at).join"),
    m(T, "8 id のない queued：照らし合わせの id が convert と食い違う", "id === queuedId(o) || id.startsWith(`${queuedId(o)}:`)", "id === o.uuid || id.startsWith(`${o.uuid}:`)"),
    m("engine/lib/web/search-hit.ts", "7 検索：空白の畳みを「s」の並びにする", String.raw`/\s+/g`, "/s+/g"),
    m("engine/lib/web/more.ts", "8 秘密：置き場所を断らない", "if (path && isSecretPath(path))", "if (false)"),
    m("engine/lib/web/view.ts", "9 経路：押しても見ている印を進めない", "if (agents.has(agent)) sessionFor(agent).viewedAt = Date.now();", "if (false) 0;"),
    m("engine/lib/web/view.ts", "9 経路：moreReply を通さず、path も秘密も素通し", "...moreReply(m) }", "...(m as any) }"),
    m("engine/lib/adapters/claude-code/driver.ts", "9 差分読み：Converter を毎回作り直す", "cursor === undefined || !t || String(t.offset) !== cursor", "true"),
  ],
};
