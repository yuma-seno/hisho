import { createHash, randomBytes } from "node:crypto";

export const log = (...a: unknown[]) => console.log(new Date().toISOString(), ...a);
export const sha = (s: string | Buffer) => createHash("sha256").update(s).digest("hex").slice(0, 16);
export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
// 画面に出すお知らせなどの ID（会話ファイルの uuid とは重ならない形）
export const localId = (prefix: string) => `${prefix}${Date.now()}${randomBytes(2).toString("hex")}`;

export function die(msg: string): never {
  console.error(msg);
  process.exit(1);
}
