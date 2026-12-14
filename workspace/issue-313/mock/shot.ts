import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";

// 使い方: bun shot.ts <接頭辞> [--lens=実行体] [--tab=推移] [--w=420]
const args = Object.fromEntries(process.argv.slice(3).map((a) => a.replace(/^--/, "").split("=")));
const prefix = process.argv[2] ?? "shot";
const outDir = "/tmp/atomaton-workspace/mock/out";
const lens = args.lens ?? "";
const tab = args.tab ?? "";
const width = Number(args.w ?? 420);
const suffix = [tab || "now", lens ? "lens" : "", args.w ? "wide" : ""].filter(Boolean).join("-");

const FONT_CSS = `
@font-face { font-family: "Mock JP"; font-weight: 400; src: url("/mock-jp-400.woff2") format("woff2"); }
@font-face { font-family: "Mock JP"; font-weight: 700; src: url("/mock-jp-700.woff2") format("woff2"); }
html, body, button, input, select, textarea, dialog, .lim-name, .lim-when, b { font-family: "Mock JP", system-ui, sans-serif !important; }
h1, h2, h3, .lim-name, b, .tabs button.on { font-weight: 700; }
`;
const MOCK_CSS = `
.u-tabbar { display: flex; align-items: center; justify-content: space-between; gap: 8px; border-bottom: 1px solid var(--line); }
.u-tabbar .tabs { border-bottom: 0; }
.usage-bar.u-stack { display: flex; }
.usage-bar.u-stack i { border-radius: 0; }
`;

const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
const p = await b.newPage({ viewport: { width, height: 1000 } });
await p.route("**/mock-jp-*.woff2", async (route) => {
  const name = route.request().url().split("/").pop()!.replace("mock-jp-", "noto-jp-");
  await route.fulfill({ body: readFileSync(`/tmp/${name}`), contentType: "font/woff2" });
});
const errs: string[] = [];
p.on("pageerror", (e) => errs.push(`pageerror: ${e}`));
p.on("console", (m) => m.type() === "error" && errs.push(`console: ${m.text()}`));
await p.goto("http://127.0.0.1:8795/?mock", { waitUntil: "networkidle" });
await p.waitForTimeout(1200);
await p.evaluate(() => (document.querySelector(".lim-open") as any)?.click());
await p.waitForSelector("#usageBody .u-body", { timeout: 15000 });
await p.addStyleTag({ content: FONT_CSS + MOCK_CSS });
await p.waitForTimeout(700);
if (tab) {
  await p.locator(`.tabs button:has-text("${tab}")`).first().click();
  await p.waitForTimeout(900);
}
if (lens) {
  await p.locator(`button:has-text("${lens}")`).last().click();
  await p.waitForTimeout(900);
}
await p.locator("#usage").screenshot({ path: `${outDir}/${prefix}-${suffix}.png` });
console.log(JSON.stringify({ file: `${prefix}-${suffix}.png`, errs, text: await p.locator("#usageBody").innerText() }, null, 1));
await b.close();
