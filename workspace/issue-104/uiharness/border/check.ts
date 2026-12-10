import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const b = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const p = await (await b.newContext({ viewport: { width: 500, height: 200 }, deviceScaleFactor: 3 })).newPage();
await p.goto("file:///tmp/atomaton-workspace/uiharness/border/page.html");
const r = await p.evaluate(() => {
  const st = (el: Element) => { const s = getComputedStyle(el); return { border: s.border, borderWidth: [s.borderTopWidth, s.borderRightWidth, s.borderBottomWidth, s.borderLeftWidth].join("/"), borderStyle: s.borderTopStyle, padding: s.padding, box: [Math.round(el.getBoundingClientRect().width), Math.round(el.getBoundingClientRect().height)] }; };
  return { mini: st(document.querySelector(".flag.mini")!), open: st(document.querySelector(".flag:not(.mini)")!) };
});
console.log(JSON.stringify(r, null, 2));
await p.screenshot({ path: "/tmp/atomaton-workspace/uiharness/border/chips.png" });
await b.close();
