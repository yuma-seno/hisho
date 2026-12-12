import { chromium } from 'playwright-core';

// usage: node slide.mjs <slides.html> <outDir>
const [file, outDir] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox', '--allow-file-access-from-files'] });
const page = await browser.newPage({ viewport: { width: 1200, height: 675 }, deviceScaleFactor: 1.5 });
await page.goto('file://' + file);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
const slides = page.locator('.slide');
const n = await slides.count();
for (let i = 0; i < n; i++) {
  const el = slides.nth(i);
  const name = await el.getAttribute('data-name');
  await el.screenshot({ path: `${outDir}/${name}/1.png` });
  console.log(name);
}
await browser.close();
