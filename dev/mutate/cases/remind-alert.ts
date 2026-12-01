// リマインド配達の [異常]・[直った] の見直し（patrol.ts の watchDeliver）の変異試験。毎分の見回りからの見直し・3 回続けて ng の条件・文面の ID を壊すと、試験が落ちるか
//   bun dev/mutate/mutate.ts dev/mutate/cases/remind-alert.ts
import { join, resolve } from "node:path";

const P = "engine/lib/remind/patrol.ts";
const m = (label: string, from: string, to: string) => ({ file: P, label, from, to });

export default {
  src: resolve(import.meta.dir, "../../.."),
  copy: ["engine", "package.json", "bunfig.toml"],
  tests: (w: string) => ["test/remind/patrol.test.ts"].map((f) => ({ name: f, cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, f] })),
  killMs: 60000,
  mutations: [
    m("毎分の見回りから配達の異常を見直さない", "    watchDeliver();\n    flushOwed();", "    flushOwed();"),
    m("決着のときに配達の異常を見直さない", "    watchDeliver(what);", ""),
    m("3 回に届かなくても上げる（条件を 1 回に）", "v.fails >= RETRY_ALERT", "v.fails >= 1"),
    m("4 回続くまで上げない（条件を超えるに）", "v.fails >= RETRY_ALERT", "v.fails > RETRY_ALERT"),
    m("失敗中の ID が残っていても下げる", "if (bad.length) alert(\"deliver\", true", "if (bad.length > 99) alert(\"deliver\", true"),
    m("文面に 3 回続いていない ID も入れる", "${bad.map(([id]) => id).join(\"・\")}", "${[...retry.keys()].join(\"・\")}"),
    m("表から消えたものの控えを消さない", "for (const id of retry.keys()) if (!loaded.data.items.some((r) => r.id === id)) retry.delete(id);", ""),
  ],
};
