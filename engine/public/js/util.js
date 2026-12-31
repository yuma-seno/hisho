// 小物：要素づくり・アイコン・文字の整え・時刻・端末の控え・知らせ

export const $ = (id) => document.getElementById(id);
export const SECRETARY = "secretary";

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
// 一覧の 1 行には Markdown の記号を出さない
export const plain = (t) => String(t ?? "").replace(/[`*_#>|]+/g, "").replace(/\s+/g, " ").trim();

// 要素を作る。attrs の class・text・html・on〇〇（イベント）・data（dataset）以外は属性として付ける。children は要素か文字
export function h(tag, attrs = {}, ...children) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === "class") e.className = v;
    else if (k === "text") e.textContent = v;
    else if (k === "html") e.innerHTML = v;
    else if (k === "data") Object.assign(e.dataset, v);
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat()) if (c !== null && c !== undefined && c !== false) e.append(c);
  return e;
}
export const div = (cls, text) => h("div", { class: cls, text });
// 一覧の箱（TODO・更新で共通）。中は表の行で、左に ID か時刻、まん中に題名、右に例外だけを置く
export const listBox = (rows) => h("div", { class: "list-box" }, ...rows);

const ICONS = {
  flow: '<rect x="3" y="4" width="7" height="6" rx="1.5"/><rect x="14" y="14" width="7" height="6" rx="1.5"/><path d="M10 7h4a3 3 0 0 1 3 3v4"/>',
  todo: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="m3.5 6 1.5 1.5L7.5 5M3.5 12l1.5 1.5L7.5 11M3.5 18l1.5 1.5L7.5 17"/>',
  changes: '<path d="M4 12a8 8 0 1 0 2.3-5.7"/><path d="M4 4v4h4"/><path d="M12 8v4l3 2"/>',
  agents: '<circle cx="9" cy="9" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="10" r="2.4"/><path d="M15.5 14.6A4.5 4.5 0 0 1 21 19"/>',
  settings: '<path d="M4 6H12.8M17.2 6H20"/><circle cx="15" cy="6" r="2.2"/><path d="M4 12H6.3M10.7 12H20"/><circle cx="8.5" cy="12" r="2.2"/><path d="M4 18H11.3M15.7 18H20"/><circle cx="13.5" cy="18" r="2.2"/>', // つまみ（横 3 本の線に丸いつまみ）
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  "bell-off": '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/><path d="M4 4l16 16"/>',
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="M20.5 16l-5-5-8 8.5"/>',
  copy: '<rect x="9" y="9" width="11.5" height="11.5" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
  edit: '<path d="M4 20h4L20 8a2.8 2.8 0 0 0-4-4L4 16v4Z"/><path d="m14.5 5.5 4 4"/>',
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
  compress: '<path d="M9 3v6H3M15 21v-6h6"/>',
  "n-info": '<circle cx="12" cy="12" r="3.2"/>',
  "n-ok": '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  "n-warn": '<rect x="7" y="7" width="10" height="10" rx="1.5"/>',
  "n-err": '<path d="M7 7l10 10M17 7 7 17"/>',
};
export const icon = (name, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] ?? ""}</svg>`;
// アイコンだけのボタン（title と aria-label に説明）
export const iconBtn = (name, tip, onclick, cls = "") => h("button", { type: "button", class: `icon-btn ${cls}`, title: tip, "aria-label": tip, html: icon(name), onclick });
export const btn = (label, onclick, cls = "", ic = "") => h("button", { type: "button", class: `btn ${cls}`, html: `${ic ? icon(ic) : ""}<span>${esc(label)}</span>`, onclick });

// この端末にだけ覚えておくもの（使えなくても動く）
export const store = {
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
      return false; // 入りきらないなど。呼ぶ側が、控えを残せたかで動きを変える
    }
  },
  del(k) {
    try {
      localStorage.removeItem("ws." + k);
    } catch {}
  },
};

// ---------------- 時刻 ----------------

