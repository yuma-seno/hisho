// 会話：エージェント（と秘書）の会話を見る・話しかける。長い会話は区切って読み、上下の端に近づいたら続きを読む。
// 許可のカード・裏の処理の一覧・中断・日時へ移動・会話の作り直しもここ。秘書とのやりとりはチャット画面でするので、ここでは秘書に入力欄を出さない。
// しまったエージェントの会話は見るだけ（入力欄の代わりに、引き継ぎメモへの案内を出す）
import { composer } from "../composer.js";
import { on, send } from "../conn.js";
import { mdDiv, userBubble } from "../md.js";
import { openModal } from "../nav.js";
import { ACTIVITY, S, activityOf, agentOf, cardsFor, labelOf, headSub, retiredDay, retiredOf } from "../state.js";
import { draftKey, moreCacheable } from "./talk-logic.js";
import { $, avatar, btn, copyText, dayKey, dayLabel, div, esc, h, icon, iconBtn, pad, SECRETARY, store, timeEl, toast } from "../util.js";

const PAGE = 120; // 1 回に読む件数
const MAX_ITEMS = 360; // 画面に置くまとまりの上限。超えたら、見ていない側から外す（行の数はその 8 倍まで）

let cur = null; // 見ている会話（エージェント名）
let shown = false;
let uiRef = null;
const view = { ready: false, start: 0, end: 0, total: 0, up: false, down: false, newCount: 0 };
let expandAll = false; // 「すべて開く」：ツールの行と、エージェント同士の長い伝言を、はじめから開いて出す

// ---------------- 画面の部品（1 つだけ作って使い回す） ----------------

const logEl = h("div", { class: "log", "aria-live": "polite" });
const topLoader = h("div", { class: "loader", hidden: true });
const itemsEl = div("items");
const pendingEl = div("pending");
logEl.append(topLoader, itemsEl, pendingEl);
const dayPill = h("button", { type: "button", class: "day-pill", hidden: true, onclick: openJump });
const latestBtn = h("button", { type: "button", class: "latest-btn", hidden: true });
const subsEl = h("details", { class: "tasks", hidden: true }); // サブエージェント（裏の処理の上に、別の枠で）
const tasksEl = h("details", { class: "tasks", hidden: true });
const bannerEl = div("banner");
bannerEl.hidden = true;
const cardsEl = div("cards");
const comp = composer({
  onSend: (text, images) => {
    if (!send({ type: "send", agent: cur, text, images })) return toast("サーバーにつながっていません"), false;
    // 会話に入った（送信中の吹き出しか発言）と確かめられるまで、送った文をこの端末に控える（送る瞬間に切れても戻せるように）
    store.set(draftKey(cur), { text, images, ts: Date.now() });
    if (view.end < view.total) send({ type: "view", agent: cur }); // 昔の所を見ていたら最新へ
    return true;
  },
});
const secNote = h("div", { class: "sec-note" }, h("span", { text: "秘書とのやりとりはチャットで" }), btn("チャットを開く", () => uiRef?.go("#/chat"), "primary sm"));
const retNote = h("div", { class: "sec-note" }, h("span", { text: "しまったエージェントです。会話は見るだけで、話しかけられません。" }), btn("引き継ぎメモ", () => uiRef?.go(`#/retired/${encodeURIComponent(cur)}`), "primary sm"));
retNote.hidden = true;
// PJ の付け替え：見出しの「その他」から開く小さい入力。送ると agent.md の pj が変わり、一覧のまとめが動く（空にすると「PJ なし」）
const pjInput = h("input", { class: "pj-input", type: "text", maxlength: "60", "aria-label": "PJ", placeholder: "例：経費精算（空にすると PJ なし）" });
const pjForm = h("div", { class: "pj-form", hidden: true }, h("span", { class: "pj-cap", text: "PJ" }), pjInput, btn("付け替える", sendPj, "primary sm"), btn("やめる", () => (pjForm.hidden = true), "sm"));
const root = h("div", { class: "chat" }, subsEl, tasksEl, bannerEl, pjForm, h("div", { class: "log-wrap" }, logEl, dayPill, latestBtn), cardsEl, comp.el, secNote, retNote);
function openPj() {
  pjInput.value = agentOf(cur)?.pj ?? "";
  pjForm.hidden = false;
  pjInput.focus();
  pjInput.select();
}
function sendPj() {
  const pj = pjInput.value.trim();
  pjForm.hidden = true;
  if (!send({ type: "pjSet", agent: cur, pj })) toast("サーバーにつながっていません");
}
pjInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") e.preventDefault(), sendPj();
  else if (e.key === "Escape") pjForm.hidden = true;
});
// 画像を落とすと入力欄に添える（入力欄を出していない会話では受けない）
root.addEventListener("dragover", (e) => !comp.el.hidden && e.dataTransfer?.types?.includes("Files") && e.preventDefault());
root.addEventListener("drop", (e) => {
  if (comp.el.hidden || !e.dataTransfer?.files?.length || e.target.closest(".composer")) return;
  e.preventDefault();
  comp.addImages(e.dataTransfer.files);
});

