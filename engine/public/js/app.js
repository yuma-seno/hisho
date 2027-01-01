// ワークスペースの画面の骨組み：行き先（URL の # 以降）・左の列（PC）と下のタブ（スマホ）・見出し。
// 行き先：#/chat・#/chat/<m の ID>（飛んだら #/chat に戻す）・#/flow[/<ノードの ID>]・#/yours・#/changes[/<ノードの ID>]（仕事の 3 つのタブ。#/todo/<ID>・#/tasks/<ID> は前の版の行き先）・#/agents・#/agents/<名前>・#/retired/<名前>（しまったもの）・#/settings
// 「戻る」はブラウザーの履歴のまま（画面を移るたびに # が変わるので、戻るで前の画面に戻る）
import { connect, on, resumeEvents, revive, send } from "./conn.js";
import { backdropCloses, basePlan, shouldRender } from "./dlg-nav.js";
import { syncPush } from "./push.js";
import { canonical, canonicalFix, chatJumpId, parse } from "./route.js";
import { S, agentOf, agentsInOrder, cardsFor, dotOf, isOldAgent, isPinned, onState } from "./state.js";
import { railUsageBox, usageKey } from "./usage.js";
import { $, avatar, esc, h, icon, store, toast } from "./util.js";
import * as agentsView from "./views/agents.js";
import * as flowView from "./views/flow.js";
import * as chatView from "./views/chat.js";
import * as retiredView from "./views/retired.js";
import * as settingsView from "./views/settings.js";
import * as talkView from "./views/talk.js";

// 左の列・下のタブに並ぶ画面（左の列では、エージェントだけ下の段にする）
const TABS = [
  ["flow", "仕事", "flow", "#/flow"],
  ["talk", "チャット", "chat", "#/chat"],
  ["agents", "エージェント", "agents", "#/agents"],
];
// 画面ごとの受け持ちと、どのタブに属するか。detail は「戻る」のある画面（スマホでは下のタブを隠す）。
// talk は秘書とのチャット、chat はエージェントの会話（前の版からの名前）
const VIEWS = {
  talk: { mod: talkView, tab: "talk" },
  flow: { mod: flowView, tab: "flow" },
  agents: { mod: agentsView, tab: "agents" },
  chat: { mod: chatView, tab: "agents", detail: true },
  retired: { mod: retiredView, tab: "agents", detail: true },
  settings: { mod: settingsView, tab: "", detail: true },
};

// ---------------- 行き先 ----------------


let shown = parse(location.hash); // 出している画面の行き先
let shownHash = ""; // 画面を出したときの URL
let active = null; // 今の画面の受け持ち
let renderedHash = null; // 最後に描いた URL の #（hashchange と popstate の二重の描き直しを避ける）

export function go(hash, replace = false) {
  if (location.hash === hash) return render();
  if (replace) history.replaceState(null, "", hash), render();
  else location.hash = hash;
}

// ---------------- 見出し・画面の入れ物 ----------------

const viewEl = $("view");
let scrollEl = null;
let scrollKey = "";
const scrollPos = {};
const ui = {
  view: viewEl,
  go,
  // 見出し。back は戻る先（スマホで出す。PC でも詳しい画面では出す）
  setHead({ title = "", sub = "", back = null, actions = [] }) {
    $("title").textContent = title;
    $("sub").textContent = sub;
    $("sub").hidden = !sub;
    $("backBtn").hidden = !back;
    $("backBtn").dataset.to = back ?? "";
    $("headActions").replaceChildren(...actions.filter(Boolean));
    document.title = `${title} · ワークスペース`;
    updateTitleCount();
  },
  // 縦に流れる画面の入れ物（画面ごとに、どこまで読んだかを覚える）
  scroll(key) {
    if (scrollKey !== key || !scrollEl?.isConnected) {
      scrollEl = h("div", { class: "scroll" });
      const k = key;
      scrollEl.addEventListener("scroll", () => (scrollPos[k] = scrollEl.scrollTop), { passive: true });
      viewEl.replaceChildren(scrollEl);
      scrollKey = key;
      const top = scrollPos[key] ?? 0;
      requestAnimationFrame(() => scrollEl && (scrollEl.scrollTop = top));
    }
    return scrollEl;
  },
};
// 戻るボタン：この画面の中で移ってきたなら履歴を戻る（読んでいた所に戻る）。通知などから直接開いたなら、親の画面へ移る
let moves = 0;
addEventListener("hashchange", () => moves++);
$("backBtn").onclick = () => (moves > 0 ? history.back() : go($("backBtn").dataset.to || "#/flow", true));

