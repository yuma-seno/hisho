import "./preload.ts";
// execEach（保存庫 DB の移行の SQL を 1 文ずつ流す）の試験。db.exec は、複数の文のうち最後以外の実行の段の誤りを捨てる。execEach は捨てずに投げ、外のトランザクションが全部巻き戻す。
// メモリの DB と一時フォルダの DB だけを使う
import { describe, expect, test } from "bun:test";
import { Database } from "bun:sqlite";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Db, execEach, type AdapterSchema } from "../../lib/archive/lib/db.ts";
import { item } from "./fake-source.ts";

const mem = () => new Database(":memory:");
const inTx = <T>(db: Database, f: () => T): T => db.transaction(f).immediate();
const count = (db: Database, t: string) => (db.query(`SELECT count(*) n FROM ${t}`).get() as any).n as number;

describe("execEach：途中の誤りを捨てない", () => {
  test("3 文のうち 2 文目が実行の段で落ち（UNIQUE）、末尾に改行がある → 投げる。トランザクションの中なら 1 文目も残らない（db.exec なら投げない）", () => {
    const sql = "INSERT INTO t VALUES(2);\nINSERT INTO t VALUES(1);\nINSERT INTO t VALUES(3);\n";
    const setup = () => {
      const db = mem();
      db.exec("CREATE TABLE t(x INTEGER PRIMARY KEY); INSERT INTO t VALUES(1);");
      return db;
    };
    const a = setup();
    expect(() => inTx(a, () => execEach(a, sql))).toThrow();
    expect(a.query("SELECT x FROM t ORDER BY x").all()).toEqual([{ x: 1 }]); // 1 文目（2 の挿入）も巻き戻った
    const b = setup();
    expect(() => b.exec(sql)).not.toThrow(); // 今までの exec は捨てて、3 を入れてしまう（execEach を使う理由）
    expect(count(b, "t")).toBe(3);
  });

  test("作り直しの手順で、新しい表の NOT NULL に当たる行がある（INSERT…SELECT が落ちる）→ 投げる。トランザクションの中なら元の表の行が残る（db.exec なら元の表が消えて空の表だけが残る）", () => {
    const sql = `CREATE TABLE x_new(a TEXT NOT NULL, b TEXT);
INSERT INTO x_new SELECT a, b FROM x;
DROP TABLE x;
ALTER TABLE x_new RENAME TO x;
`;
    const setup = () => {
      const db = mem();
      db.exec("CREATE TABLE x(a TEXT, b TEXT); INSERT INTO x VALUES('p','q'); INSERT INTO x VALUES(NULL,'r');");
      return db;
    };
    const a = setup();
    expect(() => inTx(a, () => execEach(a, sql))).toThrow(/NOT NULL/);
    expect(count(a, "x")).toBe(2);
    expect(a.query("SELECT name FROM sqlite_master WHERE name='x_new'").all()).toEqual([]);
    const b = setup();
    inTx(b, () => b.exec(sql)); // 投げずにコミットされる
    expect(count(b, "x")).toBe(0);
  });

  test("Db の移行（取り込み口の migrate）が execEach で流していれば、途中の文が落ちたとき、上げる移行は巻き戻って読み取り専用になる（作りかけの表も、版の印の更新も残らない）", () => {
    const p = join(mkdtempSync(join(tmpdir(), "chat-archive-ee-")), "a.db");
    const mk = (v: 1 | 2): AdapterSchema => ({
      name: "u1",
      schemaVersion: v,
      migrate: (db, from) => {
        if (from < 1) db.exec("CREATE TABLE IF NOT EXISTS u1_t(x INTEGER PRIMARY KEY)");
        if (from === 1 && v === 2) execEach(db, "CREATE TABLE u1_new(y);\nINSERT INTO u1_t VALUES(1);\nINSERT INTO u1_t VALUES(1);\n");
      },
    });
    const d1 = new Db(p, { adapters: [mk(1)] });
    d1.close();
    const d2 = new Db(p, { adapters: [mk(2)], at: new Date("2026-11-30T01:02:03Z") });
    expect(d2.readOnlyReason).toContain("上げられなかった");
    expect(d2.query("SELECT name FROM sqlite_master WHERE name IN ('u1_new')")).toEqual([]);
    expect(d2.query("SELECT count(*) n FROM u1_t")).toEqual([{ n: 0 }]);
    expect(d2.query("SELECT value FROM meta WHERE source='' AND key='schema:u1'")).toEqual([{ value: "1" }]);
    d2.close();
  });
});

