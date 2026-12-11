import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1200, height: 520 }, deviceScaleFactor: 8 });
await page.goto("file:///tmp/atomaton-workspace/shots/pat.html");
const cells = await page.$$(".todo-row.with-badges .c-pri");
const boxes = await Promise.all(cells.map((c) => c.boundingBox()));
const x = Math.min(...boxes.map((b) => b.x)) - 6, y = Math.min(...boxes.map((b) => b.y)) - 4;
await page.screenshot({ path: "zoom-cpri.png", clip: { x, y, width: Math.max(...boxes.map(b=>b.width)) + 12, height: 200 } });
await browser.close();
