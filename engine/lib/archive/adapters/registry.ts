// 取り込み口の一覧。フォルダを見て作る：<プラグイン>/adapters/*/index.ts（同梱）と <ワークスペース>/receivers/adapters/*/index.ts（ワークスペースは hisho init の記録だけで決める。lib/parts-dirs.ts）。
// 同じ名前（Adapter.name）ならワークスペースの方を使う（同梱の見本を写して自分の版にする入口）。読み込めなかった部品は、一覧に入れず、理由を errors に残す
// （設定がその部品を指していれば、その読む先が理由つきの設定の誤り（config）になる。lib/sources.ts の buildSources）。読み込みは loadAdapters() を、各入口（収集役・親・各コマンド）が起動のときに 1 回だけ呼ぶ（読み込み時には何もしない）。
// ワークスペースの部品は ../../.core/adapters/api.ts など（api.ts と、見本の README が「入口から呼ぶ」と名指すファイル）だけで核を呼ぶ（receivers/.core は今の版のプラグインの根。張るのはサーバーの見回りだけ。app/parts-patrol.ts）。
// ここはワークスペースに何も書かない（lib/core-link.ts の約束）
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { checkBrowserAdapter } from "../shared/browser/contract.ts";
import { addCoreHint, partsWorkspace, planAdapterDirs, type AdapterPlan } from "../lib/parts-dirs.ts";
import type { Settings } from "../lib/paths.ts";
import type { Adapter, ItemStore, Source } from "../lib/source.ts";
import { buildSources, readerDeps, type AdapterLoadError } from "../lib/sources.ts";

// dirs：読んだ置き場所（設定の誤りの文に添える）。line：collector.log の「部品：」の行（本文・名前は含まない）
export type LoadedAdapters = { adapters: Adapter[]; errors: AdapterLoadError[]; dirs?: string[]; line?: string };

// dir の下の <名前>/index.ts を、名前順に読み込む（index.ts が Adapter か Adapter の配列を既定で export する）。読み込めなかった部品は errors に足す
export async function loadAdapterDir(dir: string, errors: AdapterLoadError[] = []): Promise<Adapter[]> {
  let names: string[];
  try { names = readdirSync(dir, { withFileTypes: true }).filter((d) => d.isDirectory() || d.isSymbolicLink()).map((d) => d.name).sort(); } catch { return []; }
  const out: Adapter[] = [];
  for (const n of names) {
    const index = join(dir, n, "index.ts");
    if (!existsSync(index)) continue;
    try {
      const m = (await import(pathToFileURL(index).href)).default as Adapter | Adapter[] | undefined;
      const list = Array.isArray(m) ? m : m ? [m] : [];
      if (!list.length || list.some((a) => !a || typeof a.name !== "string" || typeof a.create !== "function")) throw new Error("index.ts の既定の export が Adapter（name と create を持つもの）でない");
      for (const a of list) checkBrowserAdapter(a); // 空・「*」だけの宛先は、部品ごと読み込まない（全部を止める規則になる）
      out.push(...list);
    } catch (e: any) {
      errors.push({ dir: join(dir, n), error: String(e?.message ?? e).split("\n")[0].slice(0, 300) });
    }
  }
  return out;
}

// 同じ名前なら後ろ（ワークスペース）が前（同梱）を置き換える。並びは、最初に出た位置のまま
export function mergeAdapters(...lists: Adapter[][]): Adapter[] {
  const out: Adapter[] = [];
  for (const a of lists.flat()) {
    const i = out.findIndex((x) => x.name === a.name);
    if (i >= 0) out[i] = a;
    else out.push(a);
  }
  return out;
}

// 計画（lib/parts-dirs.ts の planAdapterDirs）の置き場所を順に読み込む
export async function loadAdaptersFromPlan(plan: AdapterPlan): Promise<LoadedAdapters> {
  const errors: AdapterLoadError[] = [...plan.errors];
  const lists: Adapter[][] = [];
  for (const d of plan.dirs) lists.push(await loadAdapterDir(d, errors));
  const hinted = addCoreHint(errors, plan.core);
  const bundled = lists[0]?.length ?? 0;
  const ws = lists.slice(1).reduce((n, l) => n + l.length, 0);
  return { adapters: mergeAdapters(...lists), errors: hinted, dirs: plan.dirs, line: `部品：同梱 ${bundled}・ワークスペース ${ws}（${plan.note}）・読めなかったもの ${hinted.length}` };
}

// 同梱の部品とワークスペースの部品を読み込む（起動のとき 1 回）。dirs は試験用（既定：同梱の adapters と、init の記録のワークスペースの receivers/adapters）
export async function loadAdapters(dirs?: string[], env: Record<string, string | undefined> = process.env): Promise<LoadedAdapters> {
  const plan: AdapterPlan = dirs ? { dirs, core: null, errors: [], note: dirs.slice(1).join("・") || "なし" } : planAdapterDirs({ bundled: import.meta.dir, workspace: partsWorkspace(env) });
  return loadAdaptersFromPlan(plan);
}

// 読み取りだけの道具（知らせ・生存確認・検索）で、設定の読む先を組み立てる
export const readerSources = (loaded: LoadedAdapters, store: ItemStore, settings: Settings): Source[] => buildSources(settings, loaded.adapters, readerDeps(store, settings), loaded.errors, loaded.dirs);
