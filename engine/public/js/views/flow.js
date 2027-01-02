// 仕事（#/flow）：左から右へ流れる図（全体の流れ）・あなたの番（#/yours）の 2 つのタブ。いちばん上のノードが PJ に当たる。
// 図の親の箱はその場で開け閉めし、どのノードも選ぶと詳細と会話が出る（node-pane.js）。
// 状態は snapshot の nodes と answers から毎回計算する（flow-logic.js）。配置は ELK（public/vendor）に任せ、ここは箱を置いて線を引くだけ
import { send } from "../conn.js";
import { model, YOU } from "../flow-logic.js";
import * as nav from "../nav.js";
import { S } from "../state.js";
import { esc, h, iconBtn, store } from "../util.js";
import { priorityTag, weightTag } from "./turns.js";
import { edgesOf, graph, H, W } from "./flow-layout.js";
import { check } from "./flow-side.js";
import { checkBtn, counts, days, dueEl, isParent as parentIn, line, owners, stateLabel, who } from "./flow-words.js";
import { watchZoom } from "./flow-zoom.js";

let M = model([]); // 机が届くたびに作り直す
let TOPS = []; // 図に並べる、いちばん上のノード
// 開け閉め：いちばん上は開き、ほかは閉じるのが既定。押して既定から変えた親だけを覚える
const toggled = new Set(store.get("flow.toggled", []));
let open = new Set();
const hidden = new Set(); // 絞り込みで外した、いちばん上のノード
const autoOpened = new Set(); // ジャンプで開いた親。次に飛ぶとき、要らなければ閉じる
let hideDone = store.get("flow.hideDone", true); // 図で、済んだ流れを隠す
let peek = null; // 飛んで見に行ったノード。済んだ流れでも出す
let gone = new Set(); // 図に出さないノード（机とチェックから毎回作る）
let shown = null; // 図で、見える所まで寄せた選択
let tab = "flow"; // flow（全体の流れ）・list（あなたの番）
let selected = null; // 強調しているノード。詳細を閉じても残る
let detail = null; // 詳細を開いているノード（URL の node）
let focus = null; // 見に行くノード（机が届いてから）
let jumpKind = "you";
let filterOpen = false;
let zoom = store.get("flow.zoom", 1);
let dom = null;
let ui = null;
let elk = null;
const boxes = new Map(); // id → 要素（開け閉めで箱が動いて見えるように、使い回す）
let pos = new Map(); // id → { x, y, w, h }
let seq = 0;

// ELK：npm の elkjs@0.12.2 の lib/elk.bundled.js をそのまま置いた（EPL-2.0。vendor/elk-LICENSE.md）
const loadElk = () =>
  (elk ??= new Promise((ok, ng) => {
    document.head.append(h("script", { src: "/vendor/elk-0.12.2.bundled.js", onload: () => ok(new window.ELK()), onerror: ng }));
  }));

// ---------------- 机を読む ----------------

const isParent = (x) => parentIn(M, x);
const isOpenByDefault = (x) => !x.in;
function setOpen(id, on) {
  if (isOpenByDefault(M.byId.get(id)) === on) toggled.delete(id);
  else toggled.add(id);
  if (on) open.add(id);
  else open.delete(id);
}
const saveOpen = () => store.set("flow.toggled", [...toggled]);
function readDesk() {
  M = model(S.desk.nodes, S.desk.answers);
  TOPS = S.desk.tops.map((id) => M.byId.get(id));
  open = new Set(S.desk.nodes.filter((x) => isParent(x) && isOpenByDefault(x) !== toggled.has(x.id)).map((x) => x.id));
  gone = hideDone ? M.settled(peek) : new Set();
}

const readOnly = () => !!S.desk?.readOnly;

