import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const root = "/home/runner/work/hisho/hisho/engine/public";
const server = Bun.serve({ port: 0, fetch(req) {
  let p = new URL(req.url).pathname; if (p === "/") p = "/index.html";
  const f = Bun.file(root + p); return new Response(f); } });
const base = `http://localhost:${server.port}/`;
import { execFileSync } from "node:child_process";
const node = (id, title, extra = {}) => ({ id, title, after: [], priority: 0, ...extra });
const desk = { type: "desk", tops: ["n1"], answers: [], todoChat: {}, mark: {}, badDue: [], chatLast: null, chatRead: null, chatUnread: 0, nodes: [node("n1", "PJ"), node("t2", "確認", { in: "n1", kind: "check" })] };
const other = Bun.serve({ port: 0, fetch: () => new Response("<title>other</title>before", { headers: { "content-type": "text/html" } }) });
for (const clicked of [false, true]) {
  const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", headless: false, args: ["--window-position=0,0"] });
  const context = await browser.newContext({ viewport: null, serviceWorkers: "block" });
  const page = await context.newPage();
  await page.addInitScript((desk) => { window.WebSocket = class { constructor() { setTimeout(() => { this.readyState = 1; this.onopen?.({}); this.onmessage?.({ data: JSON.stringify({ type: "sessions", agents: [], retired: [], runtimes: [] }) }); this.onmessage?.({ data: JSON.stringify(desk) }); }, 20); } send() {} close() {} }; }, desk);
  await page.goto(`http://127.0.0.1:${other.port}/`);
  await page.goto(base + "#/flow/t2");
  await new Promise((r) => setTimeout(r, 1500));
  if (clicked) { await page.mouse.click(5, 300); await new Promise((r) => setTimeout(r, 500)); }
  console.log("clicked", clicked, "before", page.url());
  for (let i = 1; i <= 2; i++) {
    execFileSync("python3", ["-I", "/tmp/atomaton-workspace/nav/realback/click.py", "23", "63"]);
    await new Promise((r) => setTimeout(r, 1200));
    console.log(" back", i, page.url());
  }
  await browser.close();
}
{ const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", headless: false, args: ["--window-position=0,0"] }); const page = await (await browser.newContext({ viewport: null })).newPage(); const ctl = Bun.serve({ port: 0, fetch: () => new Response("<script>setTimeout(()=>history.pushState({},\"\",\"#pushed\"),100)</script>", { headers: { "content-type": "text/html" } }) }); await page.goto(`http://127.0.0.1:${other.port}/`); await page.goto(`http://localhost:${ctl.port}/`); await new Promise((r) => setTimeout(r, 1000)); console.log("control before", page.url()); execFileSync("python3", ["-I", "/tmp/atomaton-workspace/nav/realback/click.py", "23", "63"]); await new Promise((r) => setTimeout(r, 1200)); console.log(" control back", page.url()); await browser.close(); ctl.stop(true); }
server.stop(true); other.stop(true);
