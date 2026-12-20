// 実行体（Claude Code・Antigravity・Codex）の有無の判定（boot/executables.ts）と、hisho status に出る行。
// 判定には env・platform を渡すので、この PC に何が入っているかに左右されない。status は一時ワークスペースの子プロセスで動かす
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { claudeNeeded, executableLines, findExecutables, runtimesInUse, usesClaude, type Executable } from "../lib/boot/executables.ts";

const MAIN = join(import.meta.dir, "..", "main.ts");
const root = mkdtempSync(join(tmpdir(), "aw-executables-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
let n = 0;

const dir = () => {
  const d = join(root, `p${++n}`);
  mkdirSync(d, { recursive: true });
  return d;
};
// PATH に置く実行体のダミー（中身は読まれない。判定は stat だけ）。Windows は .exe を置く
const put = (d: string, base: string) => {
  const f = join(d, process.platform === "win32" ? `${base}.exe` : base);
  writeFileSync(f, "x");
  return f;
};
// 実行体の id と、PATH に置くときの名前（秘書の既定から順に）
const NAMES = [
  ["claude-code", "claude"],
  ["antigravity", "agy"],
  ["codex", "codex"],
] as const;

const verdicts = (list: ReturnType<typeof findExecutables>) => list.map((e) => `${e.id}:${e.ok}`);

test("実行体が 1 つも無ければ、3 つとも「見つからない」で、[異常] が 1 行付く", () => {
  const list = findExecutables({ PATH: dir() }, process.platform);
  expect(verdicts(list)).toEqual(["claude-code:false", "antigravity:false", "codex:false"]);
  const lines = executableLines(list);
  expect(lines).toHaveLength(4);
  for (const l of lines.slice(0, 3)) expect(l.startsWith("見つからない：")).toBe(true);
  expect(lines[0]).toContain("Claude Code（claude）");
  expect(lines[3].startsWith("[異常] ")).toBe(true);
  expect(lines.join("\n")).not.toContain("使える："); // 使える実行体は 1 つも無い
});

test("実行体があれば「使える」と場所を出し、無いものは「見つからない」と入れ方を出す（[異常] は出さない）", () => {
  const bin = dir();
  const paths = NAMES.map(([, name]) => put(bin, name));
  const list = findExecutables({ PATH: bin }, process.platform);
  expect(verdicts(list)).toEqual(["claude-code:true", "antigravity:true", "codex:true"]);
  const lines = executableLines(list);
  expect(lines).toHaveLength(3);
  lines.forEach((l, i) => {
    expect(l.startsWith("使える：")).toBe(true);
    expect(l).toContain(paths[i]);
  });

  // 1 つだけ入っている PC：使えるのはその 1 つだけ、[異常] は出さない（1 つでもあれば会話は動く）
  const only = dir();
  put(only, "codex");
  const one = findExecutables({ PATH: only }, process.platform);
  expect(verdicts(one)).toEqual(["claude-code:false", "antigravity:false", "codex:true"]);
  const oneLines = executableLines(one);
  expect(oneLines).toHaveLength(3);
  expect(oneLines[2].startsWith("使える：Codex CLI（codex） ")).toBe(true);
  expect(oneLines.join("\n")).not.toContain("[異常]");
  expect(oneLines[0]).toContain("claude（Claude Code）が PATH に見つからない"); // 見つからない文は driver と同じ
});

test("PATH に無くても、HISHO_CLAUDE・HISHO_AGY・HISHO_CODEX の場所が使えれば「使える」", () => {
  const bin = dir();
  const elsewhere = dir();
  const paths = NAMES.map(([, name]) => put(elsewhere, name));
  const env = { PATH: bin, HISHO_CLAUDE: paths[0], HISHO_AGY: paths[1], HISHO_CODEX: paths[2] };
  const list = findExecutables(env, process.platform);
  expect(verdicts(list)).toEqual(["claude-code:true", "antigravity:true", "codex:true"]);
  expect(list.map((e) => (e.ok ? e.path : ""))).toEqual(paths);
});

// 秘書の定義だけ置いた、動いていないワークスペース（status はサーバーを起こさない）
const workspace = () => {
  const ws = join(root, `w${++n}`);
  mkdirSync(join(ws, "agents", "secretary"), { recursive: true });
  writeFileSync(join(ws, "agents", "secretary", "agent.md"), "---\nlabel: 秘書\n---\n");
  return ws;
};

function status(path: string) {
  const env: Record<string, string | undefined> = { ...process.env, PATH: path };
  for (const k of ["HISHO_CLAUDE", "HISHO_AGY", "HISHO_CODEX", "HISHO_WORKSPACE"]) delete env[k];
  const r = Bun.spawnSync([process.execPath, MAIN, "status", "--workspace", workspace()], {
    env,
    stdout: "pipe",
    stderr: "pipe",
    windowsHide: true,
  });
  return { code: r.exitCode, out: r.stdout.toString(), err: r.stderr.toString() };
}

describe("hisho status", () => {
  test("実行体が無ければ、実行体ごとに「見つからない」と [異常] を出す（終了コードは現行どおり、動いていなければ 3）", () => {
    const r = status(dir());
    expect(r.err).toBe("");
    expect(r.out).toContain("動いていない");
    expect(r.out).toContain("見つからない：Claude Code（claude）");
    expect(r.out).toContain("見つからない：Antigravity CLI（agy）");
    expect(r.out).toContain("見つからない：Codex CLI（codex）");
    expect(r.out).toContain("[異常] 使える実行体が 1 つも見つからない");
    expect(r.out).not.toContain("使える：");
    expect(r.code).toBe(3);
  });

  test("実行体があれば「使える」と場所を出す（[異常] は出さない）", () => {
    const bin = dir();
    const paths = NAMES.map(([, name]) => put(bin, name));
    const r = status(bin);
    expect(r.err).toBe("");
    expect(r.out).toContain(`使える：Claude Code（claude） ${paths[0]}`);
    expect(r.out).toContain(`使える：Antigravity CLI（agy） ${paths[1]}`);
    expect(r.out).toContain(`使える：Codex CLI（codex） ${paths[2]}`);
    expect(r.out).not.toContain("見つからない：");
    expect(r.out).not.toContain("[異常]");
    expect(r.code).toBe(3);
  });
});

describe("claude が無い [異常] を上げるか（claudeNeeded）", () => {
  const usable = (id: string): Executable =>
    ({ id, label: id, ok: true, path: `/x/${id}` }) as Executable;
  const missing = (id: string): Executable => ({ id, label: id, ok: false, message: "見つからない" }) as Executable;
  const CLAUDE = "claude-code" as const;

  test("ほかに使える実行体があって、claude-code を使うエージェントがいなければ要らない（上げない）", () => {
    const list = [missing(CLAUDE), usable("codex"), missing("antigravity")];
    expect(claudeNeeded([], list)).toBe(false);
    expect(claudeNeeded([{ runtime: "codex" }], list)).toBe(false);
  });

  test("claude-code を使うエージェント（runtime を書いていないものを含む）がいれば要る", () => {
    const list = [missing(CLAUDE), usable("codex"), missing("antigravity")];
    expect(claudeNeeded([{ runtime: "claude-code" }], list)).toBe(true);
    expect(claudeNeeded([{ runtime: undefined }], list)).toBe(true); // 書かなければ既定の claude-code
  });

  test("claude-code 以外が 1 つも使えなければ、claude が唯一の望みなので要る（エージェントが誰でも）", () => {
    const list = [missing(CLAUDE), missing("codex"), missing("antigravity")];
    expect(claudeNeeded([], list)).toBe(true);
    expect(claudeNeeded([{ runtime: "codex" }], list)).toBe(true);
  });

  test("使う実行体（runtimesInUse）は runtime: から集め、書いていないものは既定の claude-code。claude-code を使うか（usesClaude）はそこから決まる", () => {
    expect(runtimesInUse([])).toEqual([]);
    expect(runtimesInUse([{ runtime: "codex" }, { runtime: "codex" }, { runtime: undefined }])).toEqual(["codex", "claude-code"]);
    expect(usesClaude([{ runtime: "codex" }, { runtime: "antigravity" }])).toBe(false);
    expect(usesClaude([{ runtime: "codex" }, { runtime: undefined }])).toBe(true); // 書かなければ既定の claude-code
  });
});
