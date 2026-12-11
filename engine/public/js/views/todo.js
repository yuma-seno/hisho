// TODO：ユーザーのやること。いちばん上の見出しは区分（あなたのTODO が先、待ち、区分がおかしいものは最後）で、切り替えが変わってもここは動かない。
// その中を、上の帯の切り替えで選んだ見方（印ごと＝新規・返信あり・実施中、PJ ごと＝案件、なし＝分けない）で組み直す。選んだほうはこの端末に覚える。
// 印ごとはあなたのTODO の中だけを組み直す（サーバーは済んでいない TODO すべてに印を入れるが、画面は待ちの行には出さない）。PJ ごとは区分のどちらにも当て、PJ のないものはその中で最後に置く。なしは区分の見出しの中を分けない。
// 見出しを押すと畳める（こちらもこの端末に覚える）。
// 一覧の行に出すのは題名だけ。題名のすぐ左に印（新規・返信あり・実施中）か区分（待ち）を置き、右に PJ・期限・優先度・番号を並べる（1 段）。
// 札の意味は、カーソルを合わせたときのチップ（title 属性。重さの札と同じ仕組み）で出す。
// 列の幅は行の間で同じにする（題名の長さで、右の列の位置が動かない）。行の高さが変わるのは、題名が 2 行に折り返したときだけ。
// 説明文（body）は出さない。
// 行を押すと詳細（todo-dialog.js。URL は #/todo/<ID>）が画面に重なって開く。上に「次にやること」を 1 行。右上の時計の印は、変化の画面への入口。
// 済んだにする・戻すは、詳細の中のボタンだけ（一覧の行には置かない。区分・PJ・付け先はあなたからは直さない。秘書にチャットで頼む）。
// 変えられるのは優先度だけ（行の札を押して 0〜100 を 10 刻みで選ぶ。済んだ TODO は札のまま）。重さ（軽・中・重）は秘書が付ける札で、あなたからは変えられない。
// 区分と並び（優先度の順）はサーバーが決めて渡す。ここは並べるだけ
import { send } from "../conn.js";
import { fold, migrateFold } from "../fold.js";
import { S } from "../state.js";
import { div, dueText, h, isDue, plain, store } from "../util.js";
import { listTabs, nextLine } from "./next-line.js";
import { groupByMark, groupByPj, groupByTurn } from "./talk-logic.js";
import { MARK_TIPS, MARKS, TURN_LABELS, TURN_TIPS, TURNS, markLabel, pjTag, priorityEditable, prioritySelect, priorityTag, weightTag } from "./turns.js";

