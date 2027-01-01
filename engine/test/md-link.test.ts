// 文中のファイルのリンク（public/js/md-link-logic.js・public/js/md.js・public/js/views/flow-side.js・public/style.css）：
// 押したときに画面のダイアログで開くのは画像と文字のファイルだけで、Office・PDF・zip などは OS のアプリで開く。
// 本文に書かれた画像のパスは、その場に絵として出す（チャットとノードの詳細は mdDiv、説明の HTML は mdHtml を通る）。
// どこがファイルのパスかと、行き先を決める md-link-logic.js は marked に依らないので、偽の DOM を立てずにそのまま呼べる。
// md.js は /vendor の marked を読むので import できず、配線は字で見る（md-copy.test.ts と同じ）
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { FILE_RE, IMAGE_EXT, linkTitle, looksFile, shownInDialog } from "../public/js/md-link-logic.js";

const src = (p: string) => readFileSync(new URL(`../public/${p}`, import.meta.url), "utf8");
const md = src("js/md.js");
const css = src("style.css");
const side = src("js/views/flow-side.js");
const talkSrc = src("js/views/talk.js");
const between = (s: string, from: string, to: string) => s.slice(s.indexOf(from), s.indexOf(to));
const mdBody = between(md, "export function md(", "export const mdDiv");
const fileLink = between(md, "const fileLink =", "function openLink");
const openLink = between(md, "function openLink", "function inlineImages");
const inline = between(md, "function inlineImages", 'document.addEventListener(\n  "click"');
const click = between(md, 'document.addEventListener(\n  "click"', "export async function openFile");
const cardDescSrc = src("js/views/card-desc.js"); // 説明（card.html）の描き方。前の mdHtml の役目
const linkAnchors = between(md, "function linkAnchors(", "// 画像（![](パス)）は、サーバーから読む");
const localImages = between(md, "function localImages(", "// ---------------- 引用・コードブロックのコピー");

describe("押したときの行き先", () => {
  test("Office・PDF・zip と、知らない拡張子はアプリで開く", () => {
    for (const p of ["secretary/報告.xlsx", "a.docx", "b.pptx", "c.pdf", "d.zip", "e.7z", "C:/tmp/f.bin", "g.unknown"]) expect(shownInDialog(p), p).toBe(false);
  });
  test("画像と文字のファイルは画面のダイアログで開く", () => {
    for (const p of ["a.png", "b.JPG", "c.jpeg", "d.webp", "e.gif", "f.md", "g.markdown", "h.txt", "i.csv", "j.json", "k.yaml", "l.toml", "m.log", "n.html", "o.css", "p.ts", "q.py", "r.sh", "s.sql", "t.xml", "u.svg"]) expect(shownInDialog(p), p).toBe(true);
  });
  test("拡張子の大小は同じに扱う", () => {
    expect(shownInDialog("A.XLSX")).toBe(false);
    expect(shownInDialog("A.MD")).toBe(true);
    expect(shownInDialog("A.PNG")).toBe(true);
  });
  test("title は押したときの行き先を言葉にする", () => {
    expect(linkTitle("secretary/報告.xlsx")).toBe("アプリで開く");
    expect(linkTitle("secretary/報告.pdf")).toBe("アプリで開く");
    expect(linkTitle("secretary/報告.md")).toBe("画面で開く");
    expect(linkTitle("secretary/図.png")).toBe("画面で開く");
  });
  test("墨で書いたもの（スキーマ・画像の種類）はサーバーの受けとそろえる", () => {
    const viewImage = src("../lib/core/fileview.ts");
    expect(viewImage).toContain("(png|jpe?g|webp|gif)");
    expect(IMAGE_EXT.source).toBe("\\.(png|jpe?g|webp|gif)$");
  });
});

