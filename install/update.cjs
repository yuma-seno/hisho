// hisho update：Release の hisho.tar.gz から入れ直す（bun で動く。入口 hisho.cjs が呼ぶ）。fetch と OS の tar だけを使う。
//   hisho update                    最新の hisho.tar.gz を落として、setup.ts --only-newer を動かす（新しくなければ「最新」で終わる）
//   hisho update --to <版>          手元の versions に、名前が完全に一致する揃った版があれば、落とさずに current を向け直すだけ。無ければ、その版の Release を落として入れる（古くてもよい）
//   hisho update --source <.tar.gz> 公開前に手元で試す口（新しいかどうかは見ない）
// 版の写しを作るのは、落としたものの install/setup.ts（新しい setup.ts を、今の bun で動かす）。プロキシは HTTPS_PROXY だけを見る（bun の fetch）。
"use strict";
const cp = require("node:child_process");
const nodeFs = require("node:fs");
const nodePath = require("node:path");
const os = require("node:os");
const stage = require("./stage.cjs");
const release = require("./release.cjs");

const TO_RE = /^\d+\.\d+\.\d+(-[0-9a-f]{8})?$/; // 版か、版の置き場の名前（<版>-<hash 8 字>）だけ
const USAGE = "使い方：hisho update | hisho update --to <版> | hisho update --source <hisho.tar.gz>";
const PROXY_HINT = "プロキシの下では HTTPS_PROXY を設定して、もう一度";

// 引数の読み方。{ kind: "latest" } | { kind: "to", version } | { kind: "source", file } | { kind: "usage", why }
function parseArgs(args) {
  if (args.length === 0) return { kind: "latest" };
  if (args[0] === "--to" && args.length === 2) {
    if (!TO_RE.test(args[1])) return { kind: "usage", why: `版の形が違う（${args[1]}）。1.2.3 の形で書く` };
    return { kind: "to", version: args[1] };
  }
  if (args[0] === "--source" && args.length === 2 && args[1]) return { kind: "source", file: args[1] };
  return { kind: "usage", why: `引数が読めない（${args.join(" ")}）` };
}

