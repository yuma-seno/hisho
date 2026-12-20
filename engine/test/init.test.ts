// hisho init の試験：今あるワークスペースを 1 つも書き換えない・ひな形を足す・場所を覚える・場所の決め方の順。一時フォルダの中だけで動かす
// （LOCALAPPDATA と CLAUDE_CONFIG_DIR は env で差し替える。自動起動は登録しない）
import { afterAll, describe, expect, test } from "bun:test";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { templateFiles } from "../lib/boot/assets.ts";
import { flagValue, homeConfigFile, isWorkspace, readHomeConfig, resolveWorkspace } from "../lib/boot/home.ts";
import { entryProblem, reportEntry } from "../lib/adapters/claude-code/entry-check.ts";
import { init, InitStop, layersFor, placements } from "../lib/boot/init.ts";
import { codexDefReader } from "../lib/adapters/codex/definition.ts";

const root = mkdtempSync(join(tmpdir(), "aw-init-test-"));
const asRoot = typeof process.getuid === "function" && process.getuid() === 0; // root は chmod 000 でも読めるので、読めないファイルを作れない
afterAll(() => rmSync(root, { recursive: true, force: true }));

let n = 0;
const fresh = () => {
  const dir = join(root, `c${++n}`);
  const env = { ...process.env, LOCALAPPDATA: join(dir, "local"), XDG_DATA_HOME: join(dir, "local"), CLAUDE_CONFIG_DIR: join(dir, "claude") };
  delete env.HISHO_WORKSPACE;
  // 秘書の実行体（runtime）の聞き取りが、この PC に何が入っているかに左右されないように、PATH と HISHO_* は空にする（実行体を置く試験は、下で PATH を自分で作る）
  for (const k of Object.keys(env)) if (/^(path|hisho_(claude|agy|codex))$/i.test(k)) delete env[k];
  return { ws: join(dir, "ws"), env };
};
const put = (ws: string, rel: string, text: string) => {
  mkdirSync(dirname(join(ws, rel)), { recursive: true });
  writeFileSync(join(ws, rel), text);
};
// フォルダの中の全ファイルの中身（相対パス → 中身）
const snapshot = (dir: string) => {
  const out: Record<string, string> = {};
  for (const f of readdirSync(dir, { recursive: true }) as string[]) if (statSync(join(dir, f)).isFile()) out[f.replaceAll("\\", "/")] = readFileSync(join(dir, f), "utf8");
  return out;
};
const placedName = (rel: string) => (rel.endsWith(".tmpl") ? rel.slice(0, -5) : rel);
const layerOf = (rel: string) => rel.slice(0, rel.indexOf("/"));
const srcOf = (rel: string) => rel.slice(rel.indexOf("/") + 1);
// その版の写しの置き場所（data/template-base/<版>-<ハッシュ>/）。ひとつだけのはず
const baseDir = (ws: string, version: string) => {
  const d = readdirSync(join(ws, "data", "template-base")).filter((n) => n.startsWith(version + "-"));
  expect(d.length, "写しのフォルダは 1 つ").toBe(1);
  expect(d[0]).toMatch(new RegExp("^" + version.replaceAll(".", "\.") + "-[0-9a-f]{8}$"));
  return join(ws, "data", "template-base", d[0]);
};

