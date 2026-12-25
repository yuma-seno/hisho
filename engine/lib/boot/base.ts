// エンジンが持つ共通の決まり（<パッケージ>/base/）を、起動のたびにワークスペースの .hisho/ へ書く。
//   .hisho/AGENTS.md    ← base/common/AGENTS.md（道具に依らない決まりの本文）
//   .hisho/claude-code.md ← base/claude-code/claude-code.md（今の実行体での読み替えの表）
// 利用者の CLAUDE.md が @.hisho/AGENTS.md と @.hisho/claude-code.md で取り込む。直しても次の起動で戻るので、書き足しは CLAUDE.md へ（1 行目の注意書き）。
// 中身が同じなら書かない。書くときは tmp に書いてから rename（読んでいる最中のものが半端にならない）
import { existsSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { ENGINE_SKILL_PLUGINS, engineSkillKits, skillRoot } from "../app/tool-kits.ts";
import { baseOpenPath, baseText } from "./assets.ts";
import type { SectionContext } from "../core/sections.ts";

export const BASE_NOTE = "<!-- このファイルは hisho が起動のたびに上書きする。直さない。書き足しはワークスペースの入口のファイル（CLAUDE.md）へ -->";
export type BaseFile = { to: string; text: string }; // to はワークスペースからの相対

// 書く対象（置き先 → base/ の中の元）。秘書の本文（base/common/secretary.md）は書かない（定義を読むときにつなぐ）
export const BASE_WRITES: { to: string; src: string }[] = [
  { to: ".hisho/AGENTS.md", src: "common/AGENTS.md" },
  { to: ".hisho/claude-code.md", src: "claude-code/claude-code.md" },
];
export const baseFiles = (ctx?: SectionContext): BaseFile[] => BASE_WRITES.map((w) => ({ to: w.to, text: baseText(w.src, ctx) }));

// CLAUDE.md を読まない実行体には、.hisho/ のファイルは届かないので、同じ元から会話の指示に入れる（claude-code は空）。
// 根に入口のファイルを置く形にしないのは、実行体がそれを読むことに依るため。
const IN_INSTRUCTIONS = ["antigravity", "codex"];
export function runtimeRules(runtime: string, isSecretary: boolean): string {
  if (!IN_INSTRUCTIONS.includes(runtime)) return "";
  // 指示は会話に残り続けるので、版のフォルダのパスは渡さない（更新で消える）
  const skills = engineSkillKits(isSecretary).map(({ id, root }) => {
    const stable = root === skillRoot(id) ? baseOpenPath(`claude-code/plugins/${id}`) : root;
    return `- ${id === ENGINE_SKILL_PLUGINS.all ? "全員" : "秘書"}: ${join(stable, "skills")}/<名前>/SKILL.md`;
  });
  return [baseText("common/AGENTS.md"), baseText(`${runtime}/${runtime}.md`), "## エンジンのスキルの場所", "", ...skills, ""].join("\n");
}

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
