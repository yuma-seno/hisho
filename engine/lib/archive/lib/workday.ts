// 平日の昼（9〜18 時・土日と祝日・ユーザーの休み・年末年始を除く）か。
// 休みの読み方は、リマインド（lib/remind/offdays.ts）と同じ形。層は archive だけを読む決まりなので、コードは写して持ち、祝日の一覧だけはリマインドの 1 つ（lib/remind/holidays.json）を読む（二重に持たない。年が替わるときの直しも 1 か所）：
//   祝日は lib/remind/holidays.json、
//   ユーザーの休みは時計の家の offdays.json（環境変数 CLOCK_HOME → %LOCALAPPDATA%\hisho\clock、Windows 以外は $XDG_DATA_HOME/hisho/clock か ~/.local/share/hisho/clock）。
//   どちらも [{"date":"YYYY-MM-DD","why":"理由"}]。ファイルが無い・読めない・形の違う行は、黙って無いことにする（土日だけで動く）
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { readFileSync } from "node:fs";

// リマインド（remind/offdays.ts）と同じ形にそろえてある。OS の分岐がここにあるのは、archive が archive だけを読む決まりのため（lib/os は使わない）
export function clockHome(env: Record<string, string | undefined> = process.env, platform: string = process.platform): string {
  if (env.CLOCK_HOME) return resolve(env.CLOCK_HOME);
  if (platform === "win32") return join(env.LOCALAPPDATA || join(homedir(), "AppData", "Local"), "hisho", "clock");
  return join(env.XDG_DATA_HOME || join(homedir(), ".local", "share"), "hisho", "clock");
}
export const HOLIDAYS_FILE = join(import.meta.dir, "..", "..", "remind", "holidays.json"); // 祝日の一覧（リマインドと共通の 1 つ）
export const OFF_FILES = (): string[] => [HOLIDAYS_FILE, join(clockHome(), "offdays.json")];
// 休みの日（祝日とユーザーの休み）の「YYYY-MM-DD」。呼ぶたびに読み直す
export function offDays(files: string[] = OFF_FILES()): Set<string> {
  const off = new Set<string>();
  for (const f of files) {
    let rows: unknown;
    try {
      rows = JSON.parse(readFileSync(f, "utf8").replace(/^\uFEFF/, "")); // BOM 付き（メモ帳などで保存した）も読む。remind/offdays.ts と同じ
    } catch {
      continue;
    }
    if (Array.isArray(rows)) for (const r of rows) if (typeof r?.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r.date)) off.add(r.date);
  }
  return off;
}

// 日本時間で見る（PC や試験の時計の地域に左右されないように）
const jst = (ms: number) => new Date(ms + 9 * 3600_000);
const ymd = (d: Date) => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;

const H = 3600_000;
// 土日・祝日とユーザーの休み（off）・年末年始（12/29〜1/3。祝日の一覧にない）
const isOff = (day: Date, off: Set<string>) => {
  const m = day.getUTCMonth() + 1, d = day.getUTCDate();
  return day.getUTCDay() === 0 || day.getUTCDay() === 6 || off.has(ymd(day)) || (m === 12 && d >= 29) || (m === 1 && d <= 3);
};
// from〜to のうち、平日の昼（9〜18 時）に当たる長さ（ミリ秒）。夜と休みは数えない（長く新着がないかを測る）
export function workMsBetween(from: number, to: number, off: Set<string> = offDays()): number {
  from = Math.max(from, to - 60 * 24 * H);
  let sum = 0;
  for (let d = from - (((from + 9 * H) % (24 * H)) + 24 * H) % (24 * H); d < to; d += 24 * H) {
    const day = jst(d); // 日本時間のその日の 0 時
    if (isOff(day, off)) continue;
    const a = Math.max(from, d + 9 * H), b = Math.min(to, d + 18 * H);
    if (b > a) sum += b - a;
  }
  return sum;
}

// その日（日本時間）が平日か（土日・祝日・休みでない）。取り込み口が「平日だけ数える」ときに使う
export const isWorkday = (now: number, off: Set<string> = offDays()): boolean => !isOff(jst(now), off);

export function isWorkHours(now = Date.now(), off: Set<string> = offDays()): boolean {
  const d = jst(now);
  if (isOff(d, off)) return false;
  return d.getUTCHours() >= 9 && d.getUTCHours() < 18;
}
