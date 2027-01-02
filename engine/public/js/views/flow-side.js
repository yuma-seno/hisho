// ノードの詳細の中身（どのノードも同じ。欄そのものは node-pane.js）：概要（説明と、下に固定した回答欄）と会話。
// 一覧（snapshot）にカードはないので、開いたときに todoOpen で取る。snapshot にない古いノードは、届いた詳細だけで描く。
// 回答欄の値と開け閉めはノードごとに持ち、机の更新・タブの移動・断られた送信では消さない
import { composer } from "../composer.js";
import { on, send } from "../conn.js";
import { answerOf, formOf } from "../flow-form.js";
import { mdDiv, userBubble } from "../md.js";
import { linkTitle } from "../md-link-logic.js";
import { linkRefs } from "../refs.js";
import { S } from "../state.js";
import { div, esc, h, hhmm, toast, when } from "../util.js";
import { cardDesc, showOption } from "./card-desc.js";
import { formHtml, readValues, sync, writeValues } from "./flow-card.js";
import { checkBtn, counts, crossAfters, dueEl, isParent, stateLabel, who } from "./flow-words.js";
import { sourceOf } from "./source-logic.js";
import { makeNonce, threadOf } from "./talk-logic.js";
import { bindTodo, msgRow, pendingFor, quoteRef, sendTodo } from "./talk.js"; // talk の受け（chatItem・chatAck）が先に走るように、ここで読み込む
import { priorityEditable, prioritySelect, priorityTag, weightTag } from "./turns.js";

const TABS = { info: "概要", chat: "会話" };
let tab = "info";
let id = null; // 出しているノード
let M = null;
let el = null; // 右の欄
let redraw = () => {};
let canFlow = false; // 「流れで見る」を出せる場所か（「全体の流れ」の上では出さない）
let moved = () => {}; // 聞いた番号が今と違ったときの移り先
const details = new Map(); // id → todoDetail
let asked = null; // 詳細を頼んだノード（机が変わったら頼み直す）
const answers = new Map(); // id → 回答欄の値
const sending = new Map(); // nonce → 回答を送ったノードの id
const refused = new Map(); // id → 回答が断られた理由
const opened = new Set(); // 回答欄を開いているノード（はじめは閉じている）

const comp = composer({
  placeholder: "このノードについて聞く・指示する",
  onSend: (text, images) => {
    const ok = sendTodo(id, text, images);
    if (ok) redraw();
    return ok;
  },
});
bindTodo({ restore: (node, text, images) => comp.stash(`node.${node}`, text, images) });

on("todoDetail", (m) => {
  details.set(m.id, m);
  if (m.id !== id) return;
  if (m.node && m.node.id !== m.id) moved(m.id, m.node.id);
  else redraw();
});
on("chatAck", (m) => {
  const node = sending.get(m.nonce);
  if (node === undefined) return el && redraw(); // 会話の欄から送った文の返事：「送信中…」を消す
  sending.delete(m.nonce);
  if (m.error) {
    refused.set(node, String(m.error));
    asked = null; // 問いが変わっていれば、新しい問いを取る
  } else {
    answers.delete(node);
    opened.delete(node);
    refused.delete(node);
    toast("回答を送りました");
  }
  if (el) redraw();
});
on("@close", () => sending.clear());

export const refetch = () => (asked = null);

// ノードの中身：一覧にあるものが先（新しい）。カードは詳細から。一覧にない古いノードは詳細だけ
function lookup(nodeId) {
  const listed = M.byId.get(nodeId);
  const d = details.get(nodeId);
  const card = d?.node?.card;
  if (listed) return { x: { ...listed, card, askRev: d?.node?.askRev ?? listed.askRev }, listed: true, parent: isParent(M, listed), d };
  return d?.node ? { x: d.node, listed: false, parent: d.parent, d } : null;
}

// 回答欄を出すか：あなたの番の葉で、問いのカードがあるなら届いてから
const answerable = (v) => v.listed && !v.parent && M.screen(M.byId.get(v.x.id)) === "you" && (!v.x.hasCard || !!v.x.card);

