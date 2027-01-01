// 「仕事」画面の「変化」タブ：机の変化の記録を新しい順に。snapshot には入らないので、開いたとき changesOpen で取る。
// 行を押すと、そのノードの詳細が右に出る（ノードで絞った一覧は #/changes/<ID>）
import { on, send } from "../conn.js";
import { mdDiv } from "../md.js";
import { linkRefs } from "../refs.js";
import { dayKey, dayLabel, div, h, hhmm, iconBtn } from "../util.js";
import { groupByDay, mergeHead } from "./changes-logic.js";

const ACTIONS = { add: "追加", update: "更新", done: "済", drop: "取りやめ", reopen: "戻し", remove: "削除" };

let node = null; // 絞り込んでいるノード
let items = null; // null は届く前
let hasMore = false;
let redraw = () => {};
const opened = new Set(); // 詳しい中身（detail）を開いている行

const ask = (before) => send({ type: "changesOpen", ...(node && { node }), ...(before && { before }) });

on("changes", (m) => {
  if ((m.node ?? null) !== node) return;
  if (!m.before) ({ items, hasMore } = mergeHead(items, hasMore, m));
  else if (items?.at(-1)?.id === m.before) ((items = [...items, ...m.items]), (hasMore = m.hasMore));
  redraw();
});

// タブを開いた・絞り込みが変わった
export function openChanges(filter, again) {
  redraw = again;
  if (node !== filter) ((node = filter), (items = null));
  ask();
}
// 机が変わった
export const reloadChanges = () => ask();

function row(c, selected) {
  const detail = c.detail
    ? h("details", { class: "fl-chg-d", open: opened.has(c.id), ontoggle: (e) => (e.target.open ? opened.add(c.id) : opened.delete(c.id)) }, h("summary", { text: "詳しく" }), linkRefs(mdDiv(c.detail)))
    : null;
  return h(
    "div",
    { class: `fl-chg${selected === c.todo ? " on" : ""}`, data: { sel: c.todo }, role: "button", tabindex: "0" },
    h("time", { text: hhmm(c.ts) }),
    h("span", { class: "fl-chg-by", text: c.by === "user" ? "あなた" : "秘書" }),
    h("span", { class: `fl-chg-act a-${c.action}`, text: ACTIONS[c.action] ?? c.action }),
    h("span", { class: "fl-chg-t" }, h("span", { class: "tag-id", text: c.todo }), ` ${c.title}`),
    c.summary ? linkRefs(h("span", { class: "fl-chg-s", text: c.summary })) : null,
    detail,
  );
}

export function renderChanges(box, { selected, title, ui }) {
  const sig = JSON.stringify([node, items, hasMore, selected, title]);
  if (box._html === sig) return;
  box._html = sig;
  const top = box.scrollTop;
  const bar = node ? h("div", { class: "filter-bar" }, h("span", { class: "filter-name", text: `${node} ${title ?? items?.[0]?.title ?? ""}` }), iconBtn("close", "絞り込みを外す", () => ui.go("#/changes", true))) : null;
  const days = [...groupByDay((items ?? []).map((c) => ({ ...c, day: dayKey(c.ts) })))];
  box.replaceChildren(
    ...[
      bar,
      items === null ? div("fl-q-sub", "読み込み中…") : items.length ? null : div("fl-q-sub", "変化はまだありません。"),
      ...days.flatMap(([day, rows]) => [h("h3", { class: "fl-day", text: dayLabel(day) }), ...rows.map((c) => row(c, selected))]),
      hasMore ? h("button", { type: "button", class: "btn sm fl-more", text: "さらに読む", onclick: () => ask(items.at(-1).id) }) : null,
    ].filter(Boolean),
  );
  box.scrollTop = top;
}
