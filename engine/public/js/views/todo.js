// TODO：ユーザーのやること。区分ごと（無印が上）、または PJ（案件）ごとにまとめる。どちらで見るかは、上の帯の切り替えで選び、この端末に覚える。
// 見出しを押すと畳める（こちらもこの端末に覚える）。PJ のないものは「PJ なし」にまとめ、最後に置く。
// 行の右端は印：無印の TODO は、付いたチャットの書き込みから決まる（新規・返信あり・秘書の番）。人待ちは「人待ち」。既読や、開いたことでは変わらない
// 行を押すと詳細（todo-dialog.js。URL は #/todo/<ID>）が画面に重なって開く。上に「次にやること」を 1 行。右上の時計の印は、変化の画面への入口。
// 済んだにする・戻すは、詳細の中のボタンだけ（一覧の行には置かない。区分・PJ・付け先はあなたからは直さない。秘書にチャットで頼む）。
// 変えられるのは優先度だけ（行の札を押して 0〜100 を 10 刻みで選ぶ。済んだ TODO は札のまま）。重さ（軽・中・重）は秘書が付ける札で、あなたからは変えられない。
// 区分と並び（優先度の順）はサーバーが決めて渡す。ここは並べるだけ
import { send } from "../conn.js";
import { fold, migrateFold } from "../fold.js";
import { S } from "../state.js";
import { div, dueText, h, isDue, plain, store } from "../util.js";
import { listTabs, nextLine } from "./next-line.js";
import { groupByPj, groupByTurn } from "./talk-logic.js";
import { TURN_LABELS, TURNS, markLabel, priorityEditable, prioritySelect, priorityTag, weightTag } from "./turns.js";

