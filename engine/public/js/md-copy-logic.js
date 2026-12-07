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
