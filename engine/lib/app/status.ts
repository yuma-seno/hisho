// エージェントの状態の語（画面の一覧・トレイが読む activity）。語はここ 1 か所で決める
export type Activity = "waiting" | "busy" | "bg" | "idle" | "closed" | "queued" | "starting";
export type StatusInput = { phase: "closed" | "queued" | "starting" | "running"; busy: boolean; bg: number; cards: number };

// 許可の待ちがあれば waiting。動いていれば、作業中（busy）・裏の処理だけ（bg）・手すき（idle）。動いていなければ会話の段階（closed・queued・starting）
export function activityOf(s: StatusInput): Activity {
  if (s.cards) return "waiting";
  if (s.phase !== "running") return s.phase;
  return s.busy ? "busy" : s.bg ? "bg" : "idle";
}
