// todo.json の version 1〜3 から 4 への移行（#565）。机を開き、フォルダに残ったものと道具の返りで確かめる
import { describe, expect, test } from "bun:test";
import { mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { fileDeskStore } from "../lib/adapters/files/desk-store.ts";
import { Desk } from "../lib/core/desk.ts";
import { AT, newDir, openDesk, put, readJson, setup } from "./node-helpers.ts";

const Q = { quote: "元の言葉", link: "https://example.com/x", createdAt: AT, updatedAt: AT };
const todo = (id: string, o: Record<string, unknown> = {}) => ({ id, title: `題${id}`, priority: 50, ...Q, ...o });
const work = (id: string, o: Record<string, unknown> = {}) => ({ id, title: `作業${id}`, priority: 50, createdAt: AT, updatedAt: AT, ...o });
const v3 = () => ({
  version: 3,
  seq: 40,
  workSeq: 30,
  items: [
    todo("t1", { pj: "経費精算", body: "<p>説明の本文</p>" }),
    todo("t2", { pj: "経費精算", turn: "waiting" }),
    todo("t3"),
    todo("t4", { doneAt: AT, doneBy: "user", title: "済んだ話" }),
    { broken: "読めない行の印" },
  ],
  works: [work("s1", { todo: "t1" }), work("s2", { doneAt: AT, title: "済んだ作業" })],
});

const desk = (data: unknown = v3()) => {
  const dir = newDir();
  put(join(dir, "todo.json"), data);
  return dir;
};
const saved = (dir: string) => readJson(join(dir, "todo.json"));
const find = (dir: string, id: string): any => saved(dir).nodes.find((x: any) => x.id === id);
const top = (dir: string, id: string) => find(dir, find(dir, id).in);
const backups = (dir: string) => readdirSync(dir).filter((f) => f.startsWith("todo.json.bak-"));

// 移った後の形。どの段で落ちてやり直しても同じになる
function expectMigrated(dir: string) {
  const f = saved(dir);
  expect(f.version).toBe(4);
  expect(f.items).toBeUndefined();
  expect(f.works).toBeUndefined();
  expect(find(dir, "t1")).toMatchObject({ kind: "hand", title: "題t1" });
  expect(find(dir, "t2").kind).toBe("wait");
  expect(find(dir, "s1").kind).toBe("ai");
  expect(find(dir, "t4")).toBeUndefined();
  expect(find(dir, "s2")).toBeUndefined();
  const done = readFileSync(join(dir, "done-v3.json"), "utf8");
  for (const s of ["済んだ話", "済んだ作業"]) expect(done.split(s).length).toBe(2); // 重ならず 1 回ずつ
}

describe("version 3 から", () => {
  test("開いているものをノードにし、済んだものは done-v3.json に移す。控えを作る", () => {
    const dir = desk();
    openDesk(dir);
    expectMigrated(dir);
    expect(backups(dir)).toHaveLength(1);
    expect(readJson(join(dir, backups(dir)[0]))).toEqual(v3());
  });
  test("一番上は PJ ごと（ない TODO は「未整理」）。作業は TODO の子にせず、TODO の ID を memo に残す", () => {
    const dir = desk();
    openDesk(dir);
    expect(top(dir, "t1").title).toBe("経費精算");
    expect(top(dir, "t2").id).toBe(top(dir, "t1").id);
    expect(top(dir, "t3").title).toBe("未整理");
    expect(find(dir, "s1").in).not.toBe("t1");
    expect(find(dir, "s1").memo).toContain("t1");
  });
  test("TODO の説明は、材料の HTML になる", () => {
    const dir = desk();
    openDesk(dir);
    expect(find(dir, "t1").card.materials).toEqual([expect.objectContaining({ type: "html", html: "<p>説明の本文</p>" })]);
  });
  test("形の読めない行と、t・s の最大番号を引き継ぐ", () => {
    const dir = desk();
    openDesk(dir);
    expect(readFileSync(join(dir, "todo.json"), "utf8")).toContain("読めない行の印");
    expect(saved(dir)).toMatchObject({ seq: 40, workSeq: 30 });
    openDesk(dir); // 移した後の読み直しでも落とさない
    expect(saved(dir)).toMatchObject({ seq: 40, workSeq: 30 });
  });
  test("移さなかった古い記録は、node_read で読める", async () => {
    const d = setup({ todo: v3() });
    expect((await d.call("node_read", { id: "t4" })).text).toContain("済んだ話");
    expect((await d.call("node_read", { id: "s2" })).text).toContain("済んだ作業");
  });
  test("秘書への知らせは 1 回。返事を待たせている TODO と、agent.md の道具名の直しを伝える", () => {
    const dir = desk();
    put(join(dir, "chat.jsonl"), JSON.stringify({ k: "msg", id: "m1", ts: AT, by: "user", text: "どうなった", todos: ["t3"] }) + "\n");
    const notes = openDesk(dir).startupNotes.join("\n");
    expect(notes).toContain("t3");
    expect(notes).toContain("agent.md");
    expect(openDesk(dir).startupNotes).toEqual([]);
  });
});

describe("前の版", () => {
  test("version 2 は、直す区分がなくても 4 に書き換える", () => {
    const dir = desk({ version: 2, seq: 5, items: [todo("t1")], works: [] });
    openDesk(dir);
    expect(saved(dir).version).toBe(4);
    expect(find(dir, "t1").kind).toBe("hand");
  });
  test("version 1（lane）から移す。秘書の段の TODO は作業になる", () => {
    const dir = desk({ items: [todo("t1", { lane: "user" }), todo("t2", { lane: "wait" }), todo("t3", { lane: "sec" })] });
    openDesk(dir);
    expect(saved(dir).version).toBe(4);
    expect(find(dir, "t1").kind).toBe("hand");
    expect(find(dir, "t2").kind).toBe("wait");
    expect(saved(dir).nodes.find((x: any) => x.title === "題t3").kind).toBe("ai");
  });
  test("新しい版（5）は書き換えず、移さない", () => {
    const data = { version: 5, nodes: [] };
    const dir = desk(data);
    openDesk(dir);
    expect(saved(dir)).toEqual(data);
    expect(readdirSync(dir)).not.toContain("done-v3.json");
  });
});

describe("途中で落ちても、やり直せる", () => {
  // 書けないように、書き先（または書きかけの名前）をフォルダにする
  for (const [name, blocked] of [["済んだ記録が書けない", "done-v3.json"], ["version 4 が書けない", "todo.json.tmp"]])
    test(`${name}ときは todo.json を前の版のまま残し、直れば移る`, () => {
      const dir = desk();
      mkdirSync(join(dir, blocked, "x"), { recursive: true });
      if (blocked === "done-v3.json") mkdirSync(join(dir, "done-v3.json.tmp", "x"), { recursive: true });
      openDesk(dir);
      expect(saved(dir)).toEqual(v3());
      rmSync(join(dir, blocked), { recursive: true, force: true });
      rmSync(join(dir, "done-v3.json.tmp"), { recursive: true, force: true });
      openDesk(dir);
      expectMigrated(dir);
    });
  test("控えが作れないときは todo.json を前の版のまま残して何も移さず、直れば移る", () => {
    const dir = desk();
    const store = fileDeskStore(dir);
    new Desk({ ...store, backup: () => { throw new Error("控えが作れない"); } }, () => {});
    expect(saved(dir)).toEqual(v3());
    expect(readdirSync(dir)).not.toContain("done-v3.json");
    openDesk(dir);
    expectMigrated(dir);
  });
  test("書きかけの done-v3.json が残っていても、作り直す", () => {
    const dir = desk();
    put(join(dir, "done-v3.json"), '{"items":[');
    openDesk(dir);
    expectMigrated(dir);
  });
});
