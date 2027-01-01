// 仕事（#/flow）：左から右へ流れる図（全体の流れ）・あなたの番（#/yours）の 2 つのタブと、右上から開く履歴（#/changes）。いちばん上のノードが PJ に当たる。
// 図の親の箱はその場で開け閉めし、どのノードも選ぶと右に詳細と会話が出る（flow-side.js）。
// 状態は snapshot の nodes と answers から毎回計算する（flow-logic.js）。配置は ELK（public/vendor）に任せ、ここは箱を置いて線を引くだけ
import { send } from "../conn.js";
import { model, YOU } from "../flow-logic.js";
import { canonical } from "../route.js";
import { S } from "../state.js";
import { esc, h, iconBtn, store, toast } from "../util.js";
import { priorityTag, weightTag } from "./turns.js";
import { zoomImage } from "./flow-card.js";
import { historyPanel, openChanges, reloadChanges, renderChanges } from "./flow-changes.js";
import { firstPick, panelId, shutOnRoute } from "./flow-sheet-logic.js";
import { onAnswer, refetch, renderSide, sendAnswer, setSideTab } from "./flow-side.js";
import { checkBtn, counts, days, dueEl, isParent as parentIn, line, stateLabel, who } from "./flow-words.js";
import { watchZoom } from "./flow-zoom.js";

const W = 248, H = 120, HEAD = 62;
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
let sideWidth = store.get("flow.side", null); // 右の欄の幅（px）。変えていなければ style.css の幅
let shown = null; // 図で、見える所まで寄せた選択
let tab = "flow"; // flow（全体の流れ）・list（あなたの番）。履歴を開いている間は、下に出しているほう
let histPushed = false; // 履歴の 1 つ前が、この画面の行き先（閉じるときは戻る）
let selected = null;
let listClosed = false; // 「あなたの番」で右の欄を閉じた
let sheetShut = false; // スマホ幅で、選んだままシートを閉じている（flow-sheet-logic.js）
let focus = null; // 行き先で指されたノード（机が届いてから開く）
let jumpKind = "you";
let filterOpen = false;
let zoom = store.get("flow.zoom", 1);
let route = null; // いまの行き先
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
    `<div class="fl-note">${esc(line(M, x))}</div>` +
    `<div class="fl-r4">` +
    (parent ? `<span class="fl-counts">${counts(n)}</span><span class="fl-prog">済 ${n.done}/${n.total}</span>` : `<span class="fl-who">${who(x)}</span>`) +
    (s !== "done" ? (weightTag(x)?.outerHTML ?? "") + (priorityTag(x)?.outerHTML ?? "") : "") +
    (parent ? "" : checkBtn(x, readOnly())) +
    `</div>`
  );
}

// ---------------- 配置 ----------------

const toElk = (x) =>
  isParent(x) && open.has(x.id)
    ? { id: x.id, layoutOptions: { "elk.padding": `[top=${HEAD + 12},left=18,bottom=18,right=18]`, "elk.nodeSize.constraints": "MINIMUM_SIZE", "elk.nodeSize.minimum": `(${W + 60},${HEAD})` }, children: M.kids.get(x.id).filter((k) => !gone.has(k.id)).map(toElk) }
    : { id: x.id, width: W, height: H };
// 別の木を指す after は線にせず、箱の文で出す（flow-words.js の line）
const edgesOf = (top) => M.edges(top, open, gone).filter((e) => M.rootOf(M.byId.get(e.s)).id === top);
function graph(top) {
  return {
    id: `top:${top.id}`,
    layoutOptions: {
      "elk.algorithm": "layered",
      "elk.direction": "RIGHT",
      "elk.hierarchyHandling": "INCLUDE_CHILDREN",
      "elk.edgeRouting": "ORTHOGONAL",
      "elk.json.edgeCoords": "ROOT",
      "elk.padding": "[top=0,left=0,bottom=0,right=0]",
      "elk.spacing.nodeNode": "18",
      "elk.layered.spacing.nodeNodeBetweenLayers": "44",
      "elk.spacing.edgeNode": "16",
      "elk.layered.spacing.edgeNodeBetweenLayers": "16",
      "elk.layered.considerModelOrder.strategy": "NODES_AND_EDGES",
      "elk.layered.nodePlacement.strategy": "NETWORK_SIMPLEX",
    },
    children: [toElk(top)],
    edges: edgesOf(top.id).map((e) => ({ id: e.id, sources: [e.s], targets: [e.t] })),
  };
}

