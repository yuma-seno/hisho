// hisho archive <名前> の名前から動かす TS を決める（lib/dispatch.ts が使う）。
// 利用者が打つ名前は PUBLIC だけ（bin/<名前>.ts か daemon/<名前>.ts）。なければ取り込み口が持つスクリプト（Adapter.scripts）。どれでもなければ、あるものの名前を返す
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Adapter } from "./source.ts";

export const PUBLIC_SCRIPTS = ["health", "image", "login", "supervise", "ws-leak"]; // 呼ばせるもの（notify・collector・search・read は呼ばせない。search・read は道具 archive_search・archive_read）
export const SCRIPT_DIRS = ["bin", "daemon"]; // 核が持つスクリプトの置き場（この順で探す）
export type ResolveOpts = { root?: string; adapters?: () => Promise<Adapter[]> };

export async function resolveScript(n: string, o: ResolveOpts = {}): Promise<{ script: string } | { names: string[] }> {
  const root = o.root ?? resolve(import.meta.dir, "..");
  if (PUBLIC_SCRIPTS.includes(n))
    for (const d of SCRIPT_DIRS) {
      const own = join(root, d, `${n}.ts`);
      if (existsSync(own)) return { script: own };
    }
  const adapters = o.adapters ? await o.adapters() : (await (await import("../adapters/registry.ts")).loadAdapters()).adapters;
  const fromAdapters = Object.fromEntries(adapters.flatMap((a) => Object.entries(a.scripts ?? {})));
  if (fromAdapters[n]) return { script: fromAdapters[n] };
  return { names: [...new Set([...PUBLIC_SCRIPTS, ...Object.keys(fromAdapters)])].sort() };
}
