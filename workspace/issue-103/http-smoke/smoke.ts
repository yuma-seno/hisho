// 画面の /api/file の GET・HEAD・読めないファイルの返しを、本物のサーバーで確かめる（scratch。リポジトリには入れない）
import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
const ws = process.env.HISHO_WORKSPACE!;
mkdirSync(join(ws, "data"), { recursive: true });
writeFileSync(join(ws, "data", "config.json"), JSON.stringify({ port: 18790, allowHosts: [] }));
writeFileSync(join(ws, "note.md"), "# 見出し\n");
writeFileSync(join(ws, "pic.png"), Buffer.from([0x89, 0x50, 0x4e, 0x47]));
writeFileSync(join(ws, "locked.png"), Buffer.from([0x89, 0x50, 0x4e, 0x47]));
chmodSync(join(ws, "locked.png"), 0o000); // 読めない画像（未ダウンロードの代わり）
writeFileSync(join(ws, "locked.md"), "# 未ダウンロード\n");
chmodSync(join(ws, "locked.md"), 0o000); // 読めない文字のファイル
const { startWeb } = await import("/home/runner/work/hisho/hisho/engine/lib/web/http.ts");
const srv = startWeb(18790, () => null, () => []);
const u = (p: string) => `http://127.0.0.1:18790/api/file?p=${encodeURIComponent(p)}`;
const h = { "Sec-Fetch-Site": "same-origin" };
for (const [label, p, method] of [["文字", "note.md", "GET"], ["画像", "pic.png", "GET"], ["画像HEAD", "pic.png", "HEAD"], ["読めない画像", "locked.png", "GET"], ["読めない文字", "locked.md", "GET"], ["無いファイル", "none.md", "GET"]] as const) {
  const r = await fetch(u(p), { method, headers: h });
  const body = method === "HEAD" ? "" : (await r.text()).slice(0, 60).replace(/\n/g, "\\n");
  console.log(label, r.status, r.headers.get("content-type"), r.headers.get("x-abs") ? "X-Abs有" : "X-Abs無", JSON.stringify(body));
}
chmodSync(join(ws, "locked.png"), 0o600);
chmodSync(join(ws, "locked.md"), 0o600);
srv.stop(true);
