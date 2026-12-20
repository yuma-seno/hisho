// 共通の決まり（base/）：起動のたびに .hisho/ へ書く（writeBase）・秘書の本文のつなぎ方・実物の base/。一時フォルダと偽の中身だけ
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { claudeDefReader } from "../lib/adapters/claude-code/definition.ts";
import { BASE_NOTE, BASE_WRITES, baseFiles, writeBase } from "../lib/boot/base.ts";
import { baseOpenPath, baseText } from "../lib/boot/assets.ts";

const root = mkdtempSync(join(tmpdir(), "aw-base-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
let n = 0;
const fresh = () => join(root, `w${++n}`);
const files = (a: string, c: string) => [
  { to: ".hisho/AGENTS.md", text: a },
  { to: ".hisho/claude-code.md", text: c },
];

describe("writeBase（.hisho/ へ書く）", () => {
  test("無ければ書く。1 行目は「上書きされる・書き足しは CLAUDE.md へ」の注意書き。書いたものの名前を返す", () => {
    const ws = fresh();
    expect(writeBase(ws, files("本文 A\n", "表 C\n"))).toEqual([".hisho/AGENTS.md", ".hisho/claude-code.md"]);
    const t = readFileSync(join(ws, ".hisho", "AGENTS.md"), "utf8");
    expect(t.split("\n")[0]).toBe(BASE_NOTE);
    expect(BASE_NOTE).toContain("上書きする");
    expect(BASE_NOTE).toContain("CLAUDE.md");
    expect(t).toBe(`${BASE_NOTE}\n本文 A\n`);
    expect(readFileSync(join(ws, ".hisho", "claude-code.md"), "utf8")).toBe(`${BASE_NOTE}\n表 C\n`);
  });

  test("中身が同じなら書かない（何も返さない・ファイルに触らない）。違えば書き直す（利用者が直したものも戻す）", () => {
    const ws = fresh();
    writeBase(ws, files("A\n", "C\n"));
    const mtime = (f: string) => statSync(join(ws, f)).mtimeMs;
    const m0 = mtime(".hisho/AGENTS.md");
    const until = Date.now() + 30;
    while (Date.now() < until); // 時刻の粒度を越える
    expect(writeBase(ws, files("A\n", "C\n"))).toEqual([]);
    expect(mtime(".hisho/AGENTS.md")).toBe(m0);
    // 本文だけ変わった → その 1 つだけ書く
    expect(writeBase(ws, files("A2\n", "C\n"))).toEqual([".hisho/AGENTS.md"]);
    expect(readFileSync(join(ws, ".hisho", "AGENTS.md"), "utf8")).toContain("A2");
    // 利用者が直した → 戻す
    writeFileSync(join(ws, ".hisho", "claude-code.md"), "直した");
    expect(writeBase(ws, files("A2\n", "C\n"))).toEqual([".hisho/claude-code.md"]);
    expect(readFileSync(join(ws, ".hisho", "claude-code.md"), "utf8")).toBe(`${BASE_NOTE}\nC\n`);
  });

  test("tmp に書いてから rename：tmp は残らない。書けないとき（置き先がフォルダ）は投げ、tmp を残さない", () => {
    const ws = fresh();
    writeBase(ws, files("A\n", "C\n"));
    expect(readdirSync(join(ws, ".hisho")).sort()).toEqual(["AGENTS.md", "claude-code.md"]);
    const ws2 = fresh();
    mkdirSync(join(ws2, ".hisho", "AGENTS.md"), { recursive: true }); // 置き先がフォルダ
    expect(() => writeBase(ws2, files("A\n", "C\n"))).toThrow();
    expect(readdirSync(join(ws2, ".hisho")).filter((f) => f.includes(".tmp-"))).toEqual([]);
  });

  test("実物の base/：.hisho/AGENTS.md と claude-code.md の元があり、起動のたびに書かれる元はこの 2 つだけ（秘書の本文は書かない）", () => {
    expect(BASE_WRITES.map((w) => w.to)).toEqual([".hisho/AGENTS.md", ".hisho/claude-code.md"]);
    const ws = fresh();
    expect(writeBase(ws, baseFiles())).toEqual([".hisho/AGENTS.md", ".hisho/claude-code.md"]);
    expect(readFileSync(join(ws, ".hisho", "AGENTS.md"), "utf8")).toContain(baseText("common/AGENTS.md").slice(0, 50));
    expect(readdirSync(join(ws, ".hisho")).sort()).toEqual(["AGENTS.md", "claude-code.md"]);
    expect(existsSync(join(ws, ".hisho", "secretary.md"))).toBe(false);
    expect(writeBase(ws, baseFiles())).toEqual([]); // 2 回目は同じ
  });

  test("会話の中から開けるパス：版の写しから動いているときは <家>/current/base/…（版で変わらない）、リポジトリから動かしているときは base/ そのもの", () => {
    const home = fresh();
    const copy = join(home, "versions", "9.9.9", "base"); // <家>/versions/<版>/base
    mkdirSync(copy, { recursive: true });
    expect(baseOpenPath("common/secretary.md", home, copy)).toBe(join(home, "current", "base", "common/secretary.md"));
    const repo = join(fresh(), "base"); // 版の写しの外
    mkdirSync(repo, { recursive: true });
    expect(baseOpenPath("common/secretary.md", home, repo)).toBe(join(repo, "common/secretary.md"));
  });
});

describe("秘書の本文（base/common/secretary.md ＋ secretary/agent.md の本文）", () => {
  const ev = { unreadable: () => {}, defChanged() {}, modelChanged() {}, procChanged() {}, removed() {} } as any;
  test("base が先・利用者の書き足しが後ろ。先頭の設定は secretary/agent.md のもの。ほかのエージェントには base をつながない。base が変われば defHash が変わる", async () => {
    const A = await import("../lib/app/agents.ts?secretary-base-test"); // 別の実例（一覧を、ほかの試験と分ける）
    A.registerRuntime("claude-code", claudeDefReader);
    const { ROOT, AGENTS_DIR } = await import("../lib/app/paths.ts");
    const sec = join(ROOT, "agents", "secretary");
    const other = join(AGENTS_DIR, "base-other");
    mkdirSync(sec, { recursive: true });
    mkdirSync(other, { recursive: true });
    try {
      writeFileSync(join(sec, "agent.md"), "---\nlabel: 秘書 2\npurpose: 窓口\n---\n\n利用者の書き足し\n");
      writeFileSync(join(other, "agent.md"), "---\nlabel: 他\n---\n他の本文\n");
      let base = "共通の定義 1\n";
      A.setSecretaryBase(() => base);
      A.loadAgents(ev);
      const b1 = A.agents.get("secretary")!;
      expect(b1.body).toBe("共通の定義 1\n\n利用者の書き足し");
      expect(b1.label).toBe("秘書 2");
      expect(A.agents.get("base-other")!.body).toBe("他の本文"); // 秘書だけ
      base = "共通の定義 2\n";
      A.loadAgents(ev);
      const b2 = A.agents.get("secretary")!;
      expect(b2.body.startsWith("共通の定義 2")).toBe(true);
      expect(A.defHash(b2)).not.toBe(A.defHash(b1)); // 変われば本人に届く（今の defChanged の知らせ）
      // 書き足しが空なら base だけ
      writeFileSync(join(sec, "agent.md"), "---\nlabel: 秘書 2\n---\n");
      A.loadAgents(ev);
      expect(A.agents.get("secretary")!.body).toBe("共通の定義 2");
    } finally {
      rmSync(sec, { recursive: true, force: true });
      rmSync(other, { recursive: true, force: true });
    }
  });

  test("実物：ひな形の秘書の定義（設定と書き足しの所だけ）に実物の base をつなぐと、本文は base の頭から始まる", async () => {
    const { templateFiles } = await import("../lib/boot/assets.ts");
    const tmpl = templateFiles().find((f) => f.rel === "common/agents/secretary/agent.md.tmpl")!;
    const A = await import("../lib/app/agents.ts?secretary-base-real");
    A.registerRuntime("claude-code", claudeDefReader);
    A.setSecretaryBase(() => baseText("common/secretary.md"));
    const { ROOT } = await import("../lib/app/paths.ts");
    const sec = join(ROOT, "agents", "secretary");
    mkdirSync(sec, { recursive: true });
    try {
      writeFileSync(join(sec, "agent.md"), Buffer.from(await tmpl.bytes()));
      A.loadAgents({ unreadable: () => {}, defChanged() {}, modelChanged() {}, procChanged() {}, removed() {} } as any);
      const a = A.agents.get("secretary")!;
      expect(a.label).toBe("秘書");
      expect(a.model).toBe("opus");
      expect(a.body.startsWith("# 秘書")).toBe(true);
      expect(a.body.endsWith("書き足し。共通の定義（エンジンが持つ。起動のたびに更新される）の後ろにつながる。直したいこと・足したいことをここに書く -->")).toBe(true); // 書き足しの所が後ろ
    } finally {
      rmSync(sec, { recursive: true, force: true });
    }
  });
});
