#!/usr/bin/env bun
// 常駐の親：収集役（collector.ts）を起こし、終わったら間をあけて起こし直す。
// 取り込み口が常駐の子を持つとき（Adapter.children。例：push 通知の見張り）は、それも収集役とは別の間（バックオフ）で起こし直す（動かすかは子ごとに設定から聞く）。
// サーバー（boot/archive-patrol.ts）が 1 分ごとに、親がいるか・今の版かを見て、いなければ <家>/.core/daemon/supervise.ts を切り離して起こす。すでに動いていれば、すぐ終わる。
// 子は <家>/.core/… のパスで起こす。.core を張り直すのはサーバーの見回りだけ（ここでは張り直さない）。
// 親は回るたびに、.core の先が自分の根と違う版（読めないときも）になっていないか見て、違えば子を止めて終わる（サーバーが新しい版の親を起こす）。
//   hisho archive supervise restart    子（収集役と取り込み口の子）を終わらせる（親が 10 秒後に新しいコードで起こし直す）
//   hisho archive supervise stop       親ごと終わらせる（サーバーが 1 分以内に起こし直す）
// 親自身を直したときは、親を起こし直す（stop → サーバーが起こす）。restart では親の中身は替わらない。親の起こし方はサーバーの見回りだけ（直接は動かさない）
import { appendFileSync, existsSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { isAbsolute, join } from "node:path";
import { loadAdapters } from "../adapters/registry.ts";
import { childEnabled } from "../lib/children.ts";
import { childScript, exitIfDrifted, realRoot } from "../lib/core-link.ts";
import { markCollectorInUse } from "../lib/hisho-home.ts";
import { acquire, alive, holder, isOurs, release } from "../lib/lock.ts";
import { os } from "../lib/os/index.ts";
import { appendEvent } from "../lib/state.ts";
import { COLLECTOR_LOCK, COLLECTOR_MARK, COLLECTOR_SCRIPT, DATA_DIR, LOG_PATH, SUPERVISOR_LOCK, SUPERVISOR_MARK, SUPERVISOR_VER, loadSettings } from "../lib/paths.ts";

const MIN = 60_000;
const cmd = Bun.argv[2];
// restart で止めたときの印。落ちたのではないので、間を延ばさずに起こし直す
const RESTART_FLAG = join(DATA_DIR, "restart-requested");
const LOADED = await loadAdapters();
const CHILDREN = LOADED.adapters.flatMap((a) => a.children ?? []);
const flagOf = (id: string) => join(DATA_DIR, `${id}-restart-requested`);

function log(s: string) {
  try {
    if (existsSync(LOG_PATH) && statSync(LOG_PATH).size > 5_000_000) renameSync(LOG_PATH, LOG_PATH + ".1");
    appendFileSync(LOG_PATH, `${new Date().toISOString()} [supervise ${process.pid}] ${s}\n`);
  } catch {}
}
// 印の pid が自分たちのプロセス（コマンドラインに mark を含む）のときだけ止める（pid の使い回しで、ほかを止めない）
function kill(pid: number, mark: string) {
  const ours = isOurs(pid, mark);
  if (!ours) {
    if (ours === null) log(`pid ${pid} が ${mark} か確かめられないので止めない`);
    return false;
  }
  os.killTree(pid);
  return true;
}

// 子（収集役と取り込み口の子）を止めて、止めた子の錠を片づける（止められた子は自分で錠を外せない）
const spawned = new Set<number>();
function stopChildren() {
  kill(holder(COLLECTOR_LOCK), COLLECTOR_MARK);
  for (const ch of CHILDREN) kill(holder(ch.lock), ch.mark);
  for (const pid of spawned) if (alive(pid)) os.killTree(pid);
  for (const l of [COLLECTOR_LOCK, ...CHILDREN.map((ch) => ch.lock)]) if (!alive(holder(l))) rmSync(l, { force: true });
}
const leaveIfDrifted = () => exitIfDrifted({ stop: stopChildren, log, exit: (c) => process.exit(c) });

if (cmd === "restart" || cmd === "stop") {
  const c = holder(COLLECTOR_LOCK);
  const s = holder(SUPERVISOR_LOCK);
  if (cmd === "stop") {
    const k = kill(s, SUPERVISOR_MARK);
    kill(c, COLLECTOR_MARK);
    for (const ch of CHILDREN) kill(holder(ch.lock), ch.mark);
    log(`stop：親 ${k ? "終わらせた" : "動いていなかった"}`);
    console.log(k ? `親と子（収集役${CHILDREN.map((ch) => "・" + ch.label).join("")}）を終わらせた（サーバーが 1 分以内に起こし直す）` : "親は動いていなかった");
  } else {
    if (alive(s)) writeFileSync(RESTART_FLAG, String(Date.now()));
    const k = kill(c, COLLECTOR_MARK);
    const killed: string[] = [];
    for (const ch of CHILDREN) {
      if (alive(s)) writeFileSync(flagOf(ch.id), String(Date.now())); // 止める前に印を置く（親が落ちを見る前に）
      if (kill(holder(ch.lock), ch.mark)) killed.push(ch.label);
      else rmSync(flagOf(ch.id), { force: true }); // 止めるものがなければ印は要らない（残ると次の落ちを「頼まれた」と取り違える）
    }
    log(`restart：収集役 ${k ? "終わらせた" : "動いていなかった"}${CHILDREN.map((ch) => `、${ch.label} ${killed.includes(ch.label) ? "終わらせた" : "動いていなかった"}`).join("")}`);
    console.log(k ? `収集役を終わらせた（${alive(s) ? "親が 10 秒後に起こし直す" : "親が動いていない。サーバーが 1 分以内に起こす"}）` : "収集役は動いていなかった");
    for (const l of killed) console.log(`${l}も終わらせた`);
  }
  process.exit(0);
}

if (!acquire(SUPERVISOR_LOCK, SUPERVISOR_MARK)) process.exit(0);
process.on("exit", () => release(SUPERVISOR_LOCK));
writeFileSync(SUPERVISOR_VER, realRoot()); // 版の目印（サーバーの見回りが、今の版の親かを見る）
markCollectorInUse();
log("親を始めた");
if (LOADED.line) log(LOADED.line); // 親は読めなかった部品を捨てていた。起動のたびに、読んだ置き場所と数を残す
leaveIfDrifted();
setInterval(leaveIfDrifted, 30_000); // 子が動いている間も見る

// 子を起こすか。設定を毎回読み直して、取り込み口に聞く（設定が読めなければ null を渡す。取り込み口は起こさないことにしてよい）
const settingsOrNull = () => { try { return loadSettings(); } catch { return null; } };

// enabled が投げる子は起こさず、1 回だけ記録・知らせる（親は落とさない。lib/children.ts）
const childEnv = { warned: new Set<string>(), log, alert: (kind: string, msg: string) => appendEvent({ t: Date.now(), key: "all", kind, state: "once", msg, source: "supervise" }) };

// 子を 1 つ起こし続ける。終わったら間をあけて起こし直す（すぐ落ちるものは間を倍にして、最長 10 分）。
// enabled が false の間は起こさず、30 秒ごとに見直す。restartFlag：restart で止めたときの印（間を延ばさない）
async function keep(name: string, script: string, restartFlag: string, enabled: () => boolean) {
  let wait = 10_000;
  while (true) {
    leaveIfDrifted();
    if (!enabled()) { await Bun.sleep(30_000); continue; }
    const started = Date.now();
    // 場所は .core 越し。cwd は家（版のフォルダを cwd にすると、古い版のフォルダを消せなくなる）
    // POSIX では新しいプロセスグループで起こす（止めるとき os.killTree が子ごと落とせる。engine/lib/os/proc.ts と同じ形。Windows は動きを変えない）
    const p = Bun.spawn([process.execPath, isAbsolute(script) ? script : childScript(script)], { cwd: DATA_DIR, stdout: "pipe", stderr: "pipe", windowsHide: true, detached: process.platform !== "win32" });
    spawned.add(p.pid);
    // 子は自分でログを書く。ここに来るのは、落ちたときの出力など
    const pump = async (s: ReadableStream<Uint8Array>) => {
      const dec = new TextDecoder("utf-8", { fatal: false });
      for await (const chunk of s) for (const line of dec.decode(chunk, { stream: true }).split(/\r?\n/)) if (line.trim()) log(`${name}の出力：${line.slice(0, 500)}`);
    };
    await Promise.all([pump(p.stdout), pump(p.stderr), p.exited]);
    spawned.delete(p.pid);
    const ran = Date.now() - started;
    const asked = existsSync(restartFlag);
    rmSync(restartFlag, { force: true });
    if (ran > 10 * MIN || asked) wait = 10_000;
    log(`${name}が終わった（コード ${p.exitCode}・${Math.round(ran / 1000)} 秒動いた）。${Math.round(wait / 1000)} 秒後に起こし直す`);
    await Bun.sleep(wait);
    if (ran < 10 * MIN && !asked) wait = Math.min(wait * 2, 10 * MIN);
  }
}
await Promise.all([keep("収集役", COLLECTOR_SCRIPT, RESTART_FLAG, () => true), ...CHILDREN.map((ch) => keep(ch.label, ch.script, flagOf(ch.id), () => childEnabled(ch, settingsOrNull(), childEnv)))]);
