// 「履歴」：右から開くパネルに、机の変化の記録を新しい順に出す。snapshot には入らないので、開いたとき changesOpen で取る。
// 行を押すと、そのノードの詳細を出す（ノードで絞った一覧は ?changes=<ID>）。開け閉めは node-pane.js
import { on, send } from "../conn.js";
import { backdropCloses } from "../dlg-nav.js";
import { mdDiv } from "../md.js";
import { linkRefs } from "../refs.js";
import { dayKey, dayLabel, div, h, hhmm, iconBtn } from "../util.js";
import { actionLabel, diffRows, groupByDay, mergeHead } from "./changes-logic.js";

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

// 履歴を開いた・絞り込みが変わった
export function openChanges(filter, again) {
  redraw = again;
  if (node !== filter) ((node = filter), (items = null));
  ask();
}
// 机が変わった
export const reloadChanges = () => ask();

function row(c, pick) {
  // 中のリンクと「詳しく」の押下は、行の押下にしない
  const open = (e) => !e.target.closest("a[href], details") && pick(c.todo);
  const why = [
    c.summary ? linkRefs(h("span", { text: c.summary })) : null,
    c.detail
      ? h("details", { open: opened.has(c.id), ontoggle: (e) => (e.target.open ? opened.add(c.id) : opened.delete(c.id)) }, h("summary", { text: "詳しく" }), linkRefs(mdDiv(c.detail)))
      : null,
  ].filter(Boolean);
  return h(
    "div",
    { class: "hist-ev", role: "button", tabindex: "0", onclick: open, onkeydown: (e) => e.key === "Enter" && e.target === e.currentTarget && pick(c.todo) },
    h("span", { class: `hist-act a-${c.action}`, text: actionLabel(c.action) }),
    h(
      "div",
      { class: "hist-main" },
      h("div", { class: "hist-t", text: c.title }),
      ...diffRows(c.diff).map((d) => h("div", { class: "hist-diff" }, h("i", { text: d.label }), h("s", { text: d.before }), "→", h("b", { text: d.after }))),
      why.length ? h("div", { class: "hist-why" }, ...why) : null,
    ),
    h("div", { class: "hist-when" }, h("time", { text: hhmm(c.ts) }), h("span", { text: c.by === "user" ? "あなた" : "秘書" })),
  );
}

// パネル。閉じる操作（×・Esc・外側の押下）は onClose で知らせる（URL を戻すのは呼ぶ側）
export function historyPanel(onClose) {
  const body = div("hist-body");
  const el = h("dialog", { class: "hist", "aria-label": "履歴", onclose: onClose }, h("div", { class: "hist-head" }, h("h2", { text: "履歴" }), iconBtn("close", "閉じる", () => el.close())), body);
  backdropCloses(el);
  return { el, body };
}

export function renderChanges(box, { title, pick, clear }) {
  const sig = JSON.stringify([node, items, hasMore, title]);
  if (box._html === sig) return;
  box._html = sig;
  const top = box.scrollTop;
  const bar = node ? h("div", { class: "filter-bar" }, h("span", { class: "filter-name", text: `${node} ${title ?? items?.[0]?.title ?? ""}` }), iconBtn("close", "絞り込みを外す", clear)) : null;
  const days = [...groupByDay((items ?? []).map((c) => ({ ...c, day: dayKey(c.ts) })))];
  box.replaceChildren(
    ...[
      bar,
      items === null ? div("fl-q-sub", "読み込み中…") : items.length ? null : div("fl-q-sub", "変化はまだありません。"),
      ...days.flatMap(([day, rows]) => [h("h3", { class: "hist-day", text: dayLabel(day) }), ...rows.map((c) => row(c, pick))]),
      hasMore ? h("button", { type: "button", class: "btn sm fl-more", text: "さらに読む", onclick: () => ask(items.at(-1).id) }) : null,
    ].filter(Boolean),
  );
  box.scrollTop = top;
}
