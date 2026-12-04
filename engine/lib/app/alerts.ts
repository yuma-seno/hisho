// [異常]・[直った] の通り道。子・受信機・表の読み込みなどが「続けて失敗した」「戻った」を、同じ口で伝える。
// 3 つに出す：秘書への知らせ（notify）・画面の通知（push）・hisho status の一覧（file に控える。status は別のプロセスなので、サーバーが書いて status が読む）。
// 同じ key を、直るまで 2 回上げない（上げたまま起動し直しても、控えがあるので重ねない）。直ったときだけ [直った] を出す
// quiet（黙る）：同じ事象が「成功で解けて、次の失敗でまた上がる」を繰り返すと、上げ直すたびに鳴ってしまう。
// 事象の単位（group）ごとに「いつまで黙るか」を控え、その間の上げ下げはログと控えだけにして、秘書への知らせと画面の通知を出さない。事象の最初の 1 回だけ鳴る
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// 控えの 1 行。上げている [異常]（msg を持つ）か、quiet の控え（quiet。msg を持たないので status には出ない）のどちらか
export type Alert = { key: string; msg: string; since: string; quietUntil?: string }; // quietUntil：この時刻まで、この [異常] の通知を止めている（status が読む）
type Quiet = { quiet: string; until: string }; // group ごとの quiet の期限（ISO）
type Row = Alert | Quiet;
const isAlert = (r: Row): r is Alert => typeof (r as Alert).key === "string" && typeof (r as Alert).msg === "string";

export interface AlertDeps {
  file: string; // 上げているものの控え（data/alerts.json）
  notify(body: string): void; // 秘書への知らせ
  push(n: { title: string; body: string; tag: string; urgency: "normal" | "high" }): void; // 画面の通知
  now(): number;
  working?(): boolean; // 今が業務中か（無ければ常に業務中）。raise・resolve の quietOffHours を付けたものは、業務外のとき画面の通知を出さない
  log(s: string): void;
}
// quietOffHours：業務外は画面の通知（push）を出さない。控え（alerts.json・status）・ログ・秘書への知らせは変わらない。鳴らさなかった分を朝に出し直すことはしない
// quiet：group の quiet の期限まで、秘書への知らせと画面の通知を出さない（事象の最初の 1 回だけ鳴る）。下げるときは until を渡さない（期限は上げたときのもの）
export type AlertOpts = { quietOffHours?: boolean; quiet?: { group: string; until?: number } };

function readRows(file: string): Row[] {
  try {
    const j = JSON.parse(readFileSync(file, "utf8"));
    return Array.isArray(j) ? j.filter((r) => r && typeof r === "object") : [];
  } catch {
    return [];
  }
}

// 控えを読む（無い・壊れていれば空。status が使う）
export function readAlerts(file: string): Alert[] {
  return readRows(file).filter(isAlert);
}

export function createAlerts(d: AlertDeps) {
  let cache: Row[] | null = null;
  const load = () => (cache ??= readRows(d.file));
  // 期限の過ぎた quiet の控えは捨てる（次の上げ下げは、新しい事象として鳴る）
  const fresh = (rows: Row[]) => rows.filter((r) => isAlert(r) || Date.parse(r.until) > d.now());
  const store = (list: Row[]) => {
    cache = list;
    try {
      mkdirSync(dirname(d.file), { recursive: true });
      writeFileSync(d.file, JSON.stringify(list, null, 1));
    } catch (e) {
      d.log(`[異常] 控えを書けなかった: ${String(e).slice(0, 120)}`);
    }
  };
  const quietOf = (rows: Row[], o?: AlertOpts) => (o?.quiet ? rows.find((r): r is Quiet => !isAlert(r) && r.quiet === o.quiet!.group) : undefined);
  const tell = (head: string, key: string, msg: string, urgency: "normal" | "high", o: AlertOpts | undefined, silenced: boolean) => {
    const text = `${head} ${msg}`;
    d.log(text);
    if (silenced) return; // quiet の間は、秘書への知らせも画面の通知も出さない（控えとログだけ残す）
    d.notify(text);
    if (o?.quietOffHours && d.working && !d.working()) return;
    d.push({ title: head, body: msg.slice(0, 160), tag: `alert-${key}`, urgency });
  };
  return {
    // 上げる。新しく上げたときだけ true（上げたままの key は何もしない）
    raise(key: string, msg: string, o?: AlertOpts): boolean {
      const list = fresh(load());
      if (list.some((a) => isAlert(a) && a.key === key)) return false;
      const was = quietOf(list, o);
      // 同じ事象の間に別の範囲が来たら、いちばん遅い戻る時刻まで黙る（事象の期限は延びるだけで縮まない）
      const until = Math.max(o?.quiet?.until ?? 0, was ? Date.parse(was.until) : 0);
      const iso = until > d.now() ? new Date(until).toISOString() : undefined;
      const row: Alert = { key, msg, since: new Date(d.now()).toISOString(), ...(iso ? { quietUntil: iso } : {}) };
      const note: Quiet[] = o?.quiet && iso ? [{ quiet: o.quiet.group, until: iso }] : [];
      store([...list.filter((r) => r !== was), row, ...note]);
      tell("[異常]", key, msg, "high", o, !!was);
      return true;
    },
    // 下げる。上げていたときだけ true（msg を省くと、上げたときの文）
    resolve(key: string, msg?: string, o?: AlertOpts): boolean {
      const list = fresh(load());
      const was = list.find((a): a is Alert => isAlert(a) && a.key === key);
      if (!was) return false;
      const silenced = !!quietOf(list, o);
      store(list.filter((a) => a !== was)); // quiet の期限は残す（解けて上げ直すたびに鳴らないように）
      tell("[直った]", key, msg ?? was.msg, "normal", o, silenced);
      return true;
    },
    list: (): Alert[] => load().filter(isAlert),
    now: (): number => d.now(),
  };
}