// 中身が変わったときだけ書き換える（読んでいた位置・入力中のカーソルを保つ）。書き換えたら true
function put(box, html) {
  if (box._html === html) return false;
  box.innerHTML = box._html = html;
  return true;
}

export function check(nodeId, title, reopen) {
  // 送る種類は字で書き分ける（protocol の試験が、画面の送る種類を字で拾う）
  const sent = reopen ? send({ type: "todoReopen", id: nodeId }) : send({ type: "todoDone", id: nodeId });
  if (!sent) return toast("サーバーにつながっていません");
  if (reopen) return toast(`戻しました：${title}`);
  toast(`済んだにしました：${title}`, { label: "戻す", run: () => check(nodeId, title, true) });
}

const sec = (title, body) => (body ? `<h3>${title}</h3>${body}` : "");
const para = (text) => (text ? `<p>${esc(text)}</p>` : "");

// 説明の上：中の数・読み込み中・説明がないノードのひとこと
function aboveDesc(v) {
  const { x } = v;
  const n = v.parent && v.listed ? M.sum(M.byId.get(x.id)) : null;
  return (
    (n ? `<div class="fl-counts">${counts(n)}<span class="fl-prog">済 ${n.done}/${n.total}</span></div>` : "") +
    (x.hasCard && !x.card ? `<p class="fl-q-sub">読み込み中…</p>` : "") +
    (!x.card?.html && x.note ? `<p class="fl-ask">${esc(x.note)}</p>` : "")
  );
}

// 元の言葉と元の場所（押す先は、m ならチャットのそこ・URL なら別のタブ・ファイルのパスなら画面のファイル表示）
function sourceHtml(x) {
  const { quote, chat, url, path, other, label, links } = sourceOf({ quote: x.quote, link: x.link, body: x.memo });
  if (!quote && !chat && !url && !path && !other) return "";
  const text = quote ? `<span>${esc(quote)}</span>` : "";
  const box = chat
    ? `<a class="fl-source" href="#/chat/${chat}" title="チャットで開く">${text}<small>${chat}</small></a>`
    : url
      ? `<a class="fl-source" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${text}<small>${esc(label)}</small></a>`
      : path
        ? `<a class="fl-source file-link" data-path="${esc(path)}" title="${esc(linkTitle(path))}">${text}<small>${esc(path)}</small></a>`
        : `<div class="fl-source">${text}<small>${esc(other ?? "")}</small></div>`;
  const out = links.map((l) => `<a class="btn sm" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.label)}</a>`).join(" ");
  return `<h3>元の言葉</h3>${box}${out}`;
}

// 説明の下：控えと出どころ
function belowDesc(v) {
  const { x } = v;
  const cross = v.listed ? crossAfters(M, M.byId.get(x.id)) : [];
  return (
    sec("ほかの仕事との前後", cross.map(para).join("")) +
    (x.doneAt ? sec(x.dropped ? "取りやめ" : "済んだ", `<p>${esc(x.doneNote ?? "")} <small class="fl-q-sub">${esc(when(x.doneAt))}・${x.doneBy === "user" ? "あなた" : "秘書"}</small></p>`) : "") +
    `<div class="fl-memo"></div>` +
    sourceHtml(x) +
    `<p><a href="#/flow?changes=${encodeURIComponent(x.id)}">このノードの履歴</a></p>`
  );
}