async function layout() {
  const api = await loadElk();
  const tops = visibleTops();
  const laid = await Promise.all(tops.map((t) => api.layout(graph(t))));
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
    const info = new Map(edgesOf(tops[i].id).map((e) => [e.id, e]));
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

// 選んでいるものの中と前後にある葉。何も選んでいなければ null
function related() {
  // 図から隠れたものを選んでいる間（済んだにした直後など）は、前後を薄くしない
  if (!selected || !M.byId.has(selected) || gone.has(selected)) return null;
  return new Set([...M.leavesOf(M.byId.get(selected)).map((l) => l.id), ...M.before(selected), ...M.after(selected)]);
}

// style.css の、詳細がシートになる幅と同じ
const narrow = () => matchMedia("(max-width: 860px)").matches;
const side = () => renderSide(dom.side, M, panelId(selected, sheetShut, narrow()), () => draw(), moved);
// 前の版の番号（t190）で開いた：今の番号のノードに移る
function moved(from, to) {
  if (!inHistory() && route.focus === from) return ui.go(canonical({ view: "flow", tab, focus: to }), true);
  if (tab === "flow") return reveal(to);
  selected = to;
  draw();
}

async function draw(anchor = null) {
  if (!dom) return;
  if (!S.desk) return void (dom.tools.textContent = "読み込み中…");
  const me = ++seq;
  readDesk();
  drawHistory();
  if (focus) {
    const id = focus;
    focus = null;
    if (tab === "flow") return reveal(id);
    selected = id;
    listClosed = false;
  }
  // 一覧では、何も選んでいなければ先頭を出す。選んだままにして、机が変わっても別のノードに入れ替えない
  if (tab === "list") selected = firstPick(selected, listClosed, narrow(), queue()[0]?.id ?? null);
  renderTools();
  dom.list.hidden = tab !== "list";
  dom.scroller.hidden = tab !== "flow";
  side(); // 右の欄の幅を先に決めてから、図を置く
  dom.grip.hidden = dom.scrim.hidden = dom.side.hidden;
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

// ---------------- 履歴 ----------------

const inHistory = () => route?.tab === "changes";
const pickFromHistory = (id) => ui.go(canonical({ view: "flow", tab, focus: id }));
function drawHistory() {
  const { el, body } = dom.history;
  if (!inHistory()) return el.open && el.close();
  if (!el.open) el.showModal();
  renderChanges(body, { title: M.byId.get(route.focus)?.title, pick: pickFromHistory, clear: () => ui.go("#/changes", true) });
}
// パネルが閉じた。行き先が履歴のままなら（利用者が閉じた）、URL を下の画面に戻す
function closedHistory() {
  if (!dom || !inHistory()) return;
  if (histPushed) history.back();
  else ui.go(canonical({ view: "flow", tab, focus: null }), true);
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
            `<div class="fl-q${selected === x.id ? " on" : ""}" data-sel="${x.id}" role="button" tabindex="0">${sideTags(x)}<span class="fl-q-main"><span class="fl-q-top"><span class="fl-kind">${YOU[x.kind]}</span>${dueEl(x.due)}</span><b>${esc(x.title)}</b>` +
            (x.note ? `<span class="fl-note">${esc(x.note)}</span>` : "") +
            `<span class="fl-q-foot"><span class="fl-q-sub">${M.ancestors(x.id).reverse().map((a) => esc(M.byId.get(a).title)).join(" › ")}</span><button type="button" class="btn sm" data-go="${x.id}">流れで見る</button>${checkBtn(x, readOnly())}</span></span></div>`,
        )
        .join("")
    : `<p class="fl-sum">いま、あなたの番はありません。</p>`;
  if (dom.list._html !== html) dom.list.innerHTML = dom.list._html = html;
}

// 右の欄の幅。図の側は 240px 残す
function setWidth(w) {
  sideWidth = w && Math.round(Math.max(340, Math.min(w, dom.main.clientWidth - 240)));
  store.set("flow.side", sideWidth);
  dom.side.style.width = sideWidth ? `${sideWidth}px` : "";
}
function gripEl() {
  const grip = h("div", { class: "fl-grip", role: "separator", tabindex: "0", "aria-orientation": "vertical", "aria-label": "右の欄の幅（左右の矢印キーでも変えられます）", title: "ドラッグで幅を変える。2 回押すと元の幅" });
  grip.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    grip.setPointerCapture(e.pointerId);
    const move = (ev) => setWidth(dom.main.getBoundingClientRect().right - ev.clientX);
    grip.addEventListener("pointermove", move);
    grip.addEventListener("lostpointercapture", () => grip.removeEventListener("pointermove", move), { once: true });
  });
  grip.addEventListener("dblclick", () => setWidth(null));
  grip.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: 40, ArrowRight: -40 }[e.key];
    if (step) (e.preventDefault(), setWidth(dom.side.offsetWidth + step));
  });
  return grip;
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
// 図のそのノードへ飛ぶ。閉じた親は開き、前に飛んで開いた親は閉じる。図にないノード（古いもの）は、右の欄だけに出す
async function reveal(id) {
  selected = id;
  peek = id;
  if (tab !== "flow") return go("flow");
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
  sheetShut = true;
  const at = hit.findIndex((x) => x.id === selected);
  reveal(hit[at < 0 ? (step > 0 ? 0 : hit.length - 1) : (at + step + hit.length) % hit.length].id);
}
const go = (next) => ui.go(canonical({ view: "flow", tab: next, focus: null }));
function close() {
  selected = null;
  listClosed = true;
  // 指していたノードが URL に残っていると、同じリンクを押しても開き直せない
  if (route.focus) return ui.go(canonical({ view: "flow", tab, focus: null }), true);
  draw();
}

