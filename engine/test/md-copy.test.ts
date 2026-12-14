// Markdown の引用・コードブロックのコピー（public/js/md-copy-logic.js・public/js/md.js・public/js/util.js・public/style.css）：
// 何を文字にするか（コードは本文だけ・引用は区切りの改行ごと・図は入れない）と、右上のボタンの付け方。
// 文字を組む md-copy-logic.js は marked に依らないので、偽の DOM を渡して直接呼ぶ。
// md.js は /vendor の marked を読むので import できず、配線と見た目は字で見る（todo-dialog.test.ts と同じ）
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { codeText, quoteText, selectedQuote } from "../public/js/md-copy-logic.js";

const src = (p: string) => readFileSync(new URL(`../public/${p}`, import.meta.url), "utf8");
const md = src("js/md.js");
const css = src("style.css");
const util = src("js/util.js");
const mdBody = md.slice(md.indexOf("export function md("), md.indexOf("export const mdDiv"));
const mdHtmlBody = md.slice(md.indexOf("export function mdHtml("), md.indexOf("// リンク・画像の行き先"));
const addButtons = md.slice(md.indexOf("引用・コードブロックのコピー"), md.indexOf("// ---------------- 図"));

// 偽の DOM：組む側が使う分（textContent・children・matches・closest・cloneNode・querySelectorAll・remove・replaceWith）だけ。
// querySelectorAll は自分自身を含めない（本物と同じ）
type El = {
  nodeType: number;
  nodeName: string;
  tagName: string;
  cls: string;
  nodeValue?: string;
  kids: El[];
  parent?: El;
  readonly parentElement?: El | null;
  readonly textContent: string;
  readonly children: El[];
  readonly childNodes: El[];
  matches(sel: string): boolean;
  closest(sel: string): El | null;
  cloneNode(deep?: boolean): El;
  querySelectorAll(sel: string): El[];
  remove(): void;
  replaceWith(v: string): void;
};
const SEL: Record<string, (n: El) => boolean> = {
  br: (n) => n.nodeName === "BR",
  "ul, ol": (n) => n.nodeName === "UL" || n.nodeName === "OL",
  ".mermaid-box": (n) => n.cls === "mermaid-box",
};
// closest の選択子（タグ名と .class だけ。複数は , 区切り）
const hit = (n: El, sel: string) =>
  sel.split(",").some((s) => {
    const t = s.trim();
    return t.startsWith(".") ? n.cls.split(/\s+/).includes(t.slice(1)) : n.nodeName === t.toUpperCase();
  });
const textNode = (v: string): El => {
  const n: El = {
    nodeType: 3,
    nodeName: "#text",
    tagName: "",
    cls: "",
    nodeValue: v,
    kids: [],
    get parentElement() {
      return n.parent?.nodeType === 1 ? n.parent : null;
    },
    get textContent() {
      return v;
    },
    get children() {
      return [];
    },
    get childNodes() {
      return [];
    },
    matches: () => false,
    closest: (sel) => n.parent?.closest(sel) ?? null,
    cloneNode: () => textNode(v),
    querySelectorAll: () => [],
    remove() {},
    replaceWith() {},
  };
  return n;
};
const collect = (n: El, sel: string): El[] => n.kids.flatMap((k) => (k.nodeType !== 1 ? [] : [...(SEL[sel]?.(k) ? [k] : []), ...collect(k, sel)]));
function el(tag: string, cls = "", ...kids: (El | string)[]): El {
  const n: El = {
    nodeType: 1,
    nodeName: tag.toUpperCase(),
    tagName: tag.toUpperCase(),
    cls,
    kids: [],
    get textContent() {
      return n.kids.map((k) => (k.nodeType === 3 ? k.nodeValue : k.textContent)).join("");
    },
    get children() {
      return n.kids.filter((k) => k.nodeType === 1);
    },
    get childNodes() {
      return n.kids;
    },
    get parentElement() {
      return n.parent ?? null;
    },
    matches: (sel) => SEL[sel]?.(n) ?? false,
    closest: (sel) => {
      let p: El | undefined = n;
      while (p) {
        if (hit(p, sel)) return p;
        p = p.parent;
      }
      return null;
    },
    cloneNode: () => el(tag, cls, ...n.kids.map((k) => k.cloneNode(true))),
    querySelectorAll: (sel) => collect(n, sel),
    remove: () => {
      const p = n.parent;
      if (p) p.kids.splice(p.kids.indexOf(n), 1);
    },
    replaceWith: (v: string) => {
      const p = n.parent;
      if (p) p.kids.splice(p.kids.indexOf(n), 1, textNode(v));
    },
  };
  n.kids = kids.map((k) => (typeof k === "string" ? textNode(k) : k));
  for (const k of n.kids) k.parent = n;
  return n;
}

