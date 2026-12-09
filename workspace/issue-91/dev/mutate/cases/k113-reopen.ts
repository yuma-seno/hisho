// 済んだ TODO を未完了に戻す操作（desk.reopen・todo_reopen・todoReopen）の変異試験。守る動きを 1 か所ずつ壊し、関わる試験が落ちるかを確かめる。
//   bun dev/mutate/mutate.ts dev/mutate/cases/k113-reopen.ts
import { join, resolve } from "node:path";

const T = (w: string, f: string) => ({ name: f, cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, `test/${f}`] });
const D = "engine/lib/core/desk.ts";
const C = "engine/lib/core/desk-changes.ts";
const U = "engine/lib/app/user-actions.ts";
const L = "engine/lib/core/tools.ts";
const m = (file: string, label: string, from: string, to: string) => ({ file, label, from, to });

export default {
  src: resolve(import.meta.dir, "../../.."), // このファイルの場所（dev/mutate/cases）から、リポジトリの根
  copy: ["engine", "package.json", "bunfig.toml"],
  tests: (w: string) => ["desk.test.ts", "tools.test.ts", "app.test.ts"].map((f) => T(w, f)),
  killMs: 60000,
  mutations: [
    m(D, "戻す：doneAt を消さない", "      delete t.doneAt;\n      delete t.doneBy;\n      t.updatedAt = now();\n      const ch = this.record({ by, action: \"reopen\"", "      delete t.doneBy;\n      t.updatedAt = now();\n      const ch = this.record({ by, action: \"reopen\""),
    m(D, "戻す：doneBy を消さない", "      delete t.doneBy;\n      t.updatedAt = now();\n      const ch = this.record({ by, action: \"reopen\"", "      t.updatedAt = now();\n      const ch = this.record({ by, action: \"reopen\""),
    m(D, "戻す：区分を触る（済む前の区分のままにしない）", "      delete t.doneBy;\n      t.updatedAt = now();\n      const ch = this.record({ by, action: \"reopen\"", "      delete t.doneBy;\n      t.turn = \"you\";\n      t.updatedAt = now();\n      const ch = this.record({ by, action: \"reopen\""),
    m(D, "断る：済んでいない TODO を断らない", "if (!t0.doneAt) throw new Error(`済んでいない:", "if (false) throw new Error(`済んでいない:"),
    m(D, "断る：理由（summary・detail）を確かめない", "    this.checkMirror(a.mirror);\n    this.checkWhy(a);\n    const res = this.tx(() => {\n      const t = this.get(a.id)!;\n      delete t.doneAt;", "    this.checkMirror(a.mirror);\n    const res = this.tx(() => {\n      const t = this.get(a.id)!;\n      delete t.doneAt;"),
    m(D, "記録：reopen を update として書く", 'action: "reopen", todo: t.id', 'action: "update", todo: t.id'),
    m(D, "保存：戻した結果を保存しない", "...(a.mirror ? { mirror: a.mirror } : {}) });\n      this.saveTodos();\n      return { todo: t, change: ch };\n    });\n    this.onChange({ todo: true });\n    return res;\n  }\n\n  // 次の一手を書く", "...(a.mirror ? { mirror: a.mirror } : {}) });\n      return { todo: t, change: ch };\n    });\n    this.onChange({ todo: true });\n    return res;\n  }\n\n  // 次の一手を書く"),
    m(C, "変化の一覧：reopen の札を出さない", '  if (acts.has("reopen")) out.push("reopen");\n', ""),
    m(U, "画面：済んでいないものも戻そうとする（机の断りが外へ出る）", "if (!t || !t.doneAt) return;\n      desk.reopen(", "if (!t) return;\n      desk.reopen("),
    m(U, "画面：戻したことを秘書に知らせない", "env.notify(secretary, `ユーザーが TODO ${t.id}「${t.title}」を未完了に戻した", "void (secretary, `ユーザーが TODO ${t.id}「${t.title}」を未完了に戻した"),
    m(L, "道具：todo_reopen が戻さず済んだにする", "desk.reopen(SECRETARY, a).todo.id", "desk.done(SECRETARY, a).todo.id"),
  ],
};
