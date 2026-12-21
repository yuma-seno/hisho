/**
 * 秘書とエージェントのワークスペースのサーバーの動かし方（hisho start | stop | restart | status | run。main.ts から呼ぶ）。設計は docs/dev/design.md。
 *   hisho start    裏で起動する（見守り役が起き、見守り役がサーバーを起こす）。一時停止中・落ちて止まっているときは再開する
 *   hisho stop     止める（作業の途中だった会話には、次の start で「続きをやる」を届け、届け途中だったものは届け直す）
 *   hisho restart  起こし直す（会話の中から実行してよい）
 *   hisho status   動いているか
 *   hisho run      この場で動かす（見守り役なし。ログを見たいとき）
 *   待ち受けのポートはワークスペースの data/config.json の port（既定 8790）。--port 8790 で一時的に変えられる
 *
 * - 見守り役（supervise）は、サーバーが落ちたら会話のプロセスを止めて（Mac・Linux。Windows はジョブが止める）、起こし直す。1 分に 3 回落ちたらやめて、落ちたまま待つ（再開を頼まれたら起こす）。
 * - 見守り役は、ソースから動かしているとき、Windows・Mac ではタスクトレイにもアイコンを出す（lib/tray.ts。見守り役が終わると消える）。
 * - 一時停止（トレイの「一時停止」）は、サーバーを止めて見守り役は残す（pause.request を置く。消すか、start・restart で再開）。
 * - サーバー本体は lib/server.ts（start・stop だけのときは読み込まない）。
 */
import { spawn } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, openSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import { readAlerts } from "../app/alerts.ts";
import { ARCHIVE_STATUS_FILE, ALERTS_FILE, DATA, LOG, PAUSE_REQ, RESTART_REQ, ROOT, SECRETARY_NOTICE, SERVER_PID, SERVER_READY, STOP_REQ, SUPERVISOR_PID } from "../app/paths.ts";
import { publicFile } from "./assets.ts";
import { cleanEnv } from "./env.ts";
import { currentCommand, selfCommand } from "./self-cmd.ts";
import { handOff } from "./handoff.ts";
import { noRecipientNotice, refuse } from "./shape-guard.ts";
import { cleanupNewSide } from "./handoff-files.ts";
import { EXIT_RESTART, type LoopDeps, superviseLoop } from "./supervise-loop.ts";
import { addBadVersion, currentVersionName, driftedNow, markSelfInUse, restoreCurrent, sweepVersions } from "./update-watch.ts";
import { appHome } from "../os/app-home.ts";
import { killWorkspace } from "./os-host.ts";
import { readConfig } from "../app/config.ts";
import { flagValue } from "./home.ts";
import { alive, killTree, servicePid, untagged } from "../os/proc.ts";
import { log } from "../core/util.ts";
import { pushStatusLine } from "../web/push.ts";
import { archiveStatusLines } from "../app/archive-status.ts";
import { executableLines, findExecutables } from "./executables.ts";
import { holder } from "../archive/lib/lock.ts";
import { DATA_DIR as ARCHIVE_HOME, SETTINGS_PATH as ARCHIVE_SETTINGS } from "../archive/lib/paths.ts";
import type { Phase } from "../os/tray/menu.ts"; // 型だけ（トレイの本体は、見守り役が出すときに読み込む）

let PORT = 0; // runCommand が決める（読み込んだだけでは、設定を読まない・フォルダを作らない）

// 自分を起こし直すときの命令（boot/self-cmd.ts）。ワークスペースは引数で明示して渡す
const selfCmd = (...rest: string[]) => selfCommand(...rest, "--workspace", ROOT);

// 起こすサーバーの環境変数：会話の印（TAG_ENV）と、実行体が親から引き継いだ変数を外す
export const childEnv = (src: Record<string, string | undefined> = process.env) => cleanEnv(untagged(src));

const NO_TRAY: { set(p: Phase): void; stop(): Promise<void>; helperPid?(): number | undefined } = { set(_: Phase) {}, async stop() {} };
const TRAY_STOP_MS = 2000;

// トレイを止める。間に合わなければ（補助プロセスが消えずにいる）、この見守り役が起こした補助プロセスだけ止める。終わるのは待たせない
export async function stopTray(tray: typeof NO_TRAY, kill: (pid: number) => void, waitMs = TRAY_STOP_MS) {
  let done = false;
  await Promise.race([tray.stop().then(() => (done = true), () => (done = true)), Bun.sleep(waitMs)]);
  if (done) return;
  const pid = tray.helperPid?.();
  if (pid) {
    try {
      kill(pid);
    } catch {}
  }
}
const rm = (f: string) => {
  try {
    unlinkSync(f);
  } catch {}
};
const url = () => `http://127.0.0.1:${PORT}/`;
const flags = () => ["--port", String(PORT)];
// 一時停止の頼みの中身（"" は一時停止、"crashed" は落ち続けて起こすのをやめた）。頼みがなければ null
const pausedWhy = () => {
  try {
    return readFileSync(PAUSE_REQ, "utf8").trim();
  } catch {
    return null;
  }
};

