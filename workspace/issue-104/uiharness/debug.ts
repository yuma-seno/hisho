import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";

const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const page = await (await browser.newContext({ viewport: { width: 1100, height: 800 } })).newPage();
await page.goto("http://127.0.0.1:8799/#/chat");
await page.waitForSelector(".talk .rail .flag");
await page.waitForTimeout(600);
// t1 の最初の帯を畳む
await page.locator(".talk .rail", { has: page.locator(".f-id", { hasText: "t1" }) }).first().locator(".f-fold").click();
await page.waitForTimeout(300);
const info = await page.evaluate(() => {
  const log = document.querySelector(".talk .log") as HTMLElement;
  const items = document.querySelector(".talk .items") as HTMLElement;
  const m1 = document.querySelector('.talk .msg[data-id="m1"]') as HTMLElement;
  const rail = document.querySelector(".talk .rail.folded") as HTMLElement;
  const chip = rail.querySelector(".flag") as HTMLElement;
  const cs = (el: HTMLElement) => {
    const s = getComputedStyle(el);
    return { position: s.position, top: s.top, paddingTop: s.paddingTop, marginTop: s.marginTop, height: s.height, display: s.display };
  };
  const r = (el: Element) => {
    const b = el.getBoundingClientRect();
    return { top: Math.round(b.top * 10) / 10, height: Math.round(b.height * 10) / 10 };
  };
  return {
    scrollTop: log.scrollTop,
    log: { rect: r(log), style: cs(log) },
    items: { rect: r(items), offsetTop: items.offsetTop, style: cs(items) },
    m1: { rect: r(m1), offsetTop: m1.offsetTop, style: cs(m1) },
    rail: { rect: r(rail), offsetTop: rail.offsetTop, inlineTop: rail.style.top, style: cs(rail) },
    chip: { rect: r(chip), style: cs(chip) },
    dayHead: r(document.querySelector(".day-head")!),
  };
});
console.log(JSON.stringify(info, null, 2));
await browser.close();
