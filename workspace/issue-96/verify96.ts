// Issue #96 の終わりの条件を、main（マージ後）の実物で測る
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileDeskStore } from "/home/runner/work/hisho/hisho/engine/lib/adapters/files/desk-store.ts";
import { Desk } from "/home/runner/work/hisho/hisho/engine/lib/core/desk.ts";
import { snapshot } from "/home/runner/work/hisho/hisho/engine/lib/core/desk-view.ts";

const dir = mkdtempSync(join(tmpdir(), "v96-"));
const desk = new Desk(fileDeskStore(dir), () => {});
const A = { title: "確かめる", priority: 50, quote: "元の言葉", link: "https://example.com/x", summary: "要約", detail: "詳細" };
const t = desk.add("secretary", A).todo;
const empty = snapshot(desk);
const m1 = desk.chatPost("user", { text: "お願いします", todos: [t.id] }).message;
const afterUser = snapshot(desk);
const m2 = desk.chatPost("secretary", { text: "進めました", todos: [] }).message; // 受けるだけの返事（付け先なし）
const afterSec = snapshot(desk);
desk.todoDetail(t.id); // TODO を開く（本文を読む）
const afterOpen = snapshot(desk);
desk.markChatRead(m2.id); // チャットを読む
const afterRead = snapshot(desk);
const m3 = desk.chatPost("secretary", { text: "結果です", todos: [t.id] }).message;
const afterTagged = snapshot(desk);
const out = {
  turn: Object.keys({ waiting: 1 }), // 型の確認は別（下の行で実物を見る）
  turnsOfTodo: Object.entries(t).filter(([k]) => k === "turn"),
  mark: { empty: empty.mark[t.id], afterUser: afterUser.mark[t.id], afterSec: afterSec.mark[t.id], afterOpen: afterOpen.mark[t.id], afterRead: afterRead.mark[t.id], afterTagged: afterTagged.mark[t.id] },
  chatUnread: { empty: empty.chatUnread, afterUser: afterUser.chatUnread, afterSec: afterSec.chatUnread, afterOpen: afterOpen.chatUnread, afterRead: afterRead.chatUnread, afterTagged: afterTagged.chatUnread },
  chatRead: { afterSec: afterSec.chatRead, afterRead: afterRead.chatRead },
  turnAfterWaiting: (() => { desk.update("secretary", { id: t.id, turn: "waiting", ...A }); return snapshot(desk).todos.find((x) => x.id === t.id)?.turn; })(),
  turnAfterClear: (() => { desk.update("secretary", { id: t.id, turn: "", ...A }); return snapshot(desk).todos.find((x) => x.id === t.id)?.turn ?? "(none)"; })(),
  version: JSON.parse(readFileSync(join(dir, "todo.json"), "utf8")).version,
};
console.log(JSON.stringify(out, null, 2));
