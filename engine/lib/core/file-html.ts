// ダイアログで開く .html の見本。TODO の説明と同じく、画面に渡す前にサーバーで許可リストに通す（画面ではスクリプトを動かさない）。
// サニタイザの仕組みは lib/core/desc-html.ts のものを使い、通すタグ・属性・class だけを差し替える。
// 説明の部品（.desc-*）ではなく、文書の骨格（見出し・引用・表・定義リスト・図）を通す。
// class は通さない（開いた文書の CSS が、画面の class を借りられないように）。style の要素は落とす：画面はダイアログを閉じても
// 中身を DOM に残す（md.js の openFile）ので、通すと開いた文書の CSS が閉じたあとも画面全体に効き続ける。
// style 属性は通す（その要素の見た目だけを変え、中身が入れ替われば消える）。
// img の src と a の href の決まりは説明と同じ（この PC のパスと、http と https。判定は desc-html.ts の localSrc・hrefOf）。
import { type Rule, sanitizeHtml } from "./desc-html.ts";

const TAGS = new Set([
  "div", "span", "p", "section", "article", "header", "footer", "main", "nav", "aside",
  "h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "figure", "figcaption", "details", "summary",
  "ul", "ol", "li", "dl", "dt", "dd",
  "b", "strong", "em", "i", "u", "s", "small", "sub", "sup", "mark", "abbr", "cite", "q", "time", "del", "ins", "kbd", "samp", "var",
  "code", "pre", "br", "hr",
  "table", "caption", "colgroup", "col", "thead", "tbody", "tfoot", "tr", "th", "td",
  "svg", "g", "path", "rect", "circle", "ellipse", "line", "polyline", "polygon", "text", "tspan", "defs", "marker",
  "img", "a",
]);
// 閉じるタグを書くタグ。1 つで閉じるタグ（br・hr・col・img と図形）は入らない
const PAIRED = new Set([
  "div", "span", "p", "section", "article", "header", "footer", "main", "nav", "aside",
  "h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "figure", "figcaption", "details", "summary",
  "ul", "ol", "li", "dl", "dt", "dd",
  "b", "strong", "em", "i", "u", "s", "small", "sub", "sup", "mark", "abbr", "cite", "q", "time", "del", "ins", "kbd", "samp", "var",
  "code", "pre",
  "table", "caption", "colgroup", "thead", "tbody", "tfoot", "tr", "th", "td",
  "svg", "g", "defs", "marker", "text", "tspan", "a",
]);
// 通す属性：svg の幾何と線（説明と同じ）に、文書の骨格を書くのに要るもの（表の結合・番号の起点・寄せ・日付・畳みの初期状態）と、
// style 属性（その要素の見た目だけ）を足す
const ATTRS = new Set([
  "d", "points", "x", "y", "x1", "x2", "y1", "y2", "cx", "cy", "r", "rx", "ry", "width", "height",
  "viewbox", "transform", "preserveaspectratio", "stroke-width", "stroke-dasharray", "text-anchor",
  "marker-start", "marker-mid", "marker-end", "refx", "refy", "orient", "markerwidth", "markerheight", "markerunits",
  "colspan", "rowspan", "span", "start", "align", "valign", "datetime", "open", "style",
]);

const FILE: Rule = { tags: TAGS, paired: PAIRED, attrs: ATTRS, classes: null };

// 画面が HTML として描く拡張子（画面の js/md.js の openFile と同じ決め方）。この 2 つだけ、応答をサニタイズして渡す
export const isHtmlFile = (rel: string) => /\.html?$/i.test(rel);

export const sanitizeFileHtml = (src: unknown): string => sanitizeHtml(src, FILE);