// ---------------- 開く・閉じる ----------------

// 読んでいた位置（いちばん下にいれば null）：上端に見えているまとまりの番号と、そのずれ
let kept = null; // 戻す位置。会話を取り直して窓が届いたら当てる
export function position() {
  if (!view.ready) return kept;
  if (atBottom()) return null;
  const top = logEl.getBoundingClientRect().top;
  const b = [...blocks()].find((x) => x.getBoundingClientRect().bottom > top);
  return b ? { index: Number(b.dataset.first), off: b.getBoundingClientRect().top - top } : null;
}

export function show(route, ui, keep = null) {
  kept = keep;
  uiRef = ui;
  shown = true;
  const name = route.name;
  if (S.agents.length && !agentOf(name) && !retiredOf(name)) {
    toast(`${labelOf(name)} はいません`);
    return ui.go("#/agents", true);
  }
  ui.view.replaceChildren(root);
  // 開くたびに取り直す（付け直すとスクロールが先頭に戻るため。前の版も、会話に戻るたびに取り直していた）
  if (cur !== name) itemsEl.replaceChildren(div("empty", "読み込み中…")), pendingEl.replaceChildren();
  cur = name;
  pjForm.hidden = true;
  view.ready = false;
  latestBtn.hidden = dayPill.hidden = true;
  comp.setKey(`chat:${name}`);
  requestView();
  mode = modeOf(cur);
  head();
  renderTasks();
  renderCards();
}
export function leave() {
  shown = false;
}
// 動いている会話としまった会話では、サーバーの一覧（番号）が違う（動いているほうには知らせも混ざる）。開いている間にしまわれた・戻されたら取り直す
let mode = "";
const modeOf = (name) => (agentOf(name) ? "live" : retiredOf(name) ? "retired" : "");

export function refresh(what) {
  if (!shown) return;
  if (what?.sessions) {
    if (S.agents.length && !agentOf(cur) && !retiredOf(cur)) return toast(`${labelOf(cur)} はいません`), uiRef?.go("#/agents", true);
    const m = modeOf(cur);
    if (mode && m && m !== mode) (view.ready = false), send({ type: "view", agent: cur });
    if (m) mode = m;
    head();
    renderTasks();
  }
  if (what === "tick") renderTasks(); // サブエージェントの経過時間を進める
  if (what === "cards" || what?.sessions) renderCards();
}

function requestView() {
  const j = S.jumpTo;
  if (j && j.agent === cur) (S.jumpTo = null), send({ type: "jumpId", agent: cur, id: j.id });
  else send({ type: "view", agent: cur, ...(kept && { at: kept.index }) });
}

// ---------------- 見出し・帯・裏の処理 ----------------

const menuEl = h("div", { class: "menu", hidden: true, role: "menu" });
const moreBtn = iconBtn("dots", "その他", (e) => (e.stopPropagation(), (menuEl.hidden = !menuEl.hidden)));
const moreWrap = h("div", { class: "menu-wrap" }, moreBtn, menuEl);

