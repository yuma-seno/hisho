// エージェント：秘書とエージェントの会話の一覧と、全部の会話からの検索、使用量（スマホだけ。画面の下に固定）。
// 並びは、秘書を上に固定し、あなたの返事を待っているもの（要対応）、ほかは最後に会話が動いた順。48 時間動いていないものは「古いもの」に畳む。
// しまったもの（agents/_retired/）は、最後に「しまったもの」に畳む（押すと、引き継ぎメモと会話を見るだけの画面）
import { on, send } from "../conn.js";
import { ACTIVITY, S, activityOf, agentsInOrder, cardsFor, dotOf, isOldAgent, isPinned, previewOf, retiredDay } from "../state.js";
import { usageBox } from "../usage.js";
import { $, ago, avatar, div, esc, h, icon, iconBtn, oldFold, SECRETARY } from "../util.js";

let uiRef = null;
const openOld = new Set(); // 「古いもの」「しまったもの」を開いているか

export function show(route, ui) {
  uiRef = ui;
  ui.setHead({ title: "エージェント", actions: [iconBtn("search", "会話を検索", openSearch)] });
  render(ui);
}
export function refresh(what, route, ui) {
  if (what?.sessions || what === "cards" || what === "tick") render(ui);
}

function render(ui) {
  const box = ui.scroll("agents");
  if (!S.agents.length) return box.replaceChildren(div("empty", "読み込み中…"));
  const all = agentsInOrder();
  const rest = all.filter((a) => !isPinned(a));
  const old = rest.filter(isOldAgent);
  const groups = [
    ["要対応", rest.filter((a) => dotOf(a) === "wait")],
    ["最近動いた順", rest.filter((a) => dotOf(a) !== "wait" && !old.includes(a))],
  ];
  const page = div("page");
  page.append(h("section", { class: "ag-sec" }, ...all.filter(isPinned).map(row)));
  for (const [title, list] of groups) if (list.length) page.append(h("section", { class: "ag-sec" }, h("h2", { class: "lane-h" }, h("span", { text: title }), h("span", { class: "count", text: String(list.length) })), ...list.map(row)));
  if (old.length) page.append(oldFold(openOld, "old", old.map(row), "ag-sec"));
  if (S.retired.length) page.append(oldFold(openOld, "retired", S.retired.map(retiredRow), "ag-sec", "しまったもの", "見るだけ"));
  page.append(div("muted small ag-note", "エージェントは秘書が作り、しまいます。会話を開くと、中で何をしているかが見られます（秘書以外には、ここから直接話しかけることもできます）。"));
  box.replaceChildren(page);
  // 使用量は、一覧の外（画面の下）に固定する。スマホだけ（PC は左の列の下に出ている）
  let foot = box.nextElementSibling;
  if (!foot?.classList.contains("ag-usage")) box.after((foot = div("ag-usage")));
  foot.replaceChildren(usageBox());
}

function row(a) {
  const n = cardsFor(a.name).length || a.pending || 0;
  const act = ACTIVITY[activityOf(a)] ?? "";
  return h(
    "a",
    { class: "ag-row", href: `#/agents/${encodeURIComponent(a.name)}`, title: a.purpose || "" },
    h("span", { html: avatar(a.name, a.label, "", dotOf(a)) }),
    h(
      "span",
      { class: "ag-main" },
      h("span", { class: "ag-line1" }, h("b", { text: a.name === SECRETARY ? `${a.label}（会話）` : a.label }), h("span", { class: `ag-state st-${dotOf(a)}`, text: act }), h("time", { text: ago(a.lastTs) })),
      h("span", { class: "ag-line2" }, h("span", { class: "ag-prev", text: previewOf(a) }), n ? h("span", { class: "badge alert", text: String(n) }) : null),
    ),
  );
}

// しまったもの：1 行目に名前としまった日、2 行目に目的（2 行まで）。状態の点は出さない
function retiredRow(a) {
  return h(
    "a",
    { class: "ag-row ret", href: `#/retired/${encodeURIComponent(a.name)}`, title: a.purpose || "" },
    h("span", { html: avatar(a.name, a.label) }),
    h(
      "span",
      { class: "ag-main" },
      h("span", { class: "ag-line1" }, h("b", { text: a.label }), h("time", { text: `しまった ${retiredDay(a.retiredAt)}` })),
      a.purpose ? h("span", { class: "ag-line2" }, h("span", { class: "ag-prev", text: a.purpose })) : null,
    ),
  );
}

// ---------------- 検索（全部のエージェントの会話から） ----------------

function openSearch() {
  if (!$("search").open) $("search").showModal();
  $("searchInput").focus();
  $("searchInput").select();
}
$("searchClose").innerHTML = icon("close");
$("searchClose").onclick = () => $("search").close();
$("searchForm").onsubmit = (e) => {
  e.preventDefault();
  const q = $("searchInput").value.trim();
  if (!q) return;
  $("searchList").replaceChildren(div("empty", "探しています…"));
  send({ type: "search", q });
};
on("search", (m) => {
  if (m.q !== $("searchInput").value.trim()) return;
  const box = $("searchList");
  if (!m.items.length) return box.replaceChildren(div("empty", "見つかりませんでした"));
  const who = (it) => (it.kind === "user" ? "あなた" : it.kind === "peer-in" ? "受け取った" : it.kind === "peer-out" ? "送った" : it.label);
  box.innerHTML =
    m.items
      .map(
        (it) =>
          `<button type="button" class="hit" data-agent="${esc(it.agent)}" data-id="${esc(it.id)}">${avatar(it.agent, it.label, "xs")}<span class="hit-main"><span class="hit-top"><b>${esc(it.label)} · ${esc(who(it))}</b><time>${esc(new Date(it.ts).toLocaleString("ja-JP", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }))}</time></span><span class="hit-text">${esc(it.text)}</span></span></button>`,
      )
      .join("") + (m.more ? `<div class="empty">ほかに ${m.more} 件（言葉を足して絞ってください）</div>` : "");
});
$("searchList").addEventListener("click", (e) => {
  const r = e.target.closest(".hit");
  if (!r) return;
  $("search").close();
  // 会話を開いて、その位置へ（会話の画面が jumpId を送る）
  S.jumpTo = { agent: r.dataset.agent, id: r.dataset.id };
  uiRef?.go(`#/agents/${encodeURIComponent(r.dataset.agent)}`);
});
