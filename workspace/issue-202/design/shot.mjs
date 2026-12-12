import { chromium } from 'playwright-core';
import { readFileSync, writeFileSync } from 'node:fs';

// usage: node shot.mjs <bodyHtmlFile> <outPrefix> [theme] [width] [extraCssFile] [title]
const [bodyFile, outPrefix, theme = 'light', width = '640', extraCssFile, title = '見積の金額を決めて田中さんに返信する'] = process.argv.slice(2);
const body = readFileSync(bodyFile, 'utf8');
const cssPath = process.env.CSS_PATH || '/home/runner/work/hisho/hisho/engine/public/style.css';
const css = readFileSync(cssPath, 'utf8');
const extra = extraCssFile && extraCssFile !== '-' ? readFileSync(extraCssFile, 'utf8') : '';
const fontBase = 'file:///tmp/atomaton-workspace/design/fonts/node_modules/@fontsource/noto-sans-jp/';
const html = `<!doctype html><html data-theme="${theme}"><head><meta charset="utf-8">
<link rel="stylesheet" href="${fontBase}400.css"><link rel="stylesheet" href="${fontBase}600.css"><link rel="stylesheet" href="${fontBase}700.css">
<style>${css}
html,body{margin:0;background:#bbb}
.todo-dlg{position:static;padding:24px;min-height:100vh}
.todo-dlg-box{max-height:none;width:${width}px}
:root{--font:"Noto Sans JP",system-ui,sans-serif}
${extra}
</style></head><body>
<div class="todo-dlg"><div class="todo-dlg-box">
 <div class="dlg-top"><span class="dlg-id">t228</span><div class="dlg-top-act"><span class="tag-turn">新規</span></div></div>
 <div class="dlg-scroll">
  <div class="dlg-head"><h2 class="dlg-title">${title}</h2>
   <div class="dlg-meta"><span class="tag-turn">新規</span><span class="tag weight w-mid">中</span><span class="tag pri">60</span><span class="due">期限 11/28</span></div></div>
  <div class="dlg-block"><div class="desc">${body}</div></div>
 </div>
</div></div>
</body></html>`;
const f = `/tmp/atomaton-workspace/design/_${outPrefix}.html`;
writeFileSync(f, html);
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox', '--allow-file-access-from-files'] });
const page = await browser.newPage({ viewport: { width: Number(width) + 80, height: 1200 }, deviceScaleFactor: 2 });
await page.goto('file://' + f);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
console.log('fonts', await page.evaluate(() => [document.fonts.status, document.fonts.check('16px "Noto Sans JP"')]));
const box = await page.locator('.todo-dlg-box').boundingBox();
await page.screenshot({ path: `/tmp/atomaton-workspace/design/${outPrefix}.png`, clip: box });
console.log(outPrefix, JSON.stringify(box));
await browser.close();
