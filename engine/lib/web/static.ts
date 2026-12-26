import { extname, isAbsolute } from "node:path";

// 画面のファイル：public\ の中のものだけ（外へ出るパスは断る）。
// 外の部品（marked・mermaid）は public/vendor に置いた（marked の出どころは assets.ts の上の記録）。mermaid（図）は npm の mermaid@12.2.0 の dist/mermaid.min.js をそのまま置いた（sha512 を確かめ、通信・eval がないことを確かめた）
const TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webm": "video/webm",
  ".webmanifest": "application/manifest+json; charset=utf-8",
};
// publicFile は画面のファイルの読み出し（boot/assets.ts。web は boot を読まないので、呼ぶ側が渡す）
export function staticFile(pathname: string, publicFile: (rel: string) => Blob | null): [Blob, string] | null {
  let rel = "";
  try {
    rel = pathname === "/" ? "index.html" : decodeURIComponent(pathname).replace(/^[\\/]+/, "");
  } catch {
    return null;
  }
  const type = TYPES[extname(rel).toLowerCase()];
  if (!type || rel.split(/[\\/]/).some((p) => p === "" || p === "." || p === "..") || isAbsolute(rel) || /^[A-Za-z]:/.test(rel)) return null; // public の外へ出るパスは断る
  const file = publicFile(rel);
  return file ? [file, type] : null;
}
