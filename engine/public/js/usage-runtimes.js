// 使用量ダイアログの「実行体」の軸（#329）：どの実行体を並べるか、実行体ごとの割合、いま一番きつい枠。
// DOM も状態も触らない（画面 usage.js が並べるだけ）。枠が空のときの文はサーバーが付ける（S.usage.runtimes[].note）
import { tokens, weight } from "./usage-stack.js";

// ダイアログに並べる実行体の id：使用量の控え（runtimeRows）・利用枠の控え（limitsAll）・いま動いている会話（live）の
// どれかに出てくる実行体。記録の無い実行体は並ばない（design 「実行体が入っていない → 一覧に出さない」）。
// 並びは登録の順（order。S.runtimes の id）。知らない実行体は後ろに id の順で置く（色と select の並びを毎回同じにする）
export function runtimeList(D, live = [], order = []) {
  const ids = new Set();
  for (const r of D?.runtimeRows ?? []) ids.add(r.runtime);
  for (const l of D?.limitsAll ?? []) ids.add(l.runtime);
  for (const l of live) ids.add(l.runtime);
  const rank = (id) => {
    const i = order.indexOf(id);
    return i < 0 ? order.length : i;
  };
  return [...ids].sort((a, b) => rank(a) - rank(b) || (a < b ? -1 : a > b ? 1 : 0));
}

// 実行体ごとの割合：期間（h1・h24・d7）の重み、全体に対する %、その期間の量（金額かトークン数）。重い順
export function sharesByRuntime(D, span) {
  const rows = (D?.runtimeRows ?? []).map((r) => ({ runtime: r.runtime, weight: weight(r[span]), tally: r[span] }));
  const total = rows.reduce((n, r) => n + r.weight, 0);
  return rows
    .filter((r) => r.weight > 0)
    .map((r) => ({ ...r, pct: (r.weight / total) * 100 }))
    .sort((a, b) => b.weight - a.weight);
}

// いま一番きつい枠：動いている実行体の枠（割合の分かっているもの）のうち、いちばん使われているもの。次点も返す。
// 同じ値なら並びの先（登録の順）を採る（並びが毎回変わらないように）
export function tightest(live) {
  const all = [];
  for (const r of live) for (const w of r.windows ?? []) if (w.usedPercent != null) all.push({ runtime: r.runtime, window: w });
  all.sort((a, b) => b.window.usedPercent - a.window.usedPercent);
  return all.length ? { top: all[0], next: all[1] ?? null } : null;
}

// 残りの割合（%）。枠は整数で届くが、残りは小数 1 桁まで出す（92% → 8.0%）。100 を超える枠でも負にしない
export const left = (used) => `${Math.max(0, 100 - used).toFixed(1)}%`;

const tok = (n) => (n >= 1e9 ? `${(n / 1e9).toFixed(1)}B` : n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}k` : String(Math.round(n)));
// その期間の量：金額を出す実行体は $、出さない実行体はトークン数（重みと同じ単位。比較の行の右に出す）
export const amountOf = (t) => (t.cost > 0 ? `$${t.cost.toFixed(2)}` : tok(tokens(t)));

// 左の列の実行体ごとのまとまり：先頭に出す枠（実行体が main を付けた枠。無ければ先頭の 2 つ）と、畳んでおく残りの枠、取れていない理由。
// 理由（note）は、error・reports から作ってサーバーが付ける（lib/web/caps.ts の usageNoteOf）ので、ここでは作らない
export function railGroup(live) {
  const all = (live.windows ?? []).filter((w) => w.usedPercent != null);
  const main = all.filter((w) => w.main);
  const head = main.length ? main : all.slice(0, 2);
  return { head, rest: all.filter((w) => !head.includes(w)), note: live.note ?? "" };
}
