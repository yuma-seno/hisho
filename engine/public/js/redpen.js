// 赤ペン：変わった所に、その場で印を付ける（古い方は赤の取り消し線、新しい方は緑の下線）。
// TODO の一覧の行（題名・期限・段・チケット）・開いた本文・更新の履歴のダイアログで、同じ見せ方にする
import { marked } from "/vendor/marked.js";
import { seqDiff, wordDiff } from "./diff.js";
import { mdDiv } from "./md.js";
import { linkRefs } from "./refs.js";
import { h } from "./util.js";

export const del = (text) => h("del", { class: "x", text });
export const ins = (text) => h("ins", { class: "x", text });

// 短い値（題名・期限など）：語ごとの差分をその場に。前がなければ全部が新しい方、今がなければ全部が古い方
export const pen = (before, after) => wordDiff(before ?? "", after ?? "").map((r) => (r.op === "=" ? r.text : r.op === "-" ? del(r.text) : ins(r.text)));

// ---------------- 本文（Markdown） ----------------
// 本文を Markdown のかたまり（段落・表・コード・見出し・リストの 1 項目など）に分けて比べ、
// 変わったかたまりは、前と今を語ごとに比べて、変わった所だけに印を付ける。変わった字が多いかたまりは、かたまりごと（古い方を全部消し、新しい方を全部足す）。
// 印は、Markdown に目印の字（私用の字）を挟んでから表示し、表示した文字の中の目印を del・ins に替える（太字やリンクをまたいでも崩れないように）。
// 表・コード・図などは、目印を挟むと崩れるので、かたまりごとの箱（赤・緑）で出す
const D0 = "\uE000";
const D1 = "\uE001";
const A0 = "\uE002";
const A1 = "\uE003";
const HAS = /[\uE000-\uE003]/; // 目印があるか（g を付けると test が前の位置を覚えるので、別に持つ）
const INLINE = new Set(["paragraph", "heading", "list_item", "blockquote", "text"]); // 目印を挟めるかたまり
const LEAD = /^(?:[ \t]*(?:[-*+]|\d+[.)])[ \t]+(?:\[[ xX]\][ \t]+)?|#{1,6}[ \t]+|(?:[ \t]*>[ \t]?)+)/; // 行頭の印（「- 」「1. 」「## 」「> 」）
const lead = (s) => (s.match(LEAD)?.[0] ?? "").length;

