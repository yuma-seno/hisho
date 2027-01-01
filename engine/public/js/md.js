// Markdown の表示・図（mermaid）・文中のファイルのパスを押して開く・あなたの書き込みの吹き出し
import { marked } from "/vendor/marked.js";
import { $, copyText, div, esc, h, icon, iconBtn, toast } from "./util.js";
import { send } from "./conn.js";
import { copyForm, joinPath } from "./path.js";
import { codeText, quoteText, selectedQuote } from "./md-copy-logic.js";
// 本文に書かれた画像のパスを絵にするかどうか・文中のファイルのパス・押したときの行き先（画像・文字のファイルは画面、ほかはアプリ）は md-link-logic.js
import { FILE_RE, IMAGE_EXT, linkTitle, looksFile, shownInDialog, isNodeHref } from "./md-link-logic.js";
import { applyMarkRules } from "./md-mark-logic.js";
import { anchorScroll, clampZoom, fitWidth, stepZoom, toggleZoom, wheelZoom, widthFor, zoomLabel } from "./img-zoom-logic.js";

// モデルの出力に混ざった HTML はそのまま文字として出す（実行させない）
marked.use({ gfm: true, breaks: true, renderer: { html: (t) => esc(t.text ?? t.raw ?? "") } });
// 印の規則：1 つの「~」は取り消し線にしない（「10~20件」「~/a ~/b」が線になっていた）。「==語==」は緑の印（mark.pen）にする
applyMarkRules(marked);

