import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 600, height: 400 }, deviceScaleFactor: 8 });
await page.goto("file:///tmp/atomaton-workspace/shots/list.html");
await page.addStyleTag({ content: `
  body { background: #fff; padding: 10px; }
  #exp { display: flex; gap: 14px; align-items: center; }
` });
await page.evaluate(() => {
  const host = document.createElement("div");
  host.id = "exp";
  const mk = (cls, val) => {
    const s = document.createElement("select");
    s.className = "sel-pri " + cls;
    s.style.cssText = `--pri-p:${val};--pri-h:30`;
    for (const v of [0,10,50,90,100]) { const o = document.createElement("option"); o.value = v; o.textContent = v; s.append(o); }
    s.value = String(val);
    return s;
  };
  host.append(mk("v0", 90), mk("v1", 90), mk("v2", 90), mk("v3", 90));
  document.body.prepend(host);
});
await page.addStyleTag({ content: `
  .sel-pri.v1 { text-align-last: center; }
  .sel-pri.v2 { padding: 0 0 0 0; text-indent: 0; line-height: 28px; }
  .sel-pri.v3 { width: auto; min-width: 28px; padding: 0 3px; }
` });
await page.locator("#exp").screenshot({ path: "exp-sel.png" });
await browser.close();
