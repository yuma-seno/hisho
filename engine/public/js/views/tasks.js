// 作業：秘書がやっていること（読むだけ）。開いているものと、7 日以内に済んだもの。TODO の一覧（todo.js）と同じ行・畳める区分で並べる。
// 行を押すと詳細（todo-dialog.js。URL は #/tasks/<s の ID>）が画面に重なって開く。7 日より前に済んだ作業も、番号で開ける（詳細がサーバーから引く）
import { S } from "../state.js";
import { div, h } from "../util.js";
import { listTabs, nextLine } from "./next-line.js";
import { dueClass, listRow, section } from "./todo.js";

export function show(_route, ui) {
  ui.setHead({ title: "作業" });
  render(ui);
}
export function refresh(what, _route, ui) {
  if (what === "desk" || what === "tick" || what === "refs") render(ui);
}

// 一覧の並び：開いているものはサーバーが優先度の順に渡す。済んだものは新しく済んだ順
const splitWorks = (works) => ({
  live: works.filter((w) => !w.doneAt),
  done: works.filter((w) => w.doneAt).sort((a, b) => String(b.doneAt).localeCompare(String(a.doneAt))),
});

function row(w) {
  return listRow(w, { href: `#/tasks/${encodeURIComponent(w.id)}`, body: w.memo ?? "", last: w.todo ?? "", dueCls: dueClass(w.due), data: { work: w.id } });
}

function render(ui) {
  const box = ui.scroll("tasks");
  const page = div("page todo-page");
  page.append(listTabs("tasks"));
  if (!S.desk) return box.replaceChildren(page, div("empty", "読み込み中…"));
  const nl = nextLine();
  if (nl) page.append(nl);
  const { live, done } = splitWorks(S.desk.works ?? []);
  if (!live.length) page.append(div("empty big", "秘書の作業はありません"));
  else page.append(section("tasks:open", true, [h("span", { text: "開いているもの" }), h("span", { class: "count", text: `${live.length} 件` })], live.map(row)));
  if (done.length) page.append(section("tasks:done", false, [h("span", { text: "済んだ" }), h("span", { class: "count", text: String(done.length) }), h("small", { text: "直近 7 日" })], done.map(row), "todo-done"));
  box.replaceChildren(page);
}
