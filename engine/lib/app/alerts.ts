// [異常]・[直った] の通り道。子・受信機・表の読み込みなどが「続けて失敗した」「戻った」を、同じ口で伝える。
// 3 つに出す：秘書への知らせ（notify）・画面の通知（push）・hisho status の一覧（file に控える。status は別のプロセスなので、サーバーが書いて status が読む）。
// 同じ key を、直るまで 2 回上げない（上げたまま起動し直しても、控えがあるので重ねない）。直ったときだけ [直った] を出す
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

export type Alert = { key: string; msg: string; since: string };

export interface AlertDeps {
  file: string; // 上げているものの控え（data/alerts.json）
  notify(body: string): void; // 秘書への知らせ
  push(n: { title: string; body: string; tag: string; urgency: "normal" | "high" }): void; // 画面の通知
  now(): number;
  working?(): boolean; // 今が業務中か（無ければ常に業務中）。raise・resolve の quietOffHours を付けたものは、業務外のとき画面の通知を出さない
  log(s: string): void;
}
// quietOffHours：業務外は画面の通知（push）を出さない。控え（alerts.json・status）・ログ・秘書への知らせは変わらない。鳴らさなかった分を朝に出し直すことはしない
export type AlertOpts = { quietOffHours?: boolean };

// 控えを読む（無い・壊れていれば空。status が使う）
export function readAlerts(file: string): Alert[] {
  try {
    const j = JSON.parse(readFileSync(file, "utf8"));
    return Array.isArray(j) ? j.filter((a) => a && typeof a.key === "string" && typeof a.msg === "string") : [];
  } catch {
    return [];
  }
}

export function createAlerts(d: AlertDeps) {
  let cache: Alert[] | null = null;
  const load = () => (cache ??= readAlerts(d.file));
  const store = (list: Alert[]) => {
    cache = list;
    try {
      mkdirSync(dirname(d.file), { recursive: true });
      writeFileSync(d.file, JSON.stringify(list, null, 1));
    } catch (e) {
      d.log(`[異常] 控えを書けなかった: ${String(e).slice(0, 120)}`);
    }
  };
  const tell = (head: string, key: string, msg: string, urgency: "normal" | "high", o?: AlertOpts) => {
    const text = `${head} ${msg}`;
    d.log(text);
    d.notify(text);
    if (o?.quietOffHours && d.working && !d.working()) return;
    d.push({ title: head, body: msg.slice(0, 160), tag: `alert-${key}`, urgency });
  };
  return {
    // 上げる。新しく上げたときだけ true（上げたままの key は何もしない）
    raise(key: string, msg: string, o?: AlertOpts): boolean {
      const list = load();
      if (list.some((a) => a.key === key)) return false;
      store([...list, { key, msg, since: new Date(d.now()).toISOString() }]);
      tell("[異常]", key, msg, "high", o);
      return true;
    },
    // 下げる。上げていたときだけ true（msg を省くと、上げたときの文）
    resolve(key: string, msg?: string, o?: AlertOpts): boolean {
      const list = load();
      const was = list.find((a) => a.key === key);
      if (!was) return false;
      store(list.filter((a) => a.key !== key));
      tell("[直った]", key, msg ?? was.msg, "normal", o);
      return true;
    },
    list: (): Alert[] => [...load()],
  };
}
