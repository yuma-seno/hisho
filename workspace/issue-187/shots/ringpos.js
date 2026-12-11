import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
await page.goto("file:///tmp/atomaton-workspace/shots/list.html");
const out = await page.evaluate(() => {
  const r = (e) => { const b = e.getBoundingClientRect(); return `${Math.round(b.left)}..${Math.round(b.right)}`; };
  return [...document.querySelectorAll(".todo-row.with-badges")].map((row) => {
    const ring = row.querySelector(".sel-pri, .tag.pri");
    const wt = row.querySelector(".tag.weight");
    return { id: row.dataset.id, cell: r(row.querySelector(".c-pri")), wt: wt ? r(wt) : "-", ring: ring ? r(ring) : "-", id2: r(row.querySelector(".tag-id")) };
  });
});
console.table(out);
await browser.close();
