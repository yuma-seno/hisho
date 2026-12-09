// Markdown の引用・コードブロックから、コピーする文字を組む（要素を受け取り、文字を返すだけ）。
// md.js が使い、試験（test/md-copy.test.ts）は偽の DOM を渡して直接呼ぶ（md.js は /vendor の marked を読むので import できない）

// コードブロックの本文（marked が末尾に付ける改行は落とす。``` の行はもとからない）
export const codeText = (pre) => pre.textContent.replace(/\n$/, "");

// <br> を行の区切りとして残す（textContent は <br> を落とす）
function keepBreaks(n) {
  const c = n.cloneNode(true);
  for (const br of c.querySelectorAll("br")) br.replaceWith("\n");
  return c.textContent;
}

// 引用の中身：段落・見出し・リストの項目を 1 行ずつにして、区切りの改行を残す。
// 中のコードブロックは字下げが中身なので、前後の余白を落とさない。
// 描かれた図（mermaid の SVG）は文字ではないので、行に組む前に、深さによらず外す
// （行ごとに見るとリストの項目の中の図が素通りする。clone ごと外すのは、行そのものが図のときも取りこぼさないため）
export function quoteText(bq) {
  const c = bq.cloneNode(true);
  for (const box of c.querySelectorAll(".mermaid-box")) box.remove();
  const rows = [];
  for (const b of c.children) for (const n of b.matches("ul, ol") ? b.children : [b]) rows.push(n.tagName === "PRE" ? codeText(n) : keepBreaks(n).trim());
  return rows.filter((r) => r.trim()).join("\n");
}

// テキストを HTML の地の文にする（text/html に載せるのは本文だけ。引用の書式は載せない）
const escHtml = (s) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);

// 選択範囲のコピー（右上のボタンではなく、範囲を選んでのコピー）で、クリップボードに載せる中身。
// ブラウザは選択範囲に text/html も乗せ、そこには選んだ所の見た目（<span style="font-family:…"> など）が入るので、
// 貼り先によっては書式ごと貼られる（実測：Chromium で引用の中を選ぶと、text/html は span の style 付きだった）。
// 選択範囲が .md の中の引用に掛かっているときだけ本文を返し、呼ぶ側が text/plain と text/html を差し替える。
// 引用の外・コードブロックは null（ブラウザの既定のまま）
export function selectedQuote(node) {
  const el = node?.nodeType === 1 ? node : node?.parentElement;
  const bq = el?.closest?.("blockquote");
  if (!bq || !bq.closest?.(".md")) return null;
  const text = quoteText(bq);
  // 行は <br> で区切る（貼り先が html を好んでも、本文だけがそのまま入る）
  return { text, html: escHtml(text).replace(/\n/g, "<br>") };
}