// どのノードの箱も同じ並び：番と期限 → 名前 → 説明 → 進み具合 → 下の行
function boxHtml(x, isOpen) {
  const s = M.screen(x);
  const parent = isParent(x);
  const n = M.sum(x);
  const due = s === "done" ? "" : dueEl(x.due ?? (parent ? n.due : null));
  const toggle = parent ? `<button type="button" class="fl-toggle" data-toggle="${x.id}" aria-expanded="${isOpen}" title="${isOpen ? "閉じる" : "開く"}">${isOpen ? "−" : "+"}</button>` : "";
  const title = `<div class="fl-head">${toggle}<div class="fl-title">${esc(x.title)}</div></div>`;
  if (isOpen) return `<div class="fl-top">${title}<span class="fl-counts">${counts(n)}<span class="fl-prog">済 ${n.done}/${n.total}</span></span></div>`;
  return (
    `<div class="fl-r1"><span class="fl-kind">${stateLabel(M, x)}</span>${due}</div>` +
    title +
    `<div class="fl-note">${parent ? owners(M, x) : ""}${esc(line(M, x))}</div>` +
    `<div class="fl-r4">` +
    (parent ? `<span class="fl-counts">${counts(n)}</span><span class="fl-prog">済 ${n.done}/${n.total}</span>` : `<span class="fl-who">${who(x)}</span>`) +
    (s !== "done" ? (weightTag(x)?.outerHTML ?? "") + (priorityTag(x)?.outerHTML ?? "") : "") +
    (parent ? "" : checkBtn(x, readOnly())) +
    `</div>`
  );
}

// ---------------- 配置 ----------------

async function layout() {
  const api = await loadElk();
  const tops = visibleTops();
  const laid = await Promise.all(tops.map((t) => api.layout(graph(M, t, open, gone))));
  const next = new Map();
  const paths = [];
  let y = 0, width = 0;
  laid.forEach((g, i) => {
    const top = y;
    const walk = (nodes, ox, oy) =>
      nodes?.forEach((c) => {
        next.set(c.id, { x: ox + c.x, y: oy + c.y, w: c.width, h: c.height });
        walk(c.children, ox + c.x, oy + c.y);
      });
    walk(g.children, 0, top);
    const info = new Map(edgesOf(M, tops[i], open, gone).map((e) => [e.id, e]));
    for (const e of g.edges ?? []) {
      const s = e.sections?.[0];
      if (!s) continue;
      const pts = [s.startPoint, ...(s.bendPoints ?? []), s.endPoint].map((p) => ({ x: p.x, y: p.y + top }));
      paths.push({ ...info.get(e.id), pts });
    }
    width = Math.max(width, g.width);
    y = top + g.height + 20;
  });
  return { next, paths, width, height: y };
}

