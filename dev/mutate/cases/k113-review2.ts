// k113 差分レビュー 2 回目の直しの変異試験。直したものを 1 か所ずつ壊し、関わる試験が落ちるかを確かめる。
//   bun dev/mutate/mutate.ts dev/mutate/cases/k113-review2.ts
import { join, resolve } from "node:path";

const T = (w: string, f: string) => ({ name: f, cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, `test/${f}`] });
const m = (file: string, label: string, from: string, to: string) => ({ file, label, from, to });
const V = "engine/lib/core/desk-view.ts";
const A = "engine/tools/review/audit-rules.ts";
const N = "engine/public/js/dlg-nav.js";
const TU = "engine/public/js/views/turns.js";
const L = "engine/lib/core/tools.ts";

export default {
  src: resolve(import.meta.dir, "../../.."),
  copy: ["engine/lib", "engine/tools", "engine/public", "engine/test", "package.json"],
  tests: (w: string) => ["audit-rules.test.ts", "desk-chat.test.ts", "desk-rules.test.ts", "todo-dialog.test.ts", "tools.test.ts"].map((f) => T(w, f)),
  killMs: 60000,
  mutations: [
    m(A, "点検：作業の優先度を見ない", "[priorityFlag(w.priority)]", "[]"),
    m(V, "TODO の ok.priority：値が無いものを読めないとする", "priority: t.priority === undefined || isPriority(t.priority) }); // 値があって", "priority: isPriority(t.priority) }); // 値があって"),
    m(V, "作業の ok.priority：値が無いものを読めないとする", "ok: { priority: w.priority === undefined || isPriority(w.priority) } }", "ok: { priority: isPriority(w.priority) } }"),
    m(TU, "優先度の判断：値が無いものをおかしいとする", "x.priority !== undefined && !(Number.isInteger", "!(Number.isInteger"),
    m(N, "描き直し：popstate を描き直さない（A→B→A で閉じない）", 'type === "popstate" || nowHash', "nowHash"),
    m(N, "描き直し：hashchange も必ず描く（二重に描く）", 'type === "popstate" || nowHash !== renderedHash', "true"),
    m(L, "chat_post：todos を必須にして道具の入口で断る（英語の検証に落ちる）", "todos: todoIds.optional()", "todos: todoIds"),
  ],
};
