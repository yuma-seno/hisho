// PC 左メニューの段（TODO・エージェント）の押し所を実画面で確かめる。
// ①見出し行 → その画面へ ②右端の矢印 → 開け閉めだけ（画面へ行かない） ③再読込しても開け閉めが残る
import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";

const BASE = process.env.BASE ?? "http://127.0.0.1:8791/";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1280, height: 860 } });
const logs = [];
page.on("console", (m) => logs.push(`console.${m.type()}: ${m.text()}`));
page.on("pageerror", (e) => logs.push(`pageerror: ${e.message}`));

const out = {};
const railing = (sel) =>
  page.$eval(sel, (head) => {
    const fold = head.querySelector(".rail-fold");
    const chev = head.querySelector(".rail-chev-btn");
    return {
      foldTag: fold?.tagName,
      foldHref: fold?.getAttribute("href"),
      foldText: fold?.textContent.trim(),
      chevTag: chev?.tagName,
      chevLabel: chev?.getAttribute("aria-label"),
      chevExpanded: chev?.getAttribute("aria-expanded"),
      body: !!head.parentElement.querySelector(":scope > .rail-body"),
      // 矢印はリンクの外にある（中に入れると、開け閉めのつもりで画面へ飛ぶ）
      chevInsideFold: !!fold?.querySelector(".rail-chev-btn"),
      listIcon: !!head.querySelector(".rail-act"),
    };
  });

await page.goto(BASE, { waitUntil: "load" });
await page.waitForSelector("#railTabs .rail-head", { timeout: 20000 });
out.hashAtLoad = await page.evaluate(() => location.hash);
out.todo = await railing("#railTabs .rail-head");
out.agents = await railing("#railSecs .rail-head");
// 矢印の当たり判定（28x28 程度あるか）と、見出し（リンク）との重なりが無いこと
out.boxes = await page.evaluate(() => {
  const pick = (sel) => {
    const r = document.querySelector(sel)?.getBoundingClientRect();
    return r ? { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) } : null;
  };
  return { fold: pick("#railTabs .rail-fold"), chev: pick("#railTabs .rail-chev-btn") };
});

// ① 見出し行（TODO）→ #/todo
await page.click("#railTabs .rail-fold");
await page.waitForTimeout(300);
out.afterTodoHeadClick = await page.evaluate(() => location.hash);

// ② 矢印（エージェント）→ 開け閉めだけ。画面は動かない
const before = await page.evaluate(() => location.hash);
await page.click("#railSecs .rail-chev-btn");
await page.waitForTimeout(300);
out.afterAgentsChevClick = { hash: await page.evaluate(() => location.hash), same: (await page.evaluate(() => location.hash)) === before, ...(await railing("#railSecs .rail-head")) };

// ① 見出し行（エージェント）→ #/agents
await page.click("#railSecs .rail-fold");
await page.waitForTimeout(300);
out.afterAgentsHeadClick = await page.evaluate(() => location.hash);

// ③ 再読込しても、畳んだままが残る
await page.reload({ waitUntil: "load" });
await page.waitForSelector("#railSecs .rail-head", { timeout: 20000 });
out.afterReload = await railing("#railSecs .rail-head");

// 開き直して再読込 → 開いたままが残る
await page.click("#railSecs .rail-chev-btn");
await page.waitForTimeout(200);
await page.reload({ waitUntil: "load" });
await page.waitForSelector("#railSecs .rail-head", { timeout: 20000 });
out.afterReopenReload = await railing("#railSecs .rail-head");

// 見た目の確認用（TODO の段は開いたまま、エージェントの段も開いた状態）
await page.screenshot({ path: "/tmp/atomaton-workspace/rail.png", clip: { x: 0, y: 0, width: 340, height: 620 } });
out.logs = logs.filter((l) => !/WebSocket|ws/i.test(l)).slice(0, 8);
console.log(JSON.stringify(out, null, 1));
await browser.close();
