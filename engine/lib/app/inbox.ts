// 保存庫の新着を秘書へ届ける見回り（サーバー側）。新着を待つ子（archive/bin/notify.ts --wait）を 1 つ起こし、出てきた知らせを秘書へ配り、
// 決着（届いた）してから位置を進めて、次の子を起こす。位置（Pos）は data/inbox.json に持つ（子は控えを書かない）。
// - 届いた（ok）：次の位置を控え、events の位置を alert-cursor.json にも写し（hisho archive health の読み位置）、すぐ次の子を起こす
// - 届かなかった（ng）：rowid と events は進めない（次の子が同じ新着をもう一度出す）。収集役の止まりの見張りの状態（downSince・collectorDown）だけは控える（同じ異常を二重に書かないため）。
//   5 分あけて起こし直す（続けて失敗するたびに倍、最長 60 分）
// - 子が終わらずに時間切れ（text が空）：配るものなし。次の位置を控えて、すぐ次の子を起こす
// - 前の子が走っている間・配った知らせの決着を待つ間は、次の子を起こさない。子が childTimeoutMs（既定 120 分。子は 110 分で自分で終わる）を超えて終わらなければ、サーバーが止める（止めれば失敗の道に乗る）
// - 子の異常終了・出力が読めない：失敗。子・配送が 3 回続けて失敗したら [異常]、1 度でも通れば [直った]
// 子・配送・時計・控えは差し込む（試験は全部差し替える）
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { parseChildOut, parsePos, posArgs, type Pos } from "../archive/lib/inbox-proto.ts";

export type ChildRun = {
  pid?: number;
  done: Promise<{ code: number | null; stdout: string; stderr: string }>;
  kill(): void;
};
export type InboxState = "off" | "idle" | "child" | "delivering" | "backoff";
export type InboxStatus = { state: InboxState; pid?: number; pos: Pos | null; failures: number; resumeAt: number };

export type InboxDeps = {
  enabled(): boolean; // 保存庫の設定があるか（無い PC では何もしない）
  file: string; // 位置の控え（data/inbox.json）
  spawn(args: string[]): ChildRun;
  deliver(text: string): Promise<boolean>; // 秘書へ（控えに入れない配送）。決着で ok（届いた）か ng
  ackEvents(n: number): void; // events の位置を alert-cursor.json へ写す
  alerts: { raise(key: string, msg: string): boolean; resolve(key: string, msg?: string): boolean };
  now(): number;
  log(s: string): void;
  backoffMs?: { first: number; max: number };
  failLimit?: number;
  childTimeoutMs?: number;
  paused?: () => boolean; // 全エージェント停止中（Web 画面から）。子も起こさず、届けもしない
};

export const CHILD_ALERT = "child:notify";
export const DELIVER_ALERT = "inbox:deliver";
const MIN = 60_000;

export function readPos(file: string): Pos | null {
  try {
    return parsePos(JSON.parse(readFileSync(file, "utf8")));
  } catch {
    return null;
  }
}

