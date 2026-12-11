// 見た目の確認：実物の style.css と DOM の部品で組んだページを、chromium で撮る
import { chromium } from "playwright-core";

const port = process.env.PORT;
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
for (const theme of ["light", "dark"]) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 900 }, colorScheme: theme });
  page.on("console", (m) => console.log(`[${theme}] console:`, m.type(), m.text()));
  page.on("pageerror", (e) => console.log(`[${theme}] pageerror:`, e.message));
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle" });
  await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
  await page.waitForTimeout(200);
  console.log(theme, "flags:", await page.locator(".flag").allTextContents());
  console.log(theme, "folded rect:", await page.locator(".band-folded .flag").first().boundingBox());
  console.log(theme, "dayhead rect:", await page.locator(".day-head").first().boundingBox());
  console.log(theme, "rail flag rect:", await page.locator(".rail .flag").first().boundingBox());
  await page.screenshot({ path: `/tmp/atomaton-workspace/check/${theme}.png`, fullPage: true });
  await page.close();
}
await browser.close();
