// 休みの日の読み書き。休みは、土日・年末年始（12/29〜1/3）・祝日（この隣の holidays.json。版と一緒に新しくなる）・ユーザーの休み（時計の家の offdays.json）。
// どちらのファイルも [{"date":"YYYY-MM-DD","why":"理由"}]。読む（offDays）ときは、無い・読めない・形の違う行を黙って無いことにする（土日だけで動く）。
// 書く（offdayAdd・offdayRm）ときは、読めないファイルを上書きしない。暦は日本時間
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { clockHome } from "../os/app-home.ts";

export type Off = { date: string; why: string };
export const YMD = /^\d{4}-\d{2}-\d{2}$/;
export const HOLIDAYS_FILE = join(import.meta.dir, "holidays.json");
export const offdaysFile = () => join(clockHome(), "offdays.json");
export const offFiles = () => [HOLIDAYS_FILE, offdaysFile()];

// 1 つのファイルの休みの日。無ければ空。JSON として読めない・配列でなければ投げる。形の違う行は読み飛ばす
export function readOffRows(file: string): Off[] {
  let text: string;
  try {
    text = readFileSync(file, "utf8");
  } catch (e: any) {
    if (e?.code === "ENOENT") return [];
    throw e;
  }
  const rows = JSON.parse(text.replace(/^\uFEFF/, ""));
  if (!Array.isArray(rows)) throw new Error(`${file} の形が違う（配列ではない）`);
  return rows.filter((r) => typeof r?.date === "string" && YMD.test(r.date)).map((r) => ({ date: r.date, why: typeof r.why === "string" ? r.why : "" }));
}
// 休みの日（祝日とユーザーの休み）の「YYYY-MM-DD」。読めないファイルは無いことにする
export function offDays(files: string[] = offFiles()): Set<string> {
  const off = new Set<string>();
  for (const f of files)
    try {
      for (const r of readOffRows(f)) off.add(r.date);
    } catch {}
  return off;
}
// 日付の順に、一時ファイル → 置き換えで書く
export function writeOffRows(file: string, rows: Off[]) {
  mkdirSync(dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  writeFileSync(tmp, JSON.stringify([...rows].sort((a, b) => a.date.localeCompare(b.date)), null, 2) + "\n");
  renameSync(tmp, file);
}

// 「YYYY-MM-DD」の日が土日か（暦だけで決まる）
export function isWeekend(ymd: string): boolean {
  const [y, m, d] = ymd.split("-").map(Number);
  const w = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return w === 0 || w === 6;
}
// 年末年始（12/29〜1/3）か
export function isYearEnd(ymd: string): boolean {
  const md = ymd.slice(5);
  return md >= "12-29" || md <= "01-03";
}
// 休みの日か（土日・年末年始・祝日・ユーザーの休み）。off は offDays() の結果（1 日ごとに読み直さないよう、必ず渡す）
export const isOffDate = (ymd: string, off: Set<string>): boolean => isWeekend(ymd) || isYearEnd(ymd) || off.has(ymd);
