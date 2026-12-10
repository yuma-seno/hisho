// 段の出し分け（lib/core/sections.ts）と、実物の base/・スキルの本文。文脈（OS・使っている機能）は引数で差し替える
import "./preload.ts";
import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ENGINE_SKILL_PLUGINS, skillRoot } from "../lib/app/tool-kits.ts";
import { baseContext, baseText } from "../lib/boot/assets.ts";
import { baseFiles } from "../lib/boot/base.ts";
import { chatArchiveHome } from "../lib/os/app-home.ts";
import { applySections, type SectionContext } from "../lib/core/sections.ts";

const BASE = join(import.meta.dir, "..", "..", "base");
const darwin: SectionContext = { platform: "darwin", archive: false, receivers: false };
const win: SectionContext = { platform: "win32", archive: true, receivers: false };
const read = (abs: string) => readFileSync(abs, "utf8").replaceAll("\r\n", "\n");
// フォルダの下のファイル（絶対パス）
function walk(dir: string, rel = ""): string[] {
  const out: string[] = [];
  for (const d of readdirSync(rel ? join(dir, rel) : dir, { withFileTypes: true })) {
    const r = rel ? `${rel}/${d.name}` : d.name;
    if (d.isDirectory()) out.push(...walk(dir, r));
    else out.push(join(dir, r));
  }
  return out;
}

describe("applySections（<!-- if:条件 --> の段を外す）", () => {
  const wrap = (cond: string, body: string) => `前\n<!-- if:${cond} -->\n${body}\n<!-- /if:${cond} -->\n後\n`;
  test("成り立つ段はそのまま（マーカーの行は残さない）、成り立たない段は中身ごと外す", () => {
    expect(applySections(wrap("win32", "本文"), win)).toBe("前\n本文\n後\n");
    expect(applySections(wrap("win32", "本文"), darwin)).toBe("前\n後\n");
    expect(applySections(wrap("darwin", "本文"), darwin)).toBe("前\n本文\n後\n");
    expect(applySections(wrap("!win32", "本文"), darwin)).toBe("前\n本文\n後\n");
    expect(applySections(wrap("!win32", "本文"), win)).toBe("前\n後\n");
  });
  test("機能（archive・receivers）でも同じ。否定も効く", () => {
    expect(applySections(wrap("archive", "本文"), win)).toBe("前\n本文\n後\n");
    expect(applySections(wrap("archive", "本文"), darwin)).toBe("前\n後\n");
    expect(applySections(wrap("!archive", "本文"), darwin)).toBe("前\n本文\n後\n");
    expect(applySections(wrap("receivers", "本文"), { ...darwin, receivers: true })).toBe("前\n本文\n後\n");
    expect(applySections(wrap("receivers", "本文"), darwin)).toBe("前\n後\n");
  });
  test("段が無ければ、そのまま返す（改行も変えない）", () => {
    expect(applySections("本文\n\n- 箇条書き\n", darwin)).toBe("本文\n\n- 箇条書き\n");
  });
  test("知らない条件名・対になっていないマーカー・入れ子・1 行に 2 つは誤り（本文の誤りとして投げる）", () => {
    expect(() => applySections(wrap("macos", "本文"), darwin)).toThrow("macos");
    expect(() => applySections(wrap("!macos", "本文"), darwin)).toThrow("!macos");
    expect(() => applySections("<!-- /if:win32 -->\n", darwin)).toThrow("/if:win32");
    expect(() => applySections("<!-- if:win32 -->\n本文\n", darwin)).toThrow("閉じていない");
    expect(() => applySections("<!-- if:win32 -->\n<!-- if:darwin -->\n<!-- /if:darwin -->\n<!-- /if:win32 -->\n", darwin)).toThrow("入れ子");
    expect(() => applySections("<!-- if:win32 -->\n<!-- /if:darwin -->\n", darwin)).toThrow("閉じていない");
    expect(() => applySections("前 <!-- if:win32 --> 後\n", darwin)).toThrow("1 行に 1 つ");
  });
  test("誤りの知らせには出どころ（label）が付く", () => {
    expect(() => applySections(wrap("nope", "本文"), darwin, "common/AGENTS.md")).toThrow("common/AGENTS.md");
  });
});

