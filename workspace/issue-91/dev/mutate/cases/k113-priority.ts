// TODO・作業の優先度を足すときの必須（足すときの desk.add・taskAdd・更新で外せない・点検）の変異試験。守る動きを 1 か所ずつ壊し、関わる試験が落ちるかを確かめる。
//   bun dev/mutate/mutate.ts dev/mutate/cases/k113-priority.ts
import { join, resolve } from "node:path";

const T = (w: string, f: string) => ({ name: f, cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, `test/${f}`] });
const D = "engine/lib/core/desk.ts";
const R = "engine/tools/review/audit-rules.ts";
const m = (file: string, label: string, from: string | string[], to: string | string[]) => ({ file, label, from, to });

export default {
  src: resolve(import.meta.dir, "../../.."), // このファイルの場所（dev/mutate/cases）から、リポジトリの根
  copy: ["engine", "package.json", "bunfig.toml"],
  tests: (w: string) => ["desk.test.ts", "desk-chat.test.ts", "tools.test.ts", "audit-rules.test.ts"].map((f) => T(w, f)),
  killMs: 60000,
  mutations: [
    m(D, "必須：TODO を足すとき、優先度を確かめない", "    checkPriority(a.priority); // null も断る\n", ""),
    m(D, "必須：作業を足すとき、優先度を確かめない", "    checkPriority(a.priority);\n    this.checkWorkMemo", "    this.checkWorkMemo"),
    m(D, "必須：優先度が無いのを断らない（null・範囲外は断る）", '  if (p === undefined) throw new Error("優先度（priority）は必須', '  if (p === undefined && 0) throw new Error("優先度（priority）は必須'),
    m(D, "断ったら保存しない：TODO の優先度を、番号を進めたあとで確かめる", ["    checkPriority(a.priority); // null も断る\n", "title: a.title.trim(), priority: a.priority, ...(a.due ? { due: a.due } : {}), ...(a.body"], ["", "title: a.title.trim(), priority: (checkPriority(a.priority), a.priority), ...(a.due ? { due: a.due } : {}), ...(a.body"]),
    m(D, "断ったら保存しない：作業の優先度を、番号を進めたあとで確かめる", ["    checkPriority(a.priority);\n    this.checkWorkMemo", "...(a.todo ? { todo: a.todo } : {}), priority: a.priority,"], ["    this.checkWorkMemo", "...(a.todo ? { todo: a.todo } : {}), priority: (checkPriority(a.priority), a.priority),"]),
    m(D, "外せない：TODO の更新で、優先度の null を確かめない", "    if (a.priority !== undefined) checkPriority(a.priority);\n    if (a.due) checkDue(a.due);\n    checkBody", "    if (a.due) checkDue(a.due);\n    checkBody"),
    m(D, "外せない：作業の更新で、優先度の null を確かめない", "    if (a.priority !== undefined) checkPriority(a.priority);\n    if (a.todo && a.todo", "    if (a.todo && a.todo"),
    m(R, "点検：優先度のない TODO・作業を疑わない", 'p === undefined ? "優先度がない（0〜100 の整数で付ける）" : !isPriority(p)', 'p === undefined ? null : !isPriority(p)'),
  ],
};
