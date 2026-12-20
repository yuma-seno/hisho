// 道具 archive_search・archive_read の口（ArchivePort）。検索は部品（同梱とワークスペースの receivers/adapters。playwright を含みうる）と保存庫の DB を読むので、サーバーの中では動かさず、
// 子プロセス（hisho archive search・read の bin/search.ts・bin/read.ts）に任せる（固まっても時間切れで止める）。出す条件は、保存庫の設定がある PC だけ。
// 実物の子の起こし方・設定の場所は boot/archive-search.ts が wireArchive で渡す（app は保存庫の置き場所を読まない：試験の前置きとぶつからないように）
import type { ArchivePort } from "../core/ports.ts";

export type ArchiveScript = "search" | "read";
export type SearchRun = (script: ArchiveScript, argv: string[], timeoutMs: number) => Promise<{ code: number | null; stdout: string; stderr: string; timedOut: boolean }>;

export const SEARCH_TIMEOUT_MS = 60_000;

export function createArchivePort(d: { enabled(): boolean; run: SearchRun; timeoutMs?: number }): ArchivePort {
  const ms = d.timeoutMs ?? SEARCH_TIMEOUT_MS;
  const call = async (script: ArchiveScript, argv: string[], what: string): Promise<string> => {
    const r = await d.run(script, argv, ms);
    if (r.timedOut) throw new Error(`保存庫の${what}が ${Math.round(ms / 1000)} 秒で終わらなかったので止めた${script === "search" ? "（語を足す・since で範囲を狭める）" : ""}`);
    if (r.code === 2) throw new Error(r.stdout.trim() || r.stderr.trim() || `${what}の指定が悪い`); // 入力の誤り（bin が利用者に見せてよい文を出して 2 で終わる）
    if (r.code !== 0) throw new Error(`保存庫の${what}に失敗した（終了コード ${r.code}）：${(r.stderr.trim() || r.stdout.trim()).slice(-300)}`);
    return r.stdout.trim();
  };
  return { available: () => d.enabled(), search: (argv) => call("search", argv, "検索"), read: (argv) => call("read", argv, "読み取り") };
}

// 本物の口。設定の無い PC では available が false（道具が出ない）。boot が wireArchive で実物に替える
let real: ArchivePort = { available: () => false, search: async () => { throw new Error("保存庫は使えない"); }, read: async () => { throw new Error("保存庫は使えない"); } };
export const wireArchive = (p: ArchivePort) => void (real = p);
export const archivePort: ArchivePort = { available: () => real.available(), search: (argv) => real.search(argv), read: (argv) => real.read(argv) };
