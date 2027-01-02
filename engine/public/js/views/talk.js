// チャット：あなたと秘書の 1 本の会話（名前を chat.js にしないのは、エージェントの会話用の chat.js があるため）。
// 情報（ID・名前・時刻）は吹き出しの下、付いた TODO は左の帯と見出し（todo-tags.js）。
// 引用：メッセージ（秘書もあなたも）の「引用」（いつも小さく出ている）を押すと、書く欄の上に元の頭が出る（× で外す）。送ると、そのメッセージの上に元の頭が小さく付く（どの問いへの答えかを示す）。
// 書く欄は下に固定。上へ読み足す（chatRange）。送るときは nonce を付け、ack が来るまで控えを持つ（3.2）。
// 右の欄の会話（flow-side.js）の書く欄から送る文も、ここで控えを持ち（sendTodo）、返事（chatAck）を受ける。会話の欄から送った文は、チャットにも出る（その TODO の札つき）。
import { composer } from "../composer.js";
import { on, send } from "../conn.js";
import { fold } from "../fold.js";
import { mdDiv, userBubble } from "../md.js";
import { linkRefs, oldRefs } from "../refs.js";
import { pullNode } from "../refs-logic.js";
import { S } from "../state.js";
import { chatSearch } from "./chat-search.js";
import { avatar, btn, dayKey, div, dueText, h, hhmm, icon, SECRETARY, store, toast } from "../util.js";
import { acceptItem, anchorDelta, answeredIds, applyReply, BOTTOM, BUBBLE_IMG_MAX_H, bodyKey, canMark, chatSendMsg, failPlan, FREE, fromTodoOf, gestureEvents, haveLatestWindow, imgFail, imgRemember, imgReserve, imgSizes, inflightAck, inflightAdopt, inflightDrop, inflightHas, inflightResend, inflightRetry, inflightSettle, isUserScroll, mergeItems, newestSeen, nextIntent, numOf, pickAnchor, planPlace, readAdvance, readLimit, quoteHead, refSig, resumeUnread, seekPlan, seekStep, shiftAnchor, stickyTop, submitChat, unreadPlan, userGate, webStore, whyText } from "./talk-logic.js";
import * as tags from "./todo-tags.js";

const PAGE = 50; // 1 回に読む件数
const SEEK_MAX = 10; // 飛び先が読み込んだ分より古いとき、読み足す回数の上限（50 件 × 10）
const SETTLE = 150; // ユーザーの操作（scroll）が止まってから、置き直してよくなるまで（ms）
const KEY = "chat";

// 控えの置き場（sessionStorage。キーは "ws.inflight.<nonce>"）。タブごとに分かれ、同じタブの読み込み直しでは残る（localStorage だと、ほかのタブが、画像を持たない控えを見つけて消してしまう）。
// 文・付け先の TODO（会話の欄から送ったとき）・画像の枚数だけ置く（画像は大きく、入りきらないので、下の inflightImages に持つ）
const inflightStore = webStore(sessionStorage);
try {
  inflightAdopt(webStore(localStorage), inflightStore); // 前の版が localStorage に置いた控えは、このタブへ移す（画像はもうないので、画像つきなら、最初の窓で書けたかを確かめて決まる）
} catch {}

// 読み込んだ画像の寸法の控え（localStorage）。次に描くとき、読み込む前に枠を取る（画像が伸びて、下の中身が押し出されない）。localStorage が使えなくても、控えないだけ
let imgSize;
try {
  imgSize = imgSizes(webStore(localStorage, "imgsize."));
} catch {
  imgSize = imgSizes({ get: () => undefined, set: () => false }); // localStorage に触れない（制限されたブラウザー）。控えずに動く
}

const inflightImages = new Map(); // nonce → 送った画像（このページの中だけ。再読み込みすると、画像つきの控えは、最初の窓で書けたかを確かめて、書けていなければ書く欄に戻す）

const T = {
  items: [], // 読み込んだメッセージ（番号の古い順）
  hasMore: false,
  loaded: false,
  pendingBefore: null, // いま頼んでいる読み足しの before（先頭の ID）。返事の before と突き合わせる。つながりが切れたら消す
  asked: false, // 最初の窓を頼んだか
  focus: null, // 飛ぶ先の ID
  seek: 0, // 飛び先を探して読み足した回数
  reach: 0, // 探して読み足してよい回数の上限（0＝ふだんの SEEK_MAX。検索から飛ぶときは Infinity＝見つかるか尽きるまで）
  sig: "",
  topSig: "",
  shown: false, // チャットの画面が前に出ているか（外へ出る leave で false）
  unread: null, // 未読の最初を決めている間の状態 { seek: 読み足した回数, move: 決めたとき線へ置くか, wait: 最新の窓が届くまで決めない }（決まったら null。開いたとき・画面やフォーカスが戻ったとき・つながりが切れたときに立つ）
  line: "", // 未読の線を引く、メッセージの ID（決めるのは上のとき。読んでいる間は動かさない）
  sent: "", // この画面が送った既読の位置
  intent: BOTTOM, // 位置の持ち主（BOTTOM・{ msg: ID }・FREE）。置くのは apply だけ、変えるのは nextIntent の出来事だけ（talk-logic.js）
  uiRef: null,
};
const searchBtn = chatSearch({ jump: (id, reach) => jump(id, reach) }); // 見出しの虫めがね。検索の中身は chat-search.js
const gate = userGate(() => Date.now(), SETTLE); // ユーザーが log を触っている間は、置き直さない

// ---------------- 部品 ----------------

