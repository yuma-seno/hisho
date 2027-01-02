import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
import { execFileSync } from "node:child_process";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", headless: false, args: ["--window-position=0,0"] });
const page = await (await browser.newContext({ viewport: null })).newPage();
await page.goto("data:text/html,x");
await new Promise((r) => setTimeout(r, 1500));
execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-f", "x11grab", "-video_size", "1280x200", "-i", process.env.DISPLAY, "-frames:v", "1", "/tmp/atomaton-workspace/nav/realback/bar.png"]);
await browser.close();
