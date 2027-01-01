// Notifier の実装：Web Push（push.ts）で、登録されている端末に送る
import { DROPPED } from "../core/tools.ts";
import type { Notifier } from "../core/ports.ts";


type Send = (m: { title: string; body: string; url: string; tag: string }, urgency: "normal" | "high") => Promise<{ sent: number; failed: number; note?: string }>;

export function pushNotifier(sendPush: Send = (m, u) => import("./push.ts").then((x) => x.pushAll(m, u))): Notifier {
  // 送っている途中のものを控える（業務終了の知らせを、その前に出した通知が届いてから送るため）
  const inflight = new Set<Promise<unknown>>();
  const send: Notifier["notify"] = (n, when) => {
    const t = n.target;
    const url = t.kind === "chat" ? `/#/chat/${t.id}` : t.kind === "agent" ? `/#/agents/${t.name}` : t.id ? `/#/flow/${t.id}` : "/#/flow";
    const waits = when ? [...inflight] : [];
    const p: Promise<{ sent: number; failed: number; note?: string }> = (async () => {
      if (waits.length) await Promise.allSettled(waits);
      if (when && !when()) return { sent: 0, failed: 0, note: DROPPED };
      try {
        return await sendPush({ title: n.title, body: n.body, url, tag: n.tag }, n.urgency);
      } catch (e) {
        return { sent: 0, failed: 1, note: String(e).slice(0, 120) };
      }
    })().finally(() => inflight.delete(p));
    inflight.add(p);
    return p;
  };
  return { notify: send };
}

// 机の通知は、この 1 つを通す（業務終了の知らせを、先に出した通知のあとに送るため）
export const deskNotifier = pushNotifier();
