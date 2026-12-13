// Claude Code の利用枠（5 時間・週・モデルごとの週）。動いている会話から取る（SDK の試験中の API）
// 画面は label をそのまま行の名前にするので、ここで表示名を付ける。main は一覧の下の小さな箱にも出す枠
import type { UsageWindow } from "../../core/ports.ts";

const LABELS: Record<string, { label: string; main?: boolean }> = {
  five_hour: { label: "5 時間", main: true },
  seven_day: { label: "週間", main: true },
  seven_day_opus: { label: "週間 Opus" },
  seven_day_sonnet: { label: "週間 Sonnet" },
};

export async function readUsage(q: any): Promise<{ windows: UsageWindow[]; unavailable?: string }> {
  const r = await q.usage_EXPERIMENTAL_MAY_CHANGE_DO_NOT_RELY_ON_THIS_API_YET({ skipBehaviors: true });
  const rl = r?.rate_limits;
  if (!rl) return { windows: [], unavailable: r?.rate_limits_available === false ? "この契約では利用枠を取れない" : "利用枠を取れなかった" };
  const windows: UsageWindow[] = [];
  const add = (id: string, w: any, label: string, main?: boolean) => {
    if (w == null) return; // 取れなかった枠は出さない
    windows.push({ id, label, usedPercent: w?.utilization ?? null, resetsAt: w?.resets_at ?? null, ...(main ? { main } : {}) });
  };
  for (const [id, x] of Object.entries(LABELS)) add(id, rl[id], x.label, x.main);
  for (const m of rl.model_scoped ?? []) add(`model:${m.display_name}`, m, `週間 ${m.display_name}`);
  return { windows };
}
