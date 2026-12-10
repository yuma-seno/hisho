import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1000, height: 560 }, deviceScaleFactor: 2 });
await page.goto("http://127.0.0.1:8123/probe", { waitUntil: "networkidle" });
await page.waitForSelector(".todo-row .sel-pri");
const r = await page.evaluate(() => {
  const row = [...document.querySelectorAll(".todo-row")].find((x) => (x.querySelector(".todo-row-title") as HTMLElement)?.textContent?.includes("10 刻みでない"))!;
  const sel = row.querySelector(".sel-pri") as HTMLSelectElement;
  return { value: sel.value, selectedIndex: sel.selectedIndex, shown: sel.options[sel.selectedIndex]?.text, count: sel.options.length, values: [...sel.options].map((o) => o.value).join(",") };
});
await page.screenshot({ path: "/tmp/atomaton-workspace/probe/offstep.png", clip: { x: 220, y: 40, width: 660, height: 500 } });
console.log(JSON.stringify(r));
await browser.close();
