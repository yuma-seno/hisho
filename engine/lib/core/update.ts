// 更新（新しい版が入った）のあとの起こし直しの時機。何も読まない・呼ばない（時刻・状態を引数で受ける純粋な関数）。
// 決まり：全会話が手すき（作業中なし・許可のカードなし）のまま quietMs（既定 1 分）続いたら、または気づいてから capMs（既定 30 分）たったら起こし直す。
export const QUIET_MS = 60_000;
export const CAP_MS = 30 * 60_000;

export type UpdateDueIn = {
  since: number; // 新しい版に気づいた時刻
  now: number;
  allIdle: boolean; // いま全会話が手すき（作業中なし・許可のカードなし）か
  idleSince: number | null; // 手すきが続き始めた時刻。手すきでなければ null
  capMs: number;
  quietMs: number;
};
export function updateDue(i: UpdateDueIn): boolean {
  if (i.now - i.since >= i.capMs) return true;
  return i.allIdle && i.idleSince !== null && i.now - i.idleSince >= i.quietMs;
}

// 手すきが続き始めた時刻の更新（手すきでなくなったら null に戻す。続いていれば前のまま）
export const nextIdleSince = (prev: number | null, allIdle: boolean, now: number): number | null => (allIdle ? (prev ?? now) : null);

// 全会話が手すきか：作業中でなく、許可のカードがなく、起こしている最中・待ちでもない（閉じている・手すきの会話は数えない）
// holds：新しい版の session.json の会話で、閉じて（blocked）届け物（waiting）を持っている。控えに書けないので、起こし直すと黙って失う（手すきとして数えない）
export type IdleRow = { busy: boolean; cards: number; phase: string; holds?: boolean };
export const allIdle = (rows: Iterable<IdleRow>): boolean => {
  for (const r of rows) if (r.busy || r.cards > 0 || r.phase === "starting" || r.phase === "queued" || r.holds) return false;
  return true;
};