describe("init", () => {
  test("今あるファイルの中身を変えない（ひな形・設定）。ないものだけ足し、違うものは知らせる。.claude/settings.local.json には、ほかのキーを残して自動メモリの場所だけ入る", async () => {
    const { ws, env } = fresh();
    put(ws, "CLAUDE.md", "自分用に直した決まり");
    put(ws, "agents/secretary/agent.md", "自分の秘書の定義");
    put(ws, "agents/bob/agent.md", "別のエージェント");
    put(ws, "memory/a.md", "好み");
    const config = JSON.stringify({ port: 8800, allowHosts: ["x.example"], extra: 1 });
    put(ws, "data/config.json", config);
    put(ws, ".claude/settings.local.json", JSON.stringify({ permissions: { allow: ["Bash(ls)"] }, env: { A: "1" } }, null, 4));
    const before = snapshot(ws);
    const r = await init({ platform: "win32", ws, autostart: false, env });
    const after = snapshot(ws);
    for (const [f, text] of Object.entries(before)) if (f !== ".claude/settings.local.json") expect(after[f], f).toBe(text); // 前からあるものは同じ（settings.local.json だけは下で）
    expect(after["data/config.json"]).toBe(config); // 設定は書き換えない
    // settings.local.json（設計どおり、ここにだけ書く）：ほかのキーと字下げは残り、自動メモリの場所が入る
    const sl = JSON.parse(after[".claude/settings.local.json"]);
    expect(sl.permissions).toEqual({ allow: ["Bash(ls)"] });
    expect(sl.env).toEqual({ A: "1" });
    expect(sl.autoMemoryDirectory).toBe(join(ws, "memory"));
    expect(Object.keys(sl).sort()).toEqual(["autoMemoryDirectory", "env", "permissions"]);
    expect(after[".claude/settings.local.json"]).toContain('    "permissions"'); // 字下げ 4 のまま
    expect(r.differs.sort()).toEqual(["CLAUDE.md", "agents/secretary/agent.md"]);
    expect(existsSync(join(ws, "AGENTS.md"))).toBe(false);
    expect(r.placed).toContain("agents/secretary/settings.json"); // ないものは置いた
    expect(r.placed).not.toContain("CLAUDE.md");
    expect(r.lines.join("\n")).toContain("上書きしていない");
  });

  test("data/config.json が新しい版（version 2）なら、--port を付けても書き換えない（警告だけ出す）。今の版なら、今までどおり書く", async () => {
    const { ws, env } = fresh();
    const config = JSON.stringify({ version: 2, port: 8800, future: { a: 1 } });
    put(ws, "data/config.json", config);
    const r = await init({ platform: "win32", ws, autostart: false, env, port: 8811 });
    expect(readFileSync(join(ws, "data", "config.json"), "utf8")).toBe(config);
    expect(r.lines.join("\n")).toContain("新しい版");
    expect(r.lines.join("\n")).toContain("--port 8811");
    const ok = fresh();
    put(ok.ws, "data/config.json", JSON.stringify({ version: 1, port: 8800 }));
    await init({ platform: "win32", ws: ok.ws, autostart: false, env: ok.env, port: 8811 });
    expect(JSON.parse(readFileSync(join(ok.ws, "data", "config.json"), "utf8"))).toMatchObject({ version: 1, port: 8811 });
  });

  test("data/config.json が JSON として読めない・オブジェクトでない・フォルダのときは、何も書かずに止まる（中身を {} として上書きしない）", async () => {
    for (const bad of ["{ port: 8800,", "[1, 2]", "null"]) {
      const { ws, env } = fresh();
      put(ws, "data/config.json", bad);
      put(ws, "CLAUDE.md", "自分の決まり");
      const before = snapshot(ws);
      await expect(init({ platform: "win32", ws, autostart: false, env })).rejects.toThrow(/config.json.*何も書かずに止めた/);
      expect(snapshot(ws)).toEqual(before); // ひな形も置かれていない
      expect(existsSync(homeConfigFile(env))).toBe(false); // 場所も覚えていない
    }
    const { ws, env } = fresh();
    mkdirSync(join(ws, "data", "config.json"), { recursive: true });
    await expect(init({ platform: "win32", ws, autostart: false, env })).rejects.toThrow(/ファイルではない/);
    expect(existsSync(join(ws, "agents", "secretary"))).toBe(false);
  });

  test("新しいワークスペースには共有の置き場（shared/memory/{people,projects,companies}・shared/archive）と秘書の定義（agents/secretary/agent.md）ができる。あるものには触れない", async () => {
    const { ws, env } = fresh();
    await init({ platform: "win32", ws, autostart: false, env });
    for (const d of ["shared/memory/people", "shared/memory/projects", "shared/memory/companies", "shared/archive", "agents/secretary"]) expect(statSync(join(ws, d)).isDirectory(), d).toBe(true);
    expect(existsSync(join(ws, "agents", "secretary", "agent.md"))).toBe(true);
    expect(isWorkspace(ws)).toBe(true);
    put(ws, "shared/memory/people/a.md", "既にある");
    await init({ platform: "win32", ws, autostart: false, env });
    expect(readFileSync(join(ws, "shared/memory/people/a.md"), "utf8")).toBe("既にある");
  });

  test("覚えていた場所と違う所に init したら、前と後を出す。同じ場所なら出さない", async () => {
    const a = fresh();
    const b = join(root, "other-ws");
    const r1 = await init({ platform: "win32", ws: a.ws, autostart: false, env: a.env });
    expect(r1.lines.join("\n")).not.toContain("切り替えた");
    const r2 = await init({ platform: "win32", ws: a.ws, autostart: false, env: a.env });
    expect(r2.lines.join("\n")).not.toContain("切り替えた");
    const r3 = await init({ platform: "win32", ws: b, autostart: false, env: a.env });
    expect(r3.lines.join("\n")).toContain(`切り替えた: ${a.ws} → ${b}`);
    expect(readHomeConfig(a.env).workspace).toBe(b);
  });

  test("2 回目も何も変えない。置いたあとにユーザーが直したものも残る", async () => {
    const { ws, env } = fresh();
    await init({ platform: "win32", ws, autostart: false, env });
    put(ws, "agents/secretary/settings.json", "{}");
    const before = snapshot(ws);
    const r = await init({ platform: "win32", ws, autostart: false, env });
    expect(snapshot(ws)).toEqual(before);
    expect(r.placed).toEqual([]);
    expect(r.differs).toContain("agents/secretary/settings.json");
  });

  test(".tmpl は外した名前で置く。ひな形の写しは data/template-base/<版>/ に、置いたままの形で残る", async () => {
    const { ws, env } = fresh();
    await init({ platform: "win32", ws, autostart: false, env, version: "9.9.9" });
    const all = templateFiles().filter((f) => ["common", "claude-code", "claude-code-win32"].includes(layerOf(f.rel)));
    expect(all.map((f) => f.rel).sort()).toEqual(["claude-code-win32/agents/secretary/.mcp.json.tmpl", "claude-code-win32/agents/secretary/settings.json.tmpl", "claude-code/CLAUDE.md.tmpl", "common/.gitignore.tmpl", "common/agents/archiver/agent.md.tmpl", "common/agents/memory-keeper/agent.md.tmpl", "common/agents/secretary/agent.md.tmpl"]);
    const base = baseDir(ws, "9.9.9");
    for (const f of all) {
      const bytes = Buffer.from(await f.bytes());
      expect(readFileSync(join(ws, placedName(srcOf(f.rel)))).equals(bytes), f.rel).toBe(true);
      expect(readFileSync(join(base, srcOf(f.rel))).equals(bytes), f.rel).toBe(true); // 写しは層の名前を外し、.tmpl の名前のまま
    }
    expect(existsSync(join(ws, "agents", "secretary", "skills", "onboarding", "SKILL.md.tmpl"))).toBe(false);
    expect(existsSync(join(ws, "agents", "secretary", "skills"))).toBe(false); // スキルはエンジンが持つ（base/claude-code/plugins/）。init は置かない
    expect(existsSync(join(ws, ".claude", "skills"))).toBe(false);
    expect(existsSync(join(ws, "common"))).toBe(false); // 層のフォルダはワークスペースに出ない
    expect(isWorkspace(ws)).toBe(true);
  });

  test("写しは版ごと。同じ版の写しは作り直さない（置いたときの形を残す）", async () => {
    const { ws, env } = fresh();
    await init({ platform: "win32", ws, autostart: false, env, version: "1.0.0" });
    const copy = join(baseDir(ws, "1.0.0"), "CLAUDE.md.tmpl");
    writeFileSync(copy, "写しの印");
    await init({ platform: "win32", ws, autostart: false, env, version: "1.0.0" });
    expect(readFileSync(copy, "utf8")).toBe("写しの印");
    await init({ platform: "win32", ws, autostart: false, env, version: "1.1.0" });
    expect(existsSync(join(baseDir(ws, "1.1.0"), "CLAUDE.md.tmpl"))).toBe(true);
  });

  test("場所を覚える・ポートの設定は、指定したときとまだ無いときだけ書く（ほかの設定は残す）", async () => {
    const { ws, env } = fresh();
    await init({ platform: "win32", ws, autostart: false, env });
    expect(readHomeConfig(env).workspace).toBe(ws);
    expect(JSON.parse(readFileSync(join(ws, "data", "config.json"), "utf8"))).toEqual({ port: 8790, allowHosts: [] });
    writeFileSync(join(ws, "data", "config.json"), JSON.stringify({ port: 8800, allowHosts: ["x.example"] }));
    await init({ platform: "win32", ws, autostart: false, env });
    expect(JSON.parse(readFileSync(join(ws, "data", "config.json"), "utf8"))).toEqual({ port: 8800, allowHosts: ["x.example"] });
    await init({ platform: "win32", ws, autostart: false, env, port: 8801 });
    expect(JSON.parse(readFileSync(join(ws, "data", "config.json"), "utf8"))).toEqual({ port: 8801, allowHosts: ["x.example"] });
  });
});

