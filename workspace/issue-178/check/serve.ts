// 見た目の確認用：engine/public をそのまま配り、/ と *.html は check/ のページを返す（リポジトリの外に置く）
const root = process.env.PUBLIC_ROOT;
const server = Bun.serve({
  port: 0,
  async fetch(req) {
    const url = new URL(req.url);
    const name = url.pathname === "/" ? "index.html" : url.pathname.endsWith(".html") ? url.pathname.slice(1) : null;
    if (name) {
      const p = Bun.file(`${import.meta.dir}/${name}`);
      if (!(await p.exists())) return new Response("not found", { status: 404 });
      return new Response(p, { headers: { "content-type": "text/html; charset=utf-8" } });
    }
    const f = Bun.file(root + url.pathname);
    if (!(await f.exists())) return new Response("not found", { status: 404 });
    const type = url.pathname.endsWith(".css") ? "text/css" : url.pathname.endsWith(".js") ? "text/javascript" : "application/octet-stream";
    return new Response(f, { headers: { "content-type": type } });
  },
});
console.log(server.port);
