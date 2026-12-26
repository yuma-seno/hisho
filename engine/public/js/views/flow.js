// 仕事のフロー（#/flow）：PJ ごとに、左から右へ流れる図。親の箱はその場で開け閉めし、選ぶと右に判断カードが出る。
// 中身は今は見本（flow-demo.js）。配置は ELK（public/vendor）に任せ、ここは箱を置いて線を引くだけ
import { PROJECTS, ITEMS, TODAY } from "../flow-demo.js";
import { model, YOU } from "../flow-logic.js";
import { avatar, esc, h, SECRETARY, store, toast } from "../util.js";
import { pjTag, priorityTag, weightTag } from "./turns.js";

const M = model(ITEMS);
const W = 248, H = 120, HEAD = 62, BAND = 40;
const DEFAULT_OPEN = ["adj", "ord", "inc"];
const open = new Set(store.get("flow.open", DEFAULT_OPEN));
let selected = null;
let only = "all"; // all・you・ai・wait
let pjOnly = "";
let zoom = store.get("flow.zoom", 1);
let dom = null;
let elk = null;
const boxes = new Map(); // id → 要素（開け閉めで箱が動いて見えるように、使い回す）
let pos = new Map(); // id → { x, y, w, h }
let seq = 0;

// ELK：npm の elkjs@0.12.2 の lib/elk.bundled.js をそのまま置いた（EPL-2.0。vendor/elk-LICENSE.md）
const loadElk = () =>
  (elk ??= new Promise((ok, ng) => {
    document.head.append(h("script", { src: "/vendor/elk-0.12.2.bundled.js", onload: () => ok(new window.ELK()), onerror: ng }));
  }));

// ---------------- 言葉と小物 ----------------

const days = (d) => Math.round((Date.parse(d) - Date.parse(TODAY)) / 86400000);
const md = (d) => `${+d.slice(5, 7)}/${+d.slice(8)}`;
function dueEl(due) {
  if (!due) return "";
  const n = days(due);
  const label = n <= 0 ? "今日まで" : n === 1 ? "明日まで" : `${md(due)} まで`;
  return `<span class="due ${n <= 1 ? "due-now" : n <= 3 ? "due-soon" : ""}">${label}</span>`;
}
const stateLabel = (x) => {
  const s = M.state(x);
  if (s === "done") return "済";
  if (x.type === "ai") return s === "ai" ? "AI作業中" : "AI · これから";
  if (x.type === "ext") return s === "wait" ? "待ち" : "待ち · これから";
  return s === "you" ? `あなた · ${YOU[x.type]}` : `${YOU[x.type]} · これから`;
};
const who = (x) => {
  if (x.type in YOU) return `<span class="fl-me">あなた</span>`;
  if (!x.who) return "";
  if (x.type === "ext") return `<span class="fl-ext">${esc(x.who)}</span>`;
  return `${avatar(x.who === "秘書" ? SECRETARY : x.who, x.who, "xs")}<span>${esc(x.who)}</span>`;
};
const node = (el) => el?.outerHTML ?? "";
const opens = (x) => [...M.after(x.id)].filter((i) => !M.byId.get(i).done).length;

function line2(x) {
  const s = M.state(x);
  if (s === "done") return esc(x.done);
  if (s === "later") {
    const rest = x.after.filter((a) => !M.byId.get(a).done).map((a) => M.byId.get(a).title);
    return `「${esc(rest[0])}」${rest.length > 1 ? ` ほか ${rest.length - 1} 件` : ""}のあと`;
  }
  if (s === "wait") return x.since ? `${md(x.since)} から ${-days(x.since)} 日待ち。${esc(x.note ?? "")}` : esc(x.note ?? "返事を待っている");
  return esc(x.note ?? "");
}

function leafHtml(x) {
  const s = M.state(x);
  const n = opens(x);
  return (
    `<div class="fl-r1"><span class="fl-kind">${stateLabel(x)}</span>${s === "done" ? "" : dueEl(x.due)}</div>` +
    `<div class="fl-title">${esc(x.title)}</div>` +
    `<div class="fl-note">${line2(x)}</div>` +
    (x.prog && s === "ai" ? `<div class="fl-bar"><i style="width:${(x.prog[0] / x.prog[1]) * 100}%"></i></div><span class="fl-frac">${x.prog[0]}/${x.prog[1]}</span>` : "") +
    `<div class="fl-r4"><span class="fl-who">${who(x)}</span>` +
    (s !== "done" && x.type in YOU && x.mins ? `<span class="fl-mins">約 ${x.mins} 分</span>` : "") +
    (s === "you" && n ? `<span class="fl-unlock" title="これが終わると、先で待っている仕事が進む">→ 先に ${n} 件</span>` : "") +
    (s !== "done" ? node(weightTag(x)) + node(priorityTag(x)) : "") +
    `</div>`
  );
}