function head() {
  const a = agentOf(cur);
  const ret = a ? null : retiredOf(cur);
  if (ret) return retiredHead(ret);
  const act = a ? ACTIVITY[activityOf(a)] : "";
  // 実行体の能力の札（子の発言を分けられない・許可は事前設定）も、サーバーが付けたものを並べるだけ
  const sub = headSub(a, act);
  menuEl.replaceChildren(
    h("button", { type: "button", role: "menuitem", html: `${icon("calendar")}日時へ移動`, onclick: () => ((menuEl.hidden = true), openJump()) }),
    h("button", { type: "button", role: "menuitem", html: `${icon("chevron")}${expandAll ? "すべて畳む" : "すべて開く"}`, onclick: () => ((menuEl.hidden = true), setExpandAll(!expandAll)) }),
    h("button", { type: "button", role: "menuitem", text: "PJ を付け替える", onclick: () => ((menuEl.hidden = true), openPj()) }),
    a
      ? h("button", {
          type: "button",
          role: "menuitem",
          html: `${icon("edit")}名前を変える`,
          onclick: () => {
            menuEl.hidden = true;
            const v = prompt(`表示名を変えます（${cur === SECRETARY ? "secretary" : `agents/${cur}`}/agent.md の label の行だけを書き換えます）`, a.label);
            const label = (v ?? "").trim();
            if (!label || label === a.label) return;
            send({ type: "rename", agent: cur, label });
          },
        })
      : null,
    a?.sessionId ? h("button", { type: "button", role: "menuitem", html: `${icon("chat")}会話 ID をコピー`, onclick: () => ((menuEl.hidden = true), copyText(a.sessionId, "会話 ID をコピーしました")) }) : null,
    a?.sessionId
      ? h("button", {
          type: "button",
          role: "menuitem",
          class: "danger",
          text: "会話を作り直す",
          onclick: () => {
            menuEl.hidden = true;
            if (confirm(`${a.label}の会話を作り直します。\n今の会話は閉じます（作業中なら止まり、裏の処理も止まります）。前の会話のファイルは残します。`)) send({ type: "rebuild", agent: cur });
          },
        })
      : null,
  );
  uiRef.setHead({
    title: cur === SECRETARY ? `${labelOf(cur)}の会話` : labelOf(cur),
    sub,
    back: "#/agents",
    // 「要約」は手動のコンパクション。長くなって挙動がおかしくなったときの復帰に使う（手すきでも押せる）。
    // 秘書の会話には出さない（秘書とのやりとりはチャットでする）
    actions: [
      a?.activity === "busy" ? btn("中断", () => send({ type: "interrupt", agent: cur }), "danger sm", "stop") : null,
      cur === SECRETARY ? null : btn("要約", () => send({ type: "compact", agent: cur }), "sm", "compress"),
      moreWrap,
    ],
  });
  // 帯：定義を読めない・順番待ち
  let note = "";
  if (a?.defError) note = `定義（${cur === SECRETARY ? "secretary" : `agents/${cur}`}/agent.md・settings.json）を読めません。前の定義のまま動いています：${a.defError}`;
  else if (a?.activity === "queued") note = "PC の空きメモリが少ないので、この会話は順番待ちです。ほかの会話が休止すると動きます。";
  bannerEl.textContent = note;
  bannerEl.hidden = !note;
  // 入力欄（秘書には出さず、チャットへの案内を出す）
  const sec = cur === SECRETARY;
  comp.el.hidden = sec;
  secNote.hidden = !sec;
  retNote.hidden = true;
  comp.setPlaceholder(a && a.activity === "closed" && a.sessionId ? `${labelOf(cur)}へのメッセージ（休止中。書くと起きます）` : `${labelOf(cur)}へのメッセージ`);
}

// しまったエージェント：見るだけ（メニューは日時へ移動・すべて開くだけ。戻る先は引き継ぎメモの画面）
function retiredHead(ret) {
  menuEl.replaceChildren(
    h("button", { type: "button", role: "menuitem", html: `${icon("calendar")}日時へ移動`, onclick: () => ((menuEl.hidden = true), openJump()) }),
    h("button", { type: "button", role: "menuitem", html: `${icon("chevron")}${expandAll ? "すべて畳む" : "すべて開く"}`, onclick: () => ((menuEl.hidden = true), setExpandAll(!expandAll)) }),
  );
  uiRef.setHead({ title: ret.label, sub: [ret.pj, `しまった ${retiredDay(ret.retiredAt)}`, "見るだけ"].filter(Boolean).join(" · "), back: `#/retired/${encodeURIComponent(cur)}`, actions: [moreWrap] });
  bannerEl.hidden = true;
  comp.el.hidden = secNote.hidden = true;
  retNote.hidden = false;
}

// 見出しの下の 2 つの枠：サブエージェント（裏で動かしたもの・会話が終わるまで待つもの）と、裏の処理（Monitor・裏の Bash など）。
// 裏で動いているものは 1 つずつ止められる
function renderTasks() {
  const all = agentOf(cur)?.tasks ?? [];
  const subs = all.filter((t) => t.kind === "agent");
  const rest = all.filter((t) => t.kind !== "agent");
  const nFg = subs.filter((t) => t.fg).length;
  const parts = [subs.length - nFg ? `裏 ${subs.length - nFg}` : "", nFg ? `待つ ${nFg}` : ""].filter(Boolean).join("・");
  fillTasks(subsEl, `${icon("bot")}<span>サブエージェント ${subs.length} 件</span><span class="task-sub">${parts}</span>`, subs, (t) => (t.fg ? "待つ" : "裏"));
  fillTasks(tasksEl, `${icon("wrench")}<span>裏の処理 ${rest.length} 件</span>`, rest, (t) => t.label);
}
function fillTasks(el, summary, tasks, label) {
  el.hidden = !tasks.length;
  if (!tasks.length) return;
  const keepOpen = el.open;
  el.replaceChildren(
    h("summary", { html: summary }),
    h(
      "ul",
      {},
      ...tasks.map((t) =>
        h(
          "li",
          {},
          h("span", { class: "task-type", text: label(t) }),
          h("span", { class: "task-desc" }, h("span", { text: t.description || "（説明なし）" }), ...(t.kind === "agent" ? [agentMeta(t)] : [])),
          // 会話が待っているサブエージェントは止めるボタンを出さない（止めたいときは会話の「中断」）
          t.fg ? null : btn("止める", () => confirm(`裏の処理を止めます：${t.description || t.id}`) && send({ type: "stopTask", agent: cur, taskId: t.id }), "danger sm"),
        ),
      ),
    ),
  );
  el.open = keepOpen;
}
// 使い捨ての子（spawn）の内訳（モデル・経過時間）。分からないものは出さない
function agentMeta(t) {
  const min = t.startedAt ? Math.max(0, Math.floor((Date.now() - t.startedAt) / 60_000)) : -1; // 端末の時計が遅れていても負にしない
  const ago = min < 0 ? "" : min < 1 ? "1 分未満" : min < 60 ? `${min} 分` : `${Math.floor(min / 60)} 時間 ${min % 60} 分`;
  const items = [t.modelLabel ?? "", ago].filter(Boolean).map((s) => h("span", { text: s }));
  if (t.fg) items.push(h("span", { class: "task-wait", text: "会話は終わるまで待つ" }));
  const el = div("task-meta");
  items.forEach((s, i) => el.append(...(i ? [" · ", s] : [s])));
  return el;
}