async function fetchBuffer(url) {
  const r = await fetch(url, { redirect: "follow" });
  if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status}`), { status: r.status });
  return Buffer.from(await r.arrayBuffer());
}

// 今の版より古い版へ向けたとき、その旨（版が読めないときは何も言わない）
function olderNote(before, after) {
  try {
    if (before && after && release.compareVersion(after, before) < 0) return `${before} より古い版へ戻した`;
  } catch {}
  return "";
}

// 戻り値：終了コード（0 ＝ 入れた・最新だった・切り替えた。1 ＝ 失敗）
// root：今の hisho の版の写し（リポジトリから動かしているときはリポジトリ）の根（repository を読む）。deps：試験の差し替え（fs・run・download・log・err・platform・env・home・bun・tmpdir・pid・alive）
async function runUpdate(root, args, deps = {}) {
  const fs = deps.fs || nodeFs;
  const platform = deps.platform || process.platform;
  const env = deps.env || process.env;
  const log = deps.log || ((s) => console.log(s));
  const err = deps.err || ((s) => console.error(s));
  const download = deps.download || fetchBuffer;
  const bun = deps.bun || process.execPath;
  const home = deps.home || stage.hishoHome(env, platform);
  const sd = { fs, platform, pid: deps.pid, alive: deps.alive }; // pid・alive は鍵の試験の差し替え（省くと本物）
  const run = deps.run || ((cmd, a, o) => cp.spawnSync(cmd, a, { windowsHide: true, encoding: "utf8", ...o }));

  const p = parseArgs(args);
  if (p.kind === "usage") {
    err(`hisho update：${p.why}\n${USAGE}`);
    return 1;
  }

  // --to：手元に、名前が完全に一致する揃った版があれば、落とさずに向け直すだけ（setup.ts を動かさないので、npm の時代の写しにも戻せる）
  if (p.kind === "to") {
    if (stage.isComplete(nodePath.join(stage.versionsDir(home), p.version), undefined, undefined, sd)) {
      // setup.ts と同じ鍵を取る（入れ役が動いている間に current を向け直さない）。取れなければ setup.ts と同じ文で断る
      let unlock;
      try {
        unlock = stage.acquireLock(home, sd);
      } catch (e) {
        err(`hisho update：${e.message}`);
        return 1;
      }
      try {
        const before = stage.currentVersion(home, sd);
        stage.flipCurrent(home, p.version, sd);
        try {
          stage.removeBadVersion(home, p.version, sd);
        } catch {}
        const after = stage.currentVersion(home, sd);
        const older = olderNote(before, after);
        log(`hisho ${after || p.version} に切り替えた（手元の版）${older ? `：${older}` : ""}。動いているサーバーは、全員が手すきになると移る`);
        return 0;
      } finally {
        unlock();
      }
    }
    if (p.version.includes("-")) {
      err(`hisho update：その版（${p.version}）は手元に無い。ハッシュ付きの名前は、手元にあるものにだけ戻せる`);
      return 1;
    }
  }

  // tar.gz を用意する（落とす・手元のもの）
  const work = fs.mkdtempSync(nodePath.join(deps.tmpdir || os.tmpdir(), "hisho-update-"));
  try {
    let tarball;
    if (p.kind === "source") {
      tarball = nodePath.resolve(p.file);
      if (!fs.existsSync(tarball)) {
        err(`hisho update：ファイルが無い（${tarball}）`);
        return 1;
      }
    } else {
      let url;
      try {
        url = release.assetUrl(release.repository(root, fs), "hisho.tar.gz", p.kind === "to" ? p.version : undefined);
      } catch (e) {
        err(`hisho update：落とす先を決められない：${e.message}`);
        return 1;
      }
      let buf;
      try {
        buf = await download(url);
      } catch (e) {
        if (e && e.status === 404) err(p.kind === "to" ? `hisho update：その版（${p.version}）は無い（${url}）` : `hisho update：まだ版が出ていない（${url}）`);
        else err(`hisho update：繋がらない（${url}：${e && e.message}）。${PROXY_HINT}`);
        return 1;
      }
      tarball = nodePath.join(work, "hisho.tar.gz");
      fs.writeFileSync(tarball, buf);
    }

    // 展開して、新しい setup.ts を取り出す
    const src = nodePath.join(work, "src");
    fs.mkdirSync(src, { recursive: true });
    const tr = run(stage.tarExe(platform, env), ["-xzf", tarball, "-C", src, "--strip-components=1"]);
    if (tr.error || tr.status !== 0) {
      err(`hisho update：tar.gz を展開できなかった：${tr.error ? tr.error.message : String(tr.stderr || "").trim() || `終了コード ${tr.status}`}`);
      return 1;
    }
    const setup = nodePath.join(src, "install", "setup.ts");
    if (!fs.existsSync(setup)) {
      err("hisho update：この方法では入れられない（tar.gz に install/setup.ts が無い）");
      return 1;
    }

    const before = stage.currentVersion(home, sd);
    const sargs = [setup, "--tarball", tarball, "--bun", bun, ...(p.kind === "latest" ? ["--only-newer"] : []), ...(deps.home ? ["--home", home] : [])];
    const r = run(bun, sargs, { stdio: "inherit", env });
    if (r.error || r.status !== 0) {
      err(`hisho update：入れられなかった（${r.error ? r.error.message : `終了コード ${r.status}`}。理由は上）`);
      return 1;
    }
    const older = olderNote(before, stage.currentVersion(home, sd));
    if (older) log(`hisho：${older}`);
    return 0;
  } finally {
    try {
      fs.rmSync(work, { recursive: true, force: true });
    } catch {}
  }
}

module.exports = { TO_RE, USAGE, parseArgs, runUpdate };
