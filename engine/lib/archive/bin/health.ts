#!/usr/bin/env bun
// 生存確認を 1 行で出す。秘書の見直しで流す：hisho archive health
// 終了コード：0 正常／1 止まっている・異常がある
import { existsSync } from "node:fs";
import { loadAdapters, readerSources } from "../adapters/registry.ts";
import { Db, openReaderDb } from "../lib/db.ts";
import { health } from "../lib/health.ts";
import { DB_PATH, loadSettings } from "../lib/paths.ts";

// 件数の添え書きは status.json から作る（DB は引かない）。DB がまだなくても動くよう、なければ空のメモリ上の DB を渡す
const store = existsSync(DB_PATH) ? openReaderDb() : new Db(":memory:");
const h = health(readerSources(await loadAdapters(), store, loadSettings()));
console.log(h.line);
process.exit(h.ok ? 0 : 1);
