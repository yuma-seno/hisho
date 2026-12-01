#!/usr/bin/env bun
// 発言の画像を開く（PC の中だけで動く）。
//   hisho archive image <画像の ID> …      （1 回に 5 枚まで）
// 画像の ID は、知らせ・検索の行の末尾「｜画像 N 枚：ID …」に出る（<数字>.<数字>）。
// 出力は ID ごとに 1 行：`ID｜パス`（Read で見る）か `ID｜取れない：理由`。画像は収集役が取って DATA_DIR/images/ に 3 日置く（コピーして残さない）。
// 収集役が動いていなければ取れない（待たずに理由が出る）。待つのは 20 秒＋1 枚 30 秒まで
import { loadAdapters, readerSources } from "../adapters/registry.ts";
import { openReaderDb } from "../lib/db.ts";
import { MAX_IDS } from "../lib/image.ts";
import { IMAGE_USAGE, imageLines } from "../lib/image-cli.ts";
import { alive } from "../lib/lock.ts";
import { IMAGE_DIR, IMAGE_REQ_DIR, loadSettings } from "../lib/paths.ts";
import { readStatus } from "../lib/state.ts";

const ids = Bun.argv.slice(2);
if (!ids.length || ids.length > MAX_IDS || ids.some((a) => a.startsWith("--"))) {
  console.log(IMAGE_USAGE);
  process.exit(2);
}
const db = openReaderDb();
const sources = readerSources(await loadAdapters(), db, loadSettings());
const lines = await imageLines({
  db, sources, imageDir: IMAGE_DIR, reqDir: IMAGE_REQ_DIR, now: Date.now,
  req: { sleep: (ms) => Bun.sleep(ms), status: readStatus, alive },
}, ids);
db.close();
for (const l of lines) console.log(l);
