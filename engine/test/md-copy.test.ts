// Markdown の引用・コードブロックのコピー（public/js/md.js・public/js/util.js・public/style.css）：
// 何を文字にするか（コードは本文だけ・引用は区切りの改行ごと）と、右上のボタンの付け方。
// md.js は /vendor の marked を読むので import できない（todo-dialog.test.ts と同じく、字で見る）
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const src = (p: string) => readFileSync(new URL(`../public/${p}`, import.meta.url), "utf8");
const md = src("js/md.js");
const css = src("style.css");
const util = src("js/util.js");
// md() の本体（marked で組んだあと、図を描く前）と、コピーの節
const mdBody = md.slice(md.indexOf("export function md("), md.indexOf("export const mdDiv"));
const copy = md.slice(md.indexOf("引用・コードブロックのコピー"), md.indexOf("// ---------------- 図"));

describe("コードブロックのコピー", () => {
  test("中身は pre の文字。``` の行（書式）は入らない", () => {
    expect(copy).toContain('el.tagName === "PRE" ? codeText(el)');
    expect(copy).not.toContain("innerHTML");
  });
  test("字下げはそのまま、末尾の改行だけ落とす（貼り先に空行を増やさない）", () => {
    expect(copy).toContain('const codeText = (pre) => pre.textContent.replace(/\\n$/, "");');
  });
  test("mermaid の図になる pre には付けない（描画で図に置き換わる）", () => {
    expect(copy).toContain('el.querySelector("code.language-mermaid")');
  });
});

describe("引用のコピー", () => {
  test("段落・見出し・リストの項目は 1 行ずつ。区切りは改行で残す（textContent の連結では落ちる）", () => {
    expect(copy).toContain('for (const n of c.matches("ul, ol") ? c.children : [c])');
    expect(copy).toContain('rows.filter((r) => r.trim()).join("\\n")');
  });
  test("<br> は改行にする（textContent は落とす）", () => {
    expect(copy).toContain('for (const br of c.querySelectorAll("br")) br.replaceWith("\\n")');
  });
  test("引用の中のコードブロックは、字下げが中身なので前後の余白を落とさない", () => {
    expect(copy).toContain('n.tagName === "PRE" ? codeText(n) : keepBreaks(n).trim()');
  });
  test("引用の中に描かれた図（mermaid の .mermaid-box）は、SVG の字を混ぜずに入れない", () => {
    expect(copy).toContain('if (!n.matches(".mermaid-box"))');
  });
});

describe("ボタン", () => {
  test("pre と blockquote の両方に、組み立てた DOM の上で付ける（marked の renderer は触らない）", () => {
    expect(copy).toContain('root.querySelectorAll("pre, blockquote")');
    expect(mdBody).toContain("addCopyButtons(el)");
    expect(md).toContain("marked.use({ gfm: true, breaks: true, renderer: { html:");
  });
  test("既存の icon-btn に md-copy-btn を足した形。押すと copyText、知らせは「コピーしました」", () => {
    expect(md).toContain('import { $, copyText, div, esc, h, icon, iconBtn } from "./util.js";');
    expect(copy).toContain('iconBtn("copy", "コピー"');
    expect(copy).toContain('copyText(text(), "コピーしました")');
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