// ---------------- 許可のカード ----------------

const cardEls = new Map(); // カードの ID → 要素（書きかけの状態を消さないように使い回す）
function permissionCard(m) {
  const size = m.chars != null ? `（${m.lines} 行・${m.chars} 字）` : "";
  const el = div("card");
  el.innerHTML = `<div class="card-title">${m.title ? esc(m.title) : `許可を求めています：<b>${esc(m.tool)}</b>`}</div>
    ${m.title ? `<div class="card-note">ツール：${esc(m.tool)}</div>` : ""}
    ${m.description ? `<div class="card-note">${m.descByAgent ? "エージェントの説明（中身と合っているか確かめる）：" : ""}${esc(m.description)}</div>` : ""}
    ${m.reason ? `<div class="card-note">${esc(m.reason)}</div>` : ""}
    ${m.path ? `<div class="card-note">対象：${esc(m.path)}</div>` : ""}
    <details open><summary>中身${size}</summary><pre>${esc(m.input)}${m.truncated ? "\n…" : ""}</pre></details>
    ${m.truncated ? `<div class="card-note warn">長すぎて全部を表示できません（${m.truncated} 字を省略）</div>` : ""}`;
  el.append(h("div", { class: "card-actions" }, btn("拒否", () => send({ type: "permission", id: m.id, allow: false }), "danger sm"), btn("許可", () => send({ type: "permission", id: m.id, allow: true }), "primary sm")));
  return el;
}
function renderCards() {
  for (const id of [...cardEls.keys()]) if (!S.cards.has(id)) cardEls.delete(id);
  const list = cardsFor(cur);
  for (const m of list) if (!cardEls.has(m.id)) cardEls.set(m.id, permissionCard(m));
  cardsEl.replaceChildren(...list.map((m) => cardEls.get(m.id)));
  cardsEl.hidden = !list.length;
}

// ---------------- 会話の表示（範囲を区切って読み込む） ----------------

const atBottom = () => logEl.scrollHeight - logEl.scrollTop - logEl.clientHeight < 80;
const blocks = () => itemsEl.querySelectorAll(":scope > .blk");
const meaningful = (it) => ["user", "assistant", "peer-in", "peer-out"].includes(it.kind);

// エージェント同士の伝言が、畳んだときにはみ出すか（はみ出すなら long：下をぼかし、押すと全部開く）。
// 大きさが決まった・変わったとき（画面に出た・幅が変わった）に測る。1 回だけ測ると、出る前に測って 0 になることがある。
// 開いていても、畳んだ形で測る（「すべて開く」で開いて作ったものも、畳んだあと押して開けるように）。
// 画像があれば long にする（画像は後から読まれるので、高さでは決められない）
const foldSize = new ResizeObserver((entries) => {
  for (const { target: body } of entries) {
    const b = body.parentElement;
    if (!b?.isConnected) {
      foldSize.unobserve(body); // 外した伝言（遠くへ読み進めたとき）は、もう測らない
      continue;
    }
    const wasOpen = b.classList.contains("open");
    b.classList.remove("open");
    b.classList.toggle("long", body.scrollHeight > body.clientHeight + 4 || !!body.querySelector("img"));
    if (wasOpen) b.classList.add("open");
  }
});

