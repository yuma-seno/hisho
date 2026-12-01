// 試験の置き場所の点検（preload が呼ぶ）。本物の置き場所（%LOCALAPPDATA%\chat-archive）を試験が消す・書き替えないよう、
// 置き場所と設定が一時フォルダの中にないなら投げる
import { resolve, sep } from "node:path";

export const inDir = (p: string, dir: string) => (resolve(p).toLowerCase() + sep).startsWith(resolve(dir).toLowerCase() + sep);
export function assertTestDirs(paths: string[], tmp: string): void {
  const bad = paths.filter((p) => !p || !inDir(p, tmp));
  if (bad.length) throw new Error(`試験の置き場所が一時フォルダでない（${bad.join("・")}）。試験を止める`);
}
