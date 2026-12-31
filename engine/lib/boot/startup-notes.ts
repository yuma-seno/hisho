// 起動のとき秘書に知らせる、新しい版の形の控え（config.json・work.json・session.json）。どれも読んでも書き換えないので、ユーザーに伝えて、エンジンを上げてもらう。
// 机（desk.startupNotes）の壊れた記録の知らせは、別（server.ts がつなぐ）。files は試験用：読む work.json・config.json の場所（無ければ今のもの）
import { configNewer } from "../app/config.ts";
import { sessionNewerNotes } from "../app/record.ts";
import { workNewer } from "../app/work.ts";

// 読めなかった机のファイルを読み直す。読み直しで出た知らせ（移したことなど）は、起動の知らせがもう送られたあとなので、ここで送る
export function retryDeskUnread(desk: { startupNotes: string[]; retryUnread(): boolean }, tell: (note: string) => void) {
  const before = new Set(desk.startupNotes);
  desk.retryUnread(); // 戻り値は見ない：ほかのファイルがまだ読めず false でも、移しは済んでいることがある（次の回には古い知らせになる）
  for (const note of desk.startupNotes) if (!before.has(note)) tell(note);
}

export const newerFormNotes = (files: { config?: string; work?: string } = {}): string[] =>
  [configNewer(files.config), workNewer(files.work), ...sessionNewerNotes()].filter((x): x is string => !!x);