// 画面を出す
function showScreen(r, want) {
  shown = r;
  shownHash = want;
  const v = VIEWS[r.view];
  if (active && active !== v.mod) active.leave?.();
  if (active !== v.mod) (scrollEl = null), (scrollKey = "");
  active = v.mod;
  document.body.classList.toggle("detail", !!v.detail);
  document.body.dataset.view = r.view;
  renderTabs();
  v.mod.show(r, ui);
}

function render() {
  renderNow();
  renderedHash = location.hash;
}
function renderNow() {
  const r = parse(location.hash);
  const want = canonical(r);
  const v = VIEWS[r.view];
  const plan = basePlan(r, want, { sameView: active === v.mod, shownHash });
  const fix = canonicalFix(plan, want); // 行き先の書き方をそろえる（飛ぶ ID は、飛んだあと URL から外す）
  if (location.hash !== fix) history.replaceState(history.state, "", fix);
  // 同じ行き先に戻っただけなら、描き直さない（チャットの読んでいた位置を保つ）
  if (plan.act === "keep") return renderTabs();
  if (plan.act === "jump") return (shownHash = plan.hash), v.mod.jump(r.focus); // チャットが出ているときの #/chat/<ID>：飛ぶだけ
  showScreen(r, plan.hash);
}
for (const type of ["hashchange", "popstate"]) addEventListener(type, () => shouldRender(type, renderedHash, location.hash) && render());
// チャットが出ているとき、チャットの中のメッセージのリンク（#/chat/<ID>）は、ハッシュを変えずにその場で飛ぶ（履歴に同じ #/chat が重ならず、URL に古い ID が残らない）
document.addEventListener("click", (e) => {
  if (active !== talkView || e.defaultPrevented) return;
  const a = e.target.closest?.("a[href]");
  const id = a && chatJumpId(a.getAttribute("href"), e);
  if (!id) return;
  e.preventDefault();
  talkView.jump(id);
});

// ---------------- 左の列（PC）・下のタブ（スマホ） ----------------

// 数えるのは、エージェントの許可の確認の待ちと、チャットの未読（サーバーが数える：既読の位置より新しい、TODO に付いていない秘書の書き込み。TODO に付いたものは TODO の印で見えるので数えない）
const badgeOf = (tab) => {
  if (tab === "agents") return [S.agents.reduce((n, a) => n + (a.pending ?? 0), 0), "alert"];
  if (tab === "talk") return [S.desk?.chatUnread ?? 0, ""];
  return [0, ""];
};
const badge = (n, cls = "") => (n ? `<span class="badge ${cls}">${n > 99 ? "99+" : n}</span>` : "");

// 作った文字列を控えて比べる（innerHTML を読み返すと書き方が変わっていて、毎回作り直してしまうため）
const lastHtml = {};
function setHtml(id, html) {
  if (lastHtml[id] === html) return;
  lastHtml[id] = html;
  $(id).innerHTML = html;
}

function renderTabs() {
  const tab = VIEWS[shown.view]?.tab ?? "";
  const links = TABS.map(([k, label, ic, href]) => {
    const [n, cls] = badgeOf(k);
    return `<a href="${href}" class="tab ${tab === k ? "on" : ""}" data-tab="${k}">${icon(ic)}<span class="tab-label">${label}</span>${badge(n, cls)}</a>`;
  });
  setHtml("tabbar", links.join(""));
  setHtml("railTabs", links.slice(0, -1).join("")); // 左の列のタブは、エージェント以外（エージェントは下の段）
  renderCardsPill();
  renderWork();
  renderPause();
  renderRailSecs(tab);
  renderRailUsage();
  $("railSettings").classList.toggle("on", shown.view === "settings");
  updateTitleCount();
}

