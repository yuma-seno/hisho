// 版ごとの写し（<家>\versions\<版>）の置き場の決まり：current を切り替える・古い版を片づける・悪い版の控えを読み書きする。
// 写しを作るのは install/setup.ts（入れ役）。ここは、setup.ts・hisho.cjs・update.cjs・uninstall.cjs（bun で動く）と、エンジンの boot・archive が読む。
// node の標準だけを使う（依存なし）。
//
//   <家>\versions\<版>\   版の写し（tar.gz の中身＋ bin\bun(.exe) ＋ node_modules ＋ .complete（版と中身のハッシュ））
//   <家>\current          → versions\<版>（Windows は junction、ほかは symlink）
//   <家>\update.lock      入れ役が動いている間だけある（中身は pid）
//
// 試験のために、fs・platform・時計・pid・実行は deps で差し替えられる（省くと本物）。
"use strict";
const nodeFs = require("node:fs");
const nodePath = require("node:path");
const os = require("node:os");
const crypto = require("node:crypto");
const cp = require("node:child_process");

const HOUR = 3600 * 1000;

const ctx = (deps = {}) => ({
  fs: deps.fs || nodeFs,
  platform: deps.platform || process.platform,
  now: deps.now || (() => Date.now()),
  pid: deps.pid || process.pid,
  run: deps.run || ((cmd, args) => cp.spawnSync(cmd, args, { encoding: "utf8", windowsHide: true, timeout: 30000 })),
  sleep: deps.sleep || ((ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms)),
  alive:
    deps.alive ||
    ((pid) => {
      try {
        process.kill(pid, 0);
        return true;
      } catch (e) {
        return !!e && e.code === "EPERM"; // 権限が無いだけで、プロセスは居る
      }
    }),
  rand: deps.rand || (() => crypto.randomBytes(4).toString("hex")),
  bootMs: deps.bootMs || (() => Date.now() - os.uptime() * 1000), // OS の起動時刻。これより古い使用中の印は、再起動の前のもの
  procs: deps.procs || listProcesses, // () => [{ pid, exe, cmd }] か null（取れない）。Windows の片づけが、使用中の版を実際に動いているプロセスで決める
  onExit: deps.onExit || ((fn) => process.on("exit", fn)),
});

// ---------------- 家と名前 ----------------

// engine/lib/os/app-home.ts の appHome("hisho") と同じ置き場所（試験で突き合わせる）。Windows は %LOCALAPPDATA%、ほかは $XDG_DATA_HOME か ~/.local/share
function hishoHome(env = process.env, platform = process.platform, home = os.homedir()) {
  if (platform === "win32") return nodePath.join(env.LOCALAPPDATA || nodePath.join(home, "AppData", "Local"), "hisho");
  return nodePath.join(env.XDG_DATA_HOME || nodePath.join(home, ".local", "share"), "hisho");
}
// OS の tar（Windows は System32 の tar.exe を名指しで呼ぶ。Git の GNU tar は C: をリモートのホストと読む）
const tarExe = (platform = process.platform, env = process.env) => (platform === "win32" ? nodePath.join(env.SystemRoot || env.SYSTEMROOT || "C:\\Windows", "System32", "tar.exe") : "tar");
const versionsDir = (home) => nodePath.join(home, "versions");
const currentPath = (home) => nodePath.join(home, "current");
const bunName = (platform = process.platform) => (platform === "win32" ? "bun.exe" : "bun");
const copyBunPath = (vdir, platform) => nodePath.join(vdir, "bin", bunName(platform));
const readJson = (fs, p) => {
  try {
    return JSON.parse(fs.readFileSync(p, "utf8"));
  } catch {
    return null;
  }
};
const exists = (fs, p) => {
  try {
    fs.lstatSync(p);
    return true;
  } catch {
    return false;
  }
};

// 版のフォルダの根（install/ の 1 つ上）
const packageRoot = (installDir) => nodePath.resolve(installDir, "..");

// ---------------- 版の写しの中身のハッシュ（node_modules・.git の中身は見ない。名前と中身） ----------------

