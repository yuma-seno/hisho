import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 4 });
await page.goto("file:///tmp/atomaton-workspace/shots/list.html");
for (const theme of ["light","dark"]) {
  await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
  const cells = await page.$$(".todo-row .c-pri");
  await page.screenshot({ path: `zoom-pri-${theme}.png`, clip: await cells[0].boundingBox().then(b=>({x:b.x-4,y:b.y-4,width:b.width+8,height:b.height+8})) });
  // stack the column: clip the union of the first six cells
  const boxes = await Promise.all(cells.map(c=>c.boundingBox()));
  const x = Math.min(...boxes.map(b=>b.x))-4, y = Math.min(...boxes.map(b=>b.y))-4;
  const right = Math.max(...boxes.map(b=>b.x+b.width))+4, bottom = Math.max(...boxes.map(b=>b.y+b.height))+4;
  await page.screenshot({ path: `zoom-pricol-${theme}.png`, clip: { x, y, width: right-x, height: bottom-y } });
}
await browser.close();
