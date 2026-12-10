// 実際に描いた色を読む（作業用）。ブラウザーが style.css をどう解決したかを、ライト・ダークとも確かめる
import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";

const dir = "/tmp/atomaton-workspace/shots";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });

const lum = ([r, g, b]) => {
  const f = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return ((x + 0.05) / (y + 0.05)).toFixed(2);
};
const nums = (s) => (s.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);

for (const theme of ["light", "dark"]) {
  const page = await browser.newPage({ viewport: { width: 820, height: 620 } });
  await page.goto(`file://${dir}/${theme}-after.html`);
  const got = await page.evaluate(() => {
    const c = (sel) => getComputedStyle(document.querySelector(sel)).color;
    return {
      bg: getComputedStyle(document.body).backgroundColor,
      surface: getComputedStyle(document.querySelector(".todo-rows")).backgroundColor,
      heading: c(".tag-turn.t-none"),
      headingWaiting: c(".tag-turn.t-waiting"),
      lastWaiting: c(".todo-sec:nth-of-type(2) .todo-row .c-last"),
      lastOwed: c(".todo-sec:nth-of-type(1) .todo-row .c-last.mark.owed"),
      spine: getComputedStyle(document.querySelector(".todo-row.t-none")).boxShadow,
    };
  });
  const bg = nums(got.bg);
  console.log(`--- ${theme} ---`);
  console.log("あなたのTODO 見出し :", got.heading, "背景との比", ratio(nums(got.heading), bg));
  console.log("人待ち 見出し       :", got.headingWaiting, "背景との比", ratio(nums(got.headingWaiting), bg));
  console.log("人待ち 行の右端     :", got.lastWaiting, "行の地との比", ratio(nums(got.lastWaiting), nums(got.surface)));
  console.log("秘書の番 行の右端   :", got.lastOwed, "行の地との比", ratio(nums(got.lastOwed), nums(got.surface)));
  console.log("あなたのTODO 行の左 :", got.spine);
  await page.close();
}
await browser.close();
