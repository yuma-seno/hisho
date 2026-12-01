// 文字と JSON のファイルを読む入口（先頭の BOM を取る）。依存を持たない。
// Windows のメモ帳・PowerShell が書いた UTF-8（BOM 付き）でも、設定・定義が同じように読めるようにする。読めなければ投げる（受け方は呼ぶ側）
import { readFileSync } from "node:fs";

export const stripBom = (s: string) => (s.charCodeAt(0) === 0xfeff ? s.slice(1) : s);
export const readText = (file: string): string => stripBom(readFileSync(file, "utf8"));
export const readJson = (file: string): unknown => JSON.parse(readText(file));
