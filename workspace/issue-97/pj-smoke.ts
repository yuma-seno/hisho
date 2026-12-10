// #97 の集約での headless 確認。engine/public を配り、/ws で偽の sessions を送り、
// 画面（一覧・会話）の動きを chromium で確かめる。使い方: bun run /tmp/atomaton-workspace/pj-smoke.ts
import { serve } from "bun";
import { join, extname } from "node:path";
import { readFile } from "node:fs/promises";
import { chromium } from "playwright-core";

const ROOT = "/home/runner/work/hisho/hisho/engine/public";
const inbox: unknown[] = [];

const MIME: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".json": "application/json" };

const agent = (name: string, label: string, pj?: string, act = "idle", last = "") => ({
  name, label, ...(pj ? { pj } : {}), purpose: `${label} の目的`, model: "", modelLabel: "", effort: "", effortLabel: "",
  sessionId: "", phase: "closed", activity: act, pending: 0, lastTs: last || new Date().toISOString(), last: null, tasks: [], defError: "",
});

const now = new Date().toISOString();
const old = new Date(Date.now() - 72 * 3600_000).toISOString();
const SESSIONS = {
  type: "sessions",
  ver: "0.4.0",
  agents: [
    agent("secretary", "秘書"),
    agent("a1", "経費の係", "経費精算", "idle", now),
    agent("a2", "採用の係", "採用", "idle", now),
    agent("a3", "PJなしの係", undefined, "idle", old),
  ],
  retired: [],
  saveError: "",
  push: { key: "", devices: 0 },
  usage: null,
  work: { on: true, since: now },
  pause: {},
};

const server = serve({
  port: 0,
  async fetch(req, srv) {
    const url = new URL(req.url);
    if (url.pathname === "/ws" && srv.upgrade(req)) return undefined;
    let p = url.pathname === "/" ? "/index.html" : url.pathname;
    try {
      const file = await readFile(join(ROOT, p));
      return new Response(file, { headers: { "content-type": MIME[extname(p)] ?? "application/octet-stream" } });
    } catch {
      return new Response("no", { status: 404 });
    }
  },
  websocket: {
    open(ws) {
      ws.send(JSON.stringify(SESSIONS));
    },
    message(ws, raw) {
      const m = JSON.parse(raw as string);
      inbox.push(m);
      // 会話の画面が頼む履歴は、空で返す（エラーを出さないため）
      if (m.type === "view") ws.send(JSON.stringify({ type: "history", agent: m.agent, start: 0, items: [], total: 0 }));
      if (m.type === "range") ws.send(JSON.stringify({ type: "range", agent: m.agent, start: 0, items: [], total: 0, dir: m.dir }));
      if (m.type === "desk") ws.send(JSON.stringify({ type: "desk", turns: [], turnNames: {}, turnNow: {}, badDue: [], todos: [], next: null, changes: [], steps: {}, works: [], todoChat: {}, chatLast: "", chatRead: "" }));
    },
  },
});

const wsUrl = `ws://localhost:${server.port}/ws`;
console.log("port", server.port);

const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
page.setDefaultTimeout(8000);
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });

await page.goto(`http://localhost:${server.port}/#/agents`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1500);

// 1. 一覧が PJ ごとの畳みに分かれる
const sums = await page.locator("summary.lane-h span").allTextContents();
console.log("summaries:", JSON.stringify(sums));
const rows = await page.locator(".ag-row .tag.pj").allTextContents();
console.log("row pj tags:", JSON.stringify(rows));
const rowCount = await page.locator(".ag-row").count();
const sample = rowCount ? await page.locator(".ag-row").nth(1).evaluate((el) => el.outerHTML.slice(0, 600)) : "(no rows)";
console.log("ag-row count:", rowCount, "sample:", sample);
const secs = await page.locator(".ag-sec").count();
console.log("ag-sec count:", secs);

// 「経費精算」の畳みを閉じる → localStorage に覚える
const keihin = page.locator("summary.lane-h", { hasText: "経費精算" }).first();
await keihin.click();
await page.waitForTimeout(300);
const folded = await page.evaluate(() => localStorage.getItem("ws.fold"));
console.log("fold after close:", folded);

// 2. 会話の画面で PJ を付け替える
await page.goto(`http://localhost:${server.port}/#/agents/a1`, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(1200);
const moreBtn = page.locator("#head button[title='その他'], #head .menu-wrap button").first();
await moreBtn.click();
await page.waitForTimeout(300);
const item = page.locator("#head [role=menuitem]", { hasText: "PJ を付け替える" }).first();
await item.click();
await page.waitForTimeout(300);
const input = page.locator(".pj-input");
console.log("pj input visible:", await input.isVisible(), "value:", await input.inputValue());
await input.fill("採用");
await page.locator(".pj-form button", { hasText: "付け替える" }).first().click();
await page.waitForTimeout(500);

// 3. 空で外す
await moreBtn.click();
await page.locator("#head [role=menuitem]", { hasText: "PJ を付け替える" }).first().click();
await input.fill("");
await page.locator(".pj-form button", { hasText: "付け替える" }).first().click();
await page.waitForTimeout(500);

console.log("received:", JSON.stringify(inbox.filter((m: any) => m.type === "pjSet")));
console.log("page errors:", JSON.stringify(errors));
await browser.close();
server.stop(true);
process.exit(0);
