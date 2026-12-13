// Release の hisho.tar.gz に詰めるもの（一覧はここ 1 か所。workflow の手順 release.ts と試験が、同じこれを使う）。
//   bun dev/release/pack.ts <出力の .tar.gz> [コミット（既定は HEAD）]
// 入れた後にエンジンが読むものだけを、`hisho/` を頭に付けて git archive で固める（git archive は index の実行権をそのまま持つ）。
// 入れ役 install.ps1・install.sh は、入れるときに tar.gz の中の install/setup.ts・bun.lock を読む（入れ役自身も Release の資産として別に添える）。
// 詰めるパスが ASCII だけでなければ、固める前に失敗する（archivedPaths の下の説明）。
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

export const PREFIX = "hisho/";

// 入れるもの（リポジトリ直下からの相対）。どれも入れた後に使われる：
export const INCLUDE = [
  "package.json", // 版・依存・道具の一覧（hisho.tools）・repository。bun install と、エンジンの起動時の読み込み
  "bun.lock", // 入れ役が bun を落として sha512 を確かめるときの正本と、bun install --frozen-lockfile
  "LICENSE", // 配る物のライセンス表示
  "install", // 入れ役（install.ps1・install.sh・setup.ts）と、hisho の入口（hisho.cjs・update.cjs・uninstall.cjs・stage.cjs・release.cjs）
  "engine", // サーバー・画面（public）・ひな形（template）・保存庫・hisho audit の部品
  "base", // 共通の決まり（common）とエンジンのスキル（claude-code/plugins）
  "tools", // エージェントが選ぶ道具（github-watch・render）。Claude Code にプラグインとして渡す（tool-kits.ts）
];

// 入れたものの中から外すもの（動きに使わない）。docs・dev・.github・README・bunfig.toml・.gitignore は、そもそも INCLUDE に無い
export const EXCLUDE = [
  "engine/test", // エンジンの試験
  "engine/bunfig.toml", // bun test の前置きだけ
  "engine/lib/archive/adapters/github/fakes.ts", // 試験の偽物（試験からだけ読まれる）
  "tools/github-watch/test", // 道具の試験
  "*.test.ts", // 部品の横に置いた試験
  "*.d.cts", // 型の宣言（tsc だけが読む）
];

const ROOT = resolve(import.meta.dir, "..", "..");

export const pathspecs = () => ["--", ...INCLUDE, ...EXCLUDE.map((e) => `:(exclude)${e}`)];

// git archive の引数（試験が見る）
export const archiveArgs = (out: string, ref = "HEAD") => ["archive", "--format=tar.gz", `--prefix=${PREFIX}`, "-o", out, ref, ...pathspecs()];

// 配布物のパスは ASCII だけにする。Windows の tar.exe（System32 の bsdtar）は非 ASCII のパスを展開できず、
// 入れた人の PC で install.ps1 が落ちる（Issue #260）。警告ではなく失敗にするのは、配布物の品質として約束するため。
// 逃し道は無い：通したければ、パスを ASCII に直す。
const nonAsciiPaths = (paths: string[]) => paths.filter((p) => /[^\x00-\x7f]/.test(p));

// アーカイブに入るパス。git archive と同じ ref と pathspec で数える（ls-tree は :(exclude) を扱えないので、空の木との diff で一覧する）。
// -z は必須：付けないと git は非 ASCII のパスを 8 進のエスケープで引用符に包み、検査をすり抜ける
// （`base/.../4案.html` が "base/.../4\346\241\210.html" になる）。
export function archivedPaths(ref = "HEAD", cwd = ROOT): string[] {
  const git = (args: string[], input?: string) => spawnSync("git", args, { cwd, encoding: "utf8", input, maxBuffer: 16 * 1024 * 1024 });
  const reason = (r: ReturnType<typeof git>) => (r.stderr || String(r.error ?? "")).trim();
  const empty = git(["hash-object", "-t", "tree", "--stdin"], "");
  if (empty.status !== 0) throw new Error(`空の木を求められない：${reason(empty)}`);
  const list = git(["diff", "--name-only", "-z", empty.stdout.trim(), ref, ...pathspecs()]);
  if (list.status !== 0) throw new Error(`詰めるパスを読めない：${reason(list)}`);
  return list.stdout.split("\0").filter(Boolean);
}

export function pack(out: string, ref = "HEAD", cwd = ROOT): void {
  const bad = nonAsciiPaths(archivedPaths(ref, cwd));
  if (bad.length) throw new Error(`配布物のパスが ASCII でない（Windows の tar.exe が展開できない）：${bad.join("、")}`);
  const r = spawnSync("git", archiveArgs(resolve(out), ref), { cwd, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`git archive が通らない：${(r.stderr || String(r.error ?? "")).trim()}`);
}

if (import.meta.main) {
  const [out, ref] = process.argv.slice(2);
  if (!out) {
    console.error("使い方: bun dev/release/pack.ts <出力の .tar.gz> [コミット]");
    process.exit(1);
  }
  try {
    pack(out, ref || "HEAD", process.cwd());
  } catch (e: any) {
    console.error(e instanceof Error ? e.message : String(e)); // ファイル名を stderr に出す（stack は出さない）
    process.exit(1);
  }
  console.log(`${out} を作った`);
}
