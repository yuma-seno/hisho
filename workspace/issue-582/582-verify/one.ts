import { chromium, devices } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const pub = "/home/runner/work/hisho/hisho/engine/public";
const srv = Bun.serve({ port: 0, async fetch(r) { const p = new URL(r.url).pathname; const f = Bun.file(p === "/" ? "harness.html" : pub + p); return (await f.exists()) ? new Response(f) : new Response("", { status: 404 }); } });
const url = "http://localhost:" + srv.port;
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
const errors: string[] = [];
const open = async (ctx) => { const page = await ctx.newPage(); page.on("pageerror", (e) => errors.push(e.stack ?? e.message)); page.on("console", (m) => m.type() === "error" && errors.push(m.text())); await page.goto(url); await page.waitForSelector(".fl-box", { timeout: 5000 }).catch((e) => { console.log("ERR", errors); throw e; }); return page; };
const boxes = (p) => p.$$eval(".fl-box", (e) => e.map((x) => x.dataset.id).sort().join(","));
const state = (p) => p.evaluate(() => ({ t: (document.querySelector(".fl-canvas") as any).style.transform, btn: document.querySelector('[data-act="fit"]')!.textContent, stored: localStorage.getItem("flow.zoom") ?? localStorage.getItem("hisho.flow.zoom"), page: visualViewport!.scale, dpr: devicePixelRatio, w: innerWidth }));
const settle = (p) => p.waitForTimeout(600);

// PC
const ctx = await browser.newContext({ ...devices["Pixel 7"] });
const p = await open(ctx); await settle(p);
const cdp = await ctx.newCDPSession(p);
const info = () => p.$eval(".fl-scroll", (e) => { const r = e.getBoundingClientRect(); return { l: e.scrollLeft, t: e.scrollTop, sw: e.scrollWidth, cw: e.clientWidth, sh: e.scrollHeight, ch: e.clientHeight, top: r.top, bottom: r.bottom, hit: document.elementFromPoint(200, r.top + r.height / 2)?.className, ta: getComputedStyle(e).touchAction }; });
console.log(await info());
const i = await info(); const y = (i.top + i.bottom) / 2;
const touch = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
const swipe = async (dx, dy) => { await touch("touchStart", [[250, y]]); for (let k = 1; k <= 15; k++) { await touch("touchMove", [[250 + (dx * k) / 15, y + (dy * k) / 15]]); await p.waitForTimeout(16); } await touch("touchEnd", []); await settle(p); };
await swipe(-150, 0); console.log("swipe left", await info());
await p.$eval(".fl-scroll", (e) => { (e as HTMLElement).style.height = "120px"; (e as HTMLElement).style.flex = "none"; e.scrollTo(0, 0); });
const y2 = (await info()).top + 90;
await touch("touchStart", [[200, y2]]); for (let k = 1; k <= 15; k++) { await touch("touchMove", [[200, y2 - 5 * k]]); await p.waitForTimeout(16); } await touch("touchEnd", []); await settle(p);
console.log("swipe up", await info());
await browser.close(); srv.stop();
