// 使用量ダイアログ（実行体の切り替え）のモックを SVG で組む。描いた .svg が成果物で、PNG は Chrome で撮る
import { writeFileSync } from "node:fs";

const C = {
  bg: "#f7f7f8", surface: "#ffffff", line: "#e4e4e7", line2: "#ededf0",
  text: "#18181b", text2: "#52525b", muted: "#8b8b94", accent: "#4f46e5",
  active: "rgba(79,70,229,0.09)", soft: "#eef0ff", danger: "#dc2626",
  track: "rgba(15,23,42,0.06)",
};
const FONT = "system-ui,-apple-system,'Hiragino Sans','Noto Sans JP','Yu Gothic UI',Meiryo,sans-serif";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const jw = (ch) => { const c = ch.codePointAt(0); return c >= 0x2e80 && c <= 0xff60; };
const tw = (s, size) => { let w = 0; for (const ch of s) w += jw(ch) ? size : ch === " " ? size * 0.28 : /[0-9]/.test(ch) ? size * 0.57 : size * 0.55; return w; };

const t = (x, y, str, o = {}) => {
  const a = [`x="${x}"`, `y="${y}"`, `font-size="${o.size ?? 13}"`, `fill="${o.fill ?? C.text}"`];
  if (o.weight) a.push(`font-weight="${o.weight}"`);
  if (o.anchor) a.push(`text-anchor="${o.anchor}"`);
  if (o.ls) a.push(`letter-spacing="${o.ls}"`);
  return `<text ${a.join(" ")}>${esc(str)}</text>`;
};
const R = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 0}" fill="${o.fill ?? "none"}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw ?? 1}"` : ""}/>`;
const L = (x1, y1, x2, y2, o = {}) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.stroke ?? C.line}" stroke-width="${o.sw ?? 1}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ""} stroke-linecap="round"/>`;
const P = (d, o = {}) => `<path d="${d}" fill="${o.fill ?? "none"}"${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw ?? 2}" stroke-linejoin="round" stroke-linecap="round"` : ""}${o.dash ? ` stroke-dasharray="${o.dash}"` : ""}/>`;
const dot = (x, y, color, size = 8) => R(x, y - size / 2, size, size, { rx: 3, fill: color });
const bar = (x, y, w, pct, color) => {
  const fill = Math.max(pct > 0 ? 2 : 0, Math.min(100, pct));
  return R(x, y - 2, w, 4, { rx: 99, fill: C.track }) + (fill ? R(x, y - 2, (w * fill) / 100, 4, { rx: 99, fill: color }) : "");
};
// 行の列：名前 104・棒（残り）・% 47・右 55（dialog の 8em 1fr 3.6em 4.2em と同じ考え方。棒だけが伸びる）
const COLS = [104, 47, 55];
const barW = (total) => total - (COLS[0] + COLS[1] + COLS[2] + 18);
const row = (x, y, total, name, pct, pctText, right, o = {}) => {
  const hot = o.hot ?? false;
  const bw = barW(total);
  let s = t(x, y + 4.5, name, { size: 13, fill: C.text2 });
  s += bar(x + COLS[0] + 6, y, bw, pct, hot ? C.danger : C.accent);
  s += t(x + COLS[0] + 6 + bw + 6 + COLS[1], y + 4.5, pctText, { size: 13, weight: 600, anchor: "end", fill: hot ? C.danger : C.text });
  if (right) s += t(x + COLS[0] + 6 + bw + 6 + COLS[1] + 6 + COLS[2], y + 4.5, right, { size: 11.5, fill: C.muted, anchor: "end" });
  return s;
};
const sectionHead = (x, y, text) => t(x, y + 4, text, { size: 12, fill: C.muted });
const seg = (xRight, y, items, on) => {
  const h = 22, pad = 9, size = 11.5;
  const widths = items.map((it) => tw(it, size) + pad * 2);
  const total = widths.reduce((a, b) => a + b, 0) + (items.length - 1);
  let x = xRight - total, s = R(x, y, total, h, { rx: 8, stroke: C.line, fill: C.surface });
  items.forEach((it, i) => {
    if (i) s += L(x, y + 3, x, y + h - 3, { stroke: C.line });
    if (it === on) s += R(x + 1, y + 1, widths[i] - 2 + (i === items.length - 1 ? 1 : 0), h - 2, { rx: 7, fill: C.active });
    s += t(x + widths[i] / 2, y + 15.5, it, { size, anchor: "middle", fill: it === on ? C.text : C.muted, weight: it === on ? 600 : 400 });
    if (i < items.length - 1) x += widths[i] + 1;
  });
  return s;
};
const tabs = (x, y, w, items, on) => {
  let s = "", cx = x;
  for (const it of items) {
    const wt = tw(it, 13.5) + 24;
    s += t(cx + 12, y + 20, it, { size: 13.5, fill: it === on ? C.text : C.muted, weight: it === on ? 600 : 400 });
    if (it === on) s += R(cx, y + 30, wt, 2, { rx: 1, fill: C.accent });
    cx += wt;
  }
  return s + L(x - 16, y + 32, w + 16, y + 32, { stroke: C.line });
};
// 閉じるボタンの左に置くプルダウン。絞っているときは色を付ける（いま見ているのが一部だと分かるように）
const selectBox = (xRight, y, label, on = false) => {
  const size = 12, pad = 10, chev = 12;
  const wt = Math.max(58, tw(label, size) + pad * 2 + chev + 4);
  const x = xRight - wt, h = 26;
  let s = R(x, y, wt, h, { rx: 8, fill: on ? C.soft : C.surface, stroke: on ? "#c7c9f5" : C.line });
  s += t(x + pad, y + 17, label, { size, fill: on ? C.accent : C.text2, weight: on ? 600 : 400 });
  const cx = x + wt - pad - 3;
  s += P(`M${cx - 4} ${y + 11} L${cx} ${y + 15.5} L${cx + 4} ${y + 11}`, { stroke: on ? C.accent : C.muted, sw: 1.6 });
  return s;
};
const closeBtn = (xRight, y) => {
  const x = xRight - 36;
  return R(x, y, 36, 27, { rx: 9 }) + P(`M${x + 13} ${y + 8} L${x + 23} ${y + 19} M${x + 23} ${y + 8} L${x + 13} ${y + 19}`, { stroke: C.text2, sw: 1.7 });
};

