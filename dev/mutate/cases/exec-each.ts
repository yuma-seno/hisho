// execEach（保存庫 DB の移行の SQL を 1 文ずつ流す）の変異試験。途中の誤りを捨てない・切り方の確かめ・トランザクションが閉じたら止める、を壊すと試験が落ちるか
//   bun dev/mutate/mutate.ts dev/mutate/cases/exec-each.ts
import { join, resolve } from "node:path";

const D = "engine/lib/archive/lib/db.ts";
const m = (label: string, from: string, to: string) => ({ file: D, label, from, to });
const T = (w: string, f: string) => ({ name: f, cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, `test/archive/${f}`] });

export default {
  src: resolve(import.meta.dir, "../../.."),
  copy: ["engine", "package.json", "bunfig.toml"],
  tests: (w: string) => [T(w, "exec-each.test.ts"), T(w, "db-version.test.ts")],
  killMs: 60000,
  mutations: [
    m("execEach：1 文ずつでなく db.exec で一度に流す（途中の誤りが捨てられる）", "  let rest = sql, n = 0;\n", "  let rest = sql, n = 0;\n  db.exec(sql);\n  return 1;\n"),
    m("execEach：流したあとのトランザクションの確かめを消す", "if (inTx && !db.inTransaction)", "if (false)"),
    m("execEach：始めたときにトランザクションの外でも確かめる（外で呼ぶと投げる）", "const inTx = db.inTransaction;", "const inTx = true;"),
    m("execEach：引数（?）のある文を断らない", "if (st.paramsCount > 0)", "if (false)"),
    m("execEach：切り出した文が残りの頭と合うかを見ない", "if (!rest.startsWith(text))", "if (false)"),
    m("execEach：コメントだけの残りを空とみなさない（0 文で終わらず、準備で投げる）", 'if (rest.replace(BLANK, "") === "") return n;', 'if (rest.trim() === "") return n;'),
    m("execEach：落ちた文の誤りを握りつぶす", "      st.run();\n", "      try { st.run(); } catch {}\n"),
  ],
};
