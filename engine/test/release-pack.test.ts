// Release の 2 段の配線（.github/atomaton/config.yaml の on_merge・on_tag）と、hisho.tar.gz に詰めるもの（dev/release/pack.ts の一覧）を見る。
// 詰める一覧は pack.ts の 1 か所。ここは「入れた後に使うものが入っている・使わないものが入っていない」を、リポジトリの追跡ファイルと、固めた tar.gz の中身で確かめる。
// 入れ役で入れて起動する通しは dev/e2e/installer.test.ts（数十秒かかるので普段は流さない）。
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { EXCLUDE, INCLUDE, PREFIX, pack, pathspecs } from "../../dev/release/pack.ts";

const ROOT = resolve(import.meta.dir, "..", "..");
const TAR = process.platform === "win32" ? join(process.env.SystemRoot ?? "C:\\Windows", "System32", "tar.exe") : "tar";
const git = (...a: string[]) => spawnSync("git", a, { cwd: ROOT, encoding: "utf8" });
const hasGit = git("rev-parse", "--git-dir").status === 0;
const made: string[] = [];
afterAll(() => made.forEach((d) => rmSync(d, { recursive: true, force: true })));

// 追跡しているファイルのうち、詰める一覧に当たるもの
const packed = () => git("ls-files", ...pathspecs()).stdout.split("\n").filter(Boolean);

describe("config.yaml：2 段の配線", () => {
  const cfg = Bun.YAML.parse(readFileSync(join(ROOT, ".github", "atomaton", "config.yaml"), "utf8")) as any;

  test("on_merge：main へのマージで タグを打つ段（tag）", () => {
    expect(cfg.deploy.on_merge).toEqual([{ name: "tag", branches: ["main"], commands: ["bun dev/release/release.ts tag"] }]);
  });

  test("on_tag：v* のタグで、main の中にあるものだけ、Release を出す段（publish）", () => {
    expect(cfg.deploy.on_tag).toEqual([{ name: "release", tags: ["v*"], branches: ["main"], commands: ["bun dev/release/release.ts publish"] }]);
  });

  test("自分の workflow は名指さず、on_demand も置かない（Atomaton の一覧だけで動かす）", () => {
    expect(cfg.deploy.your_workflow).toBeUndefined();
    expect(cfg.deploy.on_demand ?? []).toEqual([]);
  });

  test("タグ付けと publish は config の 2 段だけで、workflow からは二重に動かない", () => {
    // release.yml は宣言（package.json の版上げ PR の作成とマージ）だけをする。
    // タグと Release を作るのは config.yaml の deploy（on_merge の tag、on_tag の
    // publish）だけ、が不変条件。ファイルの有無ではなく、workflow の実行コマンドが
    // 段を呼ばないことで確かめる。コメント行と、文の中で名前に触れるだけの行は
    // 対象にしない（呼ぶときは必ず dev/release/release.ts の形で現れる）。
    const wfDir = join(ROOT, ".github", "workflows");
    for (const f of readdirSync(wfDir)) {
      if (!f.endsWith(".yml") && !f.endsWith(".yaml")) continue;
      const wf = Bun.YAML.parse(readFileSync(join(wfDir, f), "utf8")) as any;
      for (const job of Object.values(wf.jobs ?? {}) as any[]) {
        for (const step of job.steps ?? []) {
          const commands = String(step.run ?? "")
            .split("\n")
            .filter((line) => !line.trimStart().startsWith("#"))
            .join("\n");
          expect(commands).not.toContain("dev/release/release.ts tag");
          expect(commands).not.toContain("dev/release/release.ts publish");
          expect(commands).not.toContain("gh release create");
          expect(commands).not.toContain("git tag");
        }
      }
    }
  });
});

describe.skipIf(!hasGit)("tar.gz に詰めるもの", () => {
  test("入れた後に使うものが入っている", () => {
    const files = packed();
    const must = [
      "package.json",
      "bun.lock",
      "LICENSE",
      "install/install.ps1",
      "install/install.sh",
      "install/setup.ts",
      "install/hisho.cjs",
      "install/stage.cjs",
      "install/release.cjs",
      "install/update.cjs",
      "install/uninstall.cjs",
      "engine/main.ts",
      "engine/public/index.html",
      "engine/template/common/secretary/agent.md.tmpl",
      "engine/lib/remind/holidays.json",
      "engine/lib/archive/README.md",
      "engine/tools/review/audit.ts",
      "base/common/AGENTS.md",
      "base/claude-code/plugins/hisho/skills/writing/SKILL.md",
      "tools/github-watch/bin/gh-watch",
      "tools/github-watch/src/cli.ts",
      "tools/github-watch/skills/github-watch/SKILL.md",
      "tools/render/bin/render",
      "tools/render/src/cli.ts",
      "tools/render/skills/render/SKILL.md",
    ];
    for (const f of must) expect(files).toContain(f);
  });

  test("package.json の hisho.tools にある道具は、フォルダごと入る", () => {
    const tools = Object.keys(JSON.parse(readFileSync(join(ROOT, "package.json"), "utf8")).hisho.tools);
    expect(tools.length).toBeGreaterThan(0);
    for (const t of tools) expect(packed().some((f) => f.startsWith(`tools/${t}/`))).toBe(true);
  });

  test("動きに使わないものは入らない（.github・docs・dev・試験・README・bunfig）", () => {
    for (const f of packed()) {
      expect(f).not.toMatch(/^(\.github|docs|dev)\//);
      expect(f).not.toMatch(/(^|\/)(test)\//);
      expect(f).not.toMatch(/\.test\.ts$|\.d\.cts$|(^|\/)bunfig\.toml$|(^|\/)fakes\.ts$/);
      expect(["README.md", ".gitignore"]).not.toContain(f);
    }
  });

  test("詰める一覧にあるものは、追跡しているファイルに実在する（消えた名前を残さない）", () => {
    const tracked = git("ls-files").stdout.split("\n").filter(Boolean);
    for (const p of [...INCLUDE, ...EXCLUDE.filter((e) => !e.startsWith("*"))]) expect(tracked.some((f) => f === p || f.startsWith(`${p}/`))).toBe(true);
  });

  test("固めた tar.gz：頭が hisho/ で、入れ役が見る 5 つがあり、エンジンの入口が（外の部品を除いて）つながる", () => {
    const dir = mkdtempSync(join(tmpdir(), "release-pack-"));
    made.push(dir);
    const out = join(dir, "hisho.tar.gz");
    pack(out); // HEAD（コミット済みのもの）
    const tree = join(dir, "tree");
    mkdirSync(tree);
    expect(spawnSync(TAR, ["-xzf", out, "-C", tree], { encoding: "utf8" }).status).toBe(0);
    expect(PREFIX).toBe("hisho/");
    const root = join(tree, "hisho");
    for (const f of ["package.json", "bun.lock", "engine/main.ts", "install/hisho.cjs", "install/setup.ts"]) expect(existsSync(join(root, f))).toBe(true); // setup.ts の REQUIRED
    for (const gone of ["docs", "dev", ".github", "engine/test", "README.md"]) expect(existsSync(join(root, gone))).toBe(false);
    // 入口から import でつながるファイルが全部ある（外の部品 node_modules は外部扱い。部品まで入れて build するのは、Release の手順 publish）
    const b = spawnSync(process.execPath, ["build", "engine/main.ts", "--target=bun", "--packages=external", `--outfile=${join(dir, "check.js")}`], { cwd: root, encoding: "utf8" });
    expect(b.stderr + b.stdout).not.toMatch(/Could not resolve|error:/);
    expect(b.status).toBe(0);
  });
});
