p='lib/web/fileview.ts'
s=open(p).read()
s=s.replace('''// 画像の返事のヘッダー。''','''// .html・.css・フォントも、/api/view で隣のファイルとして返す（HTML をそのまま iframe で描くため）。画像は viewImage。上限 10MB。開けなければ null
const ASSET_TYPES: Record<string, string> = { html: "text/html; charset=utf-8", htm: "text/html; charset=utf-8", css: "text/css; charset=utf-8", woff: "font/woff", woff2: "font/woff2", ttf: "font/ttf", otf: "font/otf" };
export async function viewAsset(raw: string, d: Deps): Promise<{ abs: string; type: string; etag: string; inside: boolean; doc: boolean } | null> {
  const ext = raw.trim().match(/\\.([a-z0-9]+)$/i)?.[1]?.toLowerCase() ?? "";
  if (!(ext in ASSET_TYPES)) {
    const img = await viewImage(raw, d);
    return img && { ...img, doc: false };
  }
  const r = await resolveReal(raw, d);
  if ("err" in r) return null;
  try {
    const st = await d.stat(r.abs);
    if (!st.isFile() || st.size > MAX_IMAGE) return null;
    const realRoot = await d.realpath(d.root).catch(() => d.root);
    return { abs: r.abs, type: ASSET_TYPES[ext], etag: `"${Math.floor(st.mtimeMs)}-${st.size}"`, inside: isInsideRel(relative(realRoot, r.abs)), doc: ext === "html" || ext === "htm" || ext === "css" };
  } catch {
    return null;
  }
}

// 画像の返事のヘッダー。''',1)
open(p,'w').write(s)

p='lib/web/http.ts'
s=open(p).read()
s=s.replace('import { isHtmlFile, sanitizeFileHtml } from "../core/file-html.ts";\n','')
s=s.replace('import { imageHeaders, viewFile, viewImage }','import { imageHeaders, viewAsset, viewFile, viewImage }')
s=s.replace('''const json =''','''// /api/view（HTML をスクリプトなしの iframe でそのまま描く受け口）だけの CSP。共通のものは frame-ancestors 'none' で、iframe に入れられない。script-src は書かない（default-src 'none' と sandbox で止める）
const VIEW_CSP = "sandbox allow-same-origin; default-src 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; frame-ancestors 'self'; base-uri 'none'; form-action 'none'";
const { "Content-Security-Policy": _csp, ...VIEW_BASE } = SECURITY_HEADERS;
const json =''',1)
s=s.replace('''        // .html は画面がダイアログの見本として描くので、生のまま渡さず、サーバーの許可リストに通してから渡す（画面ではスクリプトを動かさない）
        const text = isHtmlFile(f.rel) ? sanitizeFileHtml(f.text) : f.text;
        return new Response(text, {''','''        return new Response(f.text, {''')
s=s.replace('''      return new Response("not found", { status: 404 });
    },''','''      if (u.pathname.startsWith("/api/view/") && (req.method === "GET" || req.method === "HEAD")) {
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
    },''',1)
open(p,'w').write(s)

p='public/js/md.js'
s=open(p).read()
s=s.replace('''    // .html は、サーバーが許可リストに通した HTML（lib/core/file-html.ts）を、文と同じ書き換え（mdHtml）で描く
    if (/\\.html?$/i.test(rel)) $("fileBody").replaceChildren(mdHtml(text, "file-html", dir));
''','''    // .html は直さずに、スクリプトの動かない iframe（allow-scripts なし）で描く。相対パスの画像・CSS は /api/view の隣のファイルとして読まれる
    if (/\\.html?$/i.test(rel)) $("fileBody").replaceChildren(htmlFrame(rel));
''')
s=s.replace('''export async function openFile(path) {''','''// iframe の中のリンクは、中で移らせない：http/https は別タブ、ファイルは openLink（ダイアログ・アプリ）、ほかは何もしない
function rewriteFrameLinks(doc) {
  const prefix = "/api/view/";
  for (const a of doc.querySelectorAll("a[href]")) {
    if (a.getAttribute("href").startsWith("#")) continue;
    let u;
    try {
      u = new URL(a.href);
    } catch {
      continue;
    }
    if (u.protocol === "http:" || u.protocol === "https:") {
      if (u.origin !== location.origin) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        continue;
      }
      if (u.pathname.startsWith(prefix)) {
        a.addEventListener("click", (e) => {
          e.preventDefault();
          openLink(decodeURIComponent(u.pathname.slice(prefix.length)));
        });
        continue;
      }
    }
    a.addEventListener("click", (e) => e.preventDefault());
  }
}
function htmlFrame(rel) {
  const src = `/api/view/${rel.split("/").map(encodeURIComponent).join("/")}`;
  const f = h("iframe", { class: "file-frame", sandbox: "allow-same-origin", src });
  f.addEventListener("load", () => {
    try {
      rewriteFrameLinks(f.contentDocument);
    } catch {}
  });
  return f;
}

export async function openFile(path) {''',1)
open(p,'w').write(s)

p='public/style.css'
s=open(p).read()
i=s.index('/* ダイアログで開く .html（md.js')
j=s.index('/* 引用・コードブロックの右上')
s=s[:i]+'''/* ダイアログで開く .html（md.js の htmlFrame）。高さは画面に合わせて固定、スクロールは iframe の中 */
.file-frame { display: block; width: 100%; height: 72vh; border: 0; background: #fff; }
'''+s[j:]
open(p,'w').write(s)
