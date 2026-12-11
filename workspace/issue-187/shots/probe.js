import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const b = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const p = await b.newPage({ viewport: { width: 1200, height: 600 }, deviceScaleFactor: 2 });
await p.goto("file:///tmp/atomaton-workspace/shots/pat.html");
await p.evaluate(() => document.fonts.ready);
console.log(await p.evaluate(() => {
  const row = document.querySelectorAll(".todo-row.with-badges")[5];
  const rt = row.getBoundingClientRect();
  const r = (e) => { const x = e.getBoundingClientRect(); return { top: +(x.top - rt.top).toFixed(2), h: +x.height.toFixed(2) }; };
  const due = row.querySelector(".c-due");
  const d = row.querySelector(".due");
  const cs = getComputedStyle(due), ds = getComputedStyle(d);
  return {
    row: r(row),
    cDue: r(due), dueChip: r(d),
    cDueStyle: { alignSelf: cs.alignSelf, lineHeight: cs.lineHeight, fontSize: cs.fontSize, display: cs.display },
    dueStyle: { verticalAlign: ds.verticalAlign, lineHeight: ds.lineHeight, fontSize: ds.fontSize, display: ds.display, padding: ds.padding },
    pj: r(row.querySelector(".c-pj")), pjTag: r(row.querySelector(".c-pj > .tag")),
    mark: r(row.querySelector(".mark-badge")),
  };
}));
await b.close();
