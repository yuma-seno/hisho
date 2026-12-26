// 仕事（#/flow）：「あなたの番」の一覧と、左から右へ流れる図の 2 つのタブ。いちばん上のノードが PJ に当たる。
// 図の親の箱はその場で開け閉めし、どのノードも選ぶと右に詳細と会話が出る。
// 中身は今は見本（flow-demo.js）。配置は ELK（public/vendor）に任せ、ここは箱を置いて線を引くだけ
import { ITEMS, TODAY, CHATS } from "../flow-demo.js";
import { model, YOU } from "../flow-logic.js";
import { avatar, esc, h, SECRETARY, store, toast } from "../util.js";
import { priorityTag, weightTag } from "./turns.js";

const M = model(ITEMS);
const W = 248, H = 120, HEAD = 62;
const DEFAULT_OPEN = ["pa", "adj", "pb", "inc"];
const open = new Set(store.get("flow.open2", DEFAULT_OPEN));
const TOPS = ITEMS.filter((x) => !x.parent);
const hidden = new Set(); // 絞り込みで外した、いちばん上のノード
const autoOpened = new Set(); // ジャンプで開いた親。次に飛ぶとき、要らなければ閉じる
const chats = new Map(Object.entries(CHATS));
let tab = "list"; // list（あなたの番）・flow（全体の流れ）
let selected = null;
let jumpKind = "you";
let filterOpen = false;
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
    `<div class="fl-r4"><span class="fl-who">${x.type === "ext" ? who(x) : ""}</span>` +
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
  const turn = M.leavesOf(x).find((l) => M.state(l) === "you") ?? M.leavesOf(x).find((l) => ["ai", "wait"].includes(M.state(l)));
  return (
    `<div class="fl-head">${head}${dueEl(n.due)}</div>` +
    `<div class="fl-note">${turn ? `今：${esc(turn.title)}` : n.done === n.total ? "すべて済んだ" : "前の仕事を待っている"}</div>` +
    meter(n) +
    `<div class="fl-r4"><span class="fl-counts">${counts(n)}</span><span class="fl-prog">済 ${n.done}/${n.total}</span></div>`
  );
}

// ---------------- 配置 ----------------

const toElk = (x) =>
  x.group && open.has(x.id)
    ? { id: x.id, layoutOptions: { "elk.padding": `[top=${HEAD + 12},left=18,bottom=18,right=18]`, "elk.nodeSize.constraints": "MINIMUM_SIZE", "elk.nodeSize.minimum": `(${W + 60},${HEAD})` }, children: M.kids.get(x.id).map(toElk) }
    : { id: x.id, width: W, height: H };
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
    edges: M.edges(top.id, open).map((e) => ({ id: e.id, sources: [e.s], targets: [e.t] })),
  };
}

const visibleTops = () => TOPS.filter((t) => !hidden.has(t.id));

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
    const info = new Map(M.edges(tops[i].id, open).map((e) => [e.id, e]));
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
  renderTools();
  dom.list.hidden = tab !== "list";
  dom.scroller.hidden = tab !== "flow";
  if (tab === "list") return (renderList(), renderSide());
  renderSide(); // 右の欄の幅を先に決めてから、図を置く
  const old = pos;
  const l = await layout();
  if (me !== seq || !dom) return;
  pos = l.next;
  const { canvas, sizer, svg, scroller } = dom;
  const rel = related();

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
    const s = stateOf(x);
    const dim = (rel && !M.leavesOf(x).some((c) => rel.has(c.id)));
    el.className = `fl-box s-${s} ${x.group ? "is-group" : "is-leaf"}${isOpen ? " is-open" : ""}${selected === id ? " sel" : ""}${dim ? " dim" : ""}`;
    el.setAttribute("aria-label", x.title);
    const html = x.group ? groupHtml(x, isOpen) : leafHtml(x);
    if (el._html !== html) el.innerHTML = el._html = html;
    Object.assign(el.style, { left: `${p.x}px`, top: `${p.y}px`, width: `${p.w}px`, height: `${p.h}px` });
  }

  const lit = (e) => rel && e.pairs.some(([a, b]) => rel.has(a) && rel.has(b));
  const cls = (e) => (lit(e) ? "lit" : rel ? "dim" : e.pairs.every(([a]) => M.byId.get(a).done) ? "past" : "");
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
}

// ---------------- 上の帯 ----------------

