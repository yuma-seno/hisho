// 道具（remind_*・offday_*）の中身。表の読み書きだけで、誰が呼べるか・宛先がいるかは、呼ぶ側（core/tools.ts）が決める。
// 書き込みの前に全項目を確かめ、不正なら投げて何も保存しない。読めない表には書かない（理由を出す）
import { basename } from "node:path";
import { checkAt, fmtNow, label, lazyOff, listLine, nextOccurrence, occurrence, parseAt, parseRule, ruleText } from "./rule.ts";
import { readOffRows, writeOffRows, type Off } from "./offdays.ts";
import { add, AGENT_NAME, type Clock, destOf, loadChecked, type Loaded, type Reminders, realClock, save, SECRETARY, why } from "./store.ts";

export type RemindEnv = {
  file: string; // reminders.json
  offFile: string; // offdays.json（ユーザーの休み）
  now: () => number;
  makeIsOff?: () => (ymd: string) => boolean;
  clock?: Clock;
};

// 読めない表の断り。新しい版の表は、直すものも消すものも無い（消す・書き換えると、上げたあとの新しい版のリマインドが失われる）
const refusal = (env: RemindEnv, l: Loaded) =>
  new Error(l.newer ? `${basename(env.file)} は新しい版のエンジンが書いたもの（version ${l.newer}）なので変えられない。消さず・書き換えず、エンジンを上げる` : `${basename(env.file)} が読めない：${l.error}。直すか、消してから`);

// 読んで、直して、書く。読めない・書けないときは理由を投げる
function edit<T>(env: RemindEnv, fn: (data: Reminders) => { next: Reminders; out: T }): T {
  const loaded = loadChecked(env.file, undefined, env.clock);
  if (loaded.error) throw refusal(env, loaded);
  const { data } = loaded;
  const r = fn(data);
  if (r.next === data) return r.out; // 変えないなら書かない
  try {
    save(r.next, env.file, env.now(), env.clock ?? realClock);
  } catch (e) {
    throw new Error(`書けない：${why(e)}`);
  }
  return r.out;
}
const readTable = (env: RemindEnv) => {
  const loaded = loadChecked(env.file, undefined, env.clock);
  if (loaded.error && loaded.readable) return loaded.readable; // 新しい版の形：一覧は読める（書く側の edit は断る）
  if (loaded.error) throw refusal(env, loaded);
  return loaded.data;
};

// 文の空白の詰め方（連続する空白・改行・全角空白を半角 1 つに、前後を削る）。remindAdd が保存する形。表の文（見直しのスキル）がこの形のままかを試験で確かめるのにも使う
export const normText = (s: string): string => s.replace(/\s+/g, " ").trim();

// 足す。at（日本時間の「YYYY-MM-DD HH:MM」。「8:05」でもよい）か every（くり返しの規則）のどちらか 1 つ。to は宛先のエージェント名。
// skipQuiet は、新着も期限もない回に届けない（変化がなければ飛ばす）。飛ばすと 1 回きりは届かなくなるので、every のときだけ通す
export function remindAdd(env: RemindEnv, a: { to: string; at?: string; every?: string; text: string; skipQuiet?: boolean }): string {
  const text = normText(a.text);
  if (!AGENT_NAME.test(a.to)) throw new Error(`宛先の名前がエージェント名ではない（${a.to}）`);
  if ((a.at === undefined) === (a.every === undefined)) throw new Error("at（時刻）か every（くり返しの規則）のどちらか 1 つだけを書く");
  if (!text) throw new Error('文が無い。例：text "t114：〜を確かめる"');
  if (a.skipQuiet && a.every === undefined) throw new Error("1 回きりのリマインドには skipQuiet（変化がなければ飛ばす）を付けられない（新着も期限もない回に飛ばすと、届かないまま消える）。付けるのは every のくり返しにだけ");
  const t0 = env.now();
  if (a.every !== undefined) {
    const rule = parseRule(a.every);
    if (typeof rule === "string") throw new Error(rule);
    const first = nextOccurrence(rule, new Date(t0), (env.makeIsOff ?? lazyOff)());
    if (!first) throw new Error(`次の回が見つからない（${a.every}。該当する日が無くなっていないか）`);
    return listLine(edit(env, (d) => { const r = add(d, fmtNow(first.getTime()), text, t0, ruleText(rule), a.to, a.skipQuiet); return { next: r.data, out: r.item }; }), undefined, t0) + dest(a.to);
  }
  const norm = a.at!.replace(/^(\d{4}-\d{2}-\d{2}) (\d):/, "$1 0$2:"); // 「8:05」も受け付ける（表には「08:05」で入れる）
  const c = checkAt(norm, t0);
  if (!c.ok) throw new Error(c.why);
  return label(edit(env, (d) => { const r = add(d, norm, text, t0, undefined, a.to); return { next: r.data, out: r.item }; })) + dest(a.to);
}
const dest = (to: string) => (to === SECRETARY ? "" : `（宛先 ${to}）`);

