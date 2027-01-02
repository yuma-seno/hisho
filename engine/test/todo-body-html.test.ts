// TODO の説明（body）の HTML の決まり：サーバーのサニタイズ（lib/core/desc-html.ts）・画面の部品と色（public/style.css の .desc-*）・
// 変化の一覧から本文の前 → 後を外したこと（public/js/views/changes.js）。説明は部品の class と色の変数だけで書き、色を直には書かない
import { describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { readMedia } from "../lib/core/card-media.ts";
import { checkNodes } from "../public/js/flow-logic.js";
import { DESC_CLASSES, descView, isDescHtml, plainDesc, sanitizeDesc } from "../lib/core/desc-html.ts";
import { snapshot, todoDetailMsg, type DeskState } from "../lib/core/desk-view.ts";

const CSS = readFileSync(new URL("../public/style.css", import.meta.url), "utf8");
const src = (p: string) => readFileSync(new URL(`../public/${p}`, import.meta.url), "utf8");

// ノード 1 件（保存の形）
const node = (id: string, o: Record<string, unknown> = {}) => ({ id, title: id, after: [] as string[], kind: "hand", priority: 50, askRev: 1, createdAt: "2026-01-01T00:00:00Z", updatedAt: "2026-01-01T00:00:00Z", ...o });
const desk = (nodes: unknown[]): DeskState => ({ nodes, broken: [], tickets: new Map(), messages: [], chatRead: "", answers: () => [] }) as unknown as DeskState;

describe("説明の HTML のサニタイズ（サーバー）", () => {
  test("script・style は中身ごと落とす（タグだけ落とすと、書いていない文が画面に出る）", () => {
    const html = sanitizeDesc('<div class="desc-flow">前<script>alert(1)</script><style>p{color:red}</style>後</div>');
    expect(html).toBe('<div class="desc-flow">前後</div>');
    expect(html).not.toContain("alert");
    expect(html).not.toContain("color:red");
  });

  test("on で始まる属性・style・色の直書き（fill・stroke）は落とす", () => {
    const html = sanitizeDesc('<span class="desc-em" onclick="alert(1)" style="color:red">強調</span><img src="secretary/a.png" onerror="alert(1)">');
    expect(html).toBe('<span class="desc-em">強調</span><img src="secretary/a.png" />');
    const svg = sanitizeDesc('<svg class="desc-fig" viewBox="0 0 10 10"><path d="M0 0 L 9 9" fill="#f00" stroke="red" href="javascript:alert(1)" /></svg>');
    expect(svg).toBe('<svg class="desc-fig" viewBox="0 0 10 10"><path d="M0 0 L 9 9" /></svg>');
  });

  test("img の src は、この PC のファイルのパスだけ通す（説明の画像）", () => {
    expect(sanitizeDesc('<img src="secretary/詳細.png" alt="画面">')).toBe('<img src="secretary/詳細.png" alt="画面" />');
    expect(sanitizeDesc('<img src="C:/tmp/図.png">')).toBe('<img src="C:/tmp/図.png" />');
    expect(sanitizeDesc('<img src="https://example.com/x.png">')).toBe("<img />");
  });

  test("a の href は、http と https の URL と、この PC のファイルのパスを通す（押すと開くリンクのボタン）", () => {
    expect(sanitizeDesc('<a class="desc-link" href="https://github.com/yuma-seno/hisho/issues/161">依頼</a>')).toBe(
      '<a class="desc-link" href="https://github.com/yuma-seno/hisho/issues/161">依頼</a>',
    );
    expect(sanitizeDesc('<a href="http://example.com/x">x</a>')).toBe('<a href="http://example.com/x">x</a>');
    expect(sanitizeDesc('<a href="secretary/報告.xlsx">報告書</a>')).toBe('<a href="secretary/報告.xlsx">報告書</a>');
    expect(sanitizeDesc('<a href="C:/tmp/資料.pdf">PDF</a>')).toBe('<a href="C:/tmp/資料.pdf">PDF</a>');
  });

  test("URL のクエリの & は通し、属性値として書き直す（判定した文字と、ブラウザが読む文字を一致させる）", () => {
    expect(sanitizeDesc('<a href="https://example.com/?a=1&b=2">x</a>')).toBe('<a href="https://example.com/?a=1&amp;b=2">x</a>');
    expect(sanitizeDesc('<a href="https://example.com/?a=1&amp;b=2">x</a>'), "&amp; は 1 回だけ解き、書き直す").toBe(
      '<a href="https://example.com/?a=1&amp;b=2">x</a>',
    );
    expect(sanitizeDesc('<a href="https://example.com/?a=1&amp;amp;b=2">x</a>'), "2 回は解かない（&amp;amp; は &amp; の文字）").toBe(
      '<a href="https://example.com/?a=1&amp;amp;b=2">x</a>',
    );
  });

  test("外を指す src・href は落とす（//ホスト・\\ホスト・javascript:・data:・UNC）。img の src と a の href だけが対象", () => {
    expect(sanitizeDesc('<img src="//example.com/x.png">')).toBe("<img />");
    expect(sanitizeDesc('<img src="\\\\host\\share\\a.png">')).toBe("<img />");
    expect(sanitizeDesc('<a href="//example.com/x">x</a>')).toBe("<a>x</a>");
    expect(sanitizeDesc('<a href="\\\\host\\share\\a.xlsx">x</a>')).toBe("<a>x</a>");
    expect(sanitizeDesc('<a href="\\host\\share\\a.xlsx">x</a>'), "行き先の先頭の \\ は、ブラウザが現在のホストに付け替える").toBe("<a>x</a>");
    expect(sanitizeDesc('<a href="javascript:alert(1)">x</a>')).toBe("<a>x</a>");
    expect(sanitizeDesc('<a href="data:text/html,x">x</a>')).toBe("<a>x</a>");
    expect(sanitizeDesc('<a href="java\nscript:alert(1)">x</a>'), "間の改行はブラウザが取り除くので、通さない").toBe("<a>x</a>");
    expect(sanitizeDesc('<div src="secretary/a.png">x</div>')).toBe("<div>x</div>");
    expect(sanitizeDesc('<span href="secretary/a.md">x</span>')).toBe("<span>x</span>");
  });

  test("実体参照は解いてから判定する（解いた後が http(s) でもファイルのパスでもなければ落とす）", () => {
    expect(sanitizeDesc('<a href="&#106;avascript:alert(1)">x</a>')).toBe("<a>x</a>");
    expect(sanitizeDesc('<a href="javascript&colon;alert(1)">x</a>')).toBe("<a>x</a>");
    expect(sanitizeDesc('<a href="data&#58;text/html,x">x</a>')).toBe("<a>x</a>");
    expect(sanitizeDesc('<a href="&#47;&#47;evil.example/">x</a>'), "//ホストは、解いた後で断る").toBe("<a>x</a>");
    expect(sanitizeDesc('<a href="&#92;host\\a.xlsx">x</a>'), "\\ホストは、解いた後で断る").toBe("<a>x</a>");
    expect(sanitizeDesc('<a href="http://evil.example/&#10;x">x</a>'), "解いた後に改行が出るものは断る").toBe("<a>x</a>");
    // 解いた後が http(s) の URL なら、書き方が実体参照でも通す（判定した文字と、押した先の URL が一致する）
    expect(sanitizeDesc('<a href="http&#58;//example.com/">x</a>')).toBe('<a href="http://example.com/">x</a>');
    expect(sanitizeDesc('<a href="https&colon;//example.com/?a=1&amp;b=2">x</a>')).toBe('<a href="https://example.com/?a=1&amp;b=2">x</a>');
    expect(sanitizeDesc('<img src="http&#58;//example.com/x.png">')).toBe("<img />");
    expect(sanitizeDesc('<img src="secretary/a&amp;b.png">'), "img の src は、& を含む値を丸ごと断る（従来どおり）").toBe("<img />");
  });

  test("引用（blockquote）も通す（説明の中の引用に、右上のコピーのボタンが出る）", () => {
    expect(sanitizeDesc("<blockquote><p>引用</p></blockquote>")).toBe("<blockquote><p>引用</p></blockquote>");
    expect(sanitizeDesc("<blockquote>未閉じ")).toBe("<blockquote>未閉じ</blockquote>");
    expect(plainDesc("<blockquote>引用</blockquote><p>本文</p>"), "一覧の 1 行では、引用の前後を空白で区切る").toBe("引用 本文");
  });

  test("a は閉じるタグを書くタグ（開いたままなら最後で閉じる）。img は 1 つで閉じる", () => {
    expect(sanitizeDesc('<a href="secretary/a.md">未閉じ')).toBe('<a href="secretary/a.md">未閉じ</a>');
    expect(sanitizeDesc('<img src="secretary/a.png">')).toBe('<img src="secretary/a.png" />');
  });

  test("svg の幾何と線の属性は通す（d・points・viewBox・marker-end・stroke-width・text-anchor）", () => {
    expect(sanitizeDesc('<svg viewBox="0 0 100 20"><polyline points="0,10 90,10" marker-end="url(#a)" stroke-width="2" /><path d="M0 0Z" /><text x="5" text-anchor="middle">t</text></svg>')).toBe(
      '<svg viewBox="0 0 100 20"><polyline points="0,10 90,10" marker-end="url(#a)" stroke-width="2" /><path d="M0 0Z" /><text x="5" text-anchor="middle">t</text></svg>',
    );
  });

  test("marker の id は svg の中だけで通す（marker-end=\"url(#a)\" の指す先）。外の id は落とす", () => {
    expect(sanitizeDesc('<svg><defs><marker id="a"><path d="M0 0Z" /></marker></defs><path d="M0 0" marker-end="url(#a)" /></svg>')).toBe(
      '<svg><defs><marker id="a"><path d="M0 0Z" /></marker></defs><path d="M0 0" marker-end="url(#a)" /></svg>',
    );
    expect(sanitizeDesc('<div id="todoDlg">x</div>')).toBe("<div>x</div>");
  });

  test("class は部品の一覧だけ通す（画面のほかの class を借りられないように）", () => {
    expect(sanitizeDesc('<span class="desc-step extra icon-btn">x</span>')).toBe('<span class="desc-step">x</span>');
    expect(sanitizeDesc('<a class="desc-link extra" href="https://example.com/">x</a>')).toBe('<a class="desc-link" href="https://example.com/">x</a>');
    expect(sanitizeDesc('<span class="tag-turn">x</span>')).toBe("<span>x</span>");
  });

  test("href が 2 つあるときは 1 つ目だけを見る（落とした href の後ろに、通る href を潜ませない）", () => {
    expect(sanitizeDesc('<a href="javascript:alert(1)" href="https://example.com/">x</a>')).toBe("<a>x</a>");
    expect(sanitizeDesc('<a href="https://example.com/" href="javascript:alert(1)">x</a>')).toBe('<a href="https://example.com/">x</a>');
  });

  test("知らないタグはタグだけ落として中身（文字）は残す。対応の取れない閉じタグは落とし、開いたままは閉じる", () => {
    expect(sanitizeDesc("<h1>題</h1><p>本文 <b>太字</b></p>")).toBe("題<p>本文 <b>太字</b></p>");
    expect(sanitizeDesc('<div class="desc-flow">a</div></div>')).toBe('<div class="desc-flow">a</div>');
    expect(sanitizeDesc('<span class="desc-em">未閉じ')).toBe('<span class="desc-em">未閉じ</span>');
    expect(sanitizeDesc("<!-- ひみつ --><br>")).toBe("<br />");
  });

  test("文字はそのまま（実体参照は保つ）。タグにしない < は &lt; にする", () => {
    expect(sanitizeDesc("1 < 2 &amp; 3")).toBe("1 &lt; 2 &amp; 3");
  });

  test("タグがあるときだけ HTML。Markdown と <https://…> は HTML にしない", () => {
    expect(isDescHtml('<div class="desc-flow">設計</div>')).toBe(true);
    expect(isDescHtml("**太字** と `code`\n\n- 箇条書き")).toBe(false);
    expect(isDescHtml("参照：<https://example.com>")).toBe(false);
  });

  test("画面に渡す形：HTML なら bodyHtml（サニタイズ済み）と、一覧に出す 1 行の body。Markdown は body のまま", () => {
    expect(descView('<div class="desc-flow"><span class="desc-step">設計</span></div>')).toEqual({
      body: "設計",
      bodyHtml: '<div class="desc-flow"><span class="desc-step">設計</span></div>',
    });
    expect(descView("**太字** の説明")).toEqual({ body: "**太字** の説明" });
    expect(descView("")).toEqual({});
    expect(plainDesc("<p>本文 &amp; 続き</p>")).toBe("本文 & 続き");
  });
});

describe("画面に渡す TODO の説明（snapshot・todoDetail）", () => {
  const body = '<p>なぜ：<span class="desc-note">期限が近い</span></p><div class="desc-flow"><span class="desc-step">設計</span></div>';

  test("snapshot の一覧にはカードも説明も渡さない（説明は todoDetail で渡す）。保存した説明は変えない", () => {
    const d = desk([node("n1", { card: { html: body } })]);
    const s = snapshot(d).nodes[0];
    expect(s).not.toHaveProperty("card");
    expect(d.nodes[0].card.html).toBe(body);
  });

  test("todoDetail は、カードの説明（html）を保存したまま渡す（取り除きは画面の card-desc.js が描くときに行う）", () => {
    const d = desk([node("n1", { card: { html: body, options: [], recommend: "a" } }), node("n2", { card: { html: "<p>本文</p>", options: [], recommend: "a" } })]);
    const one = (id: string) => todoDetailMsg(d, id).node as any;
    expect(one("n1").card.html).toBe(body);
    expect(d.nodes[0].card.html).toBe(body);
    expect(one("n2").card.html).toBe("<p>本文</p>");
  });
});

describe("画面の部品と色（style.css）", () => {
  // 説明の HTML の規則（コメントの見出しから、最後の .desc-fig の規則まで）
  const from = CSS.indexOf("/* 説明の HTML（.desc。");
  const DESC_CSS = CSS.slice(from, CSS.indexOf(".desc .desc-fig .desc-strong", from));

  test("部品の class は、すべて style.css に規則がある（一覧と見た目が離れない）", () => {
    for (const c of DESC_CLASSES) expect(DESC_CSS, `.${c}`).toContain(`.${c}`);
  });

  test("部品（次にすること・流れの矢印・時系列・人の発言・状態の札・4案の見比べ）が揃っている", () => {
    for (const c of ["desc-action", "desc-flow", "desc-step", "desc-time", "desc-say", "desc-tag", "desc-grid", "desc-card"]) expect(DESC_CSS).toContain(`.${c}`);
    expect(DESC_CSS, "流れの矢印は CSS が描き、次の札が折り返しても行頭に残らない").toMatch(/\.desc \.desc-step:not\(:last-child\)::after \{ content: "→"/);
  });

  test("4案の見比べは2×2に並べ、狭い画面では1列にする（カードの説明は箱の幅で、メモは画面の幅で切り替える）", () => {
    expect(DESC_CSS, "2列").toMatch(/\.desc \.desc-grid \{[^}]*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
    expect(DESC_CSS, "カードの枠").toMatch(/\.desc \.desc-grid \.desc-card \{[^}]*border: 1px solid var\(--line\)/);
    expect(DESC_CSS, "カードの説明は箱の幅（@container）で 1 列").toMatch(/@container \(max-width: 480px\) \{ \.desc \.desc-grid \{ grid-template-columns: 1fr; \} \}/);
    expect(DESC_CSS, "メモは画面の幅（@media）で 1 列。カードの説明には当てない").toMatch(/@media \(max-width: 480px\) \{ \.desc:not\(\.card-desc\) \.desc-grid \{ grid-template-columns: 1fr; \} \}/);
  });

  test("通す class は、決まりの文（秘書の指示と docs/dev/design.md）がすべて名指ししている（部品を足したら書き足す）", () => {
    const rule = readFileSync(new URL("../../base/common/secretary.md", import.meta.url), "utf8");
    const doc = readFileSync(new URL("../../docs/dev/design.md", import.meta.url), "utf8");
    for (const [name, text] of [["base/common/secretary.md", rule], ["docs/dev/design.md", doc]] as const) {
      for (const c of DESC_CLASSES) expect(text, `${name} が ${c} を挙げていない`).toContain(c);
    }
  });

  test("説明の本文のブロックの余白は、要素のリセットより優先度を上げずに消す（直下のブロックの間に 10px が付く）", () => {
    // カードの説明（.card-desc）：リセットは :where で優先度 0、間隔は :where(.card-desc) > * + * で 10px
    expect(DESC_CSS, "カードのリセットは :where で優先度を上げない").toMatch(/:where\(\.card-desc\) :where\([^)]*\)\s*\{\s*margin: 0;?\s*\}/);
    expect(DESC_CSS, "カードの直下のブロックの間隔").toMatch(/:where\(\.card-desc\) > \* \+ \*\s*\{\s*margin-top: 10px;?\s*\}/);
    // メモ（.desc:not(.card-desc)）は従来どおり
    expect(DESC_CSS, "メモのリセット").toMatch(/\.desc:not\(\.card-desc\) :where\([^)]*\)\s*\{\s*margin: 0;?\s*\}/);
    expect(DESC_CSS, "メモの直下のブロックの間隔").toMatch(/\.desc:not\(\.card-desc\) > \* \+ \*\s*\{\s*margin-top: 10px;?\s*\}/);
  });

  test("説明の色は変数からだけ取る（直の色を書かない）。light と dark の両方に、その変数がある", () => {
    expect(DESC_CSS).toContain("var(--accent)");
    expect(DESC_CSS).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i);
    const light = CSS.slice(CSS.indexOf(":root {"), CSS.indexOf(':root[data-theme="dark"] {'));
    const dark = CSS.slice(CSS.indexOf(':root[data-theme="dark"] {'), CSS.indexOf(':root[data-theme="light"] {'));
    for (const v of ["--accent", "--warn", "--ok", "--muted", "--text", "--line"]) {
      expect(light, `light の ${v}`).toContain(`${v}:`);
      expect(dark, `dark の ${v}`).toContain(`${v}:`);
    }
  });

  test("説明の中の画像とリンクは、一覧の 1 行には出さない（絵のパスと、リンクのラベルの文字だけを残す）", () => {
    const d = descView('<p>本文</p><img src="secretary/図.png" alt="図"><a class="desc-link" href="https://github.com/yuma-seno/hisho/issues/161">依頼</a>');
    expect(d.bodyHtml).toBe(
      '<p>本文</p><img src="secretary/図.png" alt="図" /><a class="desc-link" href="https://github.com/yuma-seno/hisho/issues/161">依頼</a>',
    );
    expect(d.body).toBe("本文 依頼");
  });

  const cards = (file: string) => [...readFileSync(new URL(`../../base/${file}`, import.meta.url), "utf8").replaceAll("\r\n", "\n").matchAll(/```json\n([\s\S]*?)```/g)].map((m) => JSON.parse(m[1]!));

  test("指示に書いた問いのカードの見本は、そのまま検査を通る", () => {
    for (const file of ["common/secretary.md", "claude-code/plugins/hisho/skills/deck-making/SKILL.md"]) {
      const found = cards(file);
      expect(found.length, `${file} にカードの見本がある`).toBeGreaterThan(0);
      for (const card of found) expect(checkNodes([node("n1", { kind: "decide", link: "m1", card })] as never).errors, file).toEqual([]);
    }
  });

  test("秘書の指示のカードの見本は、スタイル・図・比較表（data-option）が揃っている", () => {
    for (const { html } of cards("common/secretary.md")) {
      expect(html).toContain("<style>");
      expect(html).toMatch(/<svg|<img|<video/);
      expect(html).toMatch(/<th data-option=/);
    }
  });

  test("指示に書いた説明の HTML の見本は、そのまま保存の検査を通る", async () => {
    const md = readFileSync(new URL("../../base/common/secretary.md", import.meta.url), "utf8").replaceAll("\r\n", "\n");
    const blocks = [...md.matchAll(/```html\n([\s\S]*?)```/g)].map((m) => ({ html: m[1]!.trim(), options: [] }));
    const inCards = [...cards("common/secretary.md"), ...cards("claude-code/plugins/hisho/skills/deck-making/SKILL.md")];
    expect(blocks.length, "秘書の指示に見本がある").toBeGreaterThan(0);
    const ws = mkdtempSync(join(tmpdir(), "card-example-"));
    for (const card of [...blocks, ...inCards]) {
      for (const [, src] of card.html.matchAll(/<img[^>]* src="([^"]+)"/g)) {
        mkdirSync(dirname(join(ws, src!)), { recursive: true });
        writeFileSync(join(ws, src!), "png");
      }
      await expect(readMedia(card, ws), card.html).resolves.toBeDefined();
    }
  });
});
