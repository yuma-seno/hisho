// 失敗したターンの原因（使用量の上限・ログイン切れ）と、成功したターンで「使えると分かった範囲」を、SDK のメッセージから読む。
// SDK の言葉（assistant.error・rate_limit_event・モデル名）から、核が使う範囲の文字（TurnCause.scope・clears）と通知の文を作るのは、この中（と turn-text.ts）だけ。
// 読む元は、assistant.error（トップのもの。parent_tool_use_id 付き＝サブエージェントのものは数えない）と、rate_limit_event の rejected（範囲と戻る時刻だけ）。
// rejected だけでは上限としない（追加の使用量で通ることがある）。形が変わって読めなくなったら、原因なし（今の動き）に戻る
import type { TurnCause } from "../../core/ports.ts";
import { AUTH_TEXT, BACK_TEXT, limitText } from "./turn-text.ts";

const LIMIT_ERRORS = new Set(["rate_limit"]);
// ログイン切れとして扱うのはこの 2 つだけ（billing_error・account_on_hold にも「ログインし直して」が出ると、することが違う）
const AUTH_ERRORS = new Set(["authentication_failed", "oauth_org_not_allowed"]);
// アカウント共通の範囲。どのモデルでも、成功すれば「使える」と分かる。unknown（範囲が分からなかった失敗）も、どの成功でも閉じる
const ACCOUNT_SCOPES = ["five_hour", "seven_day", "seven_day_overage_included", "overage", "unknown"];
const modelScope = (model: string) => `model:${model}`;
// 答えたモデルの範囲：モデルごとの週の上限（opus・sonnet）と、model:<モデル>
function scopesOfModel(model: string): string[] {
  const out: string[] = [];
  if (/opus/i.test(model)) out.push("seven_day_opus");
  if (/sonnet/i.test(model)) out.push("seven_day_sonnet");
  out.push(modelScope(model));
  return out;
}

type Rejected = { scope?: string; resetsAt?: number };

export class TurnCauseReader {
  // モデルは assistant の message.model だけから取る（<synthetic> は除く）。init の model の文字は、message.model と違いうるので範囲に使わない（閉じる側と文字がずれる）
  private model = "";
  private error = ""; // 今のターンのトップの返事に付いた assistant.error
  // CLI は rate_limit_event を、上限の状態が変わったときだけ出す。上限の間の 2 ターン目以降は来ないので、ターンごとに捨てず、会話の「今の状態」として持つ。rejected でない event が来たら消す。
  // サブエージェントの rate_limit_event も区別なく読む（本体の範囲に使われうるが、閉じるのが遅れるだけなので直さない）
  private rejected: Rejected | null = null;

  constructor(private now: () => number = Date.now) {}

  // SDK のメッセージを 1 つ読む（translate が全部流す）
  feed(m: any): void {
    if (m?.type === "assistant" && !m.parent_tool_use_id) {
      const model = m.message?.model;
      if (typeof model === "string" && model !== "<synthetic>") this.model = model;
      if (typeof m.error === "string") this.error = m.error;
    } else if (m?.type === "rate_limit_event" && m.rate_limit_info) {
      const i = m.rate_limit_info;
      if (i.status !== "rejected") this.rejected = null;
      else
        this.rejected = {
          ...(typeof i.rateLimitType === "string" ? { scope: i.rateLimitType } : {}),
          ...(typeof i.resetsAt === "number" && Number.isFinite(i.resetsAt) ? { resetsAt: i.resetsAt } : {}),
        };
    }
  }

  // result が来た：このターンの原因（失敗のとき）か、使えると分かった範囲（成功のとき）を返す。error はターンごとに捨てる（rejected・model は会話の状態として残す）
  end(ok: boolean): { cause?: TurnCause; clears?: string[]; backText?: { limit: string; auth: string } } {
    const { model, error, rejected } = this;
    this.error = "";
    if (ok) return { clears: [...ACCOUNT_SCOPES, ...(model ? scopesOfModel(model) : [])], backText: BACK_TEXT };
    if (LIMIT_ERRORS.has(error)) {
      const scope = rejected?.scope ?? (model ? modelScope(model) : undefined);
      return { cause: { kind: "limit", ...(scope ? { scope } : {}), ...(rejected?.resetsAt === undefined ? {} : { resetsAt: rejected.resetsAt }), text: limitText(scope, rejected?.resetsAt, this.now()) } };
    }
    if (AUTH_ERRORS.has(error)) return { cause: { kind: "auth", text: AUTH_TEXT } };
    return {};
  }
}
