// 変化の一覧（lib/core/desk-changes.ts）の変異試験。守る動きを 1 か所ずつ壊す。
//   bun dev/mutate/mutate.ts dev/mutate/cases/k113-c.ts
import { resolve } from "node:path";
const F = "engine/lib/core/desk-changes.ts";

export default {
  src: resolve(import.meta.dir, "../../.."), // このファイルの場所（dev/mutate/cases）から、リポジトリの根
  copy: ["engine"],
  tests: (w: string) => [{ name: "desk-changes.test.ts", cmd: ["bun", "test", `--cwd=${w}`, "engine/test/desk-changes.test.ts"] }],
  killMs: 60000,
  mutations: [
    // 対象
    { file: F, label: "対象：by=user を隠さない", from: 'c.by !== "user" && !c.mirror', to: "!c.mirror" },
    { file: F, label: "対象：mirror 付きを隠さない", from: 'c.by !== "user" && !c.mirror', to: 'c.by !== "user"' },
    { file: F, label: "対象：agent 向けの記録も読む", from: 'audienceOf(c) === "human" &&', to: "" },
    // 日ごとのまとめ
    { file: F, label: "日：TODO だけで 1 行にする（日で分けない）", from: "const k = `${c.todo}|${dayOf(c)}`;", to: "const k = c.todo;" },
    { file: F, label: "日：1 件ずつ別の行にする", from: "const k = `${c.todo}|${dayOf(c)}`;", to: "const k = c.id;" },
    { file: F, label: "日：JST でなく UTC で切る", from: "const JST_MS = 9 * 60 * 60 * 1000;", to: "const JST_MS = 0;" },
    { file: F, label: "並び：古いものが先に", from: ".sort((a, b) => latest(b) - latest(a))", to: ".sort((a, b) => latest(a) - latest(b))" },
    // 前→今
    { file: F, label: "前→今：前を最新の記録から取る", from: "if (!first.has(d.field)) first.set(d.field, clean(d.before));", to: "first.set(d.field, clean(d.before));" },
    { file: F, label: "前→今：今を最初の記録から取る", from: "last.set(d.field, clean(d.after));", to: "if (!last.has(d.field)) last.set(d.field, clean(d.after));" },
    { file: F, label: "前→今：元に戻った項目も出す", from: ".filter((d) => d.before !== d.after);", to: ";" },
    { file: F, label: "前→今：渡された並びのまま読む（時刻で並べない）", from: "changes.toSorted((a, b) => at(a) - at(b))", to: "changes.slice()" },
    { file: F, label: "前→今：diff のない記録の区分移動を読まない", from: 'c.diff ?? (c.from && turnOf(c) ? [{ field: "turn", before: c.from, after: turnOf(c) }] : [])', to: "c.diff ?? []" },
    // 行の中身
    { file: F, label: "札：足したあとの直しも update に数える", from: 'if (acts.has("add")) out.push("add");\n  else if (net.length) out.push("update");', to: 'if (acts.has("add")) out.push("add");\n  if (net.length) out.push("update");' },
    { file: F, label: "行：steps に関係のない記録も入れる", from: "const want = new Set(rows.flatMap((r) => r.steps));", to: "const want = new Set(changes.map((c) => c.id));" },
  ],
};
