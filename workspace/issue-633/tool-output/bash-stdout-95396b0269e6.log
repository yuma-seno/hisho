import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const root = "/home/runner/work/hisho/hisho/engine/public";
const server = Bun.serve({ port: 0, fetch(req) {
  let p = new URL(req.url).pathname; if (p === "/") p = "/index.html";
  const f = Bun.file(root + p); return new Response(f); } });
const base = `http://localhost:${server.port}/`;
const node = (id, title, extra = {}) => ({ id, title, after: [], priority: 0, ...extra });
const desk = { type: "desk", tops: ["n1"], answers: [], todoChat: {}, mark: {}, badDue: [], chatLast: "m60", chatRead: "m60", chatUnread: 0,
  nodes: [node("n1", "PJ"), node("t2", "確認してほしい件", { in: "n1", kind: "check", note: "詳しくは t3 を参照" }), node("t3", "次の確認", { in: "n1", kind: "do" })] };
const msgs = Array.from({ length: 60 }, (_, i) => ({ id: `m${i + 1}`, ts: new Date(Date.UTC(2027,0,1,0,i)).toISOString(), by: i % 2 ? "user" : "secretary", text: i === 20 ? "この件は t2 です" : `メッセージ ${i + 1}\n\n本文の行`, todos: [] }));
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
for (const [name, vp] of [["pc", { width: 1280, height: 800 }], ["sp", { width: 390, height: 800 }]]) {
  const page = await browser.newPage({ viewport: vp, serviceWorkers: "block" });
  page.on("pageerror", (e) => console.log("ERR", e.message));
  await page.addInitScript(({ desk, msgs }) => {
    window.sent = [];
    window.WebSocket = class { constructor() { this.readyState = 0; window.ws = this; setTimeout(() => { this.readyState = 1; this.onopen?.({}); this.emit({ type: "sessions", agents: [], retired: [], runtimes: [] }); this.emit(desk); }, 30); }
      emit(m) { this.onmessage?.({ data: JSON.stringify(m) }); }
      send(s) { const m = JSON.parse(s); window.sent.push(m);
        if (m.type === "todoOpen") setTimeout(() => this.emit({ type: "todoDetail", id: m.id, node: desk.nodes.find((n) => n.id === m.id), messages: [] }), 10);
        if (m.type.startsWith("chat") && m.type !== "chatRead") setTimeout(() => this.emit({ type: "chat", messages: msgs, items: msgs, hasMore: false, before: m.before }), 10);
      }
      close() {} addEventListener() {} };
  }, { desk, msgs });
  const state = (label) => page.evaluate((label) => JSON.stringify({ label, url: location.hash, len: history.length, tab: document.querySelector(".fl-tab.on")?.textContent, detail: document.querySelector(".fl-side:not([hidden]) h2")?.textContent ?? null }), label).then((s) => console.log(name, s));
  const wait = () => page.waitForTimeout(500);
  await page.goto(base + "#/flow"); await wait();
  await page.click('[data-tab="list"].fl-tab'); await wait(); await state("list tab");
  await page.click('.fl-q[data-sel="t2"] b'); await wait(); await state("select t2 in list");
  await page.goBack(); await wait(); await state("back");
  await page.goto(base + "#/yours"); await wait();
  await page.click('.fl-q[data-sel="t3"] b'); await wait(); await state("yours: select t3");
  const ref = page.locator(".fl-side a[href^='#/flow/']").first(); console.log("refs in detail", await ref.count());
  await page.goto(base + "#/chat"); await wait(); await page.waitForTimeout(800);
  const log = () => page.evaluate(() => { const e = [...document.querySelectorAll("#view *")].find((e) => e.scrollHeight > e.clientHeight + 100 && /auto|scroll/.test(getComputedStyle(e).overflowY)); return e ? Math.round(e.scrollTop) + "/" + Math.round(e.scrollHeight - e.clientHeight) : null; });
  console.log(name, "sent", await page.evaluate(() => window.sent.map((m) => m.type).join(",")), "links", await page.locator("#view a[href='#/flow/t2']").count(), "scroll", await log());
  if (await page.locator("#view a[href='#/flow/t2']").count()) {
    await page.locator("#view a[href='#/flow/t2']").first().scrollIntoViewIfNeeded(); await wait(); console.log(name, "before tap", await log());
    await page.locator("#view a[href='#/flow/t2']").first().click(); await wait(); await state("chat->t2");
    await page.goBack(); await wait(); await state("back"); console.log(name, "after back", await log());
    await page.locator("#view a[href='#/flow/t2']").first().click(); await wait(); await page.locator(".fl-side [data-act=close]").first().click(); await wait(); await state("chat->t2->×");
  }
  await page.close();
}
await browser.close(); server.stop();