const inView = (x) => !hidden.has(M.rootOf(x).id);
const KINDS = {
  you: ["あなたの番", (x) => M.state(x) === "you"],
  ai: ["AI作業中", (x) => M.state(x) === "ai"],
  wait: ["待ち", (x) => M.state(x) === "wait"],
  soon: ["期限が 3 日以内", (x) => !x.done && x.due && days(x.due) <= 3],
};
const matches = () => M.leaves.filter((x) => inView(x) && KINDS[jumpKind][1](x));
const queue = () => M.leaves.filter((x) => inView(x) && M.state(x) === "you").sort((a, b) => (a.due ?? "9").localeCompare(b.due ?? "9") || (b.priority ?? 0) - (a.priority ?? 0));

function renderTools() {
  const btn = (act, label, extra = "") => `<button type="button" class="btn sm" data-act="${act}"${extra}>${label}</button>`;
  const tabBtn = (k, label) => `<button type="button" role="tab" class="fl-tab${tab === k ? " on" : ""}" aria-selected="${tab === k}" data-tab="${k}">${label}</button>`;
  const hit = matches();
  const at = hit.findIndex((x) => x.id === selected);
  dom.tools.innerHTML =
    `<div class="fl-tabs" role="tablist">${tabBtn("list", `あなたの番 <b>${queue().length}</b>`)}${tabBtn("flow", "全体の流れ")}</div>` +
    `<details class="fl-filter"${filterOpen ? " open" : ""}><summary class="btn sm">表示 ${visibleTops().length}/${TOPS.length}</summary><div>${TOPS.map((t) => `<label><input type="checkbox" value="${t.id}"${hidden.has(t.id) ? "" : " checked"}>${esc(t.title)}</label>`).join("")}</div></details>` +
    `<span class="fl-gap"></span>` +
    (tab !== "flow"
      ? ""
      : `<span class="fl-jump">ジャンプ<select class="fl-kind-sel" aria-label="ジャンプする対象">${Object.entries(KINDS).map(([k, [label]]) => `<option value="${k}"${k === jumpKind ? " selected" : ""}>${label}</option>`).join("")}</select>` +
        `${btn("prev", "‹", ' aria-label="前へ"')}<span class="fl-pos">${at < 0 ? "–" : at + 1}/${hit.length}</span>${btn("next", "›", ' aria-label="次へ"')}</span>` +
        btn("openAll", "すべて開く") +
        btn("closeAll", "すべて閉じる") +
        `<span class="fl-zoom">${btn("out", "−", ' aria-label="縮小"')}${btn("fit", `${Math.round(zoom * 100)}%`)}${btn("in", "＋", ' aria-label="拡大"')}</span>`);
}

