// hisho uninstall（bun で動く。node の標準の API だけを使う。入口 hisho.cjs が呼ぶ）。順番：
//   1. 残すものの一覧を、エンジンに聞く（main.ts uninstall --list。何も変えない）
//   2. エンジンの uninstall：サーバー・保存庫の親を止める → 自動起動・保存庫のタスクを外す（lib/boot/uninstall.ts）。1 つでも外せなければ、ここで止める（版の写しは消さない。直して、もう一度動かせる）
//   3. 版の写し（<家>\current・versions）を消す。動いている bun.exe は自分のフォルダを消せないので、エンジンが終わってから、bun が消す
//   4. 残したものの一覧と、「消したいときは手で消してください」「入れ直すときは 1 行の入れ役」を出す
// ワークスペース・データ（config.json・時計の記録・保存庫の家と DB）は消さない。消したもの：current・versions・current の途中の残り・bad-versions.json・source.json（この PC の npm からの切り替えが済んだら、setup.ts と uninstall.cjs の両方から消す）・update.lock・入口（~/.local/bin の hisho.cmd・hisho）だけ。
// PATH の ~/.local/bin（Claude Code などと共有）と、ワークスペースの receivers.core（先が無くなるだけ）は、消さない。
// エンジンは、bun（動かしている自分。process.execPath）で、current が使えればその版の main.ts を動かす。
// Windows で動いている bun.exe は、自分の版のフォルダを消せない：消せなかったものとして道を出し、hisho が止まった後に手で消す（終了コード 1）。
"use strict";
const cp = require("node:child_process");
const nodeFs = require("node:fs");
const nodePath = require("node:path");
const os = require("node:os");
const stage = require("./stage.cjs");

const alivePid = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return !!e && e.code === "EPERM";
  }
};

// 1 段ずつ lstat で見る。リンク（Windows の junction・symlink）は、リンクだけを外す（先の中身には触れない）。実体のフォルダは、中身を 1 つずつ同じ見方で消してから外す。
// rmSync(recursive) を直接使わない：junction の扱いが node の版で違い、先のユーザーデータを消すおそれがある（本番は bun で動く）。
// 戻り値：在ったか（無ければ false）
function removeEntry(fs, p) {
  let st;
  try {
    st = fs.lstatSync(p);
  } catch {
    return false;
  }
  if (st.isSymbolicLink()) {
    try {
      fs.unlinkSync(p);
    } catch {
      fs.rmdirSync(p); // junction は rmdir で外れる
    }
    return true;
  }
  if (st.isDirectory()) {
    for (const n of fs.readdirSync(p)) removeEntry(fs, nodePath.join(p, n));
    fs.rmdirSync(p);
    return true;
  }
  fs.rmSync(p, { force: true, maxRetries: 5, retryDelay: 200 });
  return true;
}

const isLink = (fs, p) => {
  try {
    return fs.lstatSync(p).isSymbolicLink();
  } catch {
    return false;
  }
};

// 版のフォルダを使っているプロセス（.inuse\<pid> が生きている）。無ければ []
function liveUsers(fs, vdir, alive) {
  let names;
  try {
    names = fs.readdirSync(nodePath.join(vdir, ".inuse"));
  } catch {
    return [];
  }
  return names.filter((n) => /^\d+$/.test(n) && alive(Number(n)));
}

// 入口（hisho.cmd・hisho）は、hisho.cjs を動かすもの（中身を見て確かめる）だけを消す。別のものが同じ名前で置かれていても消さない
const ENTRY_NAMES = ["hisho.cmd", "hisho"];
function removeEntryFile(fs, p) {
  let text;
  try {
    text = fs.readFileSync(p, "utf8");
  } catch {
    return false;
  }
  if (!text.includes("hisho.cjs")) return false;
  fs.rmSync(p, { force: true });
  return true;
}

