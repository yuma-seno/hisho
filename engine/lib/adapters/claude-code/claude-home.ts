// Claude Code が、設定と会話をどこに置くか（Claude Code の置き場所の決め方は、ここだけが持つ）。副作用なし・paths.ts を読まない。
// 会話の中身は、Claude Code が普段どおり書く。<置き場所>/projects/<ルートの英数字以外を - にした名前>/<会話 ID>.jsonl（C:\a\b-c → C--a-b-c）
import { homedir } from "node:os";
import { join } from "node:path";

// Claude Code の置き場所（設定・会話。CLAUDE_CONFIG_DIR で変えられる）
export const claudeDir = (env: Record<string, string | undefined> = process.env) => env.CLAUDE_CONFIG_DIR ?? join(homedir(), ".claude");

// projects/ の下の名前：パスの英数字以外を、JavaScript の文字（UTF-16 の 1 単位）ごとに - にしたもの。
// 日本語は 1 字が - 1 つ（絵文字などの 2 単位の字は - 2 つ）。手元の ~/.claude/projects の名前で確かめた
export const projectDirName = (root: string) => root.replace(/[^A-Za-z0-9]/g, "-");

// 200 文字を超えると、後ろにハッシュが付いて切られる（その決め方は再現しない。見つからないものとして扱う：null）
const MAX_NAME = 200;
export const projectName = (root: string): string | null => {
  const n = projectDirName(root);
  return n.length > MAX_NAME ? null : n;
};

// 会話 ID から会話ファイルの場所を引く関数（root はワークスペース。boot が渡す）
export const transcriptPathOf = (claude: string, root: string) => (sid: string) => join(claude, "projects", projectDirName(root), `${sid}.jsonl`);