// base は相対パスの起点（ワークスペースからの相対のフォルダ。ファイルを開いたときはそのファイルのフォルダ（外のファイルなら C:/… の形）、ほかはワークスペースの直下）。
// fresh は画像をいつも取り直すか（ファイルを開いたとき。会話などは描き直すたびに取り直さないよう、同じ URL にする）
// quiet は、外を読みに行かない形（他人の言葉や道具の出力など）。https の画像は読まずに alt の文字にする（リンクはそのまま押せる）
export function md(el, text, base = "", fresh = false, quiet = false) {
  const t = document.createElement("template"); // 中の画像は、置き場所を直すまで読みにいかない
  t.innerHTML = marked.parse(text ?? "");
  if (quiet) for (const im of t.content.querySelectorAll("img")) if (/^(https?:)?\/\//i.test(im.getAttribute("src") || "")) im.replaceWith(document.createTextNode(im.getAttribute("alt") || ""));
  localImages(t.content, base, fresh);
  el.replaceChildren(t.content);
  linkAnchors(el, base);
  linkFiles(el);
  inlineImages(el);
  addCopyButtons(el);
  renderMermaid(el);
  return el;
}
export const mdDiv = (text, cls = "", base = "", fresh = false, quiet = false) => md(div(`md ${cls}`), text, base, fresh, quiet);

// 説明の HTML（サーバーがサニタイズしたもの）を、文と同じ扱いにする：画像はサーバーから読み、ファイルのパスへのリンクは押した先で開く。
// 中身はサーバーがタグと属性を絞ってあるので、ここでは行き先の書き換えだけをする（Markdown には通さない。linkFiles もしない）。
export function mdHtml(text, cls = "", base = "") {
  const t = document.createElement("template"); // 中の画像は、置き場所を直すまで読みにいかない（md と同じ）
  t.innerHTML = text ?? "";
  localImages(t.content, base, false);
  const el = div(`md ${cls}`);
  el.replaceChildren(t.content);
  linkAnchors(el, base);
  addCopyButtons(el); // 説明の HTML も、コードブロックと引用に右上のコピーを付ける（md と同じ）
  return el;
}

// リンク・画像の行き先を、サーバーに頼むファイルのパスにする（ファイルでないもの：空・「#」だけ・「mailto:」などは null）
function localPath(raw, base) {
  let p = raw.replace(/[?#].*$/, ""); // 「?」「#」から後はファイル名ではない
  if (!p || (/^[A-Za-z][A-Za-z0-9+.-]*:/.test(p) && !/^[A-Za-z]:[\\/]/.test(p))) return null;
  try {
    p = decodeURIComponent(p);
  } catch {}
  return /^[A-Za-z]:[\\/]/.test(p) ? p : joinPath(base, p);
}

// 文中のリンクの行き先：外（http・https）は別のタブ。ノード（#/flow/n2）はそのまま画面の中で開く。ファイルへのリンク（[案](a.png)・説明の HTML の <a href>）は押した先で開く
function linkAnchors(root, base) {
  for (const a of root.querySelectorAll("a")) {
    const href = a.getAttribute("href") || "";
    if (/^https?:/i.test(href)) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      continue;
    }
    if (isNodeHref(href)) continue;
    // ほかは開かない。ファイルへのリンクだけ、文中のパスと同じく押せるようにする（行き先は、画像・文字なら画面、ほかはアプリ）
    a.removeAttribute("href");
    const path = localPath(href, base);
    if (!path) continue;
    a.classList.add("file-link");
    a.title = linkTitle(path);
    a.dataset.path = path;
  }
}

// 画像（![](パス)）は、サーバーから読む（そのままだと画面の場所から探して見つからない）
function localImages(root, base, fresh) {
  for (const im of root.querySelectorAll("img")) {
    const raw = im.getAttribute("src") || "";
    const path = /^(https?|data|blob):/i.test(raw) ? null : localPath(raw, base);
    if (!path) continue;
    im.src = `/api/file?p=${encodeURIComponent(path)}${fresh ? `&t=${Date.now()}` : ""}`; // t：上書きされたら新しい中身を出す（openFile と同じ）
    im.loading = "lazy";
  }
}

// ---------------- 引用・コードブロックのコピー（右上のボタン） ----------------

// pre と blockquote の右上に「コピー」を付ける。mermaid の図になる pre には付けない（描画で図に置き換わり、文字ではなくなる）。
// ボタンは枠の外（wrapper）に置く：コードが横に流れてもボタンは流れない
function addCopyButtons(root) {
  for (const el of root.querySelectorAll("pre, blockquote")) {
    if (el.closest(".md-copy") || (el.tagName === "PRE" && el.querySelector("code.language-mermaid"))) continue;
    const text = () => (el.tagName === "PRE" ? codeText(el) : quoteText(el));
    // 押した所で、外の畳み（チャットの長い書き込み）が開かないよう伝えない
    const btn = iconBtn("copy", "コピー", (e) => (e.stopPropagation(), copyText(text(), "コピーしました")), "md-copy-btn");
    const box = div("md-copy");
    el.replaceWith(box);
    box.append(el, btn);
  }
}

// ---------------- 引用を範囲で選んでコピーしたとき（ボタンではなく、範囲を選んでのコピー） ----------------

// ブラウザは選択範囲に text/html も乗せ、そこには選んだ所の見た目（span の style など）が入るので、
// 貼り先によっては書式ごと貼られる。引用の中を選んだときだけ、載せる中身を選んだ所の本文だけにする
// （引用の外・コードブロックはブラウザの既定のまま）。
// 既定のコピーは止める：止めないと、ブラウザが元の選択範囲（書式付き）をそのまま入れる
document.addEventListener("copy", (e) => {
  const sel = window.getSelection?.();
  const q = sel?.rangeCount ? selectedQuote(sel.getRangeAt(0)) : null;
  if (!q || !e.clipboardData) return;
  e.preventDefault();
  e.clipboardData.setData("text/plain", q.text);
  e.clipboardData.setData("text/html", q.html);
});

// ---------------- 図（```mermaid）。図があるときだけ、ライブラリ（固定の版）を読む ----------------

let mermaidLoad = null;
let mermaidSeq = 0;
function loadMermaid() {
  return (mermaidLoad ??= new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = "/vendor/mermaid-12.2.0.min.js";
    s.onload = () => res(window.mermaid);
    s.onerror = () => ((mermaidLoad = null), rej(new Error("mermaid を読めない")));
    document.head.append(s);
  }));
}
function renderMermaid(root) {
  const codes = [...root.querySelectorAll("pre > code.language-mermaid")];
  if (!codes.length) return;
  loadMermaid()
    .then(async (mm) => {
      // 描く直前の明るさで初期化する（描いたものは、描き直すまで変わらない）
      mm.initialize({ startOnLoad: false, securityLevel: "strict", theme: document.documentElement.dataset.theme === "dark" ? "dark" : "default" });
      for (const code of codes) {
        const pre = code.parentElement;
        const id = `mmd${++mermaidSeq}`;
        try {
          const { svg } = await mm.render(id, code.textContent);
          const box = div("mermaid-box");
          box.innerHTML = svg;
          fitSvg(box.querySelector("svg"));
          box.title = "押すと大きく開く";
          box.onclick = (e) => (e.stopPropagation(), openSvg(svg));
          pre.replaceWith(box);
        } catch (e) {
          document.getElementById(`d${id}`)?.remove(); // 失敗したときに mermaid が残す要素
          pre.classList.add("mermaid-error");
          pre.title = `図にできませんでした：${e?.message ?? e}`;
        }
      }
    })
    .catch(() => {});
}
// 図の幅を、図自身の大きさ（viewBox）で決める（親が中身に合わせて縮むと、幅 100% の図が小さくつぶれるため）
function fitSvg(el, scale = 1) {
  const w = el?.viewBox?.baseVal?.width;
  if (!w) return;
  el.removeAttribute("width");
  el.style.width = `${Math.round(w * scale)}px`;
  el.style.maxWidth = scale > 1 ? "none" : "100%";
  el.style.height = "auto";
}
function openSvg(svg) {
  $("fileTitle").textContent = "図";
  $("file").dataset.path = "";
  $("file").dataset.abs = "";
  $("fileCopy").hidden = true; // パスのない中身に「パスをコピー」は意味がない（ファイルを開き直したら戻す）
  $("fileOpen").hidden = true; // 「アプリで開く」も同じ（開くパスがない）
  zoomStop(); // 図は拡大縮小しない（画像のバーは隠す）
  const box = div("mermaid-big");
  box.innerHTML = svg;
  fitSvg(box.querySelector("svg"), 1.5);
  $("fileBody").replaceChildren(box);
  if (!$("file").open) $("file").showModal();
}