export const pad = (n) => String(n).padStart(2, "0");
export const dayKey = (ts) => {
  const d = new Date(ts);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const WEEK = "日月火水木金土";
export function dayLabel(key) {
  const [y, m, d] = key.split("-").map(Number);
  const base = `${m}月${d}日（${WEEK[new Date(y, m - 1, d).getDay()]}）`;
  if (key === dayKey(Date.now())) return `今日 ${base}`;
  if (key === dayKey(Date.now() - 864e5)) return `昨日 ${base}`;
  return y === new Date().getFullYear() ? base : `${y}年${base}`;
}
// 期限は日付（YYYY-MM-DD）だけを持ち、曜日は見せるときに付ける（11/12（木）。今年でなければ年も：2027/1/4（月））。
// 日付として読めない値（壊れた値）は、そのまま返す（画面は札で「おかしい」と出す）。読めるかはサーバーが決める（lib/core/desk-view.ts の badDue）：ここに規則は持たない
let badDue = new Set();
export const setBadDue = (list) => (badDue = new Set(list ?? []));
export const isDue = (s) => s != null && !badDue.has(String(s));
export function dueText(due, now = new Date()) {
  if (!isDue(due)) return due == null ? due : String(due);
  const [y, m, d] = due.split("-").map(Number);
  return `${y === now.getFullYear() ? "" : y + "/"}${m}/${d}（${"日月火水木金土"[new Date(y, m - 1, d).getDay()]}）`;
}
export const hhmm = (ts) => new Date(ts).toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" });
export const when = (ts) => new Date(ts).toLocaleString("ja-JP", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
// 一覧に出す短い時刻（今・5分・14:05・昨日・11/3）
export function ago(ts) {
  if (!ts) return "";
  const sec = (Date.now() - new Date(ts).getTime()) / 1000;
  if (sec < 60) return "今";
  if (sec < 3600) return `${Math.floor(sec / 60)}分前`;
  const k = dayKey(ts);
  if (k === dayKey(Date.now())) return hhmm(ts);
  if (k === dayKey(Date.now() - 864e5)) return "昨日";
  const d = new Date(ts);
  return d.getFullYear() === new Date().getFullYear() ? `${d.getMonth() + 1}/${d.getDate()}` : `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
}
export function timeEl(ts) {
  return h("time", { text: hhmm(ts), title: new Date(ts).toLocaleString("ja-JP") });
}

// ---------------- 名前ごとの色のアイコン ----------------

function hue(name) {
  let x = 7;
  for (const c of String(name)) x = (x * 31 + c.codePointAt(0)) % 997;
  return x % 12;
}
function initials(name) {
  const s = String(name).replace(/（.*$/, "").replace(/\(.*$/, "");
  const parts = s.split(/[-_\s]+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return s.slice(0, 2).toUpperCase();
}
// name はエージェント名（秘書なら secretary）、label は画面の名前。dot は状態の点（busy・idle・wait・off）
export function avatar(name, label, cls = "", dot = "") {
  const sec = name === SECRETARY;
  const inner = sec ? icon("spark") : esc(initials(label || name));
  return `<span class="avatar ${cls} ${sec ? "special" : `hue-${hue(label || name)}`}">${inner}${dot ? `<span class="st ${dot}"></span>` : ""}</span>`;
}

// ---------------- 知らせ ----------------

let toastTimer;
// action：知らせに付けるボタン { label, run }（押せる間は長めに出す）
export function toast(text, action = null) {
  const t = $("toast");
  t.textContent = text;
  if (action) t.append(h("button", { type: "button", text: action.label, onclick: () => ((t.hidden = true), action.run()) }));
  // 書く欄が出ているときは、その上に出す（欄は文が増えると背が伸びるので、出す時の位置から決める）。なければ style.css の既定の位置。
  // 出ている欄が複数あれば、いちばん上に重なっているもの（あとに作ったもの）。隠れた欄（高さ 0）は選ばない
  const shownBoxes = [...document.querySelectorAll(".composer")].filter((c) => c.getClientRects().length && c.getBoundingClientRect().height > 0);
  const r = shownBoxes.length ? shownBoxes[shownBoxes.length - 1].getBoundingClientRect() : null;
  t.style.bottom = r ? `${Math.round(window.innerHeight - r.top + 10)}px` : "";
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), action ? 7000 : 3500);
}

export async function copyText(text, done) {
  try {
    await navigator.clipboard.writeText(text);
    toast(done);
  } catch {
    prompt("コピーしてください", text);
  }
}

// 古いもの：最後に動いてから 48 時間たったものを、一覧の下に畳んで隠す（表示だけ。状態は変えない。動けば元の場所に戻る）。
// 使うのはエージェントの一覧だけ（チケット・TODO は畳まない。確かめて閉じる・済ませる）。要対応のエージェントは、古くても畳まない（呼ぶ側で除く）
export const isStale = (ts) => !!ts && Date.now() - new Date(ts).getTime() > 48 * 3600e3;
// 開け閉めは、この画面を開いている間だけ覚える（既定は閉じている）
export function oldFold(openSet, key, children, cls = "", title = "古いもの", note = "48 時間 動きがないもの") {
  const d = h("details", { class: `old ${cls}` }, h("summary", { class: "lane-h" }, h("span", { text: title }), h("span", { class: "count", text: String(children.length) }), h("small", { text: note })), ...children);
  d.open = openSet.has(key);
  d.ontoggle = () => (d.open ? openSet.add(key) : openSet.delete(key));
  return d;
}
