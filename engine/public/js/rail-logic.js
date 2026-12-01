// 左の列（PC）の TODO の段の決まり：出す行と、期限の短い書き方。DOM を持たず、関数を直接呼べる
import { isDue } from "./util.js";

export const RAIL_TODO_MAX = 5;

// あなたの番の TODO（済んでいないもの）を、TODO の画面と同じ並び（サーバーが渡した優先度の順）のまま、上から max 件。残りは more の件数
export function railTodos(todos, max = RAIL_TODO_MAX) {
  const you = (todos ?? []).filter((t) => t.turn === "you" && !t.doneAt);
  return { total: you.length, rows: you.slice(0, max), more: Math.max(0, you.length - max) };
}

// 期限の短い書き方（11/26。今年でなければ 2027/1/4）。日付として読めない値は出さない
export function shortDue(due, now = new Date()) {
  if (!isDue(due)) return "";
  const [y, m, d] = String(due).split("-").map(Number);
  return `${y === now.getFullYear() ? "" : y + "/"}${m}/${d}`;
}
