// 部品（adapters/registry.ts）を読む場所の計画。ファイルは読むだけで、何も書かない（.core を張るのはサーバーの見回りだけ。app/parts-patrol.ts）。
// 読むのは、同梱（プラグインの adapters/）と、ワークスペースの receivers/adapters/ だけ。ワークスペースは `hisho init` の記録
// （<hisho の家>/config.json の workspace）だけで決める：--workspace・HISHO_WORKSPACE は見ない（受信機は PC に 1 つで、どのプロセスから起こしても同じ部品を読むため）。
// 記録の読み方は boot/home.ts の readHomeConfig と同じ（archive と boot は互いに import しないので、試験で突き合わせる）。
import { lstatSync, readFileSync } from "node:fs";
import { join } from "node:path";
import * as stage from "../../../../install/stage.cjs";
import type { AdapterLoadError } from "./sources.ts";

export type LstatLike = (p: string) => { isSymbolicLink(): boolean } | null;
const realLstat: LstatLike = (p) => {
  try { return lstatSync(p); } catch { return null; }
};

// hisho init が覚えたワークスペース（文字列でなければ undefined）
export function partsWorkspace(env: Record<string, string | undefined> = process.env): string | undefined {
  try {
    const raw = readFileSync(join(stage.hishoHome(env), "config.json"), "utf8");
    const o = JSON.parse(raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw);
    return o && typeof o === "object" && !Array.isArray(o) && typeof o.workspace === "string" && o.workspace ? o.workspace : undefined;
  } catch {
    return undefined;
  }
}

export const receiversDir = (workspace: string) => join(workspace, "receivers");
export const partsCoreLink = (workspace: string) => join(receiversDir(workspace), ".core");
export const partsAdaptersDir = (workspace: string) => join(receiversDir(workspace), "adapters");

// 読んだ置き場所の説明（collector.log の「部品：」の行に出す）
export type AdapterPlan = { dirs: string[]; core: string | null; errors: AdapterLoadError[]; note: string };

// 同梱 → ワークスペースの順（同じ Adapter.name ならあとのワークスペースが勝つ）。
// 記録がない：同梱だけ。.core があるのにジャンクションでない（コピー・zip・バックアップから戻したとき）：古い核の写しを読んで版が黙って混ざらないよう、ワークスペースの部品は読まない
export function planAdapterDirs(o: { bundled: string; workspace: string | undefined; lstat?: LstatLike }): AdapterPlan {
  const { bundled, workspace } = o;
  if (!workspace) return { dirs: [bundled], core: null, errors: [], note: "ワークスペースの記録なし" };
  const lstat = o.lstat ?? realLstat;
  const core = partsCoreLink(workspace);
  const st = lstat(core);
  if (st && !st.isSymbolicLink())
    return { dirs: [bundled], core, errors: [{ dir: core, error: `${core} がジャンクションでない。ワークスペースの部品は読んでいない（設定がワークスペースの部品を指していれば、その読む先は設定の誤り（config）になる（ほかの読む先は読む））。それを消せば、サーバーが 1 分以内に張り直す` }], note: "読まなかった（.core がジャンクションでない）" };
  return { dirs: [bundled, partsAdaptersDir(workspace)], core, errors: [], note: partsAdaptersDir(workspace) };
}

// .core がまだない（サーバーが張る前）ときに、部品が ../../.core で落ちたとき、理由に添える
export const CORE_MISSING_HINT = "receivers/.core がまだない（サーバーが 1 分以内に張る）。張られたら hisho archive supervise stop（親ごと起こし直す。常駐の子も読み直す）";
export function addCoreHint(errors: AdapterLoadError[], core: string | null, lstat: LstatLike = realLstat): AdapterLoadError[] {
  if (!core || lstat(core)) return errors;
  return errors.map((e) => (e.error.includes(".core") ? { ...e, error: `${e.error}。${CORE_MISSING_HINT}` } : e));
}
