// Antigravity CLI（agy）の置き場所（共通の findBinary を使う）。
import { findBinary } from "../../core/find-binary.ts";

export type AgyResult = { ok: true; path: string } | { ok: false; message: string };

const SPEC = {
  bin: "agy",
  overrideEnv: "HISHO_AGY",
  hint: "Antigravity CLI（agy）を入れる（https://antigravity.google/docs/cli/）か、環境変数 HISHO_AGY に agy の場所を渡す",
  resolveShims: false,
};

export function findAgy(env: Record<string, string | undefined> = process.env, platform: string = process.platform): AgyResult {
  const r = findBinary(SPEC, env, platform);
  return r.ok ? { ok: true, path: r.launch.path } : r;
}
