// 仕事（#/flow）：左から右へ流れる図と、「あなたの番」の一覧の 2 つのタブ。いちばん上のノードが PJ に当たる。
// 図の親の箱はその場で開け閉めし、どのノードも選ぶと右に詳細と会話が出る。
// 中身は今は見本（flow-demo.js）。配置は ELK（public/vendor）に任せ、ここは箱を置いて線を引くだけ
import { ITEMS, TODAY, CHATS } from "../flow-demo.js";
import { model, YOU } from "../flow-logic.js";
import { avatar, esc, h, icon, SECRETARY, store, toast } from "../util.js";
import { priorityTag, weightTag } from "./turns.js";
import { formOf } from "../flow-form.js";
import { formHtml, materialsHtml, readValues, summary, sync, writeValues, zoomImage } from "./flow-card.js";

const M = model(ITEMS);
const W = 248, H = 120, HEAD = 62;
const DEFAULT_OPEN = ["pa", "adj", "pb", "inc"];
const open = new Set(store.get("flow.open2", DEFAULT_OPEN));
const TOPS = ITEMS.filter((x) => !x.in);
const hidden = new Set(); // 絞り込みで外した、いちばん上のノード
const autoOpened = new Set(); // ジャンプで開いた親。次に飛ぶとき、要らなければ閉じる
const chats = new Map(Object.entries(CHATS));
const drafts = new Map(); // id → 送る前の文
const answers = new Map(); // id → 回答欄の値
let sideWidth = store.get("flow.side", null); // 右の欄の幅（px）。変えていなければ style.css の幅
let shown = null; // 図で、見える所まで寄せた選択
const SIDE_TABS = { info: "概要", links: "つながり", chat: "会話" };
let sideTab = "info";
let tab = "flow"; // flow（全体の流れ）・list（あなたの番）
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
const isParent = (x) => M.kids.get(x.id).length > 0;
const OF_PARENT = { you: "あなたの番あり", ai: "AI作業中", wait: "待ち", later: "これから", done: "済" };
const stateLabel = (x) => {
  const s = M.screen(x);
  if (isParent(x)) return OF_PARENT[s];
  if (s === "done") return "済";
  if (x.kind === "ai") return s === "ai" ? "AI作業中" : "AI · これから";
  if (x.kind === "wait") return s === "wait" ? "待ち" : "待ち · これから";
  if (s === "ai") return "AI作業中"; // 問いの準備中・回答済み
  if (!x.kind) return "これから";
  return s === "you" ? `あなた · ${YOU[x.kind]}` : `${YOU[x.kind]} · これから`;
};
const who = (x) => {
  if (!x.who) return "";
  if (x.kind === "wait") return `<span class="fl-ext">${esc(x.who)}</span>`;
  return `${avatar(x.who === "秘書" ? SECRETARY : x.who, x.who, "xs")}<span>${esc(x.who)}</span>`;
};
const node = (el) => el?.outerHTML ?? "";

// 箱の 1 行の説明
function line2(x) {
  const s = M.screen(x);
  if (s === "done") return esc(x.doneNote ?? "すべて済んだ");
  if (s === "later") {
    const rest = M.directBefore(x).filter((i) => !M.isDone(i)).map((i) => M.byId.get(i).title);
    return rest.length ? `「${esc(rest[0])}」${rest.length > 1 ? ` ほか ${rest.length - 1} 件` : ""}のあと` : "前の仕事を待っている";
  }
  if (isParent(x)) {
    const leaves = M.leavesOf(x);
    return `今：${esc((leaves.find((l) => M.screen(l) === "you") ?? leaves.find((l) => ["ai", "wait"].includes(M.screen(l)))).title)}`;
  }
  if (s === "wait") return x.since ? `${md(x.since)} から ${-days(x.since)} 日待ち。${esc(x.note ?? "")}` : esc(x.note ?? "返事を待っている");
  return esc(x.note ?? "");
}

function meter(n) {
  return `<div class="fl-meter">${["done", "ai", "you", "wait", "later"].map((k) => (n[k] ? `<i class="m-${k}" style="flex:${n[k]}"></i>` : "")).join("")}</div>`;
}
const counts = (n) =>
  [n.you ? `<b class="c-you">あなた ${n.you}</b>` : "", n.ai ? `<b class="c-ai">AI ${n.ai}</b>` : "", n.wait ? `<b class="c-wait">待ち ${n.wait}</b>` : ""].join("");

