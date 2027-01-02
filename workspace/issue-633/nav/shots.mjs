import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const root = "/home/runner/work/hisho/hisho/engine/public";
const server = Bun.serve({ port: 0, fetch(req) { let p = new URL(req.url).pathname; if (p === "/") p = "/index.html"; return new Response(Bun.file(root + p)); } });
const base = `http://localhost:${server.port}/`;
const node = (id, title, extra = {}) => ({ id, title, after: [], priority: 0, ...extra });
const desk = { type: "desk", tops: ["n1"], answers: [], todoChat: {}, mark: {}, badDue: [], chatLast: "m6", chatRead: "m6", chatUnread: 0, nodes: [node("n1", "引っ越しの準備", { in: undefined }), node("t2", "見積もりの内容を確認してほしい件（長めの題名を置いて折り返しを見る）", { in: "n1", kind: "check", note: "詳しくは t3 を参照" }), node("t3", "業者に電話する", { in: "n1", kind: "do" })] };
const msgs = Array.from({ length: 6 }, (_, i) => ({ id: `m${i + 1}`, ts: new Date(Date.UTC(2027, 0, 1, 0, i)).toISOString(), by: i % 2 ? "user" : "secretary", text: i === 4 ? "この件は t2 です" : `メッセージ ${i + 1}`, todos: [] }));
const talk = [{ kind: "user", id: "a1", text: "お願いします", ts: new Date().toISOString() }, { kind: "assistant", id: "a2", text: "t2 を進めています", ts: new Date().toISOString() }];
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium" });
for (const [name, width] of [["pc", 1280], ["sp", 390]]) {
  const page = await (await browser.newContext({ viewport: { width, height: 800 }, serviceWorkers: "block" })).newPage();
  page.on("pageerror", (e) => console.log("ERR", e.message));
  await page.addInitScript(({ desk, msgs, talk }) => {
    window.WebSocket = class { constructor() { setTimeout(() => { this.readyState = 1; this.onopen?.({}); this.emit({ type: "sessions", agents: [{ name: "worker", label: "作業係", purpose: "", pj: "" }], retired: [], runtimes: [] }); this.emit(desk); }, 20); }
      emit(m) { this.onmessage?.({ data: JSON.stringify(m) }); }
      send(s) { const m = JSON.parse(s); const r = (v) => setTimeout(() => this.emit(v), 10);
        if (m.type === "todoOpen") r({ type: "todoDetail", id: m.id, node: desk.nodes.find((n) => n.id === m.id), path: [], messages: [] });
        if (m.type === "chatRange") r({ type: "chat", items: msgs, hasMore: false, before: m.before });
        if (m.type === "changesOpen") r({ type: "changes", node: m.node, items: [{ id: 1, ts: new Date().toISOString(), by: "user", action: "add", todo: "t2", title: "見積もりの確認" }], hasMore: false });
        if (m.type === "view") r({ type: "history", agent: m.agent, start: 0, items: talk, total: talk.length, queued: [] }); }
      close() {} };
  }, { desk, msgs, talk });
  for (const [label, hash] of [["yours", "#/yours?node=t2"], ["chat", "#/chat?node=t2"], ["agent", "#/agents/worker?node=t2"], ["flow", "#/flow?node=t2"], ["changes", "#/flow?changes"]]) {
    await page.goto("about:blank"); await page.goto(base + hash); await page.waitForTimeout(900);
    await page.screenshot({ path: `${name}-${label}.png` });
    const o = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 0) console.log(name, label, "overflow", o);
  }
}
await browser.close(); server.stop(true);
