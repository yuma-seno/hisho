// エンジンが持つ共通の決まり（<パッケージ>/base/）を、起動のたびにワークスペースの .hisho/ へ書く。
//   .hisho/AGENTS.md    ← base/common/AGENTS.md（道具に依らない決まりの本文）
//   .hisho/claude-code.md ← base/claude-code/claude-code.md（今の実行体での読み替えの表）
// 利用者の CLAUDE.md が @.hisho/AGENTS.md と @.hisho/claude-code.md で取り込む。直しても次の起動で戻るので、書き足しは CLAUDE.md へ（1 行目の注意書き）。
// 中身が同じなら書かない。書くときは tmp に書いてから rename（読んでいる最中のものが半端にならない）
import { existsSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { baseText } from "./assets.ts";
import type { SectionContext } from "../core/sections.ts";

export const BASE_NOTE = "<!-- このファイルは hisho が起動のたびに上書きする。直さない。書き足しはワークスペースの入口のファイル（CLAUDE.md）へ -->";
export type BaseFile = { to: string; text: string }; // to はワークスペースからの相対

// 書く対象（置き先 → base/ の中の元）。秘書の本文（base/common/secretary.md）は書かない（定義を読むときにつなぐ）
export const BASE_WRITES: { to: string; src: string }[] = [
  { to: ".hisho/AGENTS.md", src: "common/AGENTS.md" },
  { to: ".hisho/claude-code.md", src: "claude-code/claude-code.md" },
];
export const baseFiles = (ctx?: SectionContext): BaseFile[] => BASE_WRITES.map((w) => ({ to: w.to, text: baseText(w.src, ctx) }));

// 書いたものの相対パスを返す（同じ中身で書かなかったものは入らない）
export function writeBase(ws: string, files: BaseFile[] = baseFiles()): string[] {
  const written: string[] = [];
  for (const f of files) {
    const to = join(ws, f.to);
    const body = `${BASE_NOTE}\n${f.text.replace(/\r\n/g, "\n")}`;
    if (existsSync(to)) {
      try {
        if (readFileSync(to, "utf8") === body) continue;
      } catch {}
    }
    mkdirSync(dirname(to), { recursive: true });
    const tmp = `${to}.tmp-${process.pid}`;
    try {
      writeFileSync(tmp, body);
      renameSync(tmp, to);
    } catch (e) {
      try {
        unlinkSync(tmp);
      } catch {}
      throw e;
    }
    written.push(f.to);
  }
  return written;
}
