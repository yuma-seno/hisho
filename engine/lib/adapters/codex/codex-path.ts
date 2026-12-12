// Codex CLI（codex）の置き場所を決める（副作用なし）。npm（@openai/codex）や brew で入り、PATH に codex が 1 本置かれる（HISHO_CODEX で差し替えられる）。
// Windows では npm で入れると PATH にあるのは codex.cmd（バッチの shim）だけで、Bun の spawn は .cmd に引数を付けると EINVAL で落ちる。
// そこで codex.exe を先に探し、無ければ shim の中身から本体（native の exe か bin/codex.js）を引く。JS は node で動かす
import { readFileSync, statSync } from "node:fs";
import { posix, win32 } from "node:path";
import { resolveShim } from "../../core/npm-shim.ts";

export type CodexLaunch = { path: string; node?: string }; // node は path が JS のときの実行役
export type CodexResult = { ok: true; launch: CodexLaunch } | { ok: false; message: string };

const isFile = (f: string) => {
  try {
    return statSync(f).isFile();
  } catch {
    return false;
  }
};
const JS = /\.(?:c|m)?js$/i;
const HINT = "Codex CLI（codex）を入れる（npm install -g @openai/codex）か、環境変数 HISHO_CODEX に codex.exe か codex.js の場所を渡す";

// PATH の中身（Windows は Path でも PATH でも）
const pathDirs = (env: Record<string, string | undefined>, platform: string) => {
  const key = Object.keys(env).find((k) => k.toLowerCase() === "path");
  return (key ? env[key] ?? "" : "")
    .split(platform === "win32" ? ";" : ":")
    .map((d) => d.replace(/^"|"$/g, ""))
    .filter(Boolean);
};

const onPath = (name: string, exts: string[], env: Record<string, string | undefined>, platform: string): string | null => {
  const P = platform === "win32" ? win32 : posix;
  for (const d of pathDirs(env, platform))
    for (const e of exts) {
      const f = P.join(d, name + e);
      if (isFile(f)) return f;
    }
  return null;
};

// 与えられた 1 つのパス（実在する）を、起こせる形にする
function fromFile(file: string, env: Record<string, string | undefined>, platform: string): CodexResult {
  const nodeFor = (localNode?: string): CodexResult | string => {
    if (localNode) return localNode;
    const n = onPath("node", platform === "win32" ? [".exe"] : [""], env, platform);
    return n ?? { ok: false, message: `${file} は JavaScript（node で動かすもの）だが、node が PATH に見つからない。node を入れるか、${HINT}` };
  };
  if (platform === "win32" && /\.(?:cmd|bat)$/i.test(file)) {
    const s = resolveShim(file, platform);
    if (!s) return { ok: false, message: `${file}（バッチ）から本体を引けなかった。バッチは Bun から直接起こせない。${HINT}` };
    if (!JS.test(s.target)) return { ok: true, launch: { path: s.target } };
    const n = nodeFor(s.localNode);
    return typeof n === "string" ? { ok: true, launch: { path: s.target, node: n } } : n;
  }
  if (JS.test(file)) {
    const n = nodeFor();
    return typeof n === "string" ? { ok: true, launch: { path: file, node: n } } : n;
  }
  return { ok: true, launch: { path: file } };
}

// codex の場所を決める。override（HISHO_CODEX）があればそれ（パスでも PATH の名前でも）。なければ PATH の codex
export function findCodex(env: Record<string, string | undefined> = process.env, platform: string = process.platform): CodexResult {
  const exts = platform === "win32" ? [".exe", ".cmd", ".bat", ""] : [""];
  const override = env.HISHO_CODEX;
  if (override) {
    let f: string | null = isFile(override) ? override : null;
    if (!f && !/[\\/]/.test(override)) f = onPath(override, exts, env, platform);
    if (!f) return { ok: false, message: `HISHO_CODEX（${override}）が見つからない。正しい場所にするか、HISHO_CODEX を外して PATH の codex を使う` };
    return fromFile(f, env, platform);
  }
  const f = onPath("codex", exts, env, platform);
  return f ? fromFile(f, env, platform) : { ok: false, message: `codex が見つからない。${HINT}` };
}
