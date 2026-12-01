// 失敗したターンの原因（使用量の上限・ログイン切れ）を、[異常]・[直った]（app/alerts.ts）につなぐ。文は実行体が書いて渡す（ここは Claude の言葉を持たない）。
// 上げる：原因の付いた失敗（中断・原因の無い失敗では何もしない）。key は <実行体>:limit:<範囲> と <実行体>:auth。範囲ごとに 1 つなので、同じ範囲の失敗は直るまで 1 回だけ通知する。
// 閉じる：成功したターンが「使えると分かった」範囲（clears）と、ログイン切れ。別のモデル・別の実行体の成功では、その範囲のものしか閉じない
// 通知：使用量の上限は、業務外に画面の通知を出さない（夜に知っても打つ手がなく、朝に戻ることが多い）。ログイン切れは業務外も出す
import type { AlertOpts } from "./alerts.ts";
import type { RuntimeEvent } from "../core/ports.ts";

export type TurnAlerts = { raise(key: string, msg: string, o?: AlertOpts): boolean; resolve(key: string, msg?: string, o?: AlertOpts): boolean };
type TurnEnd = Extract<RuntimeEvent, { t: "turnEnd" }>;

const QUIET: AlertOpts = { quietOffHours: true };
const UNKNOWN = "unknown";

export const limitKey = (runtime: string, scope?: string) => `${runtime}:limit:${scope ?? UNKNOWN}`;
export const authKey = (runtime: string) => `${runtime}:auth`;

// ターンが終わるたびに呼ぶ（core/delivery.ts の env.onTurnCause）
export function turnCauseHandler(alerts: TurnAlerts) {
  return (runtime: string, e: TurnEnd): void => {
    if (e.ok) {
      for (const scope of e.clears ?? []) alerts.resolve(limitKey(runtime, scope), e.backText?.limit, QUIET);
      alerts.resolve(authKey(runtime), e.backText?.auth); // 成功したなら、ログインできている
      return;
    }
    if (e.interrupted || !e.cause) return; // 中断・原因の無い失敗では何もしない
    if (e.cause.kind === "limit") alerts.raise(limitKey(runtime, e.cause.scope), e.cause.text, QUIET);
    else alerts.raise(authKey(runtime), e.cause.text);
  };
}