function check(id, reopen) {
  // 送る種類は字で書き分ける（protocol の試験が、画面の送る種類を字で拾う）
  const sent = reopen ? send({ type: "todoReopen", id }) : send({ type: "todoDone", id });
  if (!sent) return toast("サーバーにつながっていません");
  const title = M.byId.get(id)?.title ?? id;
  if (reopen) return toast(`戻しました：${title}`);
  toast(`済んだにしました：${title}`, { label: "戻す", run: () => check(id, true) });
}

function click(e) {
  if (filterOpen && !e.target.closest(".fl-filter")) {
    filterOpen = false;
    dom.tools.querySelector(".fl-filter")?.removeAttribute("open");
  }
  if (e.target.closest("a[href]")) return;
  const t = e.target.closest("[data-check],[data-toggle],[data-zoom],[data-tab],[data-side],[data-act],[data-go],[data-sel],.fl-box");
  if (!t) {
    if (e.target.closest(".fl-scroll") && selected) close();
    return;
  }
  const d = t.dataset;
  if (d.check) return check(d.check, !!d.reopen);
  if (d.toggle) return toggle(d.toggle);
  if (d.zoom) return zoomImage(d.zoom, t.querySelector("img").alt);
  if (d.tab) return go(d.tab);
  if (d.side) return setSideTab(d.side);
  if (d.go) return ((sheetShut = true), reveal(d.go));
  if (d.sel) return ((selected = d.sel), (listClosed = false), (sheetShut = false), draw());
  if (d.act === "close") return close();
  if (d.act === "answer") return sendAnswer();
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
  if (d.id) ((selected = d.id), (sheetShut = false), draw());
}

function change(e) {
  if (e.target.closest(".fl-form")) return onAnswer();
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
  const history = historyPanel(closedHistory);
  const sideEl = h("aside", { class: "fl-side" });
  const grip = gripEl();
  const scrim = h("div", { class: "fl-scrim", data: { act: "close" } }); // シートの後ろの暗幕（スマホ幅だけ見える）
  const main = h("div", { class: "fl-main" }, list, scroller, grip, scrim, sideEl);
  const root = h("div", { class: "fl" }, tools, main);
  if (sideWidth) sideEl.style.width = `${sideWidth}px`;
  sideEl.hidden = grip.hidden = scrim.hidden = true;
  root.addEventListener("click", click);
  root.addEventListener("change", change);
  root.addEventListener("submit", (e) => e.preventDefault()); // 1 行の欄で Enter を押しても、画面を読み直さない
  root.addEventListener("input", (e) => e.target.closest(".fl-form") && onAnswer());
  root.addEventListener("toggle", (e) => e.target.matches(".fl-filter") && (filterOpen = e.target.open), true);
  root.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && selected && !e.target.matches("textarea, input, select")) close();
    if (e.key === "Enter" && e.target.matches(".fl-box,.fl-q")) e.target.click();
  });
  boxes.clear();
  pos = new Map();
  shown = null;
  dom = { root, tools, canvas, svg, sizer, scroller, empty, side: sideEl, grip, scrim, main, list, history };
  document.body.append(history.el); // 画面の中に置くと、パネル内の押下が仕事の画面の操作にも届く
}

export function show(next, screen) {
  const from = dom ? tab : null;
  const wasHistory = !!dom && inHistory();
  route = next;
  ui = screen;
  if (!inHistory()) {
    tab = route.tab;
    sheetShut = shutOnRoute(sheetShut, from, tab, route.focus);
  } else if (!from) tab = "flow";
  if (inHistory()) {
    // 直接開いた行き先で戻ると、アプリの外に出る。行を押して戻ってきた後も分かるように、行き先ごとに控える
    histPushed = history.state?.pushed ?? (wasHistory ? histPushed : !!from);
    history.replaceState({ pushed: histPushed }, "");
  }
  ui.setHead({ title: "仕事", actions: [iconBtn("changes", "履歴", () => ui.go("#/changes"), `hist-btn${inHistory() ? " on" : ""}`)] });
  if (!dom) build();
  if (ui.view.firstChild !== dom.root) ui.view.replaceChildren(dom.root);
  if (inHistory()) openChanges(route.focus, () => inHistory() && draw());
  else if (route.focus) focus = route.focus;
  else if (tab === "flow" && from === "list" && selected) focus = selected;
  draw();
}
export function refresh(what) {
  if (what === "desk") {
    refetch();
    if (inHistory()) reloadChanges();
  }
  if (["desk", "tick", "refs"].includes(what)) draw();
}
export function leave() {
  refetch();
  dom?.history.el.remove();
  dom = null;
}