function start() {
  const sup = servicePid(SUPERVISOR_PID, "supervise");
  if (sup && pausedWhy() !== null) {
    rm(PAUSE_REQ); // 見守り役が見つけて起こす
    return `再開する（数秒で起きる）\n${url()}`;
  }
  const pid = sup || servicePid(SERVER_PID, "run");
  if (pid) return `既に動いている（PID ${pid}）\n${url()}`;
  rm(STOP_REQ); // 前の頼みが残っていたら消す（起こしてすぐ止まらないように）
  rm(RESTART_REQ);
  rm(PAUSE_REQ);
  const out = openSync(LOG, "a");
  // 会話の中から起こしても、その会話の印・変数を引き継がない（引き継ぐと、会話のプロセスとして一緒に止められる）
  const [exe, ...exeArgs] = selfCmd("supervise", ...flags());
  spawn(exe, exeArgs, { detached: true, stdio: ["ignore", out, out], windowsHide: true, env: childEnv() }).unref();
  return `起動した。ログ: ${LOG}\n${url()}`;
}

function stop() {
  const watch = new Set([servicePid(SERVER_PID, "run"), servicePid(SUPERVISOR_PID, "supervise")].filter(Boolean));
  if (!watch.size) return "動いていない";
  // まず頼む（サーバーは届け途中のものを控え、会話のプロセスを止めてから終わる。見守り役は、それを見て終わる）。15 秒で止まらなければ強制で止める
  writeFileSync(STOP_REQ, "");
  let seen = "";
  const until = Date.now() + 15_000;
  while (Date.now() < until) {
    // 待っている間に見守り役が起こしたサーバーも見る
    const raw = existsSync(SERVER_PID) ? readFileSync(SERVER_PID, "utf8") : "";
    if (raw !== seen) {
      seen = raw;
      const s = servicePid(SERVER_PID, "run");
      if (s) watch.add(s);
    }
    if (![...watch].some(alive)) break;
    Bun.sleepSync(250);
  }
  const left = [...watch].filter(alive);
  for (const pid of left)
    try {
      process.kill(pid, "SIGKILL"); // Windows では、サーバーが持っていたジョブごと止まる
    } catch {}
  if (left.length) killWorkspace(), rm(SERVER_PID), rm(SUPERVISOR_PID); // Mac・Linux：会話のプロセスも止める
  rm(STOP_REQ);
  rm(PAUSE_REQ);
  return left.length ? "強制で止めた" : "止めた";
}

function restart() {
  if (servicePid(SUPERVISOR_PID, "supervise")) {
    // 会話の中から実行してもよいように、頼むだけですぐ戻る（サーバーが止まると、このコマンドも止められるため）
    const paused = pausedWhy() !== null;
    writeFileSync(RESTART_REQ, ""); // 一時停止中なら、見守り役が再開として扱う
    return `${paused ? "再開する（数秒で起こす" : "起こし直す（数秒で止めて起こす"}。作業の途中だった会話には、起動後に「続きをやる」が届く）`;
  }
  if (servicePid(SERVER_PID, "run")) return "見守り役なし（run）で動いているので、起こし直せない。止めてから start で起こす";
  return start();
}

// トレイは、出すときに読み込む（読み込めなくても、見守りは続ける）
async function loadTray() {
  if (process.env.HISHO_NO_TRAY) return NO_TRAY; // 試験用：アイコンを出さない
  try {
    return (await import("../os/tray/tray.ts")).startTray(url(), { root: ROOT, data: DATA, log: LOG, pause: PAUSE_REQ, restart: RESTART_REQ, stop: STOP_REQ, publicFile });
  } catch (e) {
    log(`トレイを読み込めなかった（サーバーはそのまま動く）：${e}`);
    return NO_TRAY;
  }
}

// 新しい版の見守り役を起こす命令。<家>/current/ のパスで起こす（cur＝boot/self-cmd.ts の currentCommand）。自分の版のパスで起こすと、同じ版の見守り役が立つだけで更新にならない
export const handoffCmd = (cur: (...rest: string[]) => string[], port: number, pid: number) => cur("supervise", "--port", String(port), "--workspace", ROOT, "--handoff", String(pid));
// 見守り役が、ほかに動いている見守り役（other）を競合とみなすか。自分と、引き継ぎ元（handoff。古い版の見守り役）は競合でない
export const isRival = (other: number, self: number, handoff: number) => !!other && other !== self && other !== handoff;

