// ワークスペースの skills-add/<プラグイン名>/<スキル名>/before.md・after.md を、組み込みのスキル（版のフォルダの base/claude-code/plugins/）の
// 本文の前後に差し込んで、.hisho/plugins/<プラグイン名>/ に書き出す。組み込みのスキルは更新のたびに版のフォルダごと入れ替わり、
// 版のフォルダへの書き込みは断られるので、直すのではなく写して合成する（利用者の文はワークスペースに残す＝更新で消えない）。
//
// 渡す根を選ぶのは engineSkillKits（.hisho/plugins/ にあればそちら、無ければ版のフォルダ）。書き足しの無いプラグインには何も書かず、
// 前の書き出しがあれば消す（版のフォルダの根に戻す）。1 つの根を丸ごと渡すので、書き足しのあるプラグインは全スキルを写す。
// writeBase と同じく、同じ中身なら書かない・tmp に書いてから rename。書き足しを直したときに効くのは、次に起こし直した会話から
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { ENGINE_SKILL_PLUGINS, skillRoot } from "../app/tool-kits.ts";
import { applySections, type SectionContext } from "../core/sections.ts";
import { baseContext } from "./assets.ts";

export const SKILL_ADD_DIR = "skills-add"; // ワークスペース直下（利用者のもの。更新で消えない）
export const SKILLS_OUT = ".hisho/plugins"; // 合成したスキルの置き先（エンジンが起動のたびに書く）
export type SkillAdd = { before: string; after: string };

// ワークスペースの書き足し（プラグイン名 → スキル名 → 前後の文）。before.md・after.md のどちらかがあれば、そのスキルに書き足しがある
export function skillAdds(ws: string, dir: string = join(ws, SKILL_ADD_DIR)): Map<string, Map<string, SkillAdd>> {
  const out = new Map<string, Map<string, SkillAdd>>();
  for (const plugin of dirsIn(dir)) {
    for (const skill of dirsIn(join(dir, plugin))) {
      const read = (name: string) => {
        const p = join(dir, plugin, skill, name);
        return existsSync(p) ? readFileSync(p, "utf8").replace(/\r\n/g, "\n") : "";
      };
      const add = { before: read("before.md"), after: read("after.md") };
      if (!add.before.trim() && !add.after.trim()) continue; // 空白だけのファイルは書き足しと見なさない
      const per = out.get(plugin) ?? new Map<string, SkillAdd>();
      per.set(skill, add);
      out.set(plugin, per);
    }
  }
  return out;
}

// 組み込みのスキルに前後の文を差し込む。先頭の設定（frontmatter。name・description）は組み込み側のものをそのまま使う
export function composeSkill(text: string, add: SkillAdd): string {
  const head = text.match(/^---\n[\s\S]*?\n---\n/); // 無ければ本文だけのスキル
  const front = (head?.[0] ?? "").trimEnd();
  const body = text.slice(head?.[0].length ?? 0).trim();
  return `${[front, add.before.trim(), body, add.after.trim()].filter(Boolean).join("\n\n")}\n`;
}

// 書き足しを .hisho/plugins/ に書き出す。書いたもの（ワークスペースからの相対）を返す。知らないプラグイン・スキル名は、何も書く前に投げる
export function writeSkillAdds(ws: string, ctx: SectionContext = baseContext(process.platform, ws)): string[] {
  const adds = skillAdds(ws);
  const plugins: string[] = Object.values(ENGINE_SKILL_PLUGINS);
  for (const [plugin, per] of adds) {
    if (!plugins.includes(plugin)) throw new Error(`${SKILL_ADD_DIR}/${plugin}/ に対応する組み込みのスキルが無い（プラグインは: ${plugins.join("・")}）`);
    for (const skill of per.keys()) if (!existsSync(join(skillRoot(plugin), "skills", skill))) throw new Error(`${SKILL_ADD_DIR}/${plugin}/${skill}/ に対応するスキルが無い（スキルは ${plugin} の skills/ の中の名前）`);
  }
  const written: string[] = [];
  for (const plugin of plugins) {
    const dir = join(ws, SKILLS_OUT, plugin);
    const per = adds.get(plugin);
    if (!per) {
      rmSync(dir, { recursive: true, force: true }); // 書き足しをやめたら、版のフォルダの根に戻す
      continue;
    }
    for (const rel of syncFiles(dir, pluginFiles(plugin, per, ctx))) written.push(`${SKILLS_OUT}/${plugin}/${rel}`);
  }
  return written;
}

// プラグイン 1 つ分の書き出し（.hisho/plugins/<名前>/ からの相対 → 中身）。書き足しの無いスキルも写す（根を丸ごと渡すため）
function pluginFiles(plugin: string, adds: Map<string, SkillAdd>, ctx: SectionContext): Map<string, Buffer> {
  const root = skillRoot(plugin);
  const files = new Map<string, Buffer>();
  for (const rel of filesIn(root)) {
    if (!rel.endsWith(".md")) {
      files.set(rel, readFileSync(join(root, rel))); // 本文でないファイルはそのまま
      continue;
    }
    const text = applySections(readFileSync(join(root, rel), "utf8").replace(/\r\n/g, "\n"), ctx, `${plugin}/${rel}`);
    const skill = rel.match(/^skills\/([^/]+)\/SKILL\.md$/)?.[1];
    const add = skill ? adds.get(skill) : undefined;
    files.set(rel, Buffer.from(add ? composeSkill(text, add) : text));
  }
  return files;
}

// 書き出し先を files のとおりにする：違うものだけ書く（tmp に書いてから rename）。files に無いファイルは消す（版で消えた・書き足しをやめた分）
function syncFiles(dir: string, files: Map<string, Buffer>): string[] {
  const written: string[] = [];
  for (const [rel, bytes] of files) {
    const to = join(dir, rel);
    if (existsSync(to)) {
      try {
        if (readFileSync(to).equals(bytes)) continue;
      } catch {}
    }
    mkdirSync(dirname(to), { recursive: true });
    const tmp = `${to}.tmp-${process.pid}`;
    try {
      writeFileSync(tmp, bytes);
      renameSync(tmp, to);
    } catch (e) {
      try {
        unlinkSync(tmp);
      } catch {}
      throw e;
    }
    written.push(rel);
  }
  if (existsSync(dir)) for (const rel of filesIn(dir)) if (!files.has(rel)) rmSync(join(dir, rel));
  return written;
}

const dirsIn = (dir: string): string[] => {
  try {
    return readdirSync(dir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();
  } catch {
    return [];
  }
};

// フォルダの中のファイル（rel は / 区切り）
function filesIn(root: string, rel = ""): string[] {
  const out: string[] = [];
  for (const d of readdirSync(rel ? join(root, rel) : root, { withFileTypes: true })) {
    const r = rel ? `${rel}/${d.name}` : d.name;
    if (d.isDirectory()) out.push(...filesIn(root, r));
    else if (d.isFile()) out.push(r);
  }
  return out;
}
