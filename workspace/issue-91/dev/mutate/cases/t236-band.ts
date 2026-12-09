// 左の帯の色（番号だけで決まる）と、引用を押して飛ぶ動きの変異試験。列の順で塗る・同じ画面で入り直す・古い方の返事を最初の窓にすると試験が落ちるか
//   bun dev/mutate/mutate.ts dev/mutate/cases/t236-band.ts
import { join, resolve } from "node:path";

const T = (w: string, f: string) => ({ name: f, cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, `test/${f}`] });
const B = "engine/public/js/views/todo-tags.js";
const L = "engine/public/js/views/talk-logic.js";
const D = "engine/public/js/dlg-nav.js";
const m = (file: string, label: string, from: string | string[], to: string | string[]) => ({ file, label, from, to });

export default {
  src: resolve(import.meta.dir, "../../.."),
  copy: ["engine", "package.json", "bunfig.toml"],
  tests: (w: string) => ["talk-logic.test.ts", "talk-review.test.ts", "band-rails.test.ts"].map((f) => T(w, f)),
  killMs: 60000,
  mutations: [
    m(B, "帯の色：列の順で塗る", "--c:${colorOf(t.id, !!t.doneAt)}", "--c:var(--tag-${run.col % 12})"),
    m(B, "帯の色：番号の色が 1 ずれる", String.raw`Number(String(id).replace(/\D/g, "")) % TAG_COLORS`, String.raw`(1 + Number(String(id).replace(/\D/g, ""))) % TAG_COLORS`),
    m(B, "帯の色：済んだ TODO を灰にしない", '(done ? "var(--tag-done)" :', '(false ? "var(--tag-done)" :'),
    // 引用を押して飛ぶ
    m(D, "basePlan：同じ画面でも入り直す（jump にしない）", 'cur.sameView ? "jump" : "show"', '"show"'),
    m(D, "shouldRender：ハッシュが同じでも描き直す", 'type === "popstate" || nowHash !== renderedHash', "true"),
    m(L, "classify：頼んでいない before の返事も older にする", "if (b === pendingBefore && b === headId) return \"older\";", "if (b === headId) return \"older\";"),
    m(L, "classify：before があっても最初の窓にする", "if (b === undefined || b === null) return \"first\";", "if (true) return \"first\";"),
  ],
};
