import { chromium } from 'playwright-core';

// usage: node tab.mjs <4案.html> <outDir>
const [file, out] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox', '--allow-file-access-from-files'] });
const page = await browser.newPage({ viewport: { width: 1180, height: 900 }, deviceScaleFactor: 1.5 });
await page.goto('file://' + file);
await page.addStyleTag({ url: 'file:///tmp/atomaton-workspace/design/fonts/node_modules/@fontsource/noto-sans-jp/400.css' });
await page.addStyleTag({ url: 'file:///tmp/atomaton-workspace/design/fonts/node_modules/@fontsource/noto-sans-jp/600.css' });
await page.addStyleTag({ content: 'body{font-family:"Noto Sans JP",system-ui,sans-serif}' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
await page.screenshot({ path: `${out}/tab-1180.png`, fullPage: true });
await page.click('#tab-c');
await page.waitForTimeout(200);
await page.screenshot({ path: `${out}/tab-c-1180.png`, fullPage: true });
await page.click('#tab-a');
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(200);
await page.screenshot({ path: `${out}/tab-390.png`, fullPage: true });
await page.emulateMedia({ colorScheme: 'dark' });
await page.setViewportSize({ width: 1180, height: 900 });
await page.waitForTimeout(200);
await page.screenshot({ path: `${out}/tab-dark.png`, fullPage: true });
await browser.close();
