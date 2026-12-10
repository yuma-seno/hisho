import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const root = "/home/runner/work/hisho/hisho";
const css = readFileSync(`${root}/engine/public/style.css`, "utf8");
const body = readFileSync("/tmp/atomaton-workspace/desc-body.html", "utf8");
const pageHtml = (theme) => `<!doctype html><html ${theme ? `data-theme="${theme}"` : ""}><head><meta charset="utf-8">
<style>${css}</style>
<style>body{margin:0;padding:24px;background:var(--bg);font-family:var(--font)}.box{width:640px;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:16px 20px}</style>
</head><body><div class="box"><div class="md dlg-body desc">${body}</div></div></body></html>`;
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
for (const theme of ["light", "dark"]) {
  const f = `/tmp/atomaton-workspace/desc-${theme}.html`;
  writeFileSync(f, pageHtml(theme));
  const p = await browser.newPage({ viewport: { width: 720, height: 700 }, deviceScaleFactor: 2 });
  await p.goto(`file://${f}`);
  await p.screenshot({ path: `/tmp/atomaton-workspace/desc-${theme}.png`, fullPage: true });
  const m = await p.evaluate(() => {
    const a = document.querySelector(".desc-link");
    const cs = getComputedStyle(a);
    const r = a.getBoundingClientRect();
    return { text: a.textContent.trim(), bg: cs.backgroundColor, color: cs.color, border: cs.borderColor, radius: cs.borderRadius, w: Math.round(r.width), h: Math.round(r.height), after: getComputedStyle(a, "::after").content, href: a.getAttribute("href") };
  });
  console.log(theme, JSON.stringify(m, null, 0));
  await p.close();
}
await browser.close();
