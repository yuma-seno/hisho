import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const out: any = {};
for (const [name, width] of [["pc", 1000], ["mobile", 390]] as const) {
  const page = await browser.newPage({ viewport: { width, height: 720 }, deviceScaleFactor: 2 });
  await page.goto("http://127.0.0.1:8123/probe", { waitUntil: "networkidle" });
  await page.waitForSelector(".todo-row .sel-pri");
  out[name] = await page.evaluate(() => {
    const box = document.querySelector(".todo-rows") as HTMLElement;
    const row = document.querySelector(".todo-row") as HTMLElement;
    const link = row.querySelector("a.todo-row-link") as HTMLElement;
    const sel = row.querySelector("select.sel-pri") as HTMLElement;
    const lr = link.getBoundingClientRect(), sr = sel.getBoundingClientRect(), rows = row.getBoundingClientRect();
    return {
      overflowX: box.scrollWidth - box.clientWidth,
      docOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      linkCoversRow: Math.abs(lr.width - rows.width) < 1 && Math.abs(lr.height - rows.height) < 1,
      selectAboveLink: (document.elementFromPoint(sr.x + sr.width / 2, sr.y + sr.height / 2) as HTMLElement)?.className,
      weightTag: row.querySelector(".c-pri .tag")?.textContent,
      priShown: (sel as HTMLSelectElement).value,
      mark: row.querySelector(".c-last")?.textContent,
    };
  });
  if (width === 390) await page.screenshot({ path: "/tmp/atomaton-workspace/probe/merged-mobile.png", fullPage: false });
  await page.close();
}
// 押しても開かない・Tab で行に着く
const page = await browser.newPage({ viewport: { width: 1000, height: 720 } });
await page.goto("http://127.0.0.1:8123/probe", { waitUntil: "networkidle" });
await page.waitForSelector(".todo-row .sel-pri");
const sel = page.locator(".todo-row .sel-pri").first();
await sel.click();
await page.waitForTimeout(150);
out.afterSelectClick = { hash: await page.evaluate(() => location.hash), focused: await page.evaluate(() => document.activeElement?.className) };
await page.keyboard.press("Tab");
out.tabTarget = await page.evaluate(() => document.activeElement?.className);
const padding = await page.evaluate(() => {
  const row = document.querySelector(".todo-row") as HTMLElement;
  const r = row.getBoundingClientRect();
  return { x: r.x + 6, y: r.y + r.height / 2 };
});
await page.mouse.click(padding.x, padding.y);
await page.waitForTimeout(150);
out.afterRowPaddingClick = await page.evaluate(() => location.hash);
console.log(JSON.stringify(out, null, 1));
await browser.close();
