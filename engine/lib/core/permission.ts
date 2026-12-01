// 許可の確認（カード）。実行体が許可を求めてきたら、画面にカードを出し、返事（許可・拒否・10 分の時間切れ・取り消し）を返す。
// 核の部品：画面・通知・時計は引数（env）で受け取る
import { randomBytes } from "node:crypto";
import type { CoreEvent, Notifier, PermissionAnswer, PermissionCard, PermissionRequest } from "./ports.ts";

// カードへの返事（ports の PermissionAnswer と同じ形。画面からの電文の形は web.ts の中で直す）
export type CardReply = PermissionAnswer;
export type Pending = { id: string; sess: CardOwner; kind: "permission"; card: PermissionCard; resolve: (r: CardReply) => void };
// カードを出す会話の側（Sess）が持っているもの
export interface CardOwner {
  readonly agent: string;
  readonly label: string;
  touch(): void;
  notice(text: string, tone?: "info" | "ok" | "warn" | "err"): void;
  maybeClose(): void;
}
export interface PermissionEnv {
  emit(e: CoreEvent): void;
  notifier: Notifier;
  log(s: string): void;
  answerTimeoutMs: number;
  secretary: string; // 秘書のエージェント名（時間切れの断り文が違う）
}

// 中身が大きすぎるときの切りどころは、実行体の側（カードの text を作る所）で決める
export class PermissionBook {
  readonly pending = new Map<string, Pending>();
  constructor(private env: PermissionEnv) {}

  count(s: CardOwner) {
    return [...this.pending.values()].filter((p) => p.sess === s).length;
  }

  // 会話を閉じるとき：その会話の待ちを全部断る
  denyAll(s: CardOwner, reason: string) {
    for (const p of [...this.pending.values()]) if (p.sess === s) p.resolve({ decision: "deny", message: reason });
  }

  ask(sess: CardOwner, req: PermissionRequest): Promise<PermissionAnswer> {
    const env = this.env;
    const id = randomBytes(6).toString("hex");
    sess.touch();
    return new Promise((res) => {
      const finish = (r: CardReply) => {
        if (!this.pending.delete(id)) return;
        clearTimeout(timer);
        env.emit({ t: "resolved", id });
        sess.maybeClose();
        env.emit({ t: "changed" });
        res(r);
      };
      const timer = setTimeout(() => {
        sess.notice("返事なし（10 分）· 自動で断った", "warn");
        finish({
          decision: "deny",
          message:
            sess.agent === env.secretary
              ? "ユーザーから 10 分返事がない（不在）。要るならチャットで頼み、ほかの仕事を先に進める"
              : "ユーザーから 10 分返事がない（不在）。秘書に send で伝えて、ほかの仕事を先に進める",
        });
      }, env.answerTimeoutMs);
      const x = req.extra ?? {};
      const card: PermissionCard = { id, agent: sess.agent, title: String(x.title ?? ""), text: String(x.text ?? ""), tool: req.tool, description: req.description, extra: x };
      this.pending.set(id, { id, sess, kind: "permission", card, resolve: finish });
      req.signal.addEventListener("abort", () => finish({ decision: "deny", message: "取り消された" }), { once: true });
      env.emit({ t: "card", card });
      // 返事を待つ間は会話が止まり、10 分で断られるので、ユーザーにも通知する
      env.notifier
        .notify({ title: sess.label, body: `許可を待っています · ${req.tool}（10 分で自動で断られます）`, tag: `card-${id}`, urgency: "high", target: { kind: "agent", name: sess.agent } })
        .then((r) => r.failed && env.log(`[通知] カードの通知に失敗: ${r.note}`))
        .catch(() => {});
      env.emit({ t: "changed" });
    });
  }
}