// どのノードの箱も同じ並び：番と期限 → 名前 → 説明 → 進み具合 → 下の行
function boxHtml(x, isOpen) {
  const s = M.screen(x);
  const parent = isParent(x);
  const n = M.sum(x);
  const due = s === "done" ? "" : dueEl(x.due ?? (parent ? n.due : null));
  const toggle = parent ? `<button type="button" class="fl-toggle" data-toggle="${x.id}" aria-expanded="${isOpen}" title="${isOpen ? "閉じる" : "開く"}">${isOpen ? "−" : "+"}</button>` : "";
  const title = `<div class="fl-head">${toggle}<div class="fl-title">${esc(x.title)}</div></div>`;
  if (isOpen) return `<div class="fl-top">${title}<span class="fl-counts">${counts(n)}<span class="fl-prog">済 ${n.done}/${n.total}</span></span>${meter(n)}</div>`;
  const bar = parent ? meter(n) : x.prog && s === "ai" ? `<div class="fl-bar"><i style="width:${(x.prog[0] / x.prog[1]) * 100}%"></i></div><span class="fl-frac">${x.prog[0]}/${x.prog[1]}</span>` : "";
  return (
    `<div class="fl-r1"><span class="fl-kind">${stateLabel(x)}</span>${due}</div>` +
    title +
    `<div class="fl-note">${line2(x)}</div>` +
    bar +
    `<div class="fl-r4">` +
    (parent ? `<span class="fl-counts">${counts(n)}</span><span class="fl-prog">済 ${n.done}/${n.total}</span>` : `<span class="fl-who">${x.kind === "wait" ? who(x) : ""}</span>`) +
    (s !== "done" && x.mins ? `<span class="fl-mins">約 ${x.mins} 分</span>` : "") +
    (s !== "done" ? node(weightTag(x)) + node(priorityTag(x)) : "") +
    `</div>`
  );
}

// ---------------- 配置 ----------------

const toElk = (x) =>
  isParent(x) && open.has(x.id)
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

