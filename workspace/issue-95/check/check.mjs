import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 760, height: 900 } });
await page.goto("file:///tmp/atomaton-workspace/check/page.html");
await page.waitForLoadState("load");
const read = () => page.evaluate(() => {
  const cs = (sel, prop) => { const e = document.querySelector(sel); return e ? getComputedStyle(e)[prop] : null; };
  const svgPath = document.querySelector("svg .desc-strong");
  const box = (sel) => { const e = document.querySelector(sel); const r = e?.getBoundingClientRect(); return r ? [Math.round(r.width), Math.round(r.height)] : null; };
  return {
    theme: document.documentElement.dataset.theme,
    title: document.title,
    em: cs(".desc-em", "color"),
    note: cs(".desc-note", "color"),
    ok: cs(".desc-ok", "color"),
    muted: cs(".desc-muted", "color"),
    tagOkBg: cs(".desc-tag.desc-ok", "backgroundColor"),
    svgStroke: svgPath ? getComputedStyle(svgPath).stroke : null,
    svgColor: cs(".desc-fig", "color"),
    sayBorder: cs(".desc-say", "borderLeftColor"),
    arrow: document.querySelector(".desc-step + .desc-step") ? getComputedStyle(document.querySelector(".desc-step + .desc-step"), "::before").content : null,
    tagText: document.querySelector(".desc-tag:not([class*='desc-'])")?.textContent ?? null,
    script: document.querySelectorAll("script").length,
    img: document.querySelectorAll("img").length,
    badAttrs: document.querySelectorAll("[style], [onclick], [onerror], [fill], [stroke]").length,
    idA: !!document.querySelector("#a"),
    box: box("#d"),
    svgBox: box("svg"),
  };
});
const light = await read();
await page.screenshot({ path: "/tmp/atomaton-workspace/check/light.png", fullPage: true });
await page.evaluate(() => (document.documentElement.dataset.theme = "dark"));
const dark = await read();
await page.screenshot({ path: "/tmp/atomaton-workspace/check/dark.png", fullPage: true });
await page.evaluate(() => (document.documentElement.dataset.theme = "light"));
console.log(JSON.stringify({ light, dark, changed: Object.fromEntries(Object.keys(light).filter((k) => JSON.stringify(light[k]) !== JSON.stringify(dark[k])).map((k) => [k, [light[k], dark[k]]])) }, null, 1));
await browser.close();
