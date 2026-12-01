// 閉じる理由（task_done の reason・todo_list と詳細の「閉じた理由」）の変異試験。守る動きを 1 か所ずつ壊し、関わる試験が落ちるかを確かめる。
//   bun dev/mutate/mutate.ts dev/mutate/cases/close-reason.ts
import { join, resolve } from "node:path";

const T = (w: string, f: string) => ({ name: f, cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, `test/${f}`] });
const D = "engine/lib/core/desk.ts";
const V = "engine/lib/core/desk-view.ts";
const L = "engine/lib/core/tools.ts";
const m = (file: string, label: string, from: string, to: string) => ({ file, label, from, to });

export default {
  src: resolve(import.meta.dir, "../../.."), // このファイルの場所（dev/mutate/cases）から、リポジトリの根
  copy: ["engine", "package.json", "bunfig.toml"],
  tests: (w: string) => ["desk.test.ts", "desk-chat.test.ts", "desk-changes.test.ts", "tools.test.ts", "app.test.ts"].map((f) => T(w, f)),
  killMs: 60000,
  mutations: [
    m(D, "taskDone：理由を確かめない", 'filled(reason, "閉じる理由（reason）");\n', ""),
    m(D, "taskDone：理由を memo に足さない", "w.memo = w.memo ? `${w.memo}\\n\\n${r}` : r;", ""),
    m(D, "taskDone：済んだ作業をもう一度閉じられる", "if (w0.doneAt) throw new Error(`もう済んでいる: ${id}`);", ""),
    m(D, "taskDone：ない作業を断らない", "    if (!w0) throw new Error(`作業がない: ${id}（ID は s12 の形。task_list で確かめる）`);\n    if (w0.doneAt) throw new Error(`もう済んでいる: ${id}`);", "    if (w0?.doneAt) throw new Error(`もう済んでいる: ${id}`);"),
    m(D, "taskDone：保存しない", "w.memoAt = w.doneAt;\n      this.saveTodos();", "w.memoAt = w.doneAt;"),
    m(D, "taskDone：tx の外で書く（保存に失敗しても手元に残る）", "    const w = this.tx(() => {\n      const w = this.getWork(id)!;\n      w.doneAt = w.updatedAt = now();", "    const w = (<T>(f: () => T) => f())(() => {\n      const w = this.getWork(id)!;\n      w.doneAt = w.updatedAt = now();"),
    m(L, "task_done：reason を机に渡さない", "desk.taskDone(a.id, a.reason)", 'desk.taskDone(a.id, "")'),
    m(V, "taskText：済んだ作業の memo を出さない", "${w.memo ? `", "${!w.doneAt && w.memo ? `"),
    m(D, "closedOf：閉じた理由の記録を渡さない", 'return last?.action === "done" ? last : undefined;', "return undefined;"),
    m(D, "closedOf：閉じ直したとき最初の理由を使う", 'this.historyOf(t.id).findLast((c) => c.action === "done" || c.action === "reopen")', 'this.historyOf(t.id).find((c) => c.action === "done" || c.action === "reopen")'),
    m(D, "closedOf：最後の reopen より前の done も使う", 'findLast((c) => c.action === "done" || c.action === "reopen")', 'findLast((c) => c.action === "done")'),
    m(D, "closedOf：changes.jsonl が読めないと投げる", "this.log(`机：${t.id} の記録を読めなかった", "throw e; this.log(`机：${t.id} の記録を読めなかった"),
    m(V, "todoDetailMsg：閉じた理由を画面へ渡さない", "...(closed ? { closed: { ts: closed.ts, summary: closed.summary, detail: closed.detail } } : {}),", ""),
  ],
};
