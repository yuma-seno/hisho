import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const css = readFileSync("/home/runner/work/hisho/hisho/engine/public/style.css", "utf8");
const body = readFileSync("/tmp/atomaton-workspace/desc-latin-out.html", "utf8");
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
for (const [name, theme, width] of [["latin-light", "light", 700], ["latin-dark", "dark", 700], ["latin-narrow", "light", 380]]) {
  const html = `<!doctype html><html ${theme ? `data-theme="${theme}"` : ""}><head><meta charset="utf-8"><style>${css}</style>
<style>body{margin:0;padding:20px;background:var(--bg);font-family:var(--font)}.box{width:${width - 40}px;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:16px 20px}</style></head>
<body><div class="box"><div class="md dlg-body desc">${body}</div></div></body></html>`;
  const f = `/tmp/atomaton-workspace/${name}.html`;
  writeFileSync(f, html);
  const p = await browser.newPage({ viewport: { width, height: 700 }, deviceScaleFactor: 2 });
  await p.goto(`file://${f}`);
  await p.screenshot({ path: `/tmp/atomaton-workspace/${name}.png`, fullPage: true });
  const overflow = await p.evaluate(() => [...document.querySelectorAll(".desc *")].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => `${e.className}:${e.scrollWidth}>${e.clientWidth}`));
  console.log(name, "overflow:", JSON.stringify(overflow));
  await p.close();
}
await browser.close();
