import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const b = await chromium.launch({ executablePath: "/usr/bin/chromium", headless: true, args: ["--hide-scrollbars"] });
const contentHeight = () => {
  let h = 0;
  for (const e of document.querySelectorAll("body, body *")) {
    const r = e.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) h = Math.max(h, r.bottom + window.scrollY);
  }
  return Math.ceil(h);
};
const run = async (html: string, width = 1200) => {
  const p = await b.newPage({ viewport: { width, height: 800 }, deviceScaleFactor: 1 });
  await p.goto("data:text/html;charset=utf-8," + encodeURIComponent(html));
  const h1 = await p.evaluate(contentHeight);
  await p.setViewportSize({ width, height: Math.max(1, h1) });
  await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => r(null))));
  const h2 = await p.evaluate(contentHeight);
  const png = await p.screenshot({ type: "png", fullPage: true });
  const size = { width: png.readUInt32BE(16), height: png.readUInt32BE(20) };
  await p.close();
  return { h1, h2, size };
};
const cases: [string, string][] = [
  ["plain", `<meta charset=utf-8><style>body{margin:0;font:24px sans-serif}h1{font-size:64px;margin:0;padding:40px}</style><h1>案A</h1><p style="padding:0 40px">本文</p>`],
  ["fixed675", `<meta charset=utf-8><style>body{margin:0}.page{width:1200px;height:675px;background:#0b3d91}</style><div class=page>中身</div>`],
  ["100vh", `<meta charset=utf-8><style>html,body{margin:0;height:100%}.page{height:100vh;background:#0b3d91}</style><div class=page>中身</div>`],
  ["tall", `<meta charset=utf-8><style>body{margin:0}p{margin:0 0 20px}</style>${"<p>行</p>".repeat(80)}`],
  ["UA margin", `<!doctype html><meta charset=utf-8><h1>題</h1><p>本文</p>`],
];
for (const [n, h] of cases) console.log(n, JSON.stringify(await run(h)));
await b.close();
