// 画面の見え目を確かめるための、その場かぎりの配信（リポジトリには置かない）
const root = "/home/runner/work/hisho/hisho/engine/public";
const html = `<!doctype html>
<html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<link rel="stylesheet" href="/style.css">
</head><body>
<div id="app"><main id="main"><div class="page todo-page">
  <details class="todo-sec" open><summary class="lane-h"><span class="tag-turn t-you">あなたの番</span><span class="count">5 件</span></summary>
  <div class="todo-rows" id="rows"></div></details>
</div></main></div>
<script type="module">
import { listRow } from "/js/views/todo.js";
import { prioritySelect, priorityEditable } from "/js/views/turns.js";
const todos = [
  { id: "t12", turn: "you", title: "見積書の金額を確かめて A さんに返事をする（長い題名のときの折り返しも見る）", priority: 90, weight: "heavy", due: "2026-11-12" },
  { id: "t13", turn: "you", title: "経費の精算を出す", priority: 50, weight: "mid" },
  { id: "t14", turn: "you", title: "議事録に目を通す", priority: 20, weight: "light", due: "2026-12-01" },
  { id: "t15", turn: "you", title: "重さの付いていない TODO（前の版のまま）", priority: 10 },
  { id: "t16", turn: "you", title: "10 刻みでない優先度（5）", priority: 5, weight: "light" },
];
const box = document.getElementById("rows");
const marks = { t12: "秘書の番", t13: "返信あり", t14: "新規", t15: "", t16: "人待ち" };
const cls = { t12: "t-none", t13: "t-none", t14: "t-none", t15: "t-none", t16: "t-waiting" };
for (const t of todos) {
  box.append(listRow(t, { href: "#/todo/" + t.id, body: "本文の 1 行目をここに出す", last: marks[t.id] ?? "", lastCls: "mark " + (t.turn === "waiting" ? "waiting" : t.id === "t12" ? "owed" : t.id === "t13" ? "answered" : "new"), cls: cls[t.id], dueCls: t.turn ? "" : "due-now", data: { todo: t.id },
    pri: priorityEditable(t) ? prioritySelect(t, () => {}) : null }));
}
document.title = "rows";
</script></body></html>`;

Bun.serve({
  port: 8123,
  fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === "/probe") return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
    return new Response(Bun.file(root + url.pathname));
  },
});
console.log("up");
