// 見た目の確認：実物の style.css と DOM の部品で組んだページを、chromium で撮る（node で動かす）
import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";

const port = process.env.PORT;
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
for (const theme of ["light", "dark"]) {
  const page = await browser.newPage({ viewport: { width: 1000, height: 900 }, colorScheme: theme });
  page.on("console", (m) => console.log(`[${theme}] console:`, m.type(), m.text()));
  page.on("pageerror", (e) => console.log(`[${theme}] pageerror:`, e.message));
  await page.goto(`http://127.0.0.1:${port}/${process.env.PAGE ?? ""}`, { waitUntil: "networkidle" });
  await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), theme);
  await page.waitForTimeout(200);
  console.log(theme, "flags:", await page.locator(".flag").allTextContents());
  console.log(theme, "folded:", await page.locator(".band-folded .flag").first().boundingBox());
  console.log(theme, "dayhead:", await page.locator(".day-head").first().boundingBox());
  console.log(theme, "railFlag:", await page.locator(".rail .flag").first().boundingBox());
  await page.screenshot({ path: `/tmp/atomaton-workspace/check/${process.env.TAG ?? theme}.png`, fullPage: true });
  await page.close();
}
await browser.close();
