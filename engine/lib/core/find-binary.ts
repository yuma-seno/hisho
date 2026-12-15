// CLI 実行ファイル（claude・agy・codex）を PATH と環境変数から見つける共通部品。副作用なし。
// Windows では npm が作る shim（.cmd・.bat）を直接 Bun から spawn できないため、実体の exe か JS + node に解決する。
import { statSync } from "node:fs";
import { posix, win32 } from "node:path";
import { resolveShim } from "./npm-shim.ts";

export type BinaryLaunch = { path: string; node?: string };
export type BinaryResult = { ok: true; launch: BinaryLaunch } | { ok: false; message: string };

export type BinarySpec = {
  bin: string;
  missingName?: string;
  overrideEnv: string;
  hint: string;
  resolveShims?: boolean;
};

const isFile = (f: string) => {
  try {
    return statSync(f).isFile();
  } catch {
    return false;
  }
};

const JS_RE = /\.(?:c|m)?js$/i;

export function pathDirs(env: Record<string, string | undefined>, platform: string): string[] {
  const key = Object.keys(env).find((k) => k.toLowerCase() === "path");
  return (key ? env[key] ?? "" : "")
    .split(platform === "win32" ? ";" : ":")
    .map((d) => d.replace(/^"|"$/g, ""))
    .filter(Boolean);
}

export function onPath(name: string, exts: string[], env: Record<string, string | undefined>, platform: string): string | null {
  const P = platform === "win32" ? win32 : posix;
  for (const d of pathDirs(env, platform)) {
    for (const e of exts) {
      const f = P.join(d, name + e);
      if (isFile(f)) return f;
    }
  }
  return null;
}

function fromFile(file: string, spec: BinarySpec, env: Record<string, string | undefined>, platform: string): BinaryResult {
  if (!spec.resolveShims) return { ok: true, launch: { path: file } };
  const nodeFor = (localNode?: string): BinaryResult | string => {
    if (localNode) return localNode;
    const n = onPath("node", platform === "win32" ? [".exe"] : [""], env, platform);
    return n ?? { ok: false, message: `${file} は JavaScript（node で動かすもの）だが、node が PATH に見つからない。node を入れるか、${spec.hint}` };
  };
  if (platform === "win32" && /\.(?:cmd|bat)$/i.test(file)) {
    const s = resolveShim(file, platform);
    if (!s) return { ok: false, message: `${file}（バッチ）から本体を引けなかった。バッチは Bun から直接起こせない。${spec.hint}` };
    if (!JS_RE.test(s.target)) return { ok: true, launch: { path: s.target } };
    const n = nodeFor(s.localNode);
    return typeof n === "string" ? { ok: true, launch: { path: s.target, node: n } } : n;
  }
  if (JS_RE.test(file)) {
    const n = nodeFor();
    return typeof n === "string" ? { ok: true, launch: { path: file, node: n } } : n;
  }
  return { ok: true, launch: { path: file } };
}

export function findBinary(spec: BinarySpec, env: Record<string, string | undefined> = process.env, platform: string = process.platform): BinaryResult {
  const exts = platform === "win32" ? [".exe", ".cmd", ".bat", ""] : [""];
  const override = env[spec.overrideEnv];
  const P = platform === "win32" ? win32 : posix;
  if (override) {
    let f: string | null = isFile(override) ? override : null;
    if (!f && !/[\\/]/.test(override)) f = onPath(override, exts, env, platform);
    if (!f) {
      return {
        ok: false,
        message: `${spec.overrideEnv}（${override}）が見つからない。正しい場所にするか、${spec.overrideEnv} を外して PATH の ${spec.bin} を使う`,
      };
    }
    return fromFile(spec.resolveShims ? P.resolve(f) : f, spec, env, platform);
  }
  const searchExts = spec.resolveShims && platform === "win32" ? [".exe", ".cmd", ".bat"] : exts;
  const f = onPath(spec.bin, searchExts, env, platform);
  if (!f) return { ok: false, message: `${spec.missingName ?? `${spec.bin} `}が PATH に見つからない。${spec.hint}` };
  return fromFile(f, spec, env, platform);
}