const path = (x) => M.ancestors(x.id).reverse().map((a) => M.byId.get(a).title);
// 親の状態は、中にあるものから決める
function stateOf(x) {
  if (!x.group) return M.state(x);
  const n = M.sum(x);
  return n.you ? "you" : n.ai ? "ai" : n.wait ? "wait" : n.done === n.total ? "done" : "later";
}
const sec = (title, body) => (body ? `<h3>${title}</h3>${body}` : "");
const list = (items) => (items ? `<ul>${items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : "");
const row = (i) => {
  const x = M.byId.get(i);
  const label = x.group ? `済 ${M.sum(x).done}/${M.sum(x).total}` : stateLabel(x);
  return `<button type="button" class="fl-row s-${stateOf(x)}" data-go="${i}"><span class="fl-dot"></span><span class="fl-row-t">${esc(x.title)}</span><span class="fl-row-k">${label}</span></button>`;
};

function renderList() {
  const q = queue();
  dom.list.innerHTML =
    `<p class="fl-sum">期限の近い順。合わせて約 ${q.reduce((n, x) => n + (x.mins ?? 0), 0)} 分。</p>` +
    q
      .map(
        (x) =>
          `<div class="fl-q${(selected ?? q[0].id) === x.id ? " on" : ""}" data-sel="${x.id}" role="button" tabindex="0"><span class="fl-q-top"><span class="fl-kind">${YOU[x.type]}</span>${dueEl(x.due)}<span class="fl-mins">約 ${x.mins ?? "?"} 分</span></span><b>${esc(x.title)}</b>` +
          (x.note ? `<span class="fl-note">${esc(x.note)}</span>` : "") +
          `<span class="fl-q-foot"><span class="fl-q-sub">${path(x).map(esc).join(" › ")}</span>${opens(x) ? `<span class="fl-unlock">→ 先に ${opens(x)} 件</span>` : ""}<button type="button" class="btn sm" data-go="${x.id}">流れで見る</button></span></div>`,
      )
      .join("");
}

function chatHtml(x) {
  const msgs = (chats.get(x.id) ?? []).map(([by, text]) => `<div class="fl-msg by-${by}"><span>${by === "user" ? "あなた" : "秘書"}</span>${esc(text)}</div>`).join("");
  return (
    sec("このノードの会話", msgs || `<p class="fl-q-sub">まだありません。</p>`) +
    `<div class="fl-ask-box"><textarea rows="2" placeholder="「${esc(x.title)}」について聞く・指示する"></textarea><div>` +
    (!x.group && M.state(x) === "you" ? `<button type="button" class="btn primary sm" data-act="demo">${x.type === "decide" ? "この内容で決める" : "済んだ"}</button>` : "") +
    `<button type="button" class="btn sm" data-act="send">送る</button></div></div>`
  );
}

// 親の外にある、前か後のノード
function outside(x, pick) {
  const mine = M.leavesOf(x).map((l) => l.id);
  return [...new Set(mine.flatMap(pick))].filter((i) => !mine.includes(i));
}

function detailHtml(x) {
  const s = stateOf(x);
  const head = (meta) =>
    `<div class="fl-side-h s-${s}"><button type="button" class="icon-btn fl-x" data-act="close" title="閉じる" aria-label="閉じる">×</button><div class="fl-crumb">${path(x).map(esc).join(" › ")}</div><h2>${esc(x.title)}</h2><div class="fl-meta">${meta}</div></div>`;
  if (x.group) {
    const n = M.sum(x);
    return (
      head(`<span class="fl-counts">${counts(n)}</span><span class="fl-prog">済 ${n.done}/${n.total}</span>${dueEl(n.due)}`) +
      meter(n) +
      (x.note ? `<p class="fl-ask">${esc(x.note)}</p>` : "") +
      sec("中の仕事", M.kids.get(x.id).map((k) => row(k.id)).join("")) +
      sec("前（これが要る）", outside(x, (i) => M.byId.get(i).after).map(row).join("")) +
      sec("後（これが終わると動く）", outside(x, (i) => M.next.get(i)).map(row).join("")) +
      chatHtml(x)
    );
  }
  const c = x.card ?? {};
  return (
    head(`<span class="fl-kind">${stateLabel(x)}</span>${s === "done" ? "" : dueEl(x.due)}${node(weightTag(x))}${node(priorityTag(x))}`) +
    (x.who ? `<div class="fl-owner">${x.type === "ext" ? "相手" : "担当"} ${who(x)}</div>` : "") +
    `<p class="fl-ask">${c.ask ? esc(c.ask) : line2(x) || "説明はまだありません。"}</p>` +
    (c.rec ? `<div class="fl-rec"><span>秘書のおすすめ</span><b>${esc(c.rec)}</b></div>` : "") +
    sec("理由", list(c.why)) +
    sec("選択肢", c.options?.map(([k, t, d]) => `<label class="fl-opt"><input type="radio" name="fl-opt" value="${k}"><span><b>${k}　${esc(t)}</b><small>${esc(d)}</small></span></label>`).join("")) +
    (c.quote ? `<blockquote>${esc(c.quote)}</blockquote>` : "") +
    sec("資料", c.refs?.map((r) => `<button type="button" class="btn sm" data-act="demo">${esc(r)}</button>`).join(" ")) +
    sec("分かっていないこと", list(c.unknown)) +
    sec("前（これが要る）", x.after.map(row).join("")) +
    sec("後（これが終わると動く）", M.next.get(x.id).map(row).join("")) +
    chatHtml(x)
  );
}

function renderSide() {
  // 一覧では、何も選んでいなければ先頭を出す。図では、選んだときだけ欄を出す
  const id = selected ?? (tab === "list" ? queue()[0]?.id : null);
  dom.side.hidden = !id;
  if (!id) return void (dom.side._html = dom.side._key = null);
  const html = detailHtml(M.byId.get(id));
  if (dom.side._html === html) return;
  dom.side.innerHTML = dom.side._html = html;
  if (dom.side._key !== id) dom.side.scrollTop = 0;
  dom.side._key = id;
}

// ---------------- 操作 ----------------

const saveOpen = () => store.set("flow.open2", [...open]);
function toggle(id) {
  if (open.has(id)) open.delete(id);
  else open.add(id);
  autoOpened.delete(id);
  if (selected && M.shownAs(selected, open) !== selected) selected = null;
  saveOpen();
  draw(id);
}
function redrawFromStart() {
  autoOpened.clear();
  dom.scroller.scrollTo(0, 0);
  draw();
}
function setZoom(z) {
  zoom = Math.min(1.4, Math.max(0.25, Math.round(z * 20) / 20));
  store.set("flow.zoom", zoom);
  draw();
}
// 図のそのノードへ飛ぶ。閉じた親は開き、前に飛んで開いた親は閉じる
async function reveal(id) {
  const up = M.ancestors(id);
  for (const a of autoOpened) if (!up.includes(a) && a !== id) (open.delete(a), autoOpened.delete(a));
  for (const a of up) if (!open.has(a)) (open.add(a), autoOpened.add(a));
  tab = "flow";
  selected = id;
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
  reveal(hit[at < 0 ? (step > 0 ? 0 : hit.length - 1) : (at + step + hit.length) % hit.length].id);
}
function send() {
  const text = dom.side.querySelector("textarea").value.trim();
  if (!text) return;
  const id = dom.side._key;
  chats.set(id, [...(chats.get(id) ?? []), ["user", text]]);
  draw();
  toast("見本の画面です。秘書には届きません");
}

function click(e) {
  if (filterOpen && !e.target.closest(".fl-filter")) {
    filterOpen = false;
    dom.tools.querySelector(".fl-filter").open = false;
  }
  const t = e.target.closest("[data-toggle],[data-tab],[data-act],[data-go],[data-sel],.fl-box");
  if (!t) {
    if (e.target.closest(".fl-scroll") && selected) ((selected = null), draw());
    return;
  }
  const d = t.dataset;
  if (d.toggle) return toggle(d.toggle);
  if (d.tab) {
    if (d.tab === "flow" && selected) return reveal(selected);
    return ((tab = d.tab), draw());
  }
  if (d.go) return reveal(d.go);
  if (d.sel) return ((selected = d.sel), draw());
  if (d.act === "close") {
    selected = null;
    if (tab === "list") return void (dom.side.hidden = true);
    return draw();
  }
  if (d.act === "demo") return toast("見本の画面です。まだ何も保存しません");
  if (d.act === "send") return send();
  if (d.act === "prev") return jump(-1);
  if (d.act === "next") return jump(1);
  if (d.act === "openAll") return (ITEMS.filter((x) => x.group).forEach((x) => open.add(x.id)), saveOpen(), redrawFromStart());
  if (d.act === "closeAll") return (open.clear(), (selected = null), saveOpen(), redrawFromStart());
  if (d.act === "in") return setZoom(zoom + 0.1);
  if (d.act === "out") return setZoom(zoom - 0.1);
  if (d.act === "fit") {
    const w = dom.canvas.offsetWidth;
    return setZoom(zoom === 1 ? Math.floor(((dom.scroller.clientWidth - 40) / w) * 20) / 20 : 1);
  }
  if (d.id) ((selected = d.id), draw());
}

function change(e) {
  if (e.target.matches(".fl-kind-sel")) return ((jumpKind = e.target.value), renderTools());
  if (!e.target.closest(".fl-filter")) return;
  if (e.target.checked) hidden.delete(e.target.value);
  else hidden.add(e.target.value);
  if (selected && !inView(M.byId.get(selected))) selected = null;
  draw();
}

export function show(_route, ui) {
  ui.setHead({ title: "仕事", sub: "見本のデータです（架空）" });
  const tools = h("div", { class: "fl-tools" });
  const canvas = h("div", { class: "fl-canvas" });
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "fl-svg");
  canvas.append(svg);
  const sizer = h("div", { class: "fl-sizer" }, canvas);
  const scroller = h("div", { class: "fl-scroll" }, sizer);
  const queueEl = h("div", { class: "fl-list" });
  const side = h("aside", { class: "fl-side" });
  const root = h("div", { class: "fl" }, tools, h("div", { class: "fl-main" }, queueEl, scroller, side));
  root.addEventListener("click", click);
  root.addEventListener("change", change);
  root.addEventListener("toggle", (e) => e.target.matches(".fl-filter") && (filterOpen = e.target.open), true);
  root.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && selected && !e.target.matches("textarea")) ((selected = null), draw());
    if (e.key === "Enter" && e.target.matches(".fl-box,.fl-q")) e.target.click();
  });
  boxes.clear();
  pos = new Map();
  dom = { tools, canvas, svg, sizer, scroller, side, list: queueEl };
  ui.view.replaceChildren(root);
  draw();
}
export function refresh() {}
export function leave() {
  dom = null;
}
