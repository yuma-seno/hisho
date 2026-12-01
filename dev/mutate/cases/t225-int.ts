// t225 統合（A と B をつないだ所）の変異試験：道具 archive_search の出す条件・検索の扱い、しまったエージェントの宛先を消すとき秘書への知らせ、祝日の表が 1 本であること。
//   レビューの直し：リマインドの渡しの ng（間をあける・[異常]）・区切りの待ち・遅れの印・新着の子の時間切れ・受信機の取りこぼし（親の版・ジョブ・旧タスク・設定を外したとき）・remind_add の宛先・サーバーの組み立て（boot）。
//   MUT_DRY=1 bun dev/mutate/mutate.ts dev/mutate/cases/t225-int.ts   （壊す場所が 1 か所に決まるかだけ）
//   bun dev/mutate/mutate.ts dev/mutate/cases/t225-int.ts [ラベルの絞り込み]
import { join, resolve } from "node:path";

const T = (w: string, f: string) => ({ name: f, cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, `test/${f}`] });
const K = "engine/lib/core/tools.ts";
const AS = "engine/lib/app/archive-search.ts";
const BS = "engine/lib/boot/archive-search.ts";
const O = "engine/lib/remind/ops.ts";
const WD = "engine/lib/archive/lib/workday.ts";
const CL = "engine/lib/archive/lib/core-link.ts";
const RP = "engine/lib/remind/patrol.ts";
const RR = "engine/lib/remind/rule.ts";
const IB = "engine/lib/app/inbox.ts";
const RC = "engine/lib/app/receiver.ts";
const AP = "engine/lib/boot/archive-patrol.ts";
const RB = "engine/lib/boot/remind-patrol.ts";
const WI = "engine/lib/boot/wiring.ts";
const ST = "engine/lib/app/archive-status.ts";
const m = (file: string, label: string, from: string | string[], to: string | string[]) => ({ file, label, from, to });