const file = (rel: string, text: string) => ({ rel, bytes: async () => new TextEncoder().encode(text) });
const OSES = ["win32", "darwin", "linux"] as const;
const readWs = (ws: string, rel: string) => readFileSync(join(ws, rel), "utf8");
const lastName = (p: string) => p.split(/[\\/]/).pop();
const AGENT_MD = "agents/secretary/agent.md";
const templateAgentMd = readFileSync(join(import.meta.dir, "..", "template", "common", "agents", "secretary", "agent.md.tmpl"), "utf8");
// PATH に置く実行体のダミー（中身は読まれない。判定は stat だけ）。Windows は .exe を置く
const bin = (...names: string[]) => {
  const d = join(root, `bin${++n}`);
  mkdirSync(d, { recursive: true });
  for (const name of names) writeFileSync(join(d, process.platform === "win32" ? `${name}.exe` : name), "x");
  return d;
};
// 先頭の設定（1 つ目の --- から 2 つ目の --- まで）
const settingsOf = (text: string) => text.slice(0, text.indexOf("---", 3));
// 先頭の設定を YAML として読む（定義を読む側に渡す形）
const yamlOf = (text: string) => Bun.YAML.parse(settingsOf(text).slice(4));

describe("秘書の実行体（runtime）の聞き取り", () => {
  test("使える実行体が 1 つだけなら、聞かずにそれが agents/secretary/agent.md の先頭設定に書かれる（ひな形の写しは置いたまま）", async () => {
    const { ws, env } = fresh();
    env.PATH = bin("codex");
    let asked = 0;
    const r = await init({ platform: process.platform, version: "3.0.0", ws, autostart: false, env, ask: () => (asked++, "1") });
    expect(asked).toBe(0); // 1 つだけなら聞かない
    const text = readWs(ws, AGENT_MD);
    expect(settingsOf(text)).toContain("runtime: codex");
    // ひな形の model:（opus）は Claude Code の名前。codex は -m にそのまま渡すので持ち込まない（effort は 3 つとも受け付けるので残る）
    expect(settingsOf(text)).not.toContain("model:");
    expect(settingsOf(text)).toContain("effort: medium");
    expect(text.slice(text.indexOf("---", 3))).toBe(templateAgentMd.slice(templateAgentMd.indexOf("---", 3))); // 本文はひな形のまま
    // 読んだ側でも、codex に model が渡らない
    const c = codexDefReader.read(join(ws, "agents", "secretary"), yamlOf(text));
    expect(c.model).toBeUndefined();
    expect(c.effort).toBe("medium");
    expect(readFileSync(join(baseDir(ws, "3.0.0"), "agents", "secretary", "agent.md.tmpl"), "utf8")).toBe(templateAgentMd); // 写しには入れない
    expect(r.lines.join("\n")).toContain("秘書の実行体を codex にした");
  });

  test("使える実行体が複数なら選択肢を出し、選んだ runtime を書く（ラベルは判定のもの）", async () => {
    const { ws, env } = fresh();
    env.PATH = bin("claude", "agy", "codex");
    let question = "";
    const ask = (q: string) => {
      question = q;
      return "2";
    };
    const r = await init({ platform: process.platform, ws, autostart: false, env, ask });
    expect(question).toContain("1) Claude Code（claude）");
    expect(question).toContain("2) Antigravity CLI（agy）");
    expect(question).toContain("3) Codex CLI（codex）");
    expect(settingsOf(readWs(ws, AGENT_MD))).toContain("runtime: antigravity");
    expect(r.lines.join("\n")).toContain("秘書の実行体を antigravity にした");
  });

  test("答えが空・選択肢に無いときは 1 番目（既定の claude-code）で進む。選択肢に無い答えは、そう出す", async () => {
    for (const [answer, note] of [
      ["", false],
      ["9", true],
    ] as const) {
      const { ws, env } = fresh();
      env.PATH = bin("claude", "codex");
      const r = await init({ platform: process.platform, ws, autostart: false, env, ask: () => answer });
      expect(settingsOf(readWs(ws, AGENT_MD))).toContain("runtime: claude-code");
      expect(r.lines.join("\n").includes("選択肢に無い"), answer).toBe(note);
    }
  });

  test("聞かないとき（--no-ask）は、複数あっても既定の claude-code を書く。claude-code が使えなければ書かず、そう出す", async () => {
    const a = fresh();
    a.env.PATH = bin("claude", "codex");
    const r = await init({ platform: process.platform, ws: a.ws, autostart: false, env: a.env }); // ask を渡さない＝聞かない
    expect(settingsOf(readWs(a.ws, AGENT_MD))).toContain("runtime: claude-code");
    expect(settingsOf(readWs(a.ws, AGENT_MD))).toContain("model: opus"); // claude-code ならひな形の model はそのまま
    expect(r.lines.join("\n")).toContain("秘書の実行体を claude-code にした");
    // 既定が使えない（antigravity と codex だけ）のときは、黙って別の実行体にしない
    const b = fresh();
    b.env.PATH = bin("agy", "codex");
    const r2 = await init({ platform: process.platform, ws: b.ws, autostart: false, env: b.env });
    expect(readWs(b.ws, AGENT_MD)).toBe(templateAgentMd);
    expect(r2.lines.join("\n")).toContain("秘書の実行体を決めていない");
  });

  test("使える実行体が 1 つも無ければ、runtime: は書かず、[異常] を知らせて init は完走する", async () => {
    const { ws, env } = fresh(); // PATH を空にした env（実行体は 1 つも無い）
    const r = await init({ platform: process.platform, ws, autostart: false, env });
    expect(readWs(ws, AGENT_MD)).toBe(templateAgentMd);
    expect(r.lines.join("\n")).toContain("[異常] 使える実行体が 1 つも見つからない");
    expect(existsSync(join(ws, "data", "config.json"))).toBe(true); // 止まらずに最後まで進んでいる
  });

  test("既にある agents/secretary/agent.md は、runtime: が書いてあっても無くても 1 文字も変えない（書けないので聞かない）", async () => {
    for (const custom of ["---\nlabel: 秘書\nruntime: codex\n---\n\n書き足し\n", "---\nlabel: 秘書\n---\n\n書き足し\n"]) {
      const { ws, env } = fresh();
      env.PATH = bin("claude", "codex");
      put(ws, AGENT_MD, custom);
      let asked = 0;
      const r = await init({ platform: process.platform, ws, autostart: false, env, ask: () => (asked++, "2") });
      expect(readWs(ws, AGENT_MD)).toBe(custom);
      expect(asked).toBe(0);
      expect(r.lines.join("\n")).not.toContain("秘書の実行体を");
    }
  });

  test("--runtime で指定した実行体は、聞かずにそのまま書く", async () => {
    const { ws, env } = fresh();
    env.PATH = bin("claude", "codex");
    let asked = 0;
    const r = await init({ platform: process.platform, ws, autostart: false, env, runtime: "codex", ask: () => (asked++, "1") });
    expect(asked).toBe(0);
    expect(settingsOf(readWs(ws, AGENT_MD))).toContain("runtime: codex");
    expect(r.lines.join("\n")).toContain("秘書の実行体を codex にした");
  });

  test("ひな形が runtime: を書いていれば、二重に書かない（選んだ実行体で上書きもしない）", async () => {
    const { ws, env } = fresh();
    env.PATH = bin("codex");
    const text = "---\nlabel: 秘書\nruntime: antigravity\n---\n\n本文\n";
    await init({ platform: process.platform, ws, autostart: false, env, files: [file("common/agents/secretary/agent.md.tmpl", text)] });
    expect(readWs(ws, AGENT_MD)).toBe(text);
  });

  test("init が自分で足した runtime:（と消した model:）を、次の init は「ひな形と違う」と言わない。利用者が直したときだけ言う", async () => {
    const { ws, env } = fresh();
    env.PATH = bin("codex");
    await init({ platform: process.platform, ws, autostart: false, env });
    const again = await init({ platform: process.platform, ws, autostart: false, env });
    expect(again.differs).not.toContain(AGENT_MD);
    put(ws, AGENT_MD, `${readWs(ws, AGENT_MD)}\n自分の書き足し\n`);
    const edited = await init({ platform: process.platform, ws, autostart: false, env });
    expect(edited.differs).toContain(AGENT_MD);
  });
});

