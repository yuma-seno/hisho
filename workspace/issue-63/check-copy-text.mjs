// md.js の直した関数（keepBreaks・quoteText）を、本物のソースから取り出して偽の DOM で動かす確かめ。
// committed はしない（テストは md.js を import できないので、字で見ている）。
import { readFileSync } from "node:fs";

const src = readFileSync(process.argv[2], "utf8");
const start = src.indexOf("function keepBreaks");
const end = src.indexOf("function addCopyButtons");
if (start < 0 || end < 0) throw new Error("節が見つからない");
const { quoteText, codeText } = new Function(`${src.slice(start, end)}; return { keepBreaks, quoteText, codeText };`)();

// 偽の DOM：kid に parent を持たせ、textContent・cloneNode(true)・querySelectorAll・matches・replaceWith を用意する
const text = (n) => ({ nodeType: 3, nodeValue: n, nodeName: "#text" });
function el(tag, ...kids) {
  const node = {
    nodeName: tag.toUpperCase(),
    tagName: tag.toUpperCase(),
    children: [],
    get textContent() {
      return node.kids.map((k) => (k.nodeType === 3 ? k.nodeValue : k.textContent)).join("");
    },
    matches: (sel) => (sel === "ul, ol" ? ["UL", "OL"].includes(node.nodeName) : false),
    replaceWith(r) {
      const i = node.parent.kids.indexOf(node);
      node.parent.kids[i] = typeof r === "string" ? text(r) : r;
    },
    cloneNode: () => clone(node),
  };
  node.kids = kids.map((k) => (typeof k === "string" ? text(k) : (k.parent = node, k)));
  node.children = node.kids.filter((k) => k.nodeType !== 3);
  node.children.forEach((c, i) => (c.parent = node));
  const collect = (n, out) => {
    for (const k of n.kids ?? []) {
      if (k.nodeType === 3) continue;
      if (k.nodeName === "BR") out.push(k);
      collect(k, out);
    }
    return out;
  };
  node.querySelectorAll = (sel) => (sel === "br" ? collect(node, []) : []);
  return node;
}
function clone(n) {
  if (n.nodeType === 3) return text(n.nodeValue);
  const c = el(n.nodeName, ...n.kids.map(clone));
  return c;
}

const ok = (name, got, want) => console.log(`${got === want ? "OK  " : "NG  "}${name}\n    got=${JSON.stringify(got)}\n   want=${JSON.stringify(want)}`);

// 1. 段落 2 つ + <br>
const q1 = el("blockquote", el("p", "1 行目", el("br"), "2 行目"), el("p", "次の段落"));
ok("引用：<br> と段落の区切り", quoteText(q1), "1 行目\n2 行目\n次の段落");

// 2. リスト（項目ごとに 1 行）
const q2 = el("blockquote", el("p", "前"), el("ul", el("li", "a"), el("li", "b", el("br"), "b2")), el("p", el("strong", "後")));
ok("引用：リストの項目ごとに 1 行", quoteText(q2), "前\na\nb\nb2\n後");

// 3. 引用の中のコードブロックは、字をそのまま（字下げも）
const q3 = el("blockquote", el("pre", el("code", "  if (x) {\n    y();\n  }")));
ok("引用：中のコードは字下げのまま", quoteText(q3), "  if (x) {\n    y();\n  }");

// 4. コードブロックだけの引用（先頭の字下げを落とさない）
const q5 = el("blockquote", el("pre", el("code", "  x();\n")));
ok("引用：コードだけの引用も字下げのまま", quoteText(q5), "  x();");
ok("コードブロックの本文：末尾の改行を落とす", codeText(el("pre", el("code", "a\n  b\n"))), "a\n  b");

// 5. 入れ子の引用
const q4 = el("blockquote", el("blockquote", el("p", "中の引用")), el("p", "外"));
ok("引用：入れ子も文字として残る", quoteText(q4), "中の引用\n外");
