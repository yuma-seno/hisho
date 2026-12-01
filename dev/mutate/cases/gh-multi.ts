// gh-watch の複数見張り（tools/github-watch/src/cli.ts）の変異試験。守る動きを 1 か所ずつ壊し、試験が落ちるかを確かめる
//   bun dev/mutate/mutate.ts dev/mutate/cases/gh-multi.ts
// 引数の検査のうち、組が奇数のとき・知らないオプションは、ほかの検査（番号の形・組の数）でも断られるので壊しても落ちない（重なった守り）。ここには入れない。
import { join, resolve } from "node:path";

const P = "tools/github-watch";
const F = `${P}/src/cli.ts`;
const m = (label: string, from: string | string[], to: string | string[]) => ({ file: F, label, from, to });

export default {
  src: resolve(import.meta.dir, "../../.."), // このファイルの場所（dev/mutate/cases）から、リポジトリの根
  copy: [P],
  tests: (w: string) => [{ name: "watch.test.ts", cmd: ["bun", join(w, P, "test/watch.test.ts")] }],
  mutations: [
    // 対象ごとの基準
    m("first：状態の基準を、先頭の対象のものに使い回す", "diff(s.first, now, s.seen, by)", "diff(states[0].first, now, s.seen, by)"),
    m("種類：Issue と PR の見分けを取り違える", 'kind: isPr ? "PR" : "Issue"', 'kind: isPr ? "Issue" : "PR"'),
    // 読めないとき
    m("読めない：途中で読めない 1 つで全体が止まる", "        continue;\n      }\n      const lines", "        throw e;\n      }\n      const lines"),
    m("読めない：読めない 1 つで、その回の残りを読まない", "        continue;\n      }\n      const lines", "        break;\n      }\n      const lines"),
    m("読めない：終わる回に読めなかったものを、未確認として出さない", "for (const f of failed) d.log(`${f}：読めなかった（変化は未確認）`);", ""),
    m("読めない：途中で読めなかったとき、どれかを標準エラーに出さない", "（次で再試行）：${label(s.t)}：", "（次で再試行）："),
    m("読めない：始めに読めない対象があっても、投げずに始めてしまう", "      throw new Error(`${label(t)} が読めない：${e instanceof Error ? e.message : String(e)}`);", "      d.err(String(e));"),
    m("読めない：始めの読みで投げるとき、どれかを付けない", "`${label(t)} が読めない：${e instanceof Error ? e.message : String(e)}`", "`${e instanceof Error ? e.message : String(e)}`"),
    // gh
    m("gh：戻らない gh を待ち続ける（上限で投げない）", "reject(new Error(`${ms / 1000} 秒で戻らない`));", ""),
    // 変化を全部出す
    m("出力：変化が 2 つ同時に出ても、先の 1 つしか出さない", "if (lines.length) out.push(", "if (lines.length && !out.length) out.push("),
    m("出力：変化した対象の見出しに、その対象を付けない", "out.push(`${label(s.t)}（${now.kind}）に変化：`, ...lines)", "out.push(`（${now.kind}）に変化：`, ...lines)"),
    m("読む：回ごとに全部を読まず、先頭の対象しか読まない", "    for (const s of states) {\n      let now", "    for (const s of states.slice(0, 1)) {\n      let now"),
    // 引数の検査
    m("引数：対象が 1 つも無いのを断らない", "if (pos.length === 0 || pos.length % 2 !== 0) return null;", "if (pos.length % 2 !== 0) return null;"),
    m("引数：repo に / が無いのを断らない", "!/^[^/\\s]+\\/[^/\\s]+$/.test(repo) || ", ""),
    m("引数：番号が正の整数でないのを断らない", " || !/^[1-9]\\d*$/.test(num)", ""),
    m("引数：--by が空を断らない", 'v === undefined || v === "" || ', "v === undefined || "),
    m("引数：--every が正の数でないのを断らない", "if (!(every > 0)) return null;", ""),
    m("引数：誤りのとき、断らずに見張りを始める（終了コード 2 を返さない）", "    console.error(USAGE);\n    return 2;", "    console.error(USAGE);"),
    // 間隔
    m("間隔：--every を付けると本数の下限をかけない", "Math.max(every ?? 2, Math.ceil(count / 3))", "every ?? Math.max(2, Math.ceil(count / 3))"),
    m("間隔：--every を付けても既定を使う", "everyFor(p.targets.length, p.every)", "everyFor(p.targets.length)"),
    m("間隔：本数が増えても延ばさない", "Math.max(every ?? 2, Math.ceil(count / 3))", "every ?? 2"),
    m("間隔：既定を 2 分にしない", "every ?? 2", "every ?? 1"),
    m("間隔：本数割りを切り上げにしない", "Math.ceil(count / 3)", "Math.floor(count / 3)"),
    m("間隔：分を秒に換算しない", "await d.sleep(every * 60_000);", "await d.sleep(every * 1000);"),
  ],
};