// ---------------- 文中のファイルのパス（押すと、画像と文字のファイルは画面で、ほかはアプリで開く） ----------------
// どこがパスかは md-link-logic.js の FILE_RE（実行体の家・共通の入口のファイルを含む）

export function linkFiles(root) {
  // コードの書式で書かれたパス
  for (const c of root.querySelectorAll("code")) {
    if (c.closest("pre, a")) continue;
    const t = c.textContent.trim();
    if (t.length < 200 && looksFile(t) && (t.match(FILE_RE) ?? [])[0] === t) c.replaceWith(fileLink(t, c.cloneNode(true)));
  }
  // 地の文のパス
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) if (!walker.currentNode.parentElement.closest("pre, code, a")) nodes.push(walker.currentNode);
  for (const n of nodes) {
    const s = n.nodeValue;
    FILE_RE.lastIndex = 0;
    if (!FILE_RE.test(s)) continue;
    FILE_RE.lastIndex = 0;
    const frag = document.createDocumentFragment();
    let k = 0;
    for (const m of s.matchAll(FILE_RE)) {
      const p = m[0].replace(/[.,:;]+$/, "");
      if (!looksFile(p)) continue;
      frag.append(s.slice(k, m.index), fileLink(p, document.createTextNode(p)));
      k = m.index + p.length;
    }
    if (!k) continue;
    frag.append(s.slice(k));
    n.replaceWith(frag);
  }
  return root;
}
const fileLink = (path, inner) => h("a", { class: "file-link", data: { path }, title: linkTitle(path) }, inner);

// 押したときの行き先。画像と文字のファイルは画面のダイアログで開き、Office・PDF・zip などは OS のアプリで開く
// （アプリで開けなかったときの咎めは、サーバーが toast で返す）
function openLink(path) {
  if (shownInDialog(path)) return openFile(path);
  if (!send({ type: "fileOpen", p: path })) toast("サーバーにつながっていないので、開けません");
}

