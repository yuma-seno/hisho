import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const b = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const p = await b.newPage({ viewport: { width: 1200, height: 600 }, deviceScaleFactor: 2 });
await p.goto("file:///tmp/atomaton-workspace/shots/pat.html");
await p.evaluate(() => document.fonts.ready);
console.log(await p.evaluate(() => {
  const out = {};
  const row = document.querySelectorAll(".todo-row.with-badges")[0];
  const wt = row.querySelector(".c-wt > .tag");
  const r = wt.getBoundingClientRect();
  const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  out.weightHit = hit.className + " title=" + (hit.getAttribute("title") ?? "");
  const ring = row.querySelector(".sel-pri");
  const rr = ring.getBoundingClientRect();
  const rhit = document.elementFromPoint(rr.left + rr.width / 2, rr.top + rr.height / 2);
  out.ringHit = rhit.tagName + " " + rhit.className;
  const id = row.querySelector(".tag-id"), ir = id.getBoundingClientRect();
  out.idHit = document.elementFromPoint(ir.left + 2, ir.top + 4).className;
  // 行のどこかを押すと開く（リンクが重なっている）
  const t = row.querySelector(".todo-row-title"), tr = t.getBoundingClientRect();
  out.titleHit = document.elementFromPoint(tr.left + 3, tr.top + 3).className;
  return out;
}));
await b.close();