// ---------------- 左の列の段（PC）：エージェント ----------------
// 段はアコーディオン。見出しの行を押すとその段の画面へ行き、右端の矢印を押すと開け閉めする。
// 開け閉めはこの端末に覚える（既定は開く）。今いる画面の段は見出しに色を付ける。行は平らな行
const RAIL_SECS = [
  // [段, 名前, アイコン, 画面]
  ["agents", "エージェント", "agents", "#/agents"],
];
const railOpen = { agents: true, ...store.get("rail.open", {}) };
// 段ひとつ。body は開いているときだけ呼ぶ
function railSec(k, label, ic, href, on, body, bd = "") {
  const open = !!railOpen[k];
  // 矢印は行のリンクの外に置く。リンクの中に入れると、開け閉めのつもりで画面へ飛ぶ
  const fold = `<a href="${href}" class="tab rail-fold">${icon(ic)}<span class="tab-label">${label}</span>${bd}</a>`;
  const chev = `<button type="button" class="rail-chev-btn" data-sec="${k}" aria-expanded="${open}" title="${open ? "畳む" : "開く"}" aria-label="${open ? "畳む" : "開く"}">${icon("chevron", "rail-chev")}</button>`;
  return `<section class="rail-sec"><div class="rail-head ${on ? "on" : ""}">${fold}${chev}</div>${open ? `<div class="rail-body">${body()}</div>` : ""}</section>`;
}
// エージェント：全部。秘書を上に固定し、あなたの返事を待っているもの、最近動いた順（狭い列なので、エージェントの画面と違って PJ では分けない）。
// 48 時間動いていないものは「古いもの」に、しまったものは「しまったもの」に畳む
function railAgents() {
  const cur = shown.view === "chat" || shown.view === "retired" ? shown.name : "";
  const row = (a) =>
    `<a href="#/agents/${encodeURIComponent(a.name)}" class="rail-agent ${a.name === cur ? "on" : ""}" title="${esc(a.purpose || "")}">${avatar(a.name, a.label, "sm", dotOf(a))}<span class="rail-agent-name">${esc(a.label)}</span>${badge(cardsFor(a.name).length || a.pending || 0, "alert")}</a>`;
  const all = agentsInOrder();
  const rest = all.filter((a) => !isPinned(a));
  const old = rest.filter(isOldAgent);
  const live = [...all.filter(isPinned), ...rest.filter((a) => dotOf(a) === "wait"), ...rest.filter((a) => dotOf(a) !== "wait" && !old.includes(a))];
  const fold = (k, title, rows) => (rows.length ? `<details class="rail-old" data-k="${k}" ${railFoldOpen.has(k) ? "open" : ""}><summary>${title} ${rows.length}</summary>${rows.join("")}</details>` : "");
  const retRow = (a) =>
    `<a href="#/retired/${encodeURIComponent(a.name)}" class="rail-agent ret ${a.name === cur ? "on" : ""}" title="${esc(a.purpose || "")}">${avatar(a.name, a.label, "sm")}<span class="rail-agent-name">${esc(a.label)}</span></a>`;
  return live.map(row).join("") + fold("old", "古いもの", old.map(row)) + fold("retired", "しまったもの", S.retired.map(retRow));
}
const RAIL_BODY = { agents: railAgents };
function renderRailSecs(tab) {
  const html = RAIL_SECS.map(([k, label, ic, href]) => {
    const [n, cls] = badgeOf(k);
    return railSec(k, label, ic, href, tab === k, RAIL_BODY[k], badge(n, cls));
  }).join("");
  setHtml("railSecs", html);
}
const toggleRail = (e) => {
  const b = e.target.closest(".rail-chev-btn");
  if (!b) return;
  railOpen[b.dataset.sec] = !railOpen[b.dataset.sec];
  store.set("rail.open", railOpen);
  renderTabs();
};
$("railSecs").addEventListener("click", toggleRail);
// 左の列の「古いもの」（48 時間動いていないエージェント）・「しまったもの」の開け閉め。この画面を開いている間だけ覚える
const railFoldOpen = new Set();
$("railSecs").addEventListener("toggle", (e) => e.target.classList?.contains("rail-old") && (e.target.open ? railFoldOpen.add(e.target.dataset.k) : railFoldOpen.delete(e.target.dataset.k)), true);
// 左の列の幅（PC）。右端の境目をドラッグか左右の矢印キーで変え（240〜480px）、ダブルクリックで既定（288px）に戻す。この端末に覚える
const RAIL_W = { min: 240, max: 480, def: 288, step: 16 };
const railGrip = $("railResize");
function setRailW(w, save) {
  w = Math.round(Math.min(RAIL_W.max, Math.max(RAIL_W.min, w)));
  document.documentElement.style.setProperty("--rail-w", `${w}px`);
  railGrip.setAttribute("aria-valuenow", w);
  if (save) store.set("rail.w", w);
}
setRailW(store.get("rail.w", RAIL_W.def));
railGrip.addEventListener("pointerdown", (e) => {
  if (e.button !== 0) return;
  e.preventDefault();
  const x0 = e.clientX;
  const w0 = $("rail").getBoundingClientRect().width;
  railGrip.setPointerCapture(e.pointerId);
  document.body.classList.add("rail-resizing");
  let w = w0;
  const move = (ev) => setRailW((w = w0 + ev.clientX - x0));
  const up = () => {
    railGrip.removeEventListener("pointermove", move);
    railGrip.removeEventListener("pointerup", up);
    railGrip.removeEventListener("pointercancel", up);
    document.body.classList.remove("rail-resizing");
    setRailW(w, true); // 取り消されたとき（pointercancel）は座標が当てにならないので、最後に動かした幅で
  };
  railGrip.addEventListener("pointermove", move);
  railGrip.addEventListener("pointerup", up);
  railGrip.addEventListener("pointercancel", up);
});
railGrip.addEventListener("dblclick", () => setRailW(RAIL_W.def, true));
railGrip.addEventListener("keydown", (e) => {
  const d = { ArrowLeft: -RAIL_W.step, ArrowRight: RAIL_W.step }[e.key];
  if (!d) return;
  e.preventDefault();
  setRailW(Number(railGrip.getAttribute("aria-valuenow")) + d, true);
});
// 左の列の下の使用量（PC）。中身が変わったときだけ作り直す（開いた「くわしく」を閉じないように）
let railUsageKey = "";
function renderRailUsage() {
  const k = usageKey();
  if (k === railUsageKey) return;
  railUsageKey = k;
  $("railUsage").replaceChildren(railUsageBox());
}

