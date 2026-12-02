import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium-browser", args: ["--no-sandbox","--disable-dev-shm-usage"], env: { ...process.env, FONTCONFIG_FILE: "/tmp/fonts.conf", HOME: "/tmp/chome" } });
const page = await browser.newPage({ viewport: { width: 1280, height: 832 }, locale: "ja-JP", timezoneId: "Asia/Tokyo" });
await page.goto("http://127.0.0.1:8790/#/chat", { waitUntil: "domcontentloaded" });
await page.waitForSelector(".log .items > *", { timeout: 20000 });
await page.waitForTimeout(1200);
const info = await page.evaluate(() => {
  const out = [];
  for (const sel of [".log-wrap", ".log", ".items"]) {
    const el = document.querySelector(sel);
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    out.push({ sel, overflowY: cs.overflowY, scrollTop: el.scrollTop, scrollHeight: el.scrollHeight, clientHeight: el.clientHeight, top: r.top, height: r.height });
  }
  const kids = [...document.querySelector(".items").children].slice(0, 14).map((k) => ({ tag: k.tagName, cls: k.className, data: k.dataset, text: (k.innerText||"").slice(0,40) }));
  return { out, kids };
});
console.log(JSON.stringify(info, null, 1));
await browser.close();