const itemsEl = div("items");
const topBox = div("talk-top");
// 自由に読んでいる間の位置の保ちは、ブラウザーのスクロール固定（overflow-anchor）が使えれば、それに任せる。使えない端末（iOS Safari）だけ、自前の目印（hold）で保つ（.own-hold は固定を切る）
const OWN_HOLD = !globalThis.CSS?.supports?.("overflow-anchor", "auto");
const logEl = h("div", { class: `log${OWN_HOLD ? " own-hold" : ""}`, "aria-live": "polite" }, topBox, itemsEl);
const latestBtn = h("button", { type: "button", class: "latest-btn", hidden: true, onclick: toBottom }, h("span", { html: icon("down") }), h("span", { text: "最新へ" }));
const roBanner = div("banner", "いまは読み取り専用です（書き込めません）");
roBanner.hidden = true;
let shownReply = ""; // 書く欄の上に出している引用の印（showReply が比べる）。comp の作成中に onReply が呼ばれるので、先に置く
const comp = composer({
  placeholder: "メッセージ",
  onSend: (text, images, replyTo) => doSend(text, images, replyTo),
  onReply: (id) => showReply(id),
});
comp.setKey(KEY);
const root = h("div", { class: "chat talk" }, roBanner, h("div", { class: "log-wrap" }, logEl, latestBtn), comp.el);

// ---------------- 開く ----------------

// 読んでいた位置（いちばん下にいれば null）。同じ回に戻ったとき show に渡る
export const position = () => (nearBottom() ? null : anchorNow());

export function show(route, ui, keep = null) {
  T.uiRef = ui;
  if (keep) T.unread = null;
  else if (!T.shown) T.unread = { seek: 0, move: !route.focus }; // 外から開いた：未読の最初を決める（飛び先の指定があれば、位置は動かさず、線だけ）
  T.shown = true;
  ui.setHead({ title: "チャット", actions: [searchBtn] });
  ui.view.replaceChildren(root);
  requestAnimationFrame(comp.fit);
  T.focus = route.focus || null;
  T.seek = 0;
  T.reach = 0;
  T.win = haveLatestWindow(T.loaded, S.connected); // 読み込み済みでつながっていれば、手元が最新の窓（足りない手元より新しい飛び先は、待たない）。そうでなければ最初の窓を待つ
  T.inChat = false; // 外から開いた
  intend(keep ? { type: "giveup", fromBottom: Infinity } : { type: "open" }); // 読んでいた位置へ戻るときは、下へ寄せない
  if (!T.loaded) ask(); // 読み込み済みなら頼み直さない（つなぎ直しは @open が頼む）
  render(true, null, keep);
  if (T.focus) seekOn();
  openUnread();
}
export function refresh(what) {
  if (what === "desk" || what === "conn" || what === "refs") render(false); // refs：付いた古い TODO（7 日より前に済んだもの）の答えが届いた
  if (what === "desk") openUnread(); // 既読の位置が届いたら、未読の最初を決める
}
export function leave() {
  T.focus = null;
  T.shown = false;
  clearTimeout(seenTimer);
}

// 最初の窓（新しい 50 件）を頼む。つなぎ直したときも頼み直す
function ask() {
  T.asked = true; // まだつながっていなければ、つながったとき（@open）に頼む
  if (!S.connected) return;
  send({ type: "chatRange", before: null, limit: PAGE });
}
on("@open", () => {
  // 控えが残っていれば、チャットを開いていなくても最初の窓を頼む（画像を失った控えを、窓で確かめて書く欄に戻すため。会話の欄から送ったものも同じ）
  if (T.asked || inflightRetry(inflightStore, inflightImages).length) ask();
  // 送ったのに ack が来なかった文は、同じ nonce で送り直す（サーバーが重複を捨てる）。画像を失ったもの（読み込み直し）は、最初の窓が届いてから決める（下の chat）
  for (const f of inflightResend(inflightStore, inflightImages)) send(chatSendMsg(f));
});

on("@close", () => {
  T.pendingBefore = null; // 返事はもう来ない
  renderTop();
  resume(); // つなぎ直したあとの窓で、未読の最初を決め直す（離れている間に届いた分を線で分ける）
});

// 古い方を 1 窓読み足す。頼んだ before を控え（pendingBefore）、返事と突き合わせる（talk-logic.js の classify）
function more() {
  if (!T.hasMore || T.pendingBefore !== null || !T.items.length) return false;
  const before = T.items[0].id;
  if (!send({ type: "chatRange", before, limit: PAGE })) return false;
  T.pendingBefore = before;
  renderTop();
  return true;
}