// サーバーが使える状態か。サーバーが起動の最後に置く印（SERVER_READY）に、そのサーバーの PID が書かれている
const readyFor = (pid: number) => {
  try {
    return !!pid && readFileSync(SERVER_READY, "utf8") === String(pid);
  } catch {
    return false;
  }
};

// 引き継ぎの道具（boot/handoff.ts に渡す本物）。新しい版は <家>/current/ のパスで起こす（版の写しの外では driftedNow が false なので、ここには来ない）
const HANDOFF_WAIT_MS = () => Number(process.env.HISHO_HANDOFF_WAIT_MS) || 60_000;
// home・selfDir は試験で差し替える。引き継ぎ先として試した版（version() が読んだ current の名前）は、戻すときの比べに使う（試している間に人が別の版へ切り替えたものを戻さない）
export function handoffDeps(home: string = appHome("hisho"), selfDir?: string): Parameters<typeof handOff>[0] {
  let tried: string | null = null;
  return {
    spawnNew() {
      rm(SERVER_READY); // 前の印が残っていると、起きる前に「使える」と見えてしまう
      const out = openSync(LOG, "a");
      const [exe, ...exeArgs] = handoffCmd(currentCommand, PORT, process.pid);
      const child = spawn(exe, exeArgs, { detached: true, stdio: ["ignore", out, out], windowsHide: true, env: childEnv() });
      child.on("error", (e) => log(`新しい版の見守り役を起こせなかった：${e}`));
      child.unref();
      return child.pid;
    },
    alive,
    ready: () => readyFor(servicePid(SERVER_PID, "run")),
    serverPid: () => servicePid(SERVER_PID, "run"),
    kill: killTree,
    sleep: (ms) => Bun.sleep(ms),
    now: Date.now,
    version: () => (tried = currentVersionName(home)),
    recordBad: (v) => addBadVersion(home, v),
    cleanupNewSide: () => cleanupNewSide({ pauseReq: PAUSE_REQ, serverPid: SERVER_PID, serverReady: SERVER_READY, supervisorPid: SUPERVISOR_PID }, process.pid, killWorkspace),
    restoreCurrent: () => void restoreCurrent(home, selfDir, tried),
    tellSecretary: (t) => appendFileSync(SECRETARY_NOTICE, `${t}
`),
    log,
    waitMs: HANDOFF_WAIT_MS(),
  };
}

// 見守り役：サーバーを子として起こし、終わり方を見る（繰り返しの本体は boot/supervise-loop.ts）
async function supervise() {
  // --handoff <pid>：古い版の見守り役が新しい版を起こしたとき。その pid は「ほかの見守り役」とみなさない（古い側が終わるまで、重なって見えるため）。
  // 引き継ぎで起こされた見守り役は、サーバーが使える状態になるまで試用中（落ちても何も書かずに終わる。古い側が戻る）
  const handoff = Number(flagValue(Bun.argv.slice(2), "handoff")) || 0;
  const other = servicePid(SUPERVISOR_PID, "supervise");
  if (isRival(other, process.pid, handoff)) return log(`見守り役は既に動いている（PID ${other}）`);
  writeFileSync(SUPERVISOR_PID, String(process.pid));
  const stopAll = () => writeFileSync(STOP_REQ, "");
  process.on("SIGTERM", stopAll);
  process.on("SIGINT", stopAll);
  const tray = await loadTray(); // 出せなくても、サーバーの見守りは続ける
  const code = await superviseLoop(superviseLoopDeps(handoff, tray));
  if (code === 0)
    try {
      if (readFileSync(SUPERVISOR_PID, "utf8") === String(process.pid)) rm(SUPERVISOR_PID);
    } catch {}
  await stopTray(tray, killTree); // トレイが消えずにいても、終わるのを止めない
  if (code) process.exitCode = code; // 試用中に落ちた：非ゼロで終わる（共有の置き場には何も書かない）
}

// 見守りの繰り返し（supervise-loop.ts）に渡すもの。sweep は古い版の写しの片づけ（試験は差し替える）
export function superviseLoopDeps(handoff: number, tray: LoopDeps["tray"], sweep: typeof sweepVersions = sweepVersions): LoopDeps {
  return {
    probation: handoff > 0,
    stopRequested: () => existsSync(STOP_REQ),
    restartRequested: () => existsSync(RESTART_REQ),
    pausedWhy,
    clearPauseAndRestart: () => (rm(PAUSE_REQ), rm(RESTART_REQ)),
    writePause: (why) => writeFileSync(PAUSE_REQ, why),
    drifted: () => driftedNow(),
    handOff: () => handOff(handoffDeps()),
    spawnServer() {
      const child = Bun.spawn(selfCmd("run", ...flags(), "--supervised"), { stdio: ["ignore", "inherit", "inherit"], windowsHide: true });
      return { pid: child.pid, exited: child.exited };
    },
    ready: readyFor,
    killWorkspace,
    tray,
    sleep: (ms) => Bun.sleep(ms),
    now: Date.now,
    log,
    sweepVersions: () => sweep(undefined, undefined, log),
  };
}

