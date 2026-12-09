// 対照：md.js を通さない同じ形の DOM で、ブラウザが既定で何を載せるか
import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.js";
import { readFileSync, existsSync } from "node:fs";
import { join, extname } from "node:path";

const ROOT = "/home/runner/work/hisho/hisho/engine/public";
const MIME: Record<string, string> = { ".js": "text/javascript; charset=utf-8" };
const html = `<!doctype html><html lang="ja"><head><meta charset="utf-8"></head><body>
<div class="md"><blockquote><p>お世話になっております。<br>明日の件、承知しました。</p></blockquote></div>
<script type="module">import "/js/util.js"; window.__ready = true;</script></body></html>`;

const server = Bun.serve({
  port: 8124,
  hostname: "127.0.0.1",
  fetch(req) {
    const p = decodeURIComponent(new URL(req.url).pathname);
    if (p === "/plain.html") return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
    const f = join(ROOT, p);
    if (f.startsWith(ROOT) && existsSync(f)) return new Response(readFileSync(f), { headers: { "content-type": MIME[extname(f)] ?? "application/octet-stream" } });
    return new Response("not found", { status: 404 });
  },
});
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", headless: true, args: ["--no-sandbox", "--disable-gpu"] });
const ctx = await browser.newContext();
await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: "http://127.0.0.1:8124" });
const page = await ctx.newPage();
await page.goto("http://127.0.0.1:8124/plain.html");
await page.waitForFunction(() => window.__ready === true);
await page.bringToFront();
await page.evaluate(() => {
  const bq = document.querySelector("blockquote")!;
  const r = document.createRange();
  r.selectNodeContents(bq);
  const s = window.getSelection()!;
  s.removeAllRanges();
  s.addRange(r);
});
await page.keyboard.press("Control+C");
console.log(JSON.stringify(await page.evaluate(async () => {
  const out: [string, string][] = [];
  for (const it of await navigator.clipboard.read()) for (const t of it.types) out.push([t, await (await it.getType(t)).text()]);
  return out;
}), null, 2));
await browser.close();
server.stop(true);
