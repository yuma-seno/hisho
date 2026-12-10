// 検証用の静的サーバー：親の枝の engine/public を配る（/ws と /api は 404。画面はつながっていない状態で立ち上がる）
const root = "/tmp/check114/hisho-atomaton-issue-104/engine/public";
const TYPES = { html: "text/html; charset=utf-8", css: "text/css; charset=utf-8", js: "text/javascript; charset=utf-8", mjs: "text/javascript; charset=utf-8", json: "application/json", webmanifest: "application/manifest+json", svg: "image/svg+xml", png: "image/png", ico: "image/x-icon", woff2: "font/woff2" };
const server = Bun.serve({
  port: 0,
  async fetch(req) {
    const url = new URL(req.url);
    let p = decodeURIComponent(url.pathname);
    if (p === "/") p = "/index.html";
    if (p.startsWith("/api") || p === "/ws") return new Response("no", { status: 404 });
    const f = Bun.file(root + p);
    if (!(await f.exists())) return new Response("not found: " + p, { status: 404 });
    const ext = p.split(".").pop() ?? "";
    return new Response(f, { headers: { "content-type": TYPES[ext] ?? "application/octet-stream" } });
  },
});
console.log(String(server.port));
