import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const b = await chromium.launch({ executablePath: "/usr/bin/chromium", headless: true, args: ["--hide-scrollbars"] });
const measure = async (html: string) => {
  const p = await b.newPage({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 1 });
  await p.goto("data:text/html;charset=utf-8," + encodeURIComponent(html));
  const r = await p.evaluate(() => ({
    de: document.documentElement.scrollHeight,
    bodyScroll: document.body.scrollHeight,
    bodyRect: Math.ceil(document.body.getBoundingClientRect().height),
    bodyOffset: document.body.offsetHeight,
  }));
  await p.close();
  return r;
};
const cases: [string, string][] = [
  ["plain", `<meta charset=utf-8><style>body{margin:0;font:24px sans-serif}h1{font-size:64px;margin:0;padding:40px}</style><h1>案A</h1><p style="padding:0 40px">本文</p>`],
  ["fixed675", `<meta charset=utf-8><style>body{margin:0}.page{width:1200px;height:675px;background:#0b3d91}</style><div class=page>中身</div>`],
  ["100vh", `<meta charset=utf-8><style>html,body{margin:0;height:100%}.page{height:100vh;background:#0b3d91}</style><div class=page>中身</div>`],
  ["tall", `<meta charset=utf-8><style>body{margin:0}p{margin:0 0 20px}</style>${"<p>行</p>".repeat(80)}`],
];
for (const [n, h] of cases) console.log(n, JSON.stringify(await measure(h)));
await b.close();