// 地の文に書かれた画像のパスは、その場に絵として出す（押すと画面のダイアログで大きく開く）。
// ![alt](パス) の形は localImages が先に img にしているので、ここで見るのは .file-link だけ
function inlineImages(root) {
  for (const a of root.querySelectorAll("a.file-link")) {
    const path = a.dataset.path;
    if (!IMAGE_EXT.test(path)) continue;
    // 押した所で、外の畳（チャットの長い書き込み）が開かないよう伝えない（図の mermaid-box と同じ）
    const im = h("img", { class: "md-img", src: `/api/file?p=${encodeURIComponent(path)}`, alt: path, loading: "lazy", title: "押すと大きく開く" });
    im.onclick = (e) => (e.stopPropagation(), openFile(path));
    a.replaceWith(im);
  }
}

document.addEventListener(
  "click",
  (e) => {
    const a = e.target.closest?.(".file-link");
    if (!a) return;
    e.preventDefault();
    e.stopPropagation();
    openLink(a.dataset.path);
  },
  true,
);

// iframe の中のリンクは、中で移らせない：http/https は別タブ、ファイルは openLink（ダイアログ・アプリ）、ほかは何もしない
function rewriteFrameLinks(doc) {
  const prefix = "/api/view/";
  for (const a of doc.querySelectorAll("a[href]")) {
    if (a.getAttribute("href").startsWith("#")) continue;
    let u;
    try {
      u = new URL(a.href);
    } catch {
      continue;
    }
    if (u.protocol === "http:" || u.protocol === "https:") {
      if (u.origin !== location.origin) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        continue;
      }
      if (u.pathname.startsWith(prefix)) {
        a.addEventListener("click", (e) => {
          e.preventDefault();
          openLink(decodeURIComponent(u.pathname.slice(prefix.length)));
        });
        continue;
      }
    }
    a.addEventListener("click", (e) => e.preventDefault());
  }
}
function htmlFrame(rel) {
  const src = `/api/view/${rel.split("/").map(encodeURIComponent).join("/")}`;
  const f = h("iframe", { class: "file-frame", sandbox: "allow-same-origin", src });
  f.addEventListener("load", () => {
    try {
      rewriteFrameLinks(f.contentDocument);
    } catch {}
  });
  return f;
}

