import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
const out = "/tmp/shots585/";
const url = (r) => `http://127.0.0.1:8790/#/${r}`;
const state = (p) => p.evaluate(() => { const s = document.querySelector(".fl-side"), c = document.querySelector(".fl-scrim"); return `side=${s.getClientRects().length > 0} scrim=${c.getClientRects().length > 0} sel=${document.querySelectorAll(".fl-box.sel,.fl-q.on").length} hash=${location.hash}`; });
const log = async (p, what) => (await p.waitForTimeout(700), console.log(what, "|", await state(p)));
const errors = [];
for (const [w, h] of [[390, 760], [360, 740], [1280, 800]]) {
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: w < 800 ? 2 : 1, hasTouch: w < 800 });
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(url("yours"), { waitUntil: "networkidle" }); await log(p, `${w} yours open`);
  await p.screenshot({ path: `${out}${w}-yours-list.png` });
  await p.click('.fl-q[data-sel="n1"] b'); await log(p, `${w} row tap`);
  await p.screenshot({ path: `${out}${w}-yours.png` });
  if (w < 800) {
    await p.mouse.click(w / 2, 20); await log(p, `${w} scrim tap`);
    await p.click('[data-go="n1"]'); await log(p, `${w} go`);
    await p.click('.fl-box[data-id="n1"]'); await log(p, `${w} box tap`);
    await p.screenshot({ path: `${out}${w}-flow.png` });
    await p.click('.fl-side [data-side="chat"]'); await log(p, `${w} chat tab`);
    await p.screenshot({ path: `${out}${w}-chat.png` });
    await p.setViewportSize({ width: w, height: 400 }); await log(p, `${w} short chat`);
    await p.screenshot({ path: `${out}${w}-short-chat.png` });
    await p.click('.fl-side [data-side="info"]'); await p.locator(".fl-form input").first().check(); await log(p, `${w} short info`);
    await p.screenshot({ path: `${out}${w}-short-info.png` });
    await p.setViewportSize({ width: w, height: h });
    await p.click(".fl-side .fl-check"); await log(p, `${w} toast`);
    console.log("toast on top", await p.evaluate(() => { const t = document.querySelector("#toast"), r = t.getBoundingClientRect(); return !t.hidden && t.contains(document.elementFromPoint(r.x + 8, r.y + r.height / 2)); }));
    await p.click("#toast button"); await p.waitForTimeout(700);
    await p.click('.fl-side a[href^="#/changes/"]'); await log(p, `${w} history`);
    await p.goBack(); await log(p, `${w} back`);
    await p.click(".fl-x"); await log(p, `${w} x`);
    await p.click('[data-act="next"]'); await log(p, `${w} next`);
    await p.click('.fl-tab[data-tab="list"]'); await log(p, `${w} tab list`);
    await p.click('.fl-tab[data-tab="flow"]'); await log(p, `${w} tab flow`);
    await p.goto(url("flow/n4")); await log(p, `${w} link`);
    await p.evaluate(() => (location.hash = "#/chat")); await p.waitForTimeout(700);
    console.log("chat scrim", await p.evaluate(() => [...document.querySelectorAll(".fl-scrim")].filter((e) => e.getClientRects().length).length));
  } else {
    await p.click('[data-go="n1"]'); await log(p, `${w} go`);
    await p.screenshot({ path: `${out}${w}-flow.png` });
    await p.click('.fl-tab[data-tab="list"]'); await log(p, `${w} tab list`);
  }
  await p.close();
}
console.log("errors", errors);
await b.close();
