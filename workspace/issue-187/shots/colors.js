import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
for (const theme of ["light", "dark"]) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
  await page.goto("file:///tmp/atomaton-workspace/shots/list.html");
  await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
  const out = await page.evaluate(() =>
    ["new", "answered", "owed"].map((m) => [m, document.querySelector(`.mark-badge.${m}`)]).concat([["waiting", document.querySelector(".turn-badge.waiting")]]).map(([k, e]) => {
      const s = getComputedStyle(e);
      return `${k}: color=${s.color} bg=${s.backgroundColor}`;
    }),
  );
  console.log(theme, out);
  await page.close();
}
await browser.close();
