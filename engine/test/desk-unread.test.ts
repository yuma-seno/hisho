// 机のファイルが読めないとき（OneDrive などの未ダウンロードのプレースホルダー）の試験：起動が落ちない・退けない（*.broken-* を作らない）・
// 空のまま保存しない（読み取り専用）・読めるようになったら読み直す。読めないファイルは chmod 000 で作る（root では読めてしまうので、そのときは飛ばす）
import { afterAll, describe, expect, test } from "bun:test";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileDeskStore } from "../lib/adapters/files/desk-store.ts";
import { Desk } from "../lib/core/desk.ts";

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
const T1 = { id: "t1", title: "題名", priority: 50, createdAt: at, updatedAt: at }; // 今の形（version 3。区分 2 つ・turn 欄は無い）
const TODO = { version: 3, seq: 1, workSeq: 0, items: [T1], works: [] };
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
  test.skipIf(asRoot)("読めないファイルがあっても、読めていた todo.json の移しの書き戻し（v2→v3）は走る。読めなかったものは退けない・保存しない", () => {
    const d = fresh();
    const T2 = { id: "t1", turn: "you", title: "題名", priority: 50, createdAt: at, updatedAt: at }; // version 2 の区分（あなたの番）
    const v2 = JSON.stringify({ version: 2, seq: 1, workSeq: 0, items: [T2], works: [] });
    writeFileSync(join(d, "todo.json"), v2); // 区分を直す移しが走る形（移しの書き戻しは、unread が付く前の段で走る）
    lock(join(d, "changes.jsonl"), "");
    const desk = new Desk(fileDeskStore(d), () => {});
    expect(desk.readOnly).toContain("OneDrive");
    expect(JSON.parse(read(d, "todo.json")).version).toBe(3); // todo.json は読めていたので、移しの書き戻しは走る（読めなかった changes.jsonl には触れない）
    expect(names(d).filter((f) => f.includes(".broken-"))).toEqual([]); // 読めなかったものは退けない
    expect(() => desk.chatPost("user", { text: "書けない" })).toThrow(/読み取り専用/);
    unlock(join(d, "changes.jsonl"), "");
    expect(desk.retryUnread()).toBe(true);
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
    expect(desk.todos.map((t) => t.id)).toEqual(["t1"]);
    expect(desk.messages).toEqual([]);
    expect(desk.chatRead).toBe("");
    expect(read(d, "todo.json")).toBe(todoText); // 読み込みで書き換えない（期限の直しなどもしない）
    expect(() => desk.chatPost("user", { text: "書けない" })).toThrow(/読み取り専用/);
    expect(() => desk.add("secretary", { turn: "you", priority: 50, title: "題", summary: "要約", detail: "詳細" })).toThrow(/読み取り専用/);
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
    expect(desk.todos).toEqual([]);
    expect(desk.readOnly).toBeTruthy();
    expect(names(d).filter((f) => f.includes(".broken-"))).toEqual([]);
    expect(() => desk.add("secretary", { turn: "you", priority: 50, title: "題", summary: "要約", detail: "詳細" })).toThrow(/読み取り専用/);

    unlock(join(d, "todo.json"), JSON.stringify(TODO));
    expect(desk.retryUnread()).toBe(true);
    expect(desk.todos.map((t) => t.id)).toEqual(["t1"]);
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

  test.skipIf(asRoot)("読み直したら、TODO ごとの記録の控え（閉じた理由）も読み直す（読めないあいだに空を控えないまま）", () => {
    const d = fresh();
    const change = { ts: at, by: "secretary", action: "done", todo: "t1", title: "題名", turn: "done", summary: "済んだ理由", detail: "詳細" };
    writeFileSync(join(d, "todo.json"), JSON.stringify({ ...TODO, items: [{ ...T1, doneAt: at }] }));
    lock(join(d, "changes.jsonl"), jsonl(change));
    const desk = new Desk(fileDeskStore(d), () => {});
    expect(desk.readOnly).toBeTruthy();
    expect(desk.todoDetailMsg("t1").closed).toBeUndefined(); // 読めないので理由は出ない（ここで空を控えてしまう）
    unlock(join(d, "changes.jsonl"), jsonl(change));
    expect(desk.retryUnread()).toBe(true);
    expect(desk.todoDetailMsg("t1").closed?.summary).toBe("済んだ理由"); // 読み直しで、控えではなくファイルから読む
  });

  test.skipIf(asRoot)("同じファイルを何度読もうとしても、知らせは 1 つ（読めるようになったあとに古い知らせが残らない）", () => {
    const d = fresh();
    writeFileSync(join(d, "todo.json"), JSON.stringify({ ...TODO, items: [{ ...T1, doneAt: at }, { ...T1, id: "t2", doneAt: at }] }));
    lock(join(d, "changes.jsonl"), "");
    const desk = new Desk(fileDeskStore(d), () => {});
    const count = () => desk.startupNotes.filter((s) => s.startsWith("changes.jsonl を読めなかった")).length;
    expect(count()).toBe(1);
    for (const id of ["t1", "t2"]) desk.todoDetailMsg(id); // TODO ごとに、読めない changes.jsonl を読みにいく
    expect(count()).toBe(1); // 増えない
    unlock(join(d, "changes.jsonl"), "");
    expect(desk.retryUnread()).toBe(true);
    expect(count()).toBe(0); // 回復後に古い知らせが残らない
    expect(desk.readOnly).toBeUndefined();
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