// 期限の近さ：過ぎた・今日・明日 → 赤、3 日以内 → 黄（期限は日付だけ。日付でない値は色を付けない）
export function dueClass(due) {
  if (!isDue(due)) return "";
  const now = new Date();
  const [y, m, dd] = due.split("-").map(Number);
  const days = Math.floor((new Date(y, m - 1, dd) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
  return days <= 1 ? "due-now" : days <= 3 ? "due-soon" : "";
}

// 一覧の見方。切り替えは見出しの帯に置き、選んだほうをこの端末に覚える（store のならい）。
// 前の版の「区分ごと」（turn）は、印ごと（mark）として読む（mark・pj・none のどれでもない値は mark。移し替えはしない）
const GROUP = "todo.group";
const groupMode = () => {
  const v = store.get(GROUP, "mark");
  return v === "pj" || v === "none" ? v : "mark";
};

migrateFold(store, fold); // 前の版の「済んだ」の開け閉めを引き継ぐ

export function show(_route, ui) {
  ui.setHead({ title: "TODO" });
  render(ui);
}
export function refresh(what, _route, ui) {
  if (what === "desk" || what === "tick" || what === "refs") render(ui);
}

// 行に重ねる空の a（押すと開くのは行のどこでも）。中身を a で包まないのは、a の中に優先度の選択を置けないため（置くと、選ぼうとしただけで詳細が開く）。
// 中身が文字でないので、読み上げ名は aria-label が持つ
const rowLink = (t, href) => h("a", { class: "todo-row-link", href, "aria-label": `${t.id} ${t.title}（詳細を開く）` });
// 期限の札。過ぎた・今日・明日は色を付ける（待ちは相手の都合なので、呼ぶ側が色を渡さない）
const dueCell = (t, dueCls) =>
  h("span", { class: "c-due" }, t.due ? h("span", { class: `due ${t.doneAt ? "" : dueCls}`.trim(), text: isDue(t.due) ? `期限 ${dueText(t.due)}` : "期限がおかしい" }) : null);
// 優先度の列（作業の行）。重さの札と、優先度の札か選択。行に重ねたリンクより上に置く（選択を押せるように。重さの札の説明も出る）
const priCell = (t, pri) => h("span", { class: "c-pri" }, weightTag(t), pri ?? priorityTag(t));

// 秘書の作業の 1 行（TODO の一覧は todoRow）。t：{ id, title, priority?, weight?, due?, doneAt? }。
// opts：href（開く先）・body（2 行目に出す文）・last（右端の列）・lastCls（右端の列に足す class）・cls（行に足す class）・dueCls（期限の色）・data（行に付ける data）・pri（優先度の列に札の代わりに置くもの）
export function listRow(t, { href, body = "", last = "", lastCls = "", cls = "", dueCls = "", data = {}, pri = null }) {
  const bodyLine = plain(body.split("\n").find((l) => l.trim()) ?? "");
  return h(
    "div",
    { class: `todo-row ${cls}${t.doneAt ? " done" : ""}`.trim(), data },
    rowLink(t, href),
    h("span", { class: "todo-row-title", text: t.title }),
    bodyLine ? h("div", { class: "todo-row-l2", text: bodyLine }) : null,
    h("span", { class: "tag-id", text: t.id }),
    dueCell(t, dueCls),
    h("span", { class: `c-last todo-last ${lastCls}`.trim(), text: last }),
    priCell(t, pri),
  );
}

// TODO の 1 行（1 段）。左からリング・印（新規・返信あり・実施中か、区分の待ち）・題名、右に PJ・期限・重さ・番号。
// 題名だけが伸び、長いときは 2 行で折る（style.css の .with-badges）。PJ は欄の幅で省略し、全文はチップで出す。
// 重さは優先度のリングと同じ列に置かない：左に 3 つ並べると題名がその分だけ狭くなる（#188 で選んだ形）
// opts は listRow のうち、href・cls・dueCls・data・pri（body・last は無い）
export function todoRow(t, { href, cls = "", dueCls = "", data = {}, pri = null }) {
  return h(
    "div",
    { class: `todo-row with-badges ${cls}${t.doneAt ? " done" : ""}`.trim(), data },
    rowLink(t, href),
    h("span", { class: "c-pri" }, pri ?? priorityTag(t)),
    markBadge(t),
    h("span", { class: "todo-row-title", text: t.title }),
    h("span", { class: "c-pj" }, pjTag(t)),
    dueCell(t, dueCls),
    h("span", { class: "c-wt" }, weightTag(t)),
    h("span", { class: "tag-id", text: t.id, title: "TODO の番号（詳細の URL と、秘書とのやりとりに使う）" }),
  );
}

// 題名の左の札：区分（待ち）か、書き込みから決まる印（新規・返信あり・実施中）の、どちらか 1 つ（サーバーの snapshot.mark）。
// 待ちの TODO に印は出さない（ボールは相手にある）。意味はチップ（title）で出す
function markBadge(t) {
  if (t.turn) {
    const label = TURN_LABELS[t.turn];
    if (label) return h("span", { class: `turn-badge ${t.turn}`, text: label, title: TURN_TIPS[t.turn] });
    return h("span", { class: "turn-badge bad", text: "区分がおかしい", title: `読んだ値：${JSON.stringify(t.turn)}` });
  }
  const m = S.desk?.mark?.[t.id];
  const label = markLabel(m);
  return label ? h("span", { class: `mark-badge ${m}`, text: label, title: MARK_TIPS[m] }) : null;
}
function row(t) {
  return todoRow(t, {
    href: `#/todo/${encodeURIComponent(t.id)}`,
    cls: `t-${t.turn ? (TURN_LABELS[t.turn] ? t.turn : "odd") : "none"}`,
    dueCls: t.turn ? "" : dueClass(t.due),
    data: { todo: t.id },
    pri: priorityEditable(t) ? prioritySelect(t, (priority) => send({ type: "todoPriority", id: t.id, priority })) : null,
  });
}

// 見方の切り替え（見出しの帯の右端、時計の印の左に置く）。どの見方でも、区分（あなたのTODO・待ち）の見出しは消えない。
// 押したらその場で組み直し、次に開いたときも同じ見方にする
function groupSwitch(ui) {
  const cur = groupMode();
  const b = (k, name, tip) => h("button", { type: "button", class: cur === k ? "on" : "", "aria-pressed": String(cur === k), title: tip, text: name, onclick: () => (cur === k ? null : (store.set(GROUP, k), render(ui))) });
  return h(
    "div",
    { class: "group-sw", role: "group", "aria-label": "一覧の見方" },
    b("none", "なし", "まとめずに並べる。あなたのTODO・待ちの見出しは残り、中はまとめない"),
    b("none", "なし", "まとめずに並べる。あなたのTODO・待ちの見出しは残り、中はまとめない"),
    b("mark", "印ごと", "印（新規・返信あり・実施中）ごとにまとめて見る。あなたのTODO・待ちの見出しは残り、待ちの並びは変わらない"),
    b("pj", "PJ ごと", "PJ（案件）ごとにまとめて見る。あなたのTODO・待ちの見出しは残り、PJ のないものはその中で最後"),
  );
}

// 畳める区分。開け閉めは fold に控える（k：キー、dflt：控えがないときに開くか）
export function section(k, dflt, head, rows, cls = "") {
  const d = h("details", { class: `todo-sec ${cls}`.trim() }, h("summary", { class: "lane-h" }, ...head), h("div", { class: "todo-rows" }, ...rows));
  d.open = fold.get(k, dflt);
  d.ontoggle = () => fold.set(k, d.open, dflt);
  return d;
}

// 見出しに添える件数
const countOf = (n) => h("span", { class: "count", text: `${n} 件` });

// 印のまとまりの見出し。行の札（markBadge）と同じ見た目にして、どの印のまとまりかがひと目で分かるようにする。印が読めない行のまとまりは灰色の札
const markHead = (m) =>
  m
    ? h("span", { class: `mark-badge ${m}`, text: markLabel(m), title: MARK_TIPS[m] })
    : h("span", { class: "tag", text: "印なし", title: "印なし：印が読めないときだけ出る" });

// 区分の中の組み方（選ばれた見方）。返り値は中のまとまり（{ key, head, items }）で、空なら分けない。
// 印ごとはあなたのTODO の中だけを組み直す（印は済んでいない TODO すべてに入る。待ちの行に画面が出さないだけ）。PJ ごとは、あなたのTODO にも待ちにも当てる。なしは、区分の見出しの中を分けない
function innerGroups(g, mode) {
  if (mode === "none") return [];
  if (mode === "pj") return groupByPj(g.items).map((p) => ({ key: `todo:${g.turn}:pj:${p.pj}`, head: [h("span", { class: "tag", text: p.pj })], items: p.items }));
  if (g.turn) return [];
  return groupByMark(g.items, S.desk?.mark ?? {}, MARKS).map((m) => ({ key: `todo:${g.turn}:m:${m.mark || "none"}`, head: [markHead(m.mark)], items: m.items }));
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
  const mode = groupMode();
  // 見出しは区分で固定（無印が先、区分がおかしいものは最後）。その中を、選ばれた見方で組み直す
  for (const g of groupByTurn(live, TURNS)) {
    const name = g.turn === "odd" ? "区分がおかしいもの" : (TURN_LABELS[g.turn] ?? "区分がおかしいもの");
    const cls = g.turn === "" ? "none" : g.turn; // 無印は色の名前がない（t-none）
    const inner = innerGroups(g, mode);
    const rows = inner.length ? inner.map((s) => section(s.key, true, [...s.head, countOf(s.items.length)], s.items.map(row), "todo-sub")) : g.items.map(row);
    page.append(section(`todo:${g.turn}`, true, [h("span", { class: `tag-turn t-${cls}`, text: name }), countOf(g.items.length)], rows));
  }
  const done = S.desk.todos.filter((t) => t.doneAt).sort((a, b) => String(b.doneAt).localeCompare(String(a.doneAt)));
  if (done.length) page.append(section("todo:done", false, [h("span", { text: "済んだ" }), h("span", { class: "count", text: String(done.length) }), h("small", { text: "直近 7 日" })], done.map(row), "todo-done"));
  box.replaceChildren(page);
}
