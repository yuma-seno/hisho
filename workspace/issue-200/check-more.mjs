// 「ほか N 件」と、行のあるときの見出し（矢印の位置・当たり判定）を実画面で確かめる
import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
const out = {};
const rows = () => page.$$eval("#railTabs .rail-body .rail-row", (ns) => ns.length);
const more = () => page.$eval("#railTabs .rail-body", (b) => b.querySelector(".rail-more")?.textContent.trim() ?? null);
await page.goto("http://127.0.0.1:8791/#/agents", { waitUntil: "load" });
await page.waitForSelector("#railTabs .rail-head", { timeout: 20000 });
await page.waitForTimeout(400);
out.rows0 = await rows();
out.more0 = await more();
const hash0 = await page.evaluate(() => location.hash);
await page.click("#railTabs .rail-more");       // 「ほか 3 件」：その場で増える（画面へ飛ばない）
await page.waitForTimeout(300);
out.afterMore1 = { rows: await rows(), more: await more(), hashSame: (await page.evaluate(() => location.hash)) === hash0 };
await page.screenshot({ path: "/tmp/atomaton-workspace/rail-rows.png", clip: { x: 0, y: 0, width: 340, height: 620 } });
// 行のあるときも、矢印は畳むだけで画面は動かない
await page.click("#railTabs .rail-chev-btn");
await page.waitForTimeout(250);
out.afterChev = { hashSame: (await page.evaluate(() => location.hash)) === hash0, body: (await rows()) === 0 };
await page.screenshot({ path: "/tmp/atomaton-workspace/rail-collapsed.png", clip: { x: 0, y: 0, width: 340, height: 200 } });
console.log(JSON.stringify(out, null, 1));
await browser.close();
