// 実ブラウザで、引用を選んでコピーしたときにクリップボードへ何が載るかを見る（この repo の外に置く）
import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.js";
import { readFileSync, existsSync } from "node:fs";
import { join, extname } from "node:path";

const ROOT = "/home/runner/work/hisho/hisho/engine/public";
const MIME: Record<string, string> = { ".js": "text/javascript; charset=utf-8", ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8" };

const html = `<!doctype html><html lang="ja"><head><meta charset="utf-8"></head><body>
<div id="fileTitle"></div><div id="fileBody"></div>
<dialog id="file"><button id="fileClose"></button><button id="fileCopy"></button><button id="fileOpen"></button>
<div id="imgZoom" hidden><button id="imgZoomOut"></button><button id="imgZoomIn"></button><button id="imgZoomVal"></button></div></dialog>
<div id="probeHost"></div><div id="loose"><blockquote><p>引用の見本</p></blockquote></div>
<script type="module">
import { mdDiv } from "/js/md.js";
const host = document.getElementById("probeHost");
host.append(mdDiv("> お世話になっております。\\n> 明日の件、承知しました。\\n\\n外の文です。\\n\\n\\\`\\\`\\\`\\nx();\\n\\\`\\\`\\\`\\n"));
window.__ready = true;
</script></body></html>`;

const server = Bun.serve({
  port: 8123,
  hostname: "127.0.0.1",
  fetch(req) {
    const p = decodeURIComponent(new URL(req.url).pathname);
    if (p === "/probe.html") return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
    const f = join(ROOT, p);
    if (f.startsWith(ROOT) && existsSync(f)) return new Response(readFileSync(f), { headers: { "content-type": MIME[extname(f)] ?? "application/octet-stream" } });
    return new Response("not found", { status: 404 });
  },
});

const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", headless: true, args: ["--no-sandbox", "--disable-gpu"] });
const ctx = await browser.newContext();
await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: "http://127.0.0.1:8123" });
const page = await ctx.newPage();
page.on("console", (m) => console.log("[page]", m.type(), m.text()));
page.on("pageerror", (e) => console.log("[pageerror]", e.message));
await page.goto("http://127.0.0.1:8123/probe.html");
await page.waitForFunction(() => window.__ready === true);
await page.bringToFront();

const selectIn = (js: string) =>
  page.evaluate((code) => {
    const el = eval(code) as Element;
    const range = document.createRange();
    range.selectNodeContents(el);
    const sel = window.getSelection()!;
    sel.removeAllRanges();
    sel.addRange(range);
  }, js);

const copyAndRead = async () => {
  await page.keyboard.press("Control+C");
  return page.evaluate(async () => {
    const items = await navigator.clipboard.read();
    const out: [string, string][] = [];
    for (const it of items) for (const t of it.types) out.push([t, await (await it.getType(t)).text()]);
    return out;
  });
};

for (const [label, expr] of [
  ["引用の中を選ぶ", 'document.querySelector("#probeHost blockquote")'],
  ["対照：.md の外の blockquote（配線が効かない場所）", 'document.querySelector("#loose")'],
  ["コードブロックを選ぶ", 'document.querySelector("#probeHost pre")'],
] as const) {
  const bq = await page.evaluate((e) => !!eval(e), expr);
  if (!bq) {
    console.log(`== ${label}: 要素が見つからない`);
    continue;
  }
  await selectIn(expr);
  console.log(`== ${label}`);
  console.log(JSON.stringify(await copyAndRead(), null, 2));
}

await browser.close();
server.stop(true);