describe("メモ係と整理係のひな形", () => {
  test("新しいワークスペースに置かれ、先頭の設定が読めて、メモ係だけが archive: notify を持つ。整理係の定義に 4 つの仕事と 4:00 の起動が書いてある", async () => {
    const { ws, env } = fresh();
    await init({ platform: "win32", ws, autostart: false, env });
    const meta = (rel: string) => Bun.YAML.parse(readWs(ws, rel).replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---/)![1]) as Record<string, unknown>;
    expect(meta("agents/memory-keeper/agent.md")).toMatchObject({ label: "メモ係", archive: "notify" });
    expect(meta("agents/archiver/agent.md").label).toBe("整理係");
    expect(meta("agents/archiver/agent.md").archive).toBeUndefined();
    const a = readWs(ws, "agents/archiver/agent.md");
    expect(a).toContain('remind_add({ every: "毎日 04:00", to: "archiver"');
    for (const s of ["work/archive/日付/", "shared/archive/日付/", "MEMORY.md", "shared/memory/"]) expect(a, s).toContain(s);
  });
});

describe("秘書の実行体で選ぶひな形の層（claude-code の層は claude-code のときだけ）", () => {
  test("秘書が codex なら、CLAUDE.md・.claude/・claude-code-<OS> の層（agents/secretary/settings.json・agents/secretary/.mcp.json）は置かない。common の層だけ置く", async () => {
    const { ws, env } = fresh();
    const r = await init({ platform: "win32", ws, autostart: false, env, runtime: "codex" });
    expect(settingsOf(readWs(ws, AGENT_MD))).toContain("runtime: codex");
    expect(r.placed).toEqual([".gitignore", "agents/archiver/agent.md", "agents/memory-keeper/agent.md", "agents/secretary/agent.md"]);
    for (const rel of ["CLAUDE.md", ".claude", "agents/secretary/settings.json", "agents/secretary/.mcp.json"]) expect(existsSync(join(ws, rel)), rel).toBe(false);
    expect(existsSync(join(ws, "data", "memory-dir.json"))).toBe(false); // 自動メモリの置き場所（claude-code の設定）も書かない
    expect(r.lines.join("\n")).not.toContain("[警告]"); // 入口（CLAUDE.md）が無いことを咎めない
  });

  test("秘書が claude-code なら現行どおり：CLAUDE.md・OS の層の settings.json・自動メモリ（.claude/settings.local.json）が置かれる", async () => {
    const { ws, env } = fresh();
    const r = await init({ platform: "win32", ws, autostart: false, env, runtime: "claude-code" });
    expect(settingsOf(readWs(ws, AGENT_MD))).toContain("runtime: claude-code");
    expect(r.placed).toEqual([".gitignore", "CLAUDE.md", "agents/archiver/agent.md", "agents/memory-keeper/agent.md", "agents/secretary/.mcp.json", "agents/secretary/agent.md", "agents/secretary/settings.json"]);
    expect(JSON.parse(readWs(ws, ".claude/settings.local.json")).autoMemoryDirectory).toBe(join(ws, "memory"));
    expect(entryProblem(ws)).toBeNull();
  });

  test("もう agent.md があるワークスペースは、そこに書いてある runtime: で層を選ぶ（codex のワークスペースに、再 init で claude-code の層を足さない）", async () => {
    const { ws, env } = fresh();
    await init({ platform: "win32", ws, autostart: false, env, runtime: "codex" });
    const again = await init({ platform: "win32", ws, autostart: false, env });
    expect(again.placed).toEqual([]);
    expect(again.differs).not.toContain(AGENT_MD);
    expect(existsSync(join(ws, "CLAUDE.md"))).toBe(false);
  });

  test("runtime: の無い既存の agent.md は既定（claude-code）の層で進む（今までのワークスペースと同じ）", async () => {
    const { ws, env } = fresh();
    env.PATH = bin("codex");
    put(ws, AGENT_MD, "---\nlabel: 秘書\n---\n\n自分の書き足し\n");
    const r = await init({ platform: "win32", ws, autostart: false, env });
    expect(r.placed).toContain("CLAUDE.md");
    expect(r.placed).toContain("agents/secretary/settings.json");
  });
});

