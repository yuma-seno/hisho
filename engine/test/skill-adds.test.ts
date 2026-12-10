// スキルへの書き足し（lib/boot/skill-adds.ts）：ワークスペースの skills-add/ を、組み込みのスキルの前後に差し込んで .hisho/plugins/ に書き出す。
// 実物のスキル（base/claude-code/plugins/）と、試験ごとの一時ワークスペースを使う
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { engineSkillKits, skillRoot } from "../lib/app/tool-kits.ts";
import { composeSkill, SKILLS_OUT, skillAdds, writeSkillAdds } from "../lib/boot/skill-adds.ts";
import type { SectionContext } from "../lib/core/sections.ts";

const root = mkdtempSync(join(tmpdir(), "aw-skill-adds-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
let n = 0;
const fresh = () => join(root, `w${++n}`);
const write = (ws: string, rel: string, body: string) => {
  mkdirSync(join(ws, rel, ".."), { recursive: true });
  writeFileSync(join(ws, rel), body);
};
const read = (ws: string, rel: string) => readFileSync(join(ws, rel), "utf8").replaceAll("\r\n", "\n");
const builtin = (plugin: string, skill: string) => readFileSync(join(skillRoot(plugin), "skills", skill, "SKILL.md"), "utf8").replaceAll("\r\n", "\n");
const darwin: SectionContext = { platform: "darwin", archive: false, receivers: false };
const win: SectionContext = { platform: "win32", archive: true, receivers: false };

describe("skillAdds（ワークスペースの書き足し）", () => {
  test("plugins/<名前>/<スキル>/before.md・after.md。片方だけでもよく、どちらも無ければ書き足しではない", () => {
    const ws = fresh();
    write(ws, "skills-add/hisho/writing/before.md", "前の文\n");
    write(ws, "skills-add/hisho/writing/after.md", "後の文\n");
    write(ws, "skills-add/hisho-secretary/onboarding/after.md", "秘書の文\n");
    write(ws, "skills-add/hisho/review-and-test/before.md", "  \n"); // 空白だけは書き足しと見なさない
    mkdirSync(join(ws, "skills-add/hisho/deck-making"), { recursive: true }); // 空のフォルダも同じ
    const adds = skillAdds(ws);
    expect([...adds.keys()]).toEqual(["hisho", "hisho-secretary"]);
    expect(adds.get("hisho")!.get("writing")).toEqual({ before: "前の文\n", after: "後の文\n" });
    expect(adds.get("hisho")!.has("deck-making")).toBe(false);
    expect(adds.get("hisho")!.has("review-and-test")).toBe(false);
    expect(adds.get("hisho-secretary")!.get("onboarding")).toEqual({ before: "", after: "秘書の文\n" });
    expect(skillAdds(fresh()).size).toBe(0); // 無ければ空
  });
});

describe("composeSkill（組み込みの本文の前後に差し込む）", () => {
  test("先頭の設定（frontmatter）は組み込み側のまま。前の文は設定のすぐ後、後の文はいちばん後ろ", () => {
    const out = composeSkill("---\nname: s\ndescription: d\n---\n\n# 見出し\n\n本文\n", { before: "前\n", after: "後\n" });
    expect(out).toBe("---\nname: s\ndescription: d\n---\n\n前\n\n# 見出し\n\n本文\n\n後\n");
    expect(composeSkill("---\nname: s\ndescription: d\n---\n\n本文\n", { before: "", after: "後\n" })).toBe("---\nname: s\ndescription: d\n---\n\n本文\n\n後\n");
    expect(composeSkill("---\nname: s\ndescription: d\n---\n\n本文\n", { before: "前\n", after: "" })).toBe("---\nname: s\ndescription: d\n---\n\n前\n\n本文\n");
  });
});

describe("writeSkillAdds（.hisho/plugins/ に書き出す）", () => {
  test("書き足しのあるスキルだけ合成し、プラグインのほかのスキルも写す。書いたものを返し、2 回目は何も書かない", () => {
    const ws = fresh();
    write(ws, "skills-add/hisho/writing/before.md", "ワークスペースの前の文\n");
    write(ws, "skills-add/hisho/writing/after.md", "ワークスペースの後の文\n");
    const wrote = writeSkillAdds(ws, win);
    expect(wrote).toContain(`${SKILLS_OUT}/hisho/skills/writing/SKILL.md`);
    const composed = read(ws, `${SKILLS_OUT}/hisho/skills/writing/SKILL.md`);
    expect(composed).toContain("ワークスペースの前の文");
    expect(composed).toContain("ワークスペースの後の文");
    // 前の文は本文の前（見出しより前）、後の文は本文の後ろ（いちばん後ろ）
    expect(composed.indexOf("ワークスペースの前の文")).toBeLessThan(composed.indexOf("# 書き方"));
    expect(composed.trimEnd().endsWith("ワークスペースの後の文")).toBe(true);
    expect(composed.startsWith("---\nname: writing\ndescription: ")).toBe(true); // 設定は組み込み側のまま
    // ほかのスキルも写す（根を丸ごと渡すので、写さないとそのスキルが会話から消える）
    for (const skill of ["deck-making", "receivers", "review-and-test", "sources", "writing"])
      expect(existsSync(join(ws, SKILLS_OUT, "hisho", "skills", skill, "SKILL.md")), skill).toBe(true);
    expect(read(ws, `${SKILLS_OUT}/hisho/skills/deck-making/SKILL.md`)).toBe(builtin("hisho", "deck-making")); // 書き足しの無いスキルはそのまま
    // 書き足しの無いプラグインは書き出さない（版のフォルダの根をそのまま渡す）
    expect(existsSync(join(ws, SKILLS_OUT, "hisho-secretary"))).toBe(false);
    // 2 回目は同じ中身なので書かない（mtime も動かさない）
    const mtime = (rel: string) => statSync(join(ws, rel)).mtimeMs;
    const m0 = mtime(`${SKILLS_OUT}/hisho/skills/writing/SKILL.md`);
    const until = Date.now() + 30;
    while (Date.now() < until); // 時刻の粒度を越える
    expect(writeSkillAdds(ws, win)).toEqual([]);
    expect(mtime(`${SKILLS_OUT}/hisho/skills/writing/SKILL.md`)).toBe(m0);
    // 書き足しを直すと、その 1 つだけ書き直す
    write(ws, "skills-add/hisho/writing/after.md", "直した後の文\n");
    expect(writeSkillAdds(ws, win)).toEqual([`${SKILLS_OUT}/hisho/skills/writing/SKILL.md`]);
    expect(read(ws, `${SKILLS_OUT}/hisho/skills/writing/SKILL.md`)).toContain("直した後の文");
  });
  test("書き足しを消したら .hisho/plugins/ から消す（版のフォルダの根に戻す）。書き足しの無いプラグインは何も書かない", () => {
    const ws = fresh();
    write(ws, "skills-add/hisho/writing/before.md", "前\n");
    writeSkillAdds(ws, win);
    expect(existsSync(join(ws, SKILLS_OUT, "hisho"))).toBe(true);
    rmSync(join(ws, "skills-add", "hisho"), { recursive: true, force: true });
    expect(writeSkillAdds(ws, win)).toEqual([]);
    expect(existsSync(join(ws, SKILLS_OUT, "hisho"))).toBe(false);
    expect(readdirSync(join(ws, SKILLS_OUT))).toEqual([]);
    // 追加が無いときはプラグインの根が版のフォルダのまま（合成しない）
    expect(engineSkillKits(true, ws)).toEqual([
      { id: "hisho", root: skillRoot("hisho") },
      { id: "hisho-secretary", root: skillRoot("hisho-secretary") },
    ]);
  });
  test("書き足しがあると、渡す根は .hisho/plugins/ のほう（秘書でないエージェントには hisho だけ）", () => {
    const ws = fresh();
    write(ws, "skills-add/hisho/review-and-test/before.md", "前\n");
    writeSkillAdds(ws, win);
    expect(engineSkillKits(false, ws)).toEqual([{ id: "hisho", root: join(ws, SKILLS_OUT, "hisho") }]);
    expect(engineSkillKits(true, ws)).toEqual([
      { id: "hisho", root: join(ws, SKILLS_OUT, "hisho") },
      { id: "hisho-secretary", root: skillRoot("hisho-secretary") },
    ]);
  });
  test("OS と機能で要らない段は、合成したスキルにも入らない（darwin では受信の部品の本文が落ちる）", () => {
    const ws = fresh();
    write(ws, "skills-add/hisho/writing/before.md", "前\n");
    writeSkillAdds(ws, darwin);
    const receivers = read(ws, `${SKILLS_OUT}/hisho/skills/receivers/SKILL.md`); // 書き足しの無いスキルも、写すときに段を外す
    expect(receivers).not.toContain("<!-- if:");
    expect(receivers).not.toContain("# 受信の部品");
    expect(receivers.startsWith("---\nname: receivers\n")).toBe(true);
    const ws2 = fresh();
    write(ws2, "skills-add/hisho/writing/before.md", "前\n");
    writeSkillAdds(ws2, win);
    expect(read(ws2, `${SKILLS_OUT}/hisho/skills/receivers/SKILL.md`)).toContain("# 受信の部品");
  });
  test("知らないプラグイン名・スキル名は誤り（何も書かずに投げる）", () => {
    const ws = fresh();
    write(ws, "skills-add/hisho/nope/before.md", "前\n");
    expect(() => writeSkillAdds(ws, win)).toThrow("nope");
    expect(existsSync(join(ws, SKILLS_OUT))).toBe(false);
    const ws2 = fresh();
    write(ws2, "skills-add/secretary/onboarding/before.md", "前\n"); // ワークスペースのスキル（plugins ではない）
    expect(() => writeSkillAdds(ws2, win)).toThrow("secretary");
  });
});