describe("execEach：切り方・確かめ", () => {
  test("前のコメント・CRLF・日本語・文字列の中の ;・トリガーの中の ;・最後の文の ; なし → 全部流れる。文の数を返す", () => {
    const db = mem();
    const sql = [
      "\r\n-- 日本語のコメント；ここに ; がある\r\nCREATE TABLE a(x TEXT); -- 後ろのコメント",
      "/* 複数行の\nコメント; */ INSERT INTO a VALUES('a;b；c');",
      "CREATE TRIGGER a_ai AFTER INSERT ON a BEGIN INSERT INTO a VALUES('trg'); END;",
      "INSERT INTO a VALUES('last')",
    ].join("\n");
    expect(execEach(db, sql)).toBe(4);
    // 文字列の中の ; で切れていない・トリガーは 1 文として作られ、そのあとの INSERT（last）で trg が 1 行足される
    expect(db.query("SELECT x FROM a ORDER BY rowid").all()).toEqual([{ x: "a;b；c" }, { x: "last" }, { x: "trg" }]);
    expect(db.query("SELECT name FROM sqlite_master WHERE type='trigger'").all()).toEqual([{ name: "a_ai" }]);
  });

  test("空・空白・コメントだけなら 0 文で終わる（db.exec は投げる）", () => {
    const db = mem();
    expect(execEach(db, "")).toBe(0);
    expect(execEach(db, " \r\n\t")).toBe(0);
    expect(execEach(db, "-- 形は変えない\n")).toBe(0);
    expect(execEach(db, "/* だけ */")).toBe(0);
    expect(execEach(db, "/* 閉じていないコメント")).toBe(0);
  });

  test("引数（?）のある文は投げる（流さない）", () => {
    const db = mem();
    db.exec("CREATE TABLE t(x)");
    expect(() => execEach(db, "INSERT INTO t VALUES(1); INSERT INTO t VALUES(?);")).toThrow("引数");
    expect(count(db, "t")).toBe(1); // 引数のない 1 文目までは流れる（呼び出し側のトランザクションが戻す）
  });

  test("準備の段の誤り（無い表・文法）も投げる", () => {
    const db = mem();
    expect(() => execEach(db, "SELECT * FROM nothing;")).toThrow();
    expect(() => execEach(db, "CREAT TABLE t(x);")).toThrow();
  });

  test("切り出した文が残りの文字の頭と合わなければ投げる（切り方がずれたまま、別の文を流さない）", () => {
    const calls: string[] = [];
    const fake = { inTransaction: false, prepare: () => ({ paramsCount: 0, toString: () => "SELECT 1;", run: () => void calls.push("run"), finalize: () => {} }) };
    expect(() => execEach(fake as unknown as Database, "  SELECT 2;")).toThrow("切れない");
    expect(calls).toEqual([]);
  });

  test("トランザクションの中で始めて、途中の文が COMMIT で閉じたら、そこで投げる・後ろの文は流さない（COMMIT より前は確定済み）", () => {
    const db = mem();
    db.exec("CREATE TABLE t(x)");
    db.exec("BEGIN IMMEDIATE");
    expect(() => execEach(db, "INSERT INTO t VALUES(1); COMMIT; INSERT INTO t VALUES(3);")).toThrow("閉じた");
    expect(db.inTransaction).toBe(false);
    expect(db.query("SELECT x FROM t").all()).toEqual([{ x: 1 }]); // 3 文目は流れていない
  });

  test("トランザクションの外で呼ぶ（試験・新しい DB を作る入口）なら、閉じていないことは見ない", () => {
    const db = mem();
    expect(execEach(db, "CREATE TABLE t(x); INSERT INTO t VALUES(1);")).toBe(2);
    expect(count(db, "t")).toBe(1);
  });
});

describe("共通の表（CORE_SCHEMA）も 1 文ずつ流れて、何度流しても同じ", () => {
  test("新しい DB に作れる・開き直しても落ちない・全文検索の索引とトリガーが動く", () => {
    const p = join(mkdtempSync(join(tmpdir(), "chat-archive-ee-")), "core.db");
    const d = new Db(p);
    expect(d.put("s", "p", item("1", 1, "あいう", 1000), 10)).toBe("new");
    d.close();
    const d2 = new Db(p);
    expect(d2.readOnlyReason).toBeUndefined();
    expect(d2.query("SELECT rowid FROM messages_fts WHERE messages_fts MATCH 'あいう'")).toHaveLength(1);
    expect(d2.query("SELECT name FROM sqlite_master WHERE type='trigger' ORDER BY name")).toEqual([{ name: "messages_ad" }, { name: "messages_ai" }, { name: "messages_au" }]);
    d2.close();
  });
});
