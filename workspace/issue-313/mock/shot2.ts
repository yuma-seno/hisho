import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";

// 使い方: bun shot2.ts <接頭辞> [--span=24 時間] [--tab=比べる] [--rt=claude-code] [--w=420] [--open]
const args = Object.fromEntries(process.argv.slice(3).map((a) => a.replace(/^--/, "").split("=")));
const prefix = process.argv[2] ?? "shot";
const outDir = "/tmp/atomaton-workspace/mock/out";
const tab = args.tab ?? "";
const span = args.span ?? "";
const rt = args.rt ?? "";
const width = Number(args.w ?? 420);
const parts = [prefix, tab || "now", span ? span.replace(/\s/g, "") : "", rt || "", args.w ? "wide" : ""].filter(Boolean);
const file = parts.join("-") + ".png";

const FONT_CSS = `
@font-face { font-family: "Mock JP"; font-weight: 400; src: url("/mock-jp-400.woff2") format("woff2"); }
@font-face { font-family: "Mock JP"; font-weight: 700; src: url("/mock-jp-700.woff2") format("woff2"); }
html, body, button, input, select, textarea, dialog, .lim-name, .lim-when, b { font-family: "Mock JP", system-ui, sans-serif !important; }
h1, h2, h3, .lim-name, b, .tabs button.on { font-weight: 700; }
`;
const MOCK_CSS = `
.u-right { display: flex; align-items: center; justify-content: flex-end; gap: 6px; flex-wrap: wrap; }
select.u-rt { appearance: auto; font: inherit; padding: 2px 6px; border: 1px solid var(--line); border-radius: 6px; background: var(--bg, #fff); color: inherit; max-width: 130px; }
.u-cmp { display: flex; gap: 2px; align-items: stretch; }
.u-cmp-col { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
.u-cmp-head { flex: 0 0 auto; min-width: 56px; }
.u-cmp-name { display: flex; align-items: center; gap: 4px; font-weight: 700; font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.u-cmp-name i { width: 10px; height: 10px; border-radius: 3px; flex: 0 0 auto; }
.u-cmp-cell { display: flex; flex-direction: column; align-items: flex-start; padding: 3px 4px; background: var(--bg2, #f6f6f6); border-radius: 6px; }
.u-cmp-cell b { font-size: 13px; }
.u-cmp-share { font-size: 10px; opacity: 0.6; }
.u-cmp-cellh { font-size: 10px; opacity: 0.6; background: none; padding: 3px 4px; }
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
await p.goto(`http://127.0.0.1:${args.port ?? 8795}/?mock${args.one ? "&one" : ""}`, { waitUntil: "networkidle" });
await p.waitForTimeout(1200);
await p.evaluate(() => (document.querySelector(".lim-open") as any)?.click());
await p.waitForSelector("#usageBody .u-body", { timeout: 15000 });
await p.addStyleTag({ content: FONT_CSS + MOCK_CSS });
await p.waitForTimeout(700);
if (tab) {
  await p.locator(`.tabs button:has-text("${tab}")`).first().click();
  await p.waitForTimeout(900);
}
if (span) {
  await p.locator(`.u-seg button:has-text("${span}")`).last().click();
  await p.waitForTimeout(900);
}
if (rt) {
  await p.selectOption("select.u-rt", rt);
  await p.waitForTimeout(900);
}
await p.locator("#usage").screenshot({ path: `${outDir}/${file}` });
console.log(JSON.stringify({ file, errs, text: await p.locator("#usageBody").innerText() }, null, 1));
await b.close();
