import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Desk } from "/home/runner/work/hisho/hisho/engine/lib/core/desk.ts";
import { fileDeskStore } from "/home/runner/work/hisho/hisho/engine/lib/adapters/files/desk-store.ts";
const dir = "/tmp/atomaton-workspace/probe-desk";
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, "todo.json"), JSON.stringify({ version: 3, seq: 2, workSeq: 0, items: [
  { id: "t1", title: "返事が要る", priority: 50, createdAt: "2026-11-01T00:00:00.000Z", updatedAt: "2026-11-01T00:00:00.000Z" },
  { id: "t2", title: "外の人待ち", turn: "waiting", priority: 60, createdAt: "2026-11-01T00:00:00.000Z", updatedAt: "2026-11-01T00:00:00.000Z" },
], works: [] }));
writeFileSync(join(dir, "chat.jsonl"), [
  { k: "msg", id: "m1", by: "user", ts: "2026-11-02T00:00:00.000Z", text: "a", todos: ["t1"] },
  { k: "msg", id: "m2", by: "secretary", ts: "2026-11-03T00:00:00.000Z", text: "b", todos: [] },
].map((x) => JSON.stringify(x)).join("\n") + "\n");
const d = new Desk(fileDeskStore(dir), () => {});
console.log(d.todoText());
console.log("---- detail t1");
console.log(d.todoDetail("t1"));
