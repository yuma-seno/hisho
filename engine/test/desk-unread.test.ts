// 机のファイルが読めないとき（OneDrive などの未ダウンロードのプレースホルダー）の試験：起動が落ちない・退けない（*.broken-* を作らない）・
// 空のまま保存しない（読み取り専用）・読めるようになったら読み直す。読めないファイルは chmod 000 で作る（root では読めてしまうので、そのときは飛ばす）
import { afterAll, describe, expect, test } from "bun:test";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileDeskStore } from "../lib/adapters/files/desk-store.ts";
import { Desk } from "../lib/core/desk.ts";
import { retryDeskUnread } from "../lib/boot/startup-notes.ts";

const root = mkdtempSync(join(tmpdir(), "aw-deskunread-test-"));
afterAll(() => {
  for (const f of readdirSync(root, { recursive: true }) as string[]) {
    try {
      chmodSync(join(root, f), 0o700); // 読めなくしたファイル・フォルダを戻す（試験が途中で落ちても片付けられる）
    } catch {}
  }
  rmSync(root, { recursive: true, force: true });
});
const asRoot = typeof process.getuid === "function" && process.getuid() === 0; // root は chmod 000 でも読めるので、確かめられない

let n = 0;
const fresh = () => {
  const d = join(root, `d${n++}`);
  mkdirSync(d, { recursive: true });
  return d;
};
const at = "2026-11-01T00:00:00.000Z";
const N1 = { id: "n1", title: "題名", after: [], askRev: 1, createdAt: at, updatedAt: at };
const TODO = { version: 4, seq: 1, workSeq: 0, nodes: [N1] };
// 書き込みの試し（人の葉は quote が要る）
const ADD = { ops: [{ op: "add" as const, title: "題", priority: 50, kind: "hand" as const, quote: "頼み" }], summary: "要約", detail: "詳細" };
const MSG = { k: "msg", id: "m1", by: "user", ts: at, text: "こんにちは", todos: [] };
const jsonl = (...lines: unknown[]) => lines.map((l) => JSON.stringify(l)).join("\n") + "\n";
// 読めないファイル：中身は書いてから、読めなくする（OneDrive のプレースホルダーは、あって名もあるが読めない）
const lock = (p: string, text = "{}\n") => {
  writeFileSync(p, text);
  chmodSync(p, 0o000);
};
const unlock = (p: string, text: string) => {
  chmodSync(p, 0o600);
  writeFileSync(p, text);
};
const names = (d: string) => readdirSync(d);
const read = (d: string, f: string) => readFileSync(join(d, f), "utf8");