function headHtml(v) {
  const { x, listed, d } = v;
  const path = listed ? M.ancestors(x.id).reverse().map((a) => M.byId.get(a).title) : d.path;
  const state = listed ? M.screen(M.byId.get(x.id)) : x.doneAt ? "done" : "later";
  const count = S.desk.todoChat?.[x.id]?.count;
  return (
    `<button type="button" class="icon-btn fl-x" data-act="close" title="閉じる" aria-label="閉じる">×</button>${canFlow && listed ? `<button type="button" class="btn sm fl-toflow" data-act="toflow">流れで見る</button>` : ""}<div class="fl-crumb">${path.map(esc).join(" › ")}</div><h2>${esc(x.title)}</h2>` +
    `<div class="fl-meta s-${state}"><span class="fl-kind">${listed ? stateLabel(M, M.byId.get(x.id)) : x.dropped ? "取りやめ" : "済"}</span>${state === "done" ? "" : dueEl(x.due)}${weightTag(x)?.outerHTML ?? ""}<span class="fl-pri">${priorityEditable(x) ? "" : (priorityTag(x)?.outerHTML ?? "")}</span>` +
    (x.who ? `<span class="fl-owner">${x.kind === "wait" ? "相手" : "担当"} ${who(x)}</span>` : "") +
    `<span class="tag-id">${esc(x.id)}</span>${v.parent ? "" : checkBtn(x, S.desk.readOnly)}</div>` +
    `<div class="fl-stabs" role="tablist">${Object.entries(TABS).map(([k, label]) => `<button type="button" role="tab" class="fl-stab${tab === k ? " on" : ""}" aria-selected="${tab === k}" data-side="${k}">${label}${k === "chat" && count ? ` ${count}` : ""}</button>`).join("")}</div>`
  );
}

// 右の欄の骨組み。同じノード・同じ形のあいだは作り直さない
function frame(shape) {
  if (el._shape === shape) return el._parts;
  el._shape = shape;
  const head = h("div", { class: "fl-side-h" });
  const body = h("div", { class: "fl-side-b" });
  const parts = { head, body };
  if (tab === "chat") {
    parts.msgs = h("div", { class: "fl-scrolls" });
    comp.setKey(`node.${id}`);
    body.append(parts.msgs, comp.el);
    requestAnimationFrame(comp.fit);
  } else {
    for (const key of ["above", "card", "below", "bar", "foot"]) parts[key] = h("div", { class: `fl-${key}` });
    parts.form = h("form", { class: "fl-form" });
    parts.answer = h("div", { class: "fl-answer" }, parts.bar, parts.form, parts.foot);
    // 回答欄は説明の上に重ねず、下に並べる：開いた分だけ説明の見える高さが減り、末尾が隠れない
    body.append(h("div", { class: "fl-decide" }, parts.above, parts.card, parts.below), parts.answer);
  }
  el.replaceChildren(head, body);
  return (el._parts = parts);
}

function messagesEls(messages) {
  const out = [];
  for (const { msg: m, gap } of threadOf(messages)) {
    if (gap) out.push(div("fl-gapnote", `間にほかの話 ${gap} 件`));
    const mine = m.by === "user";
    const body = mine ? userBubble(m.text ?? "", true) : mdDiv(m.text ?? "", "post-body bubble-sec");
    body.classList.toggle("answer-body", !!m.answer);
    body.classList.add("msg-body");
    out.push(msgRow({ mine, reply: m.replyTo ? quoteRef(m.replyTo) : null, body: linkRefs(body), meta: [h("b", { class: "msg-name", text: mine ? "あなた" : "秘書" }), h("a", { class: "msg-id", href: `#/chat/${m.id}`, text: m.id, title: "チャットで開く" }), h("time", { text: when(m.ts) })] }));
  }
  for (const f of pendingFor(id)) out.push(msgRow({ mine: true, body: userBubble(f.text, false), meta: [h("time", { text: hhmm(f.ts) }), h("span", { class: "msg-id", text: "送信中…" })], cls: "pending" }));
  return out.length ? out : [div("fl-q-sub", "まだ会話はありません。")];
}

