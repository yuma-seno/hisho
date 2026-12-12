// Antigravity CLI（agy）の置き場所。curl のインストーラで入り、PATH に agy が 1 本置かれる（HISHO_AGY で差し替えられる）。
// Claude Code のような shim（.cmd → cli.js）は無いので、実在するファイルをそのまま起こす
import { statSync } from "node:fs";
import { posix, win32 } from "node:path";

export type AgyResult = { ok: true; path: string } | { ok: false; message: string };

const HINT = "Antigravity CLI（agy）を入れる（https://antigravity.google/docs/cli/）か、環境変数 HISHO_AGY に agy の場所を渡す";

const isFile = (f: string) => {
  try {
    return statSync(f).isFile();
  } catch {
    return false;
  }
};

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

// agy の場所を決める。override（HISHO_AGY）があればそれ（パスでも PATH の名前でも）。なければ PATH の agy
export function findAgy(env: Record<string, string | undefined> = process.env, platform: string = process.platform): AgyResult {
  const exts = platform === "win32" ? [".exe", ".cmd", ".bat", ""] : [""];
  const override = env.HISHO_AGY;
  if (override) {
    const f = isFile(override) ? override : /[\\/]/.test(override) ? null : onPath(override, exts, env, platform);
    if (!f) return { ok: false, message: `HISHO_AGY（${override}）が見つからない。正しい場所にするか、HISHO_AGY を外して PATH の agy を使う` };
    return { ok: true, path: f };
  }
  const f = onPath("agy", exts, env, platform);
  return f ? { ok: true, path: f } : { ok: false, message: `agy が見つからない。${HINT}` };
}
