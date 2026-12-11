// マージ後の main のツリーで、Issue #200 の 3 点を実画面で測り直す
import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const BASE = "http://127.0.0.1:8792/";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
const logs = [];
page.on("pageerror", (e) => logs.push("pageerror: " + e.message));
page.on("console", (m) => m.type() === "error" && logs.push("console.error: " + m.text()));
const out = {};
const head = (sel) => page.evaluate((s) => {
  const h = document.querySelector(s);
  const fold = h.querySelector(".rail-fold"), chev = h.querySelector(".rail-chev-btn");
  return { foldTag: fold.tagName, href: fold.getAttribute("href"), chevTag: chev.tagName, expanded: chev.getAttribute("aria-expanded"), label: chev.getAttribute("aria-label"), body: !!h.parentElement.querySelector(":scope > .rail-body"), listIcon: !!h.querySelector(".rail-act") };
}, sel);
await page.goto(BASE + "#/agents", { waitUntil: "load" });
await page.waitForSelector("#railTabs .rail-head", { timeout: 20000 });
await page.waitForTimeout(400);
out.initial = { todo: await head("#railTabs .rail-head"), agents: await head("#railSecs .rail-head") };
// ① 見出しの行 → その画面へ（両段）
await page.click("#railTabs .rail-fold"); await page.waitForTimeout(300);
out.todoHeadClick = await page.evaluate(() => location.hash);
await page.click("#railSecs .rail-fold"); await page.waitForTimeout(300);
out.agentsHeadClick = await page.evaluate(() => location.hash);
// ② 矢印 → 開け閉めだけ（両段）
await page.click("#railTabs .rail-chev-btn"); await page.waitForTimeout(250);
out.todoChev = { hash: await page.evaluate(() => location.hash), ...(await head("#railTabs .rail-head")) };
await page.click("#railSecs .rail-chev-btn"); await page.waitForTimeout(250);
out.agentsChev = { hash: await page.evaluate(() => location.hash), ...(await head("#railSecs .rail-head")) };
// ③ 再読込しても残る
await page.reload({ waitUntil: "load" }); await page.waitForSelector("#railTabs .rail-head", { timeout: 20000 }); await page.waitForTimeout(400);
out.afterReload = { todo: (await head("#railTabs .rail-head")).expanded, agents: (await head("#railSecs .rail-head")).expanded };
// 「ほか N 件」は遷移しない
await page.click("#railTabs .rail-chev-btn"); await page.waitForTimeout(250); // 開き直す
const rows = () => page.$$eval("#railTabs .rail-body .rail-row", (n) => n.length);
const moreText = () => page.$eval("#railTabs .rail-body", (b) => b.querySelector(".rail-more")?.textContent.trim() ?? null);
const h0 = await page.evaluate(() => location.hash);
out.more = { rows: await rows(), text: await moreText() };
await page.click("#railTabs .rail-more"); await page.waitForTimeout(300);
out.afterMore = { rows: await rows(), text: await moreText(), hashSame: (await page.evaluate(() => location.hash)) === h0 };
out.errors = logs.slice(0, 5);
console.log(JSON.stringify(out, null, 1));
await browser.close();
