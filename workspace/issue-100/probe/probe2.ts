// 直した後の実測：引用の一部だけを選ぶ・文字を持たないものを選ぶ、がどうなるか（headless Chromium）
import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.js";
import { readFileSync, existsSync } from "node:fs";
import { join, extname } from "node:path";

const ROOT = "/home/runner/work/hisho/hisho/engine/public";
const MIME: Record<string, string> = { ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8" };
const html = `<!doctype html><html lang="ja"><head><meta charset="utf-8"></head><body>
<div id="fileTitle"></div><div id="fileBody"></div>
<dialog id="file"><button id="fileClose"></button><button id="fileCopy"></button><button id="fileOpen"></button>
<div id="imgZoom" hidden><button id="imgZoomOut"></button><button id="imgZoomIn"></button><button id="imgZoomVal"></button></div></dialog>
<div id="probeHost"></div>
<script type="module">
import { mdDiv } from "/js/md.js";
document.getElementById("probeHost").append(mdDiv(
  "> お世話になっております。\\n> 明日の件、承知しました。\\n>\\n> では 14 時に。\\n>\\n> ![図](a.png)\\n\\n外の文です。\\n\\n\\\`\\\`\\\`\\nx();\\n\\\`\\\`\\\`\\n"
));
window.__ready = true;
</script></body></html>`;

const server = Bun.serve({
  port: 8125,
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
await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: "http://127.0.0.1:8125" });
const page = await ctx.newPage();
await page.goto("http://127.0.0.1:8125/probe.html");
await page.waitForFunction(() => window.__ready === true);
await page.bringToFront();

const cases: [string, () => void][] = [
  ["引用全体を選ぶ", () => {
    const bq = document.querySelector("#probeHost blockquote")!;
    const r = document.createRange(); r.selectNodeContents(bq);
    const s = getSelection()!; s.removeAllRanges(); s.addRange(r);
  }],
  ["引用の 2 行目だけを選ぶ（一部）", () => {
    const p = document.querySelector("#probeHost blockquote > p")!;
    const t = [...p.childNodes].find((n) => n.nodeType === 3 && (n.nodeValue ?? "").includes("明日の件")) as Text;
    const r = document.createRange(); r.setStart(t, 0); r.setEnd(t, t.length);
    const s = getSelection()!; s.removeAllRanges(); s.addRange(r);
  }],
  ["段落をまたいで一部ずつ選ぶ", () => {
    const ps = document.querySelectorAll("#probeHost blockquote > p");
    const a = [...ps[0]!.childNodes].find((n) => n.nodeType === 3 && (n.nodeValue ?? "").includes("明日の件")) as Text;
    const b = [...ps[1]!.childNodes].find((n) => n.nodeType === 3) as Text;
    const r = document.createRange(); r.setStart(a, 3); r.setEnd(b, 4);
    const s = getSelection()!; s.removeAllRanges(); s.addRange(r);
  }],
  ["引用の中の画像だけを選ぶ（文字なし）", () => {
    const img = document.querySelector("#probeHost blockquote img")!;
    const r = document.createRange(); r.selectNode(img);
    const s = getSelection()!; s.removeAllRanges(); s.addRange(r);
  }],
  ["引用の外を選ぶ", () => {
    const p = document.querySelector("#probeHost > .md > p")!;
    const r = document.createRange(); r.selectNodeContents(p);
    const s = getSelection()!; s.removeAllRanges(); s.addRange(r);
  }],
  ["コードブロックを選ぶ", () => {
    const pre = document.querySelector("#probeHost pre")!;
    const r = document.createRange(); r.selectNodeContents(pre);
    const s = getSelection()!; s.removeAllRanges(); s.addRange(r);
  }],
];

for (const [label, select] of cases) {
  await page.evaluate(select);
  await page.keyboard.press("Control+C");
  const got = await page.evaluate(async () => {
    const out: [string, string][] = [];
    for (const it of await navigator.clipboard.read()) for (const t of it.types) out.push([t, (await (await it.getType(t)).text()).slice(0, 160)]);
    return out;
  });
  console.log(`== ${label}`);
  console.log(JSON.stringify(got));
}
await browser.close();
server.stop(true);
