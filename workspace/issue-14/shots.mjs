// README 用のスクショ。本物のエンジン（http://127.0.0.1:8790）を headless Chromium で写す。
// 文字は Noto Sans JP（/tmp/fonts。この環境には日本語フォントが無いため fontconfig で足している）。
import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
import { mkdirSync } from "node:fs";

const out = process.argv[2] ?? "/tmp/shots";
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium-browser",
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu", "--lang=ja"],
  env: { ...process.env, FONTCONFIG_FILE: "/tmp/fonts.conf", HOME: "/tmp/chome", XDG_CACHE_HOME: "/tmp/xdgc", XDG_DATA_HOME: "/tmp/xdg" },
});
const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2, locale: "ja-JP", timezoneId: "Asia/Tokyo" });
await page.goto("http://127.0.0.1:8790/#/chat", { waitUntil: "domcontentloaded" });
await page.waitForFunction(() => document.querySelectorAll(".log .items > section.day").length >= 2, null, { timeout: 20000 });
await page.waitForTimeout(1200);

// チャットは 12/2 の頭から見せる（下は最新まで。入りきらなければ下が切れる）
await page.evaluate(() => {
  const log = document.querySelector(".log");
  const day = [...document.querySelectorAll(".items > section.day")].at(-1);
  log.scrollTop += day.getBoundingClientRect().top - log.getBoundingClientRect().top;
});
await page.waitForTimeout(500);
await page.screenshot({ path: `${out}/chat.png` });
console.log("shot chat");

for (const name of ["todo", "agents"]) {
  await page.evaluate((n) => (location.hash = `#/${n}`), name);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${out}/${name}.png` });
  console.log(`shot ${name}`);
}
await browser.close();
