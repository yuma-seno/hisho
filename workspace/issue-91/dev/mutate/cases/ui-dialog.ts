// 変化の絞り込みと、TODO の詳細の元・リンクの取り出し（画面の計算）の変異試験。守る動きを 1 か所ずつ壊す。
//   bun dev/mutate/mutate.ts dev/mutate/cases/ui-dialog.ts
import { resolve } from "node:path";
const G = "engine/public/js/views/changes-logic.js";
const L = "engine/public/js/views/todo-dialog-logic.js";
const R = "engine/public/js/route.js";

export default {
  src: resolve(import.meta.dir, "../../.."),
  copy: ["engine"],
  tests: (w: string) => [{ name: "talk-review.test.ts", cmd: ["bun", "test", `--cwd=${w}`, "engine/test/talk-review.test.ts"] }],
  killMs: 60000,
  mutations: [
    { file: G, label: "絞り込み：only を無視する", from: "if (!only || r.todo === only)", to: "if (true)" },
    { file: G, label: "絞り込み：日の中の順を逆にする", from: "[...(days.get(r.day) ?? []), r]", to: "[r, ...(days.get(r.day) ?? [])]" },
    { file: R, label: "経路：変化の絞り込みの ID を読まない", from: 'return { view: "changes", focus: b || null };', to: 'return { view: "changes", focus: null };' },
    { file: R, label: "経路：変化の絞り込みの ID を書き戻さない", from: "changes: `#/changes${r.focus ? `/${encodeURIComponent(r.focus)}` : \"\"}`", to: "changes: `#/changes`" },
    { file: L, label: "URL：末尾の句読点・太字の記号を落とさない", from: '.replace(TAIL, "")', to: "" },
    { file: L, label: "URL：Markdown の [文字](URL) を 1 本にしない", from: '.split("](")[0]', to: "" },
    { file: L, label: "札：同じ Issue・PR を重ねて出す", from: "!seen.has(g.key)", to: "true" },
    { file: L, label: "札：元の箱と同じ Issue・PR も出す", from: "const seen = new Set([githubRef(url)?.key]);", to: "const seen = new Set();" },
    { file: L, label: "札：GitHub 以外のホストにも番号をつける", from: 'u.hostname === "github.com" && gh', to: "gh" },
    { file: L, label: "札：件数の上限を外す", from: "links: links.slice(0, MAX_LINKS)", to: "links" },
    { file: L, label: "札：Teams の名前を使わない", from: 'host === "teams.microsoft.com" || host.endsWith(".teams.microsoft.com") ? "Teams" : host', to: "host" },
    { file: L, label: "元：チャットの m ID を見分けない", from: "const chat = /^", to: "const chat = null; const unused = /^" },
    { file: L, label: "元：ファイルのパスを見分けない", from: "const path = !chat && !url && ", to: "const path = null; const unused = !chat && !url && " },
  ],
};
