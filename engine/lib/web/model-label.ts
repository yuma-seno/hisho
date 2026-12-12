// 画面に出すモデルの名前は、そのエージェントの実行体が決める（画面は実行体のモデル名の作りを知らない）。実行体が名前を付けなければ、ID のまま出す
import type { RuntimeDriver } from "../core/ports.ts";
import type { Task } from "../core/delivery.ts";

type Namer = Pick<RuntimeDriver, "modelLabel" | "effortLabel"> | undefined;

export const modelLabelOf = (drv: Namer, model: string): string => (model ? drv?.modelLabel?.(model) ?? model : "");

// 努力の度合いも同じ（実行体が名前を付けなければ値のまま。空は空）
export const effortLabelOf = (drv: Namer, effort: string): string => (effort ? drv?.effortLabel?.(effort) ?? effort : "");

// 画面に出す処理のうち、モデルのあるもの（使い捨ての子＝spawn）に、画面に出すモデルの名前を添える
export const taskWire = (drv: Namer, t: Task) => (t.model ? { ...t, modelLabel: modelLabelOf(drv, t.model) } : t);
