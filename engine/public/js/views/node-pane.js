// どの画面の上にも重ねる 2 つ：右の欄のノードの詳細（中身は flow-side.js。スマホ幅は下からのシート）と、右から開く履歴のパネル（flow-changes.js）。
// 何を出すかは URL（route.js の node・changes）だけで決まる
import { model } from "../flow-logic.js";
import * as nav from "../nav.js";
import { parse } from "../route.js";
import { S } from "../state.js";
import { $, h, store } from "../util.js";
import { historyPanel, openChanges, reloadChanges, renderChanges } from "./flow-changes.js";
import { check, onAnswer, refetch, renderSide, sendAnswer, setSideTab, toggleAnswer } from "./flow-side.js";

let route = parse("");
let M = model([]); // 描くたびに机から作り直す
let filter; // パネルの絞り込み（開いていなければ undefined）
let width = store.get("flow.side", null); // 欄の幅（px）。変えていなければ style.css の幅

const side = h("aside", { class: "fl-side", "aria-label": "ノードの詳細" });
const grip = h("div", { class: "fl-grip", role: "separator", tabindex: "0", "aria-orientation": "vertical", "aria-label": "右の欄の幅（左右の矢印キーでも変えられます）", title: "ドラッグで幅を変える。2 回押すと元の幅" });
const scrim = h("div", { class: "fl-scrim", data: { act: "close" } }); // シートの後ろの暗幕（スマホ幅だけ見える）
const pane = h("div", { class: "node-pane", hidden: true }, grip, scrim, side);
const panel = historyPanel(() => route.changes !== undefined && !route.node && nav.closePanel()); // パネルの側で閉じた
$("stage").append(pane);
document.body.append(panel.el); // 画面の中に置くと、パネル内の押下が画面の操作にも届く

// ---------------- 詳細の欄 ----------------

function draw() {
  pane.hidden = !route.node || !S.desk;
  if (!S.desk) return;
  M = model(S.desk.nodes, S.desk.answers);
  renderSide(side, M, route.node ?? null, {
    again: draw,
    renamed: nav.renameNode,
    toFlow: !(route.view === "flow" && route.tab === "flow"),
  });
}

// 欄の幅。左の画面は 240px 残す
function setWidth(w) {
  width = w && Math.round(Math.max(340, Math.min(w, $("stage").clientWidth - 240)));
  store.set("flow.side", width);
  pane.style.width = width ? `${width}px` : "";
}
if (width) pane.style.width = `${width}px`;
grip.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  grip.setPointerCapture(e.pointerId);
  const move = (ev) => setWidth($("stage").getBoundingClientRect().right - ev.clientX);
  grip.addEventListener("pointermove", move);
  grip.addEventListener("lostpointercapture", () => grip.removeEventListener("pointermove", move), { once: true });
});
grip.addEventListener("dblclick", () => setWidth(null));
grip.addEventListener("keydown", (e) => {
  const step = { ArrowLeft: 40, ArrowRight: -40 }[e.key];
  if (step) (e.preventDefault(), setWidth(pane.offsetWidth + step));
});

pane.addEventListener("click", (e) => {
  if (e.target.closest("a[href]")) return; // 行き先のあるリンクは nav.js
  const d = e.target.closest("[data-check],[data-side],[data-act]")?.dataset;
  if (!d) return;
  if (d.check) return check(d.check, M.byId.get(d.check)?.title ?? d.check, !!d.reopen);
  if (d.side) return setSideTab(d.side);
  if (d.act === "close") return nav.closeNode();
  if (d.act === "answer") return sendAnswer();
  if (d.act === "fold") return toggleAnswer();
  if (d.act === "toflow") {
    const id = route.node;
    return nav.toFlow(() => flowReveal(id));
  }
});
const onForm = (e) => e.target.closest(".fl-form") && onAnswer();
pane.addEventListener("change", onForm);
pane.addEventListener("input", onForm);
pane.addEventListener("submit", (e) => e.preventDefault()); // 1 行の欄で Enter を押しても、画面を読み直さない
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || e.isComposing || !route.node || document.querySelector("dialog[open]")) return;
  if (!e.composedPath()[0].matches?.("textarea, input, select")) nav.closeNode();
});

// ---------------- 履歴のパネル ----------------

const drawPanel = () =>
  panel.el.open &&
  renderChanges(panel.body, {
    title: M.byId.get(filter)?.title,
    pick: nav.openNode,
    clear: () => nav.openChanges(null),
  });

function updatePanel() {
  if (route.changes === undefined || route.node) {
    filter = undefined;
    return panel.el.open && panel.el.close();
  }
  const asked = filter === route.changes && panel.el.open;
  filter = route.changes;
  if (!panel.el.open) panel.el.showModal();
  if (!asked) openChanges(filter, drawPanel);
  drawPanel();
}

// ---------------- app.js から ----------------

let flowReveal = () => {};
export const init = (reveal) => (flowReveal = reveal);

export function update(next) {
  route = next;
  draw();
  updatePanel();
}
export function refresh(what) {
  if (what === "desk") {
    refetch();
    if (panel.el.open) reloadChanges();
  }
  if (["desk", "tick", "refs"].includes(what)) (draw(), drawPanel());
}
