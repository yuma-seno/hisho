// 画面の「押すと開く」（WebSocket の more）の返しを作る。会話ファイルから読んだ全文（More）を、画面に渡してよい形にする。
// 純粋な関数だけ（試験が直接呼ぶ）。秘密の置き場所のファイルを開く道具は、入力も結果も渡さない（ファイルを開く画面と同じ断り）
import type { More } from "../core/ports.ts";
import { isSecretPath, SECRET_MSG } from "../core/fileview.ts";

export function moreReply(m: More | null): Omit<More, "path"> & { note?: string } {
  if (!m) return { missing: "gone" };
  const { path, ...rest } = m;
  if (path && isSecretPath(path)) return { missing: "gone", note: SECRET_MSG };
  return rest;
}
