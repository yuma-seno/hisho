// ダイアログで開く .html の見本：サーバーのサニタイズ（lib/core/file-html.ts）・配信の口（lib/web/http.ts）・画面の描き方（public/js/md.js の openFile）。
// 許可リストの仕組みは TODO の説明と同じ（lib/core/desc-html.ts）で、通すタグ・属性・class だけが違う。
// md.js は /vendor の marked を読むので import できず、配線と見た目は字で見る（md-copy.test.ts と同じ）
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { isHtmlFile, sanitizeFileHtml } from "../lib/core/file-html.ts";

const src = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const md = src("public/js/md.js");
const http = src("lib/web/http.ts");
const css = src("public/style.css");
const between = (s: string, from: string, to: string) => s.slice(s.indexOf(from), s.indexOf(to));
const openFile = between(md, "export async function openFile", "// 画像は img 要素で読むので");

describe(".html のサニタイズ（サーバー）", () => {
  test("文書の骨格（見出し・引用・表・定義リスト・図）はそのまま描く", () => {
    const html = '<h1>題</h1><blockquote><p>引用</p></blockquote><dl><dt>語</dt><dd>説明</dd></dl>';
    expect(sanitizeFileHtml(html)).toBe(html);
    expect(sanitizeFileHtml('<table><caption>表</caption><thead><tr><th colspan="2">見出し</th></tr></thead><tbody><tr><td>a</td><td>b</td></tr></tbody></table>')).toBe(
      '<table><caption>表</caption><thead><tr><th colspan="2">見出し</th></tr></thead><tbody><tr><td>a</td><td>b</td></tr></tbody></table>',
    );
  });

  test("文書まるごとを渡しても、ダイアログに置くのは body の中身だけ（html・head・body のタグは落とす）", () => {
    const page = '<!doctype html><html><head><meta charset="utf-8"><title>報告</title></head><body><h1>見出し</h1><p>本文</p></body></html>';
    expect(sanitizeFileHtml(page)).toBe("<h1>見出し</h1><p>本文</p>");
  });

  test("script と style は中身ごと落とす（スクリプトは動かさず、開いた文書の CSS は画面全体に効かせない）", () => {
    const html = sanitizeFileHtml("<p>前</p><script>alert(1)</script><style>body{display:none}</style><p>後</p>");
    expect(html).toBe("<p>前</p><p>後</p>");
    expect(html).not.toContain("alert");
    expect(html).not.toContain("display");
  });

  test("on で始まる属性は落とし、style 属性は通す（その要素の見た目だけを変え、ほかへは漏れない）", () => {
    expect(sanitizeFileHtml('<p style="color:red" onclick="alert(1)" onmouseover="x()">本文</p>')).toBe('<p style="color:red">本文</p>');
  });

  test("class は通さない（開いた文書が、画面の class を借りられないように）", () => {
    expect(sanitizeFileHtml('<div class="desc-flow dlg-close icon-btn">x</div>')).toBe("<div>x</div>");
  });

  test("表の結合・寄せ・幅と、番号の起点・日付・畳みの初期状態は通す（骨格が崩れないように）", () => {
    // 値のない属性（open）も、ほかの属性と同じく name="value" の形で書き出す（open="" は開いた状態として読まれる）
    expect(sanitizeFileHtml('<ol start="3"><li>三</li></ol><time datetime="2026-01-01">元日</time><details open><summary>詳細</summary>中身</details>')).toBe(
      '<ol start="3"><li>三</li></ol><time datetime="2026-01-01">元日</time><details open=""><summary>詳細</summary>中身</details>',
    );
    expect(sanitizeFileHtml('<td align="right" width="40" valign="top">a</td>')).toBe('<td align="right" width="40" valign="top">a</td>');
  });

  test("img の src と a の href は説明と同じ決まり（この PC のパスと、http と https だけ。ほかは落とす）", () => {
    expect(sanitizeFileHtml('<img src="secretary/図.png" alt="図">')).toBe('<img src="secretary/図.png" alt="図" />');
    expect(sanitizeFileHtml('<img src="https://example.com/x.png">'), "外の画像は読まない").toBe("<img />");
    expect(sanitizeFileHtml('<a href="https://example.com/">外</a><a href="secretary/報告.xlsx">中</a><a href="javascript:alert(1)">危</a>')).toBe(
      '<a href="https://example.com/">外</a><a href="secretary/報告.xlsx">中</a><a>危</a>',
    );
  });

  test("説明の部品（desc-*）は通さない（説明の見た目を、開いた文書に持ち込ませない）", () => {
    expect(sanitizeFileHtml('<div class="desc-flow"><span class="desc-step">設計</span></div>')).toBe("<div><span>設計</span></div>");
  });

  test("画面が HTML として描くのは .html と .htm だけ（openFile と同じ決め方）", () => {
    expect([isHtmlFile("secretary/報告.html"), isHtmlFile("C:/tmp/報告.HTM"), isHtmlFile("secretary/報告.md"), isHtmlFile("secretary/報告.html.md")]).toEqual([
      true,
      true,
      false,
      false,
    ]);
  });
});

describe("配信の口と画面の配線", () => {
  test("/api/file は、.html のときだけサニタイズしてから渡す（ほかのファイルは今までどおり生の文字）", () => {
    expect(http).toContain('import { isHtmlFile, sanitizeFileHtml } from "../core/file-html.ts";');
    expect(http).toContain("const text = isHtmlFile(f.rel) ? sanitizeFileHtml(f.text) : f.text;");
  });

  test("画面の openFile は、.html を Markdown ではなく mdHtml（文と同じ書き換え）で描く", () => {
    expect(openFile).toContain('if (/\\.html?$/i.test(rel)) $("fileBody").replaceChildren(mdHtml(text, "file-html", dir));');
    expect(openFile, "起点は開いたファイルのフォルダ（中の相対の画像が /api/file で読める）").toContain('const dir = rel.replace(/[^/]*$/, "");');
    expect(openFile, "Markdown と、そのほかの文字のファイルは今までどおり").toContain('else if (/\\.(md|markdown)$/i.test(rel)) $("fileBody").replaceChildren(mdDiv(text, "", dir, true));');
    expect(openFile).toContain('else $("fileBody").replaceChildren(h("pre", { class: "file-pre", text }));');
  });

  test("文書の見出しは、文書の大きさで出す（チャットと TODO の .md の見出しは本文と同じ大きさにそろえてある）", () => {
    expect(css).toContain(".md.file-html h1 { font-size: 1.5em; }");
    expect(css).toContain(".md h1, .md h2, .md h3, .md h4 { font-size: 1em;");
  });
});
