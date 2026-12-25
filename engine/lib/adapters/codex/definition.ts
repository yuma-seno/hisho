// Codex のエージェント定義の読み方：model・effort の検証と、起動の欄（yolo・sandbox）。
// codex には agent 別の許可 settings が無いので、agent ごとに変えられるのは、この定義の欄だけ
import type { DefReader } from "../../core/agent-types.ts";
import { partsSig } from "../../core/parts-sig.ts";
import { sha } from "../../core/util.ts";

// driver.ts が読む、起動の指定（LaunchSpec.driverConfig）
export type CodexSandbox = "read-only" | "workspace-write" | "danger-full-access";
export type CodexConfig = { yolo?: boolean; sandbox?: CodexSandbox };

// 定義の検証は起動の前に走るので、接続後の configOptions ではなくここに持つ。model が対応しない値は Codex が起動時に断る
export const EFFORTS = ["low", "medium", "high", "xhigh", "max"];
const SANDBOXES: CodexSandbox[] = ["read-only", "workspace-write", "danger-full-access"];
// model は codex の model の名前（gpt-5-codex など）。書かなければ codex の今の設定
export const MODEL_RE = /^[A-Za-z0-9._-]{1,80}$/;

const modelOf = (v: unknown) => (typeof v === "string" && MODEL_RE.test(v.trim()) ? v.trim() : undefined);
// 使える値はモデルで変わるので、ここでは形だけ見る。使えない値は実行体が断り、会話に知らせが出る
const effortOf = (v: unknown) => (typeof v === "string" && MODEL_RE.test(v.trim()) ? v.trim().toLowerCase() : undefined);
const sandboxOf = (v: unknown): CodexSandbox | undefined => (typeof v === "string" && SANDBOXES.includes(v.trim() as CodexSandbox) ? (v.trim() as CodexSandbox) : undefined);
// --dangerously-bypass-approvals-and-sandbox を渡すか。既定（書かなければ）は渡さない
const yoloOf = (v: unknown): boolean => v === true;
const configOf = (yolo: boolean, sandbox?: CodexSandbox): CodexConfig => ({ ...(yolo ? { yolo: true as const } : {}), ...(sandbox ? { sandbox } : {}) });
const sigOf = (c: CodexConfig, parts = "") => sha(JSON.stringify(c) + parts); // parts が無ければ、設定だけの印
// 渡すスキルの根は起こすときに作るので、skills/ が変わったら起こし直す
const skillsSig = (dir: string) => partsSig(dir, ["skills"]);

const configIn = (driverConfig: unknown): CodexConfig => {
  const c = (driverConfig ?? {}) as CodexConfig;
  return configOf(yoloOf(c.yolo), sandboxOf(c.sandbox));
};

export const codexDefReader: DefReader = {
  watched: [], // agent.md のほかに読み直す定義のファイルは無い
  empty: { driverConfig: configOf(false), sig: sigOf(configOf(false)) },
  secretaryDefault: {}, // model・effort を書かなければ codex の既定
  read(dir, meta) {
    const driverConfig = configOf(yoloOf(meta.yolo), sandboxOf(meta.sandbox));
    return { model: modelOf(meta.model), effort: effortOf(meta.effort), driverConfig, sig: sigOf(driverConfig, skillsSig(dir)) };
  },
  restore(dir, saved) {
    const driverConfig = configIn(saved.driverConfig);
    return { driverConfig, sig: sigOf(driverConfig, skillsSig(dir)) };
  },
  persist(c) {
    return { driverConfig: configIn(c) };
  },
};