// 期限の近さ：過ぎた・今日・明日 → 赤、3 日以内 → 黄（期限は日付だけ。日付でない値は色を付けない）
export function dueClass(due) {
  if (!isDue(due)) return "";
  const now = new Date();
  const [y, m, dd] = due.split("-").map(Number);
  const days = Math.floor((new Date(y, m - 1, dd) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
  return days <= 1 ? "due-now" : days <= 3 ? "due-soon" : "";
}

// 一覧の見方。切り替えは見出しの帯に置き、選んだほうをこの端末に覚える（store のならい）
const GROUP = "todo.group";
const groupMode = () => (store.get(GROUP, "turn") === "pj" ? "pj" : "turn");

migrateFold(store, fold); // 前の版の「済んだ」の開け閉めを引き継ぐ

export function show(_route, ui) {
  ui.setHead({ title: "TODO" });
  render(ui);
}
export function refresh(what, _route, ui) {
  if (what === "desk" || what === "tick" || what === "refs") render(ui);
}

// 一覧の 1 行（TODO も、秘書の作業も同じ作り）。t：{ id, title, priority?, weight?, due?, doneAt? }。opts：href（開く先）・body（2 行目に出す文）・last（右端の列）・lastCls（右端の列に足す class）・cls（行に足す class）・dueCls（期限の色）・data（行に付ける data）・pri（優先度の列に札の代わりに置くもの）
// 押すと開くリンクは、中身を持たない a を style.css で行に重ねる（a の中に選択は置けない。中身を a で包むと、行の列が a の箱に収まらない）。
// 読み上げ名は aria-label（中の文字が無いため）。優先度の列はリンクの下に敷かない（重さの札の説明を出し、選択を押せるように）
export function listRow(t, { href, body = "", last = "", lastCls = "", cls = "", dueCls = "", data = {}, pri = null }) {
  const bodyLine = plain(body.split("\n").find((l) => l.trim()) ?? "");
  const due = t.due ? h("span", { class: `due ${t.doneAt ? "" : dueCls}`.trim(), text: isDue(t.due) ? `期限 ${dueText(t.due)}` : "期限がおかしい" }) : null;
  return h(
    "div",
    { class: `todo-row ${cls}${t.doneAt ? " done" : ""}`.trim(), data },
    h("a", { class: "todo-row-link", href, "aria-label": `${t.id} ${t.title}（詳細を開く）` }),
    h("span", { class: "todo-row-title", text: t.title }),
    bodyLine ? h("div", { class: "todo-row-l2", text: bodyLine }) : null,
    h("span", { class: "tag-id", text: t.id }),
    h("span", { class: "c-due" }, due),
    h("span", { class: `c-last todo-last ${lastCls}`.trim(), text: last }),
    h("span", { class: "c-pri" }, weightTag(t), pri ?? priorityTag(t)),
  );
}
// 行の右端の印。人待ちはそのまま「人待ち」、無印は書き込みから決まる印（サーバーの snapshot.mark）
function markOf(t) {
  if (t.turn) return { text: TURN_LABELS[t.turn] ?? `区分がおかしい（${t.turn}）`, cls: "waiting" };
  const m = S.desk?.mark?.[t.id];
  return m ? { text: markLabel(m), cls: m } : { text: "", cls: "" };
}
function row(t) {
  const mark = markOf(t);
  return listRow(t, {
    href: `#/todo/${encodeURIComponent(t.id)}`,
    body: t.body ?? "",
    last: mark.text,
    lastCls: `mark ${mark.cls}`.trim(),
    cls: `t-${t.turn ? (TURN_LABELS[t.turn] ? t.turn : "odd") : "none"}`,
    dueCls: t.turn ? "" : dueClass(t.due),
    data: { todo: t.id },
    pri: priorityEditable(t) ? prioritySelect(t, (priority) => send({ type: "todoPriority", id: t.id, priority })) : null,
  });
}

// 見方の切り替え（見出しの帯に置く）。押したらその場で組み直し、次に開いたときも同じ見方にする
function groupSwitch(ui) {
  const cur = groupMode();
  const b = (k, name, tip) => h("button", { type: "button", class: cur === k ? "on" : "", "aria-pressed": String(cur === k), title: tip, text: name, onclick: () => (cur === k ? null : (store.set(GROUP, k), render(ui))) });
  return h("div", { class: "group-sw", role: "group", "aria-label": "一覧の見方" }, b("turn", "区分ごと", "区分（あなたの番・人待ち・秘書が対応中）ごとにまとめて見る"), b("pj", "PJ ごと", "PJ（案件）ごとにまとめて見る。PJ のないものは最後"));
}

// 畳める区分。開け閉めは fold に控える（k：キー、dflt：控えがないときに開くか）
export function section(k, dflt, head, rows, cls = "") {
  const d = h("details", { class: `todo-sec ${cls}`.trim() }, h("summary", { class: "lane-h" }, ...head), h("div", { class: "todo-rows" }, ...rows));
  d.open = fold.get(k, dflt);
  d.ontoggle = () => fold.set(k, d.open, dflt);
  return d;
}

function render(ui) {
  const box = ui.scroll("todo");
  const page = div("page todo-page");
  page.append(listTabs("todo", groupSwitch(ui)));
  if (!S.desk) return box.replaceChildren(page, div("empty", "読み込み中…"));
  const nl = nextLine();
  if (nl) page.append(nl);
  const live = S.desk.todos.filter((t) => !t.doneAt); // 区分 → 優先度の順はサーバーが決めている
  if (!live.length) page.append(div("empty big", "TODO はありません"));
  if (groupMode() === "pj") {
    for (const g of groupByPj(live)) page.append(section(`todo:pj:${g.pj}`, true, [h("span", { class: "tag", text: g.pj }), h("span", { class: "count", text: `${g.items.length} 件` })], g.items.map(row)));
  } else {
    for (const g of groupByTurn(live, TURNS)) {
      const name = g.turn === "odd" ? "区分がおかしいもの" : (TURN_LABELS[g.turn] ?? "区分がおかしいもの");
      const cls = g.turn === "" ? "none" : g.turn; // 無印は色の名前がない（t-none）
      page.append(section(`todo:${g.turn}`, true, [h("span", { class: `tag-turn t-${cls}`, text: name }), h("span", { class: "count", text: `${g.items.length} 件` })], g.items.map(row)));
    }
  }
  const done = S.desk.todos.filter((t) => t.doneAt).sort((a, b) => String(b.doneAt).localeCompare(String(a.doneAt)));
  if (done.length) page.append(section("todo:done", false, [h("span", { text: "済んだ" }), h("span", { class: "count", text: String(done.length) }), h("small", { text: "直近 7 日" })], done.map(row), "todo-done"));
  box.replaceChildren(page);
}
