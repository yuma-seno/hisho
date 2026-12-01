// m602 版の写し（versions\<版>）を軽く・2 つまでにする変異試験。
// 動きを守る所だけを壊して、試験が落ちるかを見る：
//   片づけを走らせる条件（自分の版が current・新しい版が動き出したとき 1 回だけ・投げても止めない・待たない）、
//   何も消さない条件（current が読めない・揃っていない・current.old-* が残る・Windows でプロセスの一覧が取れない）、
//   current より新しく写した版を消さない、current.prev を残す、使用中（Windows：プロセス、ほか：印）を残す、消す直前に current を見直す、
//   トレイの補助プロセスを止める。
// 表記だけのもの（ログの文言など）は壊さない。
//   bun dev/mutate/mutate.ts dev/mutate/cases/m602-copies.ts
import { join, resolve } from "node:path";

const S = "install/stage.cjs";
const U = "engine/lib/boot/update-watch.ts";
const L = "engine/lib/boot/supervise-loop.ts";
const V = "engine/lib/boot/service.ts";
const T_ = "engine/lib/os/tray/tray.ts";
const m = (file: string, label: string, from: string | string[], to: string | string[]) => ({ file, label, from, to });
const T = (w: string, f: string) => ({ name: f, cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, `test/${f}`] });

