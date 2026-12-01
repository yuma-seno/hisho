// サーバーの組み立ての、試験で守る部分：起動の最後に始めるもの（wireAfterReady）と、エージェントをしまったときの後始末（onAgentRemoved）。
// server.ts は重いので、呼ぶものを差し込める形でここに分けてある（試験は呼びを記録する偽物を渡す）。
export type WireIo = {
  startArchivePatrol(): { stop(): void }; // 保存庫の見回り（新着の子・受信機の親）
  startRemindPatrol(): void; // リマインドの見回り
  every(fn: () => void, ms: number): void;
  poll(): void; // 止める・休む・入れ替えの頼みを見る
  updateTick(): void;
  releaseTick(): void; // 新しい版の Release の確かめ（中で 24 時間に 1 回に絞る）
  refreshUsage(): void;
  claudeTick(): void; // Claude Code の有無の見回り（無いあいだ [異常]。見つかったら、持っていた配達を起こす）
  updateMs: number;
};

// 起動の最後（SERVER_READY を書いたあと）に始めるもの。入れ替えで古いサーバーが先に止まっているので、見回りは重ならない。返すのは shutdown で止めるもの
export function wireAfterReady(io: WireIo): { stop(): void } {
  const patrol = io.startArchivePatrol();
  io.every(io.poll, 1500);
  io.startRemindPatrol();
  io.every(io.updateTick, io.updateMs);
  io.every(io.releaseTick, io.updateMs);
  io.every(io.refreshUsage, 60_000);
  io.every(io.claudeTick, 60_000);
  return patrol;
}

// しまったエージェント宛てのリマインドも消す（鳴っていなかったものは秘書にも 1 回知らせる。tell は秘書へ）
export function onAgentRemoved(name: string, io: { dropForRetired(name: string, tell: (text: string) => void): void; tell(text: string): void }): void {
  io.dropForRetired(name, io.tell);
}
