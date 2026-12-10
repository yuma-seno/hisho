// Markdown の引用・コードブロックから、コピーする文字を組む（要素・選択範囲を受け取り、文字を返すだけ）。
// md.js が使い、試験（test/md-copy.test.ts）は偽の DOM を渡して直接呼ぶ（md.js は /vendor の marked を読むので import できない）

// コードブロックの本文（marked が末尾に付ける改行は落とす。``` の行はもとからない）
export const codeText = (pre) => pre.textContent.replace(/\n$/, "");

// <br> を行の区切りとして残す（textContent は <br> を落とす）
function keepBreaks(n) {
  const c = n.cloneNode(true);
  for (const br of c.querySelectorAll("br")) br.replaceWith("\n");
  return c.textContent;
}

// 行として並べる block（marked が出すもの）。これ以外（文字・inline の要素・<br>）は同じ行の続きとして扱う
const BLOCK = new Set(["P", "DIV", "PRE", "UL", "OL", "LI", "DL", "H1", "H2", "H3", "H4", "H5", "H6", "BLOCKQUOTE", "TABLE", "FIGURE", "HR"]);

// 1 つの block を 1 行に組む。中のコードブロックは字下げが中身なので、前後の余白を落とさない
const rowText = (n) => (n.nodeName === "PRE" ? codeText(n) : keepBreaks(n).trim());

// 入れ物（引用の複製・選択範囲の複製）の中身を、行ごとに組む。
// 選択範囲の途中で切れた段落は、cloneContents で block が外れて文字が直に来る
// （その中の <strong> などの境目は行の切れ目にしない。行の切れ目は block の境目と <br> だけ）
function rowsOf(c) {
  // 描かれた図（mermaid の SVG）は文字ではないので、深さによらず外す（リストの項目の中の図も落とす）
  for (const box of c.querySelectorAll(".mermaid-box")) box.remove();
  const rows = [];
  let inline = "";
  const flush = () => {
    if (inline.trim()) rows.push(inline.trim());
    inline = "";
  };
  for (const n of c.childNodes) {
    if (n.nodeType === 3) inline += n.nodeValue ?? "";
    else if (n.nodeType !== 1) continue; // コメントなど
    else if (n.nodeName === "BR") inline += "\n";
    else if (!BLOCK.has(n.nodeName)) inline += keepBreaks(n);
    else {
      flush();
      if (n.matches("ul, ol")) for (const li of n.children) rows.push(rowText(li));
      else rows.push(rowText(n));
    }
  }
  flush();
  return rows.filter((r) => r.trim());
}

// 引用の中身：段落・見出し・リストの項目を 1 行ずつにして、区切りの改行を残す（右上のボタンが使う）
export function quoteText(bq) {
  return rowsOf(bq.cloneNode(true)).join("\n");
}

// テキストを HTML の地の文にする（text/html に載せるのは本文だけ。引用の書式は載せない）
const escHtml = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);

// 範囲を選んでのコピー（右上のボタンではなく、範囲を選んでのコピー）で、クリップボードに載せる中身。
// ブラウザは選択範囲に text/html も乗せ、そこには選んだ所の見た目（<span style="font-family:…"> など）が入るので、
// 貼り先によっては書式ごと貼られる（実測：Chromium で引用の中を選ぶと、text/html は span の style 付きだった）。
// 選択範囲が .md の中の引用に掛かっているときだけ、選んだ所の本文を返し、呼ぶ側が text/plain と text/html を差し替える。
// 引用の外・コードブロック・文字を持たない選択（画像だけ）は null（ブラウザの既定のまま）
export function selectedQuote(range) {
  const node = range?.commonAncestorContainer;
  const el = node?.nodeType === 1 ? node : node?.parentElement;
  const bq = el?.closest?.("blockquote");
  if (!bq || !bq.closest?.(".md")) return null;
  const rows = rowsOf(range.cloneContents());
  if (!rows.length) return null;
  const text = rows.join("\n");
  // 行は <br> で区切る（貼り先が html を好んでも、本文だけがそのまま入る）
  return { text, html: escHtml(text).replace(/\n/g, "<br>") };
}