function renderInfo(v, parts) {
  const { x } = v;
  const c = x.card ?? {};
  if (put(parts.above, aboveDesc(v))) linkRefs(parts.above);
  // 説明は、中身が変わったときだけ作り直す（読んでいた位置と再生中の動画を保つ）
  if (parts.card._html !== c.html) {
    parts.card._html = c.html;
    parts.card.replaceChildren(c.html ? cardDesc(c.html) : "");
  }
  if (put(parts.below, belowDesc(v))) {
    linkRefs(parts.below);
    if (x.memo) parts.below.querySelector(".fl-memo").append(h("h3", { text: "メモ" }), linkRefs(mdDiv(x.memo)));
  }
  const ask = answerable(v);
  const open = ask && opened.has(x.id);
  const fields = ask ? formOf(x) : [];
  const answered = v.listed && !v.parent && M.state(M.byId.get(x.id)) === "answered";
  const rec = c.options?.find((o) => o.value === c.recommend)?.label;
  put(
    parts.bar,
    ask
      ? `<span class="fl-rec">${rec ? `秘書のおすすめ：<b>${esc(rec)}</b>` : ""}</span><button type="button" class="btn${open ? "" : " primary"}" data-act="fold" aria-expanded="${open}">${open ? "閉じる" : "回答する"}</button>`
      : answered
        ? `<p class="fl-q-sub">回答を受け取りました。秘書が引き取ります。直すときは「会話」に書いてください。</p>`
        : "",
  );
  parts.answer.hidden = !ask && !answered;
  const formChanged = put(parts.form, ask ? formHtml(fields) : "");
  const busy = [...sending.values()].includes(x.id);
  const no = refused.get(x.id);
  put(parts.foot, ask ? `${no ? `<p class="fl-refused" role="alert">送れませんでした：${esc(no)}（入力は残しています）</p>` : ""}<span class="fl-rest"></span><button type="button" class="btn primary" data-act="answer">この内容で進める</button>` : "");
  parts.form.hidden = parts.foot.hidden = !open;
  if (formChanged && ask) writeValues(parts.form, fields, answers.get(x.id) ?? {});
  const values = answers.get(x.id) ?? {};
  showOption(parts.card, c, values.choice);
  if (!ask) return;
  sync(el, fields, values);
  if (busy || S.desk.readOnly) parts.foot.querySelector('[data-act="answer"]').disabled = true;
}

// 右の欄を描く。show：出すノードの id（なければ欄を隠す）
export function renderSide(box, model, show, { again, renamed, toFlow }) {
  [el, M, id, redraw, moved, canFlow] = [box, model, show, again, renamed, toFlow];
  el.hidden = !id;
  if (!id) return void (el._shape = null);
  if (asked !== id) send({ type: "todoOpen", id: (asked = id) });
  const v = lookup(id);
  if (!v) {
    el._shape = null;
    const gone = details.has(id);
    el.replaceChildren(h("div", { class: "fl-side-h" }, h("button", { type: "button", class: "icon-btn fl-x", data: { act: "close" }, "aria-label": "閉じる", text: "×" }), h("h2", { text: gone ? `${id} は見つかりません` : "読み込み中…" })));
    return;
  }
  const parts = frame(`${id}/${tab}`);
  if (put(parts.head, headHtml(v)) && priorityEditable(v.x))
    parts.head.querySelector(".fl-pri").replaceChildren(prioritySelect(v.x, (priority) => send({ type: "todoPriority", id: v.x.id, priority })));
  if (tab === "info") return renderInfo(v, parts);
  const messages = v.d?.messages ?? [];
  const sig = JSON.stringify([messages, pendingFor(id).map((f) => f.text)]);
  if (parts.msgs._html === sig) return;
  const stick = parts.msgs._html === undefined || parts.msgs.scrollHeight - parts.msgs.scrollTop - parts.msgs.clientHeight < 80;
  parts.msgs._html = sig;
  parts.msgs.replaceChildren(...messagesEls(messages));
  if (stick) parts.msgs.scrollTop = parts.msgs.scrollHeight;
}

export function setSideTab(next) {
  tab = next;
  redraw();
}

export function onAnswer() {
  const v = lookup(id);
  if (!v || !el._parts?.form) return;
  const fields = formOf(v.x);
  const values = readValues(el._parts.form, fields);
  answers.set(id, values);
  sync(el, fields, values);
  showOption(el._parts.card, v.x.card ?? {}, values.choice);
}

export function toggleAnswer() {
  if (!opened.delete(id)) opened.add(id);
  redraw();
}

export function sendAnswer() {
  const v = lookup(id);
  if (!v) return;
  const nonce = makeNonce();
  const values = answerOf(formOf(v.x), answers.get(id) ?? {});
  if (!send({ type: "answerSend", nonce, id, rev: v.x.askRev, values })) return toast("サーバーにつながっていません");
  sending.set(nonce, id);
  refused.delete(id);
  redraw();
}
