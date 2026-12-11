// TODO の詳細（ダイアログ。PC もスマホも同じ形：上下に余白のある枠で、中だけが流れる。外側を押すか × か戻る操作で閉じる）。開いたら todoOpen を送り、todoDetail で描く。
// 作業（#/tasks/<s の ID>）も同じ枠で開く（読むだけ：題名・優先度・期限・メモ・付いている TODO。書く欄・済んだにするはなく、サーバーにも頼まない）。
// 上の帯：ID・変化（その TODO に絞った変化の一覧へ）・済んだにする・×。中身：題名・区分（待ち）か印（書き込みから出る）・重さ・優先度（TODO は押して選び直せる。済んだ TODO と作業 s は札のまま）・期限・PJ（読むだけ。PJ を付けるのは秘書） → 元のメッセージ（押すとチャットのそこへ）・外のリンク → 本文 → 秘書の作業（畳む）→ 関連メッセージ（畳む）→ 書く欄（下に固定）。
// 書く欄から送った文は、その TODO の札つきでチャットにも出る（chatSend の todo）。開いただけでは何も既読にしない（既読の仕組みはない）。
// 下の画面は動かさない（チャットから開いても、チャットの読んでいた位置を保つ）。描き直しは、中身が変わったときだけ（開け閉めは fold に覚える）。
import { composer } from "../composer.js";
import { on, send } from "../conn.js";
import { fold } from "../fold.js";
import { mdDiv, mdHtml, userBubble } from "../md.js";
import { linkTitle } from "../md-link-logic.js";
import { listedTodo } from "../refs-logic.js";
import { linkRefs, oldRefs } from "../refs.js";
import { S } from "../state.js";
import { $, btn, dayKey, div, dueText, h, hhmm, icon, isDue, when } from "../util.js";
import { mergeItems, threadOf } from "./talk-logic.js";
import { bindTodo, msgRow, pendingFor, quoteRef, sendTodo } from "./talk.js"; // talk の取り決め（chatItem・chatAck の受け）が、この画面より先に走るように、先に読み込む
import { sourceOf, waitingSince } from "./todo-dialog-logic.js";
import { tag as todoTag } from "./todo-tags.js";
import { dueClass } from "./todo.js";
import { TURN_LABELS, markLabel, pjTag, priorityEditable, prioritySelect, priorityTag, weightTag } from "./turns.js";

const NEAR = 80; // 底から、この近さなら「底にいる」とみなす（px）

const D = { id: "", detail: null, missing: false, uiRef: null, sig: "", placed: false, stick: false, deskSig: "" };
const isWork = (id) => /^s\d+$/.test(id); // 作業の番号（s の形）。TODO は t

// ---------------- 部品 ----------------

const host = $("todoDlg");
const scroll = h("div", { class: "dlg-scroll" });
const topId = h("span", { class: "dlg-id" });
const closeBtn = h("button", { type: "button", class: "icon-btn dlg-close", title: "閉じる", "aria-label": "閉じる", html: icon("close"), onclick: () => D.uiRef?.closeDlg() });
const topAct = h("span", { class: "dlg-top-act" }); // 変化・済んだにする（TODO のときだけ。描くたびに作り直す）
const comp = composer({
  placeholder: "メッセージ",
  onSend: (text, images) => {
    const ok = sendTodo(D.id, text, images);
    if (ok) ((D.stick = true), render(true)); // 送ったら底へ（「送信中…」が出る）
    return ok;
  },
});
const foot = h("div", { class: "dlg-foot" }, comp.el);
const box = h("div", { class: "todo-dlg-box", role: "dialog", "aria-modal": "true", "aria-label": "TODO の詳細" }, h("div", { class: "dlg-top" }, topId, topAct, closeBtn), scroll, foot);
host?.replaceChildren(box);
// 送れなかった文は、その TODO の書く欄へ戻す（talk.js の chatAck から呼ばれる）
bindTodo({ restore: (id, text, images) => comp.stash(`todo.${id}`, text, images) });

