import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.js";
const b = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const p = await b.newPage({ viewport: { width: 375, height: 800 } });
await p.setContent(`<html><body><dialog class="chat-search"><form class="cs-form"><div class="cs-head"><input class="cs-in cs-q"><button class="icon-btn">x</button></div></form></dialog></body></html>`);
const r = await p.evaluate(() => {
  const d = document.querySelector("dialog")!;
  const out: any = {};
  try { (d as any).showModal(); out.ok = true; } catch (e: any) { out.err = String(e); }
  out.open = d.open;
  out.rect = JSON.stringify(d.getBoundingClientRect());
  out.display = getComputedStyle(d).display;
  return out;
});
console.log(r);
await b.close();