// 版の写しと、その控えを消す。戻り値：{ removed: [パス], failed: [{ path, why }] }
function deleteCopies(home, deps = {}) {
  const fs = deps.fs || nodeFs;
  const alive = deps.alive || alivePid;
  const removed = [];
  const failed = [];
  // 在ったものだけ「消した」に数える（何も無かったときに「消した」と出さない）
  const attempt = (p, fn) => {
    try {
      if (fn()) removed.push(p);
    } catch (e) {
      failed.push({ path: p, why: (e && e.message) || String(e) });
    }
  };
  // current とその途中の残り（先に外す：以降、新しく動かす者が現れない）
  let entries = [];
  try {
    entries = fs.readdirSync(home);
  } catch {}
  for (const n of entries) if (n === "current" || /^current\.(tmp|old)-/.test(n)) attempt(nodePath.join(home, n), () => removeEntry(fs, nodePath.join(home, n)));

  const vdir = stage.versionsDir(home);
  if (isLink(fs, vdir)) {
    attempt(vdir, () => removeEntry(fs, vdir)); // versions 自体がリンク：リンクだけ外す（中の一覧は読まない。先のデータに触れない）
  } else {
    let vers = [];
    try {
      vers = fs.readdirSync(vdir);
    } catch {}
    for (const n of vers) {
      const p = nodePath.join(vdir, n);
      if (isLink(fs, p)) {
        attempt(p, () => removeEntry(fs, p)); // 版のフォルダがリンク：リンクだけ外す
        continue;
      }
      const users = liveUsers(fs, p, alive);
      if (users.length) {
        failed.push({ path: p, why: `使用中（プロセス ${users.join("・")}）。止めてから、もう一度動かす` });
        continue;
      }
      attempt(p, () => {
        fs.rmSync(nodePath.join(p, ".complete"), { force: true }); // 途中で止まっても、揃った写しに見えない
        return removeEntry(fs, p);
      });
    }
    if (!failed.some((f) => f.path.startsWith(vdir))) attempt(vdir, () => removeEntry(fs, vdir)); // 空でも消す
  }
  // video のために取得した ffmpeg（install/ffmpeg.ts）
  attempt(nodePath.join(home, "ffmpeg"), () => removeEntry(fs, nodePath.join(home, "ffmpeg")));
  // video --narrate のために取得した読み上げの部品（install/tts.ts）
  attempt(nodePath.join(home, "tts"), () => removeEntry(fs, nodePath.join(home, "tts")));
  // source.json は npm の時代の控え。この PC の npm からの切り替えが済んだら、setup.ts と uninstall.cjs の両方から消す
  for (const f of ["bad-versions.json", "source.json", "update.lock"]) attempt(nodePath.join(home, f), () => removeEntry(fs, nodePath.join(home, f)));
  const binDir = deps.binDir || nodePath.join(deps.homedir || os.homedir(), ".local", "bin");
  for (const n of ENTRY_NAMES) attempt(nodePath.join(binDir, n), () => removeEntryFile(fs, nodePath.join(binDir, n)));
  return { removed, failed };
}

const defaultRun = (cmd, args, opts) => cp.spawnSync(cmd, args, { windowsHide: true, ...opts });

// 戻り値：終了コード（0 ＝ すべて外して消した。1 ＝ 外せない・消せないものがある）
function runUninstall(root, home, deps = {}) {
  const args = deps.args || []; // hisho uninstall の後ろの引数（--workspace <dir> など）。エンジンにそのまま渡す
  const run = deps.run || defaultRun;
  const fs = deps.fs || nodeFs;
  const log = deps.log || ((s) => console.log(s));
  const err = deps.err || ((s) => console.error(s));

  const bun = deps.bun || process.execPath; // 動かしている自分の bun
  const cur = stage.currentUsable(home, deps) ? stage.currentTarget(home, deps) : null;
  const main = nodePath.join(cur || root, "engine", "main.ts");

  let left = null;
  const ls = run(bun, [main, "uninstall", "--list", ...args], { encoding: "utf8" });
  if (ls.status === 0) {
    try {
      left = JSON.parse(String(ls.stdout).trim().split(/\r?\n/).pop());
    } catch {}
  }

  const eng = run(bun, [main, "uninstall", ...args], { stdio: "inherit" });
  if (eng.error || eng.status !== 0) {
    err("hisho uninstall：止める・登録を外すのに失敗したものがある（上の出力）。版の写しは消していない。直してから、もう一度動かす");
    return 1;
  }

  const del = deleteCopies(home, deps);
  log(del.failed.length ? "版の写しの削除：消せないものがある" : del.removed.length ? `版の写し（${stage.versionsDir(home)}・current）を消した` : "消す版の写しは無かった");
  if (del.failed.length) {
    for (const f of del.failed) err(`消せなかった：${f.path}（${f.why}）`);
    err("消せなかったものは、hisho が止まった後に手で消してください。");
  }

  log("");
  if (left && left.length) {
    log("残したもの（消していません）：");
    for (const l of left) log(`  ${l.label}：${l.path}`);
  } else log(left ? "残したもの：なし" : "残したものの一覧を取れなかった（ワークスペース・設定・時計の記録・保存庫のデータは消していません）");
  log("消したいときは手で消してください。");
  log("データ（ワークスペース・設定・保存庫）は手で消してください。入れ直すときは、入れ役の 1 行（README）を動かしてください。");
  return del.failed.length ? 1 : 0;
}

module.exports = { removeEntry, deleteCopies, runUninstall };
