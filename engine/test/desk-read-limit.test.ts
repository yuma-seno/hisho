// chat_read・task_list が 1 回に返す量の上限（#542）。秘書が呼ぶ道具の形（core/tools.ts）で確かめる。
import { afterAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileDeskStore } from "../lib/adapters/files/desk-store.ts";
import { Desk } from "../lib/core/desk.ts";
import { toolsFor } from "../lib/core/tools.ts";

const MAX = 8000; // 見出し・続きの案内を含めた、1 回の返り値の上限（字）

const root = mkdtempSync(join(tmpdir(), "aw-read-limit-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
let n = 0;

function mk() {
  const dir = join(root, `d${n++}`);
  mkdirSync(dir, { recursive: true });
  const desk = new Desk(fileDeskStore(dir), () => {});
  // 読むだけの道具は机しか使わないので、ほかの口は渡さない
  const tools = Object.fromEntries(toolsFor({ self: { agent: "secretary" }, desk, archive: { available: () => false } } as never, true).map((t) => [t.name, t]));
  // 返り値の上限は、どの呼び出しでも守る
  const call = async (name: "chat_read" | "task_list", args: Record<string, unknown> = {}) => {
    const r = await tools[name].handle(args);
    expect(r.isError).toBeFalsy();
    expect(r.text.length).toBeLessThanOrEqual(MAX);
    return r.text;
  };
  return { desk, tools, call };
}

const range = (k: number) => Array.from({ length: k }, (_, i) => i + 1);
const chatIds = (s: string) => [...s.matchAll(/^(m\d+) \[/gm)].map((x) => x[1]);
const taskIds = (s: string) => [...s.matchAll(/^- \[(s\d+)\]/gm)].map((x) => x[1]);
// 案内の行（「（」で始まる）を除いた中身
const content = (s: string) => s.split("\n").filter((l) => !l.startsWith("（")).join("");
// 重ならない目印を並べた長い文（どこが欠けても分かる）。絵文字はサロゲートペアが割れないことを見る
const long = (name: string, chars: number) => range(Math.ceil(chars / 10)).map((i) => `${name}${i}😀`).join("／");

// 案内の続き（before:／after:／from:／offset:）がなくなるまで読む
async function follow(read: (next?: string) => Promise<string>, notice: RegExp) {
  const pages: string[] = [];
  let next: string | undefined;
  do {
    const page = await read(next);
    pages.push(page);
    next = page.match(notice)?.[1];
    expect(pages.length).toBeLessThan(500);
  } while (next);
  return pages;
}

describe("chat_read の返す量", () => {
  const many = (k: number, chars = 700) => {
    const x = mk();
    for (let i = 1; i <= k; i++) x.desk.chatPost("user", { text: long(`本文${i}-`, chars) });
    return x;
  };
  const all = (k: number) => range(k).map((i) => `m${i}`);

  test("指定なしは新しい方を残し、before: をたどると抜けも重なりもなく全部読める（limit を大きくしても上限は同じ）", async () => {
    const { call } = many(60);
    for (const limit of [undefined, 100]) {
      const pages = await follow((before) => call("chat_read", { before, limit }), /before: (m\d+)/);
      expect(pages.length).toBeGreaterThan(1);
      expect(chatIds(pages[0]).at(-1)).toBe("m60");
      expect(pages.reverse().flatMap(chatIds)).toEqual(all(60));
    }
  });

  test("around は指定した 1 通を残し、before: と after: で前後を全部読める", async () => {
    const { call } = many(60);
    for (const limit of [undefined, 3, 100]) {
      const first = await call("chat_read", { around: "m30", limit });
      expect(chatIds(first)).toContain("m30");
      const older = await follow((before) => call("chat_read", { before: before ?? chatIds(first)[0], limit: 100 }), /before: (m\d+)/);
      const after = first.match(/after: (m\d+)/)![1];
      expect(after).toBe(chatIds(first).at(-1)!);
      const newer = await follow((next) => call("chat_read", { after: next ?? after, limit }), /after: (m\d+)/);
      expect([...older.reverse(), first, ...newer].flatMap(chatIds)).toEqual(all(60));
    }
  });

  test("長い本文は切って知らせ、id と offset で全文を読める", async () => {
    const x = mk();
    const body = long("長文", 30_000);
    x.desk.chatPost("user", { text: body });
    x.desk.chatPost("user", { text: "次" });
    const list = await x.call("chat_read");
    expect(chatIds(list)).toEqual(["m1", "m2"]);
    expect(list).not.toContain(body);
    expect(list).toContain('id: "m1"');
    expect(chatIds(await x.call("chat_read", { around: "m1" }))).toContain("m1");
    const pages = await follow((offset) => x.call("chat_read", { id: "m1", offset: offset && Number(offset) }), /offset: (\d+)/);
    expect(pages.length).toBeGreaterThan(3);
    for (const p of pages) expect(p.isWellFormed()).toBe(true);
    expect(pages.map(content).join("")).toContain(body);
  });

  test("todo で絞っても上限内で、同じ todo と before: で全部読める", async () => {
    const x = mk();
    const { id } = x.desk.add("secretary", { title: "題", priority: 50, quote: "元の言葉です", link: "https://example.com/x", detail: "試験", summary: "試験" } as never).todo;
    for (let i = 1; i <= 80; i++) x.desk.chatPost("user", { text: long(`本文${i}-`, 700), todos: i % 2 ? [id] : [] });
    const pages = await follow((before) => x.call("chat_read", { todo: id, before }), /before: (m\d+)/);
    expect(pages.reverse().flatMap(chatIds)).toEqual(range(40).map((i) => `m${i * 2 - 1}`));
  });

  test("ない id は断る", async () => {
    const { tools } = many(1);
    for (const args of [{ id: "m9" }, { after: "m9" }]) expect((await tools.chat_read.handle(args)).isError).toBe(true);
  });
});

describe("task_list の返す量", () => {
  const add = (desk: Desk, title: string, memo: string) => desk.taskAdd({ title, priority: 50, memo }).id;

  test("件数が多ければ、from: をたどると抜けも重なりもなく全部読める（all の済んだ作業も）", async () => {
    const x = mk();
    const ids = range(60).map((i) => add(x.desk, `作業${i}`, long(`メモ${i}-`, 500)));
    for (const id of ids.slice(40)) x.desk.taskDone(id, "終わり");
    for (const [all, want] of [[false, ids.slice(0, 40)], [true, ids]] as const) {
      const pages = await follow((from) => x.call("task_list", { all, from: from && Number(from) }), /from: (\d+)/);
      expect(pages.length).toBeGreaterThan(1);
      expect(pages.flatMap(taskIds).sort()).toEqual([...want].sort());
    }
  });

  test("長い memo は切っても末尾の閉じた理由が残り、id と offset で全文を読める", async () => {
    const x = mk();
    const memo = long("経過", 30_000);
    const id = add(x.desk, "長い作業", memo);
    x.desk.taskDone(id, "閉じた理由はこれ");
    const list = await x.call("task_list", { all: true });
    expect(list).not.toContain(memo);
    expect(list).toContain("閉じた理由はこれ");
    expect(list).toContain(`id: "${id}"`);
    const pages = await follow((offset) => x.call("task_list", { id, offset: offset && Number(offset) }), /offset: (\d+)/);
    for (const p of pages) expect(p.isWellFormed()).toBe(true);
    const read = pages.map(content).join("");
    expect(read).toContain(memo);
    expect(read).toContain("閉じた理由はこれ");
  });

  test("ない id は断る", async () => {
    const { tools } = mk();
    expect((await tools.task_list.handle({ id: "s9" })).isError).toBe(true);
  });
});
