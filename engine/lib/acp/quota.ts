// ACP の quota/status・エラー情報（-32003 枠上限・認証エラー）を hisho の UsageWindow・TurnCause に変換する。
import type { TurnCause, UsageWindow } from "../core/ports.ts";

const LABELS: Record<string, { label: string; main?: boolean; minutes?: number }> = {
  five_hour: { label: "5 時間", main: true, minutes: 5 * 60 },
  seven_day: { label: "週間", main: true, minutes: 7 * 24 * 60 },
  seven_day_overage_included: { label: "週間（超過分含む）", minutes: 7 * 24 * 60 },
};

function windowMinutes(win?: string): number | undefined {
  if (!win) return undefined;
  if (win === "PT5H") return 5 * 60;
  const d = /^P(\d+)D$/.exec(win);
  if (d) return Number(d[1]) * 24 * 60;
  const h = /^PT(\d+)H$/.exec(win);
  if (h) return Number(h[1]) * 60;
  return undefined;
}

function windowId(poolId: string, meterId: string, win?: string): { id: string; label?: string; main?: boolean; minutes?: number } {
  const mId = `${poolId}:${meterId}`;
  if (meterId === "five_hour" || win === "PT5H") return { id: "five_hour", ...LABELS.five_hour };
  if (poolId.startsWith("seven_day_")) return { id: `model:${poolId.replace(/^seven_day_/, "")}`, minutes: 7 * 24 * 60 };
  if (meterId === "seven_day" || win === "P7D") return { id: "seven_day", ...LABELS.seven_day };
  if (meterId === "seven_day_overage_included") return { id: meterId, ...LABELS.seven_day_overage_included };
  return { id: mId, minutes: windowMinutes(win) };
}

export function windowsFromQuotaStatus(res: any): { windows: UsageWindow[]; unavailable?: string } {
  const pools = Array.isArray(res?.pools) ? res.pools : null;
  if (!pools) return { windows: [], unavailable: "利用枠の形を読めなかった" };
  const windows: UsageWindow[] = [];
  for (const pool of pools) {
    if (!pool || typeof pool !== "object") continue;
    const poolId = String(pool.poolId ?? "");
    const meters = Array.isArray(pool.meters) ? pool.meters : [];
    for (const m of meters) {
      if (!m || typeof m !== "object") continue;
      if (typeof m.usedPercent !== "number" || !Number.isFinite(m.usedPercent)) continue;
      const mapped = windowId(poolId, String(m.meterId ?? ""), typeof m.window === "string" ? m.window : undefined);
      const label = mapped.label ?? (pool.label && poolId.startsWith("seven_day_") ? `週間 ${String(pool.label).replace(/\s*weekly$/i, "")}` : String(m.label ?? pool.label ?? mapped.id));
      windows.push({
        id: mapped.id,
        label,
        usedPercent: m.usedPercent,
        resetsAt: typeof m.resetsAt === "string" && m.resetsAt ? m.resetsAt : null,
        ...(mapped.main ? { main: true } : {}),
        ...(mapped.minutes ? { windowMinutes: mapped.minutes } : {}),
      });
    }
  }
  if (!windows.length) {
    const msg = pools.find((p: any) => typeof p?.description === "string" && p.description)?.description;
    return { windows: [], unavailable: msg ? String(msg) : "利用枠のデータがまだ無い" };
  }
  return { windows };
}

export function parseAcpTurnError(err: any, runtimeLabel: string, now = Date.now()): { interrupted: boolean; message: string; cause?: TurnCause } {
  const code = typeof err?.code === "number" ? err.code : undefined;
  const msg = String(err?.message ?? err ?? "ターン異常終了").replace(/\s+/g, " ").trim();
  const data = err?.data;

  if (code === -32800 || /\b(cancel(?:led|ed)?|aborted|interrupt(?:ed)?)\b/i.test(msg)) {
    return { interrupted: true, message: msg.slice(0, 160) };
  }

  const errKind = typeof data?.errorKind === "string" ? data.errorKind : "";
  if (code === -32003 || errKind === "rate_limit" || /quota exceeded|rate limit/i.test(msg)) {
    const rl = data?.rateLimit;
    const scope = typeof rl?.rateLimitType === "string" ? rl.rateLimitType : "unknown";
    const resetsAt = typeof rl?.resetsAt === "number" && Number.isFinite(rl.resetsAt) ? rl.resetsAt : undefined;
    const waitMin = resetsAt !== undefined ? Math.max(1, Math.ceil((resetsAt * 1000 - now) / 60_000)) : undefined;
    return {
      interrupted: false,
      message: msg.slice(0, 160),
      cause: {
        kind: "limit",
        scope,
        ...(resetsAt !== undefined ? { resetsAt } : {}),
        text: `[異常] ${runtimeLabel} の利用上限に達した${waitMin ? `（あと約 ${waitMin} 分で戻る見込み）` : ""}。枠が戻るか別の実行体を使う`,
      },
    };
  }

  if (errKind === "authentication_failed" || errKind === "oauth_org_not_allowed" || /\b(run \/login|not logged in|authentication failed|login expired|unauthorized)\b/i.test(msg)) {
    return {
      interrupted: false,
      message: msg.slice(0, 160),
      cause: {
        kind: "auth",
        text: `[異常] ${runtimeLabel} のログインが切れている。端末でサインインし直す`,
      },
    };
  }

  return { interrupted: false, message: msg.slice(0, 160) };
}