describe("コードブロックの本文", () => {
  test("``` の行はもとから入らず、字下げ・改行は本文のまま。末尾の改行だけ落とす", () => {
    expect(codeText(el("pre", "", el("code", "", "function f() {\n  if (x) {\n    y();\n  }\n}\n")))).toBe("function f() {\n  if (x) {\n    y();\n  }\n}");
  });
});

describe("引用の中身", () => {
  test("段落・見出しは改行で区切る（textContent の連結では落ちる）", () => {
    expect(quoteText(el("blockquote", "", el("p", "", "1 行目"), el("h4", "", "見出し"), el("p", "", "次の段落")))).toBe("1 行目\n見出し\n次の段落");
  });
  test("<br> は改行にする（textContent は落とす）", () => {
    expect(quoteText(el("blockquote", "", el("p", "", "1 行目", el("br"), "2 行目")))).toBe("1 行目\n2 行目");
  });
  test("リストの項目は 1 行ずつ", () => {
    expect(quoteText(el("blockquote", "", el("ul", "", el("li", "", "項目 a"), el("li", "", "項目", el("br"), "b"))))).toBe("項目 a\n項目\nb");
  });
  test("中のコードブロックは、字下げが中身なので前後の余白を落とさない", () => {
    expect(quoteText(el("blockquote", "", el("pre", "", el("code", "", "  x();\n"))))).toBe("  x();");
  });
  test("描かれた図（mermaid の SVG）は、引用の直下でも・リストの項目の中でも、字を入れない", () => {
    const fig = (label: string) => el("div", "mermaid-box", el("svg", "", el("text", "", label)));
    expect(quoteText(el("blockquote", "", el("p", "", "前"), fig("A"), el("p", "", "後")))).toBe("前\n後");
    expect(quoteText(el("blockquote", "", el("ul", "", el("li", "", "項目", fig("B")))))).toBe("項目");
  });
});

describe("ボタン", () => {
  test("pre と blockquote の両方に、組み立てた DOM の上で付ける（marked の renderer は触らない）", () => {
    expect(addButtons).toContain('root.querySelectorAll("pre, blockquote")');
    expect(mdBody).toContain("addCopyButtons(el)");
    expect(md).toContain('import { codeText, quoteText, selectedQuote } from "./md-copy-logic.js";');
    expect(md).toContain("marked.use({ gfm: true, breaks: true, renderer: { html:");
  });
  test("TODO の説明（サニタイズ済みの HTML を置く mdHtml）でも、コードブロックと引用に同じボタンを付ける", () => {
    expect(mdHtmlBody).toContain("addCopyButtons(el)");
    expect(mdHtmlBody, "行き先の書き換えが済んだ DOM に付ける（md と同じ順）").toMatch(/linkAnchors\(el, base\);\s+addCopyButtons\(el\);/);
  });
  test("mermaid の図になる pre には付けない（描画で図に置き換わる）", () => {
    expect(addButtons).toContain('el.querySelector("code.language-mermaid")');
  });
  test("既存の icon-btn に md-copy-btn を足した形。押すと copyText、知らせは「コピーしました」", () => {
    expect(addButtons).toContain('iconBtn("copy", "コピー"');
    expect(addButtons).toContain('copyText(text(), "コピーしました")');
    expect(md).toContain('import { $, copyText, div, esc, h, icon, iconBtn, toast } from "./util.js";');
  });
  test("アイコンは util.js の ICONS に足す（stroke のパスだけの形）", () => {
    expect(util).toContain('  copy: \'<rect x="9" y="9"');
    expect(util).toContain("export const iconBtn = (");
  });
  test("右上に置く：枠の外の wrapper を relative にし、ボタンを absolute で重ねる。端の余白は前のまま", () => {
    expect(css).toContain(".md-copy { position: relative; }");
    expect(css).toContain(".md-copy > .md-copy-btn { position: absolute; top: 4px; right: 4px;");
    expect(css).toContain(".md-copy:first-child > :first-child { margin-top: 0; }");
    expect(css).toContain(".md-copy:last-child > :last-child { margin-bottom: 0; }");
    expect(css).toContain(".md-copy > blockquote { padding-right:");
  });
});

