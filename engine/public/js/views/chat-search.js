// チャットの検索：見出しの虫めがねで開く。言葉と日時（開始・終了）を入れると、当たったメッセージが新しい順に並ぶ（日時・抜粋・当たった言葉に色）。押すと、そのメッセージへ飛ぶ（talk.js の jump。手元にないときは古い方へ読み足す）。
// 探すのはサーバー（chatSearch）。言葉の大文字小文字・全角半角の違い、日時の決まり、件数の上限もサーバーが持つ。画面の決まりは chat-search-logic.js
import { on, send } from "../conn.js";
import { div, h, iconBtn, when } from "../util.js";
import { countText, partsOf, requestOf } from "./chat-search-logic.js";

// 時刻：今年でなければ年も出す（チャット本体の日の区切りと同じ）
const whenText = (ts) => (new Date(ts).getFullYear() === new Date().getFullYear() ? "" : new Date(ts).getFullYear() + "/") + when(ts);
const DELAY = 300; // 言葉を打つ手が止まってから探すまで（ms）
const WAITING = "探しています…";
let seq = 0; // いまの頼みの番号。返事の seq と合わなければ（古い頼みの返事）捨てる

// jump(id, reach)：そのメッセージへ飛ぶ（reach＝探して読み足してよい回数。検索から飛ぶときは Infinity＝見つかるか尽きるまで）。返すのは、見出しに置く虫めがねの札
export function chatSearch({ jump }) {
  const input = (type, label, cls = "") => h("input", { type, class: `cs-in ${cls}`.trim(), "aria-label": label, title: label });
  const q = h("input", { type: "search", class: "cs-in cs-q", "aria-label": "検索", autocomplete: "off", enterkeyhint: "search" });
  const fromDate = input("date", "開始の日");
  const fromTime = input("time", "開始の時刻", "cs-time");
  const toDate = input("date", "終了の日");
  const toTime = input("time", "終了の時刻", "cs-time");
  fromTime.disabled = toTime.disabled = true; // 日がないと時刻は付かない
  const status = div("cs-status");
  const list = div("cs-list");
  let timer = 0;

  function run() {
    clearTimeout(timer);
    const req = requestOf({ q: q.value, fromDate: fromDate.value, fromTime: fromTime.value, toDate: toDate.value, toTime: toTime.value });
    seq++;
    status.className = "cs-status";
    if (!req) return status.replaceChildren(), list.replaceChildren();
    if (!send({ type: "chatSearch", seq, ...req })) return show({ error: "つながっていません" });
    status.textContent = WAITING;
  }
  const later = () => (clearTimeout(timer), (timer = setTimeout(run, DELAY)));

  function show(r) {
    status.className = `cs-status${r.error ? " err" : ""}`;
    if (r.error) return status.replaceChildren(r.error), list.replaceChildren();
    status.textContent = r.items.length ? countText(r) : "見つかりませんでした";
    list.replaceChildren(
      ...r.items.map((it) =>
        h(
          "button",
          { type: "button", class: "cs-hit", data: { id: it.id }, onclick: () => (dlg.close(), jump(it.id, Infinity)) },
          h("span", { class: "cs-top" }, h("b", { text: it.by === "user" ? "あなた" : "秘書" }), h("time", { text: whenText(it.ts) })),
          h("span", { class: "cs-text" }, ...partsOf(it.snippet, it.marks).map((p) => (p.hit ? h("mark", { text: p.text }) : p.text))),
        ),
      ),
    );
    list.scrollTop = 0;
  }
  on("chatSearch", (m) => m.seq === seq && show(m));
  // 頼んだあとに切れたら、待ちを残さない（つなぎ直したら、開いていれば頼み直す）
  on("@close", () => status.textContent === WAITING && show({ error: "つながっていません" }));
  on("@open", () => dlg.open && run());

  q.addEventListener("input", later);
  for (const [d, t] of [[fromDate, fromTime], [toDate, toTime]]) {
    d.addEventListener("change", () => ((t.disabled = !d.value), d.value || (t.value = ""), run()));
    t.addEventListener("change", run);
  }
  const form = h(
    "form",
    { class: "cs-form", onsubmit: (e) => (e.preventDefault(), run()) },
    h("div", { class: "cs-head" }, q, iconBtn("close", "閉じる", () => dlg.close())),
    h("div", { class: "cs-when" }, fromDate, fromTime, h("span", { class: "cs-to", text: "〜" }), toDate, toTime),
  );
  const dlg = h(
    "dialog",
    { class: "chat-search", "aria-label": "チャットを検索", onclick: (e) => e.target === dlg && dlg.close() },
    form,
    status,
    list,
  );
  document.body.append(dlg);

  function open() {
    if (!dlg.open) dlg.showModal();
    q.focus();
    q.select();
  }
  return iconBtn("search", "チャットを検索", open);
}
