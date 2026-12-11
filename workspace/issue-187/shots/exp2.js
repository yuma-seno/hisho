import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 8 });
await page.goto("file:///tmp/atomaton-workspace/shots/list.html");
const info = await page.evaluate(() => {
  const rows = [...document.querySelectorAll(".todo-row")];
  return rows.map((r) => {
    const cell = r.querySelector(".c-pri");
    const el = cell?.firstElementChild;
    if (!el) return null;
    const s = getComputedStyle(el);
    const b = el.getBoundingClientRect();
    return { id: r.dataset.id, tag: el.tagName, cls: el.className, value: el.value ?? el.textContent, w: +b.width.toFixed(1), h: +b.height.toFixed(1), x: +b.x.toFixed(1), font: s.font, align: s.textAlign, pad: s.padding, disp: s.display, cellW: +cell.getBoundingClientRect().width.toFixed(1), bgSize: s.backgroundSize, zw: el.scrollWidth, cw: el.clientWidth };
  });
});
console.log(JSON.stringify(info, null, 1));
const cells = await page.$$(".todo-row .c-pri");
await page.locator(".todo-row").first().locator(".c-pri").screenshot({ path: "one-pri.png" });
await browser.close();
