// 「次にやること」の 1 行（秘書が書く。TODO と作業の画面の上に出す）。文の中の t・m の ID は押すと開く
import { linkRefs } from "../refs.js";
import { S } from "../state.js";
import { h, icon } from "../util.js";

export function nextLine() {
  const n = S.desk?.next;
  if (!n?.text) return null;
  const v = h("span", { class: "next-v", text: n.text, title: n.at ? `書いた時刻：${new Date(n.at).toLocaleString("ja-JP")}` : "" });
  return h("div", { class: "next-line" }, h("span", { class: "next-k", text: "次にやること" }), linkRefs(v));
}

// 一覧の上のタブ（TODO／秘書の作業）。別々の画面で、押すと移る。extra は右端に置く（TODO の見方の切り替え。時計の印の左）。右端は、変化の画面（#/changes）への入口
export function listTabs(cur, extra = null) {
  const todos = (S.desk?.todos ?? []).filter((t) => !t.doneAt).length;
  const works = (S.desk?.works ?? []).filter((w) => !w.doneAt).length;
  const tab = (key, label, href, n) => h("a", { class: `list-tab${cur === key ? " on" : ""}`, href, "aria-current": cur === key ? "page" : null }, h("span", { text: label }), h("span", { class: "count", text: String(n) }));
  return h("div", { class: `list-tabs${extra ? " has-extra" : ""}` }, tab("todo", "TODO", "#/todo", todos), tab("tasks", "秘書の作業", "#/tasks", works), extra, h("a", { class: "icon-btn list-tabs-act", href: "#/changes", title: "変化", "aria-label": "変化", html: icon("changes") }));
}