// hisho init を子プロセスで動かす（--runtime・--no-ask の読み方と、止まり方を見る）。自動起動は登録しない
const MAIN = join(import.meta.dir, "..", "main.ts");
const cliInit = (args: string[], path: string) => {
  const d = join(root, `cli${++n}`);
  const env: Record<string, string | undefined> = { ...process.env };
  for (const k of Object.keys(env)) if (/^(path|hisho_.*|localappdata|xdg_data_home|claude_config_dir)$/i.test(k)) delete env[k];
  Object.assign(env, { PATH: path, LOCALAPPDATA: join(d, "local"), XDG_DATA_HOME: join(d, "local"), CLAUDE_CONFIG_DIR: join(d, "claude") });
  const ws = join(d, "ws");
  const r = Bun.spawnSync([process.execPath, MAIN, "init", ws, "--no-autostart", ...args], { env, stdout: "pipe", stderr: "pipe", windowsHide: true });
  return { code: r.exitCode, out: r.stdout.toString(), err: r.stderr.toString(), ws };
};

describe("hisho init の --runtime と --no-ask", () => {
  test("--runtime <実行体> は、聞かずにその実行体を書く（--no-ask と同じく、選択肢は出さない）", () => {
    const r = cliInit(["--runtime", "codex", "--no-ask"], bin("claude", "codex"));
    expect(r.err).toBe("");
    expect(r.code).toBe(0);
    expect(readWs(r.ws, AGENT_MD)).toContain("runtime: codex");
    expect(r.out).toContain("秘書の実行体を codex にした");
  });

  test("使える実行体に無い名前は、使える一覧を出して止まる（入っていない実行体を書くと秘書が動かない）", () => {
    const r = cliInit(["--runtime", "antigravity", "--no-ask"], bin("claude", "codex"));
    expect(r.code).toBe(1);
    expect(r.err).toContain("実行体「antigravity」は使えない（使えるのは: claude-code・codex）");
    expect(existsSync(join(r.ws, AGENT_MD))).toBe(false); // 何も置いていない
  });
});

