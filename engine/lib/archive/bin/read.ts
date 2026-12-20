#!/usr/bin/env bun
// 保存庫を読む（PC の中だけで引く）。引き方・出し方は lib/read.ts（archive_read の道具と同じもの）。
//   hisho archive read --place <場所の ID> (--id <発言の ID> | --at "YYYY-MM-DD HH:MM") [--source <読む先のキー>] [--count 10]
import { archiveRead, formatRead, parseReadArgs } from "../lib/read.ts";
import { SearchError } from "../lib/search.ts";

try {
  const r = await archiveRead(parseReadArgs(Bun.argv.slice(2)));
  for (const l of formatRead(r)) console.log(l);
} catch (e) {
  if (!(e instanceof SearchError)) throw e;
  console.log(e.message);
  process.exit(2);
}
