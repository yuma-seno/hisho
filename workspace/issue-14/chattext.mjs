import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";

const browser = await chromium.launch({
  executablePath: "/usr/bin/chromium-browser",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
  env: {
    ...process.env,
    XDG_DATA_HOME: "/tmp/xdg",
    XDG_CACHE_HOME: "/tmp/xdgc",
    FONTCONFIG_FILE: "/tmp/fonts.conf",
    HOME: "/tmp/chome",
  },
});
const page = await browser.newPage({ viewport: { width: 1280, height: 832 } });
await page.goto("http://127.0.0.1:8790/#/chat", { waitUntil: "domcontentloaded" });
await page.waitForSelector("#railTabs .tab, #railTabs button, #railTabs a", { timeout: 15000 });
await page.waitForTimeout(1800);
const text = await page.evaluate(() => document.body.innerText);
console.log(text.replace(/\n+/g, " | ").slice(0, 900));
await browser.close();
