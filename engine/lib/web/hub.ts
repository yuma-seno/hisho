// 開いている画面への送信と、机が変わったときの端末への通知
import type { ServerWebSocket } from "bun";
import type { Node } from "../core/node-types.ts";
import { DROPPED } from "../core/tools.ts";
import { log } from "../core/util.ts";
import { deskNotifier } from "./push-notifier.ts";

export const clients = new Set<ServerWebSocket<unknown>>();

export function broadcast(msg: unknown) {
  const s = JSON.stringify(msg);
  for (const ws of clients) ws.send(s);
}

// 一覧（エージェントの状態・机・利用枠など）が変わったかもしれないときに呼ぶ。変わっていれば配る
let snapshot: () => unknown = () => ({});
let last = "";
export const onSnapshot = (f: () => unknown) => void (snapshot = f);
export function changed() {
  const s = JSON.stringify(snapshot());
  if (s === last) return;
  last = s;
  for (const ws of clients) ws.send(s);
}

// あなたの番のプッシュ通知：保存した 1 回の変更ぶんを 1 通にまとめる。業務外は urgent のノードだけで、止めた分は後から送らない
export function notifyTurns(working: boolean, yours: Node[]) {
  const nodes = working ? yours : yours.filter((x) => x.urgent);
  if (!nodes.length) return;
  const one = nodes.length === 1 ? nodes[0] : undefined;
  const titles = nodes.map((x) => x.title).join("、");
  deskNotifier
    .notify({ title: "あなたの番", body: one ? titles : `${nodes.length} 件：${titles}`, tag: `node-${nodes.map((x) => x.id).join("-")}`, urgency: "high", target: { kind: "todo", id: one?.id } })
    .then((r) => {
      if (!r.sent && r.note !== DROPPED) log(`[通知] あなたの番の通知が届いていない: ${r.note}`);
    })
    .catch(() => {});
}
