// t225 A（保存庫の新着の位置・配送の決着・受信機の親の見回り）の変異試験。守る動き（位置を進める条件・失敗の数え方・登録を外す順序など）を 1 か所ずつ壊し、関わる試験が落ちるかを確かめる。
//   bun dev/mutate/mutate.ts dev/mutate/cases/t225-a.ts [ラベルの一部]
import { join, resolve } from "node:path";

const T = (w: string, f: string) => ({ name: f, cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, `test/${f}`] });
const NEWS = "engine/lib/archive/lib/news.ts";
const NOTIFY = "engine/lib/archive/lib/notify.ts";
const LINK = "engine/lib/archive/lib/core-link.ts";
const INBOX = "engine/lib/app/inbox.ts";
const RECV = "engine/lib/app/receiver.ts";
const DELIV = "engine/lib/core/delivery.ts";
const m = (file: string, label: string, from: string | string[], to: string | string[]) => ({ file, label, from, to });

export default {
  src: resolve(import.meta.dir, "../../.."),
  copy: ["engine", "install", "package.json", "bunfig.toml"],
  tests: (w: string) => ["inbox.test.ts", "receiver.test.ts", "delivery-settle.test.ts", "archive/notify.test.ts", "archive/core-link.test.ts", "archive/core.test.ts"].map((f) => T(w, f)),
  killMs: 90000,
  mutations: [
    // 新着の取り方（rowid）
    m(NEWS, "newsAfter：位置の行も新着に含める（>= になる）", "m.rowid>? AND", "m.rowid>=? AND"),
    m(NEWS, "newsAfter：upto を越える行も取る", "AND m.rowid<=? AND", "AND"),
    m(NEWS, "newsAfter：削除済みも取る", " AND m.deleted=0\n      AND (${cond.sql})", "\n      AND (${cond.sql})"),
    // 知らせの出し方
    m(NOTIFY, "nextBoundary：業務時間も毎時の区切りにする", "const step = isWork(t) ? 15 * MIN : H;", "const step = H;"),
    m(NOTIFY, "nextBoundary：区切りの上に乗ったとき、次でなく今の区切りにする", "(Math.floor(t / step) + 1) * step", "Math.ceil(t / step) * step"),
    m(NOTIFY, "batchDue：取り込み時刻でなく発言時刻で見る", "nextBoundary(it.fetchedAt ?? it.arrival, isWork) <= now", "nextBoundary(it.arrival, isWork) <= now"),
    m(NOTIFY, "isCatchup：10 分の下限を外す", "Math.max(5 * intervalMs, 10 * MIN)", "5 * intervalMs"),
    m(NOTIFY, "urgentWhy：読む先の false（まとめ）を無視する", "if (fixed === false) return null;", ""),
    m(NOTIFY, "stepNotify：まとめを先に並べる", "const lined = send ? [...urgent, ...normal] : [];", "const lined = send ? [...normal, ...urgent] : [];"),
    m(NOTIFY, "stepNotify：100 件で切らない", "lined.slice(0, MAX_PER_NOTICE)", "lined"),
    m(NOTIFY, "stepNotify：まとめの区切りを待たずに常に出す", "const send = urgent.length > 0 || batchDue(rest, now, o.isWork);", "const send = urgent.length > 0 || rest.length > 0;"),
    m(NOTIFY, "stepNotify：すぐのものがあっても区切りまで待つ", "const send = urgent.length > 0 || batchDue(rest, now, o.isWork);", "const send = batchDue(rest, now, o.isWork);"),
    m(NOTIFY, "stepNotify：出さなかったのに位置を最後まで進める", "rowid: send ? upto : idle.rowid", "rowid: upto"),
    m(NOTIFY, "stepNotify：時間切れの位置を、新着のない所までにしない", "Math.max(pos.rowid, upto)", "pos.rowid"),
    m(NOTIFY, "stepNotify：時間切れの位置が、待ち行の手前でなく先頭になる", "(items[0].rowid ?? 1) - 1", "(items[0].rowid ?? 1)"),
    m(NOTIFY, "takeEvents：events ファイルが短くなっても最初から読み直さない", "ev.length < from ? 0 : from", "from"),
    m(NOTIFY, "resolvePos：DB の印が違っても位置を続ける", 'if (marker !== null && pos.marker !== "" && pos.marker !== marker)', "if (false)"),
    m(NOTIFY, "resolvePos：印が違うとき、最新でなく元の位置に", "{ pos: { ...pos, rowid: max, marker }", "{ pos: { ...pos, marker }"),
    m(NOTIFY, "resolvePos：位置が最大を越えていても丸めない", "if (pos.rowid > max) pos.rowid = max;", ""),
    // 親の版のずれ
    m(LINK, "coreDrifted：.core が読めないとき、ずれていないと扱う", "cur = realpathSync(opts.link ?? CORE_LINK); } catch { return true; }", "cur = realpathSync(opts.link ?? CORE_LINK); } catch { return false; }"),
    m(LINK, "coreDrifted：自分の版のフォルダが読めないとき、ずれていないと扱う", "mine = realpathSync(opts.root ?? PLUGIN_ROOT); } catch { return true; }", "mine = realpathSync(opts.root ?? PLUGIN_ROOT); } catch { return false; }"),
    // 配送の決着
    m(DELIV, "settle：何度でも呼ぶ（1 回だけの守りを外す）", "if (d.settled || !d.onSettled) return;", "if (!d.onSettled) return;"),
    m(DELIV, "settle：呼び出し側の例外を伝える", "d.onSettled(ok);\n    } catch (e) {\n      this.env.log(`[${this.agent}] 決着の知らせで例外: ${String(e).slice(0, 200)}`);", "d.onSettled(ok);\n    } catch (e) {\n      throw e;"),
    // 新着の見回り（サーバー側）
    m(INBOX, "inbox：届かなくても位置を進める", "if (ok) {\n      deliverFails = 0;", "if (true) {\n      deliverFails = 0;"),
    m(INBOX, "inbox：届かなかったとき見張りの状態も控えない", "if (pos) save({ ...pos, downSince: out.next.downSince, collectorDown: out.next.collectorDown });", ""),
    m(INBOX, "inbox：届かなかったとき位置ごと進める", "if (pos) save({ ...pos, downSince: out.next.downSince, collectorDown: out.next.collectorDown });", "save(out.next);"),
    m(INBOX, "inbox：events を alert-cursor へ写さない", "d.ackEvents(next.events);", ""),
    m(INBOX, "inbox：通ったのに失敗の数え直しをしない", "    failures = 0;\n    resumeAt = 0;\n  };", "  };"),
    m(INBOX, "inbox：間が倍にならない", "first * 2 ** (failures - 1)", "first"),
    m(INBOX, "inbox：間の頭打ちがない", "Math.min(first * 2 ** (failures - 1), max)", "first * 2 ** (failures - 1)"),
    m(INBOX, "inbox：失敗しても間をあけない", "if (d.now() < resumeAt) return;", ""),
    m(INBOX, "inbox：走っている間に次の子を起こす", "        return running;\n      }\n      if (!d.enabled()) {", "      }\n      if (!d.enabled()) {"),
    m(INBOX, "inbox：止めたあとも動く", "      if (stopped) return;\n      // 全エージェント停止中は、子も起こさず届けもしない（起こさない会話へ渡して、決着の上限で ng にしない。位置も進めない）。\n      // 再開した次の見回りから、止めていた間の新着を出す\n      if (d.paused?.()) return;\n      if (running)", "      // 全エージェント停止中は、子も起こさず届けもしない（起こさない会話へ渡して、決着の上限で ng にしない。位置も進めない）。\n      // 再開した次の見回りから、止めていた間の新着を出す\n      if (d.paused?.()) return;\n      if (running)"),
    m(INBOX, "inbox：止めたあとの決着で控えを書く（配送後）", "const ok = await d.deliver(out.text).catch(() => false);\n    if (stopped) return;", "const ok = await d.deliver(out.text).catch(() => false);"),
    m(INBOX, "inbox：停止中でも子を起こす", "      if (d.paused?.()) return;\n      if (running)", "      if (running)"),
    m(INBOX, "inbox：時間切れ（text が空）でも配る", "if (!out.text) {", "if (false) {"),
    m(INBOX, "inbox：子の異常を数えない", "childFails++;\n    d.log(", "d.log("),
    m(INBOX, "inbox：子の [異常] が 2 回目で上がる（3 回の約束）", "if (childFails === limit) d.alerts.raise(CHILD_ALERT", "if (childFails >= limit - 1) d.alerts.raise(CHILD_ALERT"),
    m(INBOX, "inbox：子の [異常] が毎回重なる", "if (childFails === limit) d.alerts.raise(CHILD_ALERT", "if (childFails >= limit) d.alerts.raise(CHILD_ALERT"),
    m(INBOX, "inbox：配送の [異常] を上げない", "if (deliverFails === limit) d.alerts.raise(DELIVER_ALERT", "if (false) d.alerts.raise(DELIVER_ALERT"),
    m(INBOX, "inbox：子が通っても [直った] を出さない", "childFails = 0;\n    d.alerts.resolve(CHILD_ALERT);", "childFails = 0;"),
    m(INBOX, "inbox：配送が通っても [直った] を出さない", "deliverFails = 0;\n      d.alerts.resolve(DELIVER_ALERT);", "deliverFails = 0;"),
    m(INBOX, "inbox：配送が通っても失敗の数を戻さない", "deliverFails = 0;\n      d.alerts.resolve", "d.alerts.resolve"),
    m(INBOX, "inbox：設定がなくても動く", "if (!d.enabled()) {", "if (false) {"),
    // 受信機の親の見回り
    m(RECV, "receiver：.core を張り直す前に起こす", "d.link(); // 居ても居なくても、今の版へ張り直す（古い親が自分で気づいて終わる）", ""),
    m(RECV, "receiver：古い版の親が居ても重ねて起こす", "if (up) {\n        // 古い版", "if (false) {\n        // 古い版"),
    m(RECV, "receiver：古い版の親が居るとき張り直さない", "      try {\n        d.link();", "      if (!up) try {\n        d.link();"),
    m(RECV, "receiver：失敗 3 回の約束が 2 回になる", "if (fails === failLimit) d.alerts.raise(RECEIVER_ALERT", "if (fails === failLimit - 1) d.alerts.raise(RECEIVER_ALERT"),
    m(RECV, "receiver：失敗の [異常] が毎回重なる", "if (fails === failLimit) d.alerts.raise(RECEIVER_ALERT", "if (fails >= failLimit) d.alerts.raise(RECEIVER_ALERT"),
    m(RECV, "receiver：居座りの [異常] を上げない", "if (stale === staleLimit) d.alerts.raise", "if (false) d.alerts.raise"),
    m(RECV, "receiver：居座りの数が 1 回目で上がる", "if (stale === staleLimit) d.alerts.raise", "if (stale >= 1) d.alerts.raise"),
    m(RECV, "receiver：今の版の親が来ても [直った] を出さない", "stale = 0;\n        d.alerts.resolve(RECEIVER_ALERT);", "stale = 0;"),
    m(RECV, "receiver：今の版の親が来ても失敗を数え直さない", "launched = false;\n        fails = 0;", "launched = false;"),
    m(RECV, "receiver：起こしたのに居ないことを失敗にしない", 'failed("起こしたのに次の見回りで居ない");', ""),
    m(RECV, "receiver：pid が取れなくても成功にする", 'if (!r.pid) return failed("起こした pid が取れない");', ""),
    m(RECV, "receiver：設定がなくても動く", "if (!d.enabled()) {", "if (false) {"),
  ],
};