// ポートは --port が先、なければ設定（data/config.json）の port
export const portOf = (args: string[], configPort: () => number) => Number(flagValue(args, "port") ?? configPort());
// 動かす前の仕度：ポートを決め、記録の置き場所（data/）を作る。読み込んだだけでは動かさず、runCommand の頭で 1 回だけ
export function setup(args: string[], dataDir: string, configPort: () => number) {
  const port = portOf(args, configPort);
  mkdirSync(dataDir, { recursive: true });
  return port;
}

export async function runCommand(cmd: string) {
  const args = Bun.argv.slice(2);
  PORT = setup(args, DATA, () => readConfig().port);
  // 起こすコマンドは、すべてここを通る（update のあとの起こし直し・引き継ぎも start・restart・supervise・run のどれか）。受け取り手が 0 人のまま動かさない
  if (["start", "restart", "supervise", "run"].includes(cmd)) {
    const why = noRecipientNotice(ROOT, existsSync(ARCHIVE_SETTINGS));
    if (why) process.exit(refuse(ROOT, why));
  }
  if (cmd === "supervise" || cmd === "run") markSelfInUse(); // 版の写しから動いている間、片づけに消されないように印を置く
  switch (cmd) {
    case "start":
      console.log(start());
      break;
    case "stop":
      console.log(stop());
      break;
    case "restart":
      console.log(restart());
      break;
    case "status": {
      // 動いているか（終了コード 0 は動いている、3 は動いていない）
      const srv = servicePid(SERVER_PID, "run");
      const sup = servicePid(SUPERVISOR_PID, "supervise");
      const why = sup && !srv ? pausedWhy() : null;
      console.log(
        srv
          ? `動いている（サーバー ${srv}・${sup ? `見守り役 ${sup}` : "見守り役なし"}）\n${url()}`
          : why === "crashed"
            ? `落ちて止まっている（1 分に 3 回落ちたので、見守り役 ${sup} が起こすのをやめた。直してから start で起こす。ログ: ${LOG}）`
            : why !== null
              ? `一時停止中（見守り役 ${sup}。start で再開する）`
              : sup
                ? `見守り役だけ動いている（${sup}。サーバーを起こし直している途中か、起こせずにいる。ログ: ${LOG}）`
                : "動いていない",
      );
      for (const l of executableLines(findExecutables())) console.log(l); // 実行体ごとの使える／見つからない（1 つも無ければ [異常]。boot/executables.ts）
      for (const a of readAlerts(ALERTS_FILE)) {
        const quiet = a.quietUntil && Date.parse(a.quietUntil) > Date.now() ? `（通知は ${a.quietUntil.slice(0, 16).replace("T", " ")} UTC まで止めています）` : "";
        console.log(`[異常] ${a.msg}（${a.since.slice(0, 16).replace("T", " ")} UTC から）${quiet}`); // 上げたままの [異常]（直ったら消える）
      }
      console.log(pushStatusLine()); // 通知を受ける端末の台数（push.json を読むだけ）
      for (const l of archiveStatusLines({ settings: existsSync(ARCHIVE_SETTINGS), file: ARCHIVE_STATUS_FILE, home: ARCHIVE_HOME, now: Date.now(), alive, holder, serverUp: !!srv })) console.log(l); // 保存庫の見回り（設定のある PC だけ）
      process.exitCode = srv ? 0 : sup ? 4 : 3; // 4：見守り役だけ（一時停止中・落ちて止まっている・起こし直し中）
      break;
    }
    case "supervise":
      await supervise();
      break;
    case "run": {
      // 手で動かしたときは、前の止める頼みが残っていたら消す（見守り役が起こしたときは消さない：起動の間に頼まれた stop を落とさない）
      if (!args.includes("--supervised")) rm(STOP_REQ), rm(PAUSE_REQ);
      const { runServer } = await import("./server.ts");
      runServer(PORT, EXIT_RESTART);
      break;
    }
    default:
      console.error("使い方: hisho start | stop | restart | status | run [--port 8790]");
      process.exit(1);
  }
  if (cmd !== "run") process.exit(process.exitCode ?? 0);
}
