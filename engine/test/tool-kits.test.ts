// 道具の選び方（lib/app/tool-kits.ts）。一覧・OS は引数で差し替える。本物の package.json の一覧と tools\ の実物も突き合わせる
import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import pkg from "../../package.json" with { type: "json" };
import { engineSkillKits, restoreTools, skillRoot, toolKitsFor, toolRoot, toolRouteOf, toolsOf, type ToolManifest } from "../lib/app/tool-kits.ts";

const M: ToolManifest = { a: { default: true }, b: { default: true }, c: { os: ["win32"] } };

describe("toolsOf", () => {
  test("欄が無ければ default のもの（os の合わない道具は入らない）。書けばその並び（重なりは 1 つに）。空は空", () => {
    expect(toolsOf(undefined, M, "linux")).toEqual(["a", "b"]);
    expect(toolsOf(null, M, "linux")).toEqual(["a", "b"]);
    expect(toolsOf(["b", "a", "b"], M, "linux")).toEqual(["b", "a"]);
    expect(toolsOf([], M, "linux")).toEqual([]);
  });
  test("知らない名前・配列でないもの・文字列でない要素は誤り（Object.prototype の名前も通さない）", () => {
    expect(() => toolsOf(["a", "zzz"], M, "linux")).toThrow("zzz");
    expect(() => toolsOf(["toString"], M, "linux")).toThrow("toString");
    expect(() => toolsOf("a", M, "linux")).toThrow();
    expect(() => toolsOf([1], M, "linux")).toThrow();
  });
  test("os に合わない道具は、書いてあっても黙って外す（合う OS では残る）", () => {
    expect(toolsOf(["a", "c"], M, "darwin")).toEqual(["a"]);
    expect(toolsOf(["a", "c"], M, "win32")).toEqual(["a", "c"]);
  });
  test("restoreTools：控えが無ければ既定、あれば今の一覧に合わせる（今は無い・OS の合わないものは外し、誤りにはしない）", () => {
    expect(restoreTools(undefined, M, "linux")).toEqual(["a", "b"]);
    expect(restoreTools(["a", "gone", "c"], M, "linux")).toEqual(["a"]);
    expect(restoreTools([], M, "linux")).toEqual([]);
  });
});

describe("道具の渡し方（実行体ごと）", () => {
  test("claude-code はプラグイン、antigravity・codex は ACP 経路で全員にスキルと道具の根を渡す", () => {
    expect(["claude-code", "antigravity", "codex"].map(toolRouteOf)).toEqual(["plugin", "acp", "acp"]);
    expect(toolKitsFor("claude-code", false, ["github-watch"]).map((k) => k.id)).toEqual(["hisho", "github-watch"]);
    expect(toolKitsFor("claude-code", true, []).map((k) => k.id)).toEqual(["hisho", "hisho-secretary"]);
    expect(toolKitsFor("antigravity", true, ["github-watch", "render"]).map((k) => k.id)).toEqual(["hisho", "hisho-secretary", "github-watch", "render"]);
    expect(toolKitsFor("codex", false, ["github-watch"]).map((k) => k.id)).toEqual(["hisho", "github-watch"]);
  });
  test("知らない実行体には渡さない（none）", () => {
    expect(toolRouteOf("nope")).toBe("none");
    expect(toolKitsFor("nope", false, ["github-watch"])).toEqual([]);
  });
});

describe("本物の一覧（package.json の hisho.tools）", () => {
  const real = (pkg as any).hisho.tools as ToolManifest;
  test("既定は github-watch と render。エンジンに組み込まれた clock・chat-archive は、古い定義に書いてあっても黙って外す（誤りにしない）", () => {
    expect(toolsOf(undefined, real, "win32")).toEqual(["github-watch", "render"]);
    expect(toolsOf(["clock", "github-watch", "chat-archive"], real, "win32")).toEqual(["github-watch"]);
    expect(toolsOf(["clock", "chat-archive"], real, "linux")).toEqual([]);
    expect(() => toolsOf(["clock", "nope"], real, "linux")).toThrow("nope"); // 外すのは組み込まれた 2 つだけ
    expect(restoreTools(["clock", "github-watch", "chat-archive"], real, "win32")).toEqual(["github-watch"]);
    expect(restoreTools(["render", "chat-archive"], real, "darwin")).toEqual(["render"]);
  });
  test("一覧の道具は、どれも tools/<名前>/ に実物（bin と skills）がある。根はこの版のフォルダの中", () => {
    for (const id of Object.keys(real)) {
      expect(existsSync(join(toolRoot(id), "bin"))).toBe(true);
      expect(existsSync(join(toolRoot(id), "skills", id, "SKILL.md"))).toBe(true);
    }
    expect(toolRoot("github-watch")).toBe(join(import.meta.dir, "..", "..", "tools", "github-watch"));
  });
  test("秘書のひな形の tools 欄は github-watch と render（どの OS でも）", () => {
    const text = readFileSync(join(import.meta.dir, "..", "template", "common", "agents", "secretary", "agent.md.tmpl"), "utf8").replaceAll("\r\n", "\n");
    const head = text.slice(4, text.indexOf("\n---\n", 4));
    const meta: any = Bun.YAML.parse(head);
    for (const os of ["win32", "darwin", "linux"]) expect(toolsOf(meta.tools, real, os)).toEqual(["github-watch", "render"]);
  });
});

describe("エンジンのスキル（base/claude-code/plugins/）", () => {
  const front = (rel: string) => {
    const text = readFileSync(rel, "utf8").replaceAll("\r\n", "\n");
    expect(text.startsWith("---\n"), `${rel} の先頭が frontmatter`).toBe(true);
    return Bun.YAML.parse(text.slice(4, text.indexOf("\n---\n", 4))) as { name?: string; description?: string };
  };
  test("秘書には hisho・hisho-secretary、ほかには hisho だけ。根はこの版のフォルダの base/claude-code/plugins/ の中", () => {
    expect(engineSkillKits(true).map((k) => k.id)).toEqual(["hisho", "hisho-secretary"]);
    expect(engineSkillKits(false).map((k) => k.id)).toEqual(["hisho"]);
    for (const k of engineSkillKits(true)) expect(k.root).toBe(join(import.meta.dir, "..", "..", "base", "claude-code", "plugins", k.id));
  });
  test("プラグインの実物がある：hisho に deck-making・receivers・writing・review-and-test・sources、hisho-secretary に onboarding・scheduling・checkups・agents・knowledge。どれも frontmatter に name（フォルダ名と同じ）と description", () => {
    const want: [string, string][] = [["hisho", "deck-making"], ["hisho", "receivers"], ["hisho", "writing"], ["hisho", "review-and-test"], ["hisho", "sources"], ["hisho-secretary", "onboarding"], ["hisho-secretary", "scheduling"], ["hisho-secretary", "checkups"], ["hisho-secretary", "agents"], ["hisho-secretary", "knowledge"]];
    for (const [plugin, skill] of want) {
      const file = join(skillRoot(plugin), "skills", skill, "SKILL.md");
      expect(existsSync(file), file).toBe(true);
      const meta = front(file);
      expect(meta.name, file).toBe(skill);
      expect(typeof meta.description === "string" && meta.description.length > 0, file).toBe(true);
    }
  });
});