on("chat", (m) => {
  const r = applyReply({ items: T.items, hasMore: T.hasMore, pendingBefore: T.pendingBefore }, m);
  if (r.kind === "drop") return; // 古い頼みの返事
  const keep = (x) => ((T.items = x.items), (T.hasMore = x.hasMore), (T.pendingBefore = x.pendingBefore));
  if (r.kind === "older") {
    // 古い方への読み足し：今の位置（下からの距離）を保ったまま足す
    const anchor = logEl.scrollHeight - logEl.scrollTop;
    keep(r);
    render(false, anchor);
    seekOn();
    openUnread();
    return;
  }
  // つないで最初の窓：画像を失った控え（読み込み直し）が、窓にあればサーバーに書けているので黙って消し、なければ書く欄（会話の欄から送ったものは、その欄）に文を戻す
  const back = inflightSettle(inflightStore, inflightImages, Array.isArray(m.items) ? m.items : []);
  const first = !T.loaded;
  T.win = true; // 飛んだあとの最初の窓が来た（これで足りない手元より新しい飛び先は、待たない）
  keep(r); // 手元と混ぜる（上へ読み進めた分を捨てない）。戻す（引用の頭を出す）のは、窓を入れたあと
  if (r.replaced) intend({ type: "latest" }); // 手元と窓がつながらず置き換えた（読んでいた位置の先がなくなった）：いちばん下へ戻す
  T.loaded = true;
  for (const f of back) (f.todo ? restoreTodo(f.todo, f.text, []) : comp.stash(KEY, f.text, [], f.replyTo));
  if (back.length) toast("画像つきの送信が届いていませんでした。文を書く欄に戻しました（画像は付け直してください）");
  render(first, first ? 0 : null); // 最初に開いたときは、いちばん下から始める（飛び先を探している間も、そこに留める）
  if (T.focus) seekOn(); // 探している途中でつなぎ直したときも、続ける
  if (T.unread) T.unread.wait = false; // 最新の窓が届いた：決め直しを進めてよい（机や読み足しでは外さない）
  openUnread();
});
on("chatItem", (m) => {
  if (!m.item) return;
  const own = inflightHas(inflightStore, m.item.nonce); // 自分が送ったもの。控えを消す前に確かめる
  if (m.item.nonce) inflightDrop(inflightStore, inflightImages, m.item.nonce); // 入ったと分かったので、控えはもう要らない（ack が落ちても残らない）
  if (!T.loaded) return; // 最初の窓にこれも入って届く
  const a = acceptItem(T.items, m.item);
  if (!a.kept) return; // 手元の先頭より古い 1 件は混ぜない（先頭が下がって、間の分が二度と読まれなくなる）
  T.items = a.items;
  openBandsAt(T.items.findIndex((x) => x.id === m.item.id)); // 帯が新しく始まったとき・畳んだ帯に新着が付いたときは、その帯を開く
  intend({ type: "item", own }); // 自分のものだけ下へ。ほかの端末の書き込みでは、いまの位置から動かさない
  render(false);
  if (T.focus) seekOn(); // 飛び先が手元より新しくて待っていたものが、いま届いたかもしれない（待っている間は focus を残してある）
});
on("chatAck", (m) => {
  const back = inflightAck(inflightStore, inflightImages, m);
  if (back) {
    // 入らなかった：書く欄に戻す。会話の欄から送ったものは、その欄の下書きへ（その TODO がもうないときはチャットの書く欄へ）
    const p = failPlan(back);
    if (p.to === "todo") restoreTodo(p.todo, back.text, back.images);
    else comp.stash(KEY, back.text, back.images, p.replyTo);
    toast(p.toast);
  } else if (m.error) toast(`送れませんでした：${String(m.error)}`);
  render(false);
});

// ---------------- 送る ----------------

function doSend(text, images, replyTo) {
  // 控えを残してから送る（submitChat）。控えが残せなければ送らない（返事がなくても送り直せず、書く欄も消えるので）。送らないときは false を返し、書く欄は消えない
  const r = submitChat({ st: inflightStore, mem: inflightImages, readOnly: !!S.desk?.readOnly, text, replyTo, images, send });
  if (!r.ok) return toast(whyText(r.why)), false;
  intend({ type: "send" });
  gate.placed();
  render(false);
  apply();
  return true;
}

// ---------------- 引用 ----------------

function headOf(id) {
  const m = T.items.find((x) => x.id === id);
  return m ? quoteHead(m.text) : ""; // 読み込んだ分になければ、番号だけ出す
}
// 書く欄の上の引用（元の頭・×）。引用は書きかけ（composer）が持ち、変わるたびに、また描くたびに（窓が届いて頭が分かる）ここで描き直す
function showReply(id) {
  const sig = id ? `${id} ${headOf(id)}` : "";
  if (sig === shownReply) return;
  shownReply = sig;
  comp.top.hidden = !id;
  comp.top.replaceChildren(
    ...(id
      ? [h("div", { class: "quote-bar" }, h("span", { class: "q-id", text: id }), h("span", { class: "q-head", text: headOf(id) }), h("button", { type: "button", class: "q-x", title: "外す", "aria-label": "外す", text: "×", onclick: () => (comp.setReply(null), comp.focus()) }))]
      : []),
  );
}
// 送ったメッセージの上に付ける、元の頭（押すと元のメッセージへ飛ぶ）
export const quoteRef = (id) => h("a", { class: "quote-ref", href: `#/chat/${id}` }, h("span", { class: "q-id", text: id }), h("span", { class: "q-head", text: headOf(id) }));

// ---------------- ノードの会話の欄（flow-side.js）から使う ----------------

// 会話の欄から送る。付け先はその TODO（サーバーが、ない TODO は断る）。送れたら true
export function sendTodo(id, text, images) {
  const r = submitChat({ st: inflightStore, mem: inflightImages, readOnly: !!S.desk?.readOnly, text, todo: id, images, send });
  if (!r.ok) return toast(whyText(r.why)), false;
  return true;
}
// ack の来ていない、その TODO の会話の欄からの送信（会話の欄に「送信中…」で出す）
export const pendingFor = (id) => inflightRetry(inflightStore, inflightImages).filter((f) => f.todo === id);
// 送れなかった文を戻す先（会話の欄が持つ。つなぐまでは、欄の下書きへ置く）
let restoreTodo = (id, text, images) => comp.stash(`todo.${id}`, text, images);
export const bindTodo = ({ restore }) => (restoreTodo = restore);

// ---------------- 描く ----------------

const fromBottom = () => logEl.scrollHeight - logEl.scrollTop - logEl.clientHeight;
const nearBottom = () => fromBottom() < 140; // 「最新へ」を出すかの見方（intent は変えない）

