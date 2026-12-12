// Codex CLI（codex）の置き場所。npm（@openai/codex）や brew で入り、PATH に codex が 1 本置かれる（HISHO_CODEX で差し替えられる）。
// Claude Code のような shim（.cmd → cli.js）は無いので、実在するファイルをそのまま起こす
import { statSync } from "node:fs";
import { posix, win32 } from "node:path";

export type CodexResult = { ok: true; path: string } | { ok: false; message: string };

const HINT = "Codex CLI（codex）を入れる（npm install -g @openai/codex）か、環境変数 HISHO_CODEX に codex の場所を渡す";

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

// codex の場所を決める。override（HISHO_CODEX）があればそれ（パスでも PATH の名前でも）。なければ PATH の codex
export function findCodex(env: Record<string, string | undefined> = process.env, platform: string = process.platform): CodexResult {
  const exts = platform === "win32" ? [".exe", ".cmd", ".bat", ""] : [""];
  const override = env.HISHO_CODEX;
  if (override) {
    const f = isFile(override) ? override : /[\\/]/.test(override) ? null : onPath(override, exts, env, platform);
    if (!f) return { ok: false, message: `HISHO_CODEX（${override}）が見つからない。正しい場所にするか、HISHO_CODEX を外して PATH の codex を使う` };
    return { ok: true, path: f };
  }
  const f = onPath("codex", exts, env, platform);
  return f ? { ok: true, path: f } : { ok: false, message: `codex が見つからない。${HINT}` };
}
