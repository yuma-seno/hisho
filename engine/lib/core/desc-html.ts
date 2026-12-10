// TODO の説明（body）の HTML：画面に渡す前に、サーバーでここを通す（画面はスクリプトを動かさない）。
// 通すのは、説明の部品（style.css の .desc-*。一覧は docs/design.md の画面の章）を書くのに要るタグと属性だけ。
// script・on で始まる属性・style・色の直書き（fill・stroke・色の名前）は落とす。保存した todo.json の body は触らない。
// img の src と a の href は、この PC のファイルのパスだけ通す（説明の画像と、押すと開くファイルのリンク）

// 説明に使えるタグ。図は inline の svg で描く（mermaid は使わない）
const TAGS = new Set([
  "div", "span", "p", "ul", "ol", "li", "b", "strong", "em", "i", "code", "pre", "br", "hr",
  "table", "thead", "tbody", "tr", "th", "td",
  "svg", "g", "path", "rect", "circle", "ellipse", "line", "polyline", "polygon", "text", "tspan", "defs", "marker",
  "img", "a",
]);
// 閉じるタグを書くタグ。図形（path・rect など）は 1 つで閉じる
const PAIRED = new Set([
  "div", "span", "p", "ul", "ol", "li", "b", "strong", "em", "i", "code", "pre",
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
  "desc-em", "desc-note", "desc-ok", "desc-muted",
  "desc-tag", "desc-flow", "desc-step", "desc-time", "desc-say", "desc-say-who",
  "desc-fig", "desc-fill", "desc-strong",
]);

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

// img の src・a の href に書けるのは、この PC のファイルのパスだけ。ワークスペースからの相対（secretary/x.png）と、
// ドライブからの絶対（C:/…）を通し、外を指すもの（https:・javascript:・data:・//ホスト・\\ホスト）は落とす。
// 画面は通ったパスを /api/file に書き換えるので、ここを通ったものが外へ取りに行くことはない（断るのは二重）
function localSrc(v: string): boolean {
  const s = v.trim();
  // 実体参照（&#58; は「:」、&colon; も同じ）はブラウザが属性値を読むときに解くので、ここで見た文字と画面が見る文字が変わる。
  // 「http&#58;//…」を通すと、画面には http://… の href が渡り、外への出口になる（間の制御文字も同じ理屈で断る）。
  // 解いた後で判定せず & を含む値を丸ごと断るのは、セミコロンの無い書き方（&#58）まで数え上げないため。
  // 代償は、名前に & を含むファイルを説明の画像・リンクに使えないこと（まれなので、こちらを取る）
  if (!s || s.includes("&")) return false;
  if (/[\x00-\x1f\x7f]/.test(s) || /^[\\/]{2}/.test(s)) return false; // 改行・タブを消すブラウザと、//ホスト・\\ホスト
  return !/^[A-Za-z][A-Za-z0-9+.-]*:/.test(s) || /^[A-Za-z]:[\\/]/.test(s); // スキームはドライブの C:/ C:\ だけ
}

// 通す属性だけを、元の書き方（viewBox の大文字小文字）のまま並べる。inSvg は svg の中か（id を通すか）
function attrsOf(text: string, tag: string, inSvg: boolean): string {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const m of text.matchAll(/([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g)) {
    const name = m[1].toLowerCase();
    const value = m[2] ?? m[3] ?? m[4] ?? "";
    if (name === "class") {
      const keep = value.split(/\s+/).filter((c) => DESC_CLASSES.has(c));
      if (keep.length && !seen.has("class")) {
        seen.add("class");
        out.push(`class="${keep.join(" ")}"`);
      }
    } else if (name === "alt" && tag === "img" && !seen.has(name)) {
      seen.add(name);
      out.push(`${m[1]}="${attrValue(value)}"`);
    } else if (((name === "src" && tag === "img") || (name === "href" && tag === "a")) && !seen.has(name) && localSrc(value)) {
      seen.add(name);
      out.push(`${m[1]}="${attrValue(value)}"`);
    } else if (SVG_ONLY.has(name) && inSvg && /^[A-Za-z][\w-]*$/.test(value) && !seen.has(name)) {
      seen.add(name);
      out.push(`${m[1]}="${value}"`);
    } else if (ATTRS.has(name) && !seen.has(name)) {
      seen.add(name);
      out.push(`${m[1]}="${attrValue(value)}"`);
    }
  }
  return out.length ? ` ${out.join(" ")}` : "";
}

// 説明の HTML を、許可リストのタグ・属性・class だけに通す。知らないタグはタグだけ落として中身（文字）は残す。
// 対応の取れない閉じタグは落とし、開いたままのタグは最後で閉じる（説明がダイアログの外へあふれないように）
export function sanitizeDesc(src: unknown): string {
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
      if (PAIRED.has(t.name) && stack.at(-1) === t.name) {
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
    if (!TAGS.has(t.name)) continue;
    // HTML では <div/> も開いたタグとして読まれる。閉じるタグを書くタグは、必ず開いて閉じる
    const self = !PAIRED.has(t.name);
    out.push(`<${t.name}${attrsOf(t.attrs, t.name, stack.includes("svg"))}${self ? " /" : ""}>`);
    if (!self) stack.push(t.name);
  }
  while (stack.length) out.push(`</${stack.pop()}>`);
  return out.join("");
}

// 説明を HTML として描くか（タグがあれば HTML、なければ今までどおり Markdown）。「<https://…>」はタグにしない
export const isDescHtml = (body: string) => /<\/?[a-z][a-z0-9-]*(?:\s[^<>]*)?\/?>/i.test(body);

const ENTITY: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'" };
// かたまり（段落・行・セル）の境は空白にする。行の中のタグ（span など）は詰める（「なぜ：<span>期限</span>」を「なぜ： 期限」にしない）
const BLOCK_TAG = /<\/?(?:div|p|ul|ol|li|table|thead|tbody|tr|th|td|br|hr|pre)\b[^<>]*>/gi;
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