// 付いた TODO：机の一覧にあるもの → 7 日より前に済んだもの（サーバーから引く）→ ID だけ（ないもの。点線の札）
// 札の材料。外の人を待つノードだけ区分（待ち）を付ける（色と名前は todo-tags.js）
const tagTodo = (id) => {
  const x = pullNode(S.desk, oldRefs, id);
  return x ? { id: x.id, title: x.title, doneAt: x.doneAt, ...(x.kind === "wait" ? { turn: "waiting" } : {}) } : { id };
};
const pendingChat = () => inflightRetry(inflightStore, inflightImages).filter((f) => !f.todo); // 会話の欄から送ったものは、会話の欄に出す

// ---------------- 帯の畳み ----------------
// この端末の控え（fold.js。キーは band:<TODO の ID>、既定は開く）。同じ TODO が別の日の帯として現れても同じ控え
const bandFolded = (id) => !fold.get(tags.bandFoldKey(id), true);
// メッセージの並びから帯の計画を立てる。full は畳みを織り込んだ元の並び（番号は T.items と同じ）の帯で、そこから隠す範囲（hidden）を出す。
// 描くのは、隠れていないメッセージだけで立て直した layout・plan（隠れた範囲にまたがる帯はそこで切れる）。vis は見えているメッセージの元の番号
function bandsOf(items) {
  const all = tags.bandLayout(items);
  const full = tags.bandRuns(items, all.cols, dayKey, bandFolded);
  const hidden = tags.hiddenBy(full);
  const { vis, shown, layout, plan } = tags.visibleBands(items, hidden);
  return { full, hidden, vis, shown, layout, plan };
}
// 隠れている（畳んだ帯の中の）メッセージか。rail は最後に描いたときの隠れ
const hiddenMsg = (id) => !!id && !!rail?.hiddenIds?.includes(id);
// 1 本を開け閉めする（見出しの矢印・畳んだ帯の見出しの矢印。open＝開くなら true）。隠れる範囲と見出しの段（lead・ends）が変わるので、描き直す
function foldBand(id, open) {
  fold.set(tags.bandFoldKey(id), open, true);
  renderKeeping();
}
// まとめて：開いている帯が 1 本でもあれば全部畳み、なければ全部開く
function foldAllBands() {
  if (!rail?.full.runs.length) return;
  const open = tags.anyOpen(rail.full);
  for (const r of rail.full.runs) fold.set(tags.bandFoldKey(r.id), !open, true);
  renderKeeping();
}
// 畳み・開けのあと、見えていたメッセージを同じ画面位置に保つ（いちばん下を追っていたときは、いちばん下のまま）。
// 隠すメッセージの分だけ中身が縮むので、描き直す前に目印（pickAnchor）を取り、描いたあとに同じ所へ戻す。
// 隠れるメッセージは目印にしない（隠れたものは戻せないので、その次に見えているメッセージを目印にする）。
// ボタン・キーで押した操作なので、操作の窓は閉じてすぐ置く（指を離したあとの scroll の窓に、置き直しを飲まれないように）
function renderKeeping() {
  gate.placed();
  const keep = T.intent === BOTTOM ? null : anchorNow(new Set([...bandsOf(T.items).hidden].map((i) => T.items[i].id)));
  render(true, null, keep);
}
// そのメッセージに付いている帯を開く（新着・飛び先）。畳んだ帯の中のメッセージでも、ここで開けば見えるようになる。開いたら true
function openBandsAt(at) {
  if (at < 0) return false;
  let changed = false;
  for (const id of tags.bandsAt(bandsOf(T.items).full, at)) {
    if (!bandFolded(id)) continue;
    fold.set(tags.bandFoldKey(id), true, true);
    changed = true;
  }
  return changed;
}
// まとめて開け閉めするキー（store の band.key。既定 ⌥B。e.code で見る）。字を打っている間と、詳細のダイアログが前に出ている間は効かせない
document.addEventListener("keydown", (e) => {
  if (!T.shown) return;
  if (e.target.closest?.("input, textarea, [contenteditable]")) return;
  if (!tags.bandKeyMatches(store.get("band.key", tags.DEFAULT_BAND_KEY), e)) return;
  e.preventDefault();
  foldAllBands();
});

function sigOf() {
  const tg = T.items.map((m) => [...(m.todos ?? []), ...[fromTodoOf(m)].filter(Boolean)].map(tagTodo).map((t) => `${t.id}${t.turn}${t.title}${t.doneAt ?? ""}`).join(","));
  return [T.items.length, T.items.at(-1)?.id, T.loaded, S.connected, !!S.desk?.readOnly, T.line, pendingChat().map((f) => f.nonce), tg.join("|"), refSig(S.desk)].join("\u0001");
}

// 上の欄（読み取り専用の札・古いメッセージを読む）。メッセージの描画とは別（読み足しの印が変わっても、メッセージを作り直さない）
function renderTop() {
  const ro = !!S.desk?.readOnly;
  const sig = [ro, T.hasMore, T.pendingBefore !== null].join("\u0001");
  if (sig === T.topSig) return;
  T.topSig = sig;
  roBanner.hidden = !ro;
  comp.el.hidden = ro;
  topBox.replaceChildren(...(T.hasMore || T.pendingBefore !== null ? [T.pendingBefore !== null ? h("div", { class: "loader" }) : btn("古いメッセージを読む", () => more(), "sm")] : []));
}