// g は元のかたまりの番号（同じリストの項目どうしは、つなげて 1 つのリストに戻す）。空行は比べない
function blocks(md) {
  const out = [];
  marked.lexer(String(md ?? "").replace(/\r/g, "")).forEach((tk, g) => {
    if (tk.type === "space") return;
    if (tk.type === "list") for (const it of tk.items) out.push({ g, type: "list_item", text: it.raw.replace(/\n+$/, "") });
    else out.push({ g, type: tk.type, text: tk.raw.replace(/\n+$/, "") });
  });
  return out;
}
// 目印を挟めるか：中にコードの囲み（リストの項目・引用の中の ```）があると、閉じの印が崩れるので挟まない
const FENCE = /^[ \t>]*(```|~~~)/m;
const inline = (u) => INLINE.has(u.type) && !FENCE.test(u.text);
// かたまりを丸ごと消した・足した印にする（行頭の印の後ろから、見出しの閉じの「##」の前まで）。挟めないかたまりは箱にする
function whole(u, op) {
  if (!inline(u)) return { box: op, text: u.text, ga: u.ga, gb: u.gb };
  const [o, c] = op === "-" ? [D0, D1] : [A0, A1];
  const p = lead(u.text);
  const q = u.text.length - (u.type === "heading" ? (u.text.match(/[ \t]+#+[ \t]*$/)?.[0].length ?? 0) : 0);
  return { text: u.text.slice(0, p) + o + u.text.slice(p, q) + c + u.text.slice(q), ga: u.ga, gb: u.gb, list: u.type === "list_item" };
}
// 前と今のかたまりの、変わった所だけに印を付ける。印を付けられない（種類が違う・行頭の印が変わった・変わった字が多い）なら null
function paired(a, b) {
  if (!inline(a) || !inline(b) || a.type !== b.type) return null;
  const runs = wordDiff(a.text, b.text);
  const same = runs.reduce((n, r) => n + (r.op === "=" ? r.text.length : 0), 0);
  if (same < 0.4 * Math.max(a.text.length, b.text.length)) return null;
  // 行頭の印（「- 」「## 」など）は、同じまま残っていなければならない（印の中に目印が入ると、Markdown として読めなくなる）
  const L = Math.max(lead(a.text), lead(b.text));
  if (L && (runs[0].op !== "=" || runs[0].text.length < L)) return null;
  return { text: runs.map((r) => (r.op === "=" ? r.text : r.op === "-" ? D0 + r.text + D1 : A0 + r.text + A1)).join(""), ga: a.ga, gb: b.gb, list: a.type === "list_item" };
}

export function penBody(before, after) {
  const a = blocks(before).map((u) => ({ ...u, ga: u.g }));
  const b = blocks(after).map((u) => ({ ...u, gb: u.g }));
  const units = [];
  let i = 0;
  let j = 0;
  let dels = [];
  let adds = [];
  const flush = () => {
    const n = Math.min(dels.length, adds.length);
    const rest = [];
    for (let k = 0; k < n; k++) {
      const p = paired(dels[k], adds[k]);
      p ? units.push(p) : (units.push(whole(dels[k], "-")), rest.push(whole(adds[k], "+")));
    }
    units.push(...rest, ...dels.slice(n).map((u) => whole(u, "-")), ...adds.slice(n).map((u) => whole(u, "+")));
    dels = [];
    adds = [];
  };
  for (const r of seqDiff(a.map((x) => x.text), b.map((x) => x.text))) {
    if (r.op === "-") dels.push(a[i++]);
    else if (r.op === "+") adds.push(b[j++]);
    else {
      flush();
      const u = a[i++];
      units.push({ text: u.text, ga: u.ga, gb: b[j++].gb, list: u.type === "list_item" });
    }
  }
  flush();
  // 続くかたまりを 1 つの Markdown にまとめて表示する（同じリストの項目は 1 行の改行でつなぐ）。箱は別に出す
  // 消えた項目は前の番号（ga）だけ、増えた項目は今の番号（gb）だけを持つので、両方が持つ番号が食い違わなければ同じリストとみなす
  const differ = (p, q) => p !== undefined && q !== undefined && p !== q;
  const sameList = (x, y) => x.list && y.list && !differ(x.ga, y.ga) && !differ(x.gb, y.gb);
  const out = [];
  let md = "";
  let prev = null;
  const show = () => md && out.push(marks(mdDiv(md)));
  for (const u of units) {
    if (u.box) {
      show();
      md = "";
      prev = null;
      out.push(h("div", { class: u.box === "+" ? "ib-add" : "ib-del" }, mdDiv(u.text)));
      continue;
    }
    md += prev ? (sameList(prev, u) ? "\n" : "\n\n") + u.text : u.text;
    prev = u;
  }
  show();
  return linkRefs(h("div", { class: "md-diff" }, ...out));
}
// 表示した文字の中の目印を、del・ins に替える。目印は要素をまたぐことがあるので、文字の並び順に今の状態（消えた・増えた・なし）を持ち越す。
// 空白だけの所（リストの項目の間など）には付けない。
// リンクの行き先・画像・ファイルのパスなどの属性に入った目印は、今の方の値にする（消えた所は除き、印だけ外す）。marked は URL の中の目印を %EE%80%80 の形にするので、その形も見る
const ATTR_DEL = /(?:\uE000|%EE%80%80)[\s\S]*?(?:\uE001|%EE%80%81)/gi;
const ATTR_MARK = /[\uE000-\uE003]|%EE%80%8[0-3]/gi;
const ATTR_HAS = /[\uE000-\uE003]|%EE%80%8[0-3]/i;
function marks(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  let mode = null;
  for (const n of nodes) {
    const s = n.nodeValue;
    if (!mode && !HAS.test(s)) continue;
    const parts = [];
    let buf = "";
    const put = () => (buf && parts.push(!mode || !buf.trim() ? buf : mode === "-" ? del(buf) : ins(buf)), (buf = ""));
    for (const ch of s) {
      if (ch === D0 || ch === A0) put(), (mode = ch === D0 ? "-" : "+");
      else if (ch === D1 || ch === A1) put(), (mode = null);
      else buf += ch;
    }
    put();
    n.replaceWith(...parts);
  }
  for (const el of root.querySelectorAll("*")) for (const at of [...el.attributes]) if (ATTR_HAS.test(at.value)) el.setAttribute(at.name, at.value.replace(ATTR_DEL, "").replace(ATTR_MARK, ""));
  return root;
}
