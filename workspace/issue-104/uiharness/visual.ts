import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";

await fetch("http://127.0.0.1:8799/reset");
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const page = await (await browser.newContext({ viewport: { width: 900, height: 700 } })).newPage();
await page.goto("http://127.0.0.1:8799/#/chat");
await page.waitForSelector(".talk .rail .flag");
await page.waitForTimeout(600);
await page.screenshot({ path: "/tmp/atomaton-workspace/uiharness/open.png" });
// t1 を畳む
await page.locator(".talk .rail", { has: page.locator(".f-id", { hasText: "t1" }) }).first().locator(".f-fold").click();
await page.waitForTimeout(300);
await page.screenshot({ path: "/tmp/atomaton-workspace/uiharness/folded.png" });
// 帯の中ほどまでスクロールして、札が付いてくるか
await page.evaluate(() => {
  const log = document.querySelector(".talk .log") as HTMLElement;
  log.scrollTop = 120;
  log.dispatchEvent(new Event("scroll"));
});
await page.waitForTimeout(500);
const s = await page.evaluate(() => {
  const log = document.querySelector(".talk .log")!.getBoundingClientRect();
  const chips = [...document.querySelectorAll(".talk .flag.mini")].map((c) => {
    const b = c.getBoundingClientRect();
    return { text: c.textContent, top: Math.round(b.top), visible: b.bottom > log.top && b.top < log.bottom };
  });
  const heads = [...document.querySelectorAll(".talk .flag:not(.mini)")].map((c) => Math.round(c.getBoundingClientRect().top));
  return { log: { top: Math.round(log.top), bottom: Math.round(log.bottom) }, chips, heads };
});
console.log(JSON.stringify(s));
await page.screenshot({ path: "/tmp/atomaton-workspace/uiharness/scrolled.png" });
await browser.close();
