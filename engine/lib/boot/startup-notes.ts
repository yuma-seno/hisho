// 起動のとき秘書に知らせる、新しい版の形の控え（config.json・work.json・session.json）。どれも読んでも書き換えないので、ユーザーに伝えて、エンジンを上げてもらう。
// 机（desk.startupNotes）の壊れた記録の知らせは、別（server.ts がつなぐ）。files は試験用：読む work.json・config.json の場所（無ければ今のもの）
import { configNewer } from "../app/config.ts";
import { sessionNewerNotes } from "../app/record.ts";
import { workNewer } from "../app/work.ts";

export const newerFormNotes = (files: { config?: string; work?: string } = {}): string[] =>
  [configNewer(files.config), workNewer(files.work), ...sessionNewerNotes()].filter((x): x is string => !!x);
