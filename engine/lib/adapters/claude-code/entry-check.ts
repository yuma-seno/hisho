// 決まりの本文（.hisho/AGENTS.md。エンジンが起動のたびに書く）と、それを読み込む入口のファイル（CLAUDE.md の @.hisho/AGENTS.md の行）の組が壊れていないかの確かめ。
// 入口に取り込みの行が無い（古い全文の CLAUDE.md）と、共通の決まりが届かない。取り込みがあるのに本文が無いと、取り込み先が無いまま黙って先へ進み、全員が決まりなしで動く。hisho init とサーバーの起動で確かめる
// paths.ts を読まない（hisho init はワークスペースが決まる前でも動く）
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const ENTRY_FILE = "CLAUDE.md";
export const BODY_FILE = ".hisho/AGENTS.md";

// 入口のファイルに、本文を読み込む行（行ぜんたいが @.hisho/AGENTS.md。コードの囲みの中は読み込まれないが、ここでは行だけを見る）があるか
export const importsBody = (text: string) => /^@\.hisho\/AGENTS\.md[ \t]*\r?$/m.test(text);

// 入口に取り込みの行が無い・取り込みがあるのに本文が無いときの知らせ。問題がなければ null
export function entryProblem(ws: string): string | null {
  const entry = join(ws, ENTRY_FILE);
  if (!existsSync(entry)) return null;
  let text: string;
  try {
    text = readFileSync(entry, "utf8");
  } catch {
    return null;
  }
  if (!importsBody(text))
    return `${ENTRY_FILE} に @${BODY_FILE} の行が無い（古い全文の ${ENTRY_FILE} のまま）。共通の決まりが全員に届いていない。${ENTRY_FILE} の先頭に @${BODY_FILE} と @.hisho/claude-code.md の 2 行を足し、本文の写しは消す（自分で書き足した所は残す）`;
  return existsSync(join(ws, BODY_FILE)) ? null : `${ENTRY_FILE} に @${BODY_FILE} があるのに ${BODY_FILE} が無い。共通の決まりが全員に届いていない。hisho start か hisho init <ワークスペース> で置かれる`;
}

// 起動のとき：問題があれば log と tell（秘書への知らせ）に出す
export function reportEntry(ws: string, log: (m: string) => void, tell: (m: string) => unknown) {
  const p = entryProblem(ws);
  if (!p) return;
  log(`[警告] ${p}`);
  tell(p);
}
