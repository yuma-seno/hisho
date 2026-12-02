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
const page = await browser.newPage();
await page.goto("http://127.0.0.1:8790/#/chat", { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1200);

const report = await page.evaluate(() => {
  const hasFont = document.fonts.check(`15px 'Noto Sans JP'`);
  const bodyText = document.body.innerText.slice(0, 600);
  const canvas = document.createElement("canvas");
  canvas.width = 100; canvas.height = 60;
  const ctx = canvas.getContext("2d");
  const draw = (ch) => {
    ctx.clearRect(0, 0, 100, 60);
    ctx.font = "40px 'Noto Sans JP'";
    ctx.fillStyle = "#000";
    ctx.fillText(ch, 10, 45);
    return ctx.getImageData(0, 0, 100, 60).data.join(",");
  };
  const a = draw("日");
  const b = draw("国");
  const latin = (() => {
    ctx.clearRect(0, 0, 100, 60);
    ctx.font = "40px 'Noto Sans JP'";
    ctx.fillStyle = "#000";
    ctx.fillText("A", 10, 45);
    return ctx.getImageData(0, 0, 100, 60).data.join(",");
  })();
  return {
    hasFont,
    twoGlyphsDiffer: a !== b,
    cjkVsLatinDiffer: a !== latin,
    bodyText,
  };
});
console.log(JSON.stringify(report, null, 2));
await browser.close();
