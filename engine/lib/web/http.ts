// 画面（PWA）の待ち受け。127.0.0.1 だけ。Host・Origin・Sec-Fetch-Site で絞り、静的ファイルとファイルの API を返し、WebSocket は ws.ts に渡す（web.ts の分割）
// 合言葉は使わない。要求がこの画面自身のページから来たか（Host・Origin・Sec-Fetch-Site）で絞る
import { existsSync } from "node:fs";
import { readFile as fsReadFile, realpath, stat as fsStat } from "node:fs/promises";
import { join } from "node:path";
import { agents } from "../app/agents.ts";
import { readConfig } from "../app/config.ts";
import { ROOT } from "../app/paths.ts";
import { pending } from "../app/session.ts";
import { imageHeaders, viewFile, viewImage } from "./fileview.ts";
import { clients } from "./hub.ts";
import { staticFile } from "./static.ts";
import { cardMsg, sessionsMsg } from "./view.ts";
import { onClientMessage } from "./ws.ts";

// しまう前のパス（agents/<名前>/…）がなく、しまった先（agents/_retired/<名前>/…）にあれば、そちらにする（引き継ぎメモの中のパスを開けるように。同じ名前のエージェントが動いていれば、そちらが本物なので移さない）。ワークスペースの中のパスにだけ使う
function moved(f: { abs: string; rel: string }) {
  const m = f.rel.match(/^agents\/([^/]+)\/(.+)$/);
  if (!m || m[1] === "_retired" || agents.has(m[1]) || existsSync(f.abs)) return f;
  const rel = `agents/_retired/${m[1]}/${m[2]}`;
  const abs = join(ROOT, rel);
  return existsSync(abs) ? { abs, rel } : f;
}

// 画面でファイルを開く（PC のどこでも。秘密の置き場所・UNC・デバイスのパスなどは断る。解き方と断りは fileview.ts。画面は同じ PC の中で使う前提。design.md の 7 節）
const viewDeps = { root: ROOT, realpath, stat: fsStat, readFile: fsReadFile, moved };

const SECURITY_HEADERS = {
  "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' ws: wss:; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Cache-Control": "no-store",
};
const json = (v: unknown, status = 200) => new Response(JSON.stringify(v), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...SECURITY_HEADERS } });

// publicFile は画面のファイルの読み出し（boot/assets.ts。web は boot を読まないので、組み立てる側が渡す）
export function startWeb(port: number, publicFile: (rel: string) => Blob | null) {
  // この PC からのものと、設定（config.json の allowHosts）に書いた許可するホスト名だけを受ける
  const ALLOWED = new Set([`127.0.0.1:${port}`, `localhost:${port}`, `[::1]:${port}`, ...readConfig().allowHosts]);
  const hostOf = (req: Request) => (req.headers.get("host") ?? "").toLowerCase();
  const hostOk = (req: Request) => ALLOWED.has(hostOf(req));
  // ページの出どころ（Origin）が、要求の宛先（Host）と同じか
  function fromOwnPage(req: Request, ws: boolean) {
    const site = req.headers.get("sec-fetch-site");
    if (site && site !== "same-origin" && site !== "none") return false;
    const origin = req.headers.get("origin");
    if (!origin) return !ws;
    try {
      return new URL(origin).host.toLowerCase() === hostOf(req);
    } catch {
      return false;
    }
  }
  return Bun.serve({
    port,
    hostname: "127.0.0.1",
    async fetch(req, srv) {
      const u = new URL(req.url);
      if (!hostOk(req)) return new Response("forbidden", { status: 403 });
      const st = req.method === "GET" && !u.pathname.startsWith("/api/") && u.pathname !== "/ws" ? staticFile(u.pathname, publicFile) : null;
      if (st)
        return new Response(st[0], { headers: { "Content-Type": st[1], ...SECURITY_HEADERS, ...(u.pathname.startsWith("/vendor/mermaid-") ? { "Cache-Control": "public, max-age=31536000, immutable" } : {}) } });
      const isWs = u.pathname === "/ws";
      if (!fromOwnPage(req, isWs)) return new Response("forbidden", { status: 403 });
      if (isWs) return srv.upgrade(req) ? undefined : new Response("upgrade failed", { status: 400 });
      if (u.pathname === "/api/sessions") return json(sessionsMsg());
      if (u.pathname === "/api/file") {
        const img = await viewImage(u.searchParams.get("p") ?? "", viewDeps);
        // 中の画像は端末に控えてよいが（外の画像は控えさせない。imageHeaders）、同じ URL で読み直すときは版を確かめる（上書きされていれば新しい中身、変わっていなければ 304）。画像を開く画面は、開くたびに URL を変えて取り直す（md.js）
        if (img) {
          const headers = imageHeaders(img, SECURITY_HEADERS);
          return req.headers.get("If-None-Match") === img.etag ? new Response(null, { status: 304, headers }) : new Response(Bun.file(img.abs), { headers });
        }
        const f = await viewFile(u.searchParams.get("p") ?? "", viewDeps);
        const head = { "Content-Type": "text/plain; charset=utf-8", ...SECURITY_HEADERS };
        return "err" in f ? new Response(f.err, { status: 404, headers: head }) : new Response(f.text, { headers: { ...head, "X-Path": encodeURIComponent(f.rel) } });
      }
      return new Response("not found", { status: 404 });
    },
    websocket: {
      maxPayloadLength: 32 * 1024 * 1024, // 画面から添える画像（合計 20MB まで）が入る大きさ
      open(ws) {
        clients.add(ws);
        ws.send(JSON.stringify(sessionsMsg()));
        for (const p of pending.values()) ws.send(JSON.stringify(cardMsg(p)));
      },
      message(ws, data) {
        onClientMessage(ws, String(data));
      },
      close(ws) {
        clients.delete(ws);
      },
    },
  });
}
