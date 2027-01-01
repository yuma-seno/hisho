// 判断カードの説明の描画（views/card-desc.js）が決めること：リンクの行き先と、出す案。DOM を持たない
import { localPath } from "./path.js";

// 説明の中の href の扱い。tab は別のタブ、file はこの PC のファイル（文中のパスと同じく開く）、keep はそのまま
export function linkOf(href) {
  if (/^https?:/i.test(href)) return { as: "tab" };
  const path = href.startsWith("#") ? null : localPath(href, "");
  return path ? { as: "file", path } : { as: "keep" };
}

// 強調する案：選んでいる案。選ぶ前と、案でない答え（どれでもない）はおすすめ
export const shownOption = ({ options = [], recommend }, choice) => (options.some((o) => o.value === choice) ? choice : recommend);

// 案ごとの日程のうち、出す 1 つの位置（values は各まとまりの data-option）。その案のものが無ければ先頭
export const shownPlan = (values, now) => Math.max(values.indexOf(now), 0);
