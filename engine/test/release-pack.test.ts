// Release の 2 段の配線（.github/atomaton/config.yaml の on_merge・on_tag）と、hisho.tar.gz に詰めるもの（dev/release/pack.ts の一覧）を見る。
// 詰める一覧は pack.ts の 1 か所。ここは「入れた後に使うものが入っている・使わないものが入っていない」を、リポジトリの追跡ファイルと、固めた tar.gz の中身で確かめる。
// 入れ役で入れて起動する通しは dev/e2e/installer.test.ts（数十秒かかるので普段は流さない）。
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { EXCLUDE, INCLUDE, PREFIX, archivedPaths, pack, pathspecs } from "../../dev/release/pack.ts";

const ROOT = resolve(import.meta.dir, "..", "..");
const TAR = process.platform === "win32" ? join(process.env.SystemRoot ?? "C:\\Windows", "System32", "tar.exe") : "tar";
const git = (...a: string[]) => spawnSync("git", a, { cwd: ROOT, encoding: "utf8" });
const hasGit = git("rev-parse", "--git-dir").status === 0;
const made: string[] = [];
afterAll(() => made.forEach((d) => rmSync(d, { recursive: true, force: true })));

// 追跡しているファイルのうち、詰める一覧に当たるもの。-z は必須：付けないと git は非 ASCII のパスを引用符と 8 進のエスケープで返す
const packed = () => git("ls-files", "-z", ...pathspecs()).stdout.split("\0").filter(Boolean);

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
    // release.yml は宣言（package.json の版上げ PR の作成）だけをする（マージは
    // atomaton-validate-pr の auto-merge がする）。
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
      "engine/template/common/agents/secretary/agent.md.tmpl",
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

  test("アーカイブに入る一覧は、pathspec で集めた一覧と同じ（空の木との diff で数えている）", () => {
    expect(archivedPaths("HEAD", ROOT).sort()).toEqual(packed().sort());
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

// 非 ASCII のパスは配布しない（Windows の tar.exe が展開できない。Issue #260・#262）。
// ダミーのリポジトリを 1 つ作り、詰める一覧に当たるファイル名だけを変えて、通る場合と落ちる場合を見る。
describe.skipIf(!hasGit)("非 ASCII のパス", () => {
  const dummy = (name: string) => {
    const dir = mkdtempSync(join(tmpdir(), "release-pack-"));
    made.push(dir);
    const repo = join(dir, "repo");
    // 詰める一覧（INCLUDE）の名前はどれも実在させる：git archive は 1 つでも当たらない pathspec があると落ちる
    for (const f of ["package.json", "bun.lock", "LICENSE", "install/setup.ts", "engine/main.ts", "tools/render/cli.ts", "base/common/AGENTS.md", `base/assets/${name}`]) {
      mkdirSync(dirname(join(repo, f)), { recursive: true });
      writeFileSync(join(repo, f), "");
    }
    const g = (...a: string[]) => spawnSync("git", ["-c", "user.email=t@example.com", "-c", "user.name=t", "-c", "commit.gpgsign=false", ...a], { cwd: repo, encoding: "utf8" });
    for (const a of [["init", "-q"], ["add", "-A"], ["commit", "-qm", "dummy"]]) expect(g(...a).status).toBe(0);
    return { dir, repo, g };
  };

  test("非 ASCII のパスが入っていたら pack は落ち、作りかけの tar.gz も残さない", () => {
    const { dir, repo } = dummy("4案.html");
    const out = join(dir, "hisho.tar.gz");
    expect(() => pack(out, "HEAD", repo)).toThrow(/4案\.html/);
    expect(existsSync(out)).toBe(false);
  });

  test("pack.ts は非 ASCII のパスを名指して非ゼロで終わる（stderr にファイル名）", () => {
    const { dir, repo } = dummy("4案.html");
    const r = spawnSync(process.execPath, [join(ROOT, "dev", "release", "pack.ts"), join(dir, "hisho.tar.gz")], { cwd: repo, encoding: "utf8" });
    expect(r.status).not.toBe(0);
    expect(r.stderr).toContain("4案.html");
  });

  test("見るのは ref の中（作業ツリーではない）：非 ASCII を消した後の HEAD は通り、消す前の ref は落ちる", () => {
    const { dir, repo, g } = dummy("4案.html");
    const first = g("rev-parse", "HEAD").stdout.trim();
    expect(g("rm", "-q", "base/assets/4案.html").status).toBe(0);
    expect(g("commit", "-qm", "消した").status).toBe(0);
    pack(join(dir, "head.tar.gz"), "HEAD", repo);
    expect(() => pack(join(dir, "first.tar.gz"), first, repo)).toThrow(/4案\.html/);
  });

  test("ASCII だけなら今までどおり pack は通り、そのパスが tar.gz に入る", () => {
    const { dir, repo } = dummy("4plan.html");
    const out = join(dir, "hisho.tar.gz");
    pack(out, "HEAD", repo);
    expect(spawnSync(TAR, ["-tzf", out], { encoding: "utf8" }).stdout).toContain("hisho/base/assets/4plan.html");
  });
});