export const isOpen = () => !!D.id;

// ---------------- 開く・閉じる ----------------

export function open(id, ui) {
  D.uiRef = ui;
  host.hidden = false;
  document.body.classList.add("dlg-open");
  const fitSoon = () => requestAnimationFrame(comp.fit);
  if (D.id !== id) {
    D.id = id;
    D.detail = null;
    D.missing = false;
    D.sig = "";
    D.placed = false;
    D.stick = false;
    D.deskSig = deskSigOf();
    topId.textContent = id;
    box.setAttribute("aria-label", isWork(id) ? "作業の詳細" : "TODO の詳細");
    if (!isWork(id)) comp.setKey(`todo.${id}`);
    scroll.replaceChildren();
  }
  fitSoon();
  ask();
  render(false);
}
export function close() {
  D.id = "";
  D.detail = null;
  D.sig = "";
  host.hidden = true;
  document.body.classList.remove("dlg-open");
  scroll.replaceChildren();
}

const ask = () => D.id && !isWork(D.id) && S.connected && send({ type: "todoOpen", id: D.id });

// 机が変わったとき：この TODO に関わる値（TODO・付いたメッセージの数と最後・付いた作業）が変わったときだけ、取り直す
function deskSigOf() {
  const t = listedTodo(S.desk, D.id);
  const c = S.desk?.todoChat?.[D.id];
  const ws = (S.desk?.works ?? []).filter((w) => w.todo === D.id).map((w) => `${w.id}${w.updatedAt}${w.doneAt ?? ""}`);
  return [t?.updatedAt, t?.doneAt, c?.count, c?.last, ...ws].join("\u0001");
}
export function refresh(what) {
  if (!D.id) return;
  if (what === "desk") {
    const k = deskSigOf();
    if (k !== D.deskSig) ((D.deskSig = k), ask());
  }
  render(false);
}
on("@open", ask);
// 新しいメッセージがこの TODO に付いた（付け替えで外れた）とき、取り直す。付いたものはすぐ足す（取り直しを待たずに出す）
on("chatItem", (m) => {
  const it = m.item;
  if (!D.id || !it) return;
  const has = (it.todos ?? []).includes(D.id);
  if (has && D.detail) D.detail.messages = mergeItems(D.detail.messages ?? [], [it]);
  if (has || D.detail?.messages?.some((x) => x.id === it.id)) (ask(), render(false));
});
// 送信の返事（控えが消える・戻される）。「送信中…」を描き直す
on("chatAck", () => D.id && render(false));
on("todoDetail", (m) => {
  if (m.id !== D.id) return;
  // 古い番号（作業に移ったもの）は、その作業へ回す
  if (!m.todo && m.movedTo) return D.uiRef?.go(`#/tasks/${m.movedTo}`, true);
  D.detail = m;
  D.missing = !m.todo;
  render(false);
});

// ---------------- 描く ----------------

const todoNow = () => listedTodo(S.desk, D.id) ?? D.detail?.todo ?? null; // 一覧にあれば、いまの値（詳細は取り直しの間だけ古い）

function sigOf(t) {
  const d = D.detail;
  const changed = (S.desk?.changes ?? []).some((r) => r.todo === D.id); // 変化のボタンを出すか
  const msgs = (d?.messages ?? []).map((m) => `${m.id}\u0002${m.text}`);
  const ws = (d?.works ?? []).map((w) => JSON.stringify(w));
  return JSON.stringify([t, !!d, D.missing, changed, d?.closed?.ts ?? "", msgs, ws, pendingFor(D.id).map((f) => f.nonce), !!S.desk?.readOnly, S.desk?.turnNames ?? null, S.connected]);
}

// 作業：一覧にあればその値。なければ（7 日より前に済んだもの）サーバーから引いた控え
function workNow() {
  const w = (S.desk?.works ?? []).find((x) => x.id === D.id);
  if (w || !S.desk) return w ?? null;
  const old = oldRefs.get(D.id);
  if (!old) oldRefs.want(D.id);
  return old ?? null;
}
function workSig(w) {
  const t = w?.todo ? (listedTodo(S.desk, w.todo) ?? oldRefs.getTodo(w.todo)) : null;
  return JSON.stringify([w, t && [t.title, t.turn, t.doneAt], !S.desk, oldRefs.waiting(D.id), S.desk?.turnNames ?? null]);
}

