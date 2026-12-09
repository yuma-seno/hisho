// t235：チャットの付け先（作業 s は付けられない）と、区分の名前（秘書が対応中）の変異試験。守る動きを 1 か所ずつ壊し、関わる試験が落ちるかを確かめる。
//   bun dev/mutate/mutate.ts dev/mutate/cases/t235-tag-s.ts
import { join, resolve } from "node:path";

const T = (w: string, f: string) => ({ name: f, cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, `test/${f}`] });
const D = "engine/lib/core/desk.ts";
const V = "engine/lib/core/desk-view.ts";
const Y = "engine/lib/core/desk-types.ts";
const J = "engine/public/js/views/turns.js";
const m = (file: string, label: string, from: string | string[], to: string | string[]) => ({ file, label, from, to });

export default {
  src: resolve(import.meta.dir, "../../.."), // このファイルの場所（dev/mutate/cases）から、リポジトリの根
  copy: ["engine", "package.json", "bunfig.toml"],
  tests: (w: string) => ["desk-chat.test.ts", "desk-rules.test.ts", "tools.test.ts", "app.test.ts"].map((f) => T(w, f)),
  killMs: 60000,
  mutations: [
    // 付け先の確かめ（desk.ts）
    m(D, "openTodoOf：済んだ t に結んだ s も、開いた t に結んだものとして扱う", "return t && !t.doneAt ? t : undefined;", "return t;"),
    m(D, "openTodoOf：古い版で消えた t に結んだ s も、開いた t に結んだものとして扱う", "return t && !t.doneAt ? t : undefined;", "return w.todo && !t?.doneAt ? ({ id: w.todo } as Todo) : undefined;"),
    m(D, "checkTags：付け先の確かめを t のものに戻す（s を通さない）", 'this.requireTag(id, "付け先")', 'this.requireTodo(id, "付け先")'),
    m(D, "checkTags：すでに付いたもの（keep）も確かめる", "if (!keep.includes(id)) this.requireTag", "if (true) this.requireTag"),
    // 引用の元の付け先（desk.ts）
    // 読み取り・見せ方（desk.ts・desk-view.ts）
    m(D, "todoDetailMsg（desk）：s のときも記録を読み直して手元の枠に入れる", String.raw`/^s\d+$/.test(id) ? [] : this.history.get(id)`, "this.history.get(id)"),
    m(V, "todoDetailMsg：s の分かれ道を使わない", String.raw`const own = /^s\d+$/.test(id) ?`, "const own = false ?"),
    m(V, "todoDetailMsg：s のとき付いた作業を s 付きの全部にする（t のものを返す）", "r?.kind === \"work\" ? [r.work] : own ? [own] :", "r?.kind === \"work\" ? [r.work] : own ? d.works :"),
    // 区分の名前
    m(Y, "TURN_LABEL：working を前の名前に戻す", 'working: "秘書が対応中"', 'working: "作業中"'),
    m(J, "turns.js：working を前の名前に戻す", 'working: "秘書が対応中"', 'working: "作業中"'),
  ],
};