function meter(n) {
  return `<div class="fl-meter">${["done", "ai", "you", "wait", "later"].map((k) => (n[k] ? `<i class="m-${k}" style="flex:${n[k]}"></i>` : "")).join("")}</div>`;
}
const counts = (n) =>
  [n.you ? `<b class="c-you">あなた ${n.you}</b>` : "", n.ai ? `<b class="c-ai">AI ${n.ai}</b>` : "", n.wait ? `<b class="c-wait">待ち ${n.wait}</b>` : ""].join("");

function groupHtml(x, isOpen) {
  const n = M.sum(x);
  const head =
    `<button type="button" class="fl-toggle" data-toggle="${x.id}" aria-expanded="${isOpen}" title="${isOpen ? "閉じる" : "開く"}">${isOpen ? "−" : "+"}</button>` +
    `<div class="fl-title">${esc(x.title)}</div>`;
  if (isOpen) return `<div class="fl-head">${head}<span class="fl-counts">${counts(n)}<span class="fl-prog">済 ${n.done}/${n.total}</span></span>${meter(n)}</div>`;
  const agents = [...new Set(M.leavesOf(x).filter((l) => M.state(l) === "ai").map((l) => l.who))];
  const turn = M.leavesOf(x).find((l) => M.state(l) === "you") ?? M.leavesOf(x).find((l) => ["ai", "wait"].includes(M.state(l)));
  return (
    `<div class="fl-head">${head}${dueEl(n.due)}</div>` +
    `<div class="fl-note">${turn ? `今：${esc(turn.title)}` : n.done === n.total ? "すべて済んだ" : "前の仕事を待っている"}</div>` +
    meter(n) +
    `<div class="fl-r4"><span class="fl-counts">${counts(n)}</span><span class="fl-who">${agents.map((a) => avatar(a, a, "xs")).join("")}</span><span class="fl-prog">済 ${n.done}/${n.total}</span></div>`
  );
}

// ---------------- 配置 ----------------

function graph(pj) {
  const toElk = (x) =>
    x.group && open.has(x.id)
      ? { id: x.id, layoutOptions: { "elk.padding": `[top=${HEAD + 12},left=18,bottom=18,right=18]`, "elk.nodeSize.constraints": "MINIMUM_SIZE", "elk.nodeSize.minimum": `(${W + 60},${HEAD})` }, children: M.kids.get(x.id).map(toElk) }
      : { id: x.id, width: W, height: H };
  return {
    id: `pj:${pj}`,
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
    children: ITEMS.filter((x) => !x.parent && x.pj === pj).map(toElk),
    edges: M.edges(pj, open).map((e) => ({ id: e.id, sources: [e.s], targets: [e.t] })),
  };
}

