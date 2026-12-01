// 開いている画面への送信
import type { ServerWebSocket } from "bun";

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