describe("本文のどこがファイルのパスか", () => {
  const paths = (s: string) => s.match(FILE_RE) ?? [];
  test("エージェントの家の下の会話ファイル（Claude Code・Codex・Antigravity）", () => {
    for (const p of ["secretary/.claude/projects/x.jsonl", "secretary/antigravity/0192.jsonl", "agents/taro/codex/0192.jsonl", "agents/a/work/notes.md"])
      expect(paths(`見た: ${p} です`), p).toEqual([p]);
  });
  test("実行体の家（.claude・.codex・.gemini）のファイルも対象", () => {
    for (const p of [".claude/settings.json", ".codex/config.toml", ".codex/sessions/x.jsonl", ".gemini/config/mcp_config.json"]) expect(paths(`見た: ${p}`), p).toEqual([p]);
  });
  test("共通の入口のファイル（AGENTS.md・CLAUDE.md・README.md）", () => {
    for (const p of ["AGENTS.md", "CLAUDE.md", "README.md"]) expect(paths(`${p} を読む`), p).toEqual([p]);
  });
  test("Windows の絶対パスと、ワークスペースの置き場所（secretary・agents・system）", () => {
    for (const p of ["C:\\ws\\secretary\\報告.xlsx", "secretary/memo.md", "agents/taro/agent.md", "system/x.json"]) expect(paths(`見た: ${p}`), p).toEqual([p]);
  });
  test("拡張子の付いたものだけをリンクにする（文の途中の「agents/」などを拾わない）", () => {
    expect(looksFile("agents/taro/codex/0192.jsonl")).toBe(true);
    for (const s of ["secretary", "agents/", "agents と secretary の話", "notes.md を書いた"]) expect(looksFile(s), s).toBe(false);
    expect(paths("agents と secretary の話")).toEqual([]);
  });
  test("md.js は見分けを md-link-logic.js から取る（同じ規則を 2 か所に書かない）", () => {
    expect(md).toContain("FILE_RE, IMAGE_EXT, linkTitle, looksFile, shownInDialog");
    expect(md).not.toContain("const FILE_RE");
  });
});

describe("クリックの配線", () => {
  test("ファイルのリンクは 1 つのハンドラーが受け、行き先は openLink が決める", () => {
    expect(click).toContain('e.target.closest?.(".file-link")');
    expect(click).toContain("openLink(a.dataset.path)");
    expect(click, "ダイアログを開くかどうかは openLink が決める").not.toContain("openFile(a.dataset.path)");
  });
  test("ダイアログで開くものだけ openFile、ほかはサーバーにアプリで開くよう頼む", () => {
    expect(openLink).toContain("if (shownInDialog(path)) return openFile(path);");
    expect(openLink).toContain('send({ type: "fileOpen", p: path })');
    expect(openLink, "つながっていないときは知らせる（開けなかったときの咎めはサーバーが返す）").toContain("toast(");
  });
  test("リンクの title は行き先に合わせる（地の文・markdown のリンク・ノードの元の言葉）", () => {
    expect(fileLink).toContain("title: linkTitle(path)");
    expect(linkAnchors).toContain("a.title = linkTitle(path)");
    expect(linkAnchors, "画面のほかの class を消さない（説明の HTML の class を残す）").toContain('a.classList.add("file-link")');
    expect(md, "title を字で書かない（行き先は拡張子で変わる）").not.toContain('title: "画面で開く"');
    expect(side).toContain('title="${esc(linkTitle(path))}"');
    expect(side).toContain('import { linkTitle } from "../md-link-logic.js";');
  });
  test("ダイアログの「アプリで開く」ボタンは、種類に関わらずアプリで開く（そのまま）", () => {
    expect(md).toContain('$("fileOpen").onclick = () => {');
    expect(md).toContain('send({ type: "fileOpen", p })');
  });
});