// 許可のカード（返事を待つ間は会話が止まり、10 分で断られる）が出ていれば、どの画面でも見出しに出す。見ている会話のカードは、その会話の中に出ているので除く
function renderCardsPill() {
  const here = shown.view === "chat" ? shown.name : shown.view === "talk" ? "secretary" : "";
  const waiting = [...S.cards.values()].filter((c) => c.agent !== here);
  const pill = $("cardsPill");
  pill.hidden = !waiting.length;
  if (!waiting.length) return;
  const who = [...new Set(waiting.map((c) => c.agent))];
  pill.href = `#/agents/${encodeURIComponent(who[0])}`;
  setHtml("cardsPill", `<span class="cards-dot"></span>許可の確認 ${waiting.length} 件${who.length === 1 ? `（${esc(agentOf(who[0])?.label ?? who[0])}）` : ""}`);
}

// 業務中・業務外（業務外の間は、通知が止まる）。スマホは見出しの右端の札（印だけ：業務中は太陽、業務外は月）、
// PC は左の列の下の行（印と文字・右端にスイッチ）。どちらも同じ状態から描き、どちらを押しても同じ切り替えをする
const SUN = `<svg class="wk-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>`;
const MOON = `<svg class="wk-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>`;
// 押したら見た目はすぐ変え、サーバーの一覧（S.work）が同じ状態になるまで待つ。5 秒で来なければ元に戻して知らせる
// （スリープ明けなど、つながっているように見えて届いていないことがあるため）
let workWant = null; // { on, timer }
function renderWork() {
  $("workPill").hidden = $("railWork").hidden = !S.work;
  if (!S.work) return;
  if (workWant && S.work.on === workWant.on) workWant = (clearTimeout(workWant.timer), null);
  const on = workWant ? workWant.on : S.work.on;
  const label = on ? "業務中・通知オン（押すとオフ）" : "業務外・通知オフ（押すとオン）";
  const b = $("workPill");
  b.classList.toggle("off", !on);
  b.title = label;
  b.setAttribute("aria-label", label);
  setHtml("workPill", on ? SUN : MOON);
  $("railWork").title = label;
  setHtml("railWorkLab", `${on ? SUN : MOON}<span>${on ? "業務中" : "業務外"}</span>`);
  const sw = $("railWorkSw");
  sw.classList.toggle("on", on);
  sw.setAttribute("aria-checked", String(on));
}
function toggleWork() {
  if (!S.work) return;
  const on = !(workWant ? workWant.on : S.work.on);
  if (!send({ type: "workSet", on })) return toast("サーバーにつながっていないので、切り替えられません");
  if (workWant) clearTimeout(workWant.timer);
  workWant = {
    on,
    timer: setTimeout(() => {
      workWant = null;
      renderWork();
      toast("切り替えられませんでした。つながりを確かめて、もう一度押してください");
    }, 5000),
  };
  renderWork();
  toast(on ? "通知をオンにしました" : "通知をオフにしました");
}
$("headSettings").innerHTML = icon("settings"); // 見出しの設定（スマホ）。印は左の列などと同じ
$("workPill").onclick = toggleWork;
$("railWork").onclick = toggleWork; // スイッチを押しても、ここに上がってくる