describe("実物の base/ とスキル", () => {
  test("出し分けの文脈：OS・保存庫の設定の有無・受信の部品の有無。保存庫の設定は archive の SETTINGS_PATH と同じ場所を見る", async () => {
    const { SETTINGS_PATH } = await import("../lib/archive/lib/paths.ts");
    expect(join(chatArchiveHome(), "settings.json")).toBe(SETTINGS_PATH);
    const ctx = baseContext();
    expect(ctx.platform).toBe(process.platform);
    expect(typeof ctx.archive).toBe("boolean");
    expect(ctx.receivers).toBe(false); // 試験のワークスペースには receivers/adapters/ が無い
    expect(baseContext("darwin", "").receivers).toBe(false); // ワークスペースが分からなければ無いものとして扱う
  });
  test("書く 2 つと秘書の本文：darwin では Windows 向けの段（Shift_JIS・%LOCALAPPDATA%）が出ない。win32 では出る", () => {
    const agents = baseFiles(darwin).find((f) => f.to === ".hisho/AGENTS.md")!.text;
    expect(agents).not.toContain("if:");
    expect(agents).not.toContain("Shift_JIS");
    expect(agents).toContain("## メモリ"); // ほかの段は残る
    expect(baseFiles(darwin).find((f) => f.to === ".hisho/claude-code.md")!.text).not.toContain("if:");
    const secretary = baseText("common/secretary.md", darwin);
    expect(secretary).not.toContain("if:");
    expect(secretary).not.toContain("%LOCALAPPDATA%");
    expect(secretary).toContain("使っていない・使う前");
    // win32 では Windows の段が出る（「使っている」は、保存庫の設定があるときだけ）
    expect(baseText("common/AGENTS.md", win)).toContain("Shift_JIS");
    expect(baseText("common/secretary.md", win)).toContain("%LOCALAPPDATA%");
    expect(baseText("common/secretary.md", win)).not.toContain("使っていない・使う前");
    expect(baseText("common/secretary.md", { ...win, archive: false })).toContain("使っていない・使う前");
  });
  test("実物の本文とスキルは、どの OS・機能の組み合わせでも読める（知らない条件名・対になっていないマーカーが無い）", () => {
    const combos: SectionContext[] = [];
    for (const platform of ["win32", "darwin", "linux"]) for (const archive of [true, false]) for (const receivers of [true, false]) combos.push({ platform, archive, receivers });
    const targets = [join(BASE, "common"), ...Object.values(ENGINE_SKILL_PLUGINS).map((id) => skillRoot(id))].flatMap((dir) => walk(dir));
    expect(targets.length).toBeGreaterThan(10); // 空回りしていない
    for (const file of targets) {
      const body = read(file);
      for (const ctx of combos) expect(() => applySections(body, ctx, file)).not.toThrow();
    }
    // 実物にもマーカーが付いている（付いていなければ、この試験は何も守っていない）
    expect(targets.filter((f) => read(f).includes("<!-- if:"))).not.toEqual([]);
  });
  test("スキル：darwin では受信の部品（保存庫。Windows 専用）の本文が出ず、win32 では出る", () => {
    const receivers = read(join(skillRoot("hisho"), "skills", "receivers", "SKILL.md"));
    expect(applySections(receivers, darwin, "receivers")).not.toContain("# 受信の部品");
    expect(applySections(receivers, win, "receivers")).toContain("# 受信の部品");
    const onboarding = read(join(skillRoot("hisho-secretary"), "skills", "onboarding", "SKILL.md"));
    expect(applySections(onboarding, darwin, "onboarding")).not.toContain("%LOCALAPPDATA%");
    expect(applySections(onboarding, win, "onboarding")).toContain("%LOCALAPPDATA%");
  });
});
