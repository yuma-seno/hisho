// 版のフォルダへの書き込みを断る判定（lib/adapters/claude-code/version-guard.ts）の試験：判定の関数と、SDK のフックの形を直接呼ぶ。本物の claude は起こさない。
// hisho の家は一時フォルダに作る（本物の %LOCALAPPDATA%\hisho には触れない）。ジャンクションは一時フォルダに実際に作る（作れない OS では飛ばす）
import { afterAll, describe, expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, sep } from "node:path";
import { GUARDED_TOOLS, VERSION_DENY_REASON, versionFolderVerdict, versionGuardMatcher, withVersionGuard } from "../lib/adapters/claude-code/version-guard.ts";

const root = mkdtempSync(join(tmpdir(), "aw-vguard-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
const win = process.platform === "win32";

const home = join(root, "hisho");
const ws = join(root, "ws");
mkdirSync(join(home, "versions", "v1", "base"), { recursive: true });
mkdirSync(join(home, "versions-old"), { recursive: true });
mkdirSync(join(home, "data"), { recursive: true });
mkdirSync(join(ws, "agents", "secretary"), { recursive: true });
mkdirSync(join(ws, ".claude", "skills", "x"), { recursive: true });
const junction = (target: string, at: string) => {
  try {
    symlinkSync(target, at, "junction");
    return true;
  } catch {
    return false; // 作れない OS・権限では、その試験を飛ばす
  }
};
const cur = junction(join(home, "versions", "v1"), join(home, "current")); // current（版へのジャンクション）
const link = junction(join(home, "versions", "v1"), join(ws, "sneaky")); // ワークスペースの中から版のフォルダへ
const homeLink = junction(home, join(root, "hisho-link")); // 家そのものが別の名前（ジャンクション）で渡される
const okLink = junction(join(home, "data"), join(ws, "ok")); // ワークスペースの中から版の外へ

const v = (tool: string, input: unknown, cwd = ws) => versionFolderVerdict(tool, input, cwd, home);
const denied = (tool: string, input: unknown, cwd?: string) => expect(v(tool, input, cwd)).toEqual({ deny: true, reason: VERSION_DENY_REASON });
const allowed = (tool: string, input: unknown, cwd?: string) => expect(v(tool, input, cwd)).toEqual({ deny: false });
const fp = (file_path: string) => ({ file_path });

describe("断るもの", () => {
  test("理由の文は決められたとおり", () => {
    expect(VERSION_DENY_REASON).toBe("ここは hisho の版のフォルダで、更新のたびに上書きされます。直すなら、ワークスペースの書き足しのファイル（`agents/secretary/agent.md`・`CLAUDE.md`・別名のスキル）へ書いてください。");
  });
  test("versions の下の絶対パス（Write・Edit・MultiEdit）", () => {
    for (const t of ["Write", "Edit", "MultiEdit"]) denied(t, fp(join(home, "versions", "v1", "base", "CLAUDE.md")));
  });
  test("まだ無いファイル・深い所の新規ファイルも断る", () => denied("Write", fp(join(home, "versions", "v9", "a", "b", "new.md"))));
  test("versions・current そのものも断る", () => {
    denied("Write", fp(join(home, "versions")));
    denied("Write", fp(join(home, "current")));
  });
  test("current の下（current の先に無い名前でも、パスの上で断る）", () => denied("Edit", fp(join(home, "current", "engine", "main.ts"))));
  test("スラッシュの向きを変えたもの", () => denied("Write", fp(join(home, "versions", "v1", "x.md").replaceAll("\\", "/"))));
  test.skipIf(!win)("大文字小文字を変えたもの（Windows）", () => {
    denied("Write", fp(join(home, "versions", "v1", "x.md").toUpperCase()));
    denied("Write", fp(join(home, "Current", "X.md")));
  });
  test.skipIf(!win)("大文字小文字：家がまだ無く realpath が実際の綴りを返せないときも、綴りの違いで通さない（Windows）", () => {
    const nohome = join(root, "nohome2");
    expect(versionFolderVerdict("Write", fp(join(nohome, "VERSIONS", "A.md").toUpperCase()), ws, nohome)).toEqual({ deny: true, reason: VERSION_DENY_REASON });
  });
  test("`..` で入り込むもの", () => {
    denied("Write", fp(join(ws, "..", "hisho", "versions", "v1", "x.md")));
    denied("Write", fp(join(home, "data", "..", "versions", "x.md")));
  });
  test("相対パスは cwd から解く（cwd が版の中・版の外から ..）", () => {
    denied("Write", fp("x.md"), join(home, "versions", "v1"));
    denied("Write", fp(join("..", "hisho", "versions", "v1", "x.md")), ws);
    denied("Write", fp(join("..", "versions", "x.md")), join(home, "data"));
  });
  test("NotebookEdit の notebook_path", () => denied("NotebookEdit", { notebook_path: join(home, "versions", "v1", "a.ipynb") }));
  test.skipIf(!link)("ワークスペースの中のジャンクションの先が版のフォルダなら断る（実在・新規ファイル・相対）", () => {
    denied("Write", fp(join(ws, "sneaky", "base", "x.md")));
    denied("Write", fp(join(ws, "sneaky", "new", "x.md")));
    denied("Write", fp(join("sneaky", "x.md")));
  });
  test.skipIf(!homeLink)("家がジャンクション越しに渡されても、実際の場所の versions を断る（根の側の realpath）", () => {
    expect(versionFolderVerdict("Write", fp(join(home, "versions", "v1", "x.md")), ws, join(root, "hisho-link"))).toEqual({ deny: true, reason: VERSION_DENY_REASON });
  });
  test.skipIf(!cur)("current（ジャンクション）の下の、実在するファイルの場所", () => denied("Write", fp(join(home, "current", "base"))));
  test.skipIf(!win)("\\\\?\\ で始まる絶対パス", () => denied("Write", fp("\\\\?\\" + join(home, "versions", "v1", "x.md"))));
  test.skipIf(!win)("\\\\?\\ で始まり、親が実在しない絶対パス（realpath が根まで見つからないとき）・\\\\.\\ も", () => {
    const nohome = join(root, "nohome-ext");
    for (const pre of ["\\\\?\\", "\\\\.\\"]) {
      expect(versionFolderVerdict("Write", fp(pre + join(nohome, "versions", "a", "b", "x.md")), ws, nohome)).toEqual({ deny: true, reason: VERSION_DENY_REASON });
      expect(versionFolderVerdict("Write", fp(pre + join(nohome, "current")), ws, nohome)).toEqual({ deny: true, reason: VERSION_DENY_REASON });
      expect(versionFolderVerdict("Write", fp(pre + join(nohome, "data", "x.md")), ws, nohome)).toEqual({ deny: false });
    }
  });
  test.skipIf(!win || !link)("\\\\?\\・\\\\.\\ 越しでも、ジャンクションの先が版のフォルダなら断る（C:\\ の形にもどして realpath をたどる）", () => {
    for (const pre of ["\\\\?\\", "\\\\.\\"]) denied("Write", fp(pre + join(ws, "sneaky", "x.md")));
  });
  test("末尾の区切り（…\\versions\\・…/current/）と、家の versions・current そのもの", () => {
    // sep を使う：linux・darwin の \ は区切りではなく、"versions\" は別の名前のファイル
    denied("Write", fp(join(home, "versions") + sep));
    denied("Write", fp(join(home, "current") + "/"));
    denied("Write", fp(join(home, "versions")));
    denied("Write", fp(join(home, "current")));
    allowed("Write", fp(home));
  });
  test("darwin は大文字小文字を区別しない。linux は区別する", () => {
    const nohome = join(root, "nohome-case"); // 実在しない家（realpath が綴りを直さない）
    const up = join(nohome, "Versions", "A.md").replace("nohome-case", "NOHOME-CASE");
    expect(versionFolderVerdict("Write", fp(up), ws, nohome, "darwin")).toEqual({ deny: true, reason: VERSION_DENY_REASON });
    expect(versionFolderVerdict("Write", fp(join(nohome, "CURRENT")), ws, nohome, "darwin")).toEqual({ deny: true, reason: VERSION_DENY_REASON });
    expect(versionFolderVerdict("Write", fp(up), ws, nohome, "linux")).toEqual({ deny: false }); // 綴りが違えば別の場所（keyOf が小文字にそろえない）
  });
});

// UNC（\\server\share\…）：realpath をたどれないので、経路の中の <家の名前>\versions・<家の名前>\current で断る。届かない相手に realpath を呼ばない
describe.skipIf(!win)("UNC の経路（Windows）", () => {
  const unc = (...p: string[]) => ["\\\\localhost\\c$\\Users\\u\\AppData\\Local\\hisho", ...p].join("\\");
  test("\\\\localhost\\c$\\…\\hisho\\versions\\x\\a.ts（実在しない・家と同じ名前の hisho）", () => {
    denied("Write", fp(unc("versions", "x", "a.ts")));
    denied("Edit", fp(unc("current", "engine", "main.ts")));
  });
  test("\\\\?\\UNC\\…・スラッシュの UNC・大文字小文字違い・末尾の区切り・versions・current そのもの", () => {
    denied("Write", fp("\\\\?\\UNC\\localhost\\c$\\Users\\u\\AppData\\Local\\hisho\\versions\\x\\a.ts"));
    denied("Write", fp("//localhost/c$/Users/u/AppData/Local/hisho/versions/x/a.ts"));
    denied("Write", fp(unc("VERSIONS", "x", "A.TS").replace("hisho", "HISHO")));
    denied("Write", fp(unc("versions") + "\\"));
    denied("Write", fp(unc("versions")));
    denied("Write", fp(unc("current")));
    denied("Write", fp(unc("current") + "\\"));
  });
  test("家の名前が違う・versions でも current でもない UNC は通す（前方一致の罠も）", () => {
    allowed("Write", fp(unc("data", "x.json")));
    allowed("Write", fp("\\\\server\\share\\other\\versions\\x.md"));
    allowed("Write", fp("\\\\server\\share\\hisho-versions\\x.md"));
    allowed("Write", fp("\\\\server\\share\\hisho\\versions-old\\x.md"));
    allowed("Write", fp("\\\\server\\share\\hisho"));
  });
  test("届かない UNC に realpath を呼ばない（呼ぶとイベントループごと止まる）：すぐ判定が返る", () => {
    const t0 = performance.now();
    allowed("Write", fp("\\\\192.0.2.1\\share\\dir\\x.md")); // TEST-NET-1。つながらない
    denied("Write", fp("\\\\192.0.2.1\\share\\hisho\\versions\\x.md"));
    expect(performance.now() - t0).toBeLessThan(1500);
  });
  test("家そのものが UNC でも、realpath を呼ばず、その下を断る", () => {
    const uhome = "\\\\192.0.2.1\\share\\hisho";
    const t0 = performance.now();
    expect(versionFolderVerdict("Write", fp(uhome + "\\versions\\v1\\x.md"), ws, uhome)).toEqual({ deny: true, reason: VERSION_DENY_REASON });
    expect(versionFolderVerdict("Write", fp(uhome + "\\data\\x.md"), ws, uhome)).toEqual({ deny: false });
    expect(performance.now() - t0).toBeLessThan(1500);
  });
});

// 8.3 の短い名前（C:\Users\…\AW-VGU~1\…）：作れる（ボリュームで 8.3 名の生成が有効）ときだけ。無効なら、短い名前が長い名前と同じになるので飛ばす
const shortRoot = (() => {
  if (!win) return null;
  try {
    const out = execFileSync("cmd.exe", ["/d", "/s", "/c", `"for %I in ("${root}") do @echo %~sI"`], { encoding: "utf8", windowsVerbatimArguments: true }).trim();
    return out && out.toLowerCase() !== root.toLowerCase() && out.includes("~") ? out : null;
  } catch {
    return null;
  }
})();
describe("8.3 の短い名前", () => {
  test.skipIf(!shortRoot)("家までの途中が 8.3 の短い名前でも、実際の場所の versions を断る（8.3 名が作れない環境では飛ばす）", () => {
    const viaShort = join(shortRoot!, "hisho", "versions", "v1", "x.md");
    denied("Write", fp(viaShort));
    denied("Write", fp(join(shortRoot!, "hisho", "versions", "new-dir", "x.md"))); // まだ無い所
    allowed("Write", fp(join(shortRoot!, "hisho", "data", "x.json")));
  });
});

describe("通すもの", () => {
  test("ワークスペースの agents/secretary/agent.md・CLAUDE.md・.claude/skills/x/SKILL.md", () => {
    allowed("Write", fp(join(ws, "agents", "secretary", "agent.md")));
    allowed("Edit", fp(join(ws, "CLAUDE.md")));
    allowed("Write", fp(join(ws, ".claude", "skills", "x", "SKILL.md")));
    allowed("Write", fp("CLAUDE.md"), ws);
  });
  test("hisho の家の versions の外（データの置き場など）", () => {
    allowed("Write", fp(join(home, "data", "x.json")));
    allowed("Write", fp(join(home, "config.json")));
  });
  test("名前が似ている別のフォルダ（前方一致の罠）", () => {
    allowed("Write", fp(join(home, "versions-old", "x.md")));
    allowed("Write", fp(join(home, "current2", "x.md")));
    allowed("Write", fp(join(home, "versionsX")));
    allowed("Write", fp(join(home, "versions") + "-old"));
  });
  test("対象外の道具（Read・Bash・Glob など）は、版のフォルダのパスでも見ない", () => {
    for (const t of ["Read", "Bash", "Glob", "Grep", "WebFetch"]) allowed(t, { ...fp(join(home, "versions", "v1", "x.md")), command: join(home, "versions") });
  });
  test("道具の入力が読めない形なら通す（判定する対象がない）", () => {
    allowed("Write", undefined);
    allowed("Write", "x");
    allowed("Write", {});
    allowed("Write", { file_path: 5 });
  });
  test("hisho の家がまだ無くても動く（根まで存在しない）", () => {
    const nohome = join(root, "nohome");
    expect(versionFolderVerdict("Write", fp(join(root, "elsewhere", "x.md")), ws, nohome)).toEqual({ deny: false });
    expect(versionFolderVerdict("Write", fp(join(nohome, "versions", "a")), ws, nohome)).toEqual({ deny: true, reason: VERSION_DENY_REASON });
  });
  test.skipIf(!okLink)("ワークスペースの中のジャンクションが、版の外を指すなら通す", () => allowed("Write", fp(join(ws, "ok", "x.md"))));
});

describe("SDK のフック", () => {
  const input = (tool_name: string, tool_input: unknown, cwd = ws) => ({ hook_event_name: "PreToolUse", tool_name, tool_input, tool_use_id: "t", session_id: "s", transcript_path: "", cwd }) as any;
  const run = (m: ReturnType<typeof versionGuardMatcher>, i: any) => m.hooks[0](i, "t", { signal: new AbortController().signal });
  const m = versionGuardMatcher(ws, home);

  test("版のフォルダへの Write は permissionDecision: deny と理由を返す", async () => {
    const o: any = await run(m, input("Write", fp(join(home, "versions", "v1", "x.md"))));
    expect(o.hookSpecificOutput).toEqual({ hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: VERSION_DENY_REASON });
  });
  test("それ以外は止めない（continue）。入力の cwd が、相対パスの基準になる", async () => {
    expect(await run(m, input("Write", fp(join(ws, "CLAUDE.md"))))).toEqual({ continue: true });
    expect(await run(m, input("Read", fp(join(home, "versions", "x"))))).toEqual({ continue: true });
    const o: any = await run(m, input("Edit", fp("x.md"), join(home, "versions", "v1")));
    expect(o.hookSpecificOutput.permissionDecision).toBe("deny");
  });
  test("PreToolUse 以外の入力は通す", async () => {
    expect(await run(m, { ...input("Write", fp(join(home, "versions", "x"))), hook_event_name: "PostToolUse" })).toEqual({ continue: true });
  });
  test("matcher は、判定の対象の道具だけに絞る", () => {
    expect(new Set(m.matcher!.split("|"))).toEqual(new Set(GUARDED_TOOLS));
    expect(GUARDED_TOOLS).toEqual(["Write", "Edit", "MultiEdit", "NotebookEdit"]);
  });
  test("既にあるフックに混ぜる（消さない。PreToolUse は並べる）", () => {
    const mine = { hooks: [async () => ({ continue: true })] };
    const other = { hooks: [async () => ({ continue: true })] };
    const h: any = withVersionGuard({ PreToolUse: [mine], Stop: [other] }, ws, home);
    expect(h.Stop).toEqual([other]);
    expect(h.PreToolUse[0]).toBe(mine);
    expect(h.PreToolUse).toHaveLength(2);
    expect(withVersionGuard(undefined, ws, home).PreToolUse).toHaveLength(1);
  });
});