export default {
  src: resolve(import.meta.dir, "../../.."),
  copy: ["engine", "install", "base", "package.json", "bunfig.toml"],
  tests: (w: string) => [T(w, "stage.test.ts"), T(w, "supervise-loop.test.ts"), T(w, "update.test.ts"), T(w, "tray.test.ts")],
  killMs: 90000,
  mutations: [
    // 片づけを走らせる条件（見守り役）
    m(U, "sweep：自分の版が current でなくても片づける", "if (!cur || basename(cur) !== self) return;", "if (!cur) return;"),
    m(U, "sweep：版の写しの外（リポジトリ）でも片づける", "  if (!stage.isVersionCopy(home, selfDir)) return;\n", ""),
    m(U, "sweep：消す版の中身を消さない（.trash-* が残る）", "for (const p of r.toRemove) await rm(", "for (const p of []) await rm("),
    m(L, "見守り役：サーバーが使える状態になっても片づけない", "if (sweep) void Promise.resolve()", "if (false) void Promise.resolve()"),
    m(L, "見守り役：使える状態の間ずっと片づける（1 回だけにしない）", "if (!running && d.ready(child.pid)) {", "if (d.ready(child.pid)) {"),
    m(L, "見守り役：片づけが終わるのを待つ（見守りが止まる）", "if (sweep) void Promise.resolve().then(sweep)", "if (sweep) await Promise.resolve().then(sweep)"),
    m(L, "見守り役：片づけが投げても記録しない", ".catch((e) => d.log(`古い版の片づけに失敗した", ".catch((e) => void 0 && d.log(`古い版の片づけに失敗した"),
    m(V, "service：見守り役に片づけをつながない", "    sweepVersions: () => sweep(undefined, undefined, log),\n", ""),
    // 何も消さない条件
    m(S, "片づけ：current が読めなくても消す", 'if (!cur) return skip("current が読めない");', 'if (false) return skip("current が読めない");'),
    m(S, "片づけ：current.old-* が残っていても消す", "if (homeNames.some(", "if (false && homeNames.some("),
    m(S, "片づけ：current の版が揃っていなくても消す", "if (curAt === null) return skip(", "if (false) return skip("),
    m(S, "片づけ：プロセスの一覧が取れなくても消す", "if (!busy) return skip(", "if (false) return skip("),
    // current より新しく写した版
    m(S, "片づけ：current より新しく写した版も消す", "if (at !== null && at > curAt) return false;", ""),
    m(S, "片づけ：消す直前に current を見直さない", "return !!t && nodePath.basename(t) !== n;", "return true;"),
    // 残す版
    m(S, "片づけ：current.prev を残さない", "...(hasPrev ? [prev] : [])", "...[]"),
    m(S, "片づけ：current.prev の先が無くても、写した時刻で 1 つ前を選ばない", "const hasPrev = !!prev && alive.includes(prev);", "const hasPrev = !!prev;"),
    m(S, "片づけ：current.prev があっても、写した時刻でも残す", "if (!hasPrev) for (const n of alive)", "for (const n of alive)"),
    m(S, "片づけ：current.prev が無いとき、写した時刻で残さない", "if (!hasPrev) for (const n of alive)", "if (false) for (const n of alive)"),
    m(S, "片づけ：残す数を 1 つ減らす", "if (keepSet.size < keep) keepSet.add(n)", "if (keepSet.size < keep - 1) keepSet.add(n)"),
    m(S, "片づけ：残す数を 1 つ増やす", "if (keepSet.size < keep) keepSet.add(n)", "if (keepSet.size < keep + 1) keepSet.add(n)"),
    m(S, "片づけ：protect の版を残さない", "...(opts.protect || [])", "...[]"),
    m(S, "flipCurrent：向け直す前の版を current.prev に書かない", "if (before && nodePath.basename(before) !== name) {", "if (false) {"),
    m(S, "flipCurrent：同じ版への向け直しでも current.prev を書き換える", "if (before && nodePath.basename(before) !== name) {", "if (before) {"),
    m(U, "見守り役の片づけ：3 つ残す", "{ keep: 2, protect: [self], deferRemove: true }", "{ keep: 3, protect: [self], deferRemove: true }"),
    // 使用中
    m(S, "使用中（Windows）：プロセスを見ない（使用中の版も消す）", "return new Set([...versionsInProcs(names, procs), ...marked]);", "return new Set([...marked]);"),
    m(S, "使用中（Windows）：大文字小文字と / \\ を区別する", String.raw`const lowerSlash = (s) => String(s).toLowerCase().replace(/\//g, "\\");`, "const lowerSlash = (s) => String(s);"),
    m(S, "使用中（Windows）：名前の前半が同じ別の版も使用中にする", String.raw`(?=[\\\\\"' \\n]|$)`, String.raw`(?=[\\\\\"' \\n-]|$)`),
    m(S, "使用中（Windows）：印を見ない（junction 経由のプロセスが使う版を消す）", "return new Set([...versionsInProcs(names, procs), ...marked]);", "return versionsInProcs(names, procs);"),
    m(S, "使用中（Windows）：プロセスの一覧が取れなくても、印だけで決める", "  if (!procs) return null;\n  return new Set([...versionsInProcs", "  if (!procs) return new Set(marked);\n  return new Set([...versionsInProcs"),
    m(S, "使用中（印）：死んだ pid の印も数える", "if (pid && c.alive(pid) && !(at < boot)) live.push(pid);", "if (pid && !(at < boot)) live.push(pid);"),
    m(S, "使用中（印）：OS の起動より前の印も数える", "if (pid && c.alive(pid) && !(at < boot)) live.push(pid);", "if (pid && c.alive(pid)) live.push(pid);"),
    // 消し方
    m(S, "片づけ：deferRemove でも中身をその場で消す", "const later = opts.deferRemove ? res.toRemove : undefined;", "const later = undefined;"),
    m(S, "片づけ：1 つ消せないと投げて止まる", "      res.kept.push(n); // 消せなかった。次の機会に回す", "      throw new Error('x');"),
    // トレイの補助プロセス
    m(V, "トレイ：止まっても補助プロセスを止める", "  if (done) return;\n", ""),
    m(V, "トレイ：止まらなくても補助プロセスを止めない", "  if (pid) {\n    try {\n      kill(pid);", "  if (false) {\n    try {\n      kill(pid);"),
    m(T_, "トレイ：補助プロセスの pid を返さない", "helperPid: () => backend?.pid?.(),", "helperPid: () => undefined,"),
  ],
};
