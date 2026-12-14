// HTML を、画面に渡す前にサーバーで通す許可リストのサニタイザ（画面はスクリプトを動かさない）。
// 使うのは 2 つ：TODO の説明（body。説明の部品 style.css の .desc-* を書くのに要るタグと属性だけ）と、
// ダイアログで開く .html（lib/core/file-html.ts。文書の骨格）。タグ・属性・class の一覧を差し替えて使う。
// script・on で始まる属性・style・色の直書き（fill・stroke・色の名前）は落とす。保存した todo.json の body は触らない。
// img の src は、この PC のファイルのパスだけ通す（説明の画像）。a の href は、それに加えて http と https の URL を通す
// （説明のリンク。押すとブラウザの別のタブで開く。画面の js/md.js の linkAnchors がそうする）

// 説明に使えるタグ。図は inline の svg で描く（mermaid は使わない）
const TAGS = new Set([
  "div", "span", "p", "ul", "ol", "li", "blockquote", "b", "strong", "em", "i", "code", "pre", "br", "hr",
  "table", "thead", "tbody", "tr", "th", "td",
  "svg", "g", "path", "rect", "circle", "ellipse", "line", "polyline", "polygon", "text", "tspan", "defs", "marker",
  "img", "a",
]);
// 閉じるタグを書くタグ。図形（path・rect など）は 1 つで閉じる
const PAIRED = new Set([
  "div", "span", "p", "ul", "ol", "li", "blockquote", "b", "strong", "em", "i", "code", "pre",
  "table", "thead", "tbody", "tr", "th", "td",
  "svg", "g", "defs", "marker", "text", "tspan", "a",
]);
// 中身ごと落とすタグ（タグだけ落とすと、書いていない文が画面に出る）
const DROP = new Set(["script", "style", "template", "iframe", "object", "embed", "noscript", "textarea", "title", "xmp", "plaintext", "math"]);
// 通す属性：幾何と、線の太さ・破線・文字の寄せだけ。色（fill・stroke・style）はここにないので落ちる
const ATTRS = new Set([
  "d", "points", "x", "y", "x1", "x2", "y1", "y2", "cx", "cy", "r", "rx", "ry", "width", "height",
  "viewbox", "transform", "preserveaspectratio", "stroke-width", "stroke-dasharray", "text-anchor",
  "marker-start", "marker-mid", "marker-end", "refx", "refy", "orient", "markerwidth", "markerheight", "markerunits",
]);
// svg の中だけで通す属性：marker などの名前（marker-end="url(#a)" が指す先）。外への参照には使えない
const SVG_ONLY = new Set(["id"]);
// 通す class。ここにない class は落とす（画面のほかの class を借りて、説明の外の見た目を変えられないように）
export const DESC_CLASSES = new Set([
  "desc-em", "desc-note", "desc-ok", "desc-muted", "desc-action",
  "desc-tag", "desc-flow", "desc-step", "desc-time", "desc-say", "desc-say-who",
  "desc-grid", "desc-card",
  "desc-fig", "desc-fill", "desc-strong", "desc-link",
]);

// 許可リストひと組。tags にないタグはタグだけ落として中の文字は残し、classes が null なら class を落とす（属性は attrs だけ通す）
export type Rule = { tags: Set<string>; paired: Set<string>; attrs: Set<string>; classes: Set<string> | null };
// TODO の説明（body）：説明の部品（.desc-*）の class だけ通す
const DESC: Rule = { tags: TAGS, paired: PAIRED, attrs: ATTRS, classes: DESC_CLASSES };

type Tag = { end: number; name: string; attrs: string; close: boolean };

// 位置 i の "<" からタグを読む。タグでなければ null（「1 < 2」の "<" はタグにしない）
function tagAt(s: string, i: number): Tag | null {
  const m = /^<(\/?)([a-zA-Z][a-zA-Z0-9-]*)/.exec(s.slice(i));
  if (!m) return null;
  const name = m[2].toLowerCase();
  let j = i + m[0].length;
  let q = "";
  for (; j < s.length; j++) {
    const c = s[j];
    if (q) {
      if (c === q) q = "";
    } else if (c === '"' || c === "'") q = c;
    else if (c === ">") break;
  }
  if (j >= s.length) return null; // 終わらないタグはタグにしない
  const inner = s.slice(i + m[0].length, j);
  const close = m[1] === "/";
  return { end: j + 1, name, attrs: close ? "" : inner, close };
}

