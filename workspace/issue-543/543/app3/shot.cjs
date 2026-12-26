const { chromium } = require("/home/runner/work/hisho/hisho/node_modules/playwright-core");
const fs = require("fs");
const F = "/tmp/fdes/node_modules/@fontsource/noto-sans-jp";
const css = [400, 700].map((w) => fs.readFileSync(`${F}/${w}.css`, "utf8").replace(/url\(\.\/files\//g, "url(/__font/")).join("") + ':root{--font:"Noto Sans JP",sans-serif!important}';
(async () => {
  const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
  const p = await b.newPage({ viewport: { width: 1600, height: 960 } });
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  await p.route("**/__font/*", (r) => r.fulfill({ body: fs.readFileSync(`${F}/files/${r.request().url().split("/").pop()}`), contentType: "font/woff2" }));
  await p.goto("http://127.0.0.1:8791/#/flow");
  await p.addStyleTag({ content: css }); await p.waitForTimeout(2500);
  const shot = async (n) => { await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1100); await p.screenshot({ path: `/tmp/fdes/${n}.png` }); console.log(n, JSON.stringify([await p.locator(".fl-pos").allInnerTexts(), await p.locator(".fl-side:visible h2").allInnerTexts(), await p.locator(".fl-box").count()])); };
  await shot("s1-default"); console.log(errs);
  await p.click('.fl-box[data-id="a2"]'); await shot("s2-node");
  await p.click('.fl-stab[data-side=links]'); await shot("s3-links");
  await p.click('.fl-stab[data-side=chat]'); await p.fill('.fl-side textarea', '立ち会いを1回にできる？'); await p.click('[data-act=send]'); await shot("s4-chat");
  await p.click('.fl-stab[data-side=info]'); await p.click('.fl-box[data-id="ord"] > .fl-head .fl-title'); await shot("s5-parent");
  await p.click('.fl-box[data-id="adj"] > .fl-top .fl-title'); await shot("s6-openparent");
  await p.click('[data-act=close]'); await p.click('[data-act=openAll]'); await shot("s7-open");
  const ids = await p.$$eval('.fl-box', (e) => e.map((x) => x.dataset.id)); const bad = [];
  for (const id of ids) {
    await p.$eval(`.fl-box[data-id="${id}"]`, (e) => e.click()); await p.waitForTimeout(150);
    const t = await p.locator(`.fl-box[data-id="${id}"] .fl-title`).first().innerText();
    for (const k of ["info", "links", "chat"]) { await p.click(`.fl-stab[data-side=${k}]`); if ((await p.locator('.fl-side h2').innerText()) !== t || !(await p.locator('.fl-side-b').innerText()).trim() && k !== "chat") bad.push([id, k]); }
  }
  console.log("nodes", ids.length, "bad", JSON.stringify(bad));
  await p.click('[data-act=closeAll]'); await p.click('.fl-tab[data-tab=list]'); await shot("s8-list");
  await p.click('.fl-q.on [data-go]'); await shot("s9-jump");
  await p.setViewportSize({ width: 1280, height: 800 }); await shot("s10-1280");
  await p.setViewportSize({ width: 390, height: 844 }); await shot("s11-mobile");
  console.log(errs);
  await b.close();
})();