const SKIP_DIRS = new Set(["node_modules", ".git"]);
function listFiles(fs, root, rel = "") {
  const out = [];
  for (const e of fs.readdirSync(nodePath.join(root, rel), { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name) && rel === "") continue; // 根の直下だけ除く
    const r = rel ? rel + "/" + e.name : e.name;
    if (e.isDirectory()) out.push(...listFiles(fs, root, r));
    else out.push(r);
  }
  return out;
}
function contentHash(root, deps) {
  const { fs } = ctx(deps);
  const h = crypto.createHash("sha256");
  h.update(fs.readFileSync(nodePath.join(root, "package.json")));
  for (const f of listFiles(fs, root).sort()) {
    if (f === "package.json") continue;
    let buf = null;
    try {
      buf = fs.readFileSync(nodePath.join(root, f));
    } catch {}
    h.update(`\n${f}\0${buf ? buf.length : -1}\0`); // 大きさの同じ直しも見分けるので、中身も混ぜる
    if (buf) h.update(buf);
  }
  return h.digest("hex");
}
// 同じ版番号で中身が違う写しの置き場の名前（動いている版を退けず、別の名前で並べる）
const hashedName = (version, hash) => `${version}-${hash.slice(0, 8)}`;

// ---------------- 版の写しが揃っているか ----------------

// .complete が版とハッシュに合い、bin\bun(.exe) もある。hash を省くと版だけ見る（current が使える写しかの確認）
function isComplete(vdir, version, hash, deps) {
  const { fs, platform } = ctx(deps);
  const c = readJson(fs, nodePath.join(vdir, ".complete"));
  if (!c || (version !== undefined && c.version !== version) || (hash !== undefined && c.hash !== hash)) return false;
  return exists(fs, copyBunPath(vdir, platform));
}

// ---------------- rename・片づけの道具 ----------------

// rename を、ウイルス対策の走査などで一時的に断られたとき（Windows の EPERM・EBUSY・EACCES）だけ、少し待って繰り返す（tries 回まで。既定 10 回 × 300ms ＝ 約 3 秒）。
// give() が真を返したら（先に別の者が作り終えた）、そこで止めて false を返す。通れば true
const RETRY_CODES = new Set(["EPERM", "EBUSY", "EACCES"]);
function renameRetry(c, from, to, give, tries = 10) {
  for (let i = 0; ; i++) {
    try {
      c.fs.renameSync(from, to);
      return true;
    } catch (e) {
      if (give && give()) return false;
      if (i >= tries - 1 || !RETRY_CODES.has(e && e.code)) throw e;
      c.sleep(300);
    }
  }
}

const rmQuiet = (fs, p) => {
  try {
    fs.rmSync(p, { recursive: true, force: true });
    return true;
  } catch {
    return false;
  }
};

// ---------------- 入れ役の鍵（<家>\update.lock。中身は pid。入れ役 setup.ts が動いている間だけある） ----------------

const updateLockPath = (home) => nodePath.join(home, "update.lock");
const LOCK_GRACE_MS = 60 * 1000; // 作った直後（pid を書く前）に読んだ空の鍵は、動いているものとして扱う時間
// 鍵の状態：{ state: "none" } | { state: "live", pid } | { state: "dead", pid }。
// live は、持ち主が生きていて、自分でもない pid（自分の pid の鍵は、前の自分の残りなので dead）。pid が読めない鍵は、作って 1 分は live、過ぎたら dead
function lockState(home, deps) {
  const c = ctx(deps);
  const f = updateLockPath(home);
  let text;
  try {
    text = c.fs.readFileSync(f, "utf8").trim();
  } catch {
    return { state: "none" };
  }
  const pid = /^\d+$/.test(text) ? Number(text) : 0;
  if (!pid) {
    let age = Infinity;
    try {
      age = c.now() - c.fs.statSync(f).mtimeMs;
    } catch {}
    return { state: age <= LOCK_GRACE_MS ? "live" : "dead", pid: 0 };
  }
  return { state: pid !== c.pid && c.alive(pid) ? "live" : "dead", pid };
}