async function layout() {
  const api = await loadElk();
  const list = PROJECTS.filter((p) => !pjOnly || p.name === pjOnly);
  const laid = await Promise.all(list.map((p) => api.layout(graph(p.name))));
  const next = new Map();
  const bands = [];
  const paths = [];
  let y = 0, width = 0;
  laid.forEach((g, i) => {
    const pj = list[i];
    bands.push({ ...pj, y });
    const top = y + BAND;
    const walk = (nodes, ox, oy) =>
      nodes?.forEach((c) => {
        next.set(c.id, { x: ox + c.x, y: oy + c.y, w: c.width, h: c.height });
        walk(c.children, ox + c.x, oy + c.y);
      });
    walk(g.children, 0, top);
    const info = new Map(M.edges(pj.name, open).map((e) => [e.id, e]));
    for (const e of g.edges ?? []) {
      const s = e.sections?.[0];
      if (!s) continue;
      const pts = [s.startPoint, ...(s.bendPoints ?? []), s.endPoint].map((p) => ({ x: p.x, y: p.y + top }));
      paths.push({ ...info.get(e.id), pts });
    }
    width = Math.max(width, g.width);
    y = top + g.height + 30;
  });
  return { next, bands, paths, width, height: y };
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

// ---------------- 描く ----------------

// 選んでいるもの（と、その前後）。何も選んでいなければ null
function related() {
  if (!selected) return null;
  const x = M.byId.get(selected);
  if (x.group) return new Set(M.leavesOf(x).flatMap((l) => [l.id, ...M.before(l.id), ...M.after(l.id)]));
  return new Set([selected, ...M.before(selected), ...M.after(selected)]);
}

async function draw(anchor = null) {
  if (!dom) return;
  const me = ++seq;
  const old = pos;
  const l = await layout();
  if (me !== seq || !dom) return;
  pos = l.next;
  const { canvas, sizer, svg, scroller } = dom;
  const rel = related();
  const match = (x) => only === "all" || M.leavesOf(x).some((c) => M.state(c) === only);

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
    const isOpen = x.group && open.has(id);
    const s = x.group ? (M.sum(x).you ? "you" : M.sum(x).ai ? "ai" : M.sum(x).wait ? "wait" : M.sum(x).done === M.sum(x).total ? "done" : "later") : M.state(x);
    const dim = (rel && !M.leavesOf(x).some((c) => rel.has(c.id))) || !match(x);
    el.className = `fl-box s-${s} ${x.group ? "is-group" : "is-leaf"}${isOpen ? " is-open" : ""}${selected === id ? " sel" : ""}${dim ? " dim" : ""}`;
    el.setAttribute("aria-label", x.title);
    const html = x.group ? groupHtml(x, isOpen) : leafHtml(x);
    if (el._html !== html) el.innerHTML = el._html = html;
    Object.assign(el.style, { left: `${p.x}px`, top: `${p.y}px`, width: `${p.w}px`, height: `${p.h}px` });
  }

  canvas.querySelectorAll(".fl-band").forEach((e) => e.remove());
  for (const b of l.bands) {
    const n = M.tally(M.leaves.filter((x) => M.rootOf(x).pj === b.name));
    canvas.append(h("div", { class: "fl-band", style: `top:${b.y}px`, html: `<b>${esc(b.name)}</b><span class="fl-goal">${esc(b.goal)}</span><span class="fl-counts">${counts(n)}<span class="fl-prog">済 ${n.done}/${n.total}</span></span>` }));
  }

  const lit = (e) => rel && e.pairs.some(([a, b]) => rel.has(a) && rel.has(b));
  const cls = (e) => (lit(e) ? "lit" : rel || only !== "all" ? "dim" : e.pairs.every(([a]) => M.byId.get(a).done) ? "past" : "");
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
  canvas.style.transform = `scale(${zoom})`;
  sizer.style.width = `${(l.width + 20) * zoom}px`;
  sizer.style.height = `${l.height * zoom}px`;
  // 開け閉めした箱は、画面の同じ所に残す
  if (anchor && old.has(anchor) && pos.has(anchor)) {
    scroller.scrollLeft += (pos.get(anchor).x - old.get(anchor).x) * zoom;
    scroller.scrollTop += (pos.get(anchor).y - old.get(anchor).y) * zoom;
  }
  renderTools();
  renderSide();
}

// ---------------- 上の帯 ----------------

function renderTools() {
  const n = { you: 0, ai: 0, wait: 0 };
  for (const x of M.leaves) {
    if (pjOnly && M.rootOf(x).pj !== pjOnly) continue;
    const s = M.state(x);
    if (s in n) n[s]++;
  }
  const chip = (k, label, num) => `<button type="button" class="fl-chip f-${k}${only === k ? " on" : ""}" data-only="${k}">${label}${num === undefined ? "" : ` <b>${num}</b>`}</button>`;
  dom.tools.innerHTML =
    `<div class="fl-chips">${chip("all", "すべて")}${chip("you", "あなたの番", n.you)}${chip("ai", "AI作業中", n.ai)}${chip("wait", "待ち", n.wait)}</div>` +
    `<select class="fl-pj" aria-label="PJ"><option value="">すべての PJ</option>${PROJECTS.map((p) => `<option${p.name === pjOnly ? " selected" : ""}>${esc(p.name)}</option>`).join("")}</select>` +
    `<span class="fl-gap"></span>` +
    `<button type="button" class="btn sm" data-act="openAll">すべて開く</button><button type="button" class="btn sm" data-act="closeAll">すべて閉じる</button>` +
    `<span class="fl-zoom"><button type="button" class="btn sm" data-act="out" aria-label="縮小">−</button><button type="button" class="btn sm" data-act="fit">${Math.round(zoom * 100)}%</button><button type="button" class="btn sm" data-act="in" aria-label="拡大">＋</button></span>`;
}

