import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const b = await chromium.launch({ executablePath: "/usr/bin/chromium", headless: true, args: ["--hide-scrollbars"] });
const dump = (html: string) => {
  const p = document.querySelectorAll("body, body *");
  return [...p].map((e) => ({ tag: e.tagName, top: Math.round(e.getBoundingClientRect().top), bottom: Math.round(e.getBoundingClientRect().bottom), h: Math.round(e.getBoundingClientRect().height) }));
};
for (const html of [`<meta charset=utf-8><style>body{margin:0;font:24px sans-serif}h1{font-size:64px;margin:0;padding:40px}</style><h1>案A</h1><p style="padding:0 40px">本文</p>`,
                    `<!doctype html><meta charset=utf-8><style>body{margin:0;font:24px sans-serif}h1{font-size:64px;margin:0;padding:40px}</style><h1>案A</h1><p style="padding:0 40px">本文</p>`]) {
  const p = await b.newPage({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 1 });
  await p.goto("data:text/html;charset=utf-8," + encodeURIComponent(html));
  console.log(JSON.stringify(await p.evaluate(dump)));
  console.log("mode", await p.evaluate(() => document.compatMode));
  await p.close();
}
await b.close();
