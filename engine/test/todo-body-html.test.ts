// TODO の説明（body）の HTML の決まり：サーバーのサニタイズ（lib/core/desc-html.ts）・画面の部品と色（public/style.css の .desc-*）・
// 変化の一覧から本文の前 → 後を外したこと（public/js/views/changes.js）。説明は部品の class と色の変数だけで書き、色を直には書かない
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { checkNodes } from "../public/js/flow-logic.js";
import { DESC_CLASSES, descView, isDescHtml, plainDesc, sanitizeDesc } from "../lib/core/desc-html.ts";
import { snapshot, todoDetailMsg, type DeskState } from "../lib/core/desk-view.ts";

const CSS = readFileSync(new URL("../public/style.css", import.meta.url), "utf8");
const src = (p: string) => readFileSync(new URL(`../public/${p}`, import.meta.url), "utf8");

// ノード 1 件（保存の形）。説明は card.materials の html（画面に渡すときだけ無害化する）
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
    const d = desk([node("n1", { card: { materials: [{ type: "html", html: body }] } })]);
    const s = snapshot(d).nodes[0];
    expect(s).not.toHaveProperty("card");
    expect(d.nodes[0].card.materials[0]).toEqual({ type: "html", html: body });
  });

  test("todoDetail は、HTML の材料をサニタイズして渡す（保存したものは変えない）。HTML 以外の材料はそのまま", () => {
    const d = desk([node("n1", { card: { materials: [{ type: "html", html: body }] } }), node("n2", { card: { materials: [{ type: "quote", text: "**Markdown** のまま" }] } })]);
    const one = (id: string) => todoDetailMsg(d, id).node as any;
    expect(one("n1").card.materials[0]).toEqual({ type: "html", html: sanitizeDesc(body) });
    expect(one("n1").card.materials[0].html).toContain('<div class="desc-flow">');
    expect(d.nodes[0].card.materials[0]).toEqual({ type: "html", html: body });
    expect(one("n2").card.materials[0]).toEqual({ type: "quote", text: "**Markdown** のまま" });
  });
});

describe("画面の部品と色（style.css・changes.js）", () => {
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

  test("4案の見比べは2×2に並べ、狭い画面では1列にする", () => {
    expect(DESC_CSS, "2列").toMatch(/\.desc \.desc-grid \{[^}]*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
    expect(DESC_CSS, "カードの枠").toMatch(/\.desc \.desc-grid \.desc-card \{[^}]*border: 1px solid var\(--line\)/);
    expect(DESC_CSS, "狭い画面は1列").toMatch(/@media \(max-width: 480px\) \{ \.desc \.desc-grid \{ grid-template-columns: 1fr; \} \}/);
  });

  test("通す class は、決まりの文（秘書の指示と docs/dev/design.md）がすべて名指ししている（部品を足したら書き足す）", () => {
    const rule = readFileSync(new URL("../../base/common/secretary.md", import.meta.url), "utf8");
    const doc = readFileSync(new URL("../../docs/dev/design.md", import.meta.url), "utf8");
    for (const [name, text] of [["base/common/secretary.md", rule], ["docs/dev/design.md", doc]] as const) {
      for (const c of DESC_CLASSES) expect(text, `${name} が ${c} を挙げていない`).toContain(c);
    }
  });

  test("説明の本文のブロックの余白は、要素のリセットより優先度を上げずに消す（直下のブロックの間に 10px が付く）", () => {
    expect(DESC_CSS, "リセットは :where で (0,1,0) にし、.desc > * + * と同じ優先度にする").toMatch(/\.desc :where\([^)]*\)\s*\{\s*margin: 0;?\s*\}/);
    expect(DESC_CSS, "直下のブロックの間隔").toMatch(/\.desc > \* \+ \*\s*\{\s*margin-top: 10px;?\s*\}/);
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

  test("変化の一覧は、本文の前 → 後を出さない（要約と詳細だけ）。外した描き手も残さない", () => {
    const js = src("js/views/changes.js");
    expect(js).not.toContain("bodyDiff");
    expect(js).not.toContain("penBody");
    expect(js).toContain('d.field !== "body"'); // 本文の差は行にしない
    expect(src("js/redpen.js")).not.toContain("penBody");
    expect(CSS).not.toContain(".diff-body");
  });

  test("説明の中の画像とリンクは、一覧の 1 行には出さない（絵のパスと、リンクのラベルの文字だけを残す）", () => {
    const d = descView('<p>本文</p><img src="secretary/図.png" alt="図"><a class="desc-link" href="https://github.com/yuma-seno/hisho/issues/161">依頼</a>');
    expect(d.bodyHtml).toBe(
      '<p>本文</p><img src="secretary/図.png" alt="図" /><a class="desc-link" href="https://github.com/yuma-seno/hisho/issues/161">依頼</a>',
    );
    expect(d.body).toBe("本文 依頼");
  });

  test("TODO の詳細は、サニタイズ済みの HTML をそのまま置く（Markdown に通さない）。画像とリンクは文と同じ書き換えを通す", () => {
    const js = src("js/views/todo-dialog.js");
    expect(js).toContain("t.bodyHtml");
    expect(js).toContain('linkRefs(mdHtml(t.bodyHtml, "dlg-body desc"))');
    expect(js, "HTML を Markdown に通すと、タグが文字になる").not.toContain("mdDiv(t.bodyHtml");
    expect(js).toContain('linkRefs(mdDiv(t.body, "dlg-body"))'); // タグのない古い本文は Markdown のまま
    expect(js).toContain('import { mdDiv, mdHtml, userBubble } from "../md.js";');
  });

  const cards = (file: string) => [...readFileSync(new URL(`../../base/${file}`, import.meta.url), "utf8").replaceAll("\r\n", "\n").matchAll(/```json\n([\s\S]*?)```/g)].map((m) => JSON.parse(m[1]!));

  test("指示に書いた問いのカードの見本は、そのまま検査を通る", () => {
    for (const file of ["common/secretary.md", "claude-code/plugins/hisho/skills/deck-making/SKILL.md"]) {
      const found = cards(file);
      expect(found.length, `${file} にカードの見本がある`).toBeGreaterThan(0);
      for (const card of found) expect(checkNodes([node("n1", { kind: "decide", link: "m1", card })] as never).errors, file).toEqual([]);
    }
  });

  test("指示に書いた材料の HTML の見本は、そのままサニタイズを通る（書いてある部品だけで組んである）", () => {
    const md = readFileSync(new URL("../../base/common/secretary.md", import.meta.url), "utf8").replaceAll("\r\n", "\n");
    const blocks = [...md.matchAll(/```html\n([\s\S]*?)```/g)].map((m) => m[1]!.trim());
    const inCards = cards("claude-code/plugins/hisho/skills/deck-making/SKILL.md").flatMap((c) => c.materials.filter((m: { type: string }) => m.type === "html").map((m: { html: string }) => m.html));
    expect(blocks.length, "秘書の指示に見本がある").toBeGreaterThan(0);
    expect(inCards.length, "資料づくりの指示に見本がある").toBeGreaterThan(0);
    for (const tpl of [...blocks, ...inCards]) expect(sanitizeDesc(tpl), "見本に、落とされるタグ・属性・class を混ぜない").toBe(tpl);
  });
});
