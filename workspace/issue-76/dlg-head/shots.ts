// 見出しの写しを撮る（before: 取り込む前の木、after: いまの木）。使い方: bun run shots.ts <public のディレクトリ> <出力の接頭辞>
import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.js";
import { readFileSync, existsSync } from "node:fs";
import { extname, join } from "node:path";

const ROOT = process.argv[2];
const OUT = process.argv[3];
const TYPES: Record<string, string> = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json" };
const server = Bun.serve({
  port: 0,
  hostname: "127.0.0.1",
  fetch(req) {
    const p = new URL(req.url).pathname;
    const f = join(ROOT, p === "/" ? "index.html" : p);
    if (!existsSync(f)) return new Response("no", { status: 404 });
    return new Response(readFileSync(f), { headers: { "content-type": TYPES[extname(f)] ?? "application/octet-stream" } });
  },
});
const LONG = "/home/runner/workspace/hisho/engine/lib/web/very-long-directory-name/another-deep-directory/an-even-longer-file-name-here.png";

const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
for (const [w, tag] of [[1280, "pc"], [375, "phone"]] as [number, string][]) {
  const page = await browser.newPage({ viewport: { width: w, height: 800 } });
  await page.goto(`http://127.0.0.1:${server.port}/`, { waitUntil: "load" });
  await page.evaluate((LONG) => {
    const d = document as any;
    d.getElementById("fileTitle").textContent = LONG;
    d.getElementById("imgZoom").hidden = false;
    d.getElementById("imgZoomOut").textContent = "−";
    d.getElementById("imgZoomIn").textContent = "+";
    const app = d.createElement("button");
    app.type = "button";
    app.className = "btn sm";
    app.textContent = "アプリで開く";
    d.getElementById("fileCopy").before(app);
    const body = d.getElementById("fileBody");
    body.replaceChildren();
    const img = d.createElement("div");
    img.className = "file-pre";
    img.style.height = "120px";
    img.textContent = "（画像の代わりの箱）";
    body.append(img);
    d.getElementById("file").showModal();
  }, LONG);
  const el = await page.$("#file");
  await el.screenshot({ path: `${OUT}-${tag}.png` });
  await page.close();
}
await browser.close();
server.stop(true);
