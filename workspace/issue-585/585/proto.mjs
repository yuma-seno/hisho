import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const b = await chromium.launch({ channel: "chrome", args: ["--no-sandbox"] });
const variants = {
  now: {},
  a: { css: `.fl-side{position:fixed!important;inset:0;height:auto!important;z-index:100;border:0!important;padding:0 16px!important}
    .fl-x{left:-6px!important;right:auto!important;top:8px!important;width:auto!important;padding:0 10px!important;font-size:14px!important;color:var(--accent)!important}
    .fl-crumb{margin-top:40px}`, js: () => { document.querySelector(".fl-x").textContent = (location.hash.startsWith("#/yours") ? "‹ 一覧に戻る" : "‹ 図に戻る"); } },
  b: { css: `.fl-side{position:fixed!important;left:0;right:0;bottom:0;top:64px;height:auto!important;z-index:100;border:0!important;border-radius:18px 18px 0 0;box-shadow:0 -6px 24px rgba(0,0,0,.25);padding:14px 16px 0!important}
    .fl-side::before{content:"";position:absolute;top:7px;left:50%;margin-left:-22px;width:44px;height:5px;border-radius:3px;background:#c4c4cc}
    .proto-dim{position:fixed;inset:0;background:rgba(20,20,30,.42);z-index:99}`, js: () => { const d = document.createElement("div"); d.className = "proto-dim"; document.querySelector(".fl-side").before(d); } },
  c: { css: `.fl-main>:not(.fl-side):not(.proto-seg){display:none!important}
    .fl-side{height:auto!important;flex:1 1 0!important;min-height:0;border:0!important;padding:0 16px!important}
    .fl-x{display:none!important}
    .proto-seg{display:flex;gap:4px;margin:6px 12px;padding:3px;border-radius:10px;background:var(--line-2);flex:none}
    .proto-seg span{flex:1;text-align:center;padding:7px 4px;border-radius:8px;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .proto-seg .on{background:var(--surface);font-weight:700}`, js: () => { const d = document.createElement("div"); d.className = "proto-seg"; d.innerHTML = "<span>" + (location.hash.startsWith("#/yours") ? "一覧" : "図") + "</span><span class='on'>詳細：締め日を決める</span>"; document.querySelector(".fl-side").before(d); } },
};
for (const [name, v] of Object.entries(variants)) {
  for (const route of ["yours"]) {
    const p = await b.newPage({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await p.goto(`http://127.0.0.1:8790/#/${route}`, { waitUntil: "networkidle" });
    await p.waitForTimeout(1000);
    const target = null;
    // あなたの番は開くと先頭の詳細が自動で出る
    await p.waitForSelector(".fl-side:not([hidden]) .fl-form, .fl-side:not([hidden]) h3");
    await p.waitForTimeout(700);
    if (v.css) await p.addStyleTag({ content: v.css });
    if (v.js) await p.evaluate(v.js);
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${name}-${route}-1.png` });
    const m = await p.evaluate(() => { const s = document.querySelector(".fl-side-b"); const r = s.getBoundingClientRect(); const f = s.querySelector("form, .fl-form"); if (f) f.scrollIntoView({ block: "center" }); else s.scrollTop = 500; return { h: r.height, sideH: document.querySelector(".fl-side").getBoundingClientRect().height }; });
    console.log(name, route, m);
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${name}-${route}-2.png` });
    await p.close();
  }
}
await b.close();
