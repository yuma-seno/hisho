import {chromium} from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
import {readFileSync} from "node:fs";
const css=readFileSync("/home/runner/work/hisho/hisho/engine/public/style.css","utf8");
const html=readFileSync("card.html","utf8");
const b=await chromium.launch({channel:"chrome"});
for (const [w,t] of [[360,"light"],[620,"dark"]]) {
  const p=await b.newPage({viewport:{width:w,height:800}});
  await p.setContent(`<html data-theme="${t}"><style>${css}</style><body style="overflow:auto;height:auto;background:var(--bg);color:var(--text);padding:12px"><div class="desc card-desc">${html}</div>`);
  await p.evaluate(()=>document.querySelectorAll('[data-option="discount"]').forEach(e=>e.classList.add("on")));
  await p.screenshot({path:`shot-${w}.png`,fullPage:true});
}
await b.close();