// 吹き出しの画像の高さの上限（BUBBLE_IMG_MAX_H）は style.css の .bubble-imgs img の max-height と同じ（talk-logic.js。試験が突き合わせる）
// 吹き出しの本文は、ID・本文・机があるかが同じなら使い回す（作り直すと、読み込んだ画像の高さが 0 に戻ってずれる）
let bodies = new Map();
function bodyOf(m, mine, used) {
  const text = String(m.text ?? ""); // 画像は、サーバーが本文に「[画像] パス」の行として入れてある
  const key = bodyKey(m, text, S.desk); // ID・本文・机があるか（ID らしいものを含む本文は、机の TODO・作業の並びも）が同じなら同じ印
  let body = bodies.get(key);
  if (!body) {
    body = mine ? userBubble(text, true) : mdDiv(text, "post-body bubble-sec");
    body.classList.add("msg-body");
    body.classList.toggle("answer-body", !!m.answer);
    for (const im of body.querySelectorAll("img")) imgReserve(imgSize, im, im.closest(".bubble-imgs") ? BUBBLE_IMG_MAX_H : Infinity);
  }
  used.set(key, body);
  return linkRefs(body); // 机が変わると、リンクになるものが増える（もうリンクにしたものには触らない）
}

// anchor：読み足したとき、下からの距離（足した分だけずらさない）。最初に開いたときは 0（いちばん下）
// keep：描く前に取った目印（pickAnchor）。畳み・開けで中身が縮んでも、見えていたメッセージを同じ画面位置に保つ
function render(force, anchor = null, keep = null) {
  showReply(comp.reply); // 引用の頭は、窓が届くと分かる
  renderTop();
  const sig = sigOf();
  if (!force && sig === T.sig) return;
  T.sig = sig;
  const used = new Map();
  const out = [];
  if (!T.loaded) out.push(div("empty", S.connected ? "読み込み中…" : "つながるのを待っています…"));
  else if (!T.items.length) out.push(div("empty", "まだメッセージはありません。下から秘書に書けます。"));
  const { full, hidden, vis, shown, layout, plan } = bandsOf(T.items);
  const answered = answeredIds(T.items, pendingChat().map((f) => f.replyTo)); // 返事（引用）が届いている・送信中のメッセージの案は押せない
  const msgEls = shown.map((m, k) => msgEl(m, layout, plan, k, bodyOf(m, m.by === "user", used), answered));
  // 日ごとの入れ物：見えているメッセージと、畳んだ帯の見出し（隠した範囲のあった所）。日の見出しは上端に留まり（その日が終わると押し上げられる）、
  // その下に TODO の見出しが留まる。メッセージが全部隠れた日は、日の見出しも出さない（畳んだ見出しだけ残す）
  // 未読の線（文字なし）は、未読の最初のメッセージの上（そのメッセージが隠れている間は出さない：帯を開くと出る）
  const withLine = (el, i) => (T.items[i].id === T.line ? [h("div", { class: "unread-line", role: "separator", "aria-label": "ここから未読" }), el] : [el]);
  for (const g of tags.dayRows(T.items, vis, full.runs.filter((r) => r.folded))) {
    const kids = g.parts.map((p) => (p.folded ? tags.foldedEl(p.folded, tagTodo(p.folded.id), { onToggle: foldBand }) : withLine(msgEls[p.at], vis[p.at]))).flat();
    out.push(h("section", { class: "day" }, ...(g.head ? [h("div", { class: "day-head", text: dueText(g.key) })] : []), ...kids));
  }
  // まだ ack の来ていない送信（控えから）。薄く出す
  for (const f of pendingChat()) out.push(pendingEl(f));
  bodies = used;
  const rails = plan.runs.map((r) => tags.railEl(r, tagTodo(r.id), { onToggle: foldBand }));
  rail = { plan, full, msgEls, rails, ids: shown.map((m) => m.id), hiddenIds: [...hidden].map((i) => T.items[i].id) };
  itemsEl.replaceChildren(...out, ...rails);
  layRails();
  apply({ anchor, keep });
}

// 帯：付け先ごとに 1 本、メッセージの並びの外（itemsEl の中の絶対位置）に引く。メッセージの高さが変わるたび（画像の読み込み・画面の幅）に引き直す（sizeWatch）。
// 見出しの段の高さ（--row）は style.css が持つ。置き場所の計算は railBox（todo-tags.js）。plan・msgEls は見えている並び（隠した範囲は詰めてある）
let rail = null; // { plan: bandRuns（見えている並び）, full: 畳みを織り込んだ元の並び, msgEls: メッセージの要素（plan と同じ番号）, rails: 帯の要素（plan.runs と同じ番号）, ids, hiddenIds }
function layRails() {
  if (!rail) return;
  const row = parseFloat(getComputedStyle(itemsEl).getPropertyValue("--row")) || 24;
  const boxes = rail.msgEls.map((el) => ({ top: el.offsetTop, bottom: el.offsetTop + el.offsetHeight })); // 読むのを先にまとめる（書いて読んでを繰り返さない）
  rail.plan.runs.forEach((r, k) => {
    const b = tags.railBox(r, boxes, row, rail.plan);
    const el = rail.rails[k];
    el.style.top = `${b.top}px`;
    el.style.height = `${b.height}px`;
  });
}