describe("ひな形の層", () => {
  test("層は common・claude-code・claude-code-<OS> の順に選ぶ。実物のひな形は、どの OS でも置き先が重ならず、全部 .tmpl で、層の外にファイルがない", () => {
    expect(layersFor("win32")).toEqual(["common", "claude-code", "claude-code-win32"]);
    const all = templateFiles();
    for (const f of all) expect(f.rel, f.rel).toMatch(/^(common|claude-code|claude-code-(win32|darwin|linux))\/.+\.tmpl$/);
    for (const os of OSES) {
      const to = placements(all, os).map((p) => p.to);
      expect(new Set(to).size, os).toBe(to.length);
      expect(to, os).not.toContain("AGENTS.md"); // 決まりの本文はひな形ではない（base/ から .hisho/ へ）
      expect(to, os).toContain("CLAUDE.md");
      expect(to, os).toContain("agents/secretary/agent.md");
    }
  });

  test("層は秘書の実行体で選ぶ：claude-code の層は claude-code のときだけで、層の無い実行体（codex・antigravity）は common だけになる", () => {
    const all = templateFiles();
    expect(layersFor("win32", "codex")).toEqual(["common", "codex", "codex-win32"]);
    const common = [".gitignore", "agents/archiver/agent.md", "agents/memory-keeper/agent.md", "agents/secretary/agent.md"];
    expect(placements(all, "win32", "codex").map((p) => p.to)).toEqual(common);
    expect(placements(all, "win32", "antigravity").map((p) => p.to)).toEqual(common);
    expect(placements(all, "win32", "claude-code").map((p) => p.to)).toEqual([".gitignore", "CLAUDE.md", "agents/archiver/agent.md", "agents/memory-keeper/agent.md", "agents/secretary/.mcp.json", "agents/secretary/agent.md", "agents/secretary/settings.json"]);
  });

  test(".gitignore のひな形：空のワークスペースに置かれ、秘密・控え（data/・session.json など）を除ける。memory/ は除けない", async () => {
    const { ws, env } = fresh();
    mkdirSync(ws, { recursive: true });
    const r = await init({ platform: "win32", ws, autostart: false, env });
    expect(r.placed).toContain(".gitignore");
    const lines = readFileSync(join(ws, ".gitignore"), "utf8").split("\n");
    for (const l of ["data/", "**/session.json", "**/uploads/", "agents/secretary/desk/", "receivers/.core", ".playwright-mcp/", ".claude/settings.local.json", ".hisho/"]) expect(lines, l).toContain(l);
    expect(lines.some((l) => l.startsWith("memory"))).toBe(false);
  });

  test("ひな形の下に .gitignore という名前のファイルは無い（npm の入れ方で落ちるので、.gitignore.tmpl だけ）", () => {
    const bad = (readdirSync(join(import.meta.dir, "..", "template"), { recursive: true }) as string[]).map((f) => f.replaceAll("\\", "/")).filter((f) => f.split("/").pop() === ".gitignore");
    expect(bad).toEqual([]);
    expect(templateFiles().map((f) => f.rel)).toContain("common/.gitignore.tmpl");
  });

  test("すでにある .gitignore は上書きしない（違いとして知らせるだけ）", async () => {
    const { ws, env } = fresh();
    put(ws, ".gitignore", "node_modules/\n");
    const r = await init({ platform: "win32", ws, autostart: false, env });
    expect(readFileSync(join(ws, ".gitignore"), "utf8")).toBe("node_modules/\n");
    expect(r.placed).not.toContain(".gitignore");
    expect(r.differs).toContain(".gitignore");
  });

  test.skipIf(asRoot)("読めないファイル（OneDrive などの未ダウンロード）は、ひな形と比べられないだけ：上書きせず、[警告] を出して続ける", async () => {
    const { ws, env } = fresh();
    put(ws, "CLAUDE.md", "自分用に直した決まり");
    chmodSync(join(ws, "CLAUDE.md"), 0o000);
    let lines: string[] = [];
    try {
      const r = await init({ platform: "win32", ws, autostart: false, env });
      lines = r.lines;
      expect(r.differs).not.toContain("CLAUDE.md"); // 比べられなかったものを「違う」とも「同じ」とも言わない
    } finally {
      chmodSync(join(ws, "CLAUDE.md"), 0o600);
    }
    expect(lines.join("\n")).toContain("[警告] CLAUDE.md を読めなかった");
    expect(lines.join("\n")).toContain("未ダウンロード");
    expect(readFileSync(join(ws, "CLAUDE.md"), "utf8")).toBe("自分用に直した決まり"); // 上書きしない
  });

  test("同じ置き先が 2 つの層にあれば、何も置かずに止まる（.tmpl の有る無しで名前が違っても、置き先で比べる）。重なりが選ばれない層どうしなら止まらない", async () => {
    const { ws, env } = fresh();
    const dup = [file("common/a.md.tmpl", "共通"), file("claude-code/b.md.tmpl", "b"), file("claude-code-win32/a.md.tmpl", "OS")];
    await expect(init({ platform: "win32", ws, autostart: false, env, files: dup })).rejects.toThrow(/層が重なっている: a\.md（common と claude-code-win32）/);
    await expect(init({ platform: "win32", ws, autostart: false, env, files: dup })).rejects.toBeInstanceOf(InitStop);
    await expect(init({ platform: "win32", ws, autostart: false, env, files: [file("common/a.md", "x"), file("claude-code/a.md.tmpl", "y")] })).rejects.toThrow(/層が重なっている: a\.md/);
    expect(existsSync(ws) ? readdirSync(ws) : []).toEqual([]); // 何も置いていない（data/ も作らない）
    expect(existsSync(homeConfigFile(env))).toBe(false); // 場所も覚えていない
    // darwin では claude-code-win32 は選ばれないので、重ならない
    expect(placements(dup, "darwin").map((p) => p.to)).toEqual(["a.md", "b.md"]);
    // 層のフォルダの外にあるファイルは受け付けない
    expect(() => placements([file("lonely.md.tmpl", "x")], "win32")).toThrow(/層のフォルダの中にない/);
  });

  test("OS の層は、合う OS でだけ置く：win32 では windows-mcp と settings.json が置かれ、darwin・linux には置かれない（そのほかは同じ）", async () => {
    const placedBy: Record<string, string[]> = {};
    for (const os of OSES) {
      const { ws, env } = fresh();
      const r = await init({ platform: os, ws, autostart: false, env });
      placedBy[os] = r.placed;
      const has = (rel: string) => existsSync(join(ws, rel));
      if (os === "win32") {
        expect(readWs(ws, "agents/secretary/.mcp.json")).toContain("windows-mcp");
        expect(readWs(ws, "agents/secretary/settings.json")).not.toContain("enabledPlugins"); // 道具は agent.md の tools 欄で選ぶ（プラグインの有効化は要らない）
        expect(readWs(ws, "agents/secretary/settings.json")).toContain("hisho/chat-archive/images");
      } else {
        expect(has("agents/secretary/.mcp.json"), os).toBe(false);
        expect(has("agents/secretary/settings.json"), os).toBe(false);
        for (const f of readdirSync(ws, { recursive: true }) as string[]) if (statSync(join(ws, f)).isFile() && !f.startsWith("data")) expect(readFileSync(join(ws, f), "utf8"), f).not.toContain("windows-mcp");
      }
      for (const rel of [".hisho/AGENTS.md", ".hisho/claude-code.md", "CLAUDE.md", "agents/secretary/agent.md"]) expect(has(rel), `${os} ${rel}`).toBe(true);
      for (const rel of ["agents/secretary/skills/onboarding/SKILL.md", "agents/secretary/skills/scheduling/SKILL.md", ".claude/skills/deck-making/SKILL.md", ".claude/skills/writing/SKILL.md", ".claude/skills/review-and-test/SKILL.md", ".claude/skills/sources/SKILL.md", "agents/secretary/skills/checkups/SKILL.md", "agents/secretary/skills/agents/SKILL.md", "agents/secretary/skills/knowledge/SKILL.md"]) expect(has(rel), `${os} ${rel}（エンジンが持つスキルは置かない）`).toBe(false);
    }
    expect(placedBy.win32.filter((r) => !placedBy.darwin.includes(r)).sort()).toEqual(["agents/secretary/.mcp.json", "agents/secretary/settings.json"]);
    expect(placedBy.darwin).toEqual(placedBy.linux);
  });

  test("置いた先の CLAUDE.md は、1 行目が @.hisho/AGENTS.md・2 行目が @.hisho/claude-code.md。ルートの AGENTS.md は置かず、.hisho/ に決まりの本文と表が書かれ、入口と本文の組は壊れていない", async () => {
    const { ws, env } = fresh();
    const r = await init({ platform: "win32", ws, autostart: false, env });
    expect(readWs(ws, "CLAUDE.md").split(/\r?\n/).slice(0, 2)).toEqual(["@.hisho/AGENTS.md", "@.hisho/claude-code.md"]);
    expect(r.placed).not.toContain("AGENTS.md");
    expect(existsSync(join(ws, "AGENTS.md"))).toBe(false); // ルートの AGENTS.md は置かない
    expect(readWs(ws, ".hisho/AGENTS.md")).toContain("ワークスペース共通の決まり");
    expect(readWs(ws, ".hisho/claude-code.md")).toContain("Claude Code での姿");
    expect(r.lines.join("\n")).toContain("決まりの本文を書いた: .hisho/AGENTS.md・.hisho/claude-code.md");
    expect(entryProblem(ws)).toBeNull();
    expect(r.lines.join("\n")).not.toContain("[警告]");
  });
});