function makeBlock(item, idx) {
  const b = div(`blk ${item.kind}`);
  b.dataset.first = b.dataset.last = idx;
  b.dataset.day = dayKey(item.ts);
  if (item.kind === "assistant") b.append(mdDiv(item.text), timeEl(item.ts));
  else if (item.kind === "user") b.append(userBubble(item.text), timeEl(item.ts));
  else if (item.kind === "peer-in" || item.kind === "peer-out") {
    const headEl = div("peer-head");
    headEl.innerHTML = item.kind === "peer-in" ? `${avatar("", item.from, "xs")}<b>${esc(item.from)}</b><span>から</span>` : `<span class="arrow">→</span>${avatar("", item.to, "xs")}<b>${esc(item.to)}</b><span>へ</span>`;
    const body = mdDiv(item.text);
    b.append(headEl, body, timeEl(item.ts));
    // エージェント同士のメッセージは、はじめは数行だけ見せる（押すと全部）
    b.classList.add("peer-fold");
    if (expandAll) b.classList.add("open");
    foldSize.observe(body);
  } else {
    // 仕組みからの知らせは、1 行で控えめに出す
    const tone = ["ok", "warn", "err"].includes(item.tone) ? item.tone : "info";
    b.classList.add("notice", `tone-${tone}`);
    b.innerHTML = icon(`n-${tone}`);
    b.append(div("notice-text", item.text), timeEl(item.ts));
    markMore(b, item);
  }
  return b;
}

function makeToolGroup(item, idx) {
  const g = div("blk tools");
  g.dataset.first = g.dataset.last = idx;
  g.dataset.day = dayKey(item.ts);
  g.innerHTML = `<button type="button" class="tools-head">${icon("chevron")}${icon("wrench")}<span class="tools-count"></span><span class="tools-names"></span></button><div class="tools-list"></div>`;
  g.querySelector(".tools-head").onclick = () => g.classList.toggle("open");
  if (expandAll) g.classList.add("open");
  addToolLine(g, item, idx, false);
  return g;
}
function addToolLine(g, item, idx, atStart) {
  const line = div("tool-line");
  line.dataset.i = idx;
  line.append(h("span", { class: "tool-text", text: item.text }));
  line.dataset.tool = item.tool ?? item.text.split(":")[0];
  markMore(line, item);
  const list = g.querySelector(".tools-list");
  if (atStart) (list.prepend(line), (g.dataset.first = idx));
  else (list.append(line), (g.dataset.last = idx));
  toolsHead(g);
}
function toolsHead(g) {
  const list = g.querySelector(".tools-list");
  const names = [...new Set([...list.children].map((l) => l.dataset.tool))];
  g.querySelector(".tools-count").textContent = `ツール ${list.children.length} 件`;
  g.querySelector(".tools-names").textContent = names.slice(0, 4).join(" · ") + (names.length > 4 ? " …" : "");
}

// ---------------- 押すと開く全文（項目に more の印があるもの。全文は押したときにサーバーから取る） ----------------

const MORE_KEEP = 50; // 取った中身を控える件数
const moreCache = new Map(); // "会話|項目の id" → 返事（中身のあるものだけ）
const moreKey = (agent, id) => `${agent}|${id}`;
function markMore(el, item) {
  if (!item.more) return;
  el.classList.add("has-more");
  el.dataset.id = item.id;
}
const MORE_NOTE = { notyet: "まだ届いていません", gone: "読めませんでした" };
function fillMore(body, m) {
  body.replaceChildren();
  const pre = (text, cls = "") => text && body.append(h("pre", { class: `more-pre ${cls}`.trim(), text }));
  if (m.md !== undefined) body.append(mdDiv(m.md, "more-md", "", false, true)); // 外を読まない形（https の画像は文字にする）
  pre(m.input);
  pre(m.result, m.error ? "tone-err" : "");
  if (m.note || m.missing) body.append(div("more-note", m.note || MORE_NOTE[m.missing] || MORE_NOTE.gone));
}
function toggleMore(el) {
  const open = el.classList.toggle("more-open");
  let body = el.querySelector(":scope > .more-body");
  if (!open) return body?.remove();
  body ??= el.appendChild(div("more-body"));
  const hit = moreCache.get(moreKey(cur, el.dataset.id));
  if (hit) return fillMore(body, hit);
  send({ type: "more", agent: cur, id: el.dataset.id });
}
function onMore(m) {
  const reply = { ...m };
  if (moreCacheable(m)) {
    moreCache.set(moreKey(m.agent, m.id), reply);
    while (moreCache.size > MORE_KEEP) moreCache.delete(moreCache.keys().next().value);
  }
  for (const el of itemsEl.querySelectorAll(".has-more.more-open")) if (el.dataset.id === m.id) fillMore(el.querySelector(":scope > .more-body"), reply);
  requestAnimationFrame(checkEdges);
}

