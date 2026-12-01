// 試験用の DB と、試験用の設定（preload の読む先）で作る読む先（Source）・知らせの決まり。
// 試験は置き場所のファイル（status.json・events.jsonl など）を消すので、一時フォルダでしか動かさない。
// 各試験ファイルは先頭で ./preload.ts を読む（読まないと、本物の置き場所を指してしまう）
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";
import { loadAdapters, readerSources } from "../../lib/archive/adapters/registry.ts";
import { Db } from "../../lib/archive/lib/db.ts";
import { makeNotifyCtx } from "../../lib/archive/lib/notify.ts";
import { DATA_DIR, loadSettings } from "../../lib/archive/lib/paths.ts";
import type { Source } from "../../lib/archive/lib/source.ts";

if (!(resolve(DATA_DIR).toLowerCase() + sep).startsWith(resolve(tmpdir()).toLowerCase() + sep))
  throw new Error(`試験の置き場所が一時フォルダでない（${DATA_DIR}）。engine で bun test を動かす（archive の試験は ./test/archive/preload.ts を先に読む）`);

// 試験の取り込み口の一覧（プラグインの部品。家の置き場所は一時フォルダで空）
export const { adapters: ADAPTERS, errors: LOAD_ERRORS } = await loadAdapters();
export const openDb = (path: string) => new Db(path, { adapters: ADAPTERS });
export function tempDb() {
  return openDb(join(mkdtempSync(join(tmpdir(), "chat-archive-db-")), "t.db"));
}
export function sourcesOf(db: Db): Source[] {
  return readerSources({ adapters: ADAPTERS, errors: LOAD_ERRORS }, db, loadSettings());
}
export function sourceOf(db: Db, key: string): Source {
  return sourcesOf(db).find((s) => s.key === key)!;
}
export const notifyCtx = (db: Db) => makeNotifyCtx(loadSettings(), sourcesOf(db));