function render(force) {
  if (!D.id) return;
  const wk = isWork(D.id);
  const w = wk ? workNow() : null;
  const t = wk ? null : todoNow();
  const sig = wk ? workSig(w) : sigOf(t);
  if (!force && sig === D.sig) return;
  D.sig = sig;
  const near = scroll.scrollHeight - scroll.scrollTop - scroll.clientHeight < NEAR;
  const top = scroll.scrollTop;
  scroll.replaceChildren(...(wk ? buildWork(w) : build(t)));
  topAct.replaceChildren(...(wk ? [] : actions(t)));
  const footWas = foot.hidden;
  foot.hidden = wk || !!S.desk?.readOnly || (!t && (D.missing || !!D.detail));
  if (footWas && !foot.hidden) comp.fit(); // 隠れている間に欄の高さが 0 で決まっていることがあるので、出したら合わせ直す
  const bottom = () => (scroll.scrollTop = scroll.scrollHeight);
  if (wk) scroll.scrollTop = top;
  else if (!D.placed) scroll.scrollTop = 0; // 開いたときは、題名と元のメッセージが見える先頭から
  else if (D.stick || (near && fold.get("dlg:thread", false))) {
    bottom();
    requestAnimationFrame(bottom); // 高さが落ち着いたあと（リンクの作り直しなど）にもう一度
    D.stick = false;
  } else scroll.scrollTop = top;
  if (D.detail || D.missing) D.placed = true;
}

// 状態の札：待ちはそのまま、無印は印（新規・返信あり・実施中）。印は、付いたチャットの書き込みだけから決まる（サーバーの todoDetail.mark）。
// 待ちには、いつから待っているかを札の横に添える（待ちの TODO でいちばん知りたいのは、待ち始めてからの長さ）
const stateTag = (t) => {
  if (!t.turn) {
    const m = D.detail?.mark ?? null;
    return m ? h("span", { class: `tag-turn mark m-${m}`, text: markLabel(m) }) : null;
  }
  if (!TURN_LABELS[t.turn]) return h("span", { class: "tag-turn t-odd", text: `区分がおかしい（${t.turn}）` });
  const since = waitingSince(t, S.desk?.steps);
  return h(
    "span",
    { class: "dlg-state" },
    h("span", { class: `tag-turn t-${t.turn}`, text: TURN_LABELS[t.turn] }),
    since ? h("span", { class: "dlg-since", text: `${when(since)} から`, title: `待ちになった日時：${when(since)}` }) : null,
  );
};

// 畳める区分（開け閉めは fold に覚える。既定は dflt）
function sec(key, dflt, title, n, kids) {
  const d = h("details", { class: "dlg-sec" }, h("summary", {}, h("span", { text: title }), h("span", { class: "count", text: String(n) })), ...kids.filter(Boolean));
  d.open = fold.get(key, dflt);
  d.ontoggle = () => fold.set(key, d.open, dflt);
  return d;
}

// 上の帯の操作：変化（その TODO に絞った変化の一覧へ。記録があるときだけ）・済んだにする（済んだ TODO は戻す。どちらも確かめを出す）
function actions(t) {
  if (!t) return [];
  const done = !!t.doneAt;
  const changed = (S.desk?.changes ?? []).some((r) => r.todo === t.id);
  return [
    changed ? btn("変化", () => D.uiRef?.go(`#/changes/${encodeURIComponent(t.id)}`), "sm", "changes") : null,
    done ? btn("戻す", () => confirm(`済んだから戻します：${t.title}`) && send({ type: "todoReopen", id: t.id }), "sm", "undo") : btn("済んだにする", () => confirm(`済んだにします：${t.title}`) && send({ type: "todoDone", id: t.id }), "sm", "check"),
  ].filter(Boolean);
}

