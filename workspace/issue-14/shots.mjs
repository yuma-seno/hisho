import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";

const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium-browser",
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu", "--lang=ja"],
  env: {
    ...process.env,
    XDG_DATA_HOME: "/tmp/xdg",
    XDG_CACHE_HOME: "/tmp/xdgc",
    FONTCONFIG_FILE: "/tmp/fonts.conf",
    HOME: "/tmp/chome",
  },
});
const page = await browser.newPage({
  viewport: { width: 1280, height: 832 },
  deviceScaleFactor: 2,
  locale: "ja-JP",
});
await page.goto("http://127.0.0.1:8790/#/chat", { waitUntil: "domcontentloaded" });
await page.waitForSelector("#railTabs .tab, #railTabs button, #railTabs a", { timeout: 15000 });
await page.waitForTimeout(1500);
// 会話がまだ無いので、composer から 1 通送って（応対役が無い環境では待ちになる。本物の画面のまま写す）
const input = await page.waitForSelector("form.composer textarea", { timeout: 10000 });
await input.fill("おはよう。TODO を整理して、今日やることの山を教えて。");
await page.click("form.composer button.send-btn");
await page.waitForTimeout(2500);

for (const name of ["chat", "todo", "agents", "settings"]) {
  await page.evaluate((n) => { location.hash = `#/${n}`; }, name);
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `/tmp/shots/${name}.png` });
  console.log(`shot ${name}`);
}
const chatText = await page.evaluate(() => document.body.innerText);
console.log(chatText.replace(/\n+/g, " | ").slice(0, 700));
await browser.close();
console.log("done");
