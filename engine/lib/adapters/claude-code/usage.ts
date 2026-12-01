// Claude Code の利用枠（5 時間・週・モデルごとの週）。動いている会話から取る（SDK の試験中の API）
import type { UsageWindow } from "../../core/ports.ts";

export async function readUsage(q: any): Promise<{ windows: UsageWindow[]; unavailable?: string }> {
  const r = await q.usage_EXPERIMENTAL_MAY_CHANGE_DO_NOT_RELY_ON_THIS_API_YET({ skipBehaviors: true });
  const rl = r?.rate_limits;
  if (!rl) return { windows: [], unavailable: r?.rate_limits_available === false ? "この契約では利用枠を取れない" : "利用枠を取れなかった" };
  const windows: UsageWindow[] = [];
  const add = (id: string, w: any, label?: string) => {
    if (w == null) return; // 取れなかった枠は出さない
    windows.push({ id, usedPercent: w?.utilization ?? null, resetsAt: w?.resets_at ?? null, ...(label !== undefined ? { label } : {}) });
  };
  for (const id of ["five_hour", "seven_day", "seven_day_opus", "seven_day_sonnet"]) add(id, rl[id]);
  for (const m of rl.model_scoped ?? []) add(`model:${m.display_name}`, m, m.display_name);
  return { windows };
}