// 全エージェント停止中（Web 画面から止めたとき）。どの画面でも見出しの札に出し、押すと再開する（止めるのは設定の画面から）。
// 止まっている間は、どの会話も届けを待ちに置いてプロセスを起こさない（S.pause はサーバーの一覧から来る）
function renderPause() {
  const p = S.pause;
  const b = $("pausePill");
  b.hidden = !p?.on;
  if (!p?.on) return;
  const since = p.since ? new Date(p.since) : null;
  const at = since && !isNaN(since.getTime()) ? `（${String(since.getHours()).padStart(2, "0")}:${String(since.getMinutes()).padStart(2, "0")} から）` : "";
  b.textContent = `全エージェント停止中${at}`;
  b.title = "全エージェント停止中（押すと再開する）";
  b.setAttribute("aria-label", "全エージェント停止中。押すと再開する");
}
$("pausePill").onclick = () => {
  if (!S.pause?.on) return;
  if (!send({ type: "pauseSet", on: false })) return toast("サーバーにつながっていないので、再開できません");
  toast("全エージェントを再開しました");
};

// 画面が前に出ている間、1 分ごとにサーバーに知らせる（「最後に画面を見た時刻」。時計の家の work.json の lastSeen に控える）
const seenPing = () => document.visibilityState === "visible" && S.connected && send({ type: "seen" });
document.addEventListener("visibilitychange", seenPing);
on("@open", seenPing);
setInterval(seenPing, 60_000);

function updateTitleCount() {
  const n = S.agents.reduce((k, a) => k + (a.pending ?? 0), 0); // 許可の確認の数（チャットの未読は、見出しに数えない）
  const base = document.title.replace(/^\(\d+\) /, "");
  document.title = n ? `(${n}) ${base}` : base;
}

function renderConn() {
  $("conn").classList.toggle("ok", S.connected);
  $("connText").textContent = S.connected ? (S.saveError ? `つながっている · ${S.saveError}` : "つながっている") : "つなぎ直しています…";
  $("offline").hidden = S.connected;
}

onState((what) => {
  if (what === "conn") renderConn();
  if (what?.sessions) {
    renderConn();
  }
  renderTabs();
  active?.refresh?.(what, shown, ui);
});

// 通知を押したとき、開いている画面をその行き先へ移す（Service Worker から届く）
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").catch(() => {});
  navigator.serviceWorker.addEventListener("message", (e) => {
    if (e.data?.type === "open" && typeof e.data.url === "string") go(new URL(e.data.url, location.href).hash || "#/flow");
  });
}

on("toast", (m) => toast(m.text));
on("@open", () => syncPush().catch(() => {}));

// 相対時刻（「5分前」など）を古くしない
setInterval(() => (renderTabs(), active?.refresh?.("tick", shown, ui)), 60_000);

// Esc：出ているメニューを閉じる（画像・図の拡大や検索は native の dialog が自分で閉じる。開いていれば、そちらが先）
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || e.isComposing || e.keyCode === 229) return; // 変換中の Esc（変換をやめる）では閉じない
  if (!document.querySelector("dialog[open]")) for (const m of document.querySelectorAll(".menu:not([hidden])")) m.hidden = true;
});
// ⌘+, （Ctrl+,）で設定の画面を開く。入力欄に字を打っている間は効かせない
document.addEventListener("keydown", (e) => {
  if (e.key !== "," || !(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey || e.isComposing) return;
  if (e.target?.closest?.("input, textarea, select")) return;
  e.preventDefault();
  if (location.hash !== "#/settings") go("#/settings");
});
// native の dialog（会話の検索・チャットの検索・日時・使用量・ファイル）も、外側（背景）の押下で閉じる
for (const d of document.querySelectorAll("dialog")) backdropCloses(d);
document.addEventListener("click", (e) => {
  if (!e.target.closest(".menu-wrap")) for (const m of document.querySelectorAll(".menu:not([hidden])")) m.hidden = true;
});

renderConn();
render();
connect();
resumeEvents(document, window, revive); // 裏から戻ったとき、つなぎが死んでいればすぐつなぎ直す（conn.js）
window.__appReady = true; // 起きた（boot.js の見張りに知らせる。自動の読み込み直しの数も消す）
try {
  sessionStorage.removeItem("ws.bootRetry");
} catch {}
