import { readFileSync } from "node:fs";
const root = "/home/runner/work/hisho/hisho/engine/public";
const svg = (w, h, c) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${c}"/><circle cx="${w / 2}" cy="${h / 2}" r="${Math.min(w, h) / 4}" fill="#fff"/></svg>`;
const types = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html" };
Bun.serve({
  port: 8732,
  fetch(req) {
    const u = new URL(req.url);
    if (u.pathname === "/zoom.html") return new Response(readFileSync("/tmp/atomaton-workspace/browser/page.html"), { headers: { "content-type": "text/html" } });
    if (u.pathname === "/api/file") {
      const p = u.searchParams.get("p") || "";
      const body = p.startsWith("big") ? svg(4000, 2000, "#3355aa") : p.startsWith("small") ? svg(400, 300, "#aa3355") : "hello from a text file\n";
      return new Response(body, { headers: { "content-type": p.endsWith(".png") ? "image/svg+xml" : "text/plain" } });
    }
    try {
      const f = readFileSync(root + u.pathname);
      const ext = u.pathname.slice(u.pathname.lastIndexOf("."));
      return new Response(f, { headers: { "content-type": types[ext] ?? "application/octet-stream" } });
    } catch {
      return new Response("not found", { status: 404 });
    }
  },
});
console.log("up");
