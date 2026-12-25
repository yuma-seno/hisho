// Codex・Antigravity に渡すスキルの根。どちらも、渡されたフォルダの .agents/skills/ だけをスキルとして読む（直下の skills/ は読まない）ので、
// 道具・エンジンの根と agents/<名前>/ の skills/ から、そのエージェントに効くものだけを写して、エージェントごとに 1 つの根にまとめる。
// ワークスペース共通の置き場所にしないのは、秘書だけのスキルがほかのエージェントに見えるから。
// シンボリックリンクにしないのは、agy が根の外を指すリンクを読み飛ばすという報告があるから。
// 名前は <渡す元>-<スキル名>：1 つのフォルダに並べるので、渡す元の違う同じ名前が重ならないようにする
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { filesIn, syncFiles } from "./sync-files.ts";

export type SkillSource = { id: string; root: string }; // <root>/skills/<スキル名>/SKILL.md

export const agentSkillsDir = (ws: string, agent: string) => join(ws, ".hisho", "agent-skills", agent);

// 根 dir の中身を sources のとおりにする
export function writeAgentSkills(dir: string, sources: SkillSource[]) {
  const files = new Map<string, Buffer>();
  for (const { id, root } of sources) {
    const skills = join(root, "skills");
    if (!existsSync(skills)) continue;
    for (const skill of readdirSync(skills)) {
      if (!existsSync(join(skills, skill, "SKILL.md"))) continue;
      const name = `${id}-${skill}`;
      for (const rel of filesIn(join(skills, skill))) {
        const bytes = readFileSync(join(skills, skill, rel));
        files.set(`${name}/${rel}`, rel === "SKILL.md" ? Buffer.from(renamed(bytes.toString("utf8"), name)) : bytes);
      }
    }
  }
  syncFiles(join(dir, ".agents", "skills"), files);
}

// SKILL.md の先頭の設定の name: を置き換える（無ければ足す）
function renamed(text: string, name: string) {
  const body = text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const head = body.match(/^---\n([\s\S]*?)\n---\n/);
  if (!head) return `---\nname: ${name}\n---\n\n${body}`;
  const rest = head[1]!.split("\n").filter((l) => !/^name\s*:/.test(l));
  return `---\n${[`name: ${name}`, ...rest].join("\n")}\n---\n${body.slice(head[0].length)}`;
}
