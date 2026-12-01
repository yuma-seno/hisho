#!/usr/bin/env bun
// 保存庫の検索（PC の中だけで引く）。引き方・出し方は lib/search.ts（archive_search の道具と同じもの）。
//   hisho archive search <語…> [--source <読む先のキー>] [--place <場所（チャット）の ID>] [--from <送り主の名前の一部>]
//                                         [--since YYYY-MM-DD] [--until YYYY-MM-DD] [--limit 20] [--json] [--re <正規表現>]
import { SearchError, archiveSearch, formatHits, hitsJson, parseSearchArgs } from "../lib/search.ts";

try {
  const { q, json } = parseSearchArgs(Bun.argv.slice(2));
  const r = await archiveSearch(q);
  if (json) console.log(hitsJson(r));
  else for (const l of formatHits(r)) console.log(l);
} catch (e) {
  if (!(e instanceof SearchError)) throw e;
  console.log(e.message);
  process.exit(2);
}
