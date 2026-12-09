// engine/public/js/util.js
function h(tag, attrs = {}, ...children) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v === undefined || v === null || v === false)
      continue;
    if (k === "class")
      e.className = v;
    else if (k === "text")
      e.textContent = v;
    else if (k === "html")
      e.innerHTML = v;
    else if (k === "data")
      Object.assign(e.dataset, v);
    else if (k.startsWith("on"))
      e.addEventListener(k.slice(2), v);
    else
      e.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat())
    if (c !== null && c !== undefined && c !== false)
      e.append(c);
  return e;
}
var ICONS = {
  todo: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1.5 1.5L7.5 5M3.5 12l1.5 1.5L7.5 11M3.5 18l1.5 1.5L7.5 17"/>',
  changes: '<path d="M4 12a8 8 0 1 0 2.3-5.7"/><path d="M4 4v4h4"/><path d="M12 8v4l3 2"/>',
  agents: '<circle cx="9" cy="9" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="10" r="2.4"/><path d="M15.5 14.6A4.5 4.5 0 0 1 21 19"/>',
  settings: '<path d="M4 6H12.8M17.2 6H20"/><circle cx="15" cy="6" r="2.2"/><path d="M4 12H6.3M10.7 12H20"/><circle cx="8.5" cy="12" r="2.2"/><path d="M4 18H11.3M15.7 18H20"/><circle cx="13.5" cy="18" r="2.2"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  "bell-off": '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/><path d="M4 4l16 16"/>',
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M20.5 16l-5-5-8 8.5"/>',
  copy: '<rect x="9" y="9" width="11.5" height="11.5" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
  dots: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  send: '<path d="M4 12 20 4l-6 16-3-7-7-1Z"/>',
  down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  back: '<path d="M15 6l-6 6 6 6"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.6" cy="6" r=".6"/><circle cx="4.6" cy="12" r=".6"/><circle cx="4.6" cy="18" r=".6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  ext: '<path d="M14 4h6v6M20 4 11 13M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
  chat: '<path d="M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H10l-4 3.5V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  bot: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01"/>',
  wrench: '<path d="M14.5 6.5a4 4 0 0 0-5.3 5L4 16.7 7.3 20l5.2-5.2a4 4 0 0 0 5-5.3l-2.6 2.6-2.4-.6-.6-2.4 2.6-2.6Z"/>',
  stop: '<rect x="7" y="7" width="10" height="10" rx="1.5"/>',
  "n-info": '<circle cx="12" cy="12" r="3.2"/>',
  "n-ok": '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  "n-warn": '<rect x="7" y="7" width="10" height="10" rx="1.5"/>',
  "n-err": '<path d="M7 7l10 10M17 7 7 17"/>'
};
var icon = (name, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] ?? ""}</svg>`;
var pad = (n) => String(n).padStart(2, "0");
var dayKey = (ts) => {
  const d = new Date(ts);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
var badDue = new Set;

// engine/public/js/views/turns.js
var TURN_LABELS = { you: "あなたの番", waiting: "人待ち", working: "秘書が対応中" };

// engine/public/js/views/todo-tags.js
var turnOf = (t) => TURN_LABELS[t.turn] ? t.turn : "odd";
var hrefOf = (t) => `#/todo/${encodeURIComponent(t.id)}`;
var label = (t) => TURN_LABELS[t.turn] ?? (t.turn ? `区分がおかしい（${t.turn}）` : "");
function tag(t) {
  const known = !!t.title;
  const cls = `tag-todo t-${turnOf(t)}${t.doneAt ? " done" : ""}${known ? "" : " gone"}`;
  return h("a", { class: cls, href: hrefOf(t), title: known ? `${t.title}（押すと TODO を開く）` : "TODO を開く" }, known ? h("span", { class: "tag-title", text: t.title }) : null, h("span", { class: "tag-id", text: t.id }), known && label(t) ? h("span", { class: "tag-turn", text: t.doneAt ? "済み" : label(t) }) : null);
}
var FROM_ICON = '<svg class="ft-ic" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/></svg>';
function fromBox(t) {
  const known = !!t.title;
  return h("a", { class: `from-todo${known ? ` t-${turnOf(t)}` : ""}${t.doneAt ? " done" : ""}${known ? "" : " gone"}`, href: hrefOf(t), title: known ? `${t.title}（押すと開く）` : "開く" }, h("span", { html: FROM_ICON }), known ? h("span", { class: "ft-title", text: t.title }) : null, h("span", { class: "tag-id", text: t.id }));
}
var TAG_COLORS = 12;
var TAG_ORDER = [0, 5, 10, 3, 8, 1, 6, 11, 4, 9, 2, 7];
var colorOf = (id, done = false) => done ? "var(--tag-done)" : `var(--tag-${TAG_ORDER[Number(String(id).replace(/\D/g, "")) % TAG_COLORS]})`;
function bandLayout(items, day = dayKey) {
  const cols = [];
  items.forEach((m, i) => {
    const ids = m.todos ?? [];
    const before = i > 0 && day(items[i - 1].ts) === day(m.ts) ? cols[i - 1] : new Map;
    const at = new Map;
    for (const id of ids)
      if (before.has(id))
        at.set(id, before.get(id));
    for (const id of ids) {
      if (at.has(id))
        continue;
      let c = 0;
      while ([...at.values()].includes(c))
        c++;
      at.set(id, c);
    }
    cols.push(at);
  });
  return { cols };
}
function bandRuns(items, cols, day = dayKey, folded = () => false) {
  const runs = [];
  const open = new Map;
  let today = null;
  items.forEach((m, i) => {
    const ids = m.todos ?? [];
    const d = day(m.ts);
    if (d !== today)
      open.clear();
    today = d;
    for (const id of [...open.keys()])
      if (!ids.includes(id))
        open.delete(id);
    for (const id of ids) {
      if (open.has(id))
        open.get(id).e = i;
      else {
        const r = { id, s: i, e: i, col: cols[i]?.get(id) ?? 0, rank: 0, endRank: 0, folded: !!folded(id) };
        open.set(id, r);
        runs.push(r);
      }
    }
  });
  const lead = items.map(() => 0);
  const ends = items.map(() => 0);
  for (const key of ["s", "e"]) {
    const group = new Map;
    for (const r of runs) {
      if (r.folded)
        continue;
      if (!group.has(r[key]))
        group.set(r[key], []);
      group.get(r[key]).push(r);
    }
    for (const [i, rs] of group) {
      rs.sort((a, b) => a.col - b.col);
      rs.forEach((r, k) => r[key === "s" ? "rank" : "endRank"] = k);
      (key === "s" ? lead : ends)[i] = rs.length;
    }
  }
  return { runs, lead, ends };
}
function railBox(run, boxes, row, { lead, ends }) {
  const top = boxes[run.s].top + (run.folded ? 0 : run.rank * row);
  const bottom = boxes[run.e].bottom - (run.folded ? 0 : (ends[run.e] - 1 - run.endRank) * row);
  return { top, height: bottom - top };
}
var startsBand = (plan, at, id) => !!id && plan.runs.some((r) => r.id === id && r.s === at && !r.folded);
var fromBoxOf = (plan, at, src, t) => !src || startsBand(plan, at, src) ? null : fromBox(t);
function bandOf(msg, { todos, cols, lead = 0, ends = 0 }) {
  if (!todos.length)
    return { cls: "", style: "" };
  const W = 4, G = 3;
  const n = Math.max(todos.length, ...todos.map((t) => (cols?.get(t.id) ?? 0) + 1));
  return { cls: `band${ends ? " end" : ""}`, style: `--band-w:${n * W + (n - 1) * G}px;--lead:${lead};--ends:${ends}` };
}
var FOLD_ICON = icon("chevron");
function railEl(run, t, { onToggle = () => {} } = {}) {
  const known = !!t.title;
  const style = `--c:${colorOf(t.id, !!t.doneAt)};--col:${run.col}`;
  if (run.folded) {
    const open = h("button", { type: "button", class: "flag mini", title: `${t.id} の帯を開く`, "aria-label": `${t.id} の帯を開く`, "aria-expanded": "false", onclick: () => onToggle(run.id, false) }, h("span", { class: "f-id", text: t.id }));
    return h("div", { class: "rail folded", style }, open);
  }
  const flag = h("div", { class: `flag${t.doneAt ? " done" : ""}${known ? "" : " gone"}` }, h("a", { class: "f-open", href: hrefOf(t), title: known ? `${t.title}（押すと TODO を開く）` : "TODO を開く" }, known ? h("span", { class: "f-title", text: t.title }) : null, h("span", { class: "f-id", text: t.id }), known && label(t) ? h("span", { class: "f-turn", text: t.doneAt ? "済み" : label(t) }) : null), h("button", { type: "button", class: "f-fold", title: "この帯を畳む", "aria-label": "この帯を畳む", "aria-expanded": "true", html: FOLD_ICON, onclick: () => onToggle(run.id, true) }));
  return h("div", { class: "rail", style }, flag);
}
var bandFoldKey = (id) => `band:${id}`;
var DEFAULT_BAND_KEY = { code: "KeyB", alt: true, ctrl: false, meta: false, shift: false };
function bandKey(spec) {
  const s = spec && typeof spec === "object" ? spec : null;
  if (!s || typeof s.code !== "string" || !s.code)
    return { ...DEFAULT_BAND_KEY };
  return { code: s.code, alt: !!s.alt, ctrl: !!s.ctrl, meta: !!s.meta, shift: !!s.shift };
}
function bandKeyMatches(spec, e) {
  const k = bandKey(spec);
  return e?.code === k.code && !!e.altKey === k.alt && !!e.ctrlKey === k.ctrl && !!e.metaKey === k.meta && !!e.shiftKey === k.shift;
}
var bandsAt = (plan, at) => plan.runs.filter((r) => r.s <= at && at <= r.e).map((r) => r.id);
var anyOpen = (plan) => plan.runs.some((r) => !r.folded);
export {
  DEFAULT_BAND_KEY,
  TAG_COLORS,
  TAG_ORDER,
  anyOpen,
  bandFoldKey,
  bandKey,
  bandKeyMatches,
  bandLayout,
  bandOf,
  bandRuns,
  bandsAt,
  colorOf,
  fromBox,
  fromBoxOf,
  railBox,
  railEl,
  startsBand,
  tag
};
