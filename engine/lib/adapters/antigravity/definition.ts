// Antigravity のエージェント定義の読み方：model・effort の検証と既定、起動の欄（skipPermissions）。
// agy には agent 別の許可 settings が無い（#214 の調査）ので、agent ごとに変えられるのは、この定義の欄だけ
import type { DefReader } from "../../core/agent-types.ts";
import { partsSig } from "../../core/parts-sig.ts";
import { sha } from "../../core/util.ts";

// driver.ts が読む、起動の指定（LaunchSpec.driverConfig）
export type AntigravityConfig = { skipPermissions?: boolean };

export const EFFORTS = ["low", "medium", "high", "xhigh", "max"];
// model は agy models が出す slug（gemini-4-hydrogen-high など）。書かなければ agy の今の設定
export const MODEL_RE = /^[A-Za-z0-9._-]{1,80}$/;

const modelOf = (v: unknown) => (typeof v === "string" && MODEL_RE.test(v.trim()) ? v.trim() : undefined);
// 使える値はモデルで変わるので、ここでは形だけ見る。使えない値は実行体が断り、会話に知らせが出る
const effortOf = (v: unknown) => (typeof v === "string" && MODEL_RE.test(v.trim()) ? v.trim().toLowerCase() : undefined);
// --dangerously-skip-permissions を渡すか。既定（書かなければ）は渡さない
const skipOf = (v: unknown): boolean => v === true;
const configOf = (skip: boolean): AntigravityConfig => (skip ? { skipPermissions: true } : {});
const sigOf = (c: AntigravityConfig, parts = "") => sha(JSON.stringify(c) + parts); // parts が無ければ、設定だけの印
// 渡すスキルの根は起こすときに作るので、skills/ が変わったら起こし直す
const skillsSig = (dir: string) => partsSig(dir, ["skills"]);

export const antigravityDefReader: DefReader = {
  watched: [], // agent.md のほかに読み直す定義のファイルは無い
  empty: { driverConfig: configOf(false), sig: sigOf(configOf(false)) },
  secretaryDefault: {}, // model・effort を書かなければ agy の既定（agy models の今の選択）
  read(dir, meta) {
    const driverConfig = configOf(skipOf(meta.skipPermissions));
    return { model: modelOf(meta.model), effort: effortOf(meta.effort), driverConfig, sig: sigOf(driverConfig, skillsSig(dir)) };
  },
  restore(dir, saved) {
    const driverConfig = configOf(skipOf((saved.driverConfig as AntigravityConfig | undefined)?.skipPermissions));
    return { driverConfig, sig: sigOf(driverConfig, skillsSig(dir)) };
  },
  persist(c) {
    return { driverConfig: configOf(skipOf((c as AntigravityConfig | undefined)?.skipPermissions)) };
  },
};