// 角を丸めた折れ線
function pathD(pts) {
  let d = `M${pts[0].x},${pts[0].y}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
    const r = Math.min(8, Math.hypot(b.x - a.x, b.y - a.y) / 2, Math.hypot(c.x - b.x, c.y - b.y) / 2);
    const at = (p) => {
      const l = Math.hypot(p.x - b.x, p.y - b.y) || 1;
      return `${b.x + ((p.x - b.x) / l) * r},${b.y + ((p.y - b.y) / l) * r}`;
    };
    d += `L${at(a)}Q${b.x},${b.y} ${at(c)}`;
  }
  return `${d}L${pts.at(-1).x},${pts.at(-1).y}`;
}

const current = (el, on) => (on ? el.setAttribute("aria-current", "true") : el.removeAttribute("aria-current"));

// 選んでいるものの中と前後にある葉。何も選んでいなければ null
function related() {
  // 図から隠れたものを選んでいる間（済んだにした直後など）は、前後を薄くしない
  if (!selected || !M.byId.has(selected) || gone.has(selected)) return null;
  return new Set([...M.leavesOf(M.byId.get(selected)).map((l) => l.id), ...M.before(selected), ...M.after(selected)]);
}

async function draw(anchor = null) {
  if (!dom) return;
  if (!S.desk) return void (dom.tools.textContent = "読み込み中…");
  const me = ++seq;
  readDesk();
  if (focus) {
    const id = focus;
    focus = null;
    if (tab === "flow") return reveal(id);
    selected = id;
  }
  renderTools();
  dom.list.hidden = tab !== "list";
  dom.scroller.hidden = tab !== "flow";
  if (tab === "list") return renderList();
  dom.empty.hidden = drawableTops().length > 0;
  dom.empty.textContent = TOPS.length ? "済んだ流れは隠しています。「済んだ流れを隠す」を外すと出ます。" : "まだ仕事はありません。チャットで秘書に頼むと、ここに並びます。";
  const old = pos;
  const l = await layout();
  if (me !== seq || !dom) return;
  pos = l.next;
  const { canvas, svg, scroller } = dom;
  const rel = related();
  const inRel = (id) => M.leavesOf(M.byId.get(id)).some((l) => rel.has(l.id));

  for (const [id, el] of boxes) if (!pos.has(id)) (el.remove(), boxes.delete(id));
  for (const [id, p] of pos) {
    const x = M.byId.get(id);
    let el = boxes.get(id);
    if (!el) {
      el = h("div", { class: "fl-box", data: { id }, tabindex: "0", role: "button" });
      // 新しく出る箱は、親のあった所から出る
      const from = M.ancestors(id).map((a) => old.get(a)).find(Boolean) ?? p;
      el.style.cssText = `left:${from.x}px;top:${from.y}px;width:${W}px;height:${H}px`;
      boxes.set(id, el);
      canvas.append(el);
      el.offsetWidth; // 始めの位置を確定させてから動かす
    }
    const isOpen = isParent(x) && open.has(id);
    const dim = rel && !inRel(id);
    el.className = `fl-box s-${M.screen(x)} ${isParent(x) ? "is-group" : "is-leaf"}${isOpen ? " is-open" : ""}${selected === id ? " sel" : ""}${dim ? " dim" : ""}`;
    el.setAttribute("aria-label", x.title);
    current(el, selected === id);
    const html = boxHtml(x, isOpen);
    if (el._html !== html) el.innerHTML = el._html = html;
    Object.assign(el.style, { left: `${p.x}px`, top: `${p.y}px`, width: `${p.w}px`, height: `${p.h}px` });
  }

  const lit = (e) => rel && e.pairs.some(([a, b]) => inRel(a) && inRel(b));
  const cls = (e) => (lit(e) ? "lit" : rel ? "dim" : e.pairs.every(([a]) => M.isDone(a)) ? "past" : "");
  svg.setAttribute("width", l.width + 20);
  svg.setAttribute("height", l.height);
  svg.innerHTML =
    `<defs>${["", "lit", "past", "dim"].map((k) => `<marker id="fl-a${k}" class="${k}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z"/></marker>`).join("")}</defs>` +
    [...l.paths]
      .sort((a, b) => Number(lit(a)) - Number(lit(b)))
      .map((e) => `<path class="fl-edge ${cls(e)}" d="${pathD(e.pts)}" marker-end="url(#fl-a${cls(e)})"/>`)
      .join("") +
    l.paths
      .filter((e) => e.pairs.length > 1)
      .map((e) => {
        const [a, b] = [e.pts.at(-2), e.pts.at(-1)];
        const x = Math.max((a.x + b.x) / 2, b.x - 24);
        return `<g class="fl-count ${cls(e)}"><rect x="${x - 13}" y="${b.y - 9}" width="26" height="18" rx="9"/><text x="${x}" y="${b.y + 4}">${e.pairs.length}本</text></g>`;
      })
      .join("");

  canvas.style.width = `${l.width + 20}px`;
  canvas.style.height = `${l.height}px`;
  applyZoom();
  // 開け閉めした箱は、画面の同じ所に残す
  if (anchor && old.has(anchor) && pos.has(anchor)) {
    scroller.scrollLeft += (pos.get(anchor).x - old.get(anchor).x) * zoom;
    scroller.scrollTop += (pos.get(anchor).y - old.get(anchor).y) * zoom;
  }
  if (selected !== shown && pos.has((shown = selected))) {
    const p = pos.get(selected);
    const into = (at, size, start, view) => Math.min(at * zoom - 12, Math.max(start, (at + size) * zoom - view + 40));
    scroller.scrollTo({ left: into(p.x, p.w, scroller.scrollLeft, scroller.clientWidth), top: into(p.y, p.h, scroller.scrollTop, scroller.clientHeight) });
  }
}

// ---------------- 上の帯 ----------------

const inView = (x) => TOPS.includes(M.rootOf(x)) && !hidden.has(M.rootOf(x).id);
// 図に並べられる、いちばん上のノード。済んだ流れを隠すのは図だけ
const drawableTops = () => (tab === "flow" ? TOPS.filter((t) => !gone.has(t.id)) : TOPS);
const visibleTops = () => drawableTops().filter((t) => !hidden.has(t.id));
const KINDS = {
  you: ["あなたの番", (x) => M.screen(x) === "you"],
  ai: ["AI作業中", (x) => M.screen(x) === "ai"],
  wait: ["待ち", (x) => M.screen(x) === "wait"],
  soon: ["期限が 3 日以内", (x) => x.due && !M.isDone(x.id) && days(x.due) <= 3],
};
// 番は葉で数える（親は中の葉の番を映すだけ）。期限はどのノードでも自分のものを見る
const matches = () => (jumpKind === "soon" ? S.desk.nodes : M.leaves).filter((x) => inView(x) && KINDS[jumpKind][1](x));
const queue = () => M.leaves.filter((x) => inView(x) && M.screen(x) === "you").sort((a, b) => (a.due ?? "9").localeCompare(b.due ?? "9") || (b.priority ?? 0) - (a.priority ?? 0));

function renderTools() {
  const btn = (act, label, extra = "") => `<button type="button" class="btn sm" data-act="${act}"${extra}>${label}</button>`;
  const tabBtn = (k, label) => `<button type="button" role="tab" class="fl-tab${tab === k ? " on" : ""}" aria-selected="${tab === k}" data-tab="${k}">${label}</button>`;
  const hit = matches();
  const at = hit.findIndex((x) => x.id === selected);
  const html =
    `<div class="fl-tabs" role="tablist">${tabBtn("flow", "全体の流れ")}${tabBtn("list", `あなたの番 <b>${queue().length}</b>`)}</div>` +
    `<details class="fl-filter"${filterOpen ? " open" : ""}><summary class="btn sm">表示 ${visibleTops().length}/${drawableTops().length}</summary><div>${drawableTops().map((t) => `<label><input type="checkbox" value="${t.id}"${hidden.has(t.id) ? "" : " checked"}>${esc(t.title)}</label>`).join("")}</div></details>` +
    `<span class="fl-gap"></span>` +
    (tab !== "flow"
      ? ""
      : `<label class="fl-hide-done"><input type="checkbox"${hideDone ? " checked" : ""}>済んだ流れを隠す</label>` +
        `<span class="fl-jump">ジャンプ<select class="fl-kind-sel" aria-label="ジャンプする対象">${Object.entries(KINDS).map(([k, [label]]) => `<option value="${k}"${k === jumpKind ? " selected" : ""}>${label}</option>`).join("")}</select>` +
        `${btn("prev", "‹", ' aria-label="前へ"')}<span class="fl-pos">${at < 0 ? "–" : at + 1}/${hit.length}</span>${btn("next", "›", ' aria-label="次へ"')}</span>` +
        btn("openAll", "すべて開く") +
        btn("closeAll", "すべて閉じる") +
        `<span class="fl-zoom">${btn("out", "−", ' aria-label="縮小"')}${btn("fit", `${Math.round(zoom * 100)}%`)}${btn("in", "＋", ' aria-label="拡大"')}</span>`);
  if (dom.tools._html !== html) dom.tools.innerHTML = dom.tools._html = html;
}

// ---------------- あなたの番 ----------------

// 行の左端に、優先度の輪と重さの札を縦に並べる。無いものは「—」（列の位置をそろえる）
const sideTags = (x) =>
  `<span class="fl-q-side">${priorityTag(x)?.outerHTML ?? `<span class="tag w-none">—</span>`}${weightTag(x)?.outerHTML ?? `<span class="tag weight w-none">—</span>`}</span>`;

function renderList() {
  const q = queue();
  const html = q.length
    ? `<p class="fl-sum">期限の近い順。</p>` +
      q
        .map(
          (x) =>
            `<div class="fl-q${selected === x.id ? " on" : ""}" data-sel="${x.id}" role="button" tabindex="0"${selected === x.id ? ' aria-current="true"' : ""}>${sideTags(x)}<span class="fl-q-main"><span class="fl-q-top"><span class="fl-kind">${YOU[x.kind]}</span>${dueEl(x.due)}</span><b>${esc(x.title)}</b>` +
            (x.note ? `<span class="fl-note">${esc(x.note)}</span>` : "") +
            `<span class="fl-q-foot"><span class="fl-q-sub">${M.ancestors(x.id).reverse().map((a) => esc(M.byId.get(a).title)).join(" › ")}</span><button type="button" class="btn sm" data-go="${x.id}">流れで見る</button>${checkBtn(x, readOnly())}</span></span></div>`,
        )
        .join("")
    : `<p class="fl-sum">いま、あなたの番はありません。</p>`;
  if (dom.list._html !== html) dom.list.innerHTML = dom.list._html = html;
}

// ---------------- 操作 ----------------

function toggle(id) {
  setOpen(id, !open.has(id));
  autoOpened.delete(id);
  if (selected && M.byId.has(selected) && M.shownAs(selected, open) !== selected) selected = null;
  saveOpen();
  draw(id);
}
function redrawFromStart() {
  autoOpened.clear();
  saveOpen();
  dom.scroller.scrollTo(0, 0);
  draw();
}
// 配置はそのままで、倍率だけ当てる
function applyZoom() {
  const { canvas, sizer } = dom;
  canvas.style.transform = `scale(${zoom})`;
  sizer.style.width = `${canvas.offsetWidth * zoom}px`;
  sizer.style.height = `${canvas.offsetHeight * zoom}px`;
}
// from（画面の座標）にある図の点が to に来るように拡大縮小する。指定がなければ、スクロールはそのまま
function setZoom(z, from, to = from) {
  if (!S.desk) return;
  const origin = () => dom.sizer.getBoundingClientRect();
  const at = from && { x: (from.x - origin().left) / zoom, y: (from.y - origin().top) / zoom };
  // 丸めを細かくする。0.05 刻みにすると、ピンチや wheel の小さな差分が消えて倍率が動かない
  zoom = Math.min(1.4, Math.max(0.25, Math.round(z * 1e4) / 1e4));
  store.set("flow.zoom", zoom);
  applyZoom();
  renderTools();
  if (!at) return;
  dom.scroller.scrollLeft += origin().left + at.x * zoom - to.x;
  dom.scroller.scrollTop += origin().top + at.y * zoom - to.y;
}
// 図のそのノードへ飛ぶ。閉じた親は開き、前に飛んで開いた親は閉じる。図にないノード（古いもの）は、飛ばない
export async function reveal(id) {
  selected = id;
  peek = id;
  if (!dom || !S.desk) return void (focus = id);
  readDesk();
  if (!M.byId.has(id)) return draw();
  const up = M.ancestors(id);
  for (const a of autoOpened) if (!up.includes(a) && a !== id) (M.byId.has(a) && setOpen(a, false), autoOpened.delete(a));
  for (const a of up) if (!open.has(a)) (setOpen(a, true), autoOpened.add(a));
  hidden.delete(M.rootOf(M.byId.get(id)).id);
  saveOpen();
  await draw();
  const p = pos.get(id);
  const sc = dom?.scroller;
  if (!p || !sc) return;
  // 画面より大きい親は、左上（見出し）が見える所に置く
  const center = (at, size, view) => (size * zoom > view ? at * zoom - 20 : (at + size / 2) * zoom - view / 2);
  sc.scrollTo({ left: center(p.x, p.w, sc.clientWidth), top: center(p.y, p.h, sc.clientHeight), behavior: "smooth" });
}
function jump(step) {
  const hit = matches();
  if (!hit.length) return;
  const at = hit.findIndex((x) => x.id === selected);
  const { id } = hit[at < 0 ? (step > 0 ? 0 : hit.length - 1) : (at + step + hit.length) % hit.length];
  reveal(id);
  if (detail) nav.openNode(id, { swap: true });
}
const go = (next) => ui.go(next === "list" ? "#/yours" : "#/flow");
const pick = (id) => nav.openNode(id, { swap: true });

function click(e) {
  if (filterOpen && !e.target.closest(".fl-filter")) {
    filterOpen = false;
    dom.tools.querySelector(".fl-filter")?.removeAttribute("open");
  }
  if (e.target.closest("a[href]")) return;
  const t = e.target.closest("[data-check],[data-toggle],[data-tab],[data-act],[data-go],[data-sel],.fl-box");
  if (!t) {
    if (!e.target.closest(".fl-scroll")) return;
    if (detail) return nav.closeNode();
    if (selected) ((selected = null), draw());
    return;
  }
  const d = t.dataset;
  if (d.check) return check(d.check, M.byId.get(d.check)?.title ?? d.check, !!d.reopen);
  if (d.toggle) return toggle(d.toggle);
  if (d.tab) return go(d.tab);
  if (d.go) return nav.toFlow(() => reveal(d.go));
  if (d.sel) return pick(d.sel);
  if (d.act === "prev") return jump(-1);
  if (d.act === "next") return jump(1);
  if (d.act === "openAll") return (S.desk.nodes.filter(isParent).forEach((x) => setOpen(x.id, true)), redrawFromStart());
  if (d.act === "closeAll") return ([...open].forEach((id) => setOpen(id, false)), (selected = null), redrawFromStart());
  if (d.act === "in") return setZoom(zoom + 0.1);
  if (d.act === "out") return setZoom(zoom - 0.1);
  if (d.act === "fit") {
    const w = dom.canvas.offsetWidth;
    return setZoom(zoom === 1 ? Math.floor(((dom.scroller.clientWidth - 40) / w) * 20) / 20 : 1);
  }
  if (d.id) pick(d.id);
}

function change(e) {
  if (e.target.matches(".fl-kind-sel")) return ((jumpKind = e.target.value), renderTools());
  if (e.target.closest(".fl-hide-done")) {
    hideDone = e.target.checked;
    store.set("flow.hideDone", hideDone);
    peek = null;
    return draw();
  }
  if (!e.target.closest(".fl-filter")) return;
  if (e.target.checked) hidden.delete(e.target.value);
  else hidden.add(e.target.value);
  if (selected && M.byId.has(selected) && !inView(M.byId.get(selected))) selected = null;
  draw();
}

function build() {
  const tools = h("div", { class: "fl-tools" });
  const canvas = h("div", { class: "fl-canvas" });
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "fl-svg");
  canvas.append(svg);
  const sizer = h("div", { class: "fl-sizer" }, canvas);
  const empty = h("p", { class: "fl-sum", text: "まだ仕事はありません。チャットで秘書に頼むと、ここに並びます。", hidden: true });
  const scroller = h("div", { class: "fl-scroll" }, empty, sizer);
  watchZoom(scroller, (factor, from, to) => setZoom(zoom * factor, from, to));
  const list = h("div", { class: "fl-list" });
  const main = h("div", { class: "fl-main" }, list, scroller);
  const root = h("div", { class: "fl" }, tools, main);
  root.addEventListener("click", click);
  root.addEventListener("change", change);
  root.addEventListener("toggle", (e) => e.target.matches(".fl-filter") && (filterOpen = e.target.open), true);
  root.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.matches(".fl-box,.fl-q")) e.target.click();
  });
  boxes.clear();
  pos = new Map();
  shown = null;
  dom = { root, tools, canvas, svg, sizer, scroller, empty, list };
}

export function show(route, screen) {
  const from = dom ? tab : null;
  tab = route.tab;
  ui = screen;
  ui.setHead({ title: "仕事", actions: [iconBtn("changes", "履歴", () => nav.openChanges(), "hist-btn")] });
  if (!dom) build();
  if (ui.view.firstChild !== dom.root) ui.view.replaceChildren(dom.root);
  if (tab === "flow" && from === "list" && selected) focus = selected;
  draw();
}
// 詳細を開いたノードを強調する（図なら、箱がまだ出ていなければそこへ飛ぶ）。閉じたら外す
export function overlay(route) {
  const node = route.node ?? null;
  if (node === detail) return;
  detail = selected = node;
  if (node && tab === "flow" && !pos.has(node)) reveal(node);
  else draw();
}
export function refresh(what) {
  if (["desk", "tick", "refs"].includes(what)) draw();
}
export function leave() {
  dom = null;
  detail = null;
}
