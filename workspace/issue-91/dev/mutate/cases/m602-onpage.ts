// m602 Task 2（ページが開いた直後に呼ぶ口 onPage）の変異試験。呼ばない・引数の順・待たない、を壊すと試験が落ちるか
//   MUT_JOBS=3 bun dev/mutate/mutate.ts dev/mutate/cases/m602-onpage.ts
import { join, resolve } from "node:path";

const B = "engine/lib/archive/shared/browser/browser.ts";
const m = (file: string, label: string, from: string, to: string) => ({ file, label, from, to });

export default {
  src: resolve(import.meta.dir, "../../.."),
  copy: ["engine", "package.json", "bunfig.toml"],
  tests: (w: string) => [{ name: "ws-guard.test.ts onPage", cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, "test/archive/ws-guard.test.ts", "-t", "onPage"] }],
  killMs: 90000,
  mutations: [
    m(B, "onPage を呼ばない", "      await opts.onPage?.(page, cdp);\n", ""),
    m(B, "onPage の引数の順が逆", "await opts.onPage?.(page, cdp);", "await opts.onPage?.(cdp as never, page as never);"),
    m(B, "onPage を待たない（newPage が返ったあとに済む）", "await opts.onPage?.(page, cdp);", "void opts.onPage?.(page, cdp);"),
  ],
};
