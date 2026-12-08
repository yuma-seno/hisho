import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.js";
const b = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const p = await b.newPage();
await p.setContent(`<body style="font-family: inherit"><span id="a" style="font-size:13px">パスをコピー</span><span id="b" style="font-size:13px">abcdef</span><button id="c" class="btn sm" style="font-size:13px;padding:5px 11px">パスをコピー</button>`);
await p.addStyleTag({ path: "/home/runner/work/hisho/hisho/engine/public/style.css" });
console.log(await p.evaluate(() => ({
  jp6: document.getElementById("a").getBoundingClientRect().width,
  latin6: document.getElementById("b").getBoundingClientRect().width,
  btn: document.getElementById("c").getBoundingClientRect().width,
  family: getComputedStyle(document.body).fontFamily,
})));
await b.close();