// ---------------- 位置 ----------------
// 位置の持ち主は T.intent の 1 つ。置くのは apply だけ（描き直し・大きさの変化・新着では intent を変えず、apply が intent のとおりに置く）。
// intent を変えるのは、開く・送る・「最新へ」・飛ぶ・探す・ユーザーの scroll（nextIntent）だけ
const intend = (ev) => (T.intent = nextIntent(T.intent, ev));
let expectTop = null; // 自分で置いた scrollTop。これと違う scroll は、操作の窓の外でも、ユーザーの動き（スクロールバー・支援技術・戻る操作など）として扱う
let hold = null; // 自由に読んでいる間（FREE）、画面の上端にかかっているメッセージの目印 { id, off, top }（talk-logic.js の pickAnchor）
const logTop = () => logEl.getBoundingClientRect().top;
// いま見えている位置の目印：画面の上端にかかっている最初のメッセージ。skip（これから隠すメッセージの ID）は目印にしない
function anchorNow(skip = null) {
  const els = [...itemsEl.querySelectorAll(".msg[data-id]")].filter((el) => !skip?.has(el.dataset.id));
  return pickAnchor(
    els.length,
    (i) => {
      const r = els[i].getBoundingClientRect();
      return { id: els[i].dataset.id, top: r.top, bottom: r.bottom };
    },
    logTop(),
    logEl.scrollTop,
  );
}
function pickHold() {
  hold = anchorNow();
}
// ブラウザーのスクロール固定（overflow-anchor。iOS にはない）が使えない端末（OWN_HOLD）だけ、FREE のときの位置の保ちを、この目印でする。
// ユーザーが動かした分は、高さを読まずに進める（同じ描画の中の画像の伸びを、目印に取り込まない）
function holdScroll(top) {
  if (!OWN_HOLD || T.intent !== FREE) return void (hold = null);
  if (!hold) return pickHold();
  const s = shiftAnchor(hold, top, logEl.clientHeight);
  if (s.repick) pickHold();
  else hold = s.anchor;
}
function apply({ anchor = null, keep = null } = {}) {
  const el = T.intent && typeof T.intent === "object" ? document.getElementById(`msg-${T.intent.msg}`) : null;
  const active = gate.active();
  const act = planPlace(T.intent, { userActive: active, hasTarget: !!el, anchored: anchor !== null });
  const before = logEl.scrollTop;
  if (act === "bottom") logEl.scrollTop = logEl.scrollHeight;
  else if (act === "target") {
    const r = el.getBoundingClientRect();
    const l = logEl.getBoundingClientRect();
    logEl.scrollTop += r.top + r.height / 2 - (l.top + l.height / 2); // 真ん中へ（ほかの入れ物は動かさない）
  } else if (act === "top") {
    // 未読の線を上端に：日の見出しと、続いている帯の見出しの下（線があれば線を基準に。なければメッセージの上）
    const prev = el.previousElementSibling;
    const ref = prev?.classList.contains("unread-line") ? prev : el;
    const cs = getComputedStyle(itemsEl);
    const at = rail ? rail.ids.indexOf(T.intent.msg) : -1; // 帯の段は、見えている並び（rail.plan）の番号で数える
    const stuck = stickyTop(rail?.plan.runs ?? [], at, parseFloat(cs.getPropertyValue("--day-h")) || 26, parseFloat(cs.getPropertyValue("--row")) || 24);
    logEl.scrollTop += ref.getBoundingClientRect().top - (logEl.getBoundingClientRect().top + stuck + 4);
  } else if (act === "keep") {
    if (anchor !== null) logEl.scrollTop = logEl.scrollHeight - anchor;
    else if (keep) {
      // 畳み・開けの前後で、見えていたメッセージを同じ所に保つ
      const m = document.getElementById(`msg-${keep.id}`);
      const d = m ? anchorDelta(m.getBoundingClientRect().top, logTop(), keep.off) : 0;
      if (Math.abs(d) >= 0.5) logEl.scrollTop += d;
    } else if (OWN_HOLD && T.intent === FREE && hold) {
      // 高さが変わっても（画像の読み込み・描き直し）、見ていたメッセージを同じ所に保つ
      const m = document.getElementById(`msg-${hold.id}`);
      const d = m ? anchorDelta(m.getBoundingClientRect().top, logTop(), hold.off) : 0;
      if (Math.abs(d) >= 0.5) logEl.scrollTop += d;
    }
  }
  if (logEl.scrollTop !== before) expectTop = logEl.scrollTop;
  if (act !== "none" && !active) gate.placed(); // 自分で置いた動きの scroll を、ユーザーのものと取り違えない（触っている最中の位置合わせは、窓を閉じない）
  if (OWN_HOLD && T.intent === FREE) pickHold(); // 触っている最中に高さが変わったときは、いまの見え方を新しい目印にする
  else hold = null;
  updateLatest();
  markSeen();
}
// 自分で置く。ユーザーが触っている最中（慣性のスクロールも）なら、窓を閉じずに、止まってから置く
function settle() {
  apply();
  if (gate.active()) afterUser();
}
function toBottom() {
  intend({ type: "latest" });
  gate.placed(); // 「最新へ」を押した（指はチャットの上にない）：すぐ置く
  apply();
}
function updateLatest() {
  latestBtn.hidden = nearBottom();
}
logEl.addEventListener(
  "scroll",
  () => {
    const top = logEl.scrollTop;
    const user = isUserScroll({ active: gate.scroll(), top, expectTop }); // 操作の最中か、自分で置いた位置と違う動きが、ユーザーのもの
    expectTop = top;
    intend({ type: "scroll", user, fromBottom: fromBottom() }); // ユーザーの動きだけが、intent を変える
    holdScroll(top);
    updateLatest();
    markSeen();
    if (logEl.scrollTop < 80 && T.hasMore && T.pendingBefore === null && T.loaded) more();
  },
  { passive: true },
);
// ユーザーの操作の最中（touch・マウスの押している間、wheel・キーのあと scroll が止まって少しまで）は、置き直さない。終わったら、intent のとおりに置き直す
let settleTimer = 0;
const afterUser = () => {
  clearTimeout(settleTimer);
  settleTimer = setTimeout(() => (gate.active() ? afterUser() : (apply(), updateLatest())), SETTLE + 20);
};
for (const [type, fn] of Object.entries(gestureEvents(gate, afterUser))) logEl.addEventListener(type, fn, { passive: true }); // touch：押した・動かした間は操作の最中（動かすたびに延ばす）
logEl.addEventListener("pointerdown", (e) => e.pointerType === "mouse" && gate.hold()); // スクロールバーの押しっぱなし
document.addEventListener("pointerup", (e) => e.pointerType === "mouse" && (gate.release(), afterUser()));
logEl.addEventListener("wheel", () => (gate.poke(), afterUser()), { passive: true });
document.addEventListener("keydown", (e) => {
  if (/^(PageUp|PageDown|Home|End|Arrow(Up|Down)| )$/.test(e.key) && !e.target.closest?.("input, textarea, [contenteditable]")) (gate.poke(), afterUser());
});
// 中身・入れ物の大きさが変わったら（画像の読み込み・書く欄の高さ・画面の回転・上の「古いメッセージを読む」の出入り）、intent のとおりに置き直す
const sizeWatch = new ResizeObserver(() => (layRails(), apply(), updateLatest()));
sizeWatch.observe(itemsEl);
sizeWatch.observe(logEl);
sizeWatch.observe(topBox);
itemsEl.addEventListener("load", (e) => e.target.tagName === "IMG" && imgRemember(imgSize, e.target), true); // load・error は泡立たないので、捕まえる側で受ける
itemsEl.addEventListener("error", (e) => e.target.tagName === "IMG" && imgFail(imgSize, e.target), true); // 読み込めなかった画像は、先取りした枠を外す

