// 使う Claude Code の実行体を決める（exe は SDK の中の実行体を持たない：利用者の道具を使う）。副作用なし。
// Windows では npm で入れると PATH にあるのは claude.cmd（バッチの shim）だけで、Bun の spawn は .cmd に引数を付けると EINVAL で落ちる。
// そこで claude.exe を先に探し、無ければ shim の中身から本体（native の exe か cli.js）を引く。cli.js は node で動かす
// （SDK は .js などで終わる指定を「executable（node）で動かす JS」として扱う。executable に node の場所を渡す）
import { readFileSync, statSync } from "node:fs";
import { posix, win32 } from "node:path";

export type ClaudeLaunch = { path: string; node?: string }; // node は path が JS のときの実行役
export type ClaudeResult = { ok: true; launch: ClaudeLaunch } | { ok: false; message: string };

const isFile = (f: string) => {
  try {
    return statSync(f).isFile();
  } catch {
    return false;
  }
};
const JS = /\.(?:c|m)?js$/i;
const HINT = "Claude Code（claude）を入れる（npm i -g @anthropic-ai/claude-code）か、環境変数 HISHO_CLAUDE に claude.exe か cli.js の場所を渡す";

// PATH の中身（Windows は Path でも PATH でも）
const pathDirs = (env: Record<string, string | undefined>, platform: string) => {
  const key = Object.keys(env).find((k) => k.toLowerCase() === "path");
  return (key ? env[key] ?? "" : "").split(platform === "win32" ? ";" : ":").map((d) => d.replace(/^"|"$/g, "")).filter(Boolean);
};

// PATH から、名前に拡張子を付けて探す（フォルダごとに、拡張子の順で）
function onPath(name: string, exts: string[], env: Record<string, string | undefined>, platform: string): string | null {
  const P = platform === "win32" ? win32 : posix;
  for (const d of pathDirs(env, platform)) for (const e of exts) if (isFile(P.join(d, name + e))) return P.join(d, name + e);
  return null;
}

// npm が作る shim（claude.cmd）から、本体のパスを引く。引けなければ null。
// 形：`"%_prog%"  "%dp0%\node_modules\@anthropic-ai\claude-code\cli.js" %*`（node で動かす）か、本体の exe を直接呼ぶ行
export function resolveShim(shim: string, platform: string = process.platform): { target: string; localNode?: string } | null {
  const P = platform === "win32" ? win32 : posix;
  let text: string;
  try {
    text = readFileSync(shim, "utf8");
  } catch {
    return null;
  }
  const dir = P.dirname(shim);
  let target: string | null = null;
  for (const m of text.matchAll(/"([^"\r\n]*(?:%~dp0|%dp0%)[^"\r\n]*)"/gi)) {
    const rest = m[1].replace(/%~dp0|%dp0%/gi, "").replace(/^[\\/]+/, "");
    if (!rest || /%/.test(rest)) continue; // 変数の入った行（%_prog% など）は本体ではない
    const p = P.resolve(dir, rest.replace(/[\\/]/g, P.sep));
    if (/(^|[\\/])node(\.exe)?$/i.test(p)) continue;
    if ((/\.exe$/i.test(p) || JS.test(p)) && isFile(p)) target = p; // 最後に出てくるものが、実際に呼ぶもの
  }
  if (!target) return null;
  const local = P.join(dir, "node.exe");
  return { target, localNode: JS.test(target) && isFile(local) ? local : undefined };
}

// 与えられた 1 つのパス（実在する）を、起こせる形にする
function fromFile(file: string, env: Record<string, string | undefined>, platform: string): ClaudeResult {
  const nodeFor = (localNode?: string): ClaudeResult | string => {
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

// Claude Code の場所を決める。override（HISHO_CLAUDE）があればそれ（パスでも PATH の名前でも）。なければ PATH の claude
export function findClaude(env: Record<string, string | undefined> = process.env, platform: string = process.platform): ClaudeResult {
  const override = env.HISHO_CLAUDE;
  const P = platform === "win32" ? win32 : posix;
  if (override) {
    let f: string | null = isFile(override) ? override : null;
    if (!f && !/[\\/]/.test(override)) f = onPath(override, platform === "win32" ? [".exe", ".cmd", ".bat", ""] : [""], env, platform);
    if (!f) return { ok: false, message: `HISHO_CLAUDE（${override}）が見つからない。正しい場所にするか、HISHO_CLAUDE を外して PATH の claude を使う` };
    return fromFile(P.resolve(f), env, platform);
  }
  // フォルダごとに、claude.exe（本体）→ claude.cmd（npm の shim）の順
  const f = onPath("claude", platform === "win32" ? [".exe", ".cmd", ".bat"] : [""], env, platform);
  if (!f) return { ok: false, message: `claude（Claude Code）が PATH に見つからない。${HINT}` };
  return fromFile(f, env, platform);
}

