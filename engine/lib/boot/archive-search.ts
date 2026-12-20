// 道具 archive_search・archive_read の本物の口をつなぐ（server.ts が起動のはじめに呼ぶ）：保存庫の設定（settings.json）がある PC だけ道具を出し、
// 検索・読み取りは子プロセス `bun <保存庫>/bin/<search|read>.ts <引数>` で動かす（時間切れで木ごと止める）
import { existsSync } from "node:fs";
import { join } from "node:path";
import { createArchivePort, wireArchive, type SearchRun } from "../app/archive-search.ts";
import { PLUGIN_ROOT } from "../archive/lib/core-link.ts";
import { DATA_DIR, SETTINGS_PATH } from "../archive/lib/paths.ts";
import { killTree } from "../os/proc.ts";
import { processHost } from "./os-host.ts";

export const searchChild: SearchRun = async (script, argv, timeoutMs) => {
  const p = Bun.spawn([process.execPath, join(PLUGIN_ROOT, "bin", `${script}.ts`), ...argv], {
    cwd: DATA_DIR,
    stdout: "pipe",
    stderr: "pipe",
    windowsHide: true,
    env: { ...process.env, ...processHost.tagEnv("archive-search") } as Record<string, string>,
  });
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    killTree(p.pid);
  }, timeoutMs);
  try {
    const text = (s: ReadableStream<Uint8Array>) => new Response(s).text();
    const [stdout, stderr, code] = await Promise.all([text(p.stdout), text(p.stderr), p.exited]);
    return { code, stdout, stderr, timedOut };
  } finally {
    clearTimeout(timer);
  }
};

export function wireArchiveSearch(): void {
  wireArchive(createArchivePort({ enabled: () => existsSync(SETTINGS_PATH), run: searchChild }));
}
