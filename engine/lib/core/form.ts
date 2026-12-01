// データの形の番号（version）の共通の決まり。置き場所ごとに、読んだ番号を今のコードが知る番号と比べて、そのまま読む・移す・読み取り専用で起きる、を分ける。
// 無い番号は 1（番号を書く前の形）。整数でないもの（文字・小数）は、何の形か分からないので newer（触らない）。
// 新しい版で欄の意味を変えるときは、必ず番号を上げる（古い版は知らない欄を残すだけで、意味の変わったことには気づけない）。
import { copyFileSync, existsSync } from "node:fs";

export type FormVerdict = "ok" | "migrate" | "newer";

// found：ファイルに書いてあった番号（無ければ undefined・null）。known：今のコードが読み書きできる番号
export function classify(found: unknown, known: number): FormVerdict {
  const v = found === undefined || found === null ? 1 : found;
  if (typeof v !== "number" || !Number.isInteger(v)) return "newer";
  return v < known ? "migrate" : v > known ? "newer" : "ok";
}

const stampOf = (at: Date) => at.toISOString().replace(/[-:]/g, "").replace(/\..*/, "");

// 移す前の控えの名前の後ろ側：bak-v<旧>-to-v<新>-<時刻>（ファイル名の後ろに . でつなぐ）
export const backupSuffix = (from: number, to: number, at = new Date()) => `bak-v${from}-to-v${to}-${stampOf(at)}`;

// ファイルを <名>.<suffix> に写す（元は残す）。写した先のパスを返す。ファイルが無ければ null。
// 写せなければ投げる：呼び出し側は、移さずに読み取り専用で起きる（控えなしで書き換えない）
export function copyAside(file: string, suffix: string): string | null {
  if (!existsSync(file)) return null;
  const out = `${file}.${suffix}`;
  copyFileSync(file, out);
  return out;
}

// 移す前に、ファイルを <名>.bak-v<旧>-to-v<新>-<時刻> に写す。写した名前（パス）を返す。ファイルが無ければ null。写せなければ投げる（copyAside と同じ）
export const backupBeforeMigrate = (file: string, from: number, to: number, at = new Date()) => copyAside(file, backupSuffix(from, to, at));
