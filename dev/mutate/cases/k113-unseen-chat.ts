// 秘書が書く前の確かめ（delivery.ts の takeUnseenChat）の変異試験。守る動きを 1 か所ずつ壊す。
//   bun dev/mutate/mutate.ts dev/mutate/cases/k113-unseen-chat.ts
import { resolve } from "node:path";
const F = "engine/lib/core/delivery.ts";

export default {
  src: resolve(import.meta.dir, "../../.."), // このファイルの場所（dev/mutate/cases）から、リポジトリの根
  copy: ["engine"],
  tests: (w: string) => [{ name: "delivery.test.ts", cmd: ["bun", "test", `--cwd=${w}`, "engine/test/delivery.test.ts"] }],
  killMs: 60000,
  mutations: [
    { file: F, label: "断っても taken を立てない（2 回目も断る）", from: "      d.taken = true;\n      this.rt?.withdraw(d.id);", to: "      this.rt?.withdraw(d.id);" },
    { file: F, label: "断っても待ち行列から取り下げない（プロンプトで再配信される）", from: "      this.rt?.withdraw(d.id);\n", to: "" },
    { file: F, label: "会話ファイルに印が出たものも断る", from: "if (r.seen.has(d.id)) continue;", to: "" },
    { file: F, label: "taken のものも断る", from: "d.chat && !d.taken);", to: "d.chat);" },
    { file: F, label: "断ったことを控え（pending）に書かない", from: "      this.unqueue(new Set(cand.filter((d) => d.taken).map((d) => d.id)));\n      this.persist();", to: "      this.unqueue(new Set(cand.filter((d) => d.taken).map((d) => d.id)));" },
  ],
};