function frame(w, h, children) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="${FONT}">
<rect width="${w}" height="${h}" fill="${C.bg}"/>
${R(0, 0, w, h, { fill: "rgba(0,0,0,0.35)" })}
<g>${children}</g>
</svg>`;
}
function dialog(x0, y0, w, dh, o = {}) {
  const padX = 16, h = dh - y0 * 2;
  let s = R(x0, y0, w, h, { rx: 14, fill: C.surface, stroke: C.line });
  const cx = x0 + padX, cw = w - padX * 2, right = cx + cw;
  const hy = y0 + 14;
  s += t(cx, hy + 18, "使用量", { size: 16, weight: 700 });
  s += t(cx + 56, hy + 17.5, "取得 1分前", { size: 12, fill: C.muted });
  const selRight = right - 36 - 8;
  const selW = Math.max(58, tw(o.provider ?? "すべて", 12) + 24 + 12);
  s += t(selRight - selW - 8, hy + 17, "実行体", { size: 11, fill: C.muted, anchor: "end" });
  s += selectBox(selRight, hy + 4, o.provider ?? "すべて", !!o.filtered);
  s += closeBtn(right, hy + 3);
  const tabsY = hy + 40;
  s += tabs(cx, tabsY, cw, ["いま", "推移"], o.tab ?? "いま");
  return { svg: s, cx, cw, right, top: y0, h, bodyTop: tabsY + 32 + 14 };
}

// ---- 見本の値（実行体 3 つ・エージェント 4 つ）----
const P_CC = { id: "claude-code", name: "Claude Code", color: "#2a78d6" };
const P_AG = { id: "antigravity", name: "Antigravity", color: "#eb6834" };
const P_CX = { id: "codex", name: "Codex", color: "#1baf7a" };
const WIN = {
  "claude-code": [["5 時間", 92.0, "18:04"], ["週間", 35.6, "12/17"], ["週間（Opus）", 12.3, "12/17"]],
  antigravity: [["5 時間", 88.4, "15:26"], ["週間", 3.2, "12/19"]],
  codex: [],
};
const SPEND = [
  { p: P_AG, share: 63.1, abs: "12.4M" },
  { p: P_CC, share: 20.8, abs: "$3.40" },
  { p: P_CX, share: 16.1, abs: "3.2M" },
];
const BUCKETS = Array.from({ length: 24 }, (_, i) => ({
  antigravity: [0.4, 0.5, 0.3, 0.2, 0.6, 0.9, 0.7, 0.8, 1.0, 0.8, 0.5, 0.6, 0.9, 0.7, 0.4, 0.3, 0.2, 0.2, 0.5, 0.8, 0.9, 0.7, 0.6, 0.5][i],
  "claude-code": [0.1, 0.2, 0.1, 0.1, 0.3, 0.4, 0.2, 0.3, 0.4, 0.3, 0.2, 0.5, 0.4, 0.3, 0.2, 0.1, 0.2, 0.1, 0.2, 0.3, 0.4, 0.5, 0.3, 0.2][i],
  codex: [0.05, 0.05, 0.1, 0.05, 0.2, 0.3, 0.1, 0.2, 0.25, 0.2, 0.1, 0.3, 0.2, 0.1, 0.1, 0.05, 0.1, 0.05, 0.1, 0.2, 0.25, 0.3, 0.2, 0.1][i],
}));
const HOUR_LABELS = ["18時", "0時", "6時", "12時", "今"];

// 利用枠の小さなグラフ（1 実行体ぶん）。左に目盛り、右に今の値
function miniQuota(x, y, w, h, series) {
  const Lm = 24, Rm = 42, pw = w - Lm - Rm;
  const X = (i, n) => x + Lm + (pw * i) / (n - 1);
  const Y = (v) => y + h - 8 - ((h - 16) * Math.min(100, Math.max(0, v))) / 100;
  let s = "";
  for (const g of [0, 50, 100]) {
    s += L(x + Lm, Y(g), x + Lm + pw, Y(g), { stroke: C.line2 });
    s += t(x + Lm - 6, Y(g) + 3.5, `${g}`, { size: 9, fill: C.muted, anchor: "end" });
  }
  series.forEach((vals, k) => {
    s += P(vals.map((v, i) => `${i ? "L" : "M"}${X(i, vals.length).toFixed(1)},${Y(v).toFixed(1)}`).join(" "), { stroke: C.text2, sw: 1.6, dash: k ? "4 3" : undefined });
    const lv = vals.at(-1);
    s += `<circle cx="${x + Lm + pw}" cy="${Y(lv)}" r="3" fill="${C.text2}" stroke="${C.surface}" stroke-width="2"/>`;
  });
  const y0 = Y(series[0].at(-1)), y1 = Math.min(Y(series[1].at(-1)), y0 + 12);
  s += t(x + Lm + pw + 8, y0 + 3.5, `${series[0].at(-1)}%`, { size: 10.5, fill: C.text2 });
  s += t(x + Lm + pw + 8, y1 + 3.5, `${series[1].at(-1)}%`, { size: 10.5, fill: C.muted });
  return s;
}
function stackBars(x, y, w, h, buckets, order) {
  const pw = w - 8, ph = h - 16;
  const n = buckets.length, slot = pw / n, bw = Math.max(3, Math.min(18, slot * 0.6));
  const max = Math.max(...buckets.map((b) => order.reduce((a, p) => a + (b[p.id] ?? 0), 0)));
  let s = L(x, y + ph, x + pw, y + ph, { stroke: C.line });
  buckets.forEach((b, i) => {
    const bx = x + 4 + i * slot + (slot - bw) / 2;
    let cy = y + ph;
    for (const p of order) {
      const bh = (ph * (b[p.id] ?? 0)) / max;
      if (!bh) continue;
      cy -= bh;
      s += R(bx, cy, bw, Math.max(1.2, bh - 0.8), { rx: 1.5, fill: p.color });
    }
  });
  [0, 6, 12, 18, 23].forEach((i, k) => (s += t(x + 4 + i * slot + slot / 2, y + ph + 12, HOUR_LABELS[k], { size: 9.5, fill: C.muted, anchor: "middle" })));
  return s;
}
const legend = (x, y, items, gap = 14) => {
  let s = "", cx = x;
  for (const it of items) {
    s += dot(cx, y, it.color);
    s += t(cx + 13, y + 4, it.name, { size: 11.5, fill: C.text2 });
    cx += 13 + tw(it.name, 11.5) + gap;
  }
  return s;
};

// ===== 案 A：すべて（いま）=====
function allNow(w, dh) {
  const dw = Math.min(600, w * 0.94), x0 = (w - dw) / 2;
  const d = dialog(x0, 20, dw, dh, { tab: "いま", provider: "すべて" });
  let s = d.svg;
  const { cx, cw, right } = d;
  let y = d.bodyTop + 4;
  // 比較して分かること：次に止まるのはどれか
  s += R(cx, y - 2, cw, 42, { rx: 9, fill: C.soft });
  s += t(cx + 12, y + 14, "いま一番きついのは Claude Code の 5 時間", { size: 12.5, weight: 600 });
  s += t(cx + 12, y + 31, "残り 8.0%・18:04 に戻る（Antigravity の 5 時間は残り 11.6%）", { size: 11.5, fill: C.text2 });
  y += 58;
  s += sectionHead(cx, y, "利用枠");
  y += 18;
  for (const p of [P_CC, P_AG, P_CX]) {
    const wins = WIN[p.id];
    s += dot(cx, y + 7, p.color);
    s += t(cx + 14, y + 11, p.name, { size: 12, weight: 600, fill: C.text2 });
    if (!wins.length) s += t(right, y + 11, "利用枠はまだ取っていない（未実装）", { size: 11.5, fill: C.muted, anchor: "end" });
    y += 26;
    for (const [name, pct, when] of wins) {
      s += row(cx, y, cw, name, pct, `${pct}%`, when, { hot: pct >= 80 });
      y += 22;
    }
    y += 10;
  }
  y += 4;
  s += sectionHead(cx, y, "使用量");
  s += seg(right, y - 9, ["1 時間", "24 時間", "7 日"], "24 時間");
  y += 20;
  for (const r of SPEND) {
    s += dot(cx, y + 6, r.p.color);
    s += t(cx + 14, y + 10, r.p.name, { size: 13, fill: C.text2 });
    s += bar(cx + COLS[0] + 6, y + 6, barW(cw), r.share, C.accent);
    s += t(right - 50, y + 10, `${r.share.toFixed(1)}%`, { size: 13, weight: 600, anchor: "end" });
    s += t(right, y + 10, r.abs, { size: 11.5, fill: C.muted, anchor: "end" });
    y += 24;
  }
  y += 6;
  s += t(cx, y + 4, "重み：Claude Code は金額、ほかはトークン数。", { size: 11.5, fill: C.muted });
  s += t(cx, y + 20, "サブエージェントの分は呼んだエージェントに入る。", { size: 11.5, fill: C.muted });
  return frame(w, dh, s);
}

// ===== 案 A：すべて（推移）=====
function allTrend(w, dh) {
  const dw = Math.min(600, w * 0.94), x0 = (w - dw) / 2;
  const d = dialog(x0, 20, dw, dh, { tab: "推移", provider: "すべて" });
  let s = d.svg;
  const { cx, cw, right } = d;
  let y = d.bodyTop + 4;
  s += seg(right, y, ["24 時間", "7 日"], "24 時間");
  y += 32;
  s += sectionHead(cx, y, "利用枠の推移");
  y += 20;
  const LINES = {
    "claude-code": [[40, 40, 55, 55, 62, 62, 70, 70, 74, 74, 80, 80, 84, 84, 88, 88, 92, 92], [30, 30, 31, 31, 32, 32, 32, 33, 33, 33, 34, 34, 34, 35, 35, 35, 35.6, 35.6]],
    antigravity: [[55, 55, 60, 60, 66, 66, 70, 70, 74, 74, 78, 78, 80, 80, 84, 84, 88.4, 88.4], [2, 2, 2.2, 2.2, 2.4, 2.4, 2.6, 2.6, 2.8, 2.8, 2.9, 2.9, 3, 3, 3.1, 3.1, 3.2, 3.2]],
  };
  for (const p of [P_CC, P_AG]) {
    s += dot(cx, y + 7, p.color);
    s += t(cx + 14, y + 11, p.name, { size: 12, weight: 600, fill: C.text2 });
    y += 18;
    s += miniQuota(cx, y, cw, 58, LINES[p.id]);
    y += 74;
  }
  s += t(cx, y + 2, "5 時間（実線）・週間（破線）。控えが 45 分空くと線が切れる。", { size: 11, fill: C.muted });
  y += 24;
  s += sectionHead(cx, y, "使用量（1 時間ごと）");
  y += 20;
  const order = [P_AG, P_CC, P_CX];
  s += legend(cx, y, order.map((p) => ({ ...p })), 16);
  y += 14;
  s += stackBars(cx, y, cw, 120, BUCKETS, order);
  y += 146;
  s += t(cx, y, "高さはその時間の重み（Claude Code は金額、ほかはトークン数）。", { size: 11, fill: C.muted });
  return frame(w, dh, s);
}

// ===== 案 A：実行体を 1 つ選んだとき =====
function oneNow(w, dh) {
  const dw = Math.min(600, w * 0.94), x0 = (w - dw) / 2;
  const d = dialog(x0, 20, dw, dh, { tab: "いま", provider: "Claude Code", filtered: true });
  let s = d.svg;
  const { cx, cw, right } = d;
  let y = d.bodyTop + 4;
  s += sectionHead(cx, y, "利用枠");
  y += 20;
  for (const [name, pct, when] of WIN["claude-code"]) {
    s += row(cx, y, cw, name, pct, `${pct}%`, when, { hot: pct >= 80 });
    y += 22;
  }
  y += 12;
  s += sectionHead(cx, y, "エージェントごと");
  s += seg(right, y - 9, ["1 時間", "24 時間", "7 日"], "24 時間");
  y += 22;
  for (const [name, share] of [["秘書", 68.0], ["運用", 32.0]]) {
    s += row(cx, y, cw, name, share, `${share.toFixed(1)}%`, "");
    y += 22;
  }
  s += t(cx, y + 6, "Claude Code の分だけを数えている。", { size: 11.5, fill: C.muted });
  return frame(w, dh, s);
}
function oneTrend(w, dh) {
  const dw = Math.min(600, w * 0.94), x0 = (w - dw) / 2;
  const d = dialog(x0, 20, dw, dh, { tab: "推移", provider: "Claude Code", filtered: true });
  let s = d.svg;
  const { cx, cw, right } = d;
  let y = d.bodyTop + 4;
  s += seg(right, y, ["24 時間", "7 日"], "24 時間");
  y += 32;
  s += sectionHead(cx, y, "利用枠");
  y += 18;
  s += L(cx, y + 5, cx + 16, y + 5, { stroke: C.text2, sw: 2 });
  s += t(cx + 22, y + 9, "5 時間", { size: 11.5, fill: C.text2 });
  s += L(cx + 70, y + 5, cx + 86, y + 5, { stroke: C.text2, sw: 2, dash: "4 3" });
  s += t(cx + 92, y + 9, "週間", { size: 11.5, fill: C.text2 });
  y += 16;
  s += miniQuota(cx, y, cw, 104, [
    [40, 44, 55, 58, 62, 66, 70, 74, 78, 80, 84, 88, 92],
    [30, 30, 31, 31, 32, 32, 33, 33, 34, 34, 35, 35, 35.6],
  ]);
  y += 118;
  s += sectionHead(cx, y, "エージェントごと（1 時間ごと）");
  y += 20;
  const ag = BUCKETS.map((b) => ({ 秘書: (b["claude-code"] ?? 0) * 0.68, 運用: (b["claude-code"] ?? 0) * 0.32 }));
  s += legend(cx, y, [{ id: "秘書", name: "秘書", color: "#2a78d6" }, { id: "運用", name: "運用", color: "#eb6834" }], 16);
  y += 14;
  s += stackBars(cx, y, cw, 120, ag, [{ id: "秘書", color: "#2a78d6" }, { id: "運用", color: "#eb6834" }]);
  return frame(w, dh, s);
}

// ===== 案 A：プルダウンを開いた形 =====
function menu(w, dh) {
  const dw = Math.min(600, w * 0.94), x0 = (w - dw) / 2;
  const d = dialog(x0, 20, dw, dh, { tab: "いま", provider: "Claude Code", filtered: true });
  let s = d.svg;
  const { cx, cw, right } = d;
  let y = d.bodyTop + 4;
  s += sectionHead(cx, y, "利用枠");
  y += 20;
  for (const [name, pct] of WIN["claude-code"]) {
    s += row(cx, y, cw, name, pct, `${pct}%`, "", { hot: pct >= 80 });
    y += 22;
  }
  // 開いたメニュー。閉じるボタンの左のプルダウンの下に出す
  const mw = 176, mh = 8 + 4 * 30;
  const mx = right - 36 - 8 - mw, my = 20 + 14 + 26 + 6;
  s += R(mx + 1, my + 2, mw, mh, { rx: 10, fill: "rgba(0,0,0,0.05)" });
  s += R(mx, my, mw, mh, { rx: 10, fill: C.surface, stroke: C.line });
  const items = [["すべて", "実行体をくらべる"], ["Claude Code", ""], ["Antigravity", ""], ["Codex", ""]];
  items.forEach(([name, sub], i) => {
    const iy = my + 4 + i * 30;
    if (i === 1) s += R(mx + 4, iy, mw - 8, 30, { rx: 7, fill: C.active });
    s += t(mx + 14, iy + 19, name, { size: 12.5, weight: i === 1 ? 600 : 400 });
    if (sub) s += t(mx + 14 + tw(name, 12.5) + 10, iy + 19, sub, { size: 10.5, fill: C.muted });
    if (i === 1) s += P(`M${mx + mw - 24} ${iy + 15} L${mx + mw - 20} ${iy + 19} L${mx + mw - 12} ${iy + 11}`, { stroke: C.accent, sw: 1.8 });
  });
  return frame(w, dh, s);
}

// ===== 案 B：表でくらべる =====
function table(w, dh) {
  const dw = Math.min(600, w * 0.94), x0 = (w - dw) / 2;
  const d = dialog(x0, 20, dw, dh, { tab: "いま", provider: "すべて" });
  let s = d.svg;
  const { cx, cw, right } = d;
  let y = d.bodyTop + 8;
  const colX = [cx + 150, cx + 226, cx + 300];
  s += t(colX[0], y, "5 時間", { size: 11, fill: C.muted, anchor: "middle" });
  s += t(colX[1], y, "週間", { size: 11, fill: C.muted, anchor: "middle" });
  s += t(colX[2], y, "24 時間", { size: 11, fill: C.muted, anchor: "middle" });
  y += 8;
  s += L(cx, y, right, y, { stroke: C.line });
  y += 8;
  const rows = [
    [P_CC, "92.0%", true, "35.6%", "$3.40"],
    [P_AG, "88.4%", true, "3.2%", "12.4M"],
    [P_CX, "—", false, "—", "3.2M"],
  ];
  for (const [p, a, hot, b, c] of rows) {
    s += dot(cx, y + 12, p.color);
    s += t(cx + 14, y + 16, p.name, { size: 12.5 });
    s += t(colX[0], y + 16, a, { size: 13, weight: 600, anchor: "middle", fill: hot ? C.danger : C.text });
    s += t(colX[1], y + 16, b, { size: 13, weight: 600, anchor: "middle", fill: b === "—" ? C.muted : C.text });
    s += t(colX[2], y + 16, c, { size: 12, anchor: "middle", fill: C.text2 });
    y += 32;
    s += L(cx, y - 8, right, y - 8, { stroke: C.line2 });
  }
  y += 4;
  s += t(cx, y + 4, "枠は「使った割合」。— はまだ取れていない所。", { size: 11, fill: C.muted });
  y += 22;
  s += t(cx, y + 4, "24 時間は重みの量（Claude Code は金額、ほかはトークン数）。", { size: 11, fill: C.muted });
  return frame(w, dh, s);
}

// ===== 案 C：1 本の帯を分ける =====
function share(w, dh) {
  const dw = Math.min(600, w * 0.94), x0 = (w - dw) / 2;
  const d = dialog(x0, 20, dw, dh, { tab: "いま", provider: "すべて" });
  let s = d.svg;
  const { cx, cw, right } = d;
  let y = d.bodyTop + 6;
  s += sectionHead(cx, y, "24 時間の使用量");
  s += seg(right, y - 9, ["1 時間", "24 時間", "7 日"], "24 時間");
  y += 24;
  let bx = cx;
  for (const r of SPEND) {
    const bw = (cw * r.share) / 100;
    s += R(bx, y, Math.max(2, bw - 2), 16, { rx: 4, fill: r.p.color });
    bx += bw;
  }
  y += 32;
  for (const r of SPEND) {
    s += dot(cx, y + 5, r.p.color);
    s += t(cx + 14, y + 9, r.p.name, { size: 12.5, fill: C.text2 });
    s += t(right - 50, y + 9, `${r.share.toFixed(1)}%`, { size: 13, weight: 600, anchor: "end" });
    s += t(right, y + 9, r.abs, { size: 11.5, fill: C.muted, anchor: "end" });
    y += 24;
  }
  y += 12;
  s += sectionHead(cx, y, "利用枠");
  y += 20;
  for (const p of [P_CC, P_AG]) {
    s += dot(cx, y + 6, p.color);
    s += t(cx + 14, y + 10, p.name, { size: 12, fill: C.text2 });
    s += t(right, y + 10, WIN[p.id].map(([n, v]) => `${n} ${v}%`).join("・"), { size: 11, fill: C.muted, anchor: "end" });
    y += 22;
  }
  s += t(cx + 14, y + 10, "Codex", { size: 12, fill: C.text2 });
  s += t(right, y + 10, "枠はまだ取れない（未実装）", { size: 11, fill: C.muted, anchor: "end" });
  return frame(w, dh, s);
}

// ===== 案 A：Codex を選んだとき（枠がまだ取れない実行体）=====
function oneCodex(w, dh) {
  const dw = Math.min(600, w * 0.94), x0 = (w - dw) / 2;
  const d = dialog(x0, 20, dw, dh, { tab: "いま", provider: "Codex", filtered: true });
  let s = d.svg;
  const { cx, cw, right } = d;
  let y = d.bodyTop + 6;
  s += sectionHead(cx, y, "利用枠");
  y += 14;
  s += R(cx, y, cw, 48, { rx: 9, fill: C.soft });
  s += t(cx + 12, y + 20, "まだ取れていない（hisho の未実装）", { size: 12.5, weight: 600 });
  s += t(cx + 12, y + 37, "Codex 自身は枠を出すが、hisho がまだ読んでいない。", { size: 11.5, fill: C.text2 });
  y += 62;
  s += sectionHead(cx, y, "エージェントごと");
  s += seg(right, y - 9, ["1 時間", "24 時間", "7 日"], "24 時間");
  y += 22;
  s += row(cx, y, cw, "実装", 100.0, "100.0%", "");
  y += 26;
  s += t(cx, y + 4, "使用量（トークン数）は数えている。", { size: 11.5, fill: C.muted });
  return frame(w, dh, s);
}

// ===== 枠が出ないときの 3 つの文（状態の対応表）=====
function states(w) {
  const dw = Math.min(600, w * 0.94), x0 = (w - dw) / 2, cx = x0 + 16, cw = dw - 32;
  const H = 320, h = 360;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="${FONT}">`;
  s += `<rect width="${w}" height="${h}" fill="${C.bg}"/>`;
  s += R(x0, 20, dw, H, { rx: 14, fill: C.surface, stroke: C.line });
  let y = 46;
  s += t(cx, y, "利用枠が出ないとき、画面に出す文", { size: 15, weight: 700 });
  y += 20;
  s += t(cx, y, "文はサーバーが決める。画面はそのまま出す。", { size: 11.5, fill: C.muted });
  y += 20;
  const items = [
    ["実行体が入っていない", ["一覧に出さない。", "その実行体の使用量の記録も無いので、そもそも並ばない。"]],
    ["入っているが、hisho がまだ枠を読んでいない", ["「利用枠はまだ取っていない（hisho の未実装）」", "取れる見込みがあるかを、先に確かめる。"]],
    ["読もうとして取れなかった", ["実行体が言った理由をそのまま出す。", "例：「authentication failed or timed out」"]],
  ];
  for (const [head, lines] of items) {
    const bh = 20 + lines.length * 17;
    s += L(cx, y - 6, cx, y - 6 + bh, { stroke: C.line2, sw: 2 });
    s += t(cx + 12, y + 4, head, { size: 12, weight: 600, fill: C.text2 });
    let yy = y + 21;
    for (const ln of lines) { s += t(cx + 12, yy, ln, { size: 11.5, fill: C.muted }); yy += 17; }
    y = yy + 16;
  }
  y += 4;
  s += t(cx, y, "「この実行体は枠を持たない」という 4 つ目は、", { size: 11, fill: C.muted });
  s += t(cx, y + 15, "いまのところ当てはまる実行体が無い（Codex がそうかは未確認）。", { size: 11, fill: C.muted });
  return s + "</svg>";
}

const out = {
  "a-all-now": allNow(420, 600),
  "a-all-now-wide": allNow(900, 620),
  "a-all-trend": allTrend(420, 620),
  "a-one-now": oneNow(420, 330),
  "a-one-trend": oneTrend(420, 500),
  "a-menu": menu(420, 380),
  "b-table": table(420, 340),
  "c-share": share(420, 420),
  "a-one-codex": oneCodex(420, 300),
  "states": states(420),
};
for (const [name, svg] of Object.entries(out)) writeFileSync(`/tmp/atomaton-workspace/design/${name}.svg`, svg);
console.log("wrote", Object.keys(out).join(" "));
