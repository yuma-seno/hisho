// 親から引き継いだ環境変数を外す汎用の道具。何を外すかの規則は実行体ごとに持つ（adapters の中。boot/env.ts が集める）
export type EnvRule = { drop: RegExp; keep?: RegExp }; // drop に合う名前を外す。keep に合うものは、drop に合っても残す（利用者が自分で決める変数）

export function cleanEnvBy(src: Record<string, string | undefined>, rules: EnvRule[]) {
  const env: Record<string, string> = {};
  for (const [k, v] of Object.entries(src)) {
    if (v === undefined || rules.some((r) => r.drop.test(k) && !r.keep?.test(k))) continue;
    env[k] = v;
  }
  return env;
}
