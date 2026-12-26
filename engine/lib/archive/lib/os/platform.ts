// OS ごとに違う呼び出し（プロセスの確かめ・止め方・リンク・既定の置き場所）の約束。ここ以外では OS を直接呼ばない。
// 実装は win32.ts（Windows）と posix.ts（Mac・Linux）。index.ts で process.platform により選ぶ
export interface Platform {
  dataRoot(): string; // アプリの家の置き場所の親（この下の hisho/chat-archive が保存庫の家）
  edgeCandidates(): string[]; // msedge の実行ファイルの既定の場所（見る順）
  commandLine(pid: number): string | null; // プロセスのコマンドライン。確かめられなければ null
  edgeProcesses(): { pid: number; commandLine: string }[]; // 実行ファイルが Edge のプロセスすべて。一覧が取れなければ空
  killTree(pid: number): void; // プロセスを子ごと今すぐ落とす
  linkDir(link: string, target: string): void; // フォルダへのリンク（Windows ではジャンクション）を張る
  unlinkDir(link: string): void; // リンクだけを外す（先の中身には触れない）
}
