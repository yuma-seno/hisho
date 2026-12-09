// 前の版（version 2・区分 3 つ）の机を、main で読む
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileDeskStore } from "/home/runner/work/hisho/hisho/engine/lib/adapters/files/desk-store.ts";
import { Desk } from "/home/runner/work/hisho/hisho/engine/lib/core/desk.ts";
const dir = mkdtempSync(join(tmpdir(), "v96b-"));
const at = "2026-11-01T00:00:00.000Z";
writeFileSync(join(dir, "todo.json"), JSON.stringify({ version: 2, seq: 3, workSeq: 0, items: [
  { id: "t1", turn: "you", title: "あなたの番だった", priority: 50, createdAt: at, updatedAt: at },
  { id: "t2", turn: "working", title: "秘書が対応中だった", priority: 40, createdAt: at, updatedAt: at },
  { id: "t3", turn: "waiting", title: "人待ちだった", priority: 30, createdAt: at, updatedAt: at },
], works: [] }));
const desk = new Desk(fileDeskStore(dir), () => {});
console.log(JSON.stringify({
  todos: desk.todos.map((t) => [t.id, t.turn ?? "(無印)"]),
  version: JSON.parse(readFileSync(join(dir, "todo.json"), "utf8")).version,
  backups: readdirSync(dir).filter((f) => f.includes("bak")),
  notes: desk.startupNotes,
  readOnly: desk.readOnly ?? null,
}, null, 2));
