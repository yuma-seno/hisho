import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
await page.goto("file:///tmp/atomaton-workspace/shots/list.html");
const w = await page.evaluate(() => {
  const host = document.createElement("div");
  host.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap";
  host.innerHTML = `<span class="due">期限 12/11（木）</span><span class="due due-now">期限 12/11（木）</span><span class="tag pj">基幹システムの入れ替え対応</span><span class="mark-badge answered">返信あり</span><span class="tag pri" style="--pri-p:100;--pri-h:0">100</span><span class="tag-id">t218</span><span class="tag weight w-heavy">重</span>`;
  document.body.append(host);
  return [...host.children].map((e) => `${e.className}: ${Math.ceil(e.getBoundingClientRect().width)}x${Math.ceil(e.getBoundingClientRect().height)}`);
});
console.log(w.join("\n"));
await browser.close();
