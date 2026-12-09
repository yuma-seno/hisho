// 起動経路（boot/server.ts を読んだ時点で机ができる）が、未ダウンロードのファイルで落ちないことを本物のファイルで確かめる
import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const ws = process.env.HISHO_WORKSPACE!;
const desk = join(ws, "secretary", "desk");
mkdirSync(desk, { recursive: true });
const at = "2026-11-01T00:00:00.000Z";
writeFileSync(join(desk, "todo.json"), JSON.stringify({ version: 2, seq: 1, workSeq: 0, items: [{ id: "t1", turn: "you", title: "本物の TODO", priority: 50, createdAt: at, updatedAt: at }], works: [] }));
writeFileSync(join(desk, "chat.jsonl"), JSON.stringify({ k: "msg", id: "m1", by: "user", ts: at, text: "前の会話", todos: [] }) + "\n");
chmodSync(join(desk, "chat.jsonl"), 0o000); // 未ダウンロードのプレースホルダーの代わり
try {
  const { desk: d } = await import("/home/runner/work/hisho/hisho/engine/lib/app/desk-instance.ts");
  console.log("机を作れた（落ちなかった） readOnly=", JSON.stringify(d.readOnly), "unread=", JSON.stringify(d.startupNotes.filter((s) => s.includes("未ダウンロード")).length), "todos=", d.todos.map((t) => t.id));
} catch (e) {
  console.log("落ちた:", e instanceof Error ? e.message : e);
}
chmodSync(join(desk, "chat.jsonl"), 0o600);
writeFileSync(join(desk, "chat.jsonl"), JSON.stringify({ k: "msg", id: "m1", by: "user", ts: at, text: "前の会話", todos: [] }) + "\n");
const { desk: d } = await import("/home/runner/work/hisho/hisho/engine/lib/app/desk-instance.ts");
console.log("読み直し:", d.retryUnread(), "readOnly=", JSON.stringify(d.readOnly), "messages=", d.messages.map((m) => m.id));