describe("決まりの本文（.hisho/）と今ある CLAUDE.md", () => {
  test("今ある CLAUDE.md は書き換えない（取り込みが無い古い全文のものは、違いとして知らせ、[警告] で取り込みを足すよう知らせる）。.hisho/ は書かれる。何度打っても同じ", async () => {
    const { ws, env } = fresh();
    put(ws, "CLAUDE.md", "# 古い決まり\n\n本文を丸ごと持っている\n");
    for (let i = 0; i < 2; i++) {
      const r = await init({ platform: "win32", ws, autostart: false, env, version: "0.0.1" });
      expect(r.differs).toContain("CLAUDE.md");
      expect(existsSync(join(ws, "AGENTS.md"))).toBe(false);
      expect(existsSync(join(ws, ".hisho", "AGENTS.md"))).toBe(true);
      expect(readWs(ws, "CLAUDE.md")).toBe("# 古い決まり\n\n本文を丸ごと持っている\n");
      expect(r.lines.join("\n")).toContain("[警告] CLAUDE.md に @.hisho/AGENTS.md の行が無い");
    }
    // 新しい入口の写しは、本当にある
    expect(readFileSync(join(baseDir(ws, "0.0.1"), "CLAUDE.md.tmpl"), "utf8")).toContain("@.hisho/AGENTS.md");
  });

  test("取り込みは、行ぜんたいが @.hisho/AGENTS.md のときだけ（行の途中・別の文字が続く行・字下げは取り込みと見なさない）", async () => {
    const cases: [string, boolean][] = [
      ["@.hisho/AGENTS.md\n\n自分の追記\n", true],
      ["# 見出し\n@.hisho/AGENTS.md\r\n", true],
      ["上は`@.hisho/AGENTS.md`で読む\n", false],
      ["@.hisho/AGENTS.mdx\n", false],
      ["  @.hisho/AGENTS.md\n", false],
      ["@AGENTS.md\n", false], // 前の形（ルートの AGENTS.md）
    ];
    for (const [text, imports] of cases) {
      const { ws, env } = fresh();
      put(ws, "CLAUDE.md", text);
      const r = await init({ platform: "win32", ws, autostart: false, env });
      expect(r.lines.join("\n").includes("[警告]"), text).toBe(!imports);
      expect(entryProblem(ws) === null, text).toBe(imports);
    }
  });

  test(".hisho/ の本文はエンジンのもの：直されていても init が書き直す（ルートに自分の AGENTS.md があっても触らない）", async () => {
    const { ws, env } = fresh();
    put(ws, "AGENTS.md", "自分の本文");
    put(ws, ".hisho/AGENTS.md", "直してしまった");
    await init({ platform: "win32", ws, autostart: false, env });
    expect(readWs(ws, "AGENTS.md")).toBe("自分の本文");
    expect(readWs(ws, ".hisho/AGENTS.md")).toContain("ワークスペース共通の決まり");
  });
});

