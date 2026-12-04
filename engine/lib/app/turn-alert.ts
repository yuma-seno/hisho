// 失敗したターンの原因（使用量の上限・ログイン切れ）を、[異常]・[直った]（app/alerts.ts）につなぐ。文は実行体が書いて渡す（ここは Claude の言葉を持たない）。
// 上げる：原因の付いた失敗（中断・原因の無い失敗では何もしない）。key は <実行体>:limit:<範囲> と <実行体>:auth。範囲ごとに 1 つなので、同じ範囲の失敗は直るまで 1 回だけ通知する。
// 閉じる：成功したターンが「使えると分かった」範囲（clears）と、ログイン切れ。別のモデル・別の実行体の成功では、その範囲のものしか閉じない
// quiet：使用量の上限は、上限の間ずっと会話が起こされて失敗し、別のエージェントの成功で解けては上げ直す。範囲が変わっても同じ事象なので、<実行体>:limit でまとめて、戻る時刻まで 1 回しか鳴らさない
// 通知：使用量の上限は、業務外に画面の通知を出さない（夜に知っても打つ手がなく、朝に戻ることが多い）。ログイン切れは業務外も出す
import type { AlertOpts } from "./alerts.ts";
import type { RuntimeEvent } from "../core/ports.ts";

export type TurnAlerts = { raise(key: string, msg: string, o?: AlertOpts): boolean; resolve(key: string, msg?: string, o?: AlertOpts): boolean; now(): number };
type TurnEnd = Extract<RuntimeEvent, { t: "turnEnd" }>;

const UNKNOWN = "unknown";
const FIVE_HOURS = 5 * 60 * 60 * 1000; // 戻る時刻が分からない失敗を黙らせる長さ（five_hour の窓の長さ）

export const limitKey = (runtime: string, scope?: string) => `${runtime}:limit:${scope ?? UNKNOWN}`;
export const authKey = (runtime: string) => `${runtime}:auth`;
export const limitEpisode = (runtime: string) => `${runtime}:limit`; // 範囲が違っても同じ上限として quiet を共有する単位

// quiet の期限：戻る時刻（エポック秒）がまだ先ならそこまで、分からない・もう過ぎていれば 5 時間。
// 過ぎた時刻は、上限の間ずっと残る会話の状態（turn-cause.ts の rejected）に残っていた古い値で、今の窓のものではない
const quietUntil = (resetsAt: number | undefined, now: number) => (resetsAt !== undefined && resetsAt * 1000 > now ? resetsAt * 1000 : now + FIVE_HOURS);

// ターンが終わるたびに呼ぶ（core/delivery.ts の env.onTurnCause）
export function turnCauseHandler(alerts: TurnAlerts) {
  return (runtime: string, e: TurnEnd): void => {
    const quiet = { group: limitEpisode(runtime) };
    if (e.ok) {
      for (const scope of e.clears ?? []) alerts.resolve(limitKey(runtime, scope), e.backText?.limit, { quietOffHours: true, quiet });
      alerts.resolve(authKey(runtime), e.backText?.auth); // 成功したなら、ログインできている
      return;
    }
    if (e.interrupted || !e.cause) return; // 中断・原因の無い失敗では何もしない
    if (e.cause.kind === "limit") alerts.raise(limitKey(runtime, e.cause.scope), e.cause.text, { quietOffHours: true, quiet: { ...quiet, until: quietUntil(e.cause.resetsAt, alerts.now()) } });
    else alerts.raise(authKey(runtime), e.cause.text);
  };
}