// ---------------- 右の欄 ----------------

const row = (i) => {
  const x = M.byId.get(i);
  return `<button type="button" class="fl-row s-${M.state(x)}" data-go="${i}"><span class="fl-dot"></span><span class="fl-row-t">${esc(x.title)}</span><span class="fl-row-k">${stateLabel(x)}</span></button>`;
};
const sec = (title, body) => (body ? `<section><h3>${title}</h3>${body}</section>` : "");
const list = (a) => (a?.length ? `<ul>${a.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : "");

function queueHtml() {
  const q = M.leaves.filter((x) => M.state(x) === "you" && (!pjOnly || M.rootOf(x).pj === pjOnly)).sort((a, b) => (a.due ?? "9").localeCompare(b.due ?? "9") || (b.priority ?? 0) - (a.priority ?? 0));
  return (
    `<div class="fl-side-h"><h2>あなたの番 ${q.length} 件</h2><p>期限の近い順。合わせて約 ${q.reduce((n, x) => n + (x.mins ?? 0), 0)} 分。</p></div>` +
    q
      .map(
        (x) =>
          `<button type="button" class="fl-q" data-go="${x.id}"><span class="fl-q-top"><span class="fl-kind">${YOU[x.type]}</span>${dueEl(x.due)}<span class="fl-mins">約 ${x.mins ?? "?"} 分</span></span><b>${esc(x.title)}</b><span class="fl-q-sub">${esc(M.rootOf(x).pj)}・${esc(M.byId.get(x.parent).title)}　→ 先に ${opens(x)} 件</span></button>`,
      )
      .join("")
  );
}

function cardHtml(x) {
  const close = `<button type="button" class="icon-btn fl-x" data-act="close" title="閉じる" aria-label="閉じる">×</button>`;
  if (x.group) {
    const n = M.sum(x);
    return `<div class="fl-side-h">${close}<h2>${esc(x.title)}</h2><p><span class="fl-counts">${counts(n)}<span class="fl-prog">済 ${n.done}/${n.total}</span></span></p></div>${meter(n)}${sec("中の仕事", M.leavesOf(x).map((l) => row(l.id)).join(""))}`;
  }
  const c = x.card ?? {};
  const s = M.state(x);
  const up = M.ancestors(x.id).reverse().map((a) => M.byId.get(a).title);
  return (
    `<div class="fl-side-h s-${s}">${close}<div class="fl-crumb">${[M.rootOf(x).pj, ...up].map(esc).join(" › ")}</div><h2>${esc(x.title)}</h2>` +
    `<div class="fl-meta"><span class="fl-kind">${stateLabel(x)}</span>${s === "done" ? "" : dueEl(x.due)}${node(pjTag({ pj: M.rootOf(x).pj }))}${node(weightTag(x))}${node(priorityTag(x))}${x.todo ? `<span class="tag-id">${x.todo}</span>` : ""}</div></div>` +
    (c.ask ? `<p class="fl-ask">${esc(c.ask)}</p>` : `<p class="fl-ask">${line2(x) || "説明はまだありません。"}</p>`) +
    (c.rec ? `<div class="fl-rec"><span>秘書のおすすめ</span><b>${esc(c.rec)}</b></div>` : "") +
    sec("理由", list(c.why)) +
    sec("選択肢", c.options?.map(([k, t, d]) => `<label class="fl-opt"><input type="radio" name="fl-opt" value="${k}"><span><b>${k}　${esc(t)}</b><small>${esc(d)}</small></span></label>`).join("")) +
    (c.quote ? `<blockquote>${esc(c.quote)}</blockquote>` : "") +
    sec("資料", c.refs?.map((r) => `<button type="button" class="btn sm" data-act="demo">${esc(r)}</button>`).join(" ")) +
    sec("分かっていないこと", list(c.unknown)) +
    sec("前（これが要る）", x.after.map(row).join("")) +
    sec("後（これが終わると動く）", M.next.get(x.id).map(row).join("")) +
    (s === "done" ? "" : `<div class="fl-ask-box"><textarea rows="2" placeholder="この件を秘書に聞く・指示する"></textarea><div>${s === "you" ? `<button type="button" class="btn primary sm" data-act="demo">${x.type === "decide" ? "この内容で決める" : "済んだ"}</button>` : ""}<button type="button" class="btn sm" data-act="demo">送る</button></div></div>`)
  );
}

function renderSide() {
  const key = selected ?? `q:${pjOnly}`;
  const html = selected ? cardHtml(M.byId.get(selected)) : queueHtml();
  if (dom.side._html === html) return;
  dom.side.innerHTML = dom.side._html = html;
  if (dom.side._key !== key) dom.side.scrollTop = 0;
  dom.side._key = key;
  dom.side.classList.toggle("detail-on", !!selected);
}

// ---------------- 操作 ----------------

const saveOpen = () => store.set("flow.open", [...open]);
function toggle(id) {
  if (open.has(id)) open.delete(id);
  else open.add(id);
  if (selected && M.shownAs(selected, open) !== selected) selected = null;
  saveOpen();
  draw(id);
}
function redrawFromStart() {
  dom.scroller.scrollTo(0, 0);
  draw();
}
function setZoom(z) {
  zoom = Math.min(1.4, Math.max(0.25, Math.round(z * 20) / 20));
  store.set("flow.zoom", zoom);
  draw();
}
async function reveal(id) {
  M.ancestors(id).forEach((a) => open.add(a));
  if (pjOnly && M.rootOf(M.byId.get(id)).pj !== pjOnly) pjOnly = "";
  selected = id;
  saveOpen();
  await draw();
  const p = pos.get(id);
  const sc = dom?.scroller;
  if (!p || !sc) return;
  sc.scrollTo({ left: (p.x + p.w / 2) * zoom - sc.clientWidth / 2, top: (p.y + p.h / 2) * zoom - sc.clientHeight / 2, behavior: "smooth" });
}

function click(e) {
  const t = e.target.closest("[data-toggle],[data-only],[data-act],[data-go],.fl-box");
  if (!t) {
    if (e.target.closest(".fl-scroll") && selected) ((selected = null), draw());
    return;
  }
  const d = t.dataset;
  if (d.toggle) return toggle(d.toggle);
  if (d.only) return ((only = d.only), draw());
  if (d.go) return reveal(d.go);
  if (d.act === "close") return ((selected = null), draw());
  if (d.act === "demo") return toast("見本の画面です。まだ何も保存しません");
  if (d.act === "openAll") return (ITEMS.filter((x) => x.group).forEach((x) => open.add(x.id)), saveOpen(), redrawFromStart());
  if (d.act === "closeAll") return (open.clear(), (selected = null), saveOpen(), redrawFromStart());
  if (d.act === "in") return setZoom(zoom + 0.1);
  if (d.act === "out") return setZoom(zoom - 0.1);
  if (d.act === "fit") {
    const w = dom.canvas.offsetWidth;
    return setZoom(zoom === 1 ? Math.floor(((dom.scroller.clientWidth - 40) / w) * 20) / 20 : 1);
  }
  selected = d.id;
  draw();
}

export function show(_route, ui) {
  ui.setHead({ title: "フロー", sub: "見本のデータです（架空）" });
  const tools = h("div", { class: "fl-tools" });
  const canvas = h("div", { class: "fl-canvas" });
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "fl-svg");
  canvas.append(svg);
  const sizer = h("div", { class: "fl-sizer" }, canvas);
  const scroller = h("div", { class: "fl-scroll" }, sizer);
  const side = h("aside", { class: "fl-side" });
  const root = h("div", { class: "fl" }, tools, h("div", { class: "fl-main" }, scroller, side));
  root.addEventListener("click", click);
  root.addEventListener("change", (e) => e.target.matches(".fl-pj") && ((pjOnly = e.target.value), (selected = null), draw()));
  root.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && selected) ((selected = null), draw());
    if (e.key === "Enter" && e.target.matches(".fl-box")) e.target.click();
  });
  boxes.clear();
  pos = new Map();
  dom = { tools, canvas, svg, sizer, scroller, side };
  ui.view.replaceChildren(root);
  draw();
}
export function refresh() {}
export function leave() {
  dom = null;
}
