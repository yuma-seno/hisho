import { writeFileSync } from "node:fs";
import { chromium } from "playwright-core";
import { mock } from "./mock.ts";

const dir = "/tmp/atomaton-workspace/shots";
const picks: [string, boolean][] = [
  ["light-before", true],
  ["light-after", false],
  ["dark-before", true],
  ["dark-after", false],
];
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
for (const [name, before] of picks) {
  const theme = name.startsWith("dark") ? "dark" : "light";
  const path = `${dir}/${name}.html`;
  writeFileSync(path, mock(theme, before));
  const page = await browser.newPage({ viewport: { width: 820, height: 620 }, deviceScaleFactor: 2 });
  await page.goto(`file://${path}`);
  await page.screenshot({ path: `${dir}/${name}.png`, fullPage: true });
  await page.close();
  console.log("shot", name);
}
await browser.close();
