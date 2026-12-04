// リマインドの見回り（lib/remind/patrol.ts）の本物の口：1 分ごとに tick を呼ぶ。届け先は会話（控えに入れない配送）・異常は alerts・宛先の有無は agents。
// 始めるのは起動の最後（古いサーバーが止まったあと。サーバーは同時に 1 つだけで、先に動いている間は runServer が先へ進まない）
import { agents } from "../app/agents.ts";
import { notify, type DeliverOpts } from "../app/session.ts";
import { paused } from "../app/pause.ts";
import { workLine } from "../app/work.ts";
import { log } from "../core/util.ts";
import { createPatrol, type PatrolDeps } from "../remind/patrol.ts";
import { remindFile, SECRETARY } from "../remind/store.ts";
import { alerts } from "./alerts-instance.ts";

// 本物の口（試験は差し替える）
export type RemindIo = {
  notify(to: string, text: string, o?: DeliverOpts): unknown;
  has(agent: string): boolean;
  alerts: { raise(key: string, msg: string): boolean; resolve(key: string, msg?: string): boolean };
  paused?(): boolean; // 全エージェント停止中（Web 画面から）。見回りは届けの試行ごと飛ばす
};
export const realRemindIo: RemindIo = { notify, has: (a) => agents.has(a), alerts, paused };

// 見回りの組み立て。守る点（試験で確かめる）：渡しは取り込み（onSettled）まで決着しない（ng のときは表に「鳴った」を書かない）・控えに入れない配送（volatile）・異常は remind: の鍵で上げ下げ
export function remindDeps(io: RemindIo): PatrolDeps {
  return {
    file: remindFile(),
    now: Date.now,
    has: io.has,
    // 取り込まれたら true。届けられなかった（ng）ときは false（表に「鳴った」を書かず、次の見回りで出し直す）
    deliver: (to, text) => new Promise<boolean>((res) => io.notify(to, text, { volatile: true, onSettled: res })),
    alert: (key, on, text) => void (on ? io.alerts.raise(`remind:${key}`, text) : io.alerts.resolve(`remind:${key}`, text)),
    status: (to) => (to === SECRETARY ? workLine() : undefined),
    paused: io.paused,
  };
}

export function startRemindPatrol(io: RemindIo = realRemindIo): void {
  const patrol = createPatrol(remindDeps(io));
  const next = () => 60_000 - (Date.now() % 60_000) + 300; // 分の頭のすぐあと（間隔の規則の区切りの分を、その分のうちに見るため）
  const loop = () => {
    patrol.tick().catch((e) => log(`[リマインド] 見回りで例外: ${String(e).slice(0, 200)}`));
    setTimeout(loop, next());
  };
  setTimeout(loop, next());
}