export function createInbox(d: InboxDeps) {
  const first = d.backoffMs?.first ?? 5 * MIN;
  const max = d.backoffMs?.max ?? 60 * MIN;
  const limit = d.failLimit ?? 3;
  const childTimeout = d.childTimeoutMs ?? 120 * MIN;
  let pos: Pos | null = readPos(d.file);
  let state: InboxState = "idle";
  let current: ChildRun | null = null;
  let startedAt = 0; // 今の子を起こした時刻
  let killed: ChildRun | null = null; // 時間切れで止めた子（止めるのは 1 度）
  let running: Promise<void> | null = null;
  let stopped = false;
  let failures = 0; // 続けて失敗した回数（間をあける長さを決める）
  let childFails = 0;
  let deliverFails = 0;
  let resumeAt = 0;

  const save = (p: Pos) => {
    pos = p;
    try {
      mkdirSync(dirname(d.file), { recursive: true });
      writeFileSync(d.file, JSON.stringify(p));
    } catch (e) {
      d.log(`[異常] 新着の位置を控えに書けなかった: ${String(e).slice(0, 120)}`);
    }
  };
  const commit = (next: Pos) => {
    save(next);
    try {
      d.ackEvents(next.events);
    } catch (e) {
      d.log(`events の位置を写せなかった: ${String(e).slice(0, 120)}`);
    }
    failures = 0;
    resumeAt = 0;
  };
  const backoff = () => {
    failures++;
    resumeAt = d.now() + Math.min(first * 2 ** (failures - 1), max);
    state = "backoff";
  };

  async function cycle() {
    state = "child";
    let run: ChildRun;
    try {
      run = d.spawn(posArgs(pos));
    } catch (e) {
      return childFailed(`起こせなかった: ${String(e).slice(0, 160)}`);
    }
    current = run;
    startedAt = d.now();
    let r: Awaited<ChildRun["done"]>;
    try {
      r = await run.done;
    } catch (e) {
      current = null;
      return childFailed(String(e).slice(0, 160));
    }
    current = null;
    if (stopped) return;
    const out = r.code === 0 ? parseChildOut(r.stdout) : null;
    if (!out) return childFailed(r.code === 0 ? "出力が読めない" : `コード ${r.code}・${r.stderr.trim().slice(-160)}`);
    childFails = 0;
    d.alerts.resolve(CHILD_ALERT);
    if (!out.text) {
      commit(out.next); // 時間切れ：配るものなし
      state = "idle";
      return;
    }
    state = "delivering";
    const ok = await d.deliver(out.text).catch(() => false);
    if (stopped) return;
    if (ok) {
      deliverFails = 0;
      d.alerts.resolve(DELIVER_ALERT);
      commit(out.next);
      state = "idle";
      return;
    }
    // 届かなかった：位置は進めない。見張りの状態だけ控える（控えがまだ無ければ、次の子が最初の位置から作り直す）
    if (pos) save({ ...pos, downSince: out.next.downSince, collectorDown: out.next.collectorDown });
    deliverFails++;
    d.log(`新着を秘書へ届けられなかった（${deliverFails} 回続けて）。${Math.round(Math.min(first * 2 ** failures, max) / MIN)} 分後にもう一度`);
    if (deliverFails === limit) d.alerts.raise(DELIVER_ALERT, `新着を秘書へ ${limit} 回続けて届けられなかった。秘書の会話・hisho status を確かめる`);
    backoff();
  }
  function childFailed(why: string) {
    childFails++;
    d.log(`新着の子が失敗した（${childFails} 回続けて）: ${why}`);
    if (childFails === limit) d.alerts.raise(CHILD_ALERT, `新着の子（notify）が ${limit} 回続けて失敗した：${why}。hisho archive health・collector.log を確かめる`);
    backoff();
  }

  return {
    // 一定の間隔で呼ぶ。起こす時機でなければ何もしない。走らせたものを返す（試験が待つ）
    tick(): Promise<void> | undefined {
      if (stopped) return;
      // 全エージェント停止中は、子も起こさず届けもしない（起こさない会話へ渡して、決着の上限で ng にしない。位置も進めない）。
      // 再開した次の見回りから、止めていた間の新着を出す
      if (d.paused?.()) return;
      if (running) {
        // 子がアダプタ・DB の読みで固まると done が返らず、新着が黙って止まる。時間切れなら止める（止まれば done が返り、失敗として数える）
        if (state === "child" && current && current !== killed && d.now() - startedAt > childTimeout) {
          killed = current;
          d.log(`新着の子が ${Math.round(childTimeout / MIN)} 分たっても終わらない（pid ${current.pid ?? "?"}）。止める`);
          try {
            current.kill();
          } catch {}
        }
        return running;
      }
      if (!d.enabled()) {
        if (state !== "off") {
          // 設定を外した（保存庫をやめた）最初の見回りで、上げていた [異常] を下げ、数えをやり直す（[異常] が画面に残り続けない）
          d.alerts.resolve(CHILD_ALERT, "保存庫の設定が外れたので、新着の見回りをやめた");
          d.alerts.resolve(DELIVER_ALERT, "保存庫の設定が外れたので、新着の見回りをやめた");
          childFails = 0;
          deliverFails = 0;
          failures = 0;
          resumeAt = 0;
        }
        state = "off";
        return;
      }
      if (d.now() < resumeAt) return;
      running = cycle()
        .catch((e) => {
          d.log(`[異常] 新着の見回りで例外: ${String(e).slice(0, 160)}`);
          current = null;
          backoff();
        })
        .finally(() => {
          running = null;
        });
      return running;
    },
    stop() {
      stopped = true;
      try {
        current?.kill();
      } catch {}
    },
    status(): InboxStatus {
      return { state, pid: current?.pid, pos, failures, resumeAt };
    },
  };
}
export type Inbox = ReturnType<typeof createInbox>;
