import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const b = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const p = await b.newPage({ viewport: { width: 1200, height: 900 }, deviceScaleFactor: 2 });
await p.goto("file:///tmp/atomaton-workspace/shots/pat2.html");
await p.evaluate(() => document.fonts.ready);
const out = await p.evaluate(() => {
  const pick = (x, y) => {
    const e = document.elementFromPoint(x, y);
    return e ? `${e.tagName.toLowerCase()}.${e.className}` : "none";
  };
  const r = {};
  const rows = [...document.querySelectorAll("#todos .todo-row")];
  r.todo = rows.map((row) => {
    const o = { id: row.querySelector(".tag-id")?.textContent, cells: {} };
    const ring = row.querySelector(".c-pri > *");
    const tit = row.querySelector(".todo-row-title");
    if (!tit) { o.noTitle = row.outerHTML.slice(0, 120); return o; }
    const t = tit.getBoundingClientRect();
    o.title = { x: Math.round(t.left), w: Math.round(t.width) };
    if (ring) {
      const rr = ring.getBoundingClientRect();
      o.ring = { x: +rr.left.toFixed(1), w: +rr.width.toFixed(1), top: +rr.top.toFixed(1) };
      const hit = document.elementFromPoint(rr.left + rr.width / 2, rr.top + rr.height / 2);
      o.ringHit = hit ? `${hit.tagName.toLowerCase()}.${hit.className}` : "none";
    }
    const due = row.querySelector(".c-due");
    if (due) {
      const dr = due.getBoundingClientRect();
      const chip = due.querySelector(".due");
      if (!chip) return o;
      const cr = chip.getBoundingClientRect();
      o.dueCell = { x: +dr.left.toFixed(1), w: +dr.width.toFixed(1) };
      o.hitOnDueChip = pick(cr.left + cr.width / 2, cr.top + cr.height / 2);
      o.hitRightOfDueChip = pick(cr.right + 8, cr.top + cr.height / 2); // 欄の空き（札の右）
      o.hitBelowDueChip = pick(dr.left + 4, dr.bottom - 2);
    }
    const wt = row.querySelector(".c-wt > .tag");
    if (wt) {
      const wr = wt.getBoundingClientRect();
      const hit = document.elementFromPoint(wr.left + wr.width / 2, wr.top + wr.height / 2);
      o.wtHit = hit ? `${hit.tagName.toLowerCase()}.${hit.className}` : "none";
      o.wtTitle = hit?.getAttribute("title") ?? "";
    }
    return o;
  });
  // 作業のタブの行（.with-badges でない）：重さの有無でリングの位置がどうなるか
  r.works = [...document.querySelectorAll("#works .todo-row")].map((row) => {
    const cell = row.querySelector(".c-pri").getBoundingClientRect();
    const rEl = row.querySelector(".c-pri > *:last-child"); if (!rEl) return { id: row.querySelector(".tag-id")?.textContent, err: "no ring" };
    const ring = rEl.getBoundingClientRect();
    return { id: row.querySelector(".tag-id")?.textContent, hasWeight: !!row.querySelector(".c-wt, .c-pri > .tag"), cellX: +cell.left.toFixed(1), cellW: +cell.width.toFixed(1), ringX: +ring.left.toFixed(1), ringW: +ring.width.toFixed(1) };
  });
  return r;
});
console.log(JSON.stringify(out, null, 1));
await b.close();