// 一覧（まだ鳴っていないもの。all で鳴ったものも）。to を渡すと、その宛先の分だけ
export function remindList(env: RemindEnv, a: { all?: boolean; to?: string }): string {
  const data = readTable(env);
  const off = (env.makeIsOff ?? lazyOff)();
  const key = (r: Reminders["items"][number]) => parseAt(occurrence(r, off) ?? r.at)!; // くり返しは、数え直した次の回の順（次の回が無いものは控えの at）
  const items = data.items.filter((r) => (a.all || !r.firedAt) && (a.to === undefined || destOf(r) === a.to)).sort((x, y) => key(x) - key(y));
  if (!items.length) return a.all ? "リマインドはありません" : "鳴っていないリマインドはありません";
  return items.map((r) => listLine(r, off, env.now()) + (a.to === undefined ? dest(destOf(r)) : "")).join("\n");
}

// 取り消す。to を渡すと、その宛先のものだけ（ほかの宛先のものは「無い」と答える）
export function remindRm(env: RemindEnv, id: string, to?: string): string {
  const gone = edit(env, (data) => {
    const g = data.items.find((r) => r.id === id && (to === undefined || destOf(r) === to));
    if (!g) throw new Error(`${id} というリマインドは無い（remind_list で確かめる）`);
    return { next: { ...data, items: data.items.filter((r) => r.id !== id) }, out: g };
  });
  return gone.every ? `${gone.id} ${gone.every} を消した（くり返しは、次の回からすべて止まる）` : `${label(gone)} を消した`;
}

// エージェントをしまったときに、その宛先の分を全部消す。消したもの（鳴ったものも）を返す
export function remindDropFor(env: RemindEnv, agent: string): Reminders["items"] {
  return edit(env, (data) => {
    const rows = data.items.filter((r) => destOf(r) === agent);
    return { next: rows.length ? { ...data, items: data.items.filter((r) => destOf(r) !== agent) } : data, out: rows };
  });
}

// エージェントをしまったときの掃除（サーバーの removed から）：宛先の分を消し、まだ鳴っていなかったものがあれば、秘書へ 1 回知らせる（tell）。
// 表が読めない・書けないときは、消せなかったことをログに残す（しまう操作は止めない）
export function dropForRetired(env: RemindEnv, agent: string, tell: (text: string) => void, log: (s: string) => void): void {
  try {
    const rows = remindDropFor(env, agent);
    if (rows.length) log(`[リマインド] ${agent} をしまったので、宛てのリマインドを消した：${rows.map((r) => r.id).join("・")}`);
    const open = rows.filter((r) => !r.firedAt);
    if (open.length) tell(`${agent} をしまったので、宛てのリマインドを消した：\n${open.map((r) => `${label(r)}：${r.text}`).join("\n")}`);
  } catch (e) {
    log(`[リマインド] ${agent} 宛てを消せなかった（表が読めない・書けない）: ${String(e).slice(0, 160)}`);
  }
}

// ---------- 休みの日（ユーザーの休み。offdays.json）----------
const readRows = (env: RemindEnv): Off[] => {
  try {
    return readOffRows(env.offFile);
  } catch (e) {
    throw new Error(`${basename(env.offFile)} が読めない：${why(e)}`);
  }
};
const checkDate = (date: string) => {
  if (parseAt(`${date} 00:00`) === null) throw new Error(`日付は実際にある日の YYYY-MM-DD で（${date}）。例：2026-12-29`);
};
export function offdayList(env: RemindEnv): string {
  const rows = readRows(env);
  return rows.length ? rows.map((r) => `${r.date}${r.why ? `  ${r.why}` : ""}`).join("\n") : "（登録なし）";
}
export function offdayAdd(env: RemindEnv, date: string, reason: string): string {
  checkDate(date);
  const rows = readRows(env);
  writeOffRows(env.offFile, [...rows.filter((r) => r.date !== date), { date, why: reason.replace(/\s+/g, " ").trim() }]);
  return `${date} を休みにした（土日・年末年始・祝日はもとから休み）`;
}
export function offdayRm(env: RemindEnv, date: string): string {
  checkDate(date);
  const rows = readRows(env);
  if (!rows.some((r) => r.date === date)) throw new Error(`${date} は登録されていない`);
  writeOffRows(env.offFile, rows.filter((r) => r.date !== date));
  return `${date} を休みから外した`;
}