// <家>\update.lock を wx で作って自分の pid を書く（setup.ts と、hisho update --to の手元の向け直しが取る）。返すのは、外す関数（持ち主が自分のときだけ消す）。
// 生きた持ち主がいれば、消し方を添えて投げる。死んだ持ち主の鍵は、読み直して同じ pid のときだけ消して取り直す
function acquireLock(home, deps) {
  const c = ctx(deps);
  const f = updateLockPath(home);
  c.fs.mkdirSync(home, { recursive: true });
  for (let i = 0; i < 2; i++) {
    try {
      c.fs.writeFileSync(f, String(c.pid), { flag: "wx" });
      return () => {
        try {
          if (c.fs.readFileSync(f, "utf8").trim() === String(c.pid)) c.fs.rmSync(f, { force: true });
        } catch {}
      };
    } catch (e) {
      if (e && e.code !== "EEXIST") throw e;
    }
    const s = lockState(home, deps);
    if (s.state === "live") throw new Error(`ほかの更新が動いている（pid ${s.pid || "不明"}。動いていないなら ${f} を消す。消すと残った .tmp-* も次で片づく）`);
    if (s.state === "dead") {
      const again = lockState(home, deps); // 読み直して、同じ死んだ pid のときだけ消す
      if (again.state === "dead" && again.pid === s.pid) c.fs.rmSync(f, { force: true });
    }
  }
  throw new Error(`ほかの更新が先に鍵を取った（${f}）。しばらくしてからもう一度`);
}

// ---------------- 使用中の印（<版>\.inuse\<pid>） ----------------

// 版のフォルダから動いているプロセス（エンジンの見守り役・サーバー・保存庫の収集役）が、始まりで <版>\.inuse\<pid>（中身は置いた時刻）を置き、終わりで外す。
// 印は、同じ版の写しを退けない（setup.ts）ことと、Windows 以外の片づけの使用中の判定に使う。生きている pid の印だけを数える：
// 死んだ pid の印（落ちて外せなかったもの）と、OS の起動より前の印（再起動で pid が使い回されうる）は、無視して外す。
// Windows の片づけは、動いているプロセスの一覧と、この印の和で決める（下の listProcesses・busyVersions）
const inuseDir = (vdir) => nodePath.join(vdir, ".inuse");
function liveMarkers(vdir, c) {
  const live = [];
  let names = [];
  try {
    names = c.fs.readdirSync(inuseDir(vdir));
  } catch {
    return live;
  }
  const boot = c.bootMs();
  for (const n of names) {
    const f = nodePath.join(inuseDir(vdir), n);
    const pid = /^\d+$/.test(n) ? Number(n) : 0;
    let at = NaN;
    try {
      at = Number(c.fs.readFileSync(f, "utf8"));
    } catch {}
    if (pid && c.alive(pid) && !(at < boot)) live.push(pid);
    else rmQuiet(c.fs, f);
  }
  return live;
}

// ---------------- 動いているプロセスの一覧（Windows の片づけが、使用中の版を決める） ----------------

