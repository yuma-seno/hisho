// 実行体ごとの状況（秘書にだけ渡す道具 runtime_status の材料）：使えるかと、今日・直近 1 時間の利用料。
// 使えるかの判定（boot/executables.ts の findExecutables）は、層の決まりで app から読めないので、組み立て（boot/wire.ts）から差し込んでもらう。
// 金額は出さない（spend.ts の方針どおり、トークン数と割合だけ）
import type { RuntimeReport } from "../core/ports.ts";
import { lastLimits, spendByRuntime } from "./spend.ts";

// 判定口の返り（boot/executables.ts の Executable と同じ形。app から boot を読めないので、形だけここに書く）
export type Found = { id: string; label: string; ok: boolean; message?: string };

let find: (() => Found[]) | null = null;
export const setExecutableFinder = (f: () => Found[]) => void (find = f);

export function runtimeReport(now = new Date()): RuntimeReport {
  if (!find) throw new Error("実行体の判定口が組み込まれていない（boot/wire.ts の setExecutableFinder が要る）");
  const used = new Map(spendByRuntime(now).map((u) => [u.runtime, u]));
  const zero = () => ({ input: 0, output: 0, cacheRead: 0, cacheWrite: 0 });
  const rows = find().map((e) => {
    const u = used.get(e.id);
    return { id: e.id, label: e.label, ok: e.ok, message: e.message, day: u?.day ?? zero(), hour: u?.hour ?? zero() };
  });
  return { rows, limits: lastLimits() };
}
