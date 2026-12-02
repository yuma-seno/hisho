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
await page.waitForTimeout(1500);
for (const name of ["chat", "todo", "agents", "settings"]) {
  await page.evaluate((n) => { location.hash = `#/${n}`; }, name);
  await page.waitForTimeout(1200);
  const text = await page.evaluate(() => document.body.innerText);
  console.log(`=== #/${name} ===`);
  console.log(text.slice(0, 900).replace(/\n+/g, " | "));
  console.log();
}
await browser.close();
