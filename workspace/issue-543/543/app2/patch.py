def sub(f,a,b):
    s=open(f).read(); assert a in s,(f,a); open(f,'w').write(s.replace(a,b,1))
def rep(s,a,b):
    assert a in s,a; return s.replace(a,b)

f='js/flow-demo.js'
s=open(f).read()
a=s.index('export const PROJECTS'); b=s.index('export const ITEMS')
s=s[:a]+'''const L = (id, parent, type, title, o = {}) => ({ id, parent, type, title, after: [], ...o });
const G = (id, parent, title, o = {}) => ({ id, parent, title, group: true, ...o });

'''+s[b:]
s=rep(s,'export const ITEMS = [\n','''export const ITEMS = [
  G("pa", null, "A社改修", { note: "注文画面と帳票の刷新。1/29 納品" }),
  G("pb", null, "B社保守", { note: "月次の保守と障害対応" }),
  G("pc", null, "採用", { note: "エンジニア 1 名" }),
''')
for gid,pj,p in [("req","A社改修","pa"),("adj","A社改修","pa"),("ord","A社改修","pa"),("rep","A社改修","pa"),("rel","A社改修","pa"),("inc","B社保守","pb"),("mon","B社保守","pb"),("hire","採用","pc")]:
    s=rep(s,f'G("{gid}", "{pj}", ',f'G("{gid}", "{p}", ')
s=rep(s,'G("imp", "A社改修", "実装", "ord")','G("imp", "ord", "実装")')
s+='''
// ノードごとの会話の見本（[誰が, 文]）
export const CHATS = {
  a2: [["user", "B にした場合、立ち会いは何日必要？"], ["secretary", "2 回で合わせて 1 日半です。1/14 の午後と 1/28 の終日を候補にしています。"]],
  adj: [["secretary", "返信の期限は明日です。決まれば、下書きはこちらで作ります。"]],
  i2: [["user", "絞り込みに担当者も足して"], ["secretary", "実装担当に伝えました。今の作業に含めます。"]],
};
'''
open(f,'w').write(s)

f='js/flow-logic.js'
sub(f,'const edges = (pj, open) =>','const edges = (top, open) =>')
sub(f,'if (rootOf(x).pj !== pj) continue;','if (rootOf(x).id !== top) continue;')

f='js/views/flow.js'
s=open(f).read()
s=rep(s,'// 仕事のフロー（#/flow）：PJ ごとに、左から右へ流れる図。親の箱はその場で開け閉めし、選ぶと右に判断カードが出る。',
 '// 仕事（#/flow）：「あなたの番」の一覧と、左から右へ流れる図の 2 つのタブ。いちばん上のノードが PJ に当たる。\n// 図の親の箱はその場で開け閉めし、どのノードも選ぶと右に詳細と会話が出る。')
s=rep(s,'import { PROJECTS, ITEMS, TODAY } from "../flow-demo.js";','import { ITEMS, TODAY, CHATS } from "../flow-demo.js";')
s=rep(s,'import { pjTag, priorityTag','import { priorityTag')
s=rep(s,'W = 248, H = 120, HEAD = 62, BAND = 40;','W = 248, H = 120, HEAD = 62;')
a=s.index('let selected = null;'); b=s.index('let zoom = store.get')
s=s[:a]+'''const TOPS = ITEMS.filter((x) => !x.parent);
const hidden = new Set(); // 絞り込みで外した、いちばん上のノード
const autoOpened = new Set(); // ジャンプで開いた親。次に飛ぶとき、要らなければ閉じる
const chats = new Map(Object.entries(CHATS));
let tab = "list"; // list（あなたの番）・flow（全体の流れ）
let selected = null;
let jumpKind = "you";
let filterOpen = false;
'''+s[b:]
s=rep(s,'const DEFAULT_OPEN = ["adj", "ord", "inc"];','const DEFAULT_OPEN = ["pa", "adj", "pb", "inc"];')
s=rep(s,'"flow.open"','"flow.open2"')

# 箱には担当エージェントの札を出さない（詳細に出す）
s=rep(s,'  if (x.type in YOU) return `<span class="fl-me">あなた</span>`;\n','')
s=rep(s,'`<div class="fl-r4"><span class="fl-who">${who(x)}</span>` +','`<div class="fl-r4"><span class="fl-who">${x.type === "ext" ? who(x) : ""}</span>` +')
s=rep(s,'  const agents = [...new Set(M.leavesOf(x).filter((l) => M.state(l) === "ai").map((l) => l.who))];\n','')
s=rep(s,'<span class="fl-who">${agents.map((a) => avatar(a, a, "xs")).join("")}</span>','')

a=s.index('function graph(pj)'); b=s.index('// 角を丸めた折れ線')
opts=s[s.index('      "elk.algorithm": "layered",'):s.index('    children: ITEMS.filter((x) => !x.parent && x.pj === pj)')]
s=s[:a]+'''const toElk = (x) =>
  x.group && open.has(x.id)
    ? { id: x.id, layoutOptions: { "elk.padding": `[top=${HEAD + 12},left=18,bottom=18,right=18]`, "elk.nodeSize.constraints": "MINIMUM_SIZE", "elk.nodeSize.minimum": `(${W + 60},${HEAD})` }, children: M.kids.get(x.id).map(toElk) }
    : { id: x.id, width: W, height: H };
function graph(top) {
  return {
    id: `top:${top.id}`,
    layoutOptions: {
'''+opts+'''    children: [toElk(top)],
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

'''+s[b:]