describe("引用を範囲で選んでコピーしたとき", () => {
  // 引用は .md の中にある（mdDiv が class="md …" の箱に描く）
  const inMd = (...kids: (El | string)[]) => {
    const bq = el("blockquote", "", ...kids);
    el("div", "md post-body", bq);
    return bq;
  };
  // 偽の選択範囲：共通の親と、cloneContents が返す中身（本物と同じく、選んだ所だけが入る）
  const rangeOf = (common: El, contents: () => El) => ({ commonAncestorContainer: common, cloneContents: contents });
  const whole = (bq: El) => rangeOf(bq, () => el("#fragment", "", ...bq.kids.map((k) => k.cloneNode(true))));
  const part = (common: El, ...selected: (El | string)[]) => rangeOf(common, () => el("#fragment", "", ...selected));
  const both = { text: "お世話になっております。\n明日の件、承知しました。", html: "お世話になっております。<br>明日の件、承知しました。" };

  test("引用の中の文字を選ぶと、本文だけを載せる（text/plain も text/html も、引用の書式は乗らない）", () => {
    const bq = inMd(el("p", "", "お世話になっております。", el("br"), "明日の件、承知しました。"));
    const p = bq.children[0]!;
    expect(selectedQuote(whole(bq))).toEqual(both); // 引用全体を選んだとき
    // 選択の端は、たいてい文字のノード（同じ段落の中を選ぶと共通の親は文字になる）
    expect(selectedQuote(part(p.children[0]!, "お世話になっております。", el("br"), "明日の件、承知しました。"))).toEqual(both);
  });
  test("引用の一部だけを選ぶと、選んだ所だけを載せる（引用全体ではない）", () => {
    const bq = inMd(el("p", "", "お世話になっております。", el("br"), "明日の件、承知しました。"), el("p", "", "ほかの用件"));
    const p = bq.children[0]!;
    expect(selectedQuote(part(p, "明日の件、承知しました。"))).toEqual({ text: "明日の件、承知しました。", html: "明日の件、承知しました。" });
    // 2 段落にまたがる選択は、段落ごとに行を分ける
    expect(selectedQuote(part(bq, el("p", "", "ております。"), el("p", "", "ほかの")))).toEqual({ text: "ております。\nほかの", html: "ております。<br>ほかの" });
    // リストの項目は 1 行ずつ
    expect(selectedQuote(part(bq, el("ul", "", el("li", "", "項目 a"), el("li", "", "項目", el("br"), "b"))))).toEqual({ text: "項目 a\n項目\nb", html: "項目 a<br>項目<br>b" });
  });
  test("選択が inline の要素の途中で切れても、同じ行のものは 1 行にまとめる（境目で改行を入れない）", () => {
    // 選択が <strong> の途中から始まると、cloneContents は文字と <strong> を並べて返す
    const bq = inMd(el("p", "", "前", el("strong", "", "強調"), "後"));
    expect(selectedQuote(part(bq.children[0]!, "調", el("strong", "", "強"), "後"))).toEqual({ text: "調強後", html: "調強後" });
  });
  test("文の HTML の記号は地の文にする（貼り先でタグ・実体参照にならない）", () => {
    const bq = inMd(el("p", "", "<b>強調</b> と a & b"));
    expect(selectedQuote(whole(bq))?.html).toBe("&lt;b&gt;強調&lt;/b&gt; と a &amp; b");
  });
  test("文字を持たない選択（引用の中の画像だけ）は null。空で上書きしない（ブラウザの既定のまま）", () => {
    const bq = inMd(el("p", "", "文"), el("p", "", el("img", "")));
    expect(selectedQuote(part(bq.children[1]!, el("img", "")))).toBeNull();
  });
  test("引用の外・コードブロック・.md の外の引用は、ブラウザの既定のまま（null）", () => {
    const para = el("p", "", "地の文");
    el("div", "md", para);
    expect(selectedQuote(whole(para))).toBeNull();
    const pre = el("pre", "", el("code", "", "x();"));
    el("div", "md", pre);
    expect(selectedQuote(whole(pre))).toBeNull();
    const loose = el("blockquote", "", el("p", "", "引用"));
    el("div", "other", loose);
    expect(selectedQuote(whole(loose))).toBeNull();
  });
  test("md.js は document に copy を 1 つ配線し、選択範囲の引用を本文だけに差し替える", () => {
    expect(md).toContain('document.addEventListener("copy"');
    expect(md).toContain("selectedQuote(sel.getRangeAt(0))");
    expect(md).toContain("if (!q || !e.clipboardData) return;");
    expect(md).toContain("e.preventDefault()");
    expect(md).toContain('e.clipboardData.setData("text/plain", q.text)');
    expect(md).toContain('e.clipboardData.setData("text/html", q.html)');
  });
});
