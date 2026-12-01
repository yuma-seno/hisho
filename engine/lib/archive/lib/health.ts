// 生存確認：収集役が回っているか、読む先ごとに最後に読めたのはいつか、秘書に送れていない異常があるか、待ち受けが生きているか
import { WATCH_PATH, type SourceKey } from "./paths.ts";
import type { Source, SourceAlerts, SourceStatus } from "./source.ts";
import { ackedCount, readEvents, readJson, readStatus } from "./state.ts";
import { alive } from "./lock.ts";
import { workMsBetween } from "./workday.ts";

const MIN = 60_000;
// 最後に読めてからこれ以上たったら「止まっている」は、読む先ごとの Source.staleMs（例：間隔の 5 倍、少なくとも 10 分）
export const COLLECTOR_STALE_MS = 5 * MIN;
// 収集役の状態が古いか。busy_until（DB を開く間の上限）の前なら、古くても止まっているとみなさない
export const collectorStale = (st: { updated_at: number; busy_until?: number }, now: number) => now - st.updated_at > COLLECTOR_STALE_MS && !(st.busy_until !== undefined && now < st.busy_until);

// 4 段目：独立した確かめ先がない読む先で、読めているのに平日の昼に長く新着がなければ疑う（新着が来れば閉じる）
// 測るのは最後に読めた時刻まで（読めなかった回の時間は新着がないことに数えない。スリープ明けで知らせない）
export function checkQuiet(alerts: SourceAlerts, src: Pick<Source, "label" | "quietWorkHours">, st: SourceStatus, off?: Set<string>) {
  const hours = src.quietWorkHours;
  if (!hours || !st.last_ok || !st.last_arrival) return;
  const w = workMsBetween(st.last_arrival, st.last_ok, off);
  if (w > hours * 60 * MIN)
    alerts.open("quiet", `${src.label}：平日の昼に ${Math.round(w / (60 * MIN))} 時間、新着がない（最後の発言 ${new Date(st.last_arrival).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" })}）。ユーザーに${src.label}の画面で新着がないかを見てもらう`);
  else alerts.close("quiet");
}

export type Health = {
  ok: boolean;
  line: string;
  stalled: { source: SourceKey | "collector"; min: number }[];
  unsent: number;
  watcher: boolean;
};

const hhmm = (ms: number) => (ms ? new Date(ms).toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Tokyo" }) : "なし");

// 読む先から使うのは、名前・止まっているとみなす長さ・件数の添え書きだけ
export type HealthSource = Pick<Source, "key" | "label" | "staleMs" | "summary">;

export function health(sources: HealthSource[], now = Date.now()): Health {
  const st = readStatus();
  const unsent = Math.max(0, readEvents().length - ackedCount());
  const w = readJson<{ pid: number; at: number }>(WATCH_PATH);
  const watcher = !!w && now - w.at < 3 * MIN && alive(w.pid);
  const stalled: Health["stalled"] = [];
  const bad: string[] = [];
  const good: string[] = [];
  if (!st) {
    stalled.push({ source: "collector", min: -1 });
    bad.push("収集役の状態がない（一度も動いていない）");
  } else {
    const cAge = now - st.updated_at;
    if (collectorStale(st, now) || !alive(st.pid)) {
      stalled.push({ source: "collector", min: Math.round(cAge / MIN) });
      bad.push(`収集役 ${Math.round(cAge / MIN)} 分（最後 ${hhmm(st.updated_at)}${alive(st.pid) ? "" : "・プロセスなし"}）`);
    }
    for (const src of sources) {
      const t = src.key;
      const ts = st.sources[t];
      const label = src.label;
      const last = ts?.last_ok ?? 0;
      if (ts?.login_required) bad.push(`${label} サインイン切れ（最後 ${hhmm(last)}）`);
      else if (!last || now - last > src.staleMs) {
        stalled.push({ source: t, min: last ? Math.round((now - last) / MIN) : -1 });
        bad.push(`${label} ${last ? `${Math.round((now - last) / MIN)} 分` : "まだ読めていない"}（最後 ${hhmm(last)}）`);
      } else {
        good.push(`${label} 最後 ${hhmm(last)}（${src.summary(ts!)}）`);
      }
    }
  }
  const extra: string[] = [];
  const openKinds = st ? Object.keys(st.open) : [];
  if (openKinds.length) extra.push(`開いている異常 ${openKinds.length} 件（${openKinds.join("・")}）`);
  if (unsent) extra.push(`秘書に未送の異常 ${unsent} 件`);
  if (!watcher) extra.push("待ち受け（notify）なし");
  const ok = bad.length === 0 && !unsent && !openKinds.length && watcher;
  // 収集は回っていても、未送・開いている異常・待ち受けなしがあれば「正常」とは書かない
  const head = bad.length ? `止まっている：${bad.join("・")}` : `${ok ? "正常" : "要確認"}：${good.join("・")}`;
  return { ok, line: [head, ...extra].join("／"), stalled, unsent, watcher };
}
