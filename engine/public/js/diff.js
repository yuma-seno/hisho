// 本文の差分（行ごと）。消えた行は "-"、増えた行は "+"、同じ行は "="。
// 変わっていない行は、変わった所の前後 1 行だけ残し、ほかは { op: "…", n } に畳む（full なら畳まない）
export function lineDiff(before, after, full = false) {
  const a = String(before ?? "").replace(/\r/g, "").split("\n");
  const b = String(after ?? "").replace(/\r/g, "").split("\n");
  if (!before) return b.map((text) => ({ op: "+", text }));
  if (!after) return a.map((text) => ({ op: "-", text }));
  const rows = seqDiff(a, b);
  return full ? rows : fold(rows);
}

// 文字列の並び a → b の差分（行でも、ほかのかたまりでも）
export function seqDiff(a, b) {
  // 前後の同じものは先に除く（ほとんどの直しは、ここだけで済む）
  let p = 0;
  while (p < a.length && p < b.length && a[p] === b[p]) p++;
  let s = 0;
  while (s < a.length - p && s < b.length - p && a[a.length - 1 - s] === b[b.length - 1 - s]) s++;
  const am = a.slice(p, a.length - s);
  const bm = b.slice(p, b.length - s);
  const same = (list) => list.map((text) => ({ op: "=", text }));
  return [...same(a.slice(0, p)), ...middle(am, bm), ...same(a.slice(a.length - s))];
}

function middle(a, b) {
  // 長すぎるときは、行の対応を取らずに「前を全部消して、後を全部足した」とみなす
  if (a.length * b.length > 250_000) return [...a.map((text) => ({ op: "-", text })), ...b.map((text) => ({ op: "+", text }))];
  // いちばん長い共通の行の並び（LCS）
  const n = a.length;
  const m = b.length;
  const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) out.push({ op: "=", text: a[i] }), i++, j++;
    else if (L[i + 1][j] >= L[i][j + 1]) out.push({ op: "-", text: a[i++] });
    else out.push({ op: "+", text: b[j++] });
  }
  while (i < n) out.push({ op: "-", text: a[i++] });
  while (j < m) out.push({ op: "+", text: b[j++] });
  return out;
}

function fold(rows, context = 1) {
  const near = rows.map(() => false);
  rows.forEach((r, k) => {
    if (r.op === "=") return;
    for (let d = -context; d <= context; d++) if (rows[k + d]) near[k + d] = true;
  });
  const out = [];
  for (let k = 0; k < rows.length; k++) {
    if (rows[k].op !== "=" || near[k]) {
      out.push(rows[k]);
      continue;
    }
    const last = out.at(-1);
    if (last?.op === "…") last.n++;
    else out.push({ op: "…", n: 1 });
  }
  return out;
}

// 足した行・消した行の数
export const diffCount = (rows) => ({ add: rows.filter((r) => r.op === "+").length, del: rows.filter((r) => r.op === "-").length });

// 文の中の差分（赤ペン用）。語のかたまり（漢字の並び・ひらがなの並び・カタカナの並び・英数字の並び・空白の並び・ほかは 1 字）ごとに比べ、
// 変わった所の間に挟まった短い同じ所（前後の変化より短いもの）は変化に含めて、細切れの印にしない（「~~今~~明日の 1~~7~~2 時」を「~~今日の 17~~明日の 12 時」に）。
// 返すのは [{ op: "=" | "-" | "+", text }]（変わった所は、消えた方・増えた方の順）
const TOKEN = /[\p{Script=Han}々〆ヵヶ]+|[\p{Script=Hiragana}ー]+|[\p{Script=Katakana}ー]+|[A-Za-z0-9_]+|\s+|./gsu;
export function wordDiff(before, after) {
  const tok = (s) => String(s ?? "").match(TOKEN) ?? [];
  let runs = tidy(seqDiff(tok(before), tok(after)));
  for (let again = true; again; ) {
    again = false;
    for (let k = 1; k < runs.length - 1; k++) {
      if (runs[k].op !== "=") continue;
      const len = runs[k].text.length;
      if (len <= side(runs, k - 1, -1) && len <= side(runs, k + 1, 1)) {
        runs.splice(k, 1, { op: "-", text: runs[k].text }, { op: "+", text: runs[k].text });
        runs = tidy(runs);
        again = true;
        break;
      }
    }
  }
  return runs;
}
// 同じ所の片側の、変化の大きさ（消えた字数・増えた字数の大きい方）
function side(runs, k, step) {
  let del = 0;
  let add = 0;
  for (; runs[k] && runs[k].op !== "="; k += step) runs[k].op === "-" ? (del += runs[k].text.length) : (add += runs[k].text.length);
  return Math.max(del, add);
}
// 続く同じ所をつなぎ、同じ所に挟まれた変化を「消えた方 → 増えた方」の 2 つにまとめる
function tidy(rows) {
  const out = [];
  let del = "";
  let add = "";
  const flush = () => (del && out.push({ op: "-", text: del }), add && out.push({ op: "+", text: add }), (del = add = ""));
  for (const r of rows) {
    if (r.op === "-") del += r.text;
    else if (r.op === "+") add += r.text;
    else {
      flush();
      out.at(-1)?.op === "=" ? (out.at(-1).text += r.text) : out.push({ op: "=", text: r.text });
    }
  }
  flush();
  return out;
}
