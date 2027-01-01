// 仕事の図の decide ノード（n3）の詳細パネルを、PC 幅と携帯幅で開いて撮る（読むだけ。リポジトリには書かない）
// 使い方: node /tmp/atomaton-workspace/ui/shoot.mjs   （先にサーバーを起こしておく）
import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";

const BASE = "http://127.0.0.1:8791/";
const UI = "/tmp/atomaton-workspace/ui";
const TARGET = "n3";
const SIZES = [
  { name: "desktop-1280x800", width: 1280, height: 800 },
  { name: "mobile-390x844", width: 390, height: 844 },
];
const MUST = ["締め日を何日にするか決める", "決めてほしいこと", "毎月25日締め", "案ごとの比べ", "移すときの流れ", "通知文のイメージ", "経理からの返事", "元のメール", "経理の田中さんと電話"];

const browser = await chromium.launch({ channel: "chrome", executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"], headless: true });
let ok = true;
try {
  for (const s of SIZES) {
    const ctx = await browser.newContext({ viewport: { width: s.width, height: s.height }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
    page.on("console", (m) => m.type() === "error" && errors.push(`console: ${m.text()}`));
    await page.goto(`${BASE}#/flow/${TARGET}`, { waitUntil: "load" });
    // 詳細パネルが出て、カードの中身（決めてほしいこと）が描かれるまで待つ
    await page.waitForSelector(".fl-side", { state: "visible", timeout: 15000 });
    await page.waitForFunction(() => document.querySelector(".fl-side")?.innerText.includes("決めてほしいこと"), null, { timeout: 15000 });
    await page.waitForTimeout(800); // フォントの読み込みを待つ
    const text = await page.locator(".fl-side").innerText();
    const missing = MUST.filter((t) => !text.includes(t));
    const box = await page.locator(".fl-side").boundingBox();
    const file = `${UI}/flow-n3-${s.name}.png`;
    await page.screenshot({ path: file, fullPage: false });
    // 画像は遅延読み込み（画面の外では取りに行かない）。見える所まで送ってから、読み込みを確かめる
    const img = page.locator(".fl-side img").first();
    if ((await img.count()) > 0) {
      await img.scrollIntoViewIfNeeded();
      await page.waitForFunction(() => [...document.querySelectorAll(".fl-side img")].every((e) => e.complete), null, { timeout: 15000 });
    }
    const imgs = await page.locator(".fl-side img").evaluateAll((els) => els.map((e) => ({ src: e.getAttribute("src"), ok: e.complete && e.naturalWidth > 0 })));
    const filePics = `${UI}/flow-n3-${s.name}-image.png`;
    await page.screenshot({ path: filePics, fullPage: false });
    console.log(JSON.stringify({ size: s.name, url: page.url(), sideBox: box, missing, images: imgs, errors: errors.slice(0, 5), png: [file, filePics] }));
    if (missing.length || !imgs.every((i) => i.ok) || !box || box.width < 50) ok = false;
    await ctx.close();
  }
} finally {
  await browser.close();
}
console.log(ok ? "RESULT: ok" : "RESULT: check the output above");
process.exitCode = ok ? 0 : 1;