export async function openFile(path) {
  $("fileTitle").textContent = path;
  $("file").dataset.path = path;
  $("file").dataset.abs = ""; // 実体の絶対パスは、読めたときに届く（X-Abs）。前のファイルのものを持ち越さない
  $("fileCopy").hidden = false; // 図（openSvg）で隠したのを戻す
  $("fileOpen").hidden = false;
  zoomStop(); // 前の画像のバーを隠す（画像なら、読み終わってから 100% で出し直す）
  $("fileBody").replaceChildren(div("empty", "読み込み中…"));
  if (!$("file").open) $("file").showModal();
  try {
    if (IMAGE_EXT.test(path)) {
      // 開くたびに別の URL にする（同じ URL だと、ブラウザがこのページで前に読んだ画像を使い回し、上書きされても前の画像が出る）
      const src = `/api/file?p=${encodeURIComponent(path)}&t=${Date.now()}`;
      const im = h("img", { class: "file-img", src, alt: path });
      readAbs(src, im);
      im.onload = () => {
        // 読み終わってから大きさが分かる。開くたびに 100%（画面に収まる幅）から。
        // 遅れて届いても、いま出しているのがこの画像のときだけ（× で閉じて別のファイルを開いた後なら何もしない）
        if (im.parentNode === $("fileBody")) zoomStart(im);
      };
      im.onerror = () => {
        if (im.parentNode !== $("fileBody")) return; // 遅れて届いた失敗で、いま出している文を消さない
        zoomStop();
        $("fileBody").replaceChildren(div("empty", "画像を開けませんでした（ない、または開けないファイル）"));
      };
      im.ondblclick = (e) => zoomToggle(pointOf(e)); // 100% ↔ 前に見ていた倍率
      $("fileBody").replaceChildren(im);
      return;
    }
    const r = await fetch(`/api/file?p=${encodeURIComponent(path)}`);
    const text = await r.text();
    if (!r.ok) return $("fileBody").replaceChildren(div("empty", text));
    const rel = decodeURIComponent(r.headers.get("X-Path") ?? "") || path;
    const abs = decodeURIComponent(r.headers.get("X-Abs") ?? ""); // 実体の絶対パス（ワークスペースの中でも、これで「パスをコピー」が通る）
    $("fileTitle").textContent = rel;
    $("file").dataset.path = rel;
    if (abs) $("file").dataset.abs = abs;
    const dir = rel.replace(/[^/]*$/, "");
    // .html は直さずに、スクリプトの動かない iframe（スクリプトは許さない）で描く。相対パスの画像・CSS は /api/view の隣のファイルとして読まれる
    if (/\.html?$/i.test(rel)) $("fileBody").replaceChildren(htmlFrame(rel));
    else if (/\.(md|markdown)$/i.test(rel)) $("fileBody").replaceChildren(mdDiv(text, "", dir, true));
    else $("fileBody").replaceChildren(h("pre", { class: "file-pre", text }));
  } catch (err) {
    $("fileBody").replaceChildren(div("empty", `開けませんでした：${err?.message ?? err}`));
  }
}
// 画像は img 要素で読むので、応答のヘッダー（X-Abs＝実体の絶対パス）を読めない。中身は要らないので、ヘッダーだけ別に頼む（HEAD）
function readAbs(src, im) {
  fetch(src, { method: "HEAD" })
    .then((r) => (r.ok ? decodeURIComponent(r.headers.get("X-Abs") ?? "") : ""))
    .then((abs) => {
      if (abs && im.parentNode === $("fileBody")) $("file").dataset.abs = abs; // 遅れて届いても、いま出しているのがこの画像のときだけ
    })
    .catch(() => {});
}
$("fileClose").innerHTML = icon("close");
$("fileClose").onclick = () => $("file").close();
$("fileCopy").onclick = () => copyText(copyForm($("file").dataset.abs || $("file").dataset.path || $("fileTitle").textContent), "パスをコピーしました");
$("fileOpen").onclick = () => {
  const p = $("file").dataset.path;
  if (!p || !send({ type: "fileOpen", p })) return toast("サーバーにつながっていないので、開けません");
};

// ---------------- 画像の拡大縮小（画像を出している間だけ） ----------------

// 倍率は「画面に収まる幅（fit）」に対する割合。幅は px で img に書く（fit は実寸か入れ物の幅なので、小さい画像は引き伸ばさない）。
// im が null の間（文・図）は、バーを隠し、ホイールもキーも効かせない。
// stored：ダブルクリックで戻る先の倍率。100% でない倍率を見たときだけ覚える（まだ見ていないなら null。toggleZoom が 2.5 を当てる）
const zoom = { im: null, base: 1, value: 1, stored: null, on: false };

// いまの倍率を絵と見出しに写す。− ／ ＋ は、もう動けない端（MIN・MAX）で disabled にする
function zoomApply() {
  // 1 倍より大きいときは CSS の max-width: 100% を外す（外さないと、書いた px が入れ物の幅で切り詰められて拡がらない。
  // 同じ md.js の図（fitSvg）が 1 倍超で max-width を外しているのと同じ扱い）
  zoom.im.style.maxWidth = zoom.value > 1 ? "none" : "";
  zoom.im.style.width = `${widthFor(zoom.base, zoom.value)}px`;
  $("imgZoomVal").textContent = zoomLabel(zoom.value);
  $("imgZoomOut").disabled = stepZoom(zoom.value, false) === zoom.value;
  $("imgZoomIn").disabled = stepZoom(zoom.value, true) === zoom.value;
}

// 倍率を変える。point（入れ物の左上からの px）を渡すと、その下の絵を動かさない（ホイール・ダブルクリック）
function zoomTo(next, point) {
  if (!zoom.on) return;
  const value = clampZoom(next);
  const factor = value / zoom.value;
  zoom.value = value;
  zoomApply();
  if (!point) return;
  const body = $("fileBody");
  body.scrollLeft = anchorScroll({ factor, point: point.x, scroll: body.scrollLeft });
  body.scrollTop = anchorScroll({ factor, point: point.y, scroll: body.scrollTop });
}

