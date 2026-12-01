// タスクトレイのメニューの中身（純粋：読み込みで何も起きず、ファイル・プロセスに触らない）。tray.ts（頼みを受ける）と tray-systray.ts（systray2 に出す）が使う。
// 状態の行の下に、エージェントを「● 秘書（作業中）」のように押せない行で並べる。
import type { Badge } from "./icon.ts";

export type Phase = "starting" | "running" | "restarting" | "paused" | "crashed";
export type Agent = { name: string; label: string; activity: string; lastTs?: string; tasks?: number }; // tasks：裏の処理の数
// エージェントの行の並び：画面（public/js/state.js の agentsInOrder）と同じ。秘書を名前で上に固定し（この順）、
// 残りは最後に会話が動いた時刻の新しい順（まだ動いていないものは最後に、名前の順）
export const PINNED = ["secretary"];
export const byLastActive = (list: Agent[]) => [
  ...PINNED.flatMap((n) => list.filter((a) => a.name === n)),
  ...list.filter((a) => !PINNED.includes(a.name)).sort((a, b) => (b.lastTs ?? "").localeCompare(a.lastTs ?? "") || a.name.localeCompare(b.name)),
];
// メニューの項目（menuOf が作り、startSystray が systray2 の項目に写す）。pinned は上に固定するエージェントの行
export type MenuItem = { id?: string; label?: string; disabled?: boolean; sep?: boolean; pinned?: boolean };

export const BADGE: Record<Phase, Badge> = { starting: "restarting", running: "running", restarting: "restarting", paused: "paused", crashed: "crashed" };
export const stopped = (p: Phase) => p === "paused" || p === "crashed";

// 稼働時間（「2 時間 14 分」「14 分」「1 分未満」）
export function uptime(ms: number) {
  const m = Math.floor(ms / 60_000);
  return m < 1 ? "1 分未満" : m < 60 ? `${m} 分` : `${Math.floor(m / 60)} 時間 ${m % 60} 分`;
}
export const PHASE_LABEL: Record<Phase, string> = { running: "動作中", starting: "起動中", restarting: "起こし直し中", paused: "一時停止中", crashed: "落ちています" };
export const statusLine = (phase: Phase, since: number, now = Date.now()) => (phase === "running" ? `● 動作中（稼働 ${uptime(now - since)}）` : PHASE_LABEL[phase]);

// エージェントの状態（画面の /api/sessions の activity）。止まっている間は全員「休止」（会話も止まっているため）
const ACTIVITY: Record<string, [string, string]> = {
  busy: ["●", "作業中"],
  bg: ["◎", "裏で処理中"],
  starting: ["●", "作業中"],
  waiting: ["◆", "返事待ち"],
  idle: ["○", "待機中"],
  queued: ["○", "待機中"],
  closed: ["－", "休止"],
};
// 「● 秘書（作業中）」：記号で見分け、後ろの文字で読み分ける。裏の処理（画面の見出しの下の一覧）があれば件数を添える
// （「◎ 秘書（裏で処理中・1 件）」「● pm（作業中・裏 2 件）」）。中身の説明は画面で見る（メニューを長くしないため）
export const agentRow = (a: Agent, up: boolean) => {
  const known = up && ACTIVITY[a.activity];
  const [mark, word] = known || ACTIVITY.closed;
  const n = known ? (a.tasks ?? 0) : 0;
  const more = n ? (a.activity === "bg" ? `・${n} 件` : `・裏 ${n} 件`) : "";
  return `${mark} ${a.label || a.name}（${word}${more}）`;
};

// 標準のメニュー。状態の行の下に、エージェントごとの状態を押せない行で並べる（「● 秘書（作業中）」）。
// サーバーが止まっている間は、画面を開くものは押せない（開いても読めないため）
export function menuOf(phase: Phase, since: number, agents: Agent[], now = Date.now()): MenuItem[] {
  const up = phase === "running";
  const row = (a: Agent): MenuItem => ({ label: agentRow(a, up), disabled: true, ...(PINNED.includes(a.name) ? { pinned: true } : {}) });
  const pin = agents.filter((a) => PINNED.includes(a.name)).map(row);
  const rest = agents.filter((a) => !PINNED.includes(a.name)).map(row);
  const rows = [...pin, ...(pin.length && rest.length ? [{ sep: true }] : []), ...rest];
  return [
    { label: statusLine(phase, since, now), disabled: true },
    { sep: true },
    ...rows,
    ...(rows.length ? [{ sep: true }] : []),
    { id: "open", label: "画面を開く", disabled: !up },
    { id: "log", label: "ログを開く" },
    { id: "folder", label: "ワークスペースのフォルダを開く" },
    { sep: true },
    stopped(phase) ? { id: "resume", label: "再開" } : { id: "pause", label: "一時停止" },
    { id: "restart", label: "起こし直す" },
    { id: "quit", label: "終了" },
  ];
}