describe("読めないファイルがある机", () => {
  test.skipIf(asRoot)("読めないファイルがあっても、読めていた todo.json の移しの書き戻し（v3→v4）は走る。読めなかったものは退けない・保存しない", () => {
    const d = fresh();
    const item = { id: "t1", title: "題名", priority: 50, createdAt: at, updatedAt: at };
    writeFileSync(join(d, "todo.json"), JSON.stringify({ version: 3, seq: 1, workSeq: 0, items: [item], works: [] }));
    lock(join(d, "changes.jsonl"), "");
    const desk = new Desk(fileDeskStore(d), () => {});
    expect(JSON.parse(read(d, "todo.json")).version).toBe(4); // todo.json は読めていたので、移しの書き戻しは走る
    expect(names(d).filter((f) => f.includes(".broken-"))).toEqual([]); // 読めなかったものは退けない
    unlock(join(d, "changes.jsonl"), "");
    desk.retryUnread();
    expect(desk.readOnly).toBeUndefined();
  });

  test.skipIf(asRoot)("起動が落ちず、退けず（*.broken-* を作らず）、読めなかったものを知らせる", () => {
    const d = fresh();
    const todoText = JSON.stringify(TODO);
    writeFileSync(join(d, "todo.json"), todoText);
    lock(join(d, "chat.jsonl"), jsonl(MSG));
    lock(join(d, "changes.jsonl"));
    lock(join(d, "chat-read.json"), JSON.stringify({ version: 1, id: "m1" }));
    mkdirSync(join(d, "tickets"));
    lock(join(d, "tickets", "1.json"), JSON.stringify({ id: 1, todo: "", posts: [] }));
    chmodSync(join(d, "tickets"), 0o000); // フォルダそのものが読めない
    const store = fileDeskStore(d);
    const desk = new Desk(store, () => {});

    expect([...store.unread].sort()).toEqual(["changes.jsonl", "chat-read.json", "chat.jsonl", "tickets/"]);
    expect(desk.readOnly).toBeTruthy();
    expect(desk.readOnly).toContain("OneDrive");
    expect(desk.startupNotes.filter((s) => s.includes("未ダウンロード"))).toHaveLength(4); // 秘書へ届く知らせ（1 ファイルに 1 つ）
    expect(names(d).filter((f) => f.includes(".broken-"))).toEqual([]); // 退けない（あとで読めた中身を失わない）
    for (const f of ["todo.json", "chat.jsonl", "changes.jsonl", "chat-read.json"]) expect(existsSync(join(d, f))).toBe(true);
    // 読めたものは読める。読めなかったものは空（そして、そのまま保存しない）
    expect(desk.nodes.map((t) => t.id)).toEqual(["n1"]);
    expect(desk.messages).toEqual([]);
    expect(desk.chatRead).toBe("");
    expect(read(d, "todo.json")).toBe(todoText); // 読み込みで書き換えない（期限の直しなどもしない）
    expect(() => desk.chatPost("user", { text: "書けない" })).toThrow(/読み取り専用/);
    expect(() => desk.edit("secretary", ADD)).toThrow(/読み取り専用/);
    chmodSync(join(d, "tickets"), 0o600); // 片付けられるように戻す
  });

  test.skipIf(asRoot)("読めるようになったら読み直して、読み取り専用を外す（restart しない）", () => {
    const d = fresh();
    writeFileSync(join(d, "todo.json"), JSON.stringify(TODO));
    lock(join(d, "chat.jsonl"), "");
    const calls: unknown[] = [];
    const desk = new Desk(fileDeskStore(d), (w) => calls.push(w));
    expect(desk.readOnly).toBeTruthy();
    expect(desk.retryUnread()).toBe(false); // まだ読めない（読み取り専用のまま）
    expect(desk.readOnly).toBeTruthy();
    expect(calls).toEqual([]);

    unlock(join(d, "chat.jsonl"), jsonl(MSG));
    expect(desk.retryUnread()).toBe(true);
    expect(desk.readOnly).toBeUndefined();
    expect(desk.messages.map((m) => m.id)).toEqual(["m1"]); // 読めなかったあいだは空だったものが戻る
    expect(desk.startupNotes.filter((s) => s.includes("未ダウンロード"))).toEqual([]);
    expect(calls.length).toBe(1); // 画面に配る
    expect(desk.retryUnread()).toBe(false); // 読めていた机は、もう読み直さない
    expect(() => desk.chatPost("user", { text: "書ける" })).not.toThrow();
  });

  test.skipIf(asRoot)("読めない todo.json は空から始める（退けない）。読めるようになれば、前の中身が戻る", () => {
    const d = fresh();
    lock(join(d, "todo.json"), JSON.stringify(TODO));
    const desk = new Desk(fileDeskStore(d), () => {});
    expect(desk.nodes).toEqual([]);
    expect(desk.readOnly).toBeTruthy();
    expect(names(d).filter((f) => f.includes(".broken-"))).toEqual([]);
    expect(() => desk.edit("secretary", ADD)).toThrow(/読み取り専用/);

    unlock(join(d, "todo.json"), JSON.stringify(TODO));
    expect(desk.retryUnread()).toBe(true);
    expect(desk.nodes.map((t) => t.id)).toEqual(["n1"]);
    expect(desk.readOnly).toBeUndefined();
  });

  test.skipIf(asRoot)("読み直しに失敗したら、読み取り専用のまま（中途半端に読めた状態で書かせない）", () => {
    const d = fresh();
    lock(join(d, "chat.jsonl"), "");
    const store = fileDeskStore(d);
    const loadChat = store.loadChat.bind(store);
    let calls = 0;
    store.loadChat = () => {
      if (++calls > 1) throw new Error("読み直しで落ちた");
      return loadChat();
    };
    const desk = new Desk(store, () => {});
    expect(desk.readOnly).toBeTruthy();
    expect(desk.retryUnread()).toBe(false);
    expect(desk.readOnly).toContain("OneDrive"); // 読み取り専用の理由は消えない
    expect(() => desk.chatPost("user", { text: "書けない" })).toThrow(/読み取り専用/);
  });

  test.skipIf(asRoot)("同じファイルを何度読もうとしても、知らせは 1 つ（読めるようになったあとに古い知らせが残らない）", () => {
    const d = fresh();
    writeFileSync(join(d, "todo.json"), JSON.stringify(TODO));
    lock(join(d, "changes.jsonl"), "");
    const desk = new Desk(fileDeskStore(d), () => {});
    const count = () => desk.startupNotes.filter((s) => s.startsWith("changes.jsonl を読めなかった")).length;
    for (let i = 0; i < 2; i++) desk.nodeRead("n1"); // ノードの記録を、読めない changes.jsonl に読みにいく
    expect(count()).toBe(1);
    unlock(join(d, "changes.jsonl"), "");
    expect(desk.retryUnread()).toBe(true);
    expect(count()).toBe(0); // 回復後に古い知らせが残らない
    expect(desk.readOnly).toBeUndefined();
  });

  test.skipIf(asRoot)("chat.jsonl が読めないうちは移さない。読み直しで移り、返事を待たせている一覧が 1 回だけ届く", () => {
    const d = fresh();
    const item = { id: "t1", title: "待たせている件", priority: 50, createdAt: at, updatedAt: at };
    const orig = JSON.stringify({ version: 3, seq: 1, workSeq: 0, items: [item], works: [] });
    writeFileSync(join(d, "todo.json"), orig);
    const chat = JSON.stringify({ k: "msg", id: "m1", by: "user", ts: at, text: "どうなった？", todos: ["t1"] }) + "\n";
    lock(join(d, "chat.jsonl"), chat);
    const desk = new Desk(fileDeskStore(d), () => {});
    expect(read(d, "todo.json")).toBe(orig);
    const told: string[] = [];
    unlock(join(d, "chat.jsonl"), chat);
    retryDeskUnread(desk, (m) => told.push(m));
    retryDeskUnread(desk, (m) => told.push(m));
    expect(JSON.parse(read(d, "todo.json")).version).toBe(4);
    expect(told).toHaveLength(1);
    expect(told[0]).toContain("t1「待たせている件」");
  });

  test.skipIf(asRoot)("読めるようになる順がずれても（chat.jsonl が先）、移しの知らせは 1 回だけ届く", () => {
    const d = fresh();
    const item = { id: "t1", title: "題名", priority: 50, createdAt: at, updatedAt: at };
    writeFileSync(join(d, "todo.json"), JSON.stringify({ version: 3, seq: 1, workSeq: 0, items: [item], works: [] }));
    lock(join(d, "chat.jsonl"), "");
    lock(join(d, "changes.jsonl"), "");
    const desk = new Desk(fileDeskStore(d), () => {});
    const told: string[] = [];
    unlock(join(d, "chat.jsonl"), "");
    retryDeskUnread(desk, (m) => told.push(m));
    unlock(join(d, "changes.jsonl"), "");
    retryDeskUnread(desk, (m) => told.push(m));
    expect(desk.readOnly).toBeUndefined();
    expect(told.filter((m) => m.startsWith("todo.json を"))).toHaveLength(1);
  });

  test("無いファイルは、読めないファイルではない（読み取り専用にしない）", () => {
    const d = fresh();
    const store = fileDeskStore(d);
    const desk = new Desk(store, () => {});
    expect(store.unread).toEqual([]);
    expect(desk.readOnly).toBeUndefined();
    expect(() => desk.chatPost("user", { text: "書ける" })).not.toThrow();
    expect(desk.retryUnread()).toBe(false);
  });
});
