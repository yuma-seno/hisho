// 道具の bin の起動口（tools/*/bin/<コマンド>・<コマンド>.cmd）の bun の選び方：この版の写しの bin/bun(.exe) があればそれ、無ければ PATH の bun。
// 本物の起動口をそのまま、一時フォルダの tools/<名前>/ に置き（版の写しと同じ並び）、cli を「自分の execPath を出すだけ」のものに差し替えて動かす
import { afterAll, describe, expect, test } from "bun:test";
import { copyFileSync, existsSync, linkSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, delimiter, dirname, join, resolve } from "node:path";

const win = process.platform === "win32";
const REPO = resolve(import.meta.dir, "..", "..");
const KITS = [
  { id: "github-watch", cmd: "gh-watch", cli: "src/cli.ts" },
  { id: "render", cmd: "render", cli: "src/cli.ts" },
  { id: "render", cmd: "diagram", cli: "src/diagram.ts" },
  { id: "render", cmd: "video", cli: "src/video.ts" },
];
const norm = (p: string) => resolve(p.trim()).toLowerCase();
const bashes = [process.env.HISHO_TEST_BASH, "C:/Program Files/Git/bin/bash.exe", win ? undefined : Bun.which("bash")].filter((b): b is string => !!b && existsSync(b));

const made: string[] = [];
afterAll(() => made.forEach((d) => rmSync(d, { recursive: true, force: true })));

function linkOrCopy(from: string, to: string) {
  try {
    linkSync(from, to);
  } catch {
    copyFileSync(from, to);
  }
}

// 版の写しの形（<根>/tools/<名前>/…・<根>/bin/）を作る。withBun なら、根の bin に bun の写し（本物の bun の別名）を置く
function tree(k: (typeof KITS)[number], withBun: boolean) {
  const root = mkdtempSync(join(tmpdir(), "hisho-launch-"));
  made.push(root);
  const bin = join(root, "tools", k.id, "bin");
  mkdirSync(bin, { recursive: true });
  mkdirSync(dirname(join(root, "tools", k.id, k.cli)), { recursive: true });
  for (const f of [k.cmd, `${k.cmd}.cmd`]) {
    const launcher = join(REPO, "tools", k.id, "bin", f);
    expect(existsSync(launcher), `起動口がある：${launcher}`).toBe(true);
    copyFileSync(launcher, join(bin, f));
  }
  writeFileSync(join(root, "tools", k.id, k.cli), `console.log("EXE=" + process.execPath + " ARGS=" + process.argv.slice(2).join(","));\n`);
  const copy = join(root, "bin", win ? "bun.exe" : "bun");
  if (withBun) {
    mkdirSync(join(root, "bin"));
    linkOrCopy(process.execPath, copy);
  }
  return { root, copy };
}

// 起動口が PATH で見つける bun。試験を流している bun（process.execPath）を、"bun" の名前で置く。
// execPath のフォルダを PATH に足すだけでは足りない：node_modules の bun は名前が bun.exe で、PATH の別の版が選ばれる
const pathDir = mkdtempSync(join(tmpdir(), "hisho-launch-path-"));
made.push(pathDir);
const pathBun = join(pathDir, win ? "bun.exe" : "bun");
linkOrCopy(process.execPath, pathBun);

function run(file: string, shell: string | null) {
  const r = Bun.spawnSync(shell ? [shell, file, "a", "b"] : win ? ["cmd.exe", "/c", file, "a", "b"] : [file, "a", "b"], {
    env: { ...process.env, PATH: `${pathDir}${delimiter}${process.env.PATH ?? ""}` },
    stdout: "pipe",
    stderr: "pipe",
  });
  return { out: r.stdout.toString(), err: r.stderr.toString(), code: r.exitCode };
}
const execOf = (out: string) => /EXE=(.*) ARGS=(.*)/.exec(out.replace(/\r/g, ""));

// 起動口の種類：Windows の .cmd、bash の起動口（Git の bash があるとき。posix は直接）
const variants: { name: string; file: (id: string, cmd: string, root: string) => string; shell: string | null }[] = [];
if (win) variants.push({ name: "cmd", file: (id, cmd, root) => join(root, "tools", id, "bin", `${cmd}.cmd`), shell: null });
for (const b of bashes) variants.push({ name: `bash(${basename(dirname(dirname(b)))})`, file: (id, cmd, root) => join(root, "tools", id, "bin", cmd), shell: b });
if (!win) variants.push({ name: "posix", file: (id, cmd, root) => join(root, "tools", id, "bin", cmd), shell: null });

describe("道具の bin が使う bun", () => {
  test("起動口の種類を 1 つ以上試せる", () => expect(variants.length).toBeGreaterThan(0));
  for (const v of variants)
    for (const k of KITS) {
      test(`${v.name}：${k.id}：${k.cmd}：根の bin/bun(.exe) があればそれを使う（PATH に別の bun があっても）。引数はそのまま渡る`, () => {
        const t = tree(k, true);
        const r = run(v.file(k.id, k.cmd, t.root), v.shell);
        const m = execOf(r.out);
        expect(m, r.out + r.err).not.toBeNull();
        expect(norm(m![1])).toBe(norm(t.copy));
        expect(m![2]).toBe("a,b");
      });
      test(`${v.name}：${k.id}：${k.cmd}：根の bin/bun が無ければ PATH の bun を使う`, () => {
        const t = tree(k, false);
        const r = run(v.file(k.id, k.cmd, t.root), v.shell);
        const m = execOf(r.out);
        expect(m, r.out + r.err).not.toBeNull();
        expect(norm(m![1])).toBe(norm(pathBun));
      });
    }
  test("起動口は、リポジトリの本物（tools/*/bin）と同じ中身で試している（写しが古くならない）", () => {
    for (const k of KITS) {
      const launcher = join(REPO, "tools", k.id, "bin", k.cmd);
      expect(existsSync(launcher), `起動口がある：${launcher}`).toBe(true);
      expect(readFileSync(launcher, "utf8")).toContain("bin/bun");
    }
  });
});
