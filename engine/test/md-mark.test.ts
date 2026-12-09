// Markdown の印の規則（md-mark-logic.js・md.js・style.css）：
// 1 つの「~」は取り消し線にしない（「10~20件」「~/a ~/b」が線になっていた。2 つの「~~」はそのまま線）。
// 「==語==」は緑の印（mark.pen。赤ペンの新しい方と同じ形）にする。
// md-mark-logic.js は DOM に頼らず marked に規則を渡すだけなので、/vendor の marked を読んで直接確かめる。
import { describe, expect, test } from "bun:test";
import { marked } from "../public/vendor/marked.js";
import { applyMarkRules } from "../public/js/md-mark-logic.js";
import { esc } from "../public/js/util.js";

applyMarkRules(marked);
// md.js と同じ並びで、まず HTML は字として出す規則を足す（印の中の HTML も字になる。実行させない）
marked.use({ gfm: true, breaks: true, renderer: { html: (t: { text?: string; raw?: string }) => esc(t.text ?? t.raw ?? "") } });
const p = (t: string) => marked.parse(t);

test("1 つの「~」は字のまま（チケットの終わりの条件）", () => {
  expect(p("10~20件 と ~/a ~/b")).toBe("<p>10~20件 と ~/a ~/b</p>\n");
  // 本家の GFM は 1 つの「~」も線にしていた。全角の区切り（「：」「、」）の前後で特に
  expect(p("A：~/a、B：~/b")).toBe("<p>A：~/a、B：~/b</p>\n");
  expect(p("1020件（前回は1000件）")).toBe("<p>1020件（前回は1000件）</p>\n");
});

test("2 つの「~~」は取り消し線のまま", () => {
  expect(p("~~消す~~")).toBe("<p><del>消す</del></p>\n");
  expect(p("~~a~~ と ~~b~~")).toBe("<p><del>a</del> と <del>b</del></p>\n");
  // 閉じがなければ字のまま（本家と同じ）
  expect(p("~~消す")).toBe("<p>~~消す</p>\n");
});

test("==語== は緑の印（mark.pen）にする", () => {
  expect(p("==語==")).toBe('<p><mark class="pen">語</mark></p>\n');
  expect(p("値は ==100円== です")).toBe('<p>値は <mark class="pen">100円</mark> です</p>\n');
  // 太字など、中の書式はそのまま生かす
  expect(p("==**太字**==")).toBe('<p><mark class="pen"><strong>太字</strong></mark></p>\n');
});

test("== の印は、空白だけの中身・式の「==」には付かない", () => {
  expect(p("== 語 ==")).toBe("<p>== 語 ==</p>\n");
  expect(p("====")).toBe("<p>====</p>\n");
  expect(p("a = b == c")).toBe("<p>a = b == c</p>\n"); // 終わりの「==」がなく、印にならない
  // コードの中は印にしない
  expect(p("`code ==x==`")).toBe("<p><code>code ==x==</code></p>\n");
});

test("== の中の HTML は字として出す（実行させない）", () => {
  expect(p("==<script>x</script>==")).toBe('<p><mark class="pen">&lt;script&gt;x&lt;/script&gt;</mark></p>\n');
});

test("リンクは壊さない（チケットの終わりの条件）", () => {
  expect(p("[図](~/a.png)、[表](~/b.png)")).toBe('<p><a href="~/a.png">図</a>、<a href="~/b.png">表</a></p>\n');
  expect(p("[会議メモ](~/notes/a.md)と[表計算](~/notes/b.csv)")).toBe(
    '<p><a href="~/notes/a.md">会議メモ</a>と<a href="~/notes/b.csv">表計算</a></p>\n',
  );
});

test("印の中にリンク・太字を入れられる（== の拡張は inline をもう一度読む）", () => {
  expect(p("==[案](a.png)==")).toBe('<p><mark class="pen"><a href="a.png">案</a></mark></p>\n');
});
