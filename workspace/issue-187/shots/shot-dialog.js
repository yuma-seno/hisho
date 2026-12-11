import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const b = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
for (const [tag, dark] of [["light", false], ["dark", true]]) {
  const p = await b.newPage({ viewport: { width: 900, height: 640 }, deviceScaleFactor: 2 });
  await p.goto("file:///tmp/atomaton-workspace/shots/dialog.html");
  await p.evaluate((t) => document.documentElement.setAttribute("data-theme", t), dark ? "dark" : "light");
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(120);
  await p.screenshot({ path: `/tmp/atomaton-workspace/shots/final-dialog-${tag}.png` });
  await p.close();
}
await b.close();
console.log("dialog shots ok");
