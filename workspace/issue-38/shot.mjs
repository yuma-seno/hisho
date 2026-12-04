import { createRequire } from "node:module";

const require = createRequire("/home/runner/work/hisho/hisho/package.json");
const { chromium } = require("playwright-core");

const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const page = await browser.newPage({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 2, bypassCSP: true });
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));
await page.goto("http://127.0.0.1:8790/#/settings", { waitUntil: "networkidle" });
// 撮影する環境に日本語のフォントが無いので、撮るあいだだけ Web フォントを当てる（画面の中身は変えない。CSP はこの撮影のためだけに外す）
await page.addStyleTag({ url: "https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500&display=swap" });
await page.addStyleTag({ content: `* { font-family: "Noto Sans JP", system-ui, sans-serif !important; }` });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(2000);
console.log("URL:", page.url());
console.log("TEXT:", JSON.stringify(await page.locator("body").innerText()));
console.log("ERRORS:", JSON.stringify(errors));
await page.screenshot({ path: "/tmp/atomaton-workspace/settings.png" });
await browser.close();
