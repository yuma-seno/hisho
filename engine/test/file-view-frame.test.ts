// ダイアログで開く .html：サーバーの /api/view の応答（CSP・相対パス・許可外は 404）と、画面の iframe（md.js の htmlFrame）。
// md.js は /vendor の marked を読むので import できず、画面側は字で見る（md-copy.test.ts と同じ）
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { viewAsset, type Deps } from "../lib/core/fileview.ts";

const src = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const md = src("public/js/md.js");
const http = src("lib/web/http.ts");
const deps = (files: Record<string, number>): Deps =>
  ({ root: "/ws", realpath: async (p: string) => p, stat: async (p: string) => (p in files ? { isFile: () => true, size: files[p], mtimeMs: 1 } : Promise.reject(Object.assign(new Error("x"), { code: "ENOENT" }))), readFile: async () => Buffer.from("x") }) as unknown as Deps;

describe("/api/view の受け口（サーバー）", () => {
  const d = deps({ "/ws/a/index.html": 10, "/ws/a/style.css": 10, "/ws/a/img.png": 10, "/ws/a/f.woff2": 10, "/ws/a/x.js": 10, "/ws/a/x.svg": 10, "/ws/a/x.txt": 10 });
  test("html・css・画像・フォントを返し、それ以外は 404 の元（null）", async () => {
    expect((await viewAsset("a/index.html", d))?.type).toContain("text/html");
    expect((await viewAsset("a/style.css", d))?.type).toContain("text/css");
    expect((await viewAsset("a/img.png", d))?.type).toBe("image/png");
    expect((await viewAsset("a/f.woff2", d))?.type).toBe("font/woff2");
    for (const p of ["a/x.js", "a/x.svg", "a/x.txt", "a/none.html"]) expect(await viewAsset(p, d)).toBeNull();
  });
  test("範囲外・秘密のパスは null", async () => {
    expect(await viewAsset("/proc/self/x.html", d)).toBeNull();
    expect(await viewAsset("a/.ssh/x.html", d)).toBeNull();
  });
  test("HTML と CSS の応答の CSP：sandbox allow-same-origin・script-src なし・frame-ancestors 'self'。共通のヘッダーは変えない", () => {
    const csp = http.match(/const VIEW_CSP = "([^"]+)"/)![1];
    expect(csp).toContain("sandbox allow-same-origin;");
    expect(csp).toContain("frame-ancestors 'self'");
    expect(csp).not.toContain("script-src");
    expect(http).toContain("frame-ancestors 'none'; base-uri 'none'; form-action 'none'\",\n  \"X-Content-Type-Options\"");
    expect(http).toContain('const { "Content-Security-Policy": _csp, ...VIEW_BASE } = SECURITY_HEADERS;'); // nosniff・no-referrer・no-store は引き継ぐ
  });
  test("fromOwnPage は緩めない", () => {
    expect(http).toContain('if (site && site !== "same-origin" && site !== "none") return false;');
  });
});

describe(".html の iframe（画面）", () => {
  test("sandbox は allow-same-origin だけ（allow-scripts なし）", () => {
    expect(md).toContain('sandbox: "allow-same-origin"');
    expect(md).not.toContain("allow-scripts");
  });
  test("外のリンクは別タブ（noopener）、ファイルのリンクは openLink", () => {
    expect(md).toContain('a.target = "_blank"');
    expect(md).toContain('a.rel = "noopener noreferrer"');
    expect(md).toContain("openLink(decodeURIComponent(u.pathname.slice(prefix.length)))");
  });
});
