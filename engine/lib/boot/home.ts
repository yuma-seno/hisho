// エンジン（hisho）の「家」と、ワークスペースの場所の決め方。副作用のない小さな関数だけ（paths.ts より前に読める）。
// - 家：%LOCALAPPDATA%\hisho（Windows 以外は $XDG_DATA_HOME か ~/.local/share の hisho）。config.json に init が覚えた場所を持つ
// - ワークスペースの場所：--workspace <dir> → 環境変数 HISHO_WORKSPACE → config.json の workspace
// - 時計の家（clockHome）は os/app-home.ts（app の work.ts も読むため）
import { existsSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { appHome } from "../os/app-home.ts";
import { readJson } from "../core/read-text.ts";

export const hishoHome = (env = process.env) => appHome("hisho", env);
export const homeConfigFile = (env = process.env) => join(hishoHome(env), "config.json");

export function readHomeConfig(env = process.env): { workspace?: string } {
  try {
    const o = readJson(homeConfigFile(env));
    return o && typeof o === "object" && !Array.isArray(o) ? o : {};
  } catch {
    return {};
  }
}

// init が決めた場所を覚える（ほかのキーは残す）。前に覚えていた場所を返す（呼ぶ側が、切り替わったことを知らせる）
export function rememberWorkspace(ws: string, env = process.env): string | undefined {
  const file = homeConfigFile(env);
  const before = readHomeConfig(env);
  const cfg = { ...before, workspace: resolve(ws) };
  mkdirSync(dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  writeFileSync(tmp, JSON.stringify(cfg, null, 2) + "\n");
  renameSync(tmp, file);
  return typeof before.workspace === "string" ? before.workspace : undefined;
}

// コマンドラインの `--name 値` と `--name=値`。無ければ undefined
export function flagValue(argv: string[], name: string): string | undefined {
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === `--${name}`) return argv[i + 1];
    if (argv[i].startsWith(`--${name}=`)) return argv[i].slice(name.length + 3);
  }
  return undefined;
}

// ワークスペースの場所。決められなければ null
export function resolveWorkspace(argv: string[] = Bun.argv.slice(2), env = process.env): string | null {
  const v = flagValue(argv, "workspace") || env.HISHO_WORKSPACE || readHomeConfig(env).workspace;
  return v ? resolve(v) : null;
}

// init 済みか（秘書の定義がある）
export const isWorkspace = (ws: string) => existsSync(join(ws, "agents", "secretary", "agent.md"));