// ---------------- 既読 ----------------
// 既読の位置は全端末で 1 つ（サーバーが持つ。talk-logic.js の「既読」）。画面が前に出ていて、メッセージの下の縁が画面の中にあれば、読んだことにして、位置を進める（進むだけ）。
// 動いている最中ではなく、止まって READ_WAIT たってから見る（流し読みで飛ばしたものまで読んだことにしない）
const READ_WAIT = 400;
let seenTimer = 0;
const readPos = () => [S.desk?.chatRead, T.sent].reduce((a, b) => (numOf(b) > numOf(a) ? b : a), "");
function markSeen() {
  clearTimeout(seenTimer);
  if (T.shown) seenTimer = setTimeout(markNow, READ_WAIT);
}
// 読んだことにする条件は canMark（talk-logic.js）。スマホなど、タッチが主の端末は、前に出ていれば足りる（「前に出ているがフォーカスがない」がほぼなく、hasFocus の挙動に頼らない）
const COARSE = matchMedia("(pointer: coarse)").matches;
function markNow() {
  // 未読の最初を決めるまでは付けない（いちばん下が見えていても、まだ読んでいない）
  if (!canMark({ shown: T.shown, deciding: !!T.unread, loaded: T.loaded, desk: !!S.desk, visible: document.visibilityState === "visible", focused: document.hasFocus() || COARSE, height: logEl.clientHeight })) return;
  const l = logEl.getBoundingClientRect();
  // 隠れている（畳んだ帯の中の）メッセージは見えていないので、それを飛び越えて既読を進めない（readLimit）
  const lim = readLimit(readPos(), rail?.hiddenIds ?? []);
  const rows = [...itemsEl.querySelectorAll(".msg[data-id]")].map((el) => ({ id: el.dataset.id, bottom: el.getBoundingClientRect().bottom })).filter((r) => numOf(r.id) < lim);
  const id = readAdvance(newestSeen(rows, l.top, l.bottom), S.desk.chatRead, T.sent);
  if (id && send({ type: "chatRead", id })) T.sent = id;
}
// 画面が前に戻った・窓にフォーカスが戻った・つながりが切れた（@close）：未読の最初を決め直す。最新の窓を頼み、届いたら（on("chat")）決める。決めるまでは既読を付けない。
// 位置は動かさない（線を引き直すだけ）。開く前・最初の窓の前は show の流れが決める。続けて来る出来事（visibilitychange と focus）では頼み直さない
function resume() {
  if (!T.shown || !T.loaded || T.unread?.wait) return;
  T.unread = resumeUnread(T.unread);
  clearTimeout(seenTimer);
  ask();
}
document.addEventListener("visibilitychange", () => (document.visibilityState === "visible" ? (resume(), markSeen()) : clearTimeout(seenTimer)));
window.addEventListener("focus", () => (resume(), markSeen()));
// 未読の最初を決める（開いたとき・決め直すとき）。あれば線を引く。線を上端へ置くのは、開いたときにいちばん下を追っていたときだけ（u.move。戻ったときは線を引くだけで、位置は動かさない）。位置の境目が読み込んだ分にまだ来ていなければ、古い方を読み足す（返事の側から、また呼ぶ）。位置（desk）か最初の窓がまだなら、届いたときに呼ばれる
function openUnread() {
  const u = T.unread;
  if (!u || !T.loaded || !S.desk) return;
  const p = unreadPlan({ items: T.items, hasMore: T.hasMore, readId: readPos(), seek: u.seek, max: SEEK_MAX, wait: u.wait });
  if (p.kind === "wait") return;
  if (p.kind === "older") return void (more() && u.seek++);
  T.unread = null;
  T.line = p.id ?? "";
  // 読み足している間にユーザーが動かした（FREE）・飛んだ（{msg}）・飛び先を探している（検索から飛んだ）ときは、線を引くだけ。
  // 未読の最初が畳んだ帯の中（隠れている）ときも置かない（線は帯を開いたときに出る）
  if (p.id && u.move && T.intent === BOTTOM && !T.focus && !hiddenMsg(p.id)) intend({ type: "seek", id: p.id, top: true });
  render(false);
  apply();
}

