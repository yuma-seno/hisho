// 画面（PWA）の待ち受け。127.0.0.1 だけ。Host・Origin・Sec-Fetch-Site で絞り、静的ファイルとファイルの API を返し、WebSocket は ws.ts に渡す（web.ts の分割）
// 合言葉は使わない。要求がこの画面自身のページから来たか（Host・Origin・Sec-Fetch-Site）で絞る
import { readConfig } from "../app/config.ts";
import { ROOT } from "../app/paths.ts";
import { pending } from "../app/session.ts";
import { imageHeaders, viewAsset, viewFile, viewImage } from "../core/fileview.ts";
import { clients, onSnapshot } from "./hub.ts";
import { mediaResponse } from "./media.ts";
import { type Cmd } from "./openfile.ts";
import { staticFile } from "./static.ts";
import { cardMsg, sessionsMsg } from "./view.ts";
import { viewDeps } from "./viewdeps.ts";
import { onClientMessage } from "./ws.ts";

const SECURITY_HEADERS = {
  "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' ws: wss:; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Cache-Control": "no-store",
};
// /api/view（HTML をスクリプトなしの iframe でそのまま描く受け口）だけの CSP。共通のものは frame-ancestors 'none' で、iframe に入れられない。script-src は書かない（default-src 'none' と sandbox で止める）
const VIEW_CSP = "sandbox allow-same-origin; default-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; frame-ancestors 'self'; base-uri 'none'; form-action 'none'";
const { "Content-Security-Policy": _csp, ...VIEW_BASE } = SECURITY_HEADERS;
const json = (v: unknown, status = 200) => new Response(JSON.stringify(v), { status, headers: { "Content-Type": "application/json; charset=utf-8", ...SECURITY_HEADERS } });

// publicFile は画面のファイルの読み出し（boot/assets.ts。web は boot を読まないので、組み立てる側が渡す）
// cmd は「アプリで開く」の命令の組み立て（os/desktop.ts の openArgs。同じく組み立てる側が渡す）
// ver は動いている版の名前（boot/self-cmd.ts の selfVersion。画面はこれが変わったら読み込み直す。同じく組み立てる側が渡す）
export function startWeb(port: number, publicFile: (rel: string) => Blob | null, cmd: Cmd, ver: string) {
  onSnapshot(() => sessionsMsg(ver)); // 一覧が変わったときに配る電文。版はこの起動の間ずっと同じ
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
      if (u.pathname === "/api/sessions") return json(sessionsMsg(ver));
      if (u.pathname.startsWith("/api/media/") && (req.method === "GET" || req.method === "HEAD")) return mediaResponse(req, ROOT, u.pathname.slice("/api/media/".length), SECURITY_HEADERS);
      if (u.pathname === "/api/file") {
        const img = await viewImage(u.searchParams.get("p") ?? "", viewDeps);
        // 中の画像は端末に控えてよいが（外の画像は控えさせない。imageHeaders）、同じ URL で読み直すときは版を確かめる（上書きされていれば新しい中身、変わっていなければ 304）。画像を開く画面は、開くたびに URL を変えて取り直す（md.js）
        const head = { "Content-Type": "text/plain; charset=utf-8", ...SECURITY_HEADERS };
        if (img) {
          const headers = imageHeaders(img, SECURITY_HEADERS);
          if (req.headers.get("If-None-Match") === img.etag) return new Response(null, { status: 304, headers });
          if (req.method === "HEAD") return new Response(null, { headers }); // 画面は HEAD で実体のパス（X-Abs）だけ読む。中身は読まない
          // Bun.file は返すときに遅く読むので、読めない画像はここで受けて文で返す（未ダウンロードの画像で、白いまま止まらないように）
          const bytes = await Bun.file(img.abs)
            .arrayBuffer()
            .catch(() => null);
          return bytes ? new Response(bytes, { headers }) : new Response("画像を読めなかった（OneDrive などクラウドの未ダウンロードのファイルかもしれない。しばらくしてから、もう一度開く）", { status: 404, headers: head });
        }
        const f = await viewFile(u.searchParams.get("p") ?? "", viewDeps);
        if ("err" in f) return new Response(f.err, { status: 404, headers: head });
        return new Response(f.text, { headers: { ...head, "X-Path": encodeURIComponent(f.rel), "X-Abs": encodeURIComponent(f.abs) } });
      }
      if (u.pathname.startsWith("/api/view/") && (req.method === "GET" || req.method === "HEAD")) {
        let p = "";
        try {
          p = decodeURIComponent(u.pathname.slice("/api/view/".length));
        } catch {}
        const a = p ? await viewAsset(p, viewDeps) : null;
        const bytes = a ? await Bun.file(a.abs).arrayBuffer().catch(() => null) : null;
        if (!a || !bytes) return new Response("not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8", ...VIEW_BASE } });
        const headers = a.doc ? { "Content-Type": a.type, ...VIEW_BASE, "Content-Security-Policy": VIEW_CSP } : imageHeaders(a, VIEW_BASE);
        return new Response(req.method === "HEAD" ? null : bytes, { headers });
      }
      return new Response("not found", { status: 404 });
    },
    websocket: {
      maxPayloadLength: 32 * 1024 * 1024, // 画面から添える画像（合計 20MB まで）が入る大きさ
      open(ws) {
        clients.add(ws);
        ws.send(JSON.stringify(sessionsMsg(ver)));
        for (const p of pending.values()) ws.send(JSON.stringify(cardMsg(p)));
      },
      message(ws, data) {
        onClientMessage(ws, String(data), cmd);
      },
      close(ws) {
        clients.delete(ws);
      },
    },
  });
}
