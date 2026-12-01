// 引き継ぎに失敗して戻るとき、新しい側が共有の置き場（data/）に書いたものの片づけ（boot/handoff.ts の cleanupNewSide の本物）。
// 置き場所は引数で受ける（試験は一時フォルダを渡す）。新しい側（見守り役・サーバー）は、呼ぶ前に止まっていること
import { readFileSync, unlinkSync, writeFileSync } from "node:fs";

export type NewSideFiles = {
  pauseReq: string; // 落ち続けた印（中身が crashed）。新しい側が書いたものだけ消す（利用者の「一時停止」は、中身が空なので残す）
  serverPid: string;
  serverReady: string;
  supervisorPid: string;
};

const rm = (f: string) => {
  try {
    unlinkSync(f);
  } catch {}
};

export function cleanupNewSide(f: NewSideFiles, selfPid: number, killWorkspace: () => void) {
  let why: string | null = null;
  try {
    why = readFileSync(f.pauseReq, "utf8").trim();
  } catch {}
  if (why === "crashed") rm(f.pauseReq);
  rm(f.serverReady);
  rm(f.serverPid); // 止まったサーバーの PID（古い側のサーバーは、引き継ぎの前に終わっている）
  killWorkspace(); // 新しいサーバーが立て直した会話のプロセス
  writeFileSync(f.supervisorPid, String(selfPid)); // 新しい見守り役が書いた自分の番号を、生きている古い側の番号に戻す
}