// Windows：{ pid, exe, cmd } の一覧。取れなければ（失敗・15 秒で時間切れ）null。Windows 以外は使わない（印で決める）。
// 出力は UTF-8 にして読む（既定の文字コードだと、日本語のパスが読めない）
const PS_ARGS = ["-NoProfile", "-NonInteractive", "-Command", "[Console]::OutputEncoding=[Text.Encoding]::UTF8; Get-CimInstance Win32_Process | Select-Object ProcessId,ExecutablePath,CommandLine | ConvertTo-Json -Compress"];
const PS_TIMEOUT_MS = 15000;
function parseProcesses(out) {
  try {
    const j = JSON.parse(String(out).replace(/^\uFEFF/, ""));
    const arr = Array.isArray(j) ? j : [j];
    const list = arr.filter((p) => p && typeof p === "object").map((p) => ({ pid: Number(p.ProcessId), exe: String(p.ExecutablePath || ""), cmd: String(p.CommandLine || "") }));
    return list.length ? list : null; // 空は、取れなかったのと同じ（自分がいるので、空にはならない）
  } catch {
    return null;
  }
}
function listProcesses() {
  try {
    const r = cp.spawnSync("powershell", PS_ARGS, { windowsHide: true, timeout: PS_TIMEOUT_MS, maxBuffer: 256 * 1024 * 1024 });
    if (r.error || r.status !== 0) return null;
    return parseProcesses(r.stdout.toString("utf8"));
  } catch {
    return null;
  }
}
// 同じものを、イベントループを止めずに取る（見守り役が使う）。Windows 以外は、取らずに空の一覧
function listProcessesAsync() {
  if (process.platform !== "win32") return Promise.resolve([]);
  return new Promise((resolve) => {
    try {
      cp.execFile("powershell", PS_ARGS, { windowsHide: true, timeout: PS_TIMEOUT_MS, maxBuffer: 256 * 1024 * 1024, encoding: "buffer" }, (e, stdout) => resolve(e ? null : parseProcesses(stdout.toString("utf8"))));
    } catch {
      resolve(null);
    }
  });
}
const lowerSlash = (s) => String(s).toLowerCase().replace(/\//g, "\\");
// 版のフォルダ（…\versions\<版>\）の下の実行ファイルを動かしている、またはコマンドラインに載せているプロセスがある版の集まり。大文字小文字と / \ は区別しない
function versionsInProcs(names, procs) {
  const hay = procs.map((p) => `${lowerSlash(p.exe)}\n${lowerSlash(p.cmd)}`);
  const used = new Set();
  for (const n of names) {
    const re = new RegExp("versions\\\\" + lowerSlash(n).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?=[\\\\\"' \\n]|$)");
    if (hay.some((h) => re.test(h))) used.add(n);
  }
  return used;
}
// 使用中の版の集まり。決められなければ null（Windows でプロセスの一覧が取れないとき。呼び出し側は何も消さない）
//   生きている pid の印（OS の起動より前の印は捨てる）が付いた版
//   Windows は、加えて、動いているプロセスの一覧に出る版（印を付けないプロセスや、印が外れたものを拾う）。
//   current・.core 経由（junction）で起こされたプロセスは、一覧では current… のままで版に一致しないが、印は realpath で付くので拾える
function busyVersions(vdir, names, c) {
  const marked = names.filter((n) => liveMarkers(nodePath.join(vdir, n), c).length);
  if (c.platform !== "win32") return new Set(marked);
  const procs = c.procs();
  if (!procs) return null;
  return new Set([...versionsInProcs(names, procs), ...marked]);
}
// selfDir が <家>\versions\<版> の写しなら、自分の印を置いて、外す関数を返す（終わるときに自動で外す）。写しの外（リポジトリから動かすとき）は何もせず null
function markInUse(home, selfDir, deps) {
  const c = ctx(deps);
  if (!isVersionCopy(home, selfDir, deps)) return null;
  try {
    const dir = inuseDir(c.fs.realpathSync(selfDir));
    const f = nodePath.join(dir, String(c.pid));
    c.fs.mkdirSync(dir, { recursive: true });
    c.fs.writeFileSync(f, String(c.now()));
    const release = () => void rmQuiet(c.fs, f);
    c.onExit(release);
    return release;
  } catch {
    return null; // 印を置けなくても動く（片づけが、使用中と気づけないだけ）
  }
}

// ---------------- 悪い版の控え（<家>\bad-versions.json。版の置き場の名前の配列。引き継ぎに失敗した版を、見守り役が書く） ----------------

const badVersionsFile = (home) => nodePath.join(home, "bad-versions.json");
function readBadVersions(home, deps) {
  const v = readJson(ctx(deps).fs, badVersionsFile(home));
  return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
}
function writeBad(home, list, c) {
  const f = badVersionsFile(home);
  c.fs.mkdirSync(nodePath.dirname(f), { recursive: true });
  const tmp = `${f}.${c.pid}-${c.rand()}.tmp`;
  c.fs.writeFileSync(tmp, JSON.stringify(list));
  c.fs.renameSync(tmp, f);
}
function addBadVersion(home, name, deps) {
  const c = ctx(deps);
  const all = readBadVersions(home, deps);
  if (!all.includes(name)) writeBad(home, [...all, name], c);
}
// 入れ直して新しく写した版は、もう悪い版ではない（一時的な失敗で控えたものを、入れ直しで移れるようにする）
function removeBadVersion(home, name, deps) {
  const all = readBadVersions(home, deps);
  if (all.includes(name)) writeBad(home, all.filter((x) => x !== name), ctx(deps));
}

// 版の名前（<版> か <版>-<hash 8 文字>）が bad に載っているか。version は写しの版。見張りが「この版は自動で切り替えない」の判定に使う
function isBadVersion(version, bad) {
  const re = new RegExp("^" + version.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(-[0-9a-f]{8})?$");
  return bad.some((n) => re.test(n));
}

// current の版（その写しの .complete の version）。無い・使えなければ null
function currentVersion(home, deps) {
  const { fs } = ctx(deps);
  const t = currentTarget(home, deps);
  const v = t && readJson(fs, nodePath.join(t, ".complete"))?.version;
  return typeof v === "string" ? v : null;
}

// .complete 無しなどの写しを .trash-* へ退ける（rename が通らなければ、その場で消す）。どちらも通らなければ投げる。
// later（配列）を渡すと、中身は消さずに、消すフォルダの道をそこへ積む（呼び出し側が、イベントループを止めない消し方で消す。消し残しは .complete が無いので、次の片づけで消える）
function trashDir(dir, home, c, later) {
  const { fs } = c;
  const trash = nodePath.join(versionsDir(home), `.trash-${nodePath.basename(dir)}-${c.pid}-${c.now()}`);
  try {
    fs.renameSync(dir, trash);
  } catch {
    rmQuiet(fs, nodePath.join(dir, ".complete")); // 退けられないときは、先に印を消してから中身を消す（途中で止まっても、揃った写しに見えない）
    if (later) return void later.push(dir);
    fs.rmSync(dir, { recursive: true, force: true });
    return;
  }
  rmQuiet(fs, nodePath.join(trash, ".complete"));
  if (later) return void later.push(trash);
  rmQuiet(fs, trash);
}

// ---------------- current の向け直し ----------------

// current が指す先の実のパス（無い・壊れていれば null）
function currentTarget(home, deps) {
  const { fs } = ctx(deps);
  try {
    return fs.realpathSync(currentPath(home));
  } catch {
    return null;
  }
}
// current が使える（先があり、その写しが揃っている）
function currentUsable(home, deps) {
  const t = currentTarget(home, deps);
  return !!t && isComplete(t, undefined, undefined, deps);
}

// current を versions\<名前> に向ける。名前は置き場所の名前（<版> か <版>-<hash 8 文字>）。
//   Windows：junction の上への rename は EPERM になるので、current → current.old-<固有>（横に退ける）、current.tmp-<固有> → current、退けたものを外す。
//            同時に別の者が向け直しても（先に current を置かれたら、それを横に退けてやり直す）、最後は揃った版を指す
//   ほか：current.tmp-<固有> に symlink を張って rename（置き換え。1 回で済む）
// 一時の名前に pid と乱数を入れるので、同時の向け直しが互いの一時ファイルを消し合わない。揃っていない版には向けない（投げる）
function flipCurrent(home, name, deps) {
  const c = ctx(deps);
  const { fs, platform } = c;
  const vdir = nodePath.join(versionsDir(home), name);
  if (!isComplete(vdir, undefined, undefined, deps)) throw new Error(`揃っていない版には current を向けない（${vdir}）`);
  const cur = currentPath(home);
  const before = currentTarget(home, deps); // 向け直す前の先（「1 つ前」として控える）
  const uniq = `${c.pid}-${c.rand()}`;
  const tmp = `${cur}.tmp-${uniq}`;
  const old = `${cur}.old-${uniq}`;
  try {
    if (platform === "win32") {
      fs.symlinkSync(vdir, tmp, "junction");
      // 退けた current（junction）は、新しい current を置けるまで消さない。置く前に失敗しても、退けたものを戻せば current が無いままにならない
      const retired = [];
      let placed = false;
      try {
        for (let i = 0; i < 8 && !placed; i++) {
          if (exists(fs, cur)) {
            const o = retired.length ? `${old}-${retired.length}` : old; // やり直しの 2 回目でも、退け先が空いている
            try {
              renameRetry(c, cur, o);
              retired.push(o);
            } catch (e) {
              if (exists(fs, cur)) throw e; // 別の者が先に退けたのなら、そのまま置きに行く
            }
          }
          placed = renameRetry(c, tmp, cur, () => exists(fs, cur)); // 置く前に別の者が current を置いたら、やり直す
        }
        if (!placed) throw new Error("current を向け直せなかった（別の者と競り合って置けなかった）");
      } catch (e) {
        if (retired.length && !exists(fs, cur)) {
          try {
            renameRetry(c, retired[retired.length - 1], cur); // 退けた最後のものを current に戻す
            retired.pop();
          } catch {
            retired.pop(); // 戻せない：残す（current.old-* は片づけが 1 時間後に消す。手で戻せる）
          }
        }
        for (const o of retired) rmQuiet(fs, o);
        throw e;
      }
      for (const o of retired) rmQuiet(fs, o); // junction は、リンクだけが消える（先は残る）
    } else {
      fs.symlinkSync(vdir, tmp, "dir");
      fs.renameSync(tmp, cur);
    }
  } catch (e) {
    rmQuiet(fs, tmp);
    throw e;
  }
  if (before && nodePath.basename(before) !== name) {
    try {
      fs.writeFileSync(prevPath(home), nodePath.basename(before) + "\n"); // 書けなくても、向け直しは済んでいる（片づけは写した時刻で 1 つ前を選ぶ）
    } catch {}
  }
  return vdir;
}
// 「1 つ前」：current を張り替えたときの、前の版の名前（<家>\current.prev の 1 行）。使った順で決めるため。無い・読めなければ null
const prevPath = (home) => nodePath.join(home, "current.prev");
function readPrev(home, c) {
  try {
    const n = c.fs.readFileSync(prevPath(home), "utf8").trim();
    return n && !/[\\/]/.test(n) ? n : null;
  } catch {
    return null;
  }
}

// ---------------- 片づけ ----------------

// 残すのは、current の版・current.prev（前に使っていた版）・protect の版（自分の版など）・使用中の版。それ以外を消す。
// current.prev が無い（初回・読めない・もう無い）ときは、今までどおり、写した時刻が新しい順に、全部で keep 個（既定 2）になるまで残す。
// 使用中の版は、数に関係なく残す（Windows：動いているプロセスの実行ファイルかコマンドラインが、その版のフォルダを含む。ほか：生きている pid の印 <版>\.inuse\<pid>）。
// 何も消さないとき（result.skipped に理由）：current が読めない・揃っていない、current.old-* が残っている（向け直しの途中か、失敗の残り。手で戻せるように残す）、
//   Windows でプロセスの一覧が取れない。
// .complete の at が current の版より新しい版は、消さない（写し終えて、current を向けるのを待つ版を、古い見守り役が消さない。at は、写した時刻）。
// .tmp-*（入れ役の作りかけ）は、生きた入れ役の鍵（update.lock。自分の pid は数えない）が無ければ消す。1 時間より古い .trash-*（と家の current.tmp-*・current.old-*）も消す。消す前に .complete を消す。
// opts.deferRemove：中身は消さず、消すフォルダの道を result.toRemove に積む（見守り役が fs.promises.rm で消す。同期の rmSync で止まらないように）。
// 戻り値：{ removed: [版], kept: [版], inUse: [版], toRemove: [道], skipped: 理由 | null }
function cleanupVersions(home, opts = {}, deps) {
  const c = ctx(deps);
  const { fs } = c;
  const keep = opts.keep ?? 2;
  const vdir = versionsDir(home);
  const res = { removed: [], kept: [], inUse: [], toRemove: [], skipped: null };
  const later = opts.deferRemove ? res.toRemove : undefined;
  const skip = (why) => ({ ...res, skipped: why });
  let names;
  try {
    names = fs.readdirSync(vdir);
  } catch {
    return res;
  }
  const cur = currentTarget(home, deps);
  if (!cur) return skip("current が読めない"); // 向け直しの途中かもしれない。先を決められないので、何も消さない
  const curName = nodePath.basename(cur);

  const now = c.now();
  const ageOf = (p) => {
    try {
      return now - fs.statSync(p).mtimeMs;
    } catch {
      return Infinity;
    }
  };
  const sweep = (dir, list, pre, maxAge) => {
    for (const n of list) {
      if (!pre.some((p) => n.startsWith(p))) continue;
      const p = nodePath.join(dir, n);
      if (ageOf(p) > maxAge) later ? later.push(p) : rmQuiet(fs, p);
    }
  };
  // .tmp-*（入れ役の作りかけ）は、年齢で見ない。生きた入れ役の鍵（自分以外）があるときだけ残し、無ければ（落ちた残りなので）消す
  if (lockState(home, deps).state !== "live") sweep(vdir, names, [".tmp-"], -1);
  sweep(vdir, names, [".trash-"], HOUR);
  let homeNames = [];
  try {
    homeNames = fs.readdirSync(home);
  } catch {}
  sweep(home, homeNames, ["current.tmp-", "current.old-"], HOUR);
  // 向け直しの途中か、失敗の残り（1 時間たつまでは、手で戻せるように残す）が current.old-* にある間は、何も消さない
  if (homeNames.some((n) => n.startsWith("current.old-") && ageOf(nodePath.join(home, n)) <= HOUR)) return skip("current.old-* が残っている");

  const versions = names.filter((n) => !n.startsWith(".") && exists(fs, nodePath.join(vdir, n)));
  const staged = (n) => {
    const cm = readJson(fs, nodePath.join(vdir, n, ".complete"));
    if (!cm) return null;
    if (typeof cm.at === "number") return cm.at;
    try {
      return fs.statSync(nodePath.join(vdir, n, ".complete")).mtimeMs;
    } catch {
      return 0;
    }
  };
  const curAt = staged(curName);
  if (curAt === null) return skip("current の版が揃っていない");
  const alive = versions.filter((n) => staged(n) !== null).sort((a, b) => staged(b) - staged(a) || (a < b ? 1 : -1)); // 新しい順
  const dead = versions.filter((n) => staged(n) === null);
  const prev = readPrev(home, c);
  const hasPrev = !!prev && alive.includes(prev);
  // 必ず残す：protect・current・current.prev
  const keepSet = new Set([...(opts.protect || []), curName, ...(hasPrev ? [prev] : [])].filter((n) => versions.includes(n)));
  if (versions.every((n) => keepSet.has(n))) return { ...res, kept: versions }; // 消す候補が無い
  const busy = busyVersions(vdir, versions, c);
  if (!busy) return skip("動いているプロセスの一覧が取れない");
  for (const n of busy) keepSet.add(n);
  if (!hasPrev) for (const n of alive) if (keepSet.size < keep) keepSet.add(n); // 1 つ前が分からないときは、写した時刻で
  const removable = (n) => {
    if (keepSet.has(n)) return false;
    const at = staged(n);
    if (at !== null && at > curAt) return false; // current より新しく写した版：向け直しを待っている
    const t = currentTarget(home, deps); // 消す直前にもう一度。同時の向け直しで、current の先が変わっているかもしれない
    return !!t && nodePath.basename(t) !== n;
  };
  for (const n of alive) {
    if (busy.has(n)) {
      res.inUse.push(n);
      res.kept.push(n);
      continue;
    }
    if (!removable(n)) {
      res.kept.push(n);
      continue;
    }
    try {
      trashDir(nodePath.join(vdir, n), home, c, later);
      res.removed.push(n);
    } catch {
      res.kept.push(n); // 消せなかった。次の機会に回す
    }
  }
  for (const n of dead) {
    if (busy.has(n) || !removable(n)) continue;
    try {
      trashDir(nodePath.join(vdir, n), home, c, later);
    } catch {}
  }
  return res;
}

// ---------------- エンジンが使う：current が自分の版からずれたか ----------------

// selfDir：自分の版のフォルダ（版のフォルダの根。<家>\versions\<版>）。current の実の先がそれと違えば true。
// 読めない（current が無い・壊れている）・自分が版の写しの外（リポジトリから動かしている）・先の版が悪い版（badVersions）なら false
function drifted(home, selfDir, badVersions = [], deps) {
  const { fs, platform } = ctx(deps);
  const norm = (p) => (platform === "win32" ? p.toLowerCase() : p);
  let self, real, versions;
  try {
    self = fs.realpathSync(selfDir);
    versions = fs.realpathSync(versionsDir(home));
    real = fs.realpathSync(currentPath(home));
  } catch {
    return false;
  }
  if (norm(nodePath.dirname(self)) !== norm(versions)) return false; // 写しの外
  if (norm(real) === norm(self)) return false;
  if (badVersions.includes(nodePath.basename(real))) return false;
  return true;
}
// selfDir が <家>\versions\<版> の写しか
function isVersionCopy(home, selfDir, deps) {
  const { fs, platform } = ctx(deps);
  const norm = (p) => (platform === "win32" ? p.toLowerCase() : p);
  try {
    return norm(nodePath.dirname(fs.realpathSync(selfDir))) === norm(fs.realpathSync(versionsDir(home)));
  } catch {
    return false;
  }
}

module.exports = {
  hishoHome,
  versionsDir,
  currentPath,
  bunName,
  packageRoot,
  contentHash,
  isComplete,
  hashedName,
  ctx,
  tarExe,
  flipCurrent,
  renameRetry,
  trashDir,
  liveMarkers,
  acquireLock,
  rmQuiet,
  readJson,
  currentTarget,
  currentUsable,
  cleanupVersions,
  drifted,
  isVersionCopy,
  markInUse,
  readBadVersions,
  addBadVersion,
  removeBadVersion,
  isBadVersion,
  currentVersion,
  listProcesses,
  listProcessesAsync,
  parseProcesses,
};
