import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
console.log("imported", typeof chromium.launch);
const b = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
console.log("launched");
await b.close();