describe("本文の画像のパス", () => {
  test("md() はファイルのリンクを付けた後に、画像のパスを絵にする", () => {
    expect(mdBody).toContain("linkFiles(el);");
    expect(mdBody).toContain("inlineImages(el);");
    expect(mdBody.indexOf("linkFiles(el)")).toBeLessThan(mdBody.indexOf("inlineImages(el)"));
  });
  test("画像の拡張子のリンクだけを img にする（サーバーから読み、押すとダイアログで大きく開く）", () => {
    expect(inline).toContain("a.file-link");
    expect(inline).toContain("if (!IMAGE_EXT.test(path)) continue;");
    expect(inline).toContain("/api/file?p=${encodeURIComponent(path)}");
    expect(inline).toContain('loading: "lazy"');
    expect(inline).toContain("openFile(path)");
    expect(inline, "押した所で外の畳が開かないよう伝えない").toContain("e.stopPropagation()");
  });
  test("チャットもノードの詳細も本文は mdDiv を通るので、どの画面でも同じように絵になる", () => {
    expect(talkSrc, "チャットの本文").toContain('mdDiv(text, "post-body bubble-sec")');
    expect(side, "ノードのメモ").toContain("mdDiv(x.memo");
    expect(side, "会話").toContain('mdDiv(m.text ?? "", "post-body bubble-sec")');
  });
  test("絵の大きさは会話の「[画像] パス」の行と同じくらい。.md img の max-width: 100% に負けない形で書く", () => {
    expect(css).toContain(".md img.md-img {");
    const rule = css.match(/^\.md img\.md-img \{[^}]*\}$/m)?.[0] ?? "";
    expect(rule).toContain("max-width: 180px");
    expect(rule).toContain("max-height: 160px");
    expect(rule).toContain("cursor: zoom-in");
  });
  test("読み込みまで実寸の枠を書かれても（talk.js の imgReserve）、絵を伸ばさずに切り取る", () => {
    const rule = css.match(/^\.md img\.md-img \{[^}]*\}$/m)?.[0] ?? "";
    expect(rule, "max-width・max-height だけでは、枠に合わせて引き伸ばされる").toContain("object-fit: cover");
  });
});

describe("説明の HTML（card.html）", () => {
  test("HTML の本文も、Markdown と同じ書き換えを通る（同じ判定・同じ行き先の形）", () => {
    expect(cardDescSrc, "パスの判定は md.js の localPath、開く先は openLink と linkTitle").toContain('import { addCopyButtons, localPath, openLink } from "../md.js";');
    expect(cardDescSrc).toContain('import { linkTitle } from "../md-link-logic.js";');
    expect(cardDescSrc).toContain('localPath(raw, "")');
    expect(cardDescSrc).toContain('localPath(href, "")');
    // 画像の行き先は md.js の localImages と同じ形（/api/file?p=…）
    expect(cardDescSrc).toContain("/api/file?p=${encodeURIComponent(path)}");
    expect(localImages).toContain("/api/file?p=${encodeURIComponent(path)}");
    expect(cardDescSrc, "HTML を Markdown に通さない（タグが文字になる）").not.toContain("marked.parse");
    expect(side, "ノードの詳細が html をこの関数に渡す").toContain("cardDesc(c.html)");
  });
  test("img の src は、Markdown の画像と同じ関数で /api/file にする", () => {
    expect(localImages).toContain("localPath(raw, base)");
    expect(localImages).toContain("/api/file?p=${encodeURIComponent(path)}");
    expect(localImages, "外の URL は書き換えない（ローカルのパスだけ）").toContain("/^(https?|data|blob):/i.test(raw)");
  });
  test("a の href は、文中のリンクと同じく押した先で開く（画像と文字は画面、ほかはアプリ）", () => {
    expect(linkAnchors).toContain("localPath(href, base)");
    expect(linkAnchors).toContain('a.classList.add("file-link")');
    expect(linkAnchors).toContain("a.dataset.path = path");
    expect(mdBody, "markdown のリンクも同じ 1 つの実装を通る").toContain("linkAnchors(el, base)");
  });
  test("外（http と https）の href は、ブラウザの別のタブで開く（説明の desc-link のボタンはこれを頼る）", () => {
    expect(linkAnchors).toContain("if (/^https?:/i.test(href)) {");
    expect(linkAnchors).toContain('a.target = "_blank"');
    expect(linkAnchors).toContain('a.rel = "noopener noreferrer"');
  });
});