// 選んでいるものの中と前後にある葉。何も選んでいなければ null
function related() {
  if (!selected) return null;
  return new Set([...M.leavesOf(M.byId.get(selected)).map((l) => l.id), ...M.before(selected), ...M.after(selected)]);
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
  canvas.style.transform = `scale(${zoom})`;
  sizer.style.width = `${(l.width + 20) * zoom}px`;
  sizer.style.height = `${l.height * zoom}px`;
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

const inView = (x) => !hidden.has(M.rootOf(x).id);
const KINDS = {
  you: ["あなたの番", (x) => M.screen(x) === "you"],
  ai: ["AI作業中", (x) => M.screen(x) === "ai"],
  wait: ["待ち", (x) => M.screen(x) === "wait"],
  soon: ["期限が 3 日以内", (x) => x.due && !M.isDone(x.id) && days(x.due) <= 3],
};
// 番は葉で数える（親は中の葉の番を映すだけ）。期限はどのノードでも自分のものを見る
const matches = () => (jumpKind === "soon" ? ITEMS : M.leaves).filter((x) => inView(x) && KINDS[jumpKind][1](x));
const queue = () => M.leaves.filter((x) => inView(x) && M.screen(x) === "you").sort((a, b) => (a.due ?? "9").localeCompare(b.due ?? "9") || (b.priority ?? 0) - (a.priority ?? 0));

function renderTools() {
  const btn = (act, label, extra = "") => `<button type="button" class="btn sm" data-act="${act}"${extra}>${label}</button>`;
  const tabBtn = (k, label) => `<button type="button" role="tab" class="fl-tab${tab === k ? " on" : ""}" aria-selected="${tab === k}" data-tab="${k}">${label}</button>`;
  const hit = matches();
  const at = hit.findIndex((x) => x.id === selected);
  dom.tools.innerHTML =
    `<div class="fl-tabs" role="tablist">${tabBtn("flow", "全体の流れ")}${tabBtn("list", `あなたの番 <b>${queue().length}</b>`)}</div>` +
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
const sec = (title, body) => (body ? `<h3>${title}</h3>${body}` : "");
const list = (items) => (items ? `<ul>${items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : "");
const row = (i) => {
  const x = M.byId.get(i);
  return `<button type="button" class="fl-row s-${M.screen(x)}" data-go="${i}"><span class="fl-dot"></span><span class="fl-row-t">${esc(x.title)}<small>${line2(x)}</small></span><span class="fl-row-k">${stateLabel(x)}</span></button>`;
};
const rows = (title, ids) => `<h3>${title}</h3>${ids.map(row).join("") || `<p class="fl-q-sub">ありません。</p>`}`;

function renderList() {
  const q = queue();
  dom.list.innerHTML =
    `<p class="fl-sum">期限の近い順。合わせて約 ${q.reduce((n, x) => n + (x.mins ?? 0), 0)} 分。</p>` +
    q
      .map(
        (x) =>
          `<div class="fl-q${(selected ?? q[0].id) === x.id ? " on" : ""}" data-sel="${x.id}" role="button" tabindex="0"><span class="fl-q-top"><span class="fl-kind">${YOU[x.kind]}</span>${dueEl(x.due)}<span class="fl-mins">約 ${x.mins ?? "?"} 分</span></span><b>${esc(x.title)}</b>` +
          (x.note ? `<span class="fl-note">${esc(x.note)}</span>` : "") +
          `<span class="fl-q-foot"><span class="fl-q-sub">${path(x).map(esc).join(" › ")}</span><button type="button" class="btn sm" data-go="${x.id}">流れで見る</button></span></div>`,
      )
      .join("");
}

// ---------------- 右の欄（どのノードも同じ 3 つのタブ） ----------------

// 概要：問いとおすすめ → 判断材料 → （自分の番なら）回答欄。欄が広いと、材料と回答欄が左右に並ぶ
function infoHtml(x) {
  const c = x.card ?? {};
  const n = M.sum(x);
  const material =
    (isParent(x) ? `<div class="fl-counts">${counts(n)}<span class="fl-prog">済 ${n.done}/${n.total}</span></div>${meter(n)}` : "") +
    `<p class="fl-ask">${esc(c.ask ?? x.note ?? "") || line2(x) || "説明はまだありません。"}</p>` +
    (c.rec ? `<div class="fl-rec"><span>秘書のおすすめ</span><b>${esc(c.rec)}</b>${c.why ? list(c.why) : ""}</div>` : sec("理由", list(c.why))) +
    (c.unknown ? `<div class="fl-unknown"><span>分かっていないこと</span>${list(c.unknown)}</div>` : "") +
    materialsHtml(c) +
    sec("資料", c.refs?.map((r) => `<button type="button" class="btn sm" data-act="demo" title="別のタブで開く">${esc(r)}${icon("ext")}</button>`).join(" "));
  if (isParent(x) || M.screen(x) !== "you") return `<div class="fl-scrolls">${material}</div>`;
  return (
    `<div class="fl-decide"><div class="fl-scrolls">${material}</div>` +
    `<form class="fl-form"><div class="fl-scrolls">${formHtml(formOf(x))}</div>` +
    `<div class="fl-foot"><span class="fl-rest"></span><button type="button" class="btn primary" data-act="answer">この内容で進める</button></div></form></div>`
  );
}
// つながり：前は「そこから何が出てきたか」、後は「これを待って何が始まるか」
const linksHtml = (x) => `<div class="fl-scrolls">` + rows("前（ここから受け取る）", M.directBefore(x)) + (isParent(x) ? rows("中のノード", M.kids.get(x.id).map((k) => k.id)) : "") + rows("後（これを待っている）", M.directAfter(x)) + `</div>`;
function chatHtml(x) {
  const msgs = (chats.get(x.id) ?? []).map(([by, text]) => `<div class="fl-msg by-${by}"><span>${by === "user" ? "あなた" : "秘書"}</span>${esc(text)}</div>`).join("");
  return (
    `<div class="fl-scrolls">` +
    (msgs || `<p class="fl-q-sub">まだ会話はありません。</p>`) +
    `<div class="fl-ask-box"><textarea rows="3" placeholder="「${esc(x.title)}」について聞く・指示する">${esc(drafts.get(x.id) ?? "")}</textarea><div><button type="button" class="btn primary sm" data-act="send">送る</button></div></div></div>`
  );
}

function detailHtml(x) {
  const s = M.screen(x);
  const count = chats.get(x.id)?.length;
  const body = { info: infoHtml, links: linksHtml, chat: chatHtml }[sideTab](x);
  return (
    `<div class="fl-side-h"><button type="button" class="icon-btn fl-x" data-act="close" title="閉じる" aria-label="閉じる">×</button><div class="fl-crumb">${M.ancestors(x.id).reverse().map((a) => esc(M.byId.get(a).title)).join(" › ")}</div><h2>${esc(x.title)}</h2>` +
    `<div class="fl-meta s-${s}"><span class="fl-kind">${stateLabel(x)}</span>${s === "done" ? "" : dueEl(x.due)}${node(weightTag(x))}${node(priorityTag(x))}` +
    (x.who ? `<span class="fl-owner">${x.kind === "wait" ? "相手" : "担当"} ${who(x)}</span>` : "") +
    `</div><div class="fl-stabs" role="tablist">${Object.entries(SIDE_TABS).map(([k, label]) => `<button type="button" role="tab" class="fl-stab${sideTab === k ? " on" : ""}" aria-selected="${sideTab === k}" data-side="${k}">${label}${k === "chat" && count ? ` ${count}` : ""}</button>`).join("")}</div></div>` +
    `<div class="fl-side-b">${body}</div>`
  );
}

function renderSide() {
  // 一覧では、何も選んでいなければ先頭を出す。図では、選んだときだけ欄を出す
  const id = selected ?? (tab === "list" ? queue()[0]?.id : null);
  dom.side.hidden = dom.grip.hidden = !id;
  if (!id) return void (dom.side._html = dom.side._key = null);
  const x = M.byId.get(id);
  const html = detailHtml(x);
  if (dom.side._html === html) return;
  const key = `${id}/${sideTab}`;
  const scrolled = dom.side._key === key ? [...dom.side.querySelectorAll(".fl-scrolls, .fl-decide")].map((el) => el.scrollTop) : [];
  dom.side.innerHTML = dom.side._html = html;
  dom.side.querySelectorAll(".fl-scrolls, .fl-decide").forEach((el, i) => (el.scrollTop = scrolled[i] ?? 0));
  dom.side._key = key;
  dom.side._id = id;
  const form = dom.side.querySelector(".fl-form");
  if (!form) return;
  writeValues(form, formOf(x), answers.get(id) ?? {});
  sync(dom.side, formOf(x), answers.get(id) ?? {});
}

function onAnswer() {
  const x = M.byId.get(dom.side._id);
  const values = readValues(dom.side.querySelector(".fl-form"), formOf(x));
  answers.set(x.id, values);
  sync(dom.side, formOf(x), values);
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
  const id = dom.side._id;
  drafts.delete(id);
  chats.set(id, [...(chats.get(id) ?? []), ["user", text]]);
  draw();
  toast("見本の画面です。秘書には届きません");
}

function click(e) {
  if (filterOpen && !e.target.closest(".fl-filter")) {
    filterOpen = false;
    dom.tools.querySelector(".fl-filter").open = false;
  }
  const t = e.target.closest("[data-toggle],[data-zoom],[data-tab],[data-side],[data-act],[data-go],[data-sel],.fl-box");
  if (!t) {
    if (e.target.closest(".fl-scroll") && selected) ((selected = null), draw());
    return;
  }
  const d = t.dataset;
  if (d.toggle) return toggle(d.toggle);
  if (d.zoom) return zoomImage(d.zoom, t.querySelector("img").alt);
  if (d.tab) {
    if (d.tab === "flow" && selected) return reveal(selected);
    return ((tab = d.tab), draw());
  }
  if (d.side) return ((sideTab = d.side), renderSide());
  if (d.go) return reveal(d.go);
  if (d.sel) return ((selected = d.sel), draw());
  if (d.act === "close") {
    selected = null;
    if (tab === "list") return void (dom.side.hidden = dom.grip.hidden = true);
    return draw();
  }
  if (d.act === "demo") return toast("見本の画面です。まだ何も保存しません");
  if (d.act === "send") return send();
  if (d.act === "answer") return toast(`見本の画面なので保存はしません。送る内容：${summary(formOf(M.byId.get(dom.side._id)), answers.get(dom.side._id) ?? {})}`);
  if (d.act === "prev") return jump(-1);
  if (d.act === "next") return jump(1);
  if (d.act === "openAll") return (ITEMS.filter(isParent).forEach((x) => open.add(x.id)), saveOpen(), redrawFromStart());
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
  if (e.target.closest(".fl-form")) return onAnswer();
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
  const grip = gripEl();
  const main = h("div", { class: "fl-main" }, queueEl, scroller, grip, side);
  const root = h("div", { class: "fl" }, tools, main);
  if (sideWidth) side.style.width = `${sideWidth}px`;
  root.addEventListener("click", click);
  root.addEventListener("change", change);
  root.addEventListener("submit", (e) => e.preventDefault()); // 1 行の欄で Enter を押しても、画面を読み直さない
  root.addEventListener("input", (e) => (e.target.closest(".fl-form") ? onAnswer() : e.target.matches(".fl-ask-box textarea") && drafts.set(dom.side._id, e.target.value)));
  root.addEventListener("toggle", (e) => e.target.matches(".fl-filter") && (filterOpen = e.target.open), true);
  root.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && selected && !e.target.matches("textarea, input, select")) ((selected = null), draw());
    if (e.key === "Enter" && e.target.matches(".fl-box,.fl-q")) e.target.click();
  });
  boxes.clear();
  pos = new Map();
  dom = { tools, canvas, svg, sizer, scroller, side, grip, main, list: queueEl };
  shown = null;
  ui.view.replaceChildren(root);
  draw();
}
export function refresh() {}
export function leave() {
  dom = null;
}
