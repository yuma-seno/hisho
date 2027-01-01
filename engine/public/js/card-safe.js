// 判断カードの説明（card.html）で危ないものの決まり（DOM を持たない）。画面（views/card-desc.js）は解析した DOM からこれで取り除き、
// サーバー（lib/core/card-media.ts）は書いた側に理由を返すのに使う。
// 禁じるのは安全上の危険だけで、ほかの HTML と CSS は自由（許可リストにはしない：書ける形が部品の一覧に縛られる）

// 中身ごと使えない要素。template の中は下の検査が届かない。animate・set は href などを後から書き換えられる
const TAGS = new Set(["script", "iframe", "frame", "frameset", "object", "embed", "applet", "form", "meta", "link", "base", "noscript", "template", "portal", "animate", "set"]);

// 使えない属性。popover・command は枠の外（ページの最前面）に出る。srcset は行き先を 1 つずつ確かめられないので src に寄せる
const ATTRS = new Set(["srcdoc", "srcset", "action", "formaction", "ping", "popover", "popovertarget", "command", "commandfor", "background", "manifest"]);

// この PC のファイルのパス（ワークスペースからの相対か、ドライブからの絶対）。スキームと //ホストは外
const isLocal = (v) => !/^[\\/]{2}/.test(v) && (!/^[A-Za-z][A-Za-z0-9+.-]*:/.test(v) || /^[A-Za-z]:[\\/]/.test(v));

export const tagProblem = (tag) => (TAGS.has(tag) ? `<${tag}> は使えない` : "");

// 属性が使えない理由（使えれば ""）。value は実体参照を解いた後の値
export function attrProblem(tag, name, value) {
  if (name.startsWith("on")) return `${name}（イベントの属性）は使えない`;
  if (ATTRS.has(name)) return `${name} 属性は使えない`;
  const v = value.trim();
  if (name === "style") return cssProblem(value);
  // 改行・タブはブラウザが URL から取り除く（java\nscript: は javascript:）
  const url = v.replace(/[\x00-\x1f\x7f]/g, "");
  if (name === "href" || name === "xlink:href") {
    if (url.startsWith("#")) return "";
    if (tag === "a" || tag === "area") return /^(https?:\/\/|mailto:|tel:)/i.test(url) || isLocal(url) ? "" : `リンク先は http・https・mailto・tel かこの PC のファイル（${v}）`;
    // svg の image などは読み込みになる。ファイルのパスは写しも読み替えもしない（するのは src と poster）ので、黙って出ないより断る
    if (tag === "image") return /^data:image\//i.test(url) ? "" : `<image> の ${name} に書けるのは #id と data:image だけ（画像は <img> で出す：${v}）`;
    return `<${tag}> の ${name} は外を読めない（${v}）`;
  }
  if (name === "src" || name === "poster") return isLoadable(url) ? "" : `${name} は外を読めない（この PC のファイルのパスを書く：${v}）`;
  // svg の fill="url(…)" のような、属性に書いた CSS の値（文を書く属性は見ない）
  return !/^(alt|title|data-|aria-)/.test(name) && /url\s*\(/i.test(unescapeCss(value)) ? cssProblem(value) : "";
}

const isLoadable = (v) => v === "" || /^data:image\//i.test(v) || isLocal(v);

// CSS のエスケープ（\75 rl( は url(）を解いてから見る
const unescapeCss = (css) =>
  css.replace(/\\(?:([0-9a-fA-F]{1,6})[ \t\n\r\f]?|([\s\S]))/g, (_, hex, ch) => (hex ? String.fromCodePoint(Math.min(parseInt(hex, 16), 0x10ffff)) : ch));

// CSS（style 要素と style 属性）が使えない理由。外の読み込みと、Shadow DOM の外へ効く宣言だけを断る
export function cssProblem(css) {
  const s = unescapeCss(css).toLowerCase();
  const at = /@(import|namespace|font-face|property|page|view-transition)/.exec(s);
  if (at) return `CSS の ${at[0]} は使えない`;
  // 文字列だけで読み込み先を書ける関数
  const fn = /(image-set|image|cross-fade|src)\s*\(/.exec(s);
  if (fn) return `CSS の ${fn[1]}() は使えない`;
  for (const m of s.matchAll(/url\s*\(\s*["']?\s*/g)) {
    if (!/^(#|\/api\/media\/|data:image\/)/.test(s.slice(m.index + m[0].length))) return "CSS の url() に書けるのは #id と data:image だけ（画像は img で出す）";
  }
  return "";
}

// 画像と動画には、現物かイメージかを書く（自分か、囲む figure の data-shows）。画面が札を付ける
export const SHOWS = { actual: "現物", mockup: "イメージ" };