s=rep(s,'  const me = ++seq;\n  const old = pos;','''  const me = ++seq;
  renderTools();
  dom.list.hidden = tab !== "list";
  dom.scroller.hidden = tab !== "flow";
  if (tab === "list") return (renderList(), renderSide());
  renderSide(); // 右の欄の幅を先に決めてから、図を置く
  const old = pos;''')
s=rep(s,'  const match = (x) => only === "all" || M.leavesOf(x).some((c) => M.state(c) === only);\n','')
s=rep(s,' || !match(x);',';')
s=rep(s,'const s = x.group ? (M.sum(x).you ? "you" : M.sum(x).ai ? "ai" : M.sum(x).wait ? "wait" : M.sum(x).done === M.sum(x).total ? "done" : "later") : M.state(x);','const s = stateOf(x);')
a=s.index('  canvas.querySelectorAll(".fl-band")'); b=s.index('  const lit = (e) =>')
s=s[:a]+s[b:]
s=rep(s,'rel || only !== "all" ? "dim"','rel ? "dim"')
s=rep(s,'  renderTools();\n  renderSide();\n}\n\n// ---------------- 上の帯','}\n\n// ---------------- 上の帯')

a=s.index('function renderTools() {')
s=s[:a]+'''const inView = (x) => !hidden.has(M.rootOf(x).id);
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
    (x.who && x.type === "ai" ? `<div class="fl-owner">担当 ${who(x)}</div>` : "") +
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
'''
open(f,'w').write(s)

f='js/app.js'
sub(f,'  ["todo", "TODO", "todo", "#/todo"],\n','  ["flow", "仕事", "flow", "#/flow"],\n')
sub(f,'  ["flow", "フロー", "flow", "#/flow"],\n','')

f='style.css'
s=open(f).read()
s=rep(s,'仕事のフロー（#/flow）','仕事（#/flow）')
a=s.index('.fl-chips {'); b=s.index('.fl-gap {')
s=s[:a]+'''.fl-tabs { display: flex; gap: 2px; padding: 2px; border-radius: 999px; background: var(--side); }
.fl-tab { border: 0; background: none; color: var(--text-2); border-radius: 999px; padding: 3px 14px; font: inherit; font-size: 13px; cursor: pointer; }
.fl-tab.on { background: var(--surface); color: var(--accent); font-weight: 650; box-shadow: 0 1px 3px rgba(0,0,0,.12); }
.fl-filter { position: relative; }
.fl-filter summary { list-style: none; }
.fl-filter summary::after { content: " ▾"; }
.fl-filter > div { position: absolute; z-index: 5; top: calc(100% + 4px); left: 0; display: flex; flex-direction: column; gap: 6px; padding: 10px 14px; white-space: nowrap; font-size: 13px; background: var(--surface); border: 1px solid var(--line); border-radius: 10px; box-shadow: 0 6px 20px rgba(0,0,0,.12); }
.fl-filter label { display: flex; align-items: center; gap: 8px; }
.fl-jump { display: inline-flex; align-items: center; gap: 6px; margin-right: 8px; font-size: 12.5px; color: var(--muted); }
.fl-kind-sel { font: inherit; font-size: 13px; border: 1px solid var(--line); border-radius: 8px; padding: 3px 6px; background: var(--surface); color: var(--text); }
.fl-pos { min-width: 3.2em; text-align: center; color: var(--text); font-variant-numeric: tabular-nums; }
.fl-list { flex: 1; min-width: 0; overflow-y: auto; padding: 12px 20px 32px; }
.fl-list > * { max-width: 760px; }
.fl-sum { margin: 0 0 8px; font-size: 12.5px; color: var(--muted); }
.fl-list[hidden], .fl-scroll[hidden], .fl-side[hidden] { display: none; }
'''+s[b:]
a=s.index('.fl-band {'); b=s.index('.fl-box { position: absolute')
s=s[:a]+s[b:]
s=rep(s,'.fl-side.detail-on h2, .fl-side.detail-on .fl-crumb { padding-right: 34px; }','.fl-side h2, .fl-side .fl-crumb { padding-right: 34px; }')
s=rep(s,'.fl-ask-box { margin-top: 16px; }','''.fl-q.on { border-color: var(--accent); background: var(--accent-soft); }
.fl-q .fl-note { white-space: normal; }
.fl-q-foot { display: flex; align-items: center; gap: 10px; }
.fl-q-foot .btn { margin-left: auto; flex: none; }
.fl-owner { display: flex; align-items: center; gap: 6px; font-size: 12.5px; color: var(--text-2); }
.fl-msg { display: flex; flex-direction: column; margin-bottom: 8px; padding: 6px 10px; border-radius: 10px; background: var(--side); font-size: 13px; }
.fl-msg.by-user { margin-left: 28px; background: var(--accent-soft); }
.fl-msg span { font-size: 11px; font-weight: 700; color: var(--muted); }
.fl-ask-box { position: sticky; bottom: -24px; margin: 12px -16px -24px; padding: 8px 16px 12px; background: var(--surface); border-top: 1px solid var(--line); }''')
open(f,'w').write(s)
