// 保存庫の DB（SQLite）の芯。発言（messages）と読む先ごとの控え（meta）だけを持つ。(source, place, id) で 1 件。新しい版（version が大きい）で上書きする。
// 読む先だけの表（チャット一覧など）は、取り込み口が migrate で作る。
// 全文検索は norm（NFKC・小文字にそろえた平文）に FTS5 の trigram をかける。一時ファイルはメモリに置く（暗号化の外に出さない）
// 版：PRAGMA user_version は共通の表だけの版（1）。取り込み口の表の版は meta の schema:<名前>。古い版（0。messages があって版が 0）の DB は開かない（移す道具は削った）。
// 今のコードより新しい版（user_version が CORE_VERSION より大きい・取り込み口の schema:<名前> が、その取り込み口の schemaVersion より大きい）の DB は、読み取り専用で開く
// （書けない理由を readOnlyReason に持ち、収集役が異常にする。取り込み口の版は下げない）。取り込み口の表を上げる移行（既にある版 → より新しい版）の前だけ、DB を写す。写せなければ移さず、読み取り専用で開く
// 控えは毎回新しく、.tmp に写してから名前を付ける。共通の表・版・取り込み口の移行は 1 つのトランザクションで、落ちたら巻き戻す（DB は元のまま）。
// 控えを取った回（上げる移行）が落ちたときだけ、その控えを消して読み取り専用で開く（残すのは移行が成功したときだけ）。上げる移行のない普段の起動で落ちたときは、投げる（supervise が起こし直す）
import { Database } from "bun:sqlite";
import { existsSync, mkdirSync, readdirSync, renameSync, rmSync, statSync, statfsSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { backupSuffix } from "../../core/form.ts";
import { DB_PATH } from "./paths.ts";
import type { Adapter, Item, ItemStore } from "./source.ts";
import { normalize } from "./text.ts";

// 共通の表。messages_fetched は、取り込み後に fetched_at の新しい行を探す処理（知らせの走査・取り込み口の走査）が、読む先の全行を舐めないための索引。messages_sender は、人の表示名を発言から引く処理（リアクションの知らせ）が、その読む先の全行を舐めないための索引
export const CORE_SCHEMA = `
CREATE TABLE IF NOT EXISTS messages(
  rowid INTEGER PRIMARY KEY,
  source TEXT NOT NULL,
  place TEXT NOT NULL,
  id TEXT NOT NULL,
  version INTEGER NOT NULL,
  type TEXT,
  sender TEXT,
  sender_name TEXT,
  compose_ms INTEGER,
  arrival_ms INTEGER,
  edited_ms INTEGER,
  deleted INTEGER NOT NULL DEFAULT 0,
  text TEXT NOT NULL DEFAULT '',
  norm TEXT NOT NULL DEFAULT '',
  raw TEXT,
  fetched_at INTEGER NOT NULL,
  synthetic INTEGER NOT NULL DEFAULT 0,
  edit_seq INTEGER,
  UNIQUE(source, place, id)
);
CREATE INDEX IF NOT EXISTS messages_time ON messages(source, arrival_ms);
CREATE INDEX IF NOT EXISTS messages_chat ON messages(source, place, arrival_ms);
CREATE INDEX IF NOT EXISTS messages_fetched ON messages(source, fetched_at);
CREATE INDEX IF NOT EXISTS messages_sender ON messages(source, sender);
CREATE VIRTUAL TABLE IF NOT EXISTS messages_fts USING fts5(norm, content='messages', content_rowid='rowid', tokenize='trigram');
CREATE TRIGGER IF NOT EXISTS messages_ai AFTER INSERT ON messages BEGIN
  INSERT INTO messages_fts(rowid, norm) VALUES (new.rowid, new.norm);
END;
CREATE TRIGGER IF NOT EXISTS messages_ad AFTER DELETE ON messages BEGIN
  INSERT INTO messages_fts(messages_fts, rowid, norm) VALUES ('delete', old.rowid, old.norm);
END;
CREATE TRIGGER IF NOT EXISTS messages_au AFTER UPDATE OF norm ON messages BEGIN
  INSERT INTO messages_fts(messages_fts, rowid, norm) VALUES ('delete', old.rowid, old.norm);
  INSERT INTO messages_fts(rowid, norm) VALUES (new.rowid, new.norm);
END;
CREATE TABLE IF NOT EXISTS meta(source TEXT NOT NULL, key TEXT NOT NULL, value TEXT, PRIMARY KEY(source, key));
`;

export const CORE_VERSION = 1; // PRAGMA user_version（共通の表だけの版）
export type AdapterSchema = Pick<Adapter, "name" | "migrate" | "schemaVersion">;

export const hasTable = (db: Database, name: string) => !!db.query("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?").get(name);
export const userVersion = (db: Database) => Number((db.query("PRAGMA user_version").get() as any)?.user_version ?? 0);
// 共通の表ができていて、版が古い（前の版の DB。この版は移さず、開かない）
export const isLegacyDb = (db: Database) => hasTable(db, "messages") && userVersion(db) < CORE_VERSION;
export const LEGACY_MSG = "古い版（v0）の DB は開けない（この版には移す道具がない）";
function refuseLegacy(db: Database) {
  if (!isLegacyDb(db)) return;
  db.close();
  throw new Error(LEGACY_MSG);
}
const schemaKey = (name: string) => `schema:${name}`;
const metaGet = (db: Database, key: string): string | null => (hasTable(db, "meta") ? ((db.query("SELECT value FROM meta WHERE source='' AND key=?").get(key) as any)?.value ?? null) : null);
const metaSet = (db: Database, key: string, value: string) => db.query("INSERT INTO meta(source,key,value) VALUES('',?,?) ON CONFLICT(source,key) DO UPDATE SET value=excluded.value").run(key, value);
// 取り込み口の表の版（meta の schema:<名前>）。無ければ 0。数字だけでない（空・小数・負・文字。壊れた・手で書いた）は Infinity（新しい版と同じ扱い。form の classify と同じ決まり）
export function fromOf(db: Database, a: AdapterSchema): number {
  const v = metaGet(db, schemaKey(a.name));
  if (v === null) return 0;
  return /^[0-9]+$/.test(v) ? Number(v) : Infinity; // 空・空白・小数・負・文字は数として読まない
}
// 読み取り専用の理由に出す版（数ならそのまま、そうでなければ生の値）
const shownFrom = (db: Database, a: AdapterSchema) => (Number.isFinite(fromOf(db, a)) ? String(fromOf(db, a)) : JSON.stringify(metaGet(db, schemaKey(a.name))));
const toOf = (a: AdapterSchema) => a.schemaVersion ?? 1;
// 取り込み口の表を作る・移す。meta の schema:<名前>（なければ 0）を from として渡し、終わったら取り込み口の版を書く。取り込み口の migrate は何度流しても同じ結果にする。
// from が今の版（schemaVersion）より大きいものは、新しい版が書いたもの：移さず、版も書き換えない（下げない）
export function migrateAdapters(db: Database, adapters: AdapterSchema[]) {
  for (const a of adapters) {
    if (!a.migrate) continue;
    const from = fromOf(db, a), to = toOf(a);
    if (from > to) continue;
    a.migrate(db, from);
    if (from !== to) metaSet(db, schemaKey(a.name), String(to));
  }
}
// 新しい版の表を持つ取り込み口（移す・読む・書くのどれもしない）
export const newerAdapters = (db: Database, adapters: AdapterSchema[]) => adapters.filter((a) => a.migrate && fromOf(db, a) > toOf(a));
// 既にある表を、より新しい版へ上げる取り込み口（from が 0 の、表を初めて作るものは入れない）
export const upgradingAdapters = (db: Database, adapters: AdapterSchema[]) => adapters.filter((a) => a.migrate && fromOf(db, a) >= 1 && fromOf(db, a) < toOf(a));

// 上げる移行の前の控え：<DB>.bak-v<旧>-to-v<新>-<時刻> に、SQLite の VACUUM INTO で写す（WAL の中身も含めて一貫した写しになる）。
// 控えは毎回新しく取る（前の控えは使い回さない：移行は 1 つのトランザクションで、落ちれば DB は元のままなので、古い控えに頼る理由がない）。空きが DB の大きさ（WAL を含む）の 1.2 倍に足りなければ、写し始めずに投げる。
// 写すのは <名前>.tmp で、写し終えてから名前を付ける（途中で止まっても、途中のファイルが控えの名前で残らない）。同じ名前の控え（普通のファイル）があれば置き換える。同じ名前がファイルでないとき（フォルダなど）は、投げる。写した名前を返す
const freeBytes = (dir: string) => {
  const s = statfsSync(dir);
  return Number(s.bavail) * Number(s.bsize);
};
// 起動のとき：途中で止まって残った控えの .tmp（旧・新の組を問わず）を消す
export function sweepBackupTmp(path: string) {
  const dir = dirname(path), head = `${basename(path)}.bak-`;
  for (const n of readdirSync(dir)) if (n.startsWith(head) && n.endsWith(".tmp")) rmSync(join(dir, n), { force: true });
}
export function backupDb(db: Pick<Database, "query">, path: string, from: number, to: number, at = new Date(), free: (dir: string) => number = freeBytes): string {
  const dir = dirname(path);
  const size = [path, `${path}-wal`].reduce((n, f) => n + (existsSync(f) ? statSync(f).size : 0), 0);
  if (free(dir) < size * 1.2) throw new Error(`空きが足りない（DB ${Math.round(size / 1048576)} MB）`);
  const out = `${path}.${backupSuffix(from, to, at)}`;
  if (existsSync(out) && !statSync(out).isFile()) throw new Error("同じ名前のものがもうある（ファイルでない）");
  const tmp = `${out}.tmp`;
  try {
    rmSync(tmp, { force: true });
    db.query("VACUUM INTO ?").run(tmp);
    renameSync(tmp, out);
  } catch (e) {
    try {
      rmSync(tmp, { force: true });
    } catch {}
    throw e;
  }
  return out;
}
// SQL（複数の文）を 1 文ずつ流す。Bun 1.4.2 の db.exec・db.run に複数の文を渡すと、最後の文以外の実行の段の誤り（UNIQUE・NOT NULL・SQLITE_FULL など）が捨てられ、後ろの文が流れてしまう（準備の段の誤り＝無い表などは投げる）。
// 1.4.5 の db.exec は途中の誤りを投げるが、PATH の古い bun で動くことがあり、下の「投げるとき」の検査も db.exec にはないので、こちらを使う。
// 次の文を prepare して toString で切り出し、流してから次へ進む（トリガーの本体の ; も 1 文）。戻り値は流した文の数。
// 投げるとき：引数（?）のある文・切り出した文が残りの頭と合わない（切り方がずれた）・文が落ちた・トランザクションの中で始めたのに流したあとで閉じていた（COMMIT・ROLLBACK や SQLite の自動の巻き戻し）。
// 投げるまでに流した文は、外のトランザクションが巻き戻す（呼び出し側は、移行を 1 つのトランザクションの中で流す）
const BLANK = /^(?:\s+|--[^\n]*|\/\*[\s\S]*?(?:\*\/|$))+/;
export function execEach(db: Database, sql: string): number {
  const inTx = db.inTransaction;
  let rest = sql, n = 0;
  for (;;) {
    if (rest.replace(BLANK, "") === "") return n;
    const st = db.prepare(rest);
    try {
      const text = st.toString();
      if (st.paramsCount > 0) throw new Error(`SQL に引数（?）は使えない：${text.trim().slice(0, 80)}`);
      if (!rest.startsWith(text)) throw new Error(`SQL を文に切れない：${rest.trim().slice(0, 80)}`);
      st.run();
      if (inTx && !db.inTransaction) throw new Error(`SQL がトランザクションを閉じた：${text.trim().slice(0, 80)}`);
      rest = rest.slice(text.length);
    } finally {
      st.finalize();
    }
    n++;
  }
}
// 共通の表と索引を足りない分だけ作る（前の版の DB には synthetic の列がない。CREATE TABLE IF NOT EXISTS は列を足さない）
// DB の印（meta の source='' key='db_marker'。作ったときの乱数）。新着の位置（rowid）は、この印とセットで持つ（DB が作り直されて rowid が振り直されたとき、位置を取り違えない）
export const DB_MARKER_KEY = "db_marker";
export function ensureCore(db: Database) {
  execEach(db, CORE_SCHEMA);
  if (metaGet(db, DB_MARKER_KEY) === null) metaSet(db, DB_MARKER_KEY, crypto.randomUUID());
  if (!(db.query("PRAGMA table_info(messages)").all() as { name: string }[]).some((c) => c.name === "synthetic"))
    db.exec("ALTER TABLE messages ADD COLUMN synthetic INTEGER NOT NULL DEFAULT 0");
  // edit_seq：編集を取り込んだ順番（upsert が edited_ms の変わったときに振る）。索引は列を足したあとに作る（前の版の DB には列がない）
  if (!(db.query("PRAGMA table_info(messages)").all() as { name: string }[]).some((c) => c.name === "edit_seq"))
    db.exec("ALTER TABLE messages ADD COLUMN edit_seq INTEGER");
  db.exec("CREATE INDEX IF NOT EXISTS messages_edit ON messages(source, edit_seq)");
}

export class Db implements ItemStore {
  readonly db: Database;
  // 書く側で開いたのに、読み取り専用で開いた理由（新しい版の DB・移す前の控えを作れなかった）。あれば接続が読み取り専用なので、put・setMeta は投げる。収集役は、これを異常（db_readonly）にして読まずに待つ
  readOnlyReason?: string;
  // 上げる移行の前に写した控えの場所（移行が成功したときだけ残る）。あれば、起動の log に出して後から辿れるようにする
  backupPath?: string;
  // adapters：読む先だけの表を作る・移す取り込み口（読み取り専用で開くときは要らない）。古い版（0）の DB は開けない（LEGACY_MSG）。
  // at：移す前の控えの名前に入れる時刻（試験で差し替える）
  constructor(path = DB_PATH, opts: { readonly?: boolean; adapters?: AdapterSchema[]; at?: Date } = {}) {
    if (opts.readonly) {
      this.db = new Database(path, { readonly: true });
      this.db.exec("PRAGMA busy_timeout=10000;");
      refuseLegacy(this.db);
      return;
    }
    // ":memory:"（試験）は置き場がない。dirname は "." になり、Bun 1.4.2（Windows）では存在するフォルダへの recursive mkdir が EEXIST で落ちるので、なければ作る
    if (path !== ":memory:" && !existsSync(dirname(path))) mkdirSync(dirname(path), { recursive: true });
    const adapters = opts.adapters ?? [];
    let db = new Database(path, { create: true });
    // 版の確かめ（meta の読み書き）が、収集役と過去分の流し込みが同時に開いたときに、すぐ SQLITE_BUSY で落ちないよう、最初に待ちを決める
    db.exec("PRAGMA busy_timeout=10000;");
    // 設定（journal_mode など）を変える前に、新しい版かを見る。新しければ何も書かずに、読み取り専用で開き直す
    const asReadOnly = (reason: string) => {
      db.close();
      db = new Database(path, { readonly: true });
      db.exec("PRAGMA busy_timeout=10000;");
      this.readOnlyReason = reason;
    };
    refuseLegacy(db);
    const uv = userVersion(db);
    const newer = newerAdapters(db, adapters);
    if (uv > CORE_VERSION) asReadOnly(`保存庫の DB が新しい版の形（user_version ${uv}）。この版は ${CORE_VERSION} までしか読めないので、読むだけで書かない（収集を止める）。エンジンを新しい版へ上げるまでこのまま`);
    else if (newer.length) asReadOnly(`保存庫の DB の取り込み口の表が新しい版の形（${newer.map((a) => `${a.name} ${shownFrom(db, a)} > ${toOf(a)}`).join("、")}）。版は下げず、読むだけで書かない（収集を止める）。エンジンを新しい版へ上げるまでこのまま`);
    else {
      db.exec("PRAGMA journal_mode=WAL; PRAGMA temp_store=MEMORY; PRAGMA synchronous=NORMAL;");
      if (path !== ":memory:") sweepBackupTmp(path);
      const up = path === ":memory:" ? [] : upgradingAdapters(db, adapters);
      let ok = true;
      if (up.length) {
        // 上げる移行の前に、毎回新しく写す（表が複数あるときは、最初のものの版を名前に）。写せなければ、何も移さない
        try {
          this.backupPath = backupDb(db, path, fromOf(db, up[0]!), toOf(up[0]!), opts.at);
        } catch (e: any) {
          ok = false;
          asReadOnly(`取り込み口の表を新しい版へ上げる前の DB の控えを作れなかった（${String(e?.message ?? e)}）。移さず、読むだけで書かない（収集を止める）。空きを作って、収集役を起こし直す`);
        }
      }
      if (ok) {
        // 共通の表・版・取り込み口の移行は 1 つのトランザクション。途中で落ちたら全部巻き戻る（表が半分だけ変わったまま残らない）。
        // 控えを取った回（上げる移行）が落ちたら、控えは要らない（DB は元のまま）ので消して、読み取り専用で開く（落ちて起こし直されるたびに控えを重ねない）。控えを取らない普段の起動が落ちたら、投げる（supervise が起こし直す）
        try {
          db.transaction(() => {
            const fresh = !hasTable(db, "messages");
            ensureCore(db);
            if (fresh) db.exec(`PRAGMA user_version=${CORE_VERSION}`);
            migrateAdapters(db, adapters);
          }).immediate();
        } catch (e: any) {
          const bak = this.backupPath;
          if (bak === undefined) {
            db.close();
            throw e;
          }
          try {
            rmSync(bak, { force: true });
          } catch {}
          this.backupPath = undefined;
          asReadOnly(`取り込み口の表を新しい版へ上げられなかった（DB は元のまま。${String(e?.message ?? e)}）。読むだけで書かない（収集を止める）。原因を直してから hisho restart`);
        }
      }
    }
    this.db = db;
  }
  close() { this.db.close(); }

  getMeta(source: string, key: string): string | null {
    return (this.db.query("SELECT value FROM meta WHERE source=? AND key=?").get(source, key) as any)?.value ?? null;
  }
  setMeta(source: string, key: string, value: string) {
    this.db.query("INSERT INTO meta(source,key,value) VALUES(?,?,?) ON CONFLICT(source,key) DO UPDATE SET value=excluded.value").run(source, key, value);
  }

  has(source: string, place: string, id: string): boolean {
    return !!this.db.query("SELECT 1 FROM messages WHERE source=? AND place=? AND id=?").get(source, place, id);
  }
  // 1 件を入れる。戻り値：new（初めて）・updated（新しい版で上書き）・same（変わらない）
  put(source: string, place: string, item: Item, now: number): "new" | "updated" | "same" {
    const cur = this.db.query("SELECT version FROM messages WHERE source=? AND place=? AND id=?").get(source, place, item.id) as { version: number } | null;
    if (cur && cur.version >= item.version) return "same";
    this.db.query(`INSERT INTO messages(source,place,id,version,type,sender,sender_name,compose_ms,arrival_ms,edited_ms,deleted,text,norm,raw,fetched_at,synthetic)
      VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(source,place,id) DO UPDATE SET version=excluded.version, type=excluded.type, sender=excluded.sender,
        sender_name=excluded.sender_name, compose_ms=excluded.compose_ms, arrival_ms=excluded.arrival_ms, edited_ms=excluded.edited_ms,
        deleted=excluded.deleted, text=excluded.text, norm=excluded.norm, raw=excluded.raw, fetched_at=excluded.fetched_at, synthetic=excluded.synthetic,
        edit_seq=CASE WHEN excluded.edited_ms IS NOT messages.edited_ms THEN (SELECT coalesce(max(edit_seq),0)+1 FROM messages) ELSE messages.edit_seq END
      WHERE excluded.version > messages.version`)
      .run(source, place, item.id, item.version, item.type, item.sender, item.senderName, item.composeMs, item.arrivalMs, item.editedMs,
        item.deleted ? 1 : 0, item.text, normalize(item.text), JSON.stringify(item.raw), now, item.synthetic ? 1 : 0);
    return cur ? "updated" : "new";
  }
  putMany(source: string, place: string, items: Item[], now: number) {
    const n = { new: 0, updated: 0, same: 0 };
    this.db.transaction(() => {
      for (const it of items) n[this.put(source, place, it, now)]++;
    }).immediate();
    return n;
  }
  counts(source: string): { messages: number; lastArrival: number } {
    const m = this.db.query("SELECT count(*) n, max(arrival_ms) last FROM messages WHERE source=? AND synthetic=0").get(source) as any;
    return { messages: Number(m?.n ?? 0), lastArrival: Number(m?.last ?? 0) };
  }
  query(sql: string, params: unknown[] = []): unknown[] {
    return this.db.query(sql).all(...(params as any[]));
  }
}

// 読み取りだけの道具（知らせ・検索・生存確認）の入口
export const openReaderDb = (path = DB_PATH): Db => new Db(path, { readonly: true });
