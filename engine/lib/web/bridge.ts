// 核の出来事（CoreEvent）を、画面への送信（WebSocket のメッセージ）にする。画面に届くメッセージの形はここで決める
import type { Emitter } from "../core/events.ts";
import type { CoreEvent, PermissionCard } from "../core/ports.ts";

// 許可のカード：核は中身を text と extra で持つ。画面には、前からの形（input・truncated・lines など）で送る
export function cardWire(c: PermissionCard) {
  const { title: _t, text: _x, ...rest } = (c.extra ?? {}) as Record<string, unknown>;
  return { type: "card", tool: c.tool, title: c.title, description: c.description ?? "", ...rest, input: c.text, id: c.id, agent: c.agent, kind: "permission" };
}

export const wireOf = (e: CoreEvent): unknown | null => {
  switch (e.t) {
    case "item":
      return { type: "item", agent: e.agent, item: e.item, ...(e.index !== undefined ? { index: e.index } : {}) };
    case "queued":
      return { type: "queued", agent: e.agent, queued: e.texts };
    case "reset":
      return { type: "reset", agent: e.agent };
    case "card":
      return cardWire(e.card);
    case "resolved":
      return { type: "resolved", id: e.id };
    case "toast":
      return { type: "toast", text: e.text };
    default:
      return null; // changed・desk は、ここでは送らない（changed は一覧の配り、desk は机が直接送る）
  }
};

export function bridge(events: Emitter<CoreEvent>, io: { broadcast(m: unknown): void; changed(): void }) {
  return events.on((e) => {
    if (e.t === "changed") return io.changed();
    const w = wireOf(e);
    if (w) io.broadcast(w);
  });
}
