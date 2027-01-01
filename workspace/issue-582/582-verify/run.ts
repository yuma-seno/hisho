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
let ctx = await browser.newContext({ viewport: { width: 1200, height: 700 } });
let p = await open(ctx); await settle(p);
console.log("default ON", await p.isChecked(".fl-hide-done input"), await boxes(p), await p.textContent(".fl-filter summary"));
await p.screenshot({ path: "on.png" });
await p.click(".fl-hide-done"); await settle(p);
console.log("OFF", await boxes(p), await p.textContent(".fl-filter summary"));
await p.screenshot({ path: "off.png" });
await p.reload(); await p.waitForSelector(".fl-box"); await settle(p);
console.log("OFF after reload", await p.isChecked(".fl-hide-done input"), await boxes(p));
await p.click(".fl-hide-done"); await settle(p);
await p.evaluate(() => (window as any).nav("x")); await settle(p);
console.log("reveal x", await boxes(p));
await p.click('.fl-box[data-id="y"]'); await settle(p);
console.log("click y", await boxes(p));
// ctrl+wheel: マウスの位置の図の点が動かないか
const at = await p.locator('.fl-box[data-id="u"]').boundingBox();
const m = { x: at!.x + 5, y: at!.y + 5 };
await p.mouse.move(m.x, m.y);
console.log("before", await state(p), at);
await p.keyboard.down("Control");
for (let i = 0; i < 20; i++) await p.mouse.wheel(0, -1);
await settle(p); console.log("ctrl+wheel 20 x -1", await state(p), await p.locator('.fl-box[data-id="u"]').boundingBox());
await p.mouse.wheel(0, -100); await settle(p); console.log("one notch in", await state(p));
await p.mouse.wheel(0, 100); await p.mouse.wheel(0, 100); await p.mouse.wheel(0, 100); await settle(p); console.log("three notches out", await state(p));
await p.keyboard.up("Control");
await p.click('[data-act="in"]'); await settle(p); console.log("button +", await state(p));
await p.keyboard.down("Control"); await p.mouse.move(m.x, m.y); await p.mouse.wheel(0, -10); await settle(p); console.log("then wheel -10", await state(p)); await p.keyboard.up("Control");
await p.setViewportSize({ width: 1200, height: 260 }); await settle(p);
const top = () => p.$eval(".fl-scroll", (e) => e.scrollTop);
const t0 = await top(); await p.mouse.move(400, 180); await p.mouse.wheel(0, 100); await settle(p);
console.log("plain wheel scroll", t0, "->", await top(), await state(p));
await ctx.close();

// touch (CDP pinch)
ctx = await browser.newContext({ ...devices["Pixel 7"] });
p = await open(ctx); await settle(p);
const cdp = await ctx.newCDPSession(p);
const touch = (type, pts) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
const pinch = async (from, to) => { await touch("touchStart", [[200 - from, 450], [200 + from, 450]]); for (let i = 1; i <= 10; i++) { const d = from + ((to - from) * i) / 10; await touch("touchMove", [[200 - d, 450], [200 + d, 450]]); } await touch("touchEnd", []); await settle(p); };
console.log("touch before", await state(p));
await pinch(120, 60); console.log("pinch in", await state(p));
await pinch(50, 75); console.log("pinch out", await state(p));
await p.tap('[data-act="in"]'); await settle(p); console.log("button +", await state(p));
await pinch(100, 90); console.log("pinch again", await state(p));
const sl = () => p.$eval(".fl-scroll", (e) => [e.scrollLeft, e.scrollWidth, e.clientWidth]);
const s0 = await sl();
await cdp.send("Input.synthesizeScrollGesture", { x: 300, y: 450, xDistance: -150, gestureSourceType: "touch" }); await settle(p);
console.log("one finger", s0, "->", await sl());
await p.screenshot({ path: "touch.png" });
// ブラウザ自身のピンチ（図の上）
await cdp.send("Input.synthesizePinchGesture", { x: 200, y: 450, scaleFactor: 1.5, gestureSourceType: "touch" }); await settle(p);
console.log("synthesized pinch", await state(p));
console.log("errors", errors);
await browser.close(); srv.stop();
