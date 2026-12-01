#!/usr/bin/env bun
// 新着の子（サーバーの見回り app/inbox.ts が起こす。人は直接使わない）。新着を待って、知らせを 1 通出して終わる
//   bun notify.ts --wait [--after <rowid> --marker <DB の印> --events <n> --down-since <時刻> --down <0|1>] [--minutes 110]
//   位置（--after 以下）が無いときは、今までの控え（notify-state.json）から最初の位置を決める。位置はサーバーが持つ（data/inbox.json）。この子は控えを書かない
//   出力は 1 行の JSON：{"text":"…","next":{位置}}（text が空なら、知らせるものなしで時間切れ。next は進めてよい位置）
//   すぐ・まとめの決まりは lib/notify.ts。保存庫に書き込みがあればすぐ読む（なければ 5 秒おき）
import { watch } from "node:fs";
import { basename, join } from "node:path";
import { loadAdapters, readerSources } from "../adapters/registry.ts";
import { Db } from "../lib/db.ts";
import { parseChildArgs, type ChildOut } from "../lib/inbox-proto.ts";
import { makeNotifyCtx, resolvePos, stepNotify, type OldState, type Watch } from "../lib/notify.ts";
import { DATA_DIR, DB_PATH, WATCH_PATH, loadSettings } from "../lib/paths.ts";
import { ackedCount, readJson, writeJson } from "../lib/state.ts";
import { isWorkHours, offDays } from "../lib/workday.ts";

const argv = Bun.argv.slice(2);
const minutes = (() => { const i = argv.indexOf("--minutes"); return i >= 0 ? Number(argv[i + 1]) : 110; })();
const args = parseChildArgs(argv);
const out = (o: ChildOut) => { console.log(JSON.stringify(o)); process.exit(0); };
const start = Date.now();
const loaded = await loadAdapters();
const db = new Db(DB_PATH, { readonly: true });
const settings = loadSettings();
const run = { db, cx: makeNotifyCtx(settings, readerSources(loaded, db, settings)) };
const watchFile = readJson<{ collectorDown?: boolean }>(WATCH_PATH);
const resolved = resolvePos(db, args, start, { old: readJson<OldState>(join(DATA_DIR, "notify-state.json")), acked: ackedCount(), collectorDown: watchFile?.collectorDown ?? false });
const pos = resolved.pos;
if (resolved.note) out({ text: `保存庫の知らせ：${resolved.note}`, next: pos });
const w: Watch = { downSince: pos.downSince, collectorDown: pos.collectorDown, graceUntil: start + 2 * 60_000, lastTick: start };

// 保存庫（DB とその WAL）に書き込みがあったら、すぐ読む。見張れないとき・書き込みがないときも 5 秒おきに読む（収集役が止まったかの見張りのため）
const DB_NAME = basename(DB_PATH);
let wake: (() => void) | null = null;
try {
  watch(DATA_DIR, (_e, f) => { if (f && String(f).startsWith(DB_NAME)) wake?.(); });
} catch {}
const nap = (ms: number) => new Promise<void>((r) => {
  const t = setTimeout(() => { wake = null; r(); }, ms);
  wake = () => { clearTimeout(t); wake = null; setTimeout(r, 200); }; // 書き込みの途中で読まないよう少し待つ（取り損ねても次の書き込み・5 秒で拾う）
});

while (true) {
  const now = Date.now();
  let step;
  try {
    const off = offDays(); // 休みのファイルは 1 回の見回りにつき 1 度だけ読む（区切りの計算のたびに読まない）
    step = stepNotify(run, pos, w, now, { isWork: (t) => isWorkHours(t, off) });
  } catch (e) {
    console.error(`[異常] 通知の読みで失敗：${(e as Error).message.slice(0, 200)}。DB・status.json を確かめる`);
    process.exit(1); // サーバーが失敗として数える（3 回続けたら異常を上げる）
  }
  writeJson(WATCH_PATH, { pid: process.pid, at: now, collectorDown: w.collectorDown });
  if (step.out) out(step.out);
  if (now - start > minutes * 60_000) out({ text: "", next: step.idle });
  await nap(5_000);
}
