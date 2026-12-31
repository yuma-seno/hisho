// 「仕事」画面の、ノードの呼び方と小さな部品（HTML の文字列を返すだけで、DOM を持たない）。
// M は flow-logic.js の model()
import { YOU } from "../flow-logic.js";
import { avatar, dayKey, esc, isDue, SECRETARY } from "../util.js";

export const isParent = (M, x) => M.kids.get(x.id).length > 0;
export const days = (d) => Math.round((Date.parse(d) - Date.parse(dayKey(Date.now()))) / 86400000);
const md = (d) => `${+d.slice(5, 7)}/${+d.slice(8)}`;
export function dueEl(due) {
  if (!due) return "";
  if (!isDue(due)) return `<span class="due">期限がおかしい</span>`;
  const n = days(due);
  const label = n < 0 ? `${md(due)} が期限` : n === 0 ? "今日まで" : n === 1 ? "明日まで" : `${md(due)} まで`;
  return `<span class="due ${n <= 1 ? "due-now" : n <= 3 ? "due-soon" : ""}">${label}</span>`;
}

const OF_PARENT = { you: "あなたの番あり", ai: "AI作業中", wait: "待ち", later: "これから", done: "済" };
const doneLabel = (x) => (x.dropped ? "取りやめ" : "済");
export function stateLabel(M, x) {
  const s = M.screen(x);
  if (isParent(M, x)) return OF_PARENT[s];
  if (s === "done") return doneLabel(x);
  if (x.kind === "ai") return s === "ai" ? "AI作業中" : "AI · これから";
  if (x.kind === "wait") return s === "wait" ? "待ち" : "待ち · これから";
  if (s === "ai") return "AI作業中"; // 問いの準備中・回答済み
  if (!x.kind) return "これから";
  return s === "you" ? `あなた · ${YOU[x.kind]}` : `${YOU[x.kind]} · これから`;
}

// after の相手の名前。別の木のノードは〔一番上の題名〕を付ける
const otherTree = (M, x, id) => M.rootOf(M.byId.get(id)).id !== M.rootOf(x).id;
const afterName = (M, x, id) => (otherTree(M, x, id) ? `〔${M.rootOf(M.byId.get(id)).title}〕${M.byId.get(id).title}の後` : `「${M.byId.get(id).title}」のあと`);
export const crossAfters = (M, x) => M.directBefore(x).filter((id) => otherTree(M, x, id)).map((id) => afterName(M, x, id));

// 箱の 1 行の説明（文字のまま）
export function line(M, x) {
  const s = M.screen(x);
  if (s === "done") return x.doneNote ?? (isParent(M, x) ? "すべて済んだ" : "");
  if (s === "later") {
    const rest = M.directBefore(x).filter((i) => !M.isDone(i));
    if (!rest.length) return x.note ?? "";
    const first = rest.find((i) => otherTree(M, x, i)) ?? rest[0];
    return `${afterName(M, x, first)}${rest.length > 1 ? ` ほか ${rest.length - 1} 件` : ""}`;
  }
  if (isParent(M, x)) {
    const leaves = M.leavesOf(x);
    const now = leaves.find((l) => M.screen(l) === "you") ?? leaves.find((l) => ["ai", "wait"].includes(M.screen(l)));
    return now ? `今：${now.title}` : "";
  }
  return x.note ?? (s === "wait" ? "返事を待っている" : "");
}

export function meter(n) {
  return `<div class="fl-meter">${["done", "ai", "you", "wait", "later"].map((k) => (n[k] ? `<i class="m-${k}" style="flex:${n[k]}"></i>` : "")).join("")}</div>`;
}
export const counts = (n) =>
  [n.you ? `<b class="c-you">あなた ${n.you}</b>` : "", n.ai ? `<b class="c-ai">AI ${n.ai}</b>` : "", n.wait ? `<b class="c-wait">待ち ${n.wait}</b>` : ""].join("");

export const who = (x) => {
  if (!x.who) return "";
  if (x.kind === "wait") return `<span class="fl-ext">${esc(x.who)}</span>`;
  return `${avatar(x.who === "秘書" ? SECRETARY : x.who, x.who, "xs")}<span>${esc(x.who)}</span>`;
};

// ✓（済んだにする）と「戻す」。中にノードがある親には出さない（呼ぶ側が出し分ける）
export const checkBtn = (x, readOnly) =>
  `<button type="button" class="btn sm fl-check" data-check="${esc(x.id)}" data-reopen="${x.doneAt ? 1 : ""}"${readOnly ? " disabled" : ""} title="${x.doneAt ? "済んでいない状態に戻す" : "済んだにする"}">${x.doneAt ? "戻す" : "✓"}</button>`;