// ツールの行と、エージェント同士の伝言を、まとめて開く・畳む（これから読み込むものにも効く）
function setExpandAll(v) {
  expandAll = v;
  for (const b of itemsEl.querySelectorAll(":scope > .blk.tools, :scope > .blk.peer-fold")) b.classList.toggle("open", v);
  head();
  requestAnimationFrame(checkEdges);
}

function appendItems(items, start) {
  items.forEach((it, i) => {
    const last = itemsEl.lastElementChild;
    if (it.kind === "tool" && last?.classList.contains("tools")) addToolLine(last, it, start + i, false);
    else itemsEl.append(it.kind === "tool" ? makeToolGroup(it, start + i) : makeBlock(it, start + i));
  });
}
function prependItems(items, start) {
  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i];
    const first = itemsEl.querySelector(":scope > .blk");
    if (it.kind === "tool" && first?.classList.contains("tools")) addToolLine(first, it, start + i, true);
    else itemsEl.prepend(it.kind === "tool" ? makeToolGroup(it, start + i) : makeBlock(it, start + i));
  }
}

// 日付の区切りを入れ直す（窓の先頭と、日が変わるところ）
function fixDays() {
  for (const s of itemsEl.querySelectorAll(":scope > .day-sep")) s.remove();
  let prev = null;
  for (const b of [...blocks()]) {
    if (b.dataset.day === prev) continue;
    prev = b.dataset.day;
    b.before(h("div", { class: "day-sep" }, h("button", { type: "button", text: dayLabel(prev), onclick: openJump })));
  }
}

// 置きすぎか（見えているまとまりの数で数える。ツールの行はまとめて 1 つ）
const tooMany = () => blocks().length > MAX_ITEMS || view.end - view.start > MAX_ITEMS * 8;
function trimTop() {
  if (!tooMany()) return;
  const before = logEl.scrollHeight;
  const list = [...blocks()];
  for (let i = 0; i < list.length - 1 && tooMany(); i++) (view.start = Number(list[i].dataset.last) + 1), list[i].remove();
  fixDays();
  logEl.scrollTop -= before - logEl.scrollHeight;
}
function trimBottom() {
  if (!tooMany()) return;
  const list = [...blocks()];
  for (let i = list.length - 1; i > 0 && tooMany(); i--) (view.end = Number(list[i].dataset.first)), list[i].remove();
  fixDays();
}

// 送信中の吹き出し（サーバーの queued に合わせる）
const pendingBubble = (text) => h("div", { class: "blk user pending" }, userBubble(text), h("time", { text: "送信中" }));
const renderPending = (texts) => pendingEl.replaceChildren(...texts.map(pendingBubble));

const scrollToBottom = (smooth = false) => logEl.scrollTo({ top: logEl.scrollHeight, behavior: smooth ? "smooth" : "auto" });
function focusIndex(idx) {
  const b = [...blocks()].find((x) => Number(x.dataset.first) <= idx && idx <= Number(x.dataset.last));
  if (!b) return scrollToBottom();
  b.scrollIntoView({ block: "center" });
  b.classList.add("flash");
  setTimeout(() => b.classList.remove("flash"), 2200);
}

// 送った文が会話に入っていれば控えを消す。入っていなければ書きかけに戻す（最新の所を取り直したときだけ確かめる）
function settleInflight(m) {
  const k = draftKey(m.agent);
  const f = store.get(k);
  if (!f || m.start + m.items.length < m.total) return;
  store.del(k);
  if (Date.now() - f.ts > 300_000) return; // 古いものは、会話が進んで取り直した範囲に入らないことがあり、見分けられない
  const has = (t) => !f.text || String(t).includes(f.text);
  const landed = (m.queued ?? []).some(has) || m.items.some((it) => it.kind === "user" && Date.parse(it.ts) >= f.ts - 120_000 && has(it.text));
  if (landed) return;
  comp.stash(`chat:${m.agent}`, f.text, f.images);
  toast(`${labelOf(m.agent)} に送った文が届いていませんでした（書きかけに戻しました）`);
}

function restore() {
  const b = [...blocks()].find((x) => Number(x.dataset.first) <= kept.index && kept.index <= Number(x.dataset.last));
  if (!b) return scrollToBottom();
  logEl.scrollTop += b.getBoundingClientRect().top - logEl.getBoundingClientRect().top - kept.off;
}

