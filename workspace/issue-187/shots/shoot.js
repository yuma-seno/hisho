// 下見のページを撮る（コミットしない）。ライトとダークは <html data-theme> の付け替え（theme-boot.js と同じ印）。
import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";

const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const dir = "/tmp/atomaton-workspace/shots";
const jobs = [
  { file: "list.html", out: "list-light.png", w: 1200, h: 760, dark: false },
  { file: "list.html", out: "list-dark.png", w: 1200, h: 760, dark: true },
  { file: "list.html", out: "list-mobile-light.png", w: 390, h: 900, dark: false },
  { file: "list.html", out: "list-mobile-dark.png", w: 390, h: 900, dark: true },
  { file: "dialog.html", out: "dialog-light.png", w: 760, h: 460, dark: false },
  { file: "dialog.html", out: "dialog-dark.png", w: 760, h: 460, dark: true },
];
for (const j of jobs) {
  const page = await browser.newPage({ viewport: { width: j.w, height: j.h }, deviceScaleFactor: 2 });
  await page.goto(`file://${dir}/${j.file}`);
  if (j.dark) await page.evaluate(() => document.documentElement.setAttribute("data-theme", "dark"));
  else await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
  await page.waitForTimeout(120);
  await page.screenshot({ path: `${dir}/${j.out}` });
  // 行の高さと列の位置を測る（そろっているかを数字で確かめる）
  const m = await page.evaluate(() => [...document.querySelectorAll(".todo-row.with-badges")].map((r) => {
    const box = (s) => { const e = r.querySelector(s); return e ? Math.round(e.getBoundingClientRect().left) + ".." + Math.round(e.getBoundingClientRect().right) : "-"; };
    return { h: Math.round(r.getBoundingClientRect().height), mark: box(".mark-badge, .turn-badge"), pj: box(".c-pj"), due: box(".c-due"), pri: box(".c-pri"), id: box(".tag-id") };
  }));
  console.log(j.out, JSON.stringify(m));
  await page.close();
}
await browser.close();