// 済んだ TODO の、閉じた理由（最後の done の要約。詳しい説明があれば、押すと開く）。既定は畳む
function closedEl(c) {
  const head = [h("time", { text: when(c.ts) }), linkRefs(h("span", { text: c.summary.replace(/^済んだ[：:]\s*/, "") }))];
  if (!c.detail) return h("div", { class: "dlg-closed" }, ...head);
  return h("details", { class: "dlg-closed" }, h("summary", {}, ...head), h("div", { class: "dlg-closed-d" }, linkRefs(mdDiv(c.detail))));
}

// 元のメッセージ（元の言葉と元の場所を 1 つの箱に。押す先は、m ならチャットのそこ・URL なら別のタブ・ファイルのパスなら画面のファイル表示）と、本文の GitHub の Issue・PR の札
function source(t) {
  const { quote, chat, url, path, other, label, links } = sourceOf(t);
  const text = quote ? h("span", { class: "dlg-quote-t", text: quote }) : null;
  const out = [];
  if (chat) out.push(h("a", { class: "dlg-quote", href: `#/chat/${chat}`, title: "チャットで開く" }, text, h("span", { class: "dlg-quote-id", text: chat })));
  else if (url) out.push(h("a", { class: "dlg-quote", href: url, target: "_blank", rel: "noopener noreferrer", title: url }, text, h("span", { class: "dlg-quote-id", html: icon("ext") }, h("span", { text: label }))));
  else if (path) out.push(h("a", { class: "dlg-quote file-link", data: { path }, title: linkTitle(path) }, text, h("span", { class: "dlg-quote-id", text: path })));
  else if (quote || other) out.push(h("div", { class: "dlg-quote" }, text, other ? linkRefs(h("span", { class: "dlg-quote-id", text: other })) : null));
  if (links.length) out.push(h("div", { class: "dlg-links" }, ...links.map(({ url: u, label: l }) => h("a", { class: "dlg-link", href: u, target: "_blank", rel: "noopener noreferrer", title: u, html: icon("ext") }, h("span", { text: l })))));
  return out;
}

function build(t) {
  const d = D.detail;
  if (!t) return [div("empty", D.missing ? "この TODO は見つかりません（消えたか、番号が違います）" : "読み込み中…")];
  const done = !!t.doneAt;
  // 子に null を混ぜない（replaceChildren に渡すと「null」の文字になる）。無いものは push で足さない
  const out = [
    h(
      "div",
      { class: "dlg-head" },
      h("h2", { class: "dlg-title", text: t.title }),
      h(
        "div",
        { class: "dlg-meta" },
        done ? h("span", { class: "tag-turn t-done", text: "済み" }) : stateTag(t),
        weightTag(t),
        priorityEditable(t) ? prioritySelect(t, (priority) => send({ type: "todoPriority", id: t.id, priority })) : priorityTag(t),
        pjTag(t),
        t.due ? h("span", { class: `due ${done || t.turn ? "" : dueClass(t.due)}`, text: isDue(t.due) ? `期限 ${dueText(t.due)}` : "期限がおかしい" }) : null,
      ),
    ),
    ...(done && d?.closed ? [closedEl(d.closed)] : []),
    ...source(t),
  ];
  // 説明（本文）：サーバーがサニタイズした HTML をそのまま置く（画面ではスクリプトを動かさない）。タグのない古い本文は Markdown のまま。
  // 画像のパスと、ファイルへのリンクは、文（mdDiv）と同じ書き換えを通す（mdHtml。サーバーがローカルのパスだけ通している）
  if (t.bodyHtml) out.push(h("div", { class: "dlg-block" }, linkRefs(mdHtml(t.bodyHtml, "dlg-body desc"))));
  else if (t.body) out.push(h("div", { class: "dlg-block" }, linkRefs(mdDiv(t.body, "dlg-body"))));
  if (!d) return [...out, div("muted", "読み込み中…")];
  const works = d.works ?? [];
  if (works.length) out.push(sec("dlg:memo", false, "秘書の作業", works.length, works.map(workEl)));
  out.push(...thread(d.messages ?? []));
  return out;
}

