// 「仕事」画面の、ノードの呼び方と小さな部品（HTML の文字列を返すだけで、DOM を持たない）。
// M は flow-logic.js の model()
import { YOU } from "../flow-logic.js";
import { dayKey, esc, isDue } from "../util.js";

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

export const counts = (n) =>
  [n.you ? `<b class="c-you">あなた ${n.you}</b>` : "", n.ai ? `<b class="c-ai">AI ${n.ai}</b>` : "", n.wait ? `<b class="c-wait">待ち ${n.wait}</b>` : ""].join("");

// 担当・相手の札。色は、待っている相手と AI を分ける
const nameTag = (name, kind) => `<span class="fl-tag${kind === "wait" || kind === "ai" ? ` k-${kind}` : ""}">${esc(name)}</span>`;
export const who = (x) => (x.who ? nameTag(x.who, x.kind) : "");
// 親の箱の札：済んでいない中の作業の担当を、同じ名前は 1 回ずつ。待っている相手が先
export function owners(M, x) {
  const open = M.leavesOf(x).filter((l) => !l.doneAt && l.who);
  const names = new Map();
  for (const l of [...open.filter((l) => l.kind === "wait"), ...open.filter((l) => l.kind !== "wait")]) if (!names.has(l.who)) names.set(l.who, l.kind);
  return [...names].map(([name, kind]) => nameTag(name, kind)).join("");
}

// ✓（済んだにする）と「戻す」。中にノードがある親には出さない（呼ぶ側が出し分ける）
export const checkBtn = (x, readOnly) =>
  `<button type="button" class="btn sm fl-check" data-check="${esc(x.id)}" data-reopen="${x.doneAt ? 1 : ""}"${readOnly ? " disabled" : ""} title="${x.doneAt ? "済んでいない状態に戻す" : "済んだにする"}">${x.doneAt ? "戻す" : "✓"}</button>`;