// 値を属性として書ける形にする。実体参照（&amp; など）はそのまま
const attrValue = (v: string) => v.replace(/&(?!#\d+;|#x[0-9a-f]+;|[a-z][a-z0-9]*;)/gi, "&amp;").replace(/"/g, "&quot;");

// 実体参照を 1 回だけ解く（ブラウザが属性値を読むときにすることと同じ）。&#58; は「:」、&amp;#58; は「&#58;」の文字のまま。
// 解けたものだけを置き換え、解けない & はそのまま残す。数の実体参照はセミコロン無しでも解く（ブラウザがそうする）。
// 名前付きは、数え上げないためにセミコロンの付いたものだけ解く（解けなかったものは、書き出すときに &amp; になるので、
// ブラウザも文字のまま読む。判定した文字と、ブラウザが読む文字がずれない）
const REFS: Record<string, string> = {
  amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", colon: ":", sol: "/", bsol: "\\",
  num: "#", period: ".", comma: ",", quest: "?", equals: "=", semi: ";", commat: "@",
  lpar: "(", rpar: ")", lowbar: "_", hyphen: "-", Tab: "\t", NewLine: "\n", nbsp: "\u00a0",
};
const codePoint = (n: number) => (n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : "\uFFFD");
function decodeRefs(v: string): string {
  return v.replace(/&(?:#(\d{1,7});?|#[xX]([0-9a-fA-F]{1,6});?|([a-zA-Z][a-zA-Z0-9]{1,31});)/g, (m, dec: string, hex: string, name: string) => {
    if (dec) return codePoint(Number(dec));
    if (hex) return codePoint(parseInt(hex, 16));
    return REFS[name] ?? m;
  });
}

// img の src に書けるのは、この PC のファイルのパスだけ。ワークスペースからの相対（secretary/x.png）と、
// ドライブからの絶対（C:/…）を通し、外を指すもの（https:・javascript:・data:・//ホスト・\\ホスト）は落とす。
// 画面は通ったパスを /api/file に書き換えるので、ここを通ったものが外へ取りに行くことはない（断るのは二重）
function localSrc(v: string): boolean {
  const s = v.trim();
  // 実体参照（&#58; は「:」、&colon; も同じ）はブラウザが属性値を読むときに解くので、ここで見た文字と画面が見る文字が変わる。
  // 「http&#58;//…」を通すと、画面には外を指す src が渡り、外へ取りに行く口になる（間の制御文字も同じ理屈で断る）。
  // 解いた後で判定せず & を含む値を丸ごと断るのは、セミコロンの無い書き方（&#58）まで数え上げないため。
  // 代償は、名前に & を含むファイルを説明の画像に使えないこと（まれなので、こちらを取る）
  if (!s || s.includes("&")) return false;
  if (/[\x00-\x1f\x7f]/.test(s) || /^[\\/]{2}/.test(s)) return false; // 改行・タブを消すブラウザと、//ホスト・\\ホスト
  return !/^[A-Za-z][A-Za-z0-9+.-]*:/.test(s) || /^[A-Za-z]:[\\/]/.test(s); // スキームはドライブの C:/ C:\ だけ
}

// a の href に書けるのは、外の http と https の URL と、この PC のファイルのパス。
// 外への出口を http と https に限るので、javascript:・data:・// ホスト・\\ ホストは落とす（ブラウザは // と \\ を
// 現在のホストへの行き先として読む）。判定は実体参照を解いた後の値で行い、書き出すときに & を &amp; へ直す（hrefValue）ので、
// ここで見た文字とブラウザが読む文字は一致する（&colon; で書いた javascript: も、解いた後のスキームで断る）
function hrefOf(v: string): string | null {
  const s = decodeRefs(v).trim();
  if (!s || /[\x00-\x1f\x7f]/.test(s)) return null; // 改行・タブはブラウザが URL から取り除く（java\nscript: は javascript:）
  if (/^https?:\/\//i.test(s)) return s;
  if (/^[\\/]/.test(s)) return null; // //ホスト・\\ホスト・\ホスト
  if (/^[A-Za-z][A-Za-z0-9+.-]*:/.test(s) && !/^[A-Za-z]:[\\/]/.test(s)) return null; // スキームはドライブの C:/ C:\ だけ
  return s;
}

// 解いた後の href を、ブラウザが同じ文字で読む形で書き出す。& は必ず &amp; にする（実体参照を 1 つも残さない）ので、
// ブラウザが解くのはここで書いた &amp; だけになり、判定した文字列と、押した先の URL が一致する
const hrefValue = (v: string) => v.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// 通す属性だけを、元の書き方（viewBox の大文字小文字）のまま並べる。inSvg は svg の中か（id を通すか）
function attrsOf(text: string, tag: string, inSvg: boolean, rule: Rule): string {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const m of text.matchAll(/([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)) {
    const name = m[1].toLowerCase();
    const value = m[2] ?? m[3] ?? m[4] ?? "";
    if (name === "class") {
      const keep = rule.classes ? value.split(/\s+/).filter((c) => rule.classes!.has(c)) : [];
      if (keep.length && !seen.has("class")) {
        seen.add("class");
        out.push(`class="${keep.join(" ")}"`);
      }
    } else if (name === "alt" && tag === "img" && !seen.has(name)) {
      seen.add(name);
      out.push(`${m[1]}="${attrValue(value)}"`);
    } else if (name === "src" && tag === "img" && !seen.has(name) && localSrc(value)) {
      seen.add(name);
      out.push(`${m[1]}="${attrValue(value)}"`);
    } else if (name === "href" && tag === "a" && !seen.has(name)) {
      seen.add(name); // 2 つ目以降の href は見ない（落とした href の後ろに、通る href を潜ませない）
      const href = hrefOf(value);
      if (href) out.push(`${m[1]}="${hrefValue(href)}"`);
    } else if (SVG_ONLY.has(name) && inSvg && /^[A-Za-z][\w-]*$/.test(value) && !seen.has(name)) {
      seen.add(name);
      out.push(`${m[1]}="${value}"`);
    } else if (rule.attrs.has(name) && !seen.has(name)) {
      seen.add(name);
      out.push(`${m[1]}="${attrValue(value)}"`);
    }
  }
  return out.length ? ` ${out.join(" ")}` : "";
}

// 許可リスト（rule）に通す。知らないタグはタグだけ落として中身（文字）は残す。
// 対応の取れない閉じタグは落とし、開いたままのタグは最後で閉じる（説明がダイアログの外へあふれないように）
export function sanitizeHtml(src: unknown, rule: Rule): string {
  const s = String(src ?? "");
  const lower = s.toLowerCase();
  const out: string[] = [];
  const stack: string[] = [];
  let i = 0;
  while (i < s.length) {
    const lt = s.indexOf("<", i);
    if (lt < 0) {
      out.push(s.slice(i));
      break;
    }
    out.push(s.slice(i, lt));
    if (s.startsWith("<!--", lt)) {
      const e = s.indexOf("-->", lt + 4);
      i = e < 0 ? s.length : e + 3;
      continue;
    }
    if (s.startsWith("<!", lt) || s.startsWith("<?", lt)) {
      const e = s.indexOf(">", lt + 2);
      i = e < 0 ? s.length : e + 1;
      continue;
    }
    const t = tagAt(s, lt);
    if (!t) {
      out.push("&lt;");
      i = lt + 1;
      continue;
    }
    i = t.end;
    if (t.close) {
      if (rule.paired.has(t.name) && stack.at(-1) === t.name) {
        stack.pop();
        out.push(`</${t.name}>`);
      }
      continue;
    }
    if (DROP.has(t.name)) {
      const e = lower.indexOf(`</${t.name}`, i);
      const g = e < 0 ? -1 : s.indexOf(">", e);
      i = g < 0 ? s.length : g + 1;
      continue;
    }
    if (!rule.tags.has(t.name)) continue;
    // HTML では <div/> も開いたタグとして読まれる。閉じるタグを書くタグは、必ず開いて閉じる
    const self = !rule.paired.has(t.name);
    out.push(`<${t.name}${attrsOf(t.attrs, t.name, stack.includes("svg"), rule)}${self ? " /" : ""}>`);
    if (!self) stack.push(t.name);
  }
  while (stack.length) out.push(`</${stack.pop()}>`);
  return out.join("");
}

// TODO の説明（body）の HTML を、説明の部品の一覧に通す
export const sanitizeDesc = (src: unknown): string => sanitizeHtml(src, DESC);

// 説明を HTML として描くか（タグがあれば HTML、なければ今までどおり Markdown）。「<https://…>」はタグにしない
export const isDescHtml = (body: string) => /<\/?[a-z][a-z0-9-]*(?:\s[^<>]*)?\/?>/i.test(body);

const ENTITY: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'" };
// かたまり（段落・行・セル）の境は空白にする。行の中のタグ（span など）は詰める（「なぜ：<span>期限</span>」を「なぜ： 期限」にしない）
const BLOCK_TAG = /<\/?(?:div|p|ul|ol|li|blockquote|table|thead|tbody|tr|th|td|br|hr|pre)\b[^<>]*>/gi;
const ANY_TAG = /<\/?[a-z][a-z0-9-]*(?:\s[^<>]*)?\/?>/gi;
// 一覧の 1 行に出す文字（図の中の文字とタグを落とし、実体参照を戻して、空白を 1 つに畳む）
export const plainDesc = (html: string) =>
  String(html ?? "")
    .replace(/<svg\b[^<>]*>[\s\S]*?<\/svg>/gi, " ")
    .replace(BLOCK_TAG, " ")
    .replace(ANY_TAG, "")
    .replace(/&(amp|lt|gt|quot|#39);/g, (_, e: string) => ENTITY[e])
    .replace(/\s+/g, " ")
    .trim();

export type DescBody = { body?: string; bodyHtml?: string };

// 画面に渡す形：タグがあれば、サニタイズした HTML（bodyHtml）と、一覧の 1 行に出す文字（body）。
// タグがなければ今までどおり Markdown のまま（body）。保存した body はどちらでも変えない
export function descView(body: string | undefined): DescBody {
  if (!body) return {};
  if (!isDescHtml(body)) return { body };
  const html = sanitizeDesc(body);
  return { body: plainDesc(html), bodyHtml: html };
}
