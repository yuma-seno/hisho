// 実際のブラウザ（chromium）で md.js を通し、右上のボタン・クリップボードの中身・見た目を確かめる。
// リポジトリの外で動かす（engine/public を配信し、scratch のページだけ差し込む）
import { readFileSync } from "node:fs";
import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";

const ROOT = "/home/runner/work/hisho/hisho/engine/public";
const MIME = { html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", css: "text/css; charset=utf-8", txt: "text/plain" };
const server = Bun.serve({
  port: 0,
  fetch(req) {
    const p = new URL(req.url).pathname;
    const file = p === "/copy-check.html" ? "/tmp/atomaton-workspace/copy-check.html" : ROOT + p;
    try {
      const body = readFileSync(file);
      return new Response(body, { headers: { "content-type": MIME[file.split(".").pop()] ?? "application/octet-stream" } });
    } catch {
      return new Response("not found", { status: 404 });
    }
  },
});
const origin = `http://localhost:${server.port}`;

const browser = await chromium.launch({ executablePath: "/usr/bin/chromium" });
const ctx = await browser.newContext({ viewport: { width: 700, height: 800 }, permissions: ["clipboard-read", "clipboard-write"] });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
let promptText = null;
page.on("dialog", async (d) => {
  promptText = d.defaultValue?.() ?? null;
  await d.dismiss();
});
await page.goto(`${origin}/copy-check.html`);
await page.waitForFunction(() => window.__ready === true);

const md = [
  "> 引用の 1 行目",
  "> 2 行目",
  ">",
  "> 次の段落",
  ">",
  "> - 項目 a",
  "> - 項目 b",
  "",
  "```js",
  "function f() {",
  "  if (x) {",
  "    y();",
  "  }",
  "}",
  "```",
  "",
  "```mermaid",
  "graph TD; A-->B;",
  "```",
  "",
  "地の文です。長い行：\n\n```\nconst veryLongLine = \"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa\";\n```\n\n> 長い引用の行：bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
].join("\n");

await page.evaluate((text) => document.getElementById("host").append(window.mdDiv(text)), md);
await page.waitForTimeout(1500); // mermaid が図に置き換わるのを待つ

const info = await page.evaluate(() => {
  const rows = [...document.querySelectorAll(".md-copy")].map((w) => {
    const b = w.querySelector(".md-copy-btn");
    const inner = w.firstElementChild;
    const wb = w.getBoundingClientRect();
    const bb = b.getBoundingClientRect();
    const ib = inner.getBoundingClientRect();
    return {
      kind: inner.tagName,
      hasIcon: !!b.querySelector("svg.ic"),
      label: b.getAttribute("aria-label"),
      title: b.getAttribute("title"),
      size: [Math.round(bb.width), Math.round(bb.height)],
      rightGap: Math.round(wb.right - bb.right),
      topGap: Math.round(bb.top - wb.top),
      insideBlock: bb.left >= ib.left && bb.right <= ib.right && bb.top >= ib.top && bb.bottom <= ib.bottom,
      innerHeight: Math.round(ib.height),
    };
  });
  return {
    rows,
    mermaidPre: document.querySelectorAll("pre code.language-mermaid").length,
    figures: document.querySelectorAll(".mermaid-box").length,
    brCount: document.querySelectorAll(".md-copy br").length,
    preIsFirstChild: document.querySelector("#host .md").firstElementChild?.className,
  };
});

const clickAndRead = async (i) => {
  const btns = await page.$$(".md-copy-btn");
  promptText = null;
  await btns[i].click();
  const clip = await page.evaluate(() => navigator.clipboard.readText().catch((e) => "ERR:" + e.message));
  return clip.startsWith("ERR:") ? promptText : clip;
};
const copied = [await clickAndRead(0), await clickAndRead(1)];
const toastText = await page.evaluate(() => document.getElementById("toast").textContent);

// コードを横に流してもボタンが動かない（wrapper の外に置いてある）
const scroll = await page.evaluate(() => {
  const pre = [...document.querySelectorAll(".md-copy > pre")].find((p) => p.scrollWidth > p.clientWidth + 1);
  const btn = pre.parentElement.querySelector(".md-copy-btn");
  const before = btn.getBoundingClientRect();
  pre.scrollLeft = pre.scrollWidth;
  const after = btn.getBoundingClientRect();
  return { found: !!pre, scrolled: pre.scrollLeft, moved: [Math.round(after.left - before.left), Math.round(after.top - before.top)], scrolls: pre.scrollWidth > pre.clientWidth + 1 };
});
await page.screenshot({ path: "/tmp/atomaton-workspace/copy-check2.png", fullPage: true });
console.log(JSON.stringify({ scroll }, null, 2));
console.log(JSON.stringify({ info, copied, toastText, errors }, null, 2));
await browser.close();
server.stop(true);
