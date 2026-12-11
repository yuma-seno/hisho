// TODO の段でも同じか（見出し → #/todo、矢印 → 開け閉めだけ）を実画面で確かめる
import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
const out = {};
const state = () => page.evaluate(() => {
  const head = document.querySelector("#railTabs .rail-head");
  const chev = head.querySelector(".rail-chev-btn");
  return { hash: location.hash, expanded: chev.getAttribute("aria-expanded"), body: !!head.parentElement.querySelector(":scope > .rail-body") };
});
await page.goto("http://127.0.0.1:8791/#/agents", { waitUntil: "load" });
await page.waitForSelector("#railTabs .rail-head", { timeout: 20000 });
await page.waitForTimeout(300);
out.start = await state();
await page.click("#railTabs .rail-fold");           // 見出し → TODO の画面へ
await page.waitForTimeout(300);
out.afterHeadClick = await state();
await page.click("#railTabs .rail-chev-btn");        // 矢印 → 畳むだけ（画面は動かない）
await page.waitForTimeout(300);
out.afterChevClick = await state();
await page.click("#railTabs .rail-chev-btn");        // もう一度 → 開く
await page.waitForTimeout(300);
out.afterChevClick2 = await state();
// 矢印の当たり判定がリンクと重なっていないこと（重なると、押した先がどちらか分からなくなる）
out.chevHitTarget = await page.evaluate(() => {
  const r = document.querySelector("#railTabs .rail-chev-btn").getBoundingClientRect();
  const el = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
  return el?.className;
});
console.log(JSON.stringify(out, null, 1));
await browser.close();
