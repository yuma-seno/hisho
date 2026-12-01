// 使用量の上限・ログイン切れの通知の文（Claude 専用の言葉。核・app は文を持たず、turn-cause.ts がここで作った文を turnEnd に載せて渡す）
export const AUTH_TEXT = "Claude のログインが切れています。PC で claude を開いてログインし直してください";
export const BACK_TEXT = { limit: "Claude の使用量の上限が解けました", auth: "Claude にログインできるようになりました" };

const pad = (n: number) => String(n).padStart(2, "0");
// 戻る時刻：エポック秒を、この PC の時刻で HH:MM にする（日本時間に決めない）。今日でなければ「12/3 12:00」（月/日、0 埋めなし）
export function resetAt(epochSec: number, now = Date.now()): string {
  const d = new Date(epochSec * 1000);
  const t = new Date(now);
  const hm = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const today = d.getFullYear() === t.getFullYear() && d.getMonth() === t.getMonth() && d.getDate() === t.getDate();
  return today ? hm : `${d.getMonth() + 1}/${d.getDate()} ${hm}`;
}
// 範囲に含まれるモデル名（モデルごとの上限のときだけ。アカウント共通の範囲は無し）
export function modelName(scope?: string): string {
  const m = /(opus|sonnet|haiku)/i.exec(scope ?? "");
  return m ? m[1][0].toUpperCase() + m[1].slice(1).toLowerCase() : "";
}
// 上限の文。モデルごとの上限ならモデル名を添える。時刻は resetsAt が返ったときだけ
export function limitText(scope: string | undefined, resetsAt: number | undefined, now = Date.now()): string {
  const name = modelName(scope);
  const head = `Claude の使用量の上限です${name ? `（${name}）` : ""}`;
  return typeof resetsAt === "number" && Number.isFinite(resetsAt) ? `${head}。${resetAt(resetsAt, now)} ごろ戻ります` : head;
}
