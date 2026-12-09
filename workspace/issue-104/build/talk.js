// engine/public/js/util.js
var $ = (id) => document.getElementById(id);
var SECRETARY = "secretary";
var esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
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
var div = (cls, text) => h("div", { class: cls, text });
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
var iconBtn = (name, tip, onclick, cls = "") => h("button", { type: "button", class: `icon-btn ${cls}`, title: tip, "aria-label": tip, html: icon(name), onclick });
var btn = (label, onclick, cls = "", ic = "") => h("button", { type: "button", class: `btn ${cls}`, html: `${ic ? icon(ic) : ""}<span>${esc(label)}</span>`, onclick });
var store = {
  get(k, d) {
    try {
      const v = localStorage.getItem("ws." + k);
      return v === null ? d : JSON.parse(v);
    } catch {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem("ws." + k, JSON.stringify(v));
      return true;
    } catch {
      return false;
    }
  },
  del(k) {
    try {
      localStorage.removeItem("ws." + k);
    } catch {}
  }
};
var pad = (n) => String(n).padStart(2, "0");
var dayKey = (ts) => {
  const d = new Date(ts);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
var badDue = new Set;
var setBadDue = (list) => badDue = new Set(list ?? []);
var isDue = (s) => s != null && !badDue.has(String(s));
function dueText(due, now = new Date) {
  if (!isDue(due))
    return due == null ? due : String(due);
  const [y, m, d] = due.split("-").map(Number);
  return `${y === now.getFullYear() ? "" : y + "/"}${m}/${d}（${"日月火水木金土"[new Date(y, m - 1, d).getDay()]}）`;
}
var hhmm = (ts) => new Date(ts).toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" });
var when = (ts) => new Date(ts).toLocaleString("ja-JP", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
function hue(name) {
  let x = 7;
  for (const c of String(name))
    x = (x * 31 + c.codePointAt(0)) % 997;
  return x % 12;
}
function initials(name) {
  const s = String(name).replace(/（.*$/, "").replace(/\(.*$/, "");
  const parts = s.split(/[-_\s]+/).filter(Boolean);
  if (parts.length >= 2)
    return (parts[0][0] + parts[1][0]).toUpperCase();
  return s.slice(0, 2).toUpperCase();
}
function avatar(name, label, cls = "", dot = "") {
  const sec = name === SECRETARY;
  const inner = sec ? icon("spark") : esc(initials(label || name));
  return `<span class="avatar ${cls} ${sec ? "special" : `hue-${hue(label || name)}`}">${inner}${dot ? `<span class="st ${dot}"></span>` : ""}</span>`;
}
var toastTimer;
function toast(text) {
  const t = $("toast");
  t.textContent = text;
  const dlg = $("todoDlg");
  const shownBoxes = [...(dlg && !dlg.hidden ? dlg : document).querySelectorAll(".composer")].filter((c) => c.getClientRects().length && c.getBoundingClientRect().height > 0);
  const r = shownBoxes.length ? shownBoxes[shownBoxes.length - 1].getBoundingClientRect() : null;
  t.style.bottom = r ? `${Math.round(window.innerHeight - r.top + 10)}px` : "";
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.hidden = true, 3500);
}
async function copyText(text, done) {
  try {
    await navigator.clipboard.writeText(text);
    toast(done);
  } catch {
    prompt("コピーしてください", text);
  }
}

// engine/public/js/views/talk-logic.js
var numOf = (id) => {
  const m = /^[mts](\d+)$/.exec(String(id ?? ""));
  return m ? Number(m[1]) : 0;
};
function mergeItems(items, incoming) {
  const byId = new Map(items.map((m) => [m.id, m]));
  for (const m of incoming)
    if (m && numOf(m.id))
      byId.set(m.id, m);
  return [...byId.values()].sort((a, b) => numOf(a.id) - numOf(b.id));
}
function acceptItem(items, item) {
  const n = numOf(item?.id);
  if (!n)
    return { items, kept: false };
  if (items.length && n < numOf(items[0].id))
    return { items, kept: false };
  return { items: mergeItems(items, [item]), kept: true };
}
function dayGroups(items, day) {
  const out = [];
  items.forEach((m, i) => {
    const key = day(m.ts);
    if (out.length && out[out.length - 1].key === key)
      out[out.length - 1].to = i + 1;
    else
      out.push({ key, from: i, to: i + 1 });
  });
  return out;
}
function webStore(storage, prefix = "ws.") {
  return {
    get(k) {
      try {
        const v = storage.getItem(prefix + k);
        return v === null ? undefined : JSON.parse(v);
      } catch {
        return;
      }
    },
    set(k, v) {
      try {
        storage.setItem(prefix + k, JSON.stringify(v));
        return true;
      } catch {
        return false;
      }
    },
    del(k) {
      try {
        storage.removeItem(prefix + k);
      } catch {}
    },
    keys() {
      try {
        const out = [];
        for (let i = 0;i < storage.length; i++) {
          const k = storage.key(i);
          if (k?.startsWith(prefix))
            out.push(k.slice(prefix.length));
        }
        return out;
      } catch {
        return [];
      }
    }
  };
}
var KEY = "inflight.";
var draftKey = (agent) => `agent-draft.${agent}`;
var makeNonce = (now = Date.now(), rnd = Math.random) => `n${now.toString(36)}${Math.floor(rnd() * 36 ** 4).toString(36)}`;
var isNonce = (x) => typeof x === "string" && /^n[0-9a-z]{1,40}$/.test(x);
function inflightAdd(st, mem, nonce, { text, todo, replyTo, images, ts }) {
  const imgs = images ?? [];
  mem.set(nonce, imgs);
  const ok = st.set(KEY + nonce, { text, todo: todo ?? null, ...replyTo ? { replyTo } : {}, imageCount: imgs.length, ts }) !== false;
  if (!ok)
    mem.delete(nonce);
  return ok;
}
var inflightHas = (st, nonce) => isNonce(nonce) && st.get(KEY + nonce) !== undefined;
function inflightDrop(st, mem, nonce) {
  st.del(KEY + nonce);
  mem.delete(nonce);
}
function inflightAdopt(from, to) {
  let n = 0;
  for (const k of from.keys().filter((x) => x.startsWith(KEY))) {
    const v = from.get(k);
    from.del(k);
    const rest = k.slice(KEY.length);
    if (rest.startsWith("chat:") && v && typeof v === "object" && from.get(draftKey(rest.slice(5))) === undefined)
      from.set(draftKey(rest.slice(5)), v);
    if (isNonce(rest) && v && typeof v === "object" && to.get(k) === undefined && to.set(k, v) !== false)
      n++;
  }
  return n;
}
function inflightAck(st, mem, ack) {
  const f = st.get(KEY + ack.nonce);
  if (!f)
    return null;
  const images = mem.get(ack.nonce) ?? [];
  inflightDrop(st, mem, ack.nonce);
  return ack.error ? { text: f.text, todo: f.todo ?? null, ...f.replyTo ? { replyTo: f.replyTo } : {}, images, error: String(ack.error) } : null;
}
function inflightRetry(st, mem) {
  return st.keys().filter((k) => k.startsWith(KEY) && isNonce(k.slice(KEY.length))).map((k) => {
    const { imageCount, images: saved, ...f } = st.get(k) ?? {};
    const kept = Array.isArray(saved) ? saved : [];
    const images = mem.get(k.slice(KEY.length)) ?? kept;
    return { nonce: k.slice(KEY.length), ...f, images, lost: (imageCount ?? 0) > images.length };
  }).sort((a, b) => (a.ts ?? 0) - (b.ts ?? 0));
}
var inflightResend = (st, mem) => inflightRetry(st, mem).filter((f) => !f.lost);
function inflightSettle(st, mem, items) {
  const written = new Set(items.flatMap((m) => m?.nonce ? [m.nonce] : []));
  const back = [];
  for (const f of inflightRetry(st, mem)) {
    if (written.has(f.nonce))
      inflightDrop(st, mem, f.nonce);
    else if (f.lost)
      inflightDrop(st, mem, f.nonce), back.push({ text: f.text, todo: f.todo ?? null, ...f.replyTo ? { replyTo: f.replyTo } : {} });
  }
  return back;
}
function sendWithBackup(st, mem, nonce, f, doSend) {
  if (!inflightAdd(st, mem, nonce, f))
    return "backup";
  if (doSend())
    return "sent";
  inflightDrop(st, mem, nonce);
  return "offline";
}
var chatSendMsg = ({ nonce, text, images, todo, replyTo }) => ({ type: "chatSend", nonce, text, images, ...todo ? { todo } : {}, ...replyTo ? { replyTo } : {} });
function submitChat({ st, mem, readOnly, text, todo, replyTo, images, send, nonce = makeNonce(), now = Date.now() }) {
  if (readOnly)
    return { ok: false, why: "readonly", nonce };
  const r = sendWithBackup(st, mem, nonce, { text, todo, replyTo, images, ts: now }, () => send(chatSendMsg({ nonce, text, images, todo, replyTo })));
  return { ok: r === "sent", why: r === "sent" ? "" : r, nonce };
}
function answeredIds(items, pending = []) {
  const out = new Set;
  for (const x of items)
    if (x?.by === "user" && x.replyTo)
      out.add(x.replyTo);
  for (const replyTo of pending)
    if (replyTo)
      out.add(replyTo);
  return out;
}
var BOTTOM = "bottom";
var FREE = "free";
var NEAR_BOTTOM = 8;
function nextIntent(intent, ev) {
  switch (ev?.type) {
    case "open":
    case "send":
    case "latest":
      return BOTTOM;
    case "item":
      return ev.own ? BOTTOM : intent;
    case "jump":
      return { msg: ev.id };
    case "seek":
      return ev.top ? { msg: ev.id, top: true } : { msg: ev.id };
    case "giveup":
      return ev.fromBottom <= NEAR_BOTTOM ? BOTTOM : FREE;
    case "scroll":
      if (!ev.user)
        return intent;
      return ev.fromBottom <= NEAR_BOTTOM ? BOTTOM : FREE;
    default:
      return intent;
  }
}
function planPlace(intent, { userActive = false, hasTarget = false, anchored = false } = {}) {
  if (userActive)
    return anchored ? "keep" : "none";
  if (intent === BOTTOM)
    return "bottom";
  if (intent && typeof intent === "object" && hasTarget)
    return intent.top ? "top" : "target";
  return "keep";
}
function stickyTop(runs, at, dayH, row) {
  const c = runs.filter((r) => !r.folded && r.s < at && at <= r.e);
  return dayH + (c.length ? (Math.max(...c.map((r) => r.col)) + 1) * row : 0);
}
function userGate(now = () => Date.now(), quiet = 150, stale = 3000) {
  let held = false;
  let stamp = 0;
  let until = 0;
  const g = {
    hold() {
      held = true;
      stamp = now();
    },
    release() {
      held = false;
      until = now() + quiet;
    },
    poke: () => void (until = now() + quiet),
    scroll() {
      const on = g.active();
      if (on)
        stamp = now(), held || (until = now() + quiet);
      return on;
    },
    placed() {
      held = false;
      until = 0;
    },
    active: () => held && now() - stamp < stale || now() < until
  };
  return g;
}
var SELF_TOL = 1.5;
var isUserScroll = ({ active, top, expectTop }) => !!active || expectTop === null || expectTop === undefined || Math.abs(top - expectTop) > SELF_TOL;
function pickAnchor(n, rectAt, logTop, scrollTop = 0) {
  let lo = 0;
  let hi = n - 1;
  let hit = -1;
  while (lo <= hi) {
    const mid = lo + hi >> 1;
    if (rectAt(mid).bottom > logTop)
      hit = mid, hi = mid - 1;
    else
      lo = mid + 1;
  }
  if (hit < 0)
    return null;
  const r = rectAt(hit);
  return { id: r.id, off: r.top - logTop, top: scrollTop };
}
var anchorDelta = (top, logTop, off) => top - logTop - off;
function shiftAnchor(a, scrollTop, clientHeight) {
  const off = a.off - (scrollTop - a.top);
  return { anchor: { ...a, off, top: scrollTop }, repick: Math.abs(off) > clientHeight };
}
function gestureEvents(gate, after) {
  const end = () => (gate.release(), after());
  return { touchstart: () => (gate.hold(), after()), touchmove: () => gate.hold(), touchend: end, touchcancel: end };
}
function classify(pendingBefore, headId, reply) {
  const b = reply?.before;
  if (b === undefined || b === null)
    return "first";
  if (b === pendingBefore && b === headId)
    return "older";
  return "drop";
}
function mergeWindow(items, win, hasMore, localHasMore = false) {
  const w = Array.isArray(win) ? win : [];
  if (!items.length || !w.length)
    return { items: mergeItems([], w), hasMore: !!hasMore, replaced: false };
  const gap = numOf(items.at(-1).id) + 1 < numOf(w[0].id);
  if (gap && hasMore)
    return { items: mergeItems([], w), hasMore: true, replaced: true };
  const merged = mergeItems(items, w);
  return { items: merged, hasMore: numOf(merged[0].id) < numOf(w[0].id) ? !!localHasMore : !!hasMore, replaced: false };
}
function applyReply(st, reply) {
  const kind = classify(st.pendingBefore, st.items[0]?.id, reply);
  if (kind === "drop")
    return { ...st, kind };
  const incoming = Array.isArray(reply?.items) ? reply.items : [];
  if (kind === "older")
    return { kind, items: mergeItems(st.items, incoming), hasMore: !!reply.hasMore, pendingBefore: null, replaced: false };
  const r = mergeWindow(st.items, incoming, !!reply?.hasMore, st.hasMore);
  const stale = st.pendingBefore !== null && st.pendingBefore !== undefined && r.items[0]?.id !== st.pendingBefore;
  return { kind, items: r.items, hasMore: r.hasMore, pendingBefore: stale ? null : st.pendingBefore, replaced: r.replaced };
}
var haveLatestWindow = (loaded, connected) => !!loaded && !!connected;
function seekStep({ id, items, hasMore, seek, max, win = false }) {
  if (items.some((m) => m.id === id))
    return "found";
  const n = numOf(id);
  if (!n)
    return "none";
  if (!items.length)
    return win ? "none" : "wait";
  const last = numOf(items.at(-1).id);
  if (n > last)
    return win ? "none" : "wait";
  if (n >= numOf(items[0].id))
    return "none";
  if (!hasMore)
    return "none";
  return seek >= max ? "giveup" : "more";
}
function seekPlan(step, { inChat = false } = {}) {
  switch (step) {
    case "found":
      return { event: null, more: false, flash: true, clear: false, toast: false, place: false };
    case "more":
      return { event: "seek", more: true, flash: false, clear: false, toast: false, place: false };
    case "giveup":
      return { event: "giveup", more: false, flash: false, clear: true, toast: true, why: "giveup", place: false };
    case "none":
      if (inChat)
        return { event: null, more: false, flash: false, clear: true, toast: true, why: "none", place: false };
      return { event: "latest", more: false, flash: false, clear: true, toast: false, place: true };
    default:
      return { event: null, more: false, flash: false, clear: false, toast: false, place: false };
  }
}
var fromTodoOf = (m) => typeof m?.quoteTodo === "string" && /^t\d+$/.test(m.quoteTodo) ? m.quoteTodo : null;
function quoteHead(text, max = 120) {
  const line = String(text ?? "").split(`
`).find((l) => !/^\s*(```|~~~)/.test(l) && /[^\s`*_#>|\-+=~]/.test(l)) ?? "";
  let out = line;
  for (let prev = "";prev !== out; )
    prev = out, out = out.replace(/^\s*(#{1,6}\s+|>\s?|[-*+]\s+|\d+[.)]\s+)/, "");
  return out.replace(/^\s*(\*\*|__)(.+?)\1/, "$2").replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\s+/g, " ").trim().slice(0, max);
}
function mergeDraft(d, back) {
  const text = d?.text ? back.text ? `${d.text}
${back.text}` : d.text : back.text ?? "";
  return { text, images: [...d?.images ?? [], ...back.images ?? []], replyTo: d?.replyTo || back.replyTo || null };
}
var draftEmpty = (d) => !d || !d.text && !d.images?.length && !d.replyTo;
var NO_TODO_RE = /^(TODO |付け先（todos）)がない/;
var NO_REPLY_RE = /^引用の元のメッセージがない/;
function failPlan(back) {
  const gone = !!back.todo && NO_TODO_RE.test(back.error);
  if (back.todo && !gone)
    return { to: "todo", todo: back.todo, replyTo: null, toast: `送れませんでした：${back.error}。書く欄に戻しました` };
  if (gone)
    return { to: "chat", todo: null, replyTo: null, toast: "送れませんでした：この TODO はもうありません。チャットの書く欄に戻しました" };
  if (back.replyTo && NO_REPLY_RE.test(back.error))
    return { to: "chat", todo: null, replyTo: null, toast: "送れませんでした：引用の元がありません。引用を外して書く欄に戻しました" };
  return { to: "chat", todo: null, replyTo: back.replyTo ?? null, toast: `送れませんでした：${back.error}` };
}
var whyText = (why) => why === "readonly" ? "いまは読み取り専用で、書き込めません" : why === "backup" ? "送信の控えを残せないので、送っていません" : "サーバーにつながっていません";
var IMG_CAP = 300;
var IMG_STORE_KEY = "all";
function imgKey(src) {
  const m = /^\/api\/file\?p=([^&]+)/.exec(String(src ?? ""));
  if (!m)
    return null;
  try {
    return decodeURIComponent(m[1]);
  } catch {
    return null;
  }
}
var sizeOk = (n) => Number.isFinite(n) && n > 0;
var readSizes = (st) => {
  const map = new Map;
  const saved = st.get(IMG_STORE_KEY);
  for (const e of Array.isArray(saved) ? saved : [])
    if (Array.isArray(e) && typeof e[0] === "string" && sizeOk(e[1]) && sizeOk(e[2]))
      map.set(e[0], [e[1], e[2]]);
  return map;
};
function imgSizes(st, cap = IMG_CAP) {
  let map = readSizes(st);
  while (map.size > cap)
    map.delete(map.keys().next().value);
  const save = (change) => {
    const disk = readSizes(st);
    const merged = new Map([...map].filter(([k]) => !disk.has(k)));
    for (const [k, v] of disk)
      merged.set(k, v);
    change(merged);
    while (merged.size > cap)
      merged.delete(merged.keys().next().value);
    map = merged;
    return st.set(IMG_STORE_KEY, [...map].map(([k, v]) => [k, v[0], v[1]])) !== false;
  };
  return {
    get(key) {
      const v = map.get(key);
      return v ? { w: v[0], h: v[1] } : null;
    },
    put(key, w, h) {
      if (!key || !sizeOk(w) || !sizeOk(h))
        return false;
      const old = readSizes(st).get(key) ?? map.get(key);
      if (old && old[0] === w && old[1] === h)
        return false;
      return save((m) => (m.delete(key), m.set(key, [w, h])));
    },
    forget(key) {
      if (!key || !(map.has(key) || readSizes(st).has(key)))
        return false;
      return save((m) => m.delete(key));
    },
    get size() {
      return map.size;
    }
  };
}
function imgReserve(sizes, im, maxH = Infinity) {
  const key = imgKey(im.getAttribute("src"));
  const v = key && sizes.get(key);
  if (!v || im.getAttribute("width") || im.getAttribute("height"))
    return false;
  const k = Math.min(1, maxH / v.h);
  im.setAttribute("width", String(Math.round(v.w * k)));
  im.setAttribute("height", String(Math.round(v.h * k)));
  return true;
}
function imgRemember(sizes, im) {
  const key = imgKey(im.getAttribute("src"));
  const w = im.naturalWidth;
  const h = im.naturalHeight;
  if (!key || !sizeOk(w) || !sizeOk(h))
    return false;
  im.removeAttribute("width");
  im.removeAttribute("height");
  return sizes.put(key, w, h);
}
function imgFail(sizes, im) {
  im.removeAttribute("width");
  im.removeAttribute("height");
  return sizes.forget(imgKey(im.getAttribute("src")));
}
var BUBBLE_IMG_MAX_H = 160;
var hasRefText = (text) => /[tkms][0-9]+/.test(String(text ?? ""));
var refSig = (desk) => desk ? [desk.chatLast, (desk.works ?? []).map((w) => w.id).join(","), (desk.todos ?? []).map((t) => t.id).join(",")].join("|") : "";
var bodyKey = (m, text, desk) => [m.id, text, desk ? 1 : 0, hasRefText(text) ? refSig(desk) : ""].join(String.fromCharCode(1));
var firstUnread = (items, readId) => items.find((m) => m.by !== "user" && numOf(m.id) > numOf(readId)) ?? null;
function newestSeen(rows, top, bottom, slack = 1) {
  for (let i = rows.length - 1;i >= 0; i--)
    if (rows[i].bottom >= top && rows[i].bottom <= bottom + slack)
      return rows[i].id;
  return "";
}
var readAdvance = (seenId, ...known) => seenId && numOf(seenId) > Math.max(0, ...known.map(numOf)) ? seenId : "";
var canMark = ({ shown, deciding, loaded, desk, visible, focused, dialog, height }) => !!(shown && !deciding && loaded && desk && visible && focused && !dialog && height > 0);
var resumeUnread = (prev, atBottom) => ({ seek: 0, move: !!prev?.move || atBottom, wait: true });
function unreadPlan({ items, hasMore, readId, seek, max, wait = false }) {
  if (wait)
    return { kind: "wait" };
  const r = numOf(readId);
  if (!items.length || numOf(items.at(-1).id) <= r)
    return { kind: "none" };
  const edge = !hasMore || items.some((m) => numOf(m.id) <= r);
  if (!edge)
    return seek >= max ? { kind: "none" } : { kind: "older" };
  const u = firstUnread(items, readId);
  return u ? { kind: "line", id: u.id } : { kind: "none" };
}

// engine/public/js/composer.js
var drafts = new Map;
var withUrl = (images) => (images ?? []).map((a) => ({ ...a, url: `data:${a.type};base64,${a.data}` }));
var draftOf = (k) => {
  if (!drafts.has(k)) {
    const d = store.get(`draft.${k}`);
    if (d)
      drafts.set(k, { text: d.text ?? "", images: withUrl(d.images), replyTo: d.replyTo ?? null });
  }
  return drafts.get(k);
};
function persist(k) {
  const d = drafts.get(k);
  if (draftEmpty(d))
    return store.del(`draft.${k}`);
  const raw = { text: d.text, images: d.images.map(({ type, data }) => ({ type, data })), ...d.replyTo ? { replyTo: d.replyTo } : {} };
  store.del(`draft.${k}`);
  store.set(`draft.${k}`, raw);
  if (d.images.length && store.get(`draft.${k}`) === undefined)
    store.set(`draft.${k}`, { text: d.text, images: [], ...d.replyTo ? { replyTo: d.replyTo } : {} });
}
async function shrinkImage(f) {
  const keep = ["image/png", "image/jpeg", "image/webp", "image/gif"].includes(f.type) && f.size <= 1.5 * 1024 * 1024;
  let blob = f;
  if (!keep) {
    const bmp = await createImageBitmap(f);
    const k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * k);
    c.height = Math.round(bmp.height * k);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    blob = await new Promise((res) => c.toBlob(res, "image/jpeg", 0.85));
  }
  const url = await new Promise((res, rej) => {
    const r = new FileReader;
    r.onload = () => res(String(r.result));
    r.onerror = rej;
    r.readAsDataURL(blob);
  });
  return { type: blob.type, data: url.split(",")[1], url };
}
var MAX_TOTAL = 20 * 1024 * 1024;
var touch = matchMedia("(pointer: coarse)").matches;
var hint = (p) => touch ? p.replace(/（Ctrl\+Enter で送る）|。Ctrl\+Enter で送る/g, "") : p;
function composer({ placeholder = "", onSend, onReply, images: allowImages = true, sendTip = "送る（Ctrl+Enter）" }) {
  let key = "";
  let images = [];
  let reply = null;
  const setReply = (id) => (reply = id || null, onReply?.(reply));
  const input = h("textarea", { rows: 1, placeholder: hint(placeholder), autocomplete: "off", enterkeyhint: "enter" });
  const attachRow = div("attach-row");
  attachRow.hidden = true;
  const file = h("input", { type: "file", accept: "image/*", multiple: true, hidden: true });
  const sendBtn = h("button", { type: "submit", class: "send-btn", title: sendTip, "aria-label": sendTip, html: icon("send") });
  const attachBtn = allowImages ? h("button", { type: "button", class: "icon-btn", title: "画像を添える（貼り付け・ドラッグでも）", "aria-label": "画像を添える", html: icon("image"), onclick: () => file.click() }) : null;
  const top = div("composer-top");
  top.hidden = true;
  const form = h("form", { class: "composer" }, top, attachRow, h("div", { class: "composer-row" }, attachBtn, input, sendBtn), file);
  const grow = () => {
    if (!input.getClientRects().length)
      return;
    input.style.height = "auto";
    const max = Math.max(120, Math.round(innerHeight * 0.4));
    input.style.height = Math.min(input.scrollHeight + 2, max) + "px";
    input.style.overflowY = input.scrollHeight + 2 > max ? "auto" : "hidden";
  };
  const save = () => key && (drafts.set(key, { text: input.value, images, replyTo: reply }), persist(key));
  const renderAttach = () => {
    attachRow.hidden = !images.length;
    attachRow.replaceChildren(...images.map((a, i) => h("div", { class: "attach-item" }, h("img", { src: a.url, alt: "" }), h("button", { type: "button", title: "外す", "aria-label": "外す", text: "×", onclick: () => (images.splice(i, 1), renderAttach(), save()) }))));
  };
  async function addImages(files) {
    if (!allowImages)
      return;
    for (const f of [...files].filter((x) => /^image\//.test(x.type)).slice(0, 10 - images.length)) {
      try {
        const im = await shrinkImage(f);
        if (images.reduce((n, a) => n + a.data.length, im.data.length) > MAX_TOTAL) {
          toast("画像が大きすぎて、これ以上は一度に送れません（分けて送ってください）");
          break;
        }
        images.push(im);
      } catch {
        toast(`画像を読めませんでした：${f.name}`);
      }
    }
    renderAttach();
    save();
  }
  input.addEventListener("input", () => (grow(), save()));
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && !e.isComposing)
      e.preventDefault(), form.requestSubmit();
  });
  input.addEventListener("paste", (e) => {
    const files = [...e.clipboardData?.files ?? []].filter((f) => /^image\//.test(f.type));
    if (files.length)
      e.preventDefault(), addImages(files);
  });
  file.onchange = () => (addImages(file.files), file.value = "");
  form.addEventListener("dragover", (e) => e.dataTransfer?.types?.includes("Files") && e.preventDefault());
  form.addEventListener("drop", (e) => {
    if (!e.dataTransfer?.files?.length)
      return;
    e.preventDefault();
    addImages(e.dataTransfer.files);
  });
  form.onsubmit = (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text && !images.length)
      return;
    const sent = onSend(text, images.map(({ type, data }) => ({ type, data })), reply);
    if (sent === false)
      return;
    clear();
  };
  function clear() {
    images = [];
    setReply(null);
    input.value = "";
    if (key)
      drafts.delete(key), store.del(`draft.${key}`);
    renderAttach();
    grow();
  }
  return {
    el: form,
    top,
    input,
    fit: grow,
    addImages,
    setKey(k) {
      if (k === key)
        return;
      save();
      key = k;
      const d = draftOf(k);
      input.value = d?.text ?? "";
      images = d?.images ?? [];
      setReply(d?.replyTo);
      renderAttach();
      requestAnimationFrame(grow);
    },
    setPlaceholder: (p) => input.placeholder = hint(p),
    clear,
    stash(k, text, imgs = [], replyTo = null) {
      const back = { text, images: withUrl(imgs), replyTo };
      if (k === key) {
        const m = mergeDraft({ text: input.value, images, replyTo: reply }, back);
        input.value = m.text;
        images = m.images;
        if (m.replyTo !== reply)
          setReply(m.replyTo);
        renderAttach();
        save();
        requestAnimationFrame(grow);
      } else {
        drafts.set(k, mergeDraft(draftOf(k), back));
        persist(k);
      }
    },
    setReply: (id) => (setReply(id), save()),
    get reply() {
      return reply;
    },
    focus: () => input.focus(),
    get value() {
      return input.value;
    }
  };
}

// engine/public/js/protocol.js
var REF_LOOKUP_MAX = 50;
var TO_SERVER = {
  view: { agent: "readable", fields: {} },
  range: { agent: "readable", fields: { start: "int", end: "int", dir: "any" } },
  more: { agent: "readable", fields: { id: "string" } },
  fileOpen: { fields: { p: "string" } },
  jump: { agent: "readable", fields: { ts: "string" } },
  jumpId: { agent: "readable", fields: { id: "string" } },
  days: { agent: "readable", fields: {} },
  send: { agent: "live", fields: { text: "string", images: "any" } },
  interrupt: { agent: "live", fields: {} },
  stopTask: { agent: "live", fields: { taskId: "string" } },
  rebuild: { agent: "live", fields: {} },
  search: { fields: { q: "string" } },
  desk: { fields: {} },
  usageDetail: { fields: {} },
  chatSend: { fields: { nonce: "string", text: "string", images: "any", todo: "string?", replyTo: "string?" } },
  chatRange: { fields: { before: "any", limit: "any" } },
  chatSearch: { fields: { seq: "int", q: "string?", from: "string?", to: "string?" } },
  todoOpen: { fields: { id: "string" } },
  refLookup: { fields: { ids: "any" } },
  todoDone: { fields: { id: "string" } },
  todoReopen: { fields: { id: "string" } },
  chatRead: { fields: { id: "string" } },
  workSet: { fields: { on: "boolean" } },
  pauseSet: { fields: { on: "boolean" } },
  seen: { fields: {} },
  pushSubscribe: { fields: { sub: "any", ua: "any", test: "any" } },
  pushUnsubscribe: { fields: { endpoint: "string" } },
  permission: { fields: { id: "any", allow: "any" } }
};
var TO_CLIENT = ["sessions", "desk", "history", "range", "more", "item", "queued", "reset", "days", "gone", "card", "resolved", "search", "chatSearch", "usageDetail", "push", "toast", "chat", "chatItem", "chatAck", "todoDetail", "refs"];
var KINDS = { string: (v) => typeof v === "string", int: Number.isInteger, boolean: (v) => typeof v === "boolean" };
function checkToServer(msg) {
  const spec = msg && typeof msg === "object" && Object.hasOwn(TO_SERVER, msg.type) ? TO_SERVER[msg.type] : null;
  if (!spec)
    return false;
  for (const [k, kind] of Object.entries(spec.fields)) {
    const check = KINDS[kind.replace(/\?$/, "")];
    if (check && !check(msg[k]) && !(kind.endsWith("?") && msg[k] === undefined))
      return false;
  }
  return true;
}

// engine/public/js/conn.js
var PROBE_MS = 4000;
var OPEN = 1;
function createConn({ open, setTimer = (f, ms) => setTimeout(f, ms), clearTimer = (t) => clearTimeout(t), probeMs = PROBE_MS, warn = (s) => console.warn(s) }) {
  const handlers = new Map;
  let ws = null;
  let up = false;
  let retry = 0;
  let retryTimer = null;
  let probeTimer = null;
  function on(type, fn) {
    if (!type.startsWith("@") && !TO_CLIENT.includes(type))
      warn(`protocol.js の TO_CLIENT にないメッセージを待っている: ${type}`);
    if (!handlers.has(type))
      handlers.set(type, new Set);
    handlers.get(type).add(fn);
  }
  const emit = (type, m) => {
    for (const fn of handlers.get(type) ?? [])
      fn(m);
  };
  const connected = () => ws?.readyState === OPEN;
  function send(msg) {
    if (!checkToServer(msg))
      warn(`protocol.js の TO_SERVER と合わないメッセージを送ろうとしている: ${JSON.stringify(msg)?.slice(0, 200)}`);
    if (!connected())
      return false;
    ws.send(JSON.stringify(msg));
    return true;
  }
  const stopProbe = () => {
    if (probeTimer !== null)
      clearTimer(probeTimer);
    probeTimer = null;
  };
  const down = () => {
    stopProbe();
    if (up)
      up = false, emit("@close");
  };
  function connect() {
    if (retryTimer !== null)
      clearTimer(retryTimer);
    retryTimer = null;
    const sock = open();
    ws = sock;
    sock.onopen = () => {
      stopProbe();
      retry = 0;
      up = true;
      emit("@open");
    };
    sock.onmessage = (e) => {
      stopProbe();
      let m;
      try {
        m = JSON.parse(e.data);
      } catch {
        return;
      }
      emit(m.type, m);
    };
    sock.onclose = () => {
      down();
      retryTimer = setTimer(connect, Math.min(1000 * 2 ** retry++, 15000));
    };
  }
  function drop() {
    const old = ws;
    if (old) {
      old.onopen = old.onmessage = old.onclose = null;
      try {
        old.close();
      } catch {}
    }
    down();
    retry = 0;
    connect();
  }
  function revive() {
    if (!ws)
      return;
    if (retryTimer !== null)
      return retry = 0, connect();
    if (ws.readyState > OPEN)
      return drop();
    if (probeTimer !== null)
      return;
    if (ws.readyState === OPEN)
      send({ type: "desk" });
    probeTimer = setTimer(() => (probeTimer = null, drop()), probeMs);
  }
  return { on, send, connected, connect, revive };
}
var conn = createConn({ open: () => new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws`) });
var { on, send, connected, connect, revive } = conn;

// engine/public/js/fold.js
var KEY2 = "fold";
function makeFold(st) {
  const read = () => {
    const v = st.get(KEY2, {});
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  };
  return {
    get(k, dflt) {
      const v = read()[k];
      return typeof v === "boolean" ? v : dflt;
    },
    set(k, open, dflt) {
      const all = { ...read() };
      if (open === dflt)
        delete all[k];
      else
        all[k] = open;
      if (Object.keys(all).length)
        st.set(KEY2, all);
      else
        st.del(KEY2);
    }
  };
}
var fold = makeFold(store);

// engine/public/js/md.js
import { marked } from "/vendor/marked.js";

// engine/public/js/path.js
function joinPath(base, p) {
  const b = base.replace(/\\/g, "/");
  const q = p.replace(/\\/g, "/");
  const fromBase = !q.startsWith("/");
  const segs = `${fromBase ? b : ""}/${q}`.split("/");
  const drive = fromBase && /^[A-Za-z]:$/.test(segs[0]) ? segs[0] : "";
  const slashRoot = fromBase && !drive && b.startsWith("/");
  const out = drive ? [drive] : [];
  const fixed = drive ? 1 : 0;
  for (const s of drive ? segs.slice(1) : segs) {
    if (!s || s === ".")
      continue;
    if (s !== "..")
      out.push(s);
    else if (out.length > fixed && out[out.length - 1] !== "..")
      out.pop();
    else if (!drive && !slashRoot)
      out.push(s);
  }
  if (drive)
    return out.length === 1 ? `${drive}/` : out.join("/");
  return slashRoot ? `/${out.join("/")}` : out.join("/");
}
var copyForm = (p) => /^[A-Za-z]:\//.test(p) ? p.replace(/\//g, "\\") : p;

// engine/public/js/md-copy-logic.js
var codeText = (pre) => pre.textContent.replace(/\n$/, "");
function keepBreaks(n) {
  const c = n.cloneNode(true);
  for (const br of c.querySelectorAll("br"))
    br.replaceWith(`
`);
  return c.textContent;
}
function quoteText(bq) {
  const c = bq.cloneNode(true);
  for (const box of c.querySelectorAll(".mermaid-box"))
    box.remove();
  const rows = [];
  for (const b of c.children)
    for (const n of b.matches("ul, ol") ? b.children : [b])
      rows.push(n.tagName === "PRE" ? codeText(n) : keepBreaks(n).trim());
  return rows.filter((r) => r.trim()).join(`
`);
}

// engine/public/js/img-zoom-logic.js
var MIN = 0.15;
var MAX = 6;
var clampZoom = (z) => Math.min(MAX, Math.max(MIN, z));
var fitWidth = (natural, container) => Math.max(1, Math.min(natural, container));
var widthFor = (base, zoom) => Math.round(base * zoom);
var stepZoom = (z, up) => clampZoom(z * (up ? 1.25 : 1 / 1.25));
var wheelZoom = (z, deltaY) => clampZoom(z * (deltaY < 0 ? 1.1 : 1 / 1.1));
var anchorScroll = ({ factor, point, scroll }) => Math.max(0, (point + scroll) * factor - point);
var toggleZoom = (current, stored) => current !== 1 ? 1 : stored ?? 2.5;
var zoomLabel = (z) => `${Math.round(z * 100)}%`;

// engine/public/js/md.js
marked.use({ gfm: true, breaks: true, renderer: { html: (t) => esc(t.text ?? t.raw ?? "") } });
function md(el, text, base = "", fresh = false, quiet = false) {
  const t = document.createElement("template");
  t.innerHTML = marked.parse(text ?? "");
  if (quiet) {
    for (const im of t.content.querySelectorAll("img"))
      if (/^(https?:)?\/\//i.test(im.getAttribute("src") || ""))
        im.replaceWith(document.createTextNode(im.getAttribute("alt") || ""));
  }
  localImages(t.content, base, fresh);
  el.replaceChildren(t.content);
  for (const a of el.querySelectorAll("a")) {
    const href = a.getAttribute("href") || "";
    if (/^https?:/i.test(href)) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      continue;
    }
    a.removeAttribute("href");
    const path = localPath(href, base);
    if (path)
      Object.assign(a, { className: "file-link", title: "画面で開く" }).dataset.path = path;
  }
  linkFiles(el);
  addCopyButtons(el);
  renderMermaid(el);
  return el;
}
var mdDiv = (text, cls = "", base = "", fresh = false, quiet = false) => md(div(`md ${cls}`), text, base, fresh, quiet);
function localPath(raw, base) {
  let p = raw.replace(/[?#].*$/, "");
  if (!p || /^[A-Za-z][A-Za-z0-9+.-]*:/.test(p) && !/^[A-Za-z]:[\\/]/.test(p))
    return null;
  try {
    p = decodeURIComponent(p);
  } catch {}
  return /^[A-Za-z]:[\\/]/.test(p) ? p : joinPath(base, p);
}
function localImages(root, base, fresh) {
  for (const im of root.querySelectorAll("img")) {
    const raw = im.getAttribute("src") || "";
    const path = /^(https?|data|blob):/i.test(raw) ? null : localPath(raw, base);
    if (!path)
      continue;
    im.src = `/api/file?p=${encodeURIComponent(path)}${fresh ? `&t=${Date.now()}` : ""}`;
    im.loading = "lazy";
  }
}
function addCopyButtons(root) {
  for (const el of root.querySelectorAll("pre, blockquote")) {
    if (el.closest(".md-copy") || el.tagName === "PRE" && el.querySelector("code.language-mermaid"))
      continue;
    const text = () => el.tagName === "PRE" ? codeText(el) : quoteText(el);
    const btn = iconBtn("copy", "コピー", (e) => (e.stopPropagation(), copyText(text(), "コピーしました")), "md-copy-btn");
    const box = div("md-copy");
    el.replaceWith(box);
    box.append(el, btn);
  }
}
var mermaidLoad = null;
var mermaidSeq = 0;
function loadMermaid() {
  return mermaidLoad ??= new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = "/vendor/mermaid-12.2.0.min.js";
    s.onload = () => res(window.mermaid);
    s.onerror = () => (mermaidLoad = null, rej(new Error("mermaid を読めない")));
    document.head.append(s);
  });
}
function renderMermaid(root) {
  const codes = [...root.querySelectorAll("pre > code.language-mermaid")];
  if (!codes.length)
    return;
  loadMermaid().then(async (mm) => {
    mm.initialize({ startOnLoad: false, securityLevel: "strict", theme: document.documentElement.dataset.theme === "dark" ? "dark" : "default" });
    for (const code of codes) {
      const pre = code.parentElement;
      const id = `mmd${++mermaidSeq}`;
      try {
        const { svg } = await mm.render(id, code.textContent);
        const box = div("mermaid-box");
        box.innerHTML = svg;
        fitSvg(box.querySelector("svg"));
        box.title = "押すと大きく開く";
        box.onclick = (e) => (e.stopPropagation(), openSvg(svg));
        pre.replaceWith(box);
      } catch (e) {
        document.getElementById(`d${id}`)?.remove();
        pre.classList.add("mermaid-error");
        pre.title = `図にできませんでした：${e?.message ?? e}`;
      }
    }
  }).catch(() => {});
}
function fitSvg(el, scale = 1) {
  const w = el?.viewBox?.baseVal?.width;
  if (!w)
    return;
  el.removeAttribute("width");
  el.style.width = `${Math.round(w * scale)}px`;
  el.style.maxWidth = scale > 1 ? "none" : "100%";
  el.style.height = "auto";
}
function openSvg(svg) {
  $("fileTitle").textContent = "図";
  $("file").dataset.path = "";
  $("file").dataset.abs = "";
  $("fileCopy").hidden = true;
  $("fileOpen").hidden = true;
  zoomStop();
  const box = div("mermaid-big");
  box.innerHTML = svg;
  fitSvg(box.querySelector("svg"), 1.5);
  $("fileBody").replaceChildren(box);
  if (!$("file").open)
    $("file").showModal();
}
var FILE_RE = /(?:[A-Za-z]:[\\/][^\s`'"<>|*?、。，「」（）()]+|(?:secretary|agents|system|\.claude)\/[^\s`'"<>|*?、。，「」（）()]+|\b(?:CLAUDE|README)\.md)\.?[A-Za-z0-9]*/g;
var looksFile = (s) => /\.[A-Za-z0-9]{1,8}$/.test(s);
function linkFiles(root) {
  for (const c of root.querySelectorAll("code")) {
    if (c.closest("pre, a"))
      continue;
    const t = c.textContent.trim();
    if (t.length < 200 && looksFile(t) && (t.match(FILE_RE) ?? [])[0] === t)
      c.replaceWith(fileLink(t, c.cloneNode(true)));
  }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode())
    if (!walker.currentNode.parentElement.closest("pre, code, a"))
      nodes.push(walker.currentNode);
  for (const n of nodes) {
    const s = n.nodeValue;
    FILE_RE.lastIndex = 0;
    if (!FILE_RE.test(s))
      continue;
    FILE_RE.lastIndex = 0;
    const frag = document.createDocumentFragment();
    let k = 0;
    for (const m of s.matchAll(FILE_RE)) {
      const p = m[0].replace(/[.,:;]+$/, "");
      if (!looksFile(p))
        continue;
      frag.append(s.slice(k, m.index), fileLink(p, document.createTextNode(p)));
      k = m.index + p.length;
    }
    if (!k)
      continue;
    frag.append(s.slice(k));
    n.replaceWith(frag);
  }
  return root;
}
var fileLink = (path, inner) => h("a", { class: "file-link", data: { path }, title: "画面で開く" }, inner);
document.addEventListener("click", (e) => {
  const a = e.target.closest?.(".file-link");
  if (!a)
    return;
  e.preventDefault();
  e.stopPropagation();
  openFile(a.dataset.path);
}, true);
async function openFile(path) {
  $("fileTitle").textContent = path;
  $("file").dataset.path = path;
  $("file").dataset.abs = "";
  $("fileCopy").hidden = false;
  $("fileOpen").hidden = false;
  zoomStop();
  $("fileBody").replaceChildren(div("empty", "読み込み中…"));
  if (!$("file").open)
    $("file").showModal();
  try {
    if (/\.(png|jpe?g|webp|gif)$/i.test(path)) {
      const src = `/api/file?p=${encodeURIComponent(path)}&t=${Date.now()}`;
      const im = h("img", { class: "file-img", src, alt: path });
      readAbs(src, im);
      im.onload = () => {
        if (im.parentNode === $("fileBody"))
          zoomStart(im);
      };
      im.onerror = () => {
        if (im.parentNode !== $("fileBody"))
          return;
        zoomStop();
        $("fileBody").replaceChildren(div("empty", "画像を開けませんでした（ない、または開けないファイル）"));
      };
      im.ondblclick = (e) => zoomToggle(pointOf(e));
      $("fileBody").replaceChildren(im);
      return;
    }
    const r = await fetch(`/api/file?p=${encodeURIComponent(path)}`);
    const text = await r.text();
    if (!r.ok)
      return $("fileBody").replaceChildren(div("empty", text));
    const rel = decodeURIComponent(r.headers.get("X-Path") ?? "") || path;
    const abs = decodeURIComponent(r.headers.get("X-Abs") ?? "");
    $("fileTitle").textContent = rel;
    $("file").dataset.path = rel;
    if (abs)
      $("file").dataset.abs = abs;
    $("fileBody").replaceChildren(/\.(md|markdown)$/i.test(rel) ? mdDiv(text, "", rel.replace(/[^/]*$/, ""), true) : h("pre", { class: "file-pre", text }));
  } catch (err) {
    $("fileBody").replaceChildren(div("empty", `開けませんでした：${err?.message ?? err}`));
  }
}
function readAbs(src, im) {
  fetch(src, { method: "HEAD" }).then((r) => r.ok ? decodeURIComponent(r.headers.get("X-Abs") ?? "") : "").then((abs) => {
    if (abs && im.parentNode === $("fileBody"))
      $("file").dataset.abs = abs;
  }).catch(() => {});
}
$("fileClose").innerHTML = icon("close");
$("fileClose").onclick = () => $("file").close();
$("fileCopy").onclick = () => copyText(copyForm($("file").dataset.abs || $("file").dataset.path || $("fileTitle").textContent), "パスをコピーしました");
$("fileOpen").onclick = () => {
  const p = $("file").dataset.path;
  if (!p || !send({ type: "fileOpen", p }))
    return toast("サーバーにつながっていないので、開けません");
};
var zoom = { im: null, base: 1, value: 1, stored: null, on: false };
function zoomApply() {
  zoom.im.style.maxWidth = zoom.value > 1 ? "none" : "";
  zoom.im.style.width = `${widthFor(zoom.base, zoom.value)}px`;
  $("imgZoomVal").textContent = zoomLabel(zoom.value);
  $("imgZoomOut").disabled = stepZoom(zoom.value, false) === zoom.value;
  $("imgZoomIn").disabled = stepZoom(zoom.value, true) === zoom.value;
}
function zoomTo(next, point) {
  if (!zoom.on)
    return;
  const value = clampZoom(next);
  const factor = value / zoom.value;
  zoom.value = value;
  zoomApply();
  if (!point)
    return;
  const body = $("fileBody");
  body.scrollLeft = anchorScroll({ factor, point: point.x, scroll: body.scrollLeft });
  body.scrollTop = anchorScroll({ factor, point: point.y, scroll: body.scrollTop });
}
function zoomStart(im) {
  zoom.on = true;
  zoom.im = im;
  zoom.value = 1;
  zoom.base = fitWidth(im.naturalWidth, $("fileBody").clientWidth);
  $("imgZoom").hidden = false;
  zoomApply();
}
function zoomStop() {
  zoom.on = false;
  zoom.im = null;
  $("imgZoom").hidden = true;
}
function zoomToggle(point) {
  if (!zoom.on)
    return;
  const from = zoom.value;
  const to = toggleZoom(from, zoom.stored);
  if (from !== 1)
    zoom.stored = from;
  zoomTo(to, point);
}
var pointOf = (e) => {
  const box = $("fileBody").getBoundingClientRect();
  return { x: e.clientX - box.left, y: e.clientY - box.top };
};
$("imgZoomOut").innerHTML = icon("minus");
$("imgZoomIn").innerHTML = icon("plus");
$("imgZoomOut").onclick = () => zoomTo(stepZoom(zoom.value, false));
$("imgZoomIn").onclick = () => zoomTo(stepZoom(zoom.value, true));
$("imgZoomVal").onclick = () => zoomTo(1);
$("fileBody").addEventListener("wheel", (e) => {
  if (!zoom.on || !e.ctrlKey)
    return;
  e.preventDefault();
  zoomTo(wheelZoom(zoom.value, e.deltaY), pointOf(e));
}, { passive: false });
$("file").addEventListener("keydown", (e) => {
  if (!zoom.on || e.ctrlKey || e.metaKey || e.altKey)
    return;
  const key = e.key;
  if (key !== "+" && key !== "=" && key !== "-" && key !== "0")
    return;
  e.preventDefault();
  if (key === "0")
    zoomTo(1);
  else
    zoomTo(stepZoom(zoom.value, key !== "-"));
});
addEventListener("resize", () => {
  if (!zoom.on)
    return;
  zoom.base = fitWidth(zoom.im.naturalWidth, $("fileBody").clientWidth);
  if (zoom.value === 1)
    zoom.im.style.width = "";
  else
    zoomApply();
});
function userBubble(text, markdown = false) {
  const lines = String(text ?? "").split(`
`);
  const isImg = (l) => /^\[画像\] \S+/.test(l);
  const body = lines.filter((l) => !isImg(l)).join(`
`).trim();
  const bubble = markdown && body ? h("div", { class: "bubble md-bubble" }, mdDiv(body)) : div("bubble", body);
  const imgs = lines.filter(isImg).map((l) => l.slice(5).trim());
  if (imgs.length) {
    const row = div("bubble-imgs");
    for (const p of imgs)
      row.append(h("img", { src: `/api/file?p=${encodeURIComponent(p)}`, alt: p, loading: "lazy", onclick: () => openFile(p) }));
    if (!bubble.textContent)
      bubble.replaceChildren(row);
    else
      bubble.append(row);
  }
  return bubble;
}

// engine/public/js/ref-scan.js
var FULL = /[！-～]/g;
var half = (s) => s.replace(FULL, (c) => String.fromCharCode(c.charCodeAt(0) - 65248));
var SKIP = [/```[\s\S]*?```/g, /`[^`\n]*`/g, /\]\([^)]*\)/g, /https?:\/\/[A-Za-z0-9\-._~:/?#[\]@!$&'()*+,;=%]+/g];
var BODY = String.raw`([1-9]\d*)(?![A-Za-z0-9_])(?!\.[A-Za-z0-9])(?!:\d)(?!://)`;
function scanRefs(text, kinds = "ts") {
  let s = half(String(text ?? ""));
  for (const re of SKIP)
    s = s.replace(re, (m) => " ".repeat(m.length));
  const start = new RegExp(String.raw`(?<![A-Za-z0-9_.\-/=?&#]|AWS\s*(?:の\s*)?)([${kinds}])` + BODY, "g");
  const next = new RegExp(`([${kinds}])` + BODY, "y");
  const out = [];
  const add = (m) => out.push({ kind: m[1], n: m[2], text: m[0], index: m.index });
  for (let m;m = start.exec(s); ) {
    add(m);
    let end = m.index + m[0].length;
    while (s[end] === "/" || s[end] === "-") {
      next.lastIndex = end + 1;
      const m2 = next.exec(s);
      if (!m2)
        break;
      add(m2);
      end = m2.index + m2[0].length;
    }
    start.lastIndex = end;
  }
  return out;
}

// engine/public/js/refs-logic.js
function refExists(desk, kind, n) {
  const k = Number(n);
  if (!desk || !Number.isInteger(k) || k < 1)
    return false;
  if (kind === "m")
    return k <= numOf(desk.chatLast);
  if (kind === "s")
    return (desk.works ?? []).some((w) => w.id === `s${k}`);
  return false;
}
function movedWork(desk, n) {
  const k = Number(n);
  if (!Number.isInteger(k) || k < 1)
    return;
  return (desk?.works ?? []).find((w) => w.oldTodo === `t${k}`);
}
var listedTodo = (desk, id) => (desk?.todos ?? []).find((t) => t.id === id);
function pullTodo(desk, olds, id) {
  if (!id || listedTodo(desk, id))
    return;
  const t = olds.getTodo(id);
  if (!t)
    olds.want(id);
  return t;
}
function resolveT(desk, links, n) {
  const listed = listedTodo(desk, `t${n}`) ?? listedTodo(desk, `t${Number(n)}`);
  if (listed)
    return { todo: listed };
  const found = links.find("t", n);
  const old = links.findTodo(n);
  if (old)
    return { todo: old };
  const work = movedWork(desk, n) ?? found;
  return work ? { work } : null;
}
function oldRefKey(kind, n) {
  if (kind !== "t" && kind !== "s")
    return null;
  if (!/^\d+$/.test(String(n)))
    return null;
  const k = Number(n);
  return Number.isSafeInteger(k) && k >= 1 ? `${kind}${k}` : null;
}
var focusOf = (kind) => (id) => {
  const s = String(id ?? "");
  return s[0] === kind && oldRefKey(kind, s.slice(1)) || s;
};
var workFocus = focusOf("s");
function makeOldRefs(ask, defer = queueMicrotask, max = REF_LOOKUP_MAX) {
  const known = new Map;
  const todos = new Map;
  const asked = new Set;
  let queue = [];
  const flush = () => {
    while (queue.length) {
      const ids = queue.splice(0, max);
      if (!ask(ids))
        for (const id of ids)
          asked.delete(id);
    }
  };
  return {
    get: (key) => known.get(key) ?? undefined,
    getTodo: (key) => todos.get(key),
    waiting: (key) => !known.has(key) && asked.has(key),
    want(key) {
      if (oldRefKey(key?.[0], key?.slice(1)) !== key || known.has(key) || asked.has(key))
        return;
      asked.add(key);
      if (!queue.length)
        defer(flush);
      queue.push(key);
    },
    take(m) {
      for (const [key, w] of Object.entries(m?.works ?? {})) {
        known.set(key, w ?? null);
        asked.delete(key);
        if (w?.id)
          known.set(w.id, w);
      }
      for (const [key, t] of Object.entries(m?.todos ?? {})) {
        if (t?.doneAt)
          todos.set(key, t);
        else
          todos.delete(key);
      }
    },
    lost() {
      queue = [];
      asked.clear();
      todos.clear();
      for (const [key, w] of known)
        if (w === null)
          known.delete(key);
    }
  };
}
function makeRefLinks({ ask, relink, isLive = () => true, defer, max }) {
  const olds = makeOldRefs(ask, defer, max);
  const waiting = new Set;
  let saw = false;
  const retry = () => {
    const roots = [...waiting];
    waiting.clear();
    for (const r of roots)
      if (isLive(r))
        relink(r);
  };
  return {
    refs: olds,
    begin: () => saw = false,
    end: (root) => saw && waiting.add(root),
    find(kind, n) {
      const key = oldRefKey(kind, n);
      if (!key)
        return;
      const w = olds.get(key);
      if (!w)
        olds.want(key);
      if (!w && olds.waiting(key))
        saw = true;
      return w;
    },
    findTodo(n) {
      const key = oldRefKey("t", n);
      return key ? olds.getTodo(key) : undefined;
    },
    close: () => olds.lost(),
    open: retry,
    answer(m) {
      olds.take(m);
      retry();
    }
  };
}

// engine/public/js/version.js
var shouldReload = (loaded, server, tried) => !!loaded && !!server && loaded !== server && tried !== server;
var keepVer = (prev, ver) => typeof ver === "string" && ver ? ver : prev;
var KEY3 = "ws.reloadedFor";
var loaded = "";
function checkVersion(server, st, reload) {
  if (typeof server !== "string" || !server)
    return false;
  if (!loaded) {
    loaded = server;
    return false;
  }
  const tried = st.get(KEY3);
  if (tried === null || !shouldReload(loaded, server, tried))
    return false;
  st.set(KEY3, server);
  reload();
  return true;
}
var tabStore = {
  get: (k) => {
    try {
      return sessionStorage.getItem(k) ?? "";
    } catch {
      return null;
    }
  },
  set: (k, v) => {
    try {
      sessionStorage.setItem(k, v);
    } catch {}
  }
};

// engine/public/js/state.js
var S = {
  connected: false,
  agents: [],
  desk: null,
  usage: null,
  pushKey: "",
  pushDevices: 0,
  saveError: "",
  ver: "",
  work: null,
  pause: null,
  cards: new Map,
  retired: [],
  labels: {},
  jumpTo: null
};
var listeners = new Set;
var changed = (what) => listeners.forEach((fn) => fn(what));
var emitState = changed;
on("@open", () => {
  S.connected = true;
  S.cards.clear();
  send({ type: "desk" });
  changed("conn");
});
on("@close", () => {
  S.connected = false;
  changed("conn");
});
on("sessions", (m) => {
  checkVersion(m.ver, tabStore, () => location.reload());
  S.ver = keepVer(S.ver, m.ver);
  S.agents = m.agents ?? [];
  S.retired = m.retired ?? [];
  for (const a of [...S.retired, ...S.agents])
    S.labels[a.name] = a.label;
  S.usage = m.usage ?? null;
  S.pushKey = m.push?.key ?? "";
  S.pushDevices = m.push?.devices ?? 0;
  S.saveError = m.saveError ?? "";
  S.work = m.work ?? null;
  S.pause = m.pause ?? null;
  changed({ sessions: true });
});
on("desk", (m) => {
  S.desk = m;
  setBadDue(m.badDue);
  changed("desk");
});
on("card", (m) => {
  S.cards.set(m.id, m);
  changed("cards");
});
on("resolved", (m) => {
  S.cards.delete(m.id);
  changed("cards");
});

// engine/public/js/refs.js
var links = makeRefLinks({ ask: (ids) => send({ type: "refLookup", ids }), relink: (root) => linkRefs(root), isLive: (root) => root.isConnected });
var oldRefs = links.refs;
on("@close", links.close);
on("@open", links.open);
on("refs", (m) => {
  links.answer(m);
  emitState("refs");
});
function link(kind, n, text) {
  if (!S.desk)
    return null;
  if (kind === "t") {
    const r = resolveT(S.desk, links, n);
    if (r?.todo)
      return h("a", { class: "todo-link", href: `#/todo/${r.todo.id}`, title: `${r.todo.title}（押すと TODO を開く）`, text });
    if (r?.work)
      return h("a", { class: "todo-link", href: `#/tasks/${r.work.id}`, title: `${r.work.title}（作業に移った。押すと作業を開く）`, text });
    return null;
  }
  if (kind === "m")
    return refExists(S.desk, "m", n) ? h("a", { class: "todo-link", href: `#/chat/m${Number(n)}`, title: "チャットのメッセージを開く", text }) : null;
  const w = refExists(S.desk, "s", n) ? S.desk.works.find((x) => x.id === `s${Number(n)}`) : links.find("s", n);
  return w ? h("a", { class: "todo-link", href: `#/tasks/s${Number(n)}`, title: `${w.title}（押すと作業を開く）`, text }) : null;
}
function linkRefs(root) {
  if (!root)
    return root;
  links.begin();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode())
    if (!walker.currentNode.parentElement.closest("a, pre, code"))
      nodes.push(walker.currentNode);
  for (const n of nodes) {
    const s = n.nodeValue;
    const parts = [];
    let k = 0;
    for (const m of scanRefs(s, "tms")) {
      const a = link(m.kind, m.n, m.text);
      if (!a)
        continue;
      parts.push(s.slice(k, m.index), a);
      k = m.index + m.text.length;
    }
    if (!k)
      continue;
    parts.push(s.slice(k));
    n.replaceWith(...parts);
  }
  links.end(root);
  return root;
}

// engine/public/js/views/chat-search-logic.js
var instant = (date, time, endOf) => {
  const d = new Date(`${date}T${time || "00:00"}`);
  if (!isNaN(d) && endOf)
    time ? d.setTime(+d + (time.length > 5 ? 1000 : 60000)) : d.setDate(d.getDate() + 1);
  return isNaN(d) ? `${date}${time ? "T" + time : ""}` : d.toISOString();
};
function requestOf({ q = "", fromDate = "", fromTime = "", toDate = "", toTime = "" }) {
  const word = String(q).trim();
  const from = fromDate ? instant(fromDate, fromTime) : "";
  const to = toDate ? instant(toDate, toTime, true) : "";
  if (!word && !from && !to)
    return null;
  return { ...word ? { q: word } : {}, ...from ? { from } : {}, ...to ? { to } : {} };
}
function partsOf(snippet, marks) {
  const s = String(snippet ?? "");
  const rs = [...marks ?? []].filter((m) => Array.isArray(m) && Number.isInteger(m[0]) && Number.isInteger(m[1])).map(([a, b]) => [Math.max(0, a), Math.min(s.length, b)]).filter(([a, b]) => a < b).sort((x, y) => x[0] - y[0]);
  const out = [];
  let at = 0;
  for (const [a, b] of rs) {
    const from = Math.max(a, at);
    if (from >= b)
      continue;
    if (from > at)
      out.push({ text: s.slice(at, from), hit: false });
    out.push({ text: s.slice(from, b), hit: true });
    at = b;
  }
  if (at < s.length)
    out.push({ text: s.slice(at), hit: false });
  return out;
}
var countText = (r) => r.capped ? `新しい ${r.items.length} 件（全 ${r.total} 件）` : `${r.total} 件`;

// engine/public/js/views/chat-search.js
var whenText = (ts) => (new Date(ts).getFullYear() === new Date().getFullYear() ? "" : new Date(ts).getFullYear() + "/") + when(ts);
var DELAY = 300;
var WAITING = "探しています…";
var seq = 0;
function chatSearch({ jump }) {
  const input = (type, label, cls = "") => h("input", { type, class: `cs-in ${cls}`.trim(), "aria-label": label, title: label });
  const q = h("input", { type: "search", class: "cs-in cs-q", "aria-label": "検索", autocomplete: "off", enterkeyhint: "search" });
  const fromDate = input("date", "開始の日");
  const fromTime = input("time", "開始の時刻", "cs-time");
  const toDate = input("date", "終了の日");
  const toTime = input("time", "終了の時刻", "cs-time");
  fromTime.disabled = toTime.disabled = true;
  const status = div("cs-status");
  const list = div("cs-list");
  let timer = 0;
  function run() {
    clearTimeout(timer);
    const req = requestOf({ q: q.value, fromDate: fromDate.value, fromTime: fromTime.value, toDate: toDate.value, toTime: toTime.value });
    seq++;
    status.className = "cs-status";
    if (!req)
      return status.replaceChildren(), list.replaceChildren();
    if (!send({ type: "chatSearch", seq, ...req }))
      return show({ error: "つながっていません" });
    status.textContent = WAITING;
  }
  const later = () => (clearTimeout(timer), timer = setTimeout(run, DELAY));
  function show(r) {
    status.className = `cs-status${r.error ? " err" : ""}`;
    if (r.error)
      return status.replaceChildren(r.error), list.replaceChildren();
    status.textContent = r.items.length ? countText(r) : "見つかりませんでした";
    list.replaceChildren(...r.items.map((it) => h("button", { type: "button", class: "cs-hit", data: { id: it.id }, onclick: () => (dlg.close(), jump(it.id, Infinity)) }, h("span", { class: "cs-top" }, h("b", { text: it.by === "user" ? "あなた" : "秘書" }), h("time", { text: whenText(it.ts) })), h("span", { class: "cs-text" }, ...partsOf(it.snippet, it.marks).map((p) => p.hit ? h("mark", { text: p.text }) : p.text)))));
    list.scrollTop = 0;
  }
  on("chatSearch", (m) => m.seq === seq && show(m));
  on("@close", () => status.textContent === WAITING && show({ error: "つながっていません" }));
  on("@open", () => dlg.open && run());
  q.addEventListener("input", later);
  for (const [d, t] of [[fromDate, fromTime], [toDate, toTime]]) {
    d.addEventListener("change", () => (t.disabled = !d.value, d.value || (t.value = ""), run()));
    t.addEventListener("change", run);
  }
  const form = h("form", { class: "cs-form", onsubmit: (e) => (e.preventDefault(), run()) }, h("div", { class: "cs-head" }, q, iconBtn("close", "閉じる", () => dlg.close())), h("div", { class: "cs-when" }, fromDate, fromTime, h("span", { class: "cs-to", text: "〜" }), toDate, toTime));
  const dlg = h("dialog", { class: "chat-search", "aria-label": "チャットを検索" }, form, status, list);
  document.body.append(dlg);
  function open() {
    if (!dlg.open)
      dlg.showModal();
    q.focus();
    q.select();
  }
  return iconBtn("search", "チャットを検索", open);
}

// engine/public/js/views/turns.js
var TURN_LABELS = { you: "あなたの番", waiting: "人待ち", working: "秘書が対応中" };

// engine/public/js/views/todo-tags.js
var turnOf = (t) => TURN_LABELS[t.turn] ? t.turn : "odd";
var hrefOf = (t) => `#/todo/${encodeURIComponent(t.id)}`;
var label = (t) => TURN_LABELS[t.turn] ?? (t.turn ? `区分がおかしい（${t.turn}）` : "");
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

// engine/public/js/views/talk.js
var PAGE = 50;
var SEEK_MAX = 10;
var SETTLE = 150;
var KEY4 = "chat";
var inflightStore = webStore(sessionStorage);
try {
  inflightAdopt(webStore(localStorage), inflightStore);
} catch {}
var imgSize;
try {
  imgSize = imgSizes(webStore(localStorage, "imgsize."));
} catch {
  imgSize = imgSizes({ get: () => {
    return;
  }, set: () => false });
}
var inflightImages = new Map;
var T = {
  items: [],
  hasMore: false,
  loaded: false,
  pendingBefore: null,
  asked: false,
  focus: null,
  seek: 0,
  reach: 0,
  sig: "",
  topSig: "",
  shown: false,
  unread: null,
  line: "",
  sent: "",
  intent: BOTTOM,
  uiRef: null
};
var searchBtn = chatSearch({ jump: (id, reach) => jump(id, reach) });
var gate = userGate(() => Date.now(), SETTLE);
var itemsEl = div("items");
var topBox = div("talk-top");
var OWN_HOLD = !globalThis.CSS?.supports?.("overflow-anchor", "auto");
var logEl = h("div", { class: `log${OWN_HOLD ? " own-hold" : ""}`, "aria-live": "polite" }, topBox, itemsEl);
var latestBtn = h("button", { type: "button", class: "latest-btn", hidden: true, onclick: toBottom }, h("span", { html: icon("down") }), h("span", { text: "最新へ" }));
var roBanner = div("banner", "いまは読み取り専用です（書き込めません）");
roBanner.hidden = true;
var shownReply = "";
var comp = composer({
  placeholder: "メッセージ（Ctrl+Enter で送る）",
  onSend: (text, images, replyTo) => doSend(text, images, replyTo),
  onReply: (id) => showReply(id)
});
comp.setKey(KEY4);
var root = h("div", { class: "chat talk" }, roBanner, h("div", { class: "log-wrap" }, logEl, latestBtn), comp.el);
function show(route, ui) {
  T.uiRef = ui;
  if (!T.shown)
    T.unread = { seek: 0, move: !route.focus };
  T.shown = true;
  ui.setHead({ title: "チャット", actions: [searchBtn] });
  ui.view.replaceChildren(root);
  requestAnimationFrame(comp.fit);
  T.focus = route.focus || null;
  T.seek = 0;
  T.reach = 0;
  T.win = haveLatestWindow(T.loaded, S.connected);
  T.inChat = false;
  intend({ type: "open" });
  if (!T.loaded)
    ask();
  render(true);
  if (T.focus)
    seekOn();
  openUnread();
}
function refresh(what) {
  if (what === "desk" || what === "conn" || what === "refs")
    render(false);
  if (what === "desk")
    openUnread();
}
function leave() {
  T.focus = null;
  T.shown = false;
  clearTimeout(seenTimer);
}
function ask() {
  T.asked = true;
  if (!S.connected)
    return;
  send({ type: "chatRange", before: null, limit: PAGE });
}
on("@open", () => {
  if (T.asked || inflightRetry(inflightStore, inflightImages).length)
    ask();
  for (const f of inflightResend(inflightStore, inflightImages))
    send(chatSendMsg(f));
});
on("@close", () => {
  T.pendingBefore = null;
  renderTop();
  resume();
});
function more() {
  if (!T.hasMore || T.pendingBefore !== null || !T.items.length)
    return false;
  const before = T.items[0].id;
  if (!send({ type: "chatRange", before, limit: PAGE }))
    return false;
  T.pendingBefore = before;
  renderTop();
  return true;
}
on("chat", (m) => {
  const r = applyReply({ items: T.items, hasMore: T.hasMore, pendingBefore: T.pendingBefore }, m);
  if (r.kind === "drop")
    return;
  const keep = (x) => (T.items = x.items, T.hasMore = x.hasMore, T.pendingBefore = x.pendingBefore);
  if (r.kind === "older") {
    const anchor = logEl.scrollHeight - logEl.scrollTop;
    keep(r);
    render(false, anchor);
    seekOn();
    openUnread();
    return;
  }
  const back = inflightSettle(inflightStore, inflightImages, Array.isArray(m.items) ? m.items : []);
  const first = !T.loaded;
  T.win = true;
  keep(r);
  if (r.replaced)
    intend({ type: "latest" });
  T.loaded = true;
  for (const f of back)
    f.todo ? restoreTodo(f.todo, f.text, []) : comp.stash(KEY4, f.text, [], f.replyTo);
  if (back.length)
    toast("画像つきの送信が届いていませんでした。文を書く欄に戻しました（画像は付け直してください）");
  render(first, first ? 0 : null);
  if (T.focus)
    seekOn();
  if (T.unread)
    T.unread.wait = false;
  openUnread();
});
on("chatItem", (m) => {
  if (!m.item)
    return;
  const own = inflightHas(inflightStore, m.item.nonce);
  if (m.item.nonce)
    inflightDrop(inflightStore, inflightImages, m.item.nonce);
  if (!T.loaded)
    return;
  const a = acceptItem(T.items, m.item);
  if (!a.kept)
    return;
  T.items = a.items;
  openBandsAt(T.items.findIndex((x) => x.id === m.item.id));
  intend({ type: "item", own });
  render(false);
  if (T.focus)
    seekOn();
});
on("chatAck", (m) => {
  const back = inflightAck(inflightStore, inflightImages, m);
  if (back) {
    const p = failPlan(back);
    if (p.to === "todo")
      restoreTodo(p.todo, back.text, back.images);
    else
      comp.stash(KEY4, back.text, back.images, p.replyTo);
    toast(p.toast);
  } else if (m.error)
    toast(`送れませんでした：${String(m.error)}`);
  render(false);
});
function doSend(text, images, replyTo) {
  const r = submitChat({ st: inflightStore, mem: inflightImages, readOnly: !!S.desk?.readOnly, text, replyTo, images, send });
  if (!r.ok)
    return toast(whyText(r.why)), false;
  intend({ type: "send" });
  gate.placed();
  render(false);
  apply();
  return true;
}
function headOf(id) {
  const m = T.items.find((x) => x.id === id);
  return m ? quoteHead(m.text) : "";
}
function showReply(id) {
  const sig = id ? `${id} ${headOf(id)}` : "";
  if (sig === shownReply)
    return;
  shownReply = sig;
  comp.top.hidden = !id;
  comp.top.replaceChildren(...id ? [h("div", { class: "quote-bar" }, h("span", { class: "q-id", text: id }), h("span", { class: "q-head", text: headOf(id) }), h("button", { type: "button", class: "q-x", title: "外す", "aria-label": "外す", text: "×", onclick: () => (comp.setReply(null), comp.focus()) }))] : []);
}
var quoteRef = (id) => h("a", { class: "quote-ref", href: `#/chat/${id}` }, h("span", { class: "q-id", text: id }), h("span", { class: "q-head", text: headOf(id) }));
function sendTodo(id, text, images) {
  const r = submitChat({ st: inflightStore, mem: inflightImages, readOnly: !!S.desk?.readOnly, text, todo: id, images, send });
  if (!r.ok)
    return toast(whyText(r.why)), false;
  return true;
}
var pendingFor = (id) => inflightRetry(inflightStore, inflightImages).filter((f) => f.todo === id);
var restoreTodo = (id, text, images) => comp.stash(`todo.${id}`, text, images);
var bindTodo = ({ restore }) => restoreTodo = restore;
var fromBottom = () => logEl.scrollHeight - logEl.scrollTop - logEl.clientHeight;
var nearBottom = () => fromBottom() < 140;
var tagTodo = (id) => listedTodo(S.desk, id) ?? pullTodo(S.desk, oldRefs, id) ?? { id };
var pendingChat = () => inflightRetry(inflightStore, inflightImages).filter((f) => !f.todo);
var bandFolded = (id) => !fold.get(bandFoldKey(id), true);
function bandsOf(items) {
  const layout = bandLayout(items);
  return { layout, plan: bandRuns(items, layout.cols, dayKey, bandFolded) };
}
function foldBand(id, folded) {
  fold.set(bandFoldKey(id), !folded, true);
  render(true);
}
function foldAllBands() {
  if (!rail?.plan.runs.length)
    return;
  const open = anyOpen(rail.plan);
  for (const r of rail.plan.runs)
    fold.set(bandFoldKey(r.id), !open, true);
  render(true);
}
function openBandsAt(at) {
  if (at < 0)
    return false;
  let changed = false;
  for (const id of bandsAt(bandsOf(T.items).plan, at)) {
    if (!bandFolded(id))
      continue;
    fold.set(bandFoldKey(id), true, true);
    changed = true;
  }
  return changed;
}
document.addEventListener("keydown", (e) => {
  if (!T.shown || document.body.classList.contains("dlg-open"))
    return;
  if (e.target.closest?.("input, textarea, [contenteditable]"))
    return;
  if (!bandKeyMatches(store.get("band.key", DEFAULT_BAND_KEY), e))
    return;
  e.preventDefault();
  foldAllBands();
});
function sigOf() {
  const tg = T.items.map((m) => [...m.todos ?? [], ...[fromTodoOf(m)].filter(Boolean)].map(tagTodo).map((t) => `${t.id}${t.turn}${t.title}${t.doneAt ?? ""}`).join(","));
  return [T.items.length, T.items.at(-1)?.id, T.loaded, S.connected, !!S.desk?.readOnly, T.line, pendingChat().map((f) => f.nonce), tg.join("|"), refSig(S.desk)].join("\x01");
}
function renderTop() {
  const ro = !!S.desk?.readOnly;
  const sig = [ro, T.hasMore, T.pendingBefore !== null].join("\x01");
  if (sig === T.topSig)
    return;
  T.topSig = sig;
  roBanner.hidden = !ro;
  comp.el.hidden = ro;
  topBox.replaceChildren(...T.hasMore || T.pendingBefore !== null ? [T.pendingBefore !== null ? h("div", { class: "loader" }) : btn("古いメッセージを読む", () => more(), "sm")] : []);
}
var bodies = new Map;
function bodyOf(m, mine, used) {
  const text = String(m.text ?? "");
  const key = bodyKey(m, text, S.desk);
  let body = bodies.get(key);
  if (!body) {
    body = mine ? userBubble(text, true) : mdDiv(text, "post-body bubble-sec");
    body.classList.add("msg-body");
    for (const im of body.querySelectorAll("img"))
      imgReserve(imgSize, im, im.closest(".bubble-imgs") ? BUBBLE_IMG_MAX_H : Infinity);
  }
  used.set(key, body);
  return linkRefs(body);
}
function render(force, anchor = null) {
  showReply(comp.reply);
  renderTop();
  const sig = sigOf();
  if (!force && sig === T.sig)
    return;
  T.sig = sig;
  const used = new Map;
  const out = [];
  if (!T.loaded)
    out.push(div("empty", S.connected ? "読み込み中…" : "つながるのを待っています…"));
  else if (!T.items.length)
    out.push(div("empty", "まだメッセージはありません。下から秘書に書けます。"));
  const { layout, plan } = bandsOf(T.items);
  const answered = answeredIds(T.items, pendingChat().map((f) => f.replyTo));
  const msgEls = T.items.map((m, i) => msgEl(m, layout, plan, i, bodyOf(m, m.by === "user", used), answered));
  const withLine = (el, i) => T.items[i].id === T.line ? [h("div", { class: "unread-line", role: "separator", "aria-label": "ここから未読" }), el] : [el];
  for (const g of dayGroups(T.items, dayKey))
    out.push(h("section", { class: "day" }, h("div", { class: "day-head", text: dueText(g.key) }), ...msgEls.slice(g.from, g.to).flatMap((el, k) => withLine(el, g.from + k))));
  for (const f of pendingChat())
    out.push(pendingEl(f));
  bodies = used;
  const rails = plan.runs.map((r) => railEl(r, tagTodo(r.id), { onToggle: foldBand }));
  rail = { plan, msgEls, rails };
  itemsEl.replaceChildren(...out, ...rails);
  layRails();
  apply({ anchor });
}
var rail = null;
function layRails() {
  if (!rail)
    return;
  const row = parseFloat(getComputedStyle(itemsEl).getPropertyValue("--row")) || 24;
  const boxes = rail.msgEls.map((el) => ({ top: el.offsetTop, bottom: el.offsetTop + el.offsetHeight }));
  rail.plan.runs.forEach((r, k) => {
    const b = railBox(r, boxes, row, rail.plan);
    const el = rail.rails[k];
    el.style.top = `${b.top}px`;
    el.style.height = `${b.height}px`;
  });
}
var intend = (ev) => T.intent = nextIntent(T.intent, ev);
var expectTop = null;
var hold = null;
var logTop = () => logEl.getBoundingClientRect().top;
function pickHold() {
  const els = itemsEl.querySelectorAll(".msg[data-id]");
  hold = pickAnchor(els.length, (i) => {
    const r = els[i].getBoundingClientRect();
    return { id: els[i].dataset.id, top: r.top, bottom: r.bottom };
  }, logTop(), logEl.scrollTop);
}
function holdScroll(top) {
  if (!OWN_HOLD || T.intent !== FREE)
    return void (hold = null);
  if (!hold)
    return pickHold();
  const s = shiftAnchor(hold, top, logEl.clientHeight);
  if (s.repick)
    pickHold();
  else
    hold = s.anchor;
}
function apply({ anchor = null } = {}) {
  const el = T.intent && typeof T.intent === "object" ? document.getElementById(`msg-${T.intent.msg}`) : null;
  const active = gate.active();
  const act = planPlace(T.intent, { userActive: active, hasTarget: !!el, anchored: anchor !== null });
  const before = logEl.scrollTop;
  if (act === "bottom")
    logEl.scrollTop = logEl.scrollHeight;
  else if (act === "target") {
    const r = el.getBoundingClientRect();
    const l = logEl.getBoundingClientRect();
    logEl.scrollTop += r.top + r.height / 2 - (l.top + l.height / 2);
  } else if (act === "top") {
    const prev = el.previousElementSibling;
    const ref = prev?.classList.contains("unread-line") ? prev : el;
    const cs = getComputedStyle(itemsEl);
    const stuck = stickyTop(rail?.plan.runs ?? [], T.items.findIndex((m) => m.id === T.intent.msg), parseFloat(cs.getPropertyValue("--day-h")) || 26, parseFloat(cs.getPropertyValue("--row")) || 24);
    logEl.scrollTop += ref.getBoundingClientRect().top - (logEl.getBoundingClientRect().top + stuck + 4);
  } else if (act === "keep") {
    if (anchor !== null)
      logEl.scrollTop = logEl.scrollHeight - anchor;
    else if (OWN_HOLD && T.intent === FREE && hold) {
      const m = document.getElementById(`msg-${hold.id}`);
      const d = m ? anchorDelta(m.getBoundingClientRect().top, logTop(), hold.off) : 0;
      if (Math.abs(d) >= 0.5)
        logEl.scrollTop += d;
    }
  }
  if (logEl.scrollTop !== before)
    expectTop = logEl.scrollTop;
  if (act !== "none" && !active)
    gate.placed();
  if (OWN_HOLD && T.intent === FREE)
    pickHold();
  else
    hold = null;
  updateLatest();
  markSeen();
}
function settle() {
  apply();
  if (gate.active())
    afterUser();
}
function toBottom() {
  intend({ type: "latest" });
  gate.placed();
  apply();
}
function updateLatest() {
  latestBtn.hidden = nearBottom();
}
logEl.addEventListener("scroll", () => {
  const top = logEl.scrollTop;
  const user = isUserScroll({ active: gate.scroll(), top, expectTop });
  expectTop = top;
  intend({ type: "scroll", user, fromBottom: fromBottom() });
  holdScroll(top);
  updateLatest();
  markSeen();
  if (logEl.scrollTop < 80 && T.hasMore && T.pendingBefore === null && T.loaded)
    more();
}, { passive: true });
var settleTimer = 0;
var afterUser = () => {
  clearTimeout(settleTimer);
  settleTimer = setTimeout(() => gate.active() ? afterUser() : (apply(), updateLatest()), SETTLE + 20);
};
for (const [type, fn] of Object.entries(gestureEvents(gate, afterUser)))
  logEl.addEventListener(type, fn, { passive: true });
logEl.addEventListener("pointerdown", (e) => e.pointerType === "mouse" && gate.hold());
document.addEventListener("pointerup", (e) => e.pointerType === "mouse" && (gate.release(), afterUser()));
logEl.addEventListener("wheel", () => (gate.poke(), afterUser()), { passive: true });
document.addEventListener("keydown", (e) => {
  if (/^(PageUp|PageDown|Home|End|Arrow(Up|Down)| )$/.test(e.key) && !e.target.closest?.("input, textarea, [contenteditable]"))
    gate.poke(), afterUser();
});
var sizeWatch = new ResizeObserver(() => (layRails(), apply(), updateLatest()));
sizeWatch.observe(itemsEl);
sizeWatch.observe(logEl);
sizeWatch.observe(topBox);
itemsEl.addEventListener("load", (e) => e.target.tagName === "IMG" && imgRemember(imgSize, e.target), true);
itemsEl.addEventListener("error", (e) => e.target.tagName === "IMG" && imgFail(imgSize, e.target), true);
var READ_WAIT = 400;
var seenTimer = 0;
var readPos = () => [S.desk?.chatRead, T.sent].reduce((a, b) => numOf(b) > numOf(a) ? b : a, "");
function markSeen() {
  clearTimeout(seenTimer);
  if (T.shown)
    seenTimer = setTimeout(markNow, READ_WAIT);
}
var COARSE = matchMedia("(pointer: coarse)").matches;
function markNow() {
  if (!canMark({ shown: T.shown, deciding: !!T.unread, loaded: T.loaded, desk: !!S.desk, visible: document.visibilityState === "visible", focused: document.hasFocus() || COARSE, dialog: document.body.classList.contains("dlg-open"), height: logEl.clientHeight }))
    return;
  const l = logEl.getBoundingClientRect();
  const rows = [...itemsEl.querySelectorAll(".msg[data-id]")].map((el) => ({ id: el.dataset.id, bottom: el.getBoundingClientRect().bottom }));
  const id = readAdvance(newestSeen(rows, l.top, l.bottom), S.desk.chatRead, T.sent);
  if (id && send({ type: "chatRead", id }))
    T.sent = id;
}
function resume() {
  if (!T.shown || !T.loaded || T.unread?.wait)
    return;
  T.unread = resumeUnread(T.unread, T.intent === BOTTOM);
  clearTimeout(seenTimer);
  ask();
}
document.addEventListener("visibilitychange", () => document.visibilityState === "visible" ? (resume(), markSeen()) : clearTimeout(seenTimer));
window.addEventListener("focus", () => (resume(), markSeen()));
new MutationObserver(markSeen).observe(document.body, { attributes: true, attributeFilter: ["class"] });
function openUnread() {
  const u = T.unread;
  if (!u || !T.loaded || !S.desk)
    return;
  const p = unreadPlan({ items: T.items, hasMore: T.hasMore, readId: readPos(), seek: u.seek, max: SEEK_MAX, wait: u.wait });
  if (p.kind === "wait")
    return;
  if (p.kind === "older")
    return void (more() && u.seek++);
  T.unread = null;
  T.line = p.id ?? "";
  if (p.id && u.move && T.intent === BOTTOM && !T.focus)
    intend({ type: "seek", id: p.id, top: true });
  render(false);
  apply();
}
function msgRow({ mine, av = null, reply = null, from = null, body, meta, cls = "", attrs = {} }) {
  return h("div", { class: `msg ${mine ? "me" : "sec"} ${cls}`.trim(), ...attrs }, mine ? null : av, h("div", { class: "msg-main" }, reply, h("div", { class: "msg-card" }, from, body), h("div", { class: "msg-meta" }, ...meta)));
}
function suggestionsEl(m, list, off) {
  return h("div", { class: "sugg-row" }, ...list.map((s) => h("button", {
    type: "button",
    class: "sugg",
    text: s,
    disabled: off,
    title: off ? "このメッセージには返事を送っています" : "この文面で返信（このメッセージを引用）",
    onclick: () => doSend(s, [], m.id)
  })));
}
function msgEl(m, layout, plan, at, body, answered) {
  const mine = m.by === "user";
  const src = fromTodoOf(m);
  const tg = bandOf(m, { todos: (m.todos ?? []).map(tagTodo), cols: layout.cols[at], lead: plan.lead[at], ends: plan.ends[at] });
  const sugg = !mine && Array.isArray(m.suggestions) ? m.suggestions : [];
  return msgRow({
    mine,
    av: h("span", { class: "msg-av", html: avatar(SECRETARY, "秘書", "sm") }),
    body: sugg.length ? [body, suggestionsEl(m, sugg, answered.has(m.id))] : body,
    reply: m.replyTo ? quoteRef(m.replyTo) : null,
    from: fromBoxOf(plan, at, src, tagTodo(src)),
    meta: [
      h("b", { class: "msg-name", text: mine ? "あなた" : "秘書" }),
      h("a", { class: "msg-id", href: `#/chat/${m.id}`, title: "このメッセージへのリンク", text: m.id }),
      h("time", { text: hhmm(m.ts), title: new Date(m.ts).toLocaleString("ja-JP") }),
      h("button", { type: "button", class: "msg-quote", text: "引用", onclick: () => (comp.setReply(m.id), comp.focus()) })
    ],
    cls: `${m.urgent ? "urgent " : ""}${tg.cls}`,
    attrs: { id: `msg-${m.id}`, data: { id: m.id, by: m.by }, style: tg.style }
  });
}
function pendingEl(f) {
  return msgRow({ mine: true, reply: f.replyTo ? quoteRef(f.replyTo) : null, body: userBubble(f.text, false), meta: [h("time", { text: hhmm(f.ts) }), h("span", { class: "msg-id", text: "送信中…" })], cls: "pending" });
}
function jump(id, reach = 0) {
  gate.placed();
  T.focus = id;
  T.seek = 0;
  T.reach = reach;
  T.win = haveLatestWindow(T.loaded, S.connected);
  T.inChat = true;
  seekOn();
}
function seekOn() {
  if (!T.focus)
    return;
  const id = T.focus;
  const p = seekPlan(seekStep({ id, items: T.items, hasMore: T.hasMore, seek: T.seek, max: Math.max(SEEK_MAX, T.reach), win: T.win }), { inChat: T.inChat });
  if (p.flash)
    return flashAt(id);
  if (p.clear)
    T.focus = null;
  if (p.event)
    intend({ type: p.event, id, fromBottom: fromBottom() });
  if (p.more && more())
    T.seek++;
  if (p.toast)
    toast(p.why === "none" ? "そのメッセージは見つかりませんでした" : `古いメッセージは ${SEEK_MAX * PAGE} 件までしか探せません。そのメッセージは開けませんでした`);
  if (p.place)
    settle();
}
function flashAt(id) {
  if (openBandsAt(T.items.findIndex((m) => m.id === id)))
    render(true);
  intend({ type: "jump", id });
  settle();
  const el = document.getElementById(`msg-${id}`);
  el.classList.remove("flash");
  el.offsetWidth;
  el.classList.add("flash");
  T.focus = null;
}
export {
  bindTodo,
  jump,
  leave,
  msgRow,
  pendingFor,
  quoteRef,
  refresh,
  sendTodo,
  show
};
