#!/usr/bin/env bun
// 収集役：読む先（設定の sources）のチャットを読み続けて DB に貯める。daemon/supervise.ts が起こし、終わったら起こし直す。
// 異常は events.jsonl に書く（notify.ts が拾って秘書へ知らせる）。状態は status.json。
// ログには時刻・件数・種類・チャットの ID だけを書く（本文・名前・トークンは書かない）
// 読み方の中身は lib/collect.ts（芯）と、読む先ごとの adapters/<名前>/
import { appendFileSync, existsSync, readFileSync, readdirSync, renameSync, statSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { loadAdapters } from "../adapters/registry.ts";
import { makeEdge } from "../shared/browser/browser.ts";
import { socketHostsOf, wsHoldPort, type BrowserAdapter, type BrowserDeps } from "../shared/browser/contract.ts";
import { Collector, HANG_GRACE_MS, HANG_MS } from "../lib/collect.ts";
import { Db } from "../lib/db.ts";
import { markCollectorInUse } from "../lib/hisho-home.ts";
import { startImageServer, sweepImages } from "../lib/image-serve.ts";
import { acquire, release } from "../lib/lock.ts";
import { COLLECTOR_LOCK, COLLECTOR_MARK, DB_PATH, IMAGE_DIR, IMAGE_REQ_DIR, LOG_PATH, POKE_DIR, STATUS_PATH, loadSettings } from "../lib/paths.ts";
import { buildSources, realClock } from "../lib/sources.ts";
import { Alerts, readStatus, writeJson, type SourceStatus, type Status } from "../lib/state.ts";

const MIN = 60_000;
// 読む先ごとの固まりは、芯（collect.ts）が HANG_MS で打ち切って見張る。ここは、その見張りも効かないとき（芯の外・イベントループごと固まったとき）の最後の砦
const BACKSTOP_MS = HANG_MS + HANG_GRACE_MS + 2 * MIN;
const DB_OPEN_GRACE_MS = 30 * MIN; // DB を開く間（控えを取るとき）、状態が古くても止まっているとみなさない長さの上限

function log(s: string) {
  try {
    if (existsSync(LOG_PATH) && statSync(LOG_PATH).size > 5_000_000) renameSync(LOG_PATH, LOG_PATH + ".1");
    appendFileSync(LOG_PATH, `${new Date().toISOString()} [${process.pid}] ${s}\n`);
  } catch {}
}

const LOADED = await loadAdapters();
const { adapters: ADAPTERS, errors: LOAD_ERRORS } = LOADED;
if (LOADED.line) log(LOADED.line); // 部品を読んだ置き場所と数（init の記録が別の場所に切り替わっても気づける）。理由は設定の誤り（config）の異常・hisho archive login に出る
const SOCKET_HOSTS = socketHostsOf(ADAPTERS as BrowserAdapter[]);

// この錠は、取り込み口が持つ入口（過去分の流し込みなど。Adapter.lockEntries）も取る（Edge と DB を収集役と同時に使わない）。持ち主の目印はどれも
if (!acquire(COLLECTOR_LOCK, [COLLECTOR_MARK, ...ADAPTERS.flatMap((a) => a.lockEntries ?? [])])) {
  console.log("収集役はもう動いている");
  process.exit(0);
}
const cleanup = () => release(COLLECTOR_LOCK);
process.on("exit", cleanup);
markCollectorInUse();
for (const sig of ["SIGINT", "SIGTERM"] as const) process.on(sig, () => { log(`${sig} で終わる`); process.exit(0); });

// 錠を持ったまま、設定を読む（DB は、下で状態を書いたあとに開く）
const settings = loadSettings();
// Edge の書き込み（サインイン・トークンの取得）は、設定にある読む先のどれかが許したものだけ通す（読む先は下で作る）
// WebSocket の宛先は、取り込み口が持つ（BrowserAdapter.socketHosts。SOCKET_HOSTS に 1 か所でまとめる）。すり抜けて作られたら、Edge を落とし、止める印を書く（shared/browser/ws-hold.ts。
// 以後 Edge を開く道は、どれも断られる）。収集役は周期ごとに印を見て、異常 ws_leak を開く（Collector.checkHold）。
const edge = makeEdge(settings.edgePath, (req) => sources.some((s) => s.allowWrite(req)), SOCKET_HOSTS, (r) => log(`WebSocket の試みを名前解決で止めた：${Object.entries(r).map(([h, n]) => `${h} ×${n}`).join("、")}`));
const prev = readStatus();
const status: Status = { pid: process.pid, started_at: Date.now(), updated_at: Date.now(), sources: prev?.sources ?? {}, open: prev?.open ?? {} };
const alerts = new Alerts(status);
alerts.dropRemoved(Object.keys(settings.sources)); // 設定から消えた読む先の異常・状態は閉じる（残ると「要確認」のまま）
const statusOf = (key: string): SourceStatus =>
  (status.sources[key] ??= { last_ok: 0, last_try: 0, last_error: null, login_required: false, messages: 0, last_arrival: 0 });
// 書けなくても落ちない（読み取りは続ける）。書けないままなら、health.ts が状態の古さで気づく
const save = () => {
  status.updated_at = Date.now();
  try {
    writeJson(STATUS_PATH, status);
  } catch (e: any) {
    log(`状態を書けない（${e?.code ?? e?.name ?? "error"}）`);
  }
};
save(); // 起きたことをすぐ書く（最初の回が長くても、止まっているとみなされない）
// DB は取り込み口の表も作る・移す（移す前の控えに時間がかかることがある）。前の（死んだ）pid が status.json に残ったままだと collector_down の誤報になるので、状態を書いたあとに開く。
// 控え（VACUUM INTO）は同期で、そのあいだ状態を書き直すタイマーは回せない。開く間だけ busy_until（上限）を書き、古くても止まっているとみなさない（health.ts の collectorStale）
status.busy_until = Date.now() + DB_OPEN_GRACE_MS;
save();
const db = new Db(DB_PATH, { adapters: ADAPTERS });
delete status.busy_until;
save();

let lastProgress = Date.now();
const progress = () => { lastProgress = Date.now(); collector.touch(); };
let lastTick = Date.now();
let wokeAt = 0; // スリープから戻った時刻（読めていない時間は、ここから数える）
// 30 秒ごとのはずが大きく空いた＝PC がスリープしていた。固まったのではないので、固まりの見張りと読めていない時間を数え直す。
// スリープ明けは、時計の見張りより先に回が始まることがあるので、回の始めにも見る
function checkWake() {
  const now = Date.now();
  if (now - lastTick > 2 * MIN) {
    log(`時計が ${Math.round((now - lastTick) / MIN)} 分飛んだ（スリープから戻った）。固まりの見張りを数え直す`);
    lastProgress = now;
    wokeAt = now;
  }
  lastTick = now;
}
setInterval(() => {
  checkWake();
  save(); // 回の途中（長い遡り・トークンの取得）も、動いていることを書く。固まったら下で終わる
  if (Date.now() - lastProgress > BACKSTOP_MS) {
    log(`${Math.round(BACKSTOP_MS / MIN)} 分進まない。固まったとみなして終わる`);
    process.exit(3);
  }
}, 30_000);

const sources = buildSources(settings, ADAPTERS, (key): BrowserDeps => ({
  store: db, edge, alerts: alerts.forSource(key), status: statusOf(key), settings, clock: realClock, progress, log,
}), LOAD_ERRORS, LOADED.dirs);
const collector = new Collector({
  sources, store: db, clock: realClock, log, progress, exit: (code) => process.exit(code),
  alerts: (key) => alerts.forSource(key), statusOf,
  startedAt: status.started_at, wokeAt: () => wokeAt, checkWake, save,
  hold: wsHoldPort(() => status.open["all:ws_leak"]?.msg),
  readOnly: () => db.readOnlyReason ?? null,
});
if (db.readOnlyReason) log(`DB を読み取り専用で開いた：${db.readOnlyReason}`);
if (db.backupPath) log(`取り込み口の表を上げる前の DB の控え：${db.backupPath}`);

// 画像の頼み（image.ts が image-req/ に置く）に答える。読みの回（collector.round）とは別の時計で、回が長引いても答える。
// 同時に 1 つ・例外は出さない（lib/image-serve.ts）。トークンは今あるものだけ使い、Edge は開かない。古い取り置きは 1 時間ごとに消す
const imageEnv = { reqDir: IMAGE_REQ_DIR, imageDir: IMAGE_DIR, db, sources, now: Date.now, log };
startImageServer(imageEnv);
sweepImages(imageEnv);
setInterval(() => sweepImages(imageEnv), 60 * MIN);

const once = Bun.argv.includes("--once"); // 1 回だけ回して終わる（試し用）
log(`始めた（対象：${sources.map((s) => s.key).join("・")}${once ? "・1 回だけ" : ""}）。止める WebSocket の宛先：${edge.denyHosts.join("、") || "なし"}`);
// 「今読んで」の合図（取り込み口の常駐の子が <家>/poke/ に 1 件 1 ファイルで置く。{source, chatId}）：その読む先の回を今にし、取り込み口（Adapter.onPoke）にその場所を知らせる
// （常駐の子がいる取り込み口なら、その読む先を差分の対象に戻す）。合図が来なくても今のポーリングで拾う（合図は早めるだけ）。読めないファイルは捨てる
const adapterOf = (key: string) => ADAPTERS.find((a) => a.name === settings.sources[key]?.adapter);
function takePokes(): boolean {
  let names: string[];
  try { names = readdirSync(POKE_DIR).filter((n) => n.endsWith(".json")); } catch { return false; }
  const keys = new Set<string>();
  for (const n of names) {
    const p = join(POKE_DIR, n);
    try {
      const j = JSON.parse(readFileSync(p, "utf8"));
      if (typeof j.source === "string" && collector.poke(j.source)) {
        keys.add(j.source);
        if (typeof j.chatId === "string" && j.chatId) adapterOf(j.source)?.onPoke?.(db, j.source, j.chatId);
      }
    } catch {}
    try { unlinkSync(p); } catch {}
  }
  if (keys.size) log(`push の合図 ${names.length} 件：${[...keys].join("・")} を今読む`);
  return keys.size > 0;
}
while (true) {
  await collector.round();
  if (once) process.exit(0);
  for (const end = Date.now() + collector.nextWait(); Date.now() < end; ) {
    if (takePokes() && collector.nextWait() <= 1000) break;
    await Bun.sleep(Math.max(1, Math.min(1000, end - Date.now())));
  }
}