describe("置いたときのひな形の写し（template-base）", () => {
  test("フォルダ名は <版>-<中身の短いハッシュ>。版が同じでも、ひな形の中身が変われば別のフォルダになり、同じなら同じ名前。層の名前は外し、.tmpl の名前のまま残る", async () => {
    const files1 = [file("common/a.md.tmpl", "one"), file("claude-code/sub/b.md.tmpl", "b")];
    const files2 = [file("common/a.md.tmpl", "two"), file("claude-code/sub/b.md.tmpl", "b")];
    const run = async (files: typeof files1) => {
      const { ws, env } = fresh();
      await init({ platform: "win32", ws, autostart: false, env, version: "2.0.0", files });
      return { ws, base: baseDir(ws, "2.0.0") };
    };
    const a = await run(files1);
    const a2 = await run(files1);
    const b = await run(files2);
    expect(lastName(a.base)).toBe(lastName(a2.base));
    expect(lastName(a.base)).not.toBe(lastName(b.base));
    expect(snapshot(a.base)).toEqual({ "a.md.tmpl": "one", "sub/b.md.tmpl": "b" });
    expect(readWs(a.ws, "a.md")).toBe("one"); // 置いたほうは .tmpl を外した名前
  });

  test("OS が違うと置くものが違うので、写しの置き場所も別になる（置いたものと比べられる写しになる）", async () => {
    const files = [file("common/a.md.tmpl", "x"), file("claude-code-win32/w.json.tmpl", "{}")];
    const names: string[] = [];
    for (const os of ["win32", "linux"] as const) {
      const { ws, env } = fresh();
      await init({ platform: os, ws, autostart: false, env, version: "2.0.0", files });
      names.push(lastName(baseDir(ws, "2.0.0"))!);
    }
    expect(names[0]).not.toBe(names[1]);
  });

  test("中身が同じでも、置き先の名前が変われば別のフォルダになる（名前の付け替えだけのひな形の更新でも、置いたときの写しが取り違えられない）", async () => {
    const run = async (files: ReturnType<typeof file>[]) => {
      const { ws, env } = fresh();
      await init({ platform: "win32", ws, autostart: false, env, version: "2.0.0", files });
      return lastName(baseDir(ws, "2.0.0"));
    };
    const before = await run([file("common/a.md.tmpl", "same")]);
    const renamed = await run([file("common/c.md.tmpl", "same")]);
    expect(before).not.toBe(renamed);
  });
});

describe("入口と本文の組の確かめ（init・サーバーの起動）", () => {
  test("CLAUDE.md に @.hisho/AGENTS.md があるのに .hisho/AGENTS.md が無いとき知らせる。log と秘書への知らせの両方に出る。本文があれば何も出ない", () => {
    const { ws } = fresh();
    expect(entryProblem(ws)).toBeNull(); // CLAUDE.md が無い
    put(ws, "CLAUDE.md", "@.hisho/AGENTS.md\n@.hisho/claude-code.md\n\n表\n");
    const p = entryProblem(ws);
    expect(p).toContain("@.hisho/AGENTS.md があるのに .hisho/AGENTS.md が無い");
    const logs: string[] = [];
    const told: string[] = [];
    reportEntry(ws, (m) => logs.push(m), (m) => told.push(m));
    expect(logs.length).toBe(1);
    expect(logs[0]).toContain("[警告]");
    expect(logs[0]).toContain(p!);
    expect(told).toEqual([p!]);
    put(ws, ".hisho/AGENTS.md", "本文");
    expect(entryProblem(ws)).toBeNull();
    const logs2: string[] = [];
    const told2: string[] = [];
    reportEntry(ws, (m) => logs2.push(m), (m) => told2.push(m));
    expect([logs2, told2]).toEqual([[], []]);
  });

  test("取り込みの行が無い CLAUDE.md（古い全文の入口）は、本文があっても知らせる（2 行を足すよう案内）。読めない（フォルダ）ときは投げない", () => {
    const { ws } = fresh();
    put(ws, "CLAUDE.md", "# 古い決まり\n本文\n");
    put(ws, ".hisho/AGENTS.md", "本文");
    const p = entryProblem(ws);
    expect(p).toContain("CLAUDE.md に @.hisho/AGENTS.md の行が無い");
    expect(p).toContain("@.hisho/claude-code.md");
    const told: string[] = [];
    reportEntry(ws, () => {}, (m) => told.push(m));
    expect(told).toEqual([p!]);
    const { ws: ws2 } = fresh();
    mkdirSync(join(ws2, "CLAUDE.md"), { recursive: true });
    expect(entryProblem(ws2)).toBeNull();
  });

  test("init は、古い全文の CLAUDE.md を [警告] で出す（ひな形に入口が無いときでも、今ある CLAUDE.md を見る）", async () => {
    const { ws, env } = fresh();
    put(ws, "CLAUDE.md", "# 全文\n");
    const r = await init({ platform: "win32", ws, autostart: false, env, files: [file("common/a.md.tmpl", "x")] });
    expect(r.lines.join("\n")).toContain("[警告] CLAUDE.md に @.hisho/AGENTS.md の行が無い");
  });
});

describe("ワークスペースの場所の決め方", () => {
  test("--workspace → 環境変数 HISHO_WORKSPACE → 覚えた場所 の順。どれも無ければ null", () => {
    const { env } = fresh();
    expect(resolveWorkspace([], env)).toBeNull();
    mkdirSync(dirname(homeConfigFile(env)), { recursive: true });
    writeFileSync(homeConfigFile(env), JSON.stringify({ workspace: join(root, "remembered") }));
    expect(resolveWorkspace([], env)).toBe(join(root, "remembered"));
    expect(resolveWorkspace([], { ...env, HISHO_WORKSPACE: join(root, "fromenv") })).toBe(join(root, "fromenv"));
    expect(resolveWorkspace(["start", "--workspace", join(root, "flag")], { ...env, HISHO_WORKSPACE: join(root, "fromenv") })).toBe(join(root, "flag"));
    expect(resolveWorkspace([`--workspace=${join(root, "eq")}`], env)).toBe(join(root, "eq"));
  });
  test("flagValue は --名前 値 と --名前=値 の両方", () => {
    expect(flagValue(["a", "--port", "1"], "port")).toBe("1");
    expect(flagValue(["--port=2"], "port")).toBe("2");
    expect(flagValue(["--portx", "3"], "port")).toBeUndefined();
  });
});