// 画像を出し始めるとき：100%（画面に収まる幅）から。img の左上は入れ物の左上（#fileBody は padding なし）
function zoomStart(im) {
  zoom.on = true;
  zoom.im = im;
  zoom.value = 1;
  zoom.base = fitWidth(im.naturalWidth, $("fileBody").clientWidth);
  $("imgZoom").hidden = false;
  zoomApply();
}

// 画像を出していない間（文・図）はバーを隠す
function zoomStop() {
  zoom.on = false;
  zoom.im = null;
  $("imgZoom").hidden = true;
}

// ダブルクリック：100% ↔ 前に見ていた倍率（まだ無ければ 2.5 倍）
function zoomToggle(point) {
  if (!zoom.on) return;
  const from = zoom.value;
  const to = toggleZoom(from, zoom.stored);
  if (from !== 1) zoom.stored = from; // 次に戻る先は、いま見ていた倍率
  zoomTo(to, point);
}

// ポインタの、入れ物の左上からの位置
const pointOf = (e) => {
  const box = $("fileBody").getBoundingClientRect();
  return { x: e.clientX - box.left, y: e.clientY - box.top };
};

// 見出しのバー：− ／ 倍率（押すと 100%）／ ＋
$("imgZoomOut").innerHTML = icon("minus");
$("imgZoomIn").innerHTML = icon("plus");
$("imgZoomOut").onclick = () => zoomTo(stepZoom(zoom.value, false));
$("imgZoomIn").onclick = () => zoomTo(stepZoom(zoom.value, true));
$("imgZoomVal").onclick = () => zoomTo(1);

// Ctrl＋ホイール（Chrome・Safari はトラックパッドのピンチをこれで出す）。Ctrl なしはスクロールのまま
$("fileBody").addEventListener(
  "wheel",
  (e) => {
    if (!zoom.on || !e.ctrlKey) return;
    e.preventDefault();
    zoomTo(wheelZoom(zoom.value, e.deltaY), pointOf(e));
  },
  { passive: false },
);

// ダイアログにフォーカスがある間のキー：＋（と＝）・−・0
$("file").addEventListener("keydown", (e) => {
  if (!zoom.on || e.ctrlKey || e.metaKey || e.altKey) return;
  const key = e.key;
  if (key !== "+" && key !== "=" && key !== "-" && key !== "0") return;
  e.preventDefault();
  if (key === "0") zoomTo(1);
  else zoomTo(stepZoom(zoom.value, key !== "-"));
});

// 窓の大きさが変わったら fit を測り直す（倍率はそのまま。100% は CSS の max-width に任せる）
addEventListener("resize", () => {
  if (!zoom.on) return;
  zoom.base = fitWidth(zoom.im.naturalWidth, $("fileBody").clientWidth);
  if (zoom.value === 1) zoom.im.style.width = "";
  else zoomApply();
});

// あなたの書き込み。「[画像] パス」の行は小さな画像にする（押すと大きく開く）。markdown なら本文を整形する（チケット）
export function userBubble(text, markdown = false) {
  const lines = String(text ?? "").split("\n");
  const isImg = (l) => /^\[画像\] \S+/.test(l);
  const body = lines.filter((l) => !isImg(l)).join("\n").trim();
  const bubble = markdown && body ? h("div", { class: "bubble md-bubble" }, mdDiv(body)) : div("bubble", body);
  const imgs = lines.filter(isImg).map((l) => l.slice(5).trim());
  if (imgs.length) {
    const row = div("bubble-imgs");
    for (const p of imgs) row.append(h("img", { src: `/api/file?p=${encodeURIComponent(p)}`, alt: p, loading: "lazy", onclick: () => openFile(p) }));
    if (!bubble.textContent) bubble.replaceChildren(row);
    else bubble.append(row);
  }
  return bubble;
}
