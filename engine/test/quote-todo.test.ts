// quoteTodo（TODO の詳細の欄から送ったメッセージの送り元）：机の保存と読み直し・付け先との別扱い・画面の枠の決め方
import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { appendFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileDeskStore } from "../lib/adapters/files/desk-store.ts";
import { Desk } from "../lib/core/desk.ts";

const root = mkdtempSync(join(tmpdir(), "aw-quote-todo-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
let n = 0;
const A = { priority: 50, title: "題名", quote: "元の言葉", link: "https://example.com/x", summary: "要約", detail: "詳細" };
function mk() {
  const dir = join(root, `d${n++}`);
  mkdirSync(dir, { recursive: true });
  return { dir, desk: new Desk(fileDeskStore(dir), () => {}), reopen: () => new Desk(fileDeskStore(dir), () => {}) };
}
const chatFile = (dir: string) => readFileSync(join(dir, "chat.jsonl"), "utf8");

describe("quoteTodo の机（desk.ts）", () => {
  test("送ると quoteTodo と付け先（todos）の両方に入り、保存され、開き直しても残る", () => {
    const x = mk();
    const t = x.desk.add("secretary", A).todo.id;
    const m = x.desk.chatPost("user", { text: "はい", quoteTodo: t }).message;
    expect([m.quoteTodo, m.todos]).toEqual([t, [t]]);
    expect(chatFile(x.dir)).toContain(`"quoteTodo":"${t}"`);
    expect(x.reopen().getMessage(m.id)).toMatchObject({ quoteTodo: t, todos: [t] });
  });
  test("chat_tag で付け先を外す・足す・全部替えても、quoteTodo は変わらない（開き直しても）", () => {
    const x = mk();
    const t1 = x.desk.add("secretary", A).todo.id;
    const t2 = x.desk.add("secretary", A).todo.id;
    const m = x.desk.chatPost("user", { text: "はい", quoteTodo: t1 }).message;
    x.desk.chatTag("secretary", m.id, [t2]);
    expect(x.desk.getMessage(m.id)).toMatchObject({ quoteTodo: t1, todos: [t2] });
    expect(x.reopen().getMessage(m.id)).toMatchObject({ quoteTodo: t1, todos: [t2] });
    x.desk.chatTag("secretary", m.id, []);
    expect(x.reopen().getMessage(m.id)).toMatchObject({ quoteTodo: t1, todos: [] });
  });
  test("quoteTodo のない前のメッセージは、quoteTodo を持たない（枠を出さない元）。ユーザーの付け先だけのメッセージも同じ", () => {
    const x = mk();
    const t = x.desk.add("secretary", A).todo.id;
    const a = x.desk.chatPost("user", { text: "前", todos: [t] }).message;
    const b = x.desk.chatPost("user", { text: "ふつう" }).message;
    const re = x.reopen();
    expect("quoteTodo" in re.getMessage(a.id)!).toBe(false);
    expect("quoteTodo" in re.getMessage(b.id)!).toBe(false);
  });
  test("読み直しで、文字でない・空の quoteTodo は捨てる", () => {
    const x = mk();
    x.desk.chatPost("user", { text: "ふつう" });
    const bad = (v: unknown, id: string) => JSON.stringify({ k: "msg", id, ts: "2026-11-24T00:00:00Z", by: "user", text: "x", todos: [], quoteTodo: v }) + "\n";
    appendFileSync(join(x.dir, "chat.jsonl"), bad(7, "m5") + bad("", "m6") + bad(["t1"], "m7"));
    const re = x.reopen();
    for (const id of ["m5", "m6", "m7"]) expect("quoteTodo" in re.getMessage(id)!).toBe(false);
  });
  test("付けられるのはユーザーのメッセージだけ。ない TODO・書き方の違う ID は断り、何も保存しない", () => {
    const x = mk();
    const t = x.desk.add("secretary", A).todo.id;
    expect(() => x.desk.chatPost("secretary", { text: "x", todos: [], quoteTodo: t })).toThrow(/ユーザーのメッセージだけ/);
    expect(() => x.desk.chatPost("user", { text: "x", quoteTodo: "t999" })).toThrow();
    expect(() => x.desk.chatPost("user", { text: "x", quoteTodo: 5 as any })).toThrow();
    expect(x.desk.messages).toHaveLength(0);
  });
  test("作業 s は送り元にできない（付け先に入るため断り、何も保存しない）", () => {
    const x = mk();
    const s = x.desk.taskAdd({ title: "作業", priority: 10 }).id;
    expect(() => x.desk.chatPost("user", { text: "はい", quoteTodo: s })).toThrow(/作業 s はメッセージに付けられない/);
    expect(x.desk.messages).toHaveLength(0);
  });
});

describe("quoteTodo の画面（talk-logic.js・todo-tags.js）", () => {
  type El = { tag: string; className: string; textContent: string; attrs: Record<string, string>; kids: El[]; dataset: Record<string, string>; setAttribute(k: string, v: string): void; append(...c: El[]): void; addEventListener(): void };
  const mk2 = (tag: string): El => ({ tag, className: "", textContent: "", attrs: {}, kids: [], dataset: {}, setAttribute(k, v) { this.attrs[k] = v; }, append(...c) { this.kids.push(...c); }, addEventListener() {} });
  const had = (globalThis as any).document;
  beforeAll(() => ((globalThis as any).document = { createElement: mk2 }));
  afterAll(() => ((globalThis as any).document = had));
  const texts = (e: El): string[] => [e.textContent, ...e.kids.flatMap(texts)].filter(Boolean);

  test("枠は quoteTodo だけで決める：付け先が変わっても同じ・付け先だけのメッセージ・前のメッセージ・おかしな値は枠なし", async () => {
    const { fromTodoOf } = (await import("../public/js/views/talk-logic.js")) as any;
    expect(fromTodoOf({ quoteTodo: "t12", todos: [] })).toBe("t12");
    expect(fromTodoOf({ quoteTodo: "t12", todos: ["t99"] })).toBe("t12");
    expect(fromTodoOf({ quoteTodo: "s3", todos: [] })).toBeNull(); // 作業 s は送り元にならない
    expect(fromTodoOf({ todos: ["t12"] })).toBeNull();
    expect(fromTodoOf({})).toBeNull();
    expect(fromTodoOf(undefined)).toBeNull();
    expect(fromTodoOf({ quoteTodo: 12 })).toBeNull();
    expect(fromTodoOf({ quoteTodo: "x12" })).toBeNull();
    expect(fromTodoOf({ quoteTodo: "t12; drop" })).toBeNull();
  });
  test("枠の部品：題名・ID・区分の色・TODO の画面へのリンク。机にないものは ID だけ", async () => {
    const { fromBox } = (await import("../public/js/views/todo-tags.js")) as any;
    const b = fromBox({ id: "t12", title: "見積書の確認" }); // 無印
    expect(b.className).toBe("from-todo t-none");
    expect(b.attrs.href).toBe("#/todo/t12");
    expect(texts(b)).toEqual(["見積書の確認", "t12"]);
    expect(fromBox({ id: "t13", title: "人の返事待ち", turn: "waiting" }).className).toBe("from-todo t-waiting");
    expect(fromBox({ id: "t14", title: "おかしな区分", turn: "you" }).className).toBe("from-todo t-odd"); // 前の版の区分は、今の 2 つにないので赤
    expect(fromBox({ id: "t9" }).className).toBe("from-todo gone"); // 机にない：区分の色を付けない（赤の t-odd にしない）
  });
  test("帯は付け先（todos）で引く。送り元（quoteTodo）は帯に関わらない（付け先を外しても帯は出ない・送り元が付け先に残っていれば帯もある）", async () => {
    const { bandLayout, bandRuns, startsBand } = (await import("../public/js/views/todo-tags.js")) as any;
    const plan = (items: any[]) => bandRuns(items, bandLayout(items).cols).runs.map((r: any) => r.id);
    expect(plan([{ id: "m1", todos: [], quoteTodo: "t1" }])).toEqual([]);
    expect(plan([{ id: "m1", todos: ["t1", "t2"], quoteTodo: "t1" }])).toEqual(["t1", "t2"]);
    // 送り元の枠は、その TODO の帯が始まるメッセージ（見出しが同じ札）では省き、続くメッセージでは出す
    const items = [{ id: "m1", todos: ["t1"], quoteTodo: "t1" }, { id: "m2", todos: ["t1"], quoteTodo: "t1" }];
    const p = bandRuns(items, bandLayout(items).cols);
    expect([startsBand(p, 0, "t1"), startsBand(p, 1, "t1")]).toEqual([true, false]);
  });
  test("枠の出し分け（fromBoxOf）：送り元の帯が始まるメッセージでは省き、続くメッセージでは出す。送り元がなければ出さない", async () => {
    const { bandLayout, bandRuns, fromBoxOf } = (await import("../public/js/views/todo-tags.js")) as any;
    const items = [{ id: "m1", todos: ["t1"], quoteTodo: "t1" }, { id: "m2", todos: ["t1"], quoteTodo: "t1" }];
    const plan = bandRuns(items, bandLayout(items).cols);
    expect(fromBoxOf(plan, 0, "t1", { id: "t1" })).toBeNull(); // 始まるメッセージ：帯の見出しが同じ TODO の札なので、枠は出さない（talk.js の from が従う判断）
    expect(fromBoxOf(plan, 1, "t1", { id: "t1" }).attrs.href).toBe("#/todo/t1"); // 続くメッセージ：枠を出す
    expect(fromBoxOf(plan, 0, null, { id: "t1" })).toBeNull(); // 送り元がなければ出さない（src は fromTodoOf の返り値）
    expect(fromBoxOf(plan, 0, "t9", { id: "t9" }).attrs.href).toBe("#/todo/t9"); // 送り元の帯が付いていない（付け先と別扱いの送り元）：始まらないので、出す
  });
});
