// 履歴パネルの操作を通しで確かめる（サーバーは server.sh start で上げておく）
import { chromium } from "playwright-core";
const U = "http://127.0.0.1:8765/";
const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
const open = async (hash, w = 1280, theme = "light") => {
  const ctx = await browser.newContext({ viewport: { width: w, height: 800 }, serviceWorkers: "block" });
  await ctx.addInitScript((t) => localStorage.setItem("ws.theme", JSON.stringify(t)), theme);
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("about:blank");
  await page.goto(U + hash);
  await page.getByRole("button", { name: "履歴" }).first().waitFor({ state: "attached" });
  await page.waitForTimeout(600);
  return page;
};
const state = async (label, p) => {
  await p.waitForTimeout(400);
  console.log(label, await p.evaluate(() => `${location.hash || location.href} panel=${!!document.querySelector("dialog.hist")?.open} rows=${document.querySelectorAll(".hist-ev").length} side=${document.querySelector(".fl-side:not([hidden]) h2")?.textContent ?? "-"} filter=${document.querySelector(".hist .filter-name")?.textContent ?? "-"}`));
};
const icon = (p) => p.locator("#headActions button[aria-label=履歴]");
const close = (p) => p.locator("dialog.hist button[aria-label=閉じる]").click();
let p = await open("#/yours");
await icon(p).click(); await state("icon", p);
await p.locator("dialog.hist summary").first().click(); await state("詳しく", p);
await close(p); await state("×", p);
await icon(p).click(); await p.keyboard.press("Escape"); await state("Esc", p);
await icon(p).click(); await p.waitForTimeout(300); await p.mouse.click(100, 400); await state("外側", p);
await icon(p).click(); await p.locator(".hist-t").first().click(); await state("行", p);
await p.goBack(); await state("戻る", p);
await close(p); await state("×", p);
p = await open("#/changes"); await state("直接", p);
await close(p); await state("×", p);
p = await open("#/changes"); await p.locator(".hist-t").first().click(); await state("直接→行", p);
await p.goBack(); await state("戻る", p);
await close(p); await state("×", p);
p = await open("#/changes/n3"); await state("絞り込み直接", p);
await p.locator(".hist button[aria-label=絞り込みを外す]").click(); await state("外す", p);
await close(p); await state("×", p);
p = await open("#/flow/n3");
await p.getByRole("link", { name: "このノードの履歴" }).click(); await state("ノードの履歴", p);
await close(p); await state("×", p);
await icon(p).click(); await p.goBack(); await state("開いて戻る", p);
for (const w of [1280, 390]) {
  p = await open("#/changes", w, "dark");
  await p.screenshot({ path: `/tmp/dark-${w}.png` });
}
console.log("errors", errors);
await browser.close();
