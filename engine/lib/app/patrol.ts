// 保存庫の見回りの束ね：新着の子（app/inbox.ts）と受信機の親（app/receiver.ts）を、時計に合わせて呼ぶ。本物のつなぎは boot/archive-patrol.ts
// （session.ts など重い部品を読まないよう、ここに分けてある。試験が単独で読める）
import { log } from "../core/util.ts";
import type { Inbox } from "./inbox.ts";
import type { Receiver } from "./receiver.ts";

export type PatrolDeps = {
  inbox: Inbox;
  receiver: Receiver;
  every(ms: number, fn: () => void): () => void; // 止める関数を返す
  write(): void; // 様子を data/archive-status.json へ
  inboxMs?: number;
  receiverMs?: number;
};

// 受信機は 1 分ごと、新着は 5 秒ごと（起こす時機でなければ何もしない）。始めるときにまず 1 回ずつ
export function createPatrol(d: PatrolDeps) {
  const safe = (what: string, fn: () => unknown) => () => {
    try {
      void Promise.resolve(fn()).catch((e) => log(`[異常] ${what}の見回りで例外: ${String(e).slice(0, 160)}`));
    } catch (e) {
      log(`[異常] ${what}の見回りで例外: ${String(e).slice(0, 160)}`);
    }
  };
  const stops: (() => void)[] = [];
  const recv = safe("受信機", () => d.receiver.tick());
  const inb = safe("新着", () => d.inbox.tick());
  const wr = safe("様子の書き出し", d.write);
  return {
    start() {
      recv();
      inb();
      wr();
      stops.push(d.every(d.receiverMs ?? 60_000, recv), d.every(d.inboxMs ?? 5_000, () => (inb(), wr())));
    },
    stop() {
      for (const s of stops.splice(0)) s();
      d.inbox.stop();
    },
  };
}
