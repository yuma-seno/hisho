import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const p = await b.newPage({ viewport: { width: 420, height: 1100 } });
const errs: string[] = [];
p.on("pageerror", (e) => errs.push(String(e)));
p.on("console", (m) => m.type() === "error" && errs.push(`console: ${m.text()}`));
await p.goto("http://127.0.0.1:8795/", { waitUntil: "networkidle" });
await p.waitForTimeout(1500);
// 使用量の箱の「くわしく」を押す（PC 幅では左の列の下にある）
await p.click(".lim-open");
await p.waitForSelector("#usageBody .u-body", { timeout: 10000 });
await p.waitForTimeout(1200);
await p.screenshot({ path: "/tmp/atomaton-workspace/now.png", fullPage: false });
const nowText = await p.locator("#usageBody").innerText();
// 推移タブ
await p.click('.tabs button:has-text("推移")');
await p.waitForTimeout(900);
await p.screenshot({ path: "/tmp/atomaton-workspace/trend-agent.png" });
const trendAgent = await p.locator("#usageBody").innerText();
// 積み上げを実行体へ
await p.click('.u-seg button:has-text("実行体")');
await p.waitForTimeout(900);
await p.screenshot({ path: "/tmp/atomaton-workspace/trend-runtime.png" });
const trendRuntime = await p.locator("#usageBody").innerText();
console.log(JSON.stringify({ nowText, trendAgent, trendRuntime, errs }, null, 1));
await b.close();
