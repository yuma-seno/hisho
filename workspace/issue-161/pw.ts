import { chromium } from "playwright-core";
console.log("imported", typeof chromium.launch);
const b = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
console.log("launched");
await b.close();