// 作業の詳細。TODO の詳細と同じ枠（題名・札・区切りの区分）で、メモと付いている TODO を出す
function buildWork(w) {
  if (!w) return [div("empty", !S.desk || oldRefs.waiting(D.id) ? "読み込み中…" : "この作業は見つかりません（消えたか、番号が違います）")];
  const out = [
    h(
      "div",
      { class: "dlg-head" },
      h("h2", { class: "dlg-title", text: w.title }),
      h("div", { class: "dlg-meta" }, w.doneAt ? h("span", { class: "tag-turn t-done", text: "済み" }) : null, priorityTag(w), w.due ? h("span", { class: `due ${w.doneAt ? "" : dueClass(w.due)}`.trim(), text: isDue(w.due) ? `期限 ${dueText(w.due)}` : "期限がおかしい" }) : null),
    ),
  ];
  if (w.memo) out.push(h("div", { class: "dlg-block" }, h("h3", { text: "メモ" }), linkRefs(mdDiv(w.memo, "dlg-body")), w.memoAt ? h("time", { class: "dwork-at", text: when(w.memoAt) }) : null));
  if (w.todo) {
    const t = listedTodo(S.desk, w.todo) ?? oldRefs.getTodo(w.todo);
    if (!t) oldRefs.want(w.todo); // 7 日より前に済んだ TODO は、サーバーから引く（届くまでは番号だけの札）
    out.push(h("div", { class: "dlg-block" }, h("h3", { text: "TODO" }), todoTag(t ?? { id: w.todo })));
  }
  return out;
}

function workEl(w) {
  return h(
    "div",
    { class: `dwork${w.doneAt ? " done" : ""}` },
    h("div", { class: "dwork-h" }, h("a", { class: "todo-link", href: `#/tasks/${w.id}`, text: w.id }), h("span", { class: "dwork-title", text: w.title }), priorityTag(w), w.doneAt ? h("span", { class: "tag-turn t-done", text: "済み" }) : null),
    w.memo ? h("div", { class: "dwork-memo" }, linkRefs(mdDiv(w.memo)), w.memoAt ? h("time", { class: "dwork-at", text: `メモ ${when(w.memoAt)}` }) : null) : null,
  );
}

// 関連メッセージ（0 件なら欄を出さない）：時刻順。間にほかの話があれば件数。まだ届いていない送信の「送信中…」は、畳みの外（書く欄のすぐ上）に出す
function thread(messages) {
  const list = threadOf(messages);
  const kids = [];
  let day = "";
  for (const { msg: m, gap } of list) {
    const k = dayKey(m.ts);
    if (gap) kids.push(div("dlg-gap", `間にほかの話 ${gap} 件`));
    const mine = m.by === "user";
    const bodyEl = mine ? userBubble(m.text ?? "", true) : mdDiv(m.text ?? "", "post-body bubble-sec");
    bodyEl.classList.add("msg-body");
    linkRefs(bodyEl);
    kids.push(msgRow({ mine, reply: m.replyTo ? quoteRef(m.replyTo) : null, body: bodyEl, meta: [h("b", { class: "msg-name", text: mine ? "あなた" : "秘書" }), h("a", { class: "msg-id", href: `#/chat/${m.id}`, text: m.id, title: "チャットで開く" }), h("time", { text: k === day ? hhmm(m.ts) : when(m.ts) })] }));
    day = k;
  }
  const sending = pendingFor(D.id).map((f) => msgRow({ mine: true, body: userBubble(f.text, false), meta: [h("time", { text: hhmm(f.ts) }), h("span", { class: "msg-id", text: "送信中…" })], cls: "pending" }));
  return [list.length ? sec("dlg:thread", false, "関連メッセージ", list.length, kids) : null, sending.length ? h("div", { class: "dlg-pending" }, ...sending) : null].filter(Boolean);
}