// 吹き出し 1 件（チャットも 右の欄の会話も同じ形）。あなたは右、ほかは左。情報（番号・時刻・札）は吹き出しの下に小さく置く。
// av：左の丸い印（あなたの側は出さない）。reply：引用した元の頭（あなたのメッセージの上）。from：吹き出しの中の上の枠（TODO の会話の欄から送った、送り元の TODO。出す・省くは todo-tags.js の fromBoxOf）。meta：情報の行の中身
export function msgRow({ mine, av = null, reply = null, from = null, body, meta, cls = "", attrs = {} }) {
  return h("div", { class: `msg ${mine ? "me" : "sec"} ${cls}`.trim(), ...attrs }, mine ? null : av, h("div", { class: "msg-main" }, reply, h("div", { class: "msg-card" }, from, body), h("div", { class: "msg-meta" }, ...meta)));
}

// 返信の案：秘書のメッセージの本文の下に、文面をそのままラベルにしたボタンを縦に並べる。
// 押すと、その文面をそのまま、そのメッセージを引用して送る（既存の送信経路）。そのメッセージを引用した返事がもうあれば押せない（案は消さずに残す）
function suggestionsEl(m, list, off) {
  return h(
    "div",
    { class: "sugg-row" },
    ...list.map((s) =>
      h("button", {
        type: "button",
        class: "sugg",
        text: s,
        disabled: off,
        title: off ? "このメッセージには返事を送っています" : "この文面で返信（このメッセージを引用）",
        onclick: () => doSend(s, [], m.id),
      }),
    ),
  );
}

function msgEl(m, layout, plan, at, body, answered) {
  const mine = m.by === "user";
  const src = fromTodoOf(m); // 送り元の枠は quoteTodo で決める（付け先が変わっても動かさない）
  const tg = tags.bandOf(m, { todos: (m.todos ?? []).map(tagTodo), cols: layout.cols[at], lead: plan.lead[at], ends: plan.ends[at] });
  const sugg = !mine && Array.isArray(m.suggestions) ? m.suggestions : []; // 案は秘書のメッセージだけ
  return msgRow({
    mine,
    av: h("span", { class: "msg-av", html: avatar(SECRETARY, "秘書", "sm") }),
    body: sugg.length ? [body, suggestionsEl(m, sugg, answered.has(m.id))] : body,
    reply: m.replyTo ? quoteRef(m.replyTo) : null,
    from: tags.fromBoxOf(plan, at, src, tagTodo(src)), // 送り元の帯が始まるメッセージは、見出しが同じ札なので、送り元の枠を省く（判断は fromBoxOf）
    meta: [
      h("b", { class: "msg-name", text: mine ? "あなた" : "秘書" }),
      h("a", { class: "msg-id", href: `#/chat/${m.id}`, title: "このメッセージへのリンク", text: m.id }),
      h("time", { text: hhmm(m.ts), title: new Date(m.ts).toLocaleString("ja-JP") }),
      h("button", { type: "button", class: "msg-quote", text: "引用", onclick: () => (comp.setReply(m.id), comp.focus()) }),
    ],
    cls: `${m.urgent ? "urgent " : ""}${tg.cls}`,
    attrs: { id: `msg-${m.id}`, data: { id: m.id, by: m.by }, style: tg.style },
  });
}

function pendingEl(f) {
  return msgRow({ mine: true, reply: f.replyTo ? quoteRef(f.replyTo) : null, body: userBubble(f.text, false), meta: [h("time", { text: hhmm(f.ts) }), h("span", { class: "msg-id", text: "送信中…" })], cls: "pending" });
}

// 指定の ID へ飛ぶ（外から：通知・ノードの詳細などのリンク。app.js の行き先）。読み込んだ分になければ、古い方へ読み足して探す
export function jump(id, reach = 0) {
  gate.placed(); // リンクを押した・行き先を開いた：すぐ置く
  T.focus = id;
  T.seek = 0;
  T.reach = reach; // 検索から飛ぶときは Infinity（見つかるか尽きるまで読み足す。ふだんは SEEK_MAX）
  T.win = haveLatestWindow(T.loaded, S.connected); // 同上
  T.inChat = true; // チャットの中で押した（ない ID のとき、位置は動かさず、知らせだけ）
  seekOn();
}
// 飛び先を探す：手元にあれば飛び、なければ古い方を読み足す。上限（500 件）を超えたら、知らせを出して諦める。
// まだ決められないとき（最初の窓が来ていない・手元の最後より新しい）は、focus を残して待つ（窓・新着が届くたびに、また呼ぶ）。動きの決まりは seekPlan（talk-logic.js）
function seekOn() {
  if (!T.focus) return;
  const id = T.focus;
  const p = seekPlan(seekStep({ id, items: T.items, hasMore: T.hasMore, seek: T.seek, max: Math.max(SEEK_MAX, T.reach), win: T.win }), { inChat: T.inChat });
  if (p.flash) return flashAt(id);
  if (p.clear) T.focus = null;
  if (p.event) intend({ type: p.event, id, fromBottom: fromBottom() });
  if (p.more && more()) T.seek++; // 読んでいる最中なら、その返事が来たあとで、また探す（返事の側から seekOn）
  if (p.toast) toast(p.why === "none" ? "そのメッセージは見つかりませんでした" : `古いメッセージは ${SEEK_MAX * PAGE} 件までしか探せません。そのメッセージは開けませんでした`);
  if (p.place) settle(); // ない ID：いちばん下のまま
}
function flashAt(id) {
  if (openBandsAt(T.items.findIndex((m) => m.id === id))) render(true); // 飛んだ先の帯は開く（畳んだままにしない）
  intend({ type: "jump", id });
  settle(); // 触っている最中なら、止まってから（慣性のスクロールの窓を閉じない）
  const el = document.getElementById(`msg-${id}`);
  el.classList.remove("flash");
  void el.offsetWidth;
  el.classList.add("flash");
  T.focus = null;
}
