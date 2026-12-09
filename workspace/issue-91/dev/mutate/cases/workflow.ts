// dev/release/release.ts（Release を出す 2 段：tag・publish）の変異試験。守る動きを 1 か所ずつ壊して、engine/test/release-script.test.ts が落ちるかを見る。
//   タグを打つ段：同じタグがあれば何もしない／最新より小さい版の止め／最新の Release を読めない失敗の扱い
//   Release を出す段：同じ版の扱い（出ている・下書き・確かめられない）／タグの指す先／Release の中身（自動の説明・3 つの資産）
//   bun dev/mutate/mutate.ts dev/mutate/cases/workflow.ts [ラベルの絞り込み]
import { join, resolve } from "node:path";

const F = "dev/release/release.ts";
const m = (label: string, from: string | string[], to: string | string[]) => ({ file: F, label, from, to });
const T = (w: string, f: string) => ({ name: f, cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, `test/${f}`] });

export default {
  src: resolve(import.meta.dir, "../../.."),
  copy: ["dev", "engine", "install", "package.json", "bunfig.toml"],
  tests: (w: string) => [T(w, "release-script.test.ts")],
  killMs: 90000,
  mutations: [
    // タグを打つ段
    m("タグがあっても打ち直しに進む", "if (ls.out.trim()) return", "if (false) return"),
    m("最新より小さい版の止めを外す", "else if (lessThan(v, prev))", "else if (false)"),
    m("最新の Release を読めない失敗でも、無いものとして進む", "if (latest.code !== 0 && !notFound(latest)) fail", "if (false) fail"),
    m("push の失敗で止めない", "if (r.code !== 0) fail(`git ${a.join", "if (false) fail(`git ${a.join"),
    // Release を出す段：この版が出ているか
    m("同じ版の下書きで止めない（出ている扱いで進む）", 'if (rel.out.trim() === "false") return d.log', "if (true) return d.log"),
    m("この版の確かめが「release not found」以外の失敗でも、無いものとして進む", "else if (!notFound(rel)) fail", "else if (false) fail"),
    m("タグの指す先とのずれを見ない", "tagSha.out.trim() !== head.out.trim()", "false"),
    // 固めたものの確かめ
    m("固めた中で bun install を通さない", '{ args: ["install", "--production", "--frozen-lockfile", "--omit=optional", "--ignore-scripts"], cwd: app },', ""),
    m("固めた中で bun build を通さない", '{ args: ["build", join(app, "engine/main.ts"), "--target=bun", `--outfile=${join(work, "check.js")}`], cwd: work },', ""),
    m("build を、依存を入れた木の中（--ignore-scripts の node_modules/.bin/bun の stub）から動かす", "cwd: work }", "cwd: app }"),
    // Release の中身
    m("--generate-notes を抜く", ', "--generate-notes"', ""),
    m("資産を 1 つ抜く（install.sh）", ' "install/install.sh",', ""),
    m("--verify-tag を抜く", ' "--verify-tag",', ""),
  ],
};