export default {
  src: resolve(import.meta.dir, "../../.."),
  copy: ["engine", "install", "package.json", "bunfig.toml"],
  tests: (w: string) =>
    ["tools.test.ts", "archive/search-port.test.ts", "remind/ops.test.ts", "archive/watch.test.ts", "archive/core-link.test.ts", "remind/patrol.test.ts", "inbox.test.ts", "receiver.test.ts", "wiring.test.ts", "archive-patrol.test.ts"].map((f) => T(w, f)),
  killMs: 60000,
  mutations: [
    // archive_search は、保存庫の設定がある PC だけに出す
    m(K, "archive_search：設定がなくても道具を出す", "if (!ctx.archive.available()) return [];", ""),
    m(AS, "口：available が設定の有無を見ない", "available: () => d.enabled(),", "available: () => true,"),
    m(BS, "つなぎ：設定ファイルが無くても有効", "enabled: () => existsSync(SETTINGS_PATH)", "enabled: () => true"),
    // 検索の扱い
    m(K, "archive_search：「--」始まりの語を通す", 'if (words.some((w) => w.startsWith("--"))) throw', 'if (false) throw'),
    m(K, "archive_search：語を空白で分けない", String.raw`.split(/\s+/)`, String.raw`.split(/\u0000/)`),
    m(AS, "検索：時間切れを失敗にしない", "if (r.timedOut) throw", "if (false) throw"),
    m(AS, "検索：終了コード 2 の理由を出さない", "if (r.code === 2) throw new Error(r.stdout.trim() || r.stderr.trim() || \"検索の指定が悪い\");", ""),
    m(AS, "検索：失敗を成功として返す", "if (r.code !== 0) throw", "if (false) throw"),
    // しまったエージェント宛てのリマインドが消えたとき、秘書へ 1 回だけ知らせる
    m(O, "しまったとき：秘書へ知らせない", "if (open.length) tell(", "if (false) tell("),
    m(O, "しまったとき：消すものが無くても知らせる", "if (open.length) tell(", "if (true) tell("),
    m(O, "しまったとき：鳴ったものも知らせる", "const open = rows.filter((r) => !r.firedAt);", "const open = rows;"),
    m(O, "しまったとき：表が読めないと投げる（しまう操作が止まる）", "log(`[リマインド] ${agent} 宛てを消せなかった", "throw e; log(`[リマインド] ${agent} 宛てを消せなかった"),
    // 祝日の表は 1 本
    m(WD, "祝日：保存庫の下の複製を読む", 'join(import.meta.dir, "..", "..", "remind", "holidays.json")', 'join(import.meta.dir, "..", "holidays.json")'),
    m(WD, "休み：BOM 付きのファイルを読み損なう", '.replace(/^\\uFEFF/, "")', ""),
    m(ST, "状態の行：時刻が PC の地域の時刻", "new Date(t + 9 * 3600_000).toISOString().slice(11, 16)", "new Date(t).toTimeString().slice(0, 5)"),
    // 更新の待ちの間：親の版は .core の解いた先で比べる（自分の根と比べると、新しい版の親を古いと数えて偽の [異常] を上げる）
    m(CL, "coreTarget：.core を見ずに自分の根を返す", "return realpathSync(opts.link ?? CORE_LINK);", "return realpathSync(opts.root ?? PLUGIN_ROOT);"),
    m(AP, "受信機の組み立て：比べる版が .core の先でない", "myVersion: coreTarget,", "myVersion: () => PLUGIN_ROOT,"),
    // リマインドの渡しの ng
    m(RP, "ng のあと：間をあけずに毎分出し直す", "inflight.has(r.id) || waiting(r.id) || owed.some", "inflight.has(r.id) || owed.some"),
    m(RP, "ng のあと：間が倍にならない", "Math.min(p.wait * 2, RETRY_MAX)", "Math.min(p.wait, RETRY_MAX)"),
    m(RP, "ng のあと：間に上限がない", "Math.min(p.wait * 2, RETRY_MAX)", "p.wait * 2"),
    m(RP, "ng が続いても [異常] を上げない", "v.fails >= RETRY_ALERT", "v.fails >= 999"),
    m(RP, "ok になっても [直った] を出さない", 'else alert("deliver", false,', 'else if (false) alert("deliver", false,'),
    m(RP, "ok になっても間を残す", "if (ok) retry.delete(id);", "if (ok) void 0;"),
    m(RP, "宛先のいない知らせの ng：間をあけず出し直す", "!inflight.has(r.id) && !waiting(r.id));", "!inflight.has(r.id));"),
    m(RP, "消えたリマインドの ng の控えを残す", "if (!loaded.data.items.some((r) => r.id === id)) retry.delete(id);", ""),
    // 間隔の規則の区切り
    m(RP, "区切り：ちょうど区切りの時刻を次の区切りまで待たせる", "let t = Math.ceil(ms / 60_000) * 60_000;", "let t = Math.floor(ms / 60_000) * 60_000 + 60_000;"),
    m(RP, "区切り：区切りが来る前に出す", "if (dueAt !== undefined && dueAt > now) return [];", ""),
    m(RP, "区切り：出る区切りを渡さない", "...(dueAt === undefined ? {} : { dueAt })", ""),
    m(RR, "遅れの印：区切りでなく at から測る", "r.dueAt ?? parseAt(r.at) ?? firedMs", "parseAt(r.at) ?? firedMs"),
    // 新着の子の時間切れ・設定を外したとき
    m(IB, "新着の子：時間がたっても止めない", "d.now() - startedAt > childTimeout)", "false)"),
    m(IB, "新着の子：止めるのを 1 度にしない", "current !== killed && d.now()", "d.now()"),
    m(IB, "設定を外しても新着の [異常] を下げない", 'd.alerts.resolve(CHILD_ALERT, "保存庫の設定が外れたので、新着の見回りをやめた");', ""),
    m(IB, "設定を外しても新着の数えをやり直さない", "          childFails = 0;\n", ""),
    // 受信機の取りこぼし
    m(RC, "親がジョブから抜けられなかったと記録しない", "if (r.breakaway === false && !breakawayLogged) {", "if (false) {"),
    m(RC, "旧タスクを外せず諦めても知らせない", "    if (taskTries < 3) return;\n", "    return;\n"),
    m(RC, "旧タスクの諦めの知らせを 3 回待たず毎回出す", "if (taskTries < 3) return;", "if (taskTries < 1) return;"),
    m(RC, "設定を外しても受信機の [異常] を下げない", 'd.alerts.resolve(RECEIVER_ALERT, "保存庫の設定が外れたので、受信機の見回りをやめた");', ""),
    m(RC, "設定を外しても「起こした」を残す", "          launched = false;\n        }\n        return;", "        }\n        return;"),
    // remind_add の宛先
    m(K, "remind_add：いない宛先を受ける", "if (a.to !== undefined && a.to !== self && !ctx.has(a.to)) throw", "if (false) throw"),
    // サーバーの組み立て（boot）
    m(AP, "新着の配送：取り込みの決着を待たずに進む", "io.notify(SECRETARY, text, { volatile: true, onSettled: done })", "(io.notify(SECRETARY, text, { volatile: true, onSettled: done }), done(true))"),
    m(AP, "新着の子：--wait を付けない", '"bin", "notify.ts"), "--wait", ...args]', '"bin", "notify.ts"), ...args]'),
    m(AP, "新着の配送：控えに入れる（volatile を外す）", "{ volatile: true, onSettled: done }", "{ onSettled: done }"),
    m(AP, "events の位置を写さない", "ackEvents: setAcked,", "ackEvents: () => {},"),
    m(AP, "受信機の親：起こす引数が空", "[childScript(SUPERVISOR_SCRIPT)]", "[]"),
    m(AP, "旧タスクの知らせを volatile にする", "notify: (text) => void io.notify(SECRETARY, text),", "notify: (text) => void io.notify(SECRETARY, text, { volatile: true }),"),
    m(RB, "リマインドの渡し：取り込みの決着を待たずに進む", "io.notify(to, text, { volatile: true, onSettled: res })", "(io.notify(to, text, { volatile: true, onSettled: res }), res(true))"),
    m(RB, "リマインドの渡し：控えに入れる（volatile を外す）", "{ volatile: true, onSettled: res }", "{ onSettled: res }"),
    m(WI, "起動の最後：リマインドの見回りを始めない", "  io.startRemindPatrol();\n", ""),
    m(WI, "起動の最後：保存庫の見回りを始めない", "const patrol = io.startArchivePatrol();", "const patrol = { stop() {} };"),
    m(WI, "しまったとき：宛てのリマインドを消さない", "io.dropForRetired(name, io.tell);", ""),
  ],
};