function showWindow(m) {
  settleInflight(m);
  view.ready = true;
  view.start = m.start;
  view.end = m.start + m.items.length;
  view.total = m.total;
  view.up = view.down = false;
  view.newCount = 0;
  itemsEl.replaceChildren();
  appendItems(m.items, m.start);
  fixDays();
  renderPending(m.queued ?? []);
  topLoader.hidden = true;
  if (!m.total) itemsEl.append(div("empty", !agentOf(cur) && retiredOf(cur) ? "会話の記録がありません。" : cur === SECRETARY ? "秘書の会話はまだありません。" : `まだ話していません。${labelOf(cur)}に書くと会話が始まります。`));
  if (m.focus != null) focusIndex(m.focus);
  else if (kept) restore();
  else scrollToBottom();
  kept = null;
  if (m.missing) toast("その位置が見つかりませんでした（最新を出しています）");
  afterScroll();
  requestAnimationFrame(checkEdges); // 短くて画面が埋まらないと、スクロールが起きないので、ここでも上下を読む
}

function onRange(m) {
  view.total = m.total;
  if (m.dir === "up") {
    view.up = false;
    topLoader.hidden = true;
    if (m.start + m.items.length !== view.start || !m.items.length) return;
    const before = logEl.scrollHeight;
    const top = logEl.scrollTop;
    prependItems(m.items, m.start);
    view.start = m.start;
    fixDays();
    logEl.scrollTop = top + (logEl.scrollHeight - before);
    trimBottom();
  } else {
    view.down = false;
    if (m.start !== view.end || !m.items.length) return;
    appendItems(m.items, m.start);
    view.end += m.items.length;
    fixDays();
    trimTop();
  }
  afterScroll();
  requestAnimationFrame(checkEdges);
}

function onItem(m) {
  if (m.item.pending) {
    itemsEl.querySelector(":scope > .empty")?.remove();
    pendingEl.append(pendingBubble(m.item.text));
    return scrollToBottom(true);
  }
  if (m.index < view.total) return replaceItem(m.index, m.item);
  const live = view.end === view.total; // 最新に接した範囲を表示している
  view.total = Math.max(view.total, m.index + 1);
  if (live && m.index === view.end) {
    const stick = atBottom();
    itemsEl.querySelector(":scope > .empty")?.remove();
    appendItems([m.item], m.index);
    view.end++;
    fixDays();
    if (stick) trimTop(), scrollToBottom(true);
    else if (meaningful(m.item)) view.newCount++;
  } else if (meaningful(m.item)) view.newCount++;
  updateLatest();
}

// 伸びている途中の行（書いている途中の文・動いている道具）が伸びた・閉じた。同じ番号の行を、その場で描き直す
function replaceItem(idx, item) {
  if (idx < view.start || idx >= view.end) return; // 見ていない所。読み込むときに新しい形で来る
  const stick = atBottom();
  if (item.kind === "tool") {
    const line = itemsEl.querySelector(`.tool-line[data-i="${idx}"]`);
    if (!line) return;
    line.querySelector(".tool-text").textContent = item.text;
    line.dataset.tool = item.tool ?? item.text.split(":")[0];
    markMore(line, item);
    moreCache.delete(moreKey(cur, item.id));
    if (line.classList.contains("more-open")) send({ type: "more", agent: cur, id: item.id }); // 開いている中身（出力）も伸ばす
    toolsHead(line.closest(".blk.tools"));
  } else {
    const el = [...blocks()].find((b) => !b.classList.contains("tools") && Number(b.dataset.first) === idx);
    if (!el) return;
    const nb = makeBlock(item, idx);
    if (el.classList.contains("open")) nb.classList.add("open");
    el.replaceWith(nb);
  }
  if (stick) scrollToBottom(true);
}

function requestRange(dir) {
  if (!view.ready) return;
  if (dir === "up") {
    if (view.up || view.start <= 0) return;
    view.up = true;
    topLoader.hidden = false;
    send({ type: "range", agent: cur, start: Math.max(0, view.start - PAGE), end: view.start, dir });
  } else {
    if (view.down || view.end >= view.total) return;
    view.down = true;
    send({ type: "range", agent: cur, start: view.end, end: view.end + PAGE, dir });
  }
}

