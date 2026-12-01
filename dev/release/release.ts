// Release を出す 2 段（.github/atomaton/config.yaml の deploy が、この 2 つのコマンドを動かす。GitHub の画面の外で試せるよう、gh・git・npx は差し替えられる）。
//   bun dev/release/release.ts tag      main へのマージで：package.json の version で タグ v<版> を打つ（あれば何もしない）
//   bun dev/release/release.ts publish  その タグ で：hisho.tar.gz を作って Release を出す
// タグを打つ段が GITHUB_TOKEN で打ったタグは、次の workflow を起こさない。Atomaton の deploy が、自分の run が打ったタグを見つけて on_tag を動かし直す（config.yaml の on_tag）。
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pack } from "./pack.ts";

export type Run = { code: number; out: string; err: string };
export type Deps = {
  sh: (cmd: string, args: string[], o?: { cwd?: string }) => Run;
  pkg: { version?: unknown; dependencies?: { bun?: string } };
  root: string; // リポジトリの作業ツリー（package.json・install/ のある所）
  pack: (out: string) => void;
  log: (line: string) => void;
};

export class Stop extends Error {}
const fail = (msg: string): never => {
  throw new Stop(msg);
};

const VERSION = /^\d+\.\d+\.\d+$/;
// 数字ごとに比べる（0.1.9 < 0.1.10）。tag は v<数字.数字.数字>
export const versionOf = (tag: string) => (/^v\d+\.\d+\.\d+$/.test(tag) ? tag.slice(1) : null);
export const lessThan = (a: string, b: string) => {
  const x = a.split(".").map(Number);
  const y = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i]! < y[i]!;
  return false;
};
const notFound = (r: Run) => /release not found/.test(r.err + r.out);

function versionOfPackage(d: Deps): string {
  const v = String(d.pkg.version ?? "");
  if (!VERSION.test(v)) fail(`version '${v}' は 数字.数字.数字 でない`);
  return v;
}

// main へのマージ：タグ v<版> を打つ。タグがあれば何もしない。最新の Release より小さい版は断る
export function tag(d: Deps): void {
  const v = versionOfPackage(d);
  const t = `v${v}`;
  const ls = d.sh("git", ["ls-remote", "--tags", "origin", `refs/tags/${t}`]);
  if (ls.code !== 0) fail(`タグの有無を読めない：${ls.err.trim()}`);
  if (ls.out.trim()) return d.log(`${t} のタグはもうある。何もしない`);
  const latest = d.sh("gh", ["release", "view", "--json", "tagName", "-q", ".tagName"]);
  if (latest.code !== 0 && !notFound(latest)) fail(`最新の Release を読めない：${(latest.err || latest.out).trim()}`);
  if (latest.code === 0) {
    const prev = versionOf(latest.out.trim());
    if (!prev) fail(`最新の Release のタグ '${latest.out.trim()}' が v数字.数字.数字 の形でない`);
    else if (lessThan(v, prev)) fail(`${v} は最新の v${prev} より小さい`);
  }
  for (const a of [["tag", t], ["push", "origin", `refs/tags/${t}`]]) {
    const r = d.sh("git", a);
    if (r.code !== 0) fail(`git ${a.join(" ")} が通らない：${r.err.trim()}`);
  }
  d.log(`${t} のタグを打った（Release は、このタグで動く次の段が出す）`);
}

// タグ v<版>：入れるものだけを固め、固めたものが入れ役と同じ手順で入って build できると確かめてから、Release を出す
export function publish(d: Deps): void {
  const v = versionOfPackage(d);
  const t = `v${v}`;
  const at = (ref: string) => d.sh("git", ["rev-parse", "--verify", "-q", `${ref}^{commit}`], { cwd: d.root });
  const tagSha = at(`refs/tags/${t}`);
  const head = at("HEAD");
  if (tagSha.code !== 0 || head.code !== 0 || tagSha.out.trim() !== head.out.trim()) fail(`${t} のタグがこのコミットを指していない（package.json の version と、打ったタグがずれている）`);
  const rel = d.sh("gh", ["release", "view", t, "--json", "isDraft", "-q", ".isDraft"]);
  if (rel.code === 0) {
    if (rel.out.trim() === "false") return d.log(`${t} は出ている`);
    fail(`${t} の下書きが残っている。消してから再実行`);
  } else if (!notFound(rel)) fail(`${t} の Release を読めない：${(rel.err || rel.out).trim()}`);

  const bun = d.pkg.dependencies?.bun;
  if (!bun) fail("package.json の dependencies.bun が無い");
  const work = mkdtempSync(join(tmpdir(), "hisho-release-"));
  try {
    const tarball = join(work, "hisho.tar.gz");
    d.pack(tarball);
    const tree = join(work, "tree");
    mkdirSync(tree);
    const x = d.sh("tar", ["-xzf", tarball, "-C", tree]);
    if (x.code !== 0) fail(`tar.gz を展開できない：${x.err.trim()}`);
    // 固めた中身の中で、入れ役（setup.ts）と同じ引数で依存を入れ、build する。入れ忘れたファイル・利用者の PC で落ちる依存は、ここで止まる。
    // ただし build は木の外を cwd にして動かす：依存を入れた木の node_modules/.bin/bun は、--ignore-scripts で入れた postinstall の済んでいない stub である。
    // 木を cwd にすると npx がその stub を拾い、build が「Bun's postinstall script was not run」で落ちる（利用者の PC は入れ役が置いた bin/bun で動くので、この stub は使わない）。
    const app = join(tree, "hisho");
    const steps = [
      { args: ["install", "--production", "--frozen-lockfile", "--omit=optional", "--ignore-scripts"], cwd: app },
      { args: ["build", join(app, "engine/main.ts"), "--target=bun", `--outfile=${join(work, "check.js")}`], cwd: work },
    ];
    for (const s of steps) {
      const r = d.sh("npx", ["-y", `bun@${bun}`, ...s.args], { cwd: s.cwd });
      if (r.code !== 0) fail(`bun ${s.args[0]} が通らない：${(r.err || r.out).trim().slice(-600)}`);
    }
    const c = d.sh("gh", ["release", "create", t, tarball, "install/install.ps1", "install/install.sh", "--verify-tag", "--title", t, "--generate-notes"], { cwd: d.root });
    if (c.code !== 0) fail(`Release を作れない：${(c.err || c.out).trim()}`);
    d.log(`${t} の Release を出した`);
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

export function realDeps(root: string): Deps {
  return {
    root,
    pkg: JSON.parse(readFileSync(join(root, "package.json"), "utf8")),
    pack: (out) => pack(out, "HEAD", root),
    log: (l) => console.log(l),
    sh: (cmd, args, o = {}) => {
      const r = spawnSync(cmd, args, { cwd: o.cwd ?? root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
      return { code: r.status ?? 1, out: String(r.stdout ?? ""), err: String(r.stderr ?? "") + (r.error ? String(r.error) : "") };
    },
  };
}

if (import.meta.main) {
  const [cmd] = process.argv.slice(2);
  try {
    if (cmd === "tag") tag(realDeps(process.cwd()));
    else if (cmd === "publish") publish(realDeps(process.cwd()));
    else fail("使い方: bun dev/release/release.ts tag | publish");
  } catch (e: any) {
    console.error(`::error::${e instanceof Stop ? e.message : (e?.stack ?? e)}`);
    process.exit(1);
  }
}
