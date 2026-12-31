// 画面からファイルを開くときの fs（fileview.ts の Deps を組み立てる）。ファイルを開く画面（http.ts）と「アプリで開く」（ws.ts）が同じものを使う
import { existsSync } from "node:fs";
import { readFile, realpath, stat } from "node:fs/promises";
import { join } from "node:path";
import { agents } from "../app/agents.ts";
import { ROOT } from "../app/paths.ts";
import type { Deps } from "../core/fileview.ts";

// しまう前のパス（agents/<名前>/…）がなく、しまった先（agents/_retired/<名前>/…）にあれば、そちらにする（引き継ぎメモの中のパスを開けるように。同じ名前のエージェントが動いていれば、そちらが本物なので移さない）。ワークスペースの中のパスにだけ使う
function moved(f: { abs: string; rel: string }) {
  const m = f.rel.match(/^agents\/([^/]+)\/(.+)$/);
  if (!m || m[1] === "_retired" || agents.has(m[1]) || existsSync(f.abs)) return f;
  const rel = `agents/_retired/${m[1]}/${m[2]}`;
  const abs = join(ROOT, rel);
  return existsSync(abs) ? { abs, rel } : f;
}

// 画面でファイルを開く（PC のどこでも。秘密の置き場所・UNC・デバイスのパスなどは断る。解き方と断りは fileview.ts。画面は同じ PC の中で使う前提。docs/dev/design.md の 7 節）
export const viewDeps: Deps = { root: ROOT, realpath, stat, readFile, moved };