// 端に近づいたら続きを読む
function checkEdges() {
  if (!shown || !logEl.isConnected) return;
  if (logEl.scrollTop < 600) requestRange("up");
  if (logEl.scrollHeight - logEl.scrollTop - logEl.clientHeight < 600) requestRange("down");
}
function updateLatest() {
  const show = view.ready && (view.end < view.total || !atBottom());
  latestBtn.hidden = !show;
  latestBtn.classList.toggle("has-new", view.newCount > 0);
  latestBtn.innerHTML = `${icon("down")}<span>${view.newCount ? `新着 ${view.newCount} 件` : "最新へ"}</span>`;
}
// いま見ている所の日付を、上に小さく出す（スクロール中だけ）
let pillTimer;
function updateDayPill() {
  const list = blocks();
  if (!list.length) return;
  const top = logEl.scrollTop + 8;
  let lo = 0;
  let hi = list.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    const b = list[mid];
    if (b.offsetTop + b.offsetHeight < top) lo = mid + 1;
    else hi = mid;
  }
  dayPill.textContent = dayLabel(list[lo].dataset.day);
  dayPill.hidden = false;
  dayPill.classList.add("show");
  clearTimeout(pillTimer);
  pillTimer = setTimeout(() => dayPill.classList.remove("show"), 1400);
}
function afterScroll() {
  updateLatest();
  if (!document.hidden && view.ready && view.end >= view.total && atBottom()) view.newCount = 0;
}
let scrollQueued = false;
logEl.addEventListener(
  "scroll",
  () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      scrollQueued = false;
      checkEdges();
      updateDayPill();
      afterScroll();
    });
  },
  { passive: true },
);
latestBtn.onclick = () => (view.end < view.total ? send({ type: "view", agent: cur }) : scrollToBottom(true));
itemsEl.addEventListener("click", (e) => {
  const fold = e.target.closest(".peer-fold.long");
  if (fold && !e.target.closest("a") && !getSelection()?.toString()) fold.classList.toggle("open"), requestAnimationFrame(checkEdges);
  const more = e.target.closest(".has-more");
  if (more && !e.target.closest("a, .more-body") && !getSelection()?.toString()) toggleMore(more), requestAnimationFrame(checkEdges);
});

// ---------------- サーバーから ----------------

on("history", (m) => m.agent === cur && showWindow(m));
on("range", (m) => m.agent === cur && onRange(m));
on("more", (m) => m.agent === cur && onMore(m));
on("item", (m) => m.agent === cur && view.ready && onItem(m));
on("queued", (m) => m.agent === cur && view.ready && renderPending(m.queued));
on("reset", (m) => m.agent === cur && send({ type: "view", agent: cur })); // サーバーが会話を読み直して番号が変わった
on("days", (m) => m.agent === cur && renderDays(m.days));
on("gone", (m) => {
  // しまわれた相手に送った文は、その相手の書きかけに戻す（戻ってきたら、そのまま送り直せる）
  store.del(draftKey(m.agent)); // 文は下で戻す（二重に戻さない）
  if (m.text) comp.stash(`chat:${m.agent}`, m.text), toast(`${labelOf(m.agent)} はいないので送れませんでした（文は控えました）`);
  if (m.agent === cur && shown) toast(`${labelOf(m.agent)} は、いまはいません`), uiRef?.go("#/agents", true);
});
on("@open", () => {
  if (!cur) return;
  view.ready = false;
  if (shown) requestView();
});

// ---------------- 日時へ移動 ----------------

function openJump() {
  const now = new Date();
  $("jumpAt").value = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
  $("jumpDays").innerHTML = '<div class="empty">読み込み中…</div>';
  send({ type: "days", agent: cur });
  openModal($("jump"));
}
function renderDays(days) {
  if (!days.length) return ($("jumpDays").innerHTML = '<div class="empty">まだ会話はありません</div>');
  const months = new Map();
  for (const d of [...days].reverse()) {
    const [y, m] = d.day.split("-");
    const k = `${y}年${Number(m)}月`;
    if (!months.has(k)) months.set(k, []);
    months.get(k).push(d);
  }
  const max = Math.max(...days.map((d) => d.count));
  $("jumpDays").innerHTML = [...months]
    .map(([k, ds]) => `<div class="month">${k}</div>` + ds.map((d) => `<button type="button" class="day-row" data-day="${d.day}" data-w="${Math.max(6, Math.round((d.count / max) * 100))}"><span>${esc(dayLabel(d.day))}</span><span class="bar"><i></i></span><span class="count">${d.count}</span></button>`).join(""))
    .join("");
  for (const r of $("jumpDays").querySelectorAll(".day-row")) r.querySelector(".bar i").style.width = `${r.dataset.w}%`;
}
function jumpTo(ts) {
  $("jump").close();
  view.ready = false;
  send({ type: "jump", agent: cur, ts });
}
$("jumpDays").addEventListener("click", (e) => {
  const r = e.target.closest(".day-row");
  if (!r) return;
  const [y, m, d] = r.dataset.day.split("-").map(Number);
  jumpTo(new Date(y, m - 1, d).toISOString());
});
$("jumpGo").onclick = () => $("jumpAt").value && jumpTo(new Date($("jumpAt").value).toISOString());
$("jumpClose").innerHTML = icon("close");
$("jumpClose").onclick = () => $("jump").close();
document.querySelector(".jump-quick").addEventListener("click", (e) => {
  const q = e.target.closest("[data-q]")?.dataset.q;
  if (!q) return;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (q === "latest") $("jump").close(), send({ type: "view", agent: cur });
  else if (q === "today") jumpTo(today.toISOString());
  else if (q === "yesterday") jumpTo(new Date(today.getTime() - 864e5).toISOString());
  else jumpTo("0000");
});
