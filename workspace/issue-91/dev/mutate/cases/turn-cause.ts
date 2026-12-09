// 使用量の上限・ログイン切れの通知（V1）の変異試験。原因の読み取り・状態の持ち方・戻る時刻と文・key の範囲・成功で閉じる・中断で何もしない・業務外で鳴らさない、を壊すと試験が落ちるか
//   bun dev/mutate/mutate.ts dev/mutate/cases/turn-cause.ts
import { join, resolve } from "node:path";

const R = "engine/lib/adapters/claude-code/turn-cause.ts";
const X = "engine/lib/adapters/claude-code/turn-text.ts";
const D = "engine/lib/adapters/claude-code/driver.ts";
const A = "engine/lib/app/turn-alert.ts";
const AL = "engine/lib/app/alerts.ts";
const AI = "engine/lib/boot/alerts-instance.ts";
const C = "engine/lib/core/delivery.ts";
const S = "engine/lib/app/session.ts";
const V = "engine/lib/boot/server.ts";
const m = (file: string, label: string, from: string, to: string) => ({ file, label, from, to });
const T = (w: string, f: string) => ({ name: f, cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, `test/${f}`] });

export default {
  src: resolve(import.meta.dir, "../../.."),
  copy: ["engine", "base", "install", "package.json", "bunfig.toml"],
  tests: (w: string) => [T(w, "turn-cause.test.ts"), T(w, "delivery.test.ts"), T(w, "session.test.ts")],
  killMs: 90000,
  mutations: [
    // 原因の読み取り
    m(R, "読み取り：assistant.error を読まない", `if (typeof m.error === "string") this.error = m.error;`, ``),
    m(R, "読み取り：サブエージェント（parent_tool_use_id 付き）の error も数える", `m?.type === "assistant" && !m.parent_tool_use_id`, `m?.type === "assistant"`),
    m(R, "読み取り：rejected だけでも上限の原因にする", `if (LIMIT_ERRORS.has(error)) {`, `if (LIMIT_ERRORS.has(error) || rejected) {`),
    m(R, "読み取り：billing_error もログイン切れにする", `new Set(["authentication_failed", "oauth_org_not_allowed"])`, `new Set(["authentication_failed", "oauth_org_not_allowed", "billing_error"])`),
    m(R, "読み取り：account_on_hold もログイン切れにする", `new Set(["authentication_failed", "oauth_org_not_allowed"])`, `new Set(["authentication_failed", "oauth_org_not_allowed", "account_on_hold"])`),
    m(R, "読み取り：oauth_org_not_allowed をログイン切れにしない", `new Set(["authentication_failed", "oauth_org_not_allowed"])`, `new Set(["authentication_failed"])`),
    m(R, "読み取り：rejected でない rate_limit_event（allowed_warning など）の範囲・時刻も取る", `if (i.status !== "rejected") this.rejected = null;\n      else\n`, ``),
    m(R, "読み取り：範囲が返らないとき答えたモデルの範囲にしない", `rejected?.scope ?? (model ? modelScope(model) : undefined)`, `rejected?.scope`),
    m(R, "読み取り：ターンの終わりに error を捨てない", `    this.error = "";\n`, ``),
    // 状態の持ち方（rejected は会話の状態。CLI は変わったときだけ event を出す）
    m(R, "状態：end で rejected を捨てる（2 ターン目に別の key が出る）", `    this.error = "";\n    if (ok)`, `    this.error = "";\n    this.rejected = null;\n    if (ok)`),
    m(R, "状態：allowed の event が来ても rejected を残す", `if (i.status !== "rejected") this.rejected = null;`, `if (i.status !== "rejected") void 0;`),
    m(R, "状態：init の model の文字を範囲に使う", `    if (m?.type === "assistant" && !m.parent_tool_use_id) {`, `    if (m?.type === "system" && m.subtype === "init" && typeof m.model === "string") this.model = m.model;\n    if (m?.type === "assistant" && !m.parent_tool_use_id) {`),
    m(R, "状態：<synthetic> も答えたモデルに数える", `typeof model === "string" && model !== "<synthetic>"`, `typeof model === "string"`),
    // resetsAt の受け渡し
    m(R, "resetsAt：rate_limit_event から取らない", `...(typeof i.resetsAt === "number" && Number.isFinite(i.resetsAt) ? { resetsAt: i.resetsAt } : {}),`, ``),
    m(R, "resetsAt：文に渡さない", `limitText(scope, rejected?.resetsAt, this.now())`, `limitText(scope, undefined, this.now())`),
    m(R, "resetsAt：原因（quiet の期限）に載せない", `...(rejected?.resetsAt === undefined ? {} : { resetsAt: rejected.resetsAt }),`, ``),
    // 文・戻る時刻（実行体の側）
    m(X, "文：時刻を付けない", `return typeof resetsAt === "number" && Number.isFinite(resetsAt) ?`, `return false ?`),
    m(X, "文：この PC の時刻でなく UTC で HH:MM にする", `const hm = \`\${pad(d.getHours())}:\${pad(d.getMinutes())}\`;`, `const hm = \`\${pad(d.getUTCHours())}:\${pad(d.getUTCMinutes())}\`;`),
    m(X, "文：今日でなくても日付を付けない", `return today ? hm :`, `return true ? hm :`),
    m(X, "文：日付を 0 埋めする", `\${d.getMonth() + 1}/\${d.getDate()} \${hm}`, `\${pad(d.getMonth() + 1)}/\${pad(d.getDate())} \${hm}`),
    m(X, "文：「今日」を日でだけ見る（月が違っても同じ日なら時刻だけ）", `const today = d.getFullYear() === t.getFullYear() && d.getMonth() === t.getMonth() && d.getDate() === t.getDate();`, `const today = d.getDate() === t.getDate();`),
    m(X, "文：モデルごとの上限にモデル名を添えない", `const name = modelName(scope);`, `const name = "";`),
    m(X, "文：直ったときの文（上限）を変える", `limit: "Claude の使用量の上限が解けました"`, `limit: "Claude の使用量の上限です"`),
    m(X, "文：ログイン切れの文を変える", `PC で claude を開いてログインし直してください`, `ログインし直してください`),
    // 成功で使えると分かった範囲（閉じる範囲）
    m(R, "clears：sonnet の成功でも opus の範囲を閉じる（全部の範囲を閉じる）", `if (/opus/i.test(model)) out.push("seven_day_opus");`, `out.push("seven_day_opus");`),
    m(R, "clears：答えたモデルの範囲（model:<モデル>）を入れない", `  out.push(modelScope(model));\n`, ``),
    m(R, "clears：共通の範囲（five_hour など）を入れない", `if (ok) return { clears: [...ACCOUNT_SCOPES, ...(model ? scopesOfModel(model) : [])], backText: BACK_TEXT };`, `if (ok) return { clears: model ? scopesOfModel(model) : [], backText: BACK_TEXT };`),
    m(R, "clears：unknown（範囲が分からなかった失敗）を閉じない", `"overage", "unknown"]`, `"overage"]`),
    m(R, "clears：[直った] の文を渡さない", `, backText: BACK_TEXT };`, ` };`),
    m(D, "driver：成功のターンに clears を渡さない", `...(why.clears ? { clears: why.clears } : {}),`, ``),
    m(D, "driver：成功のターンに [直った] の文を渡さない", `, ...(why.backText ? { backText: why.backText } : {})`, ``),
    m(D, "driver：失敗のターンに cause を渡さない", `...(why.cause ? { cause: why.cause } : {}),`, ``),
    m(D, "driver：メッセージを原因の読み取りに流さない", `    this.causes.feed(m);\n`, ``),
    // key の範囲
    m(A, "key：範囲を混ぜない（すべての上限が 1 つの key になる）", `\`\${runtime}:limit:\${scope ?? UNKNOWN}\``, `\`\${runtime}:limit\``),
    m(A, "key：上げるときに範囲を渡さない", `alerts.raise(limitKey(runtime, e.cause.scope), e.cause.text`, `alerts.raise(limitKey(runtime), e.cause.text`),
    m(C, "key：エージェント名を混ぜて渡す", `env.onTurnCause?.(this.driver.id, e);`, `env.onTurnCause?.(this.driver.id + this.agent, e);`),
    // 成功で閉じる・中断で何もしない
    m(A, "閉じる：成功で clears の範囲を閉じない", `for (const scope of e.clears ?? [])`, `for (const scope of [] as string[])`),
    m(A, "閉じる：成功でログイン切れを閉じない", `    alerts.resolve(authKey(runtime), e.backText?.auth);`, `    void e.backText;`),
    m(A, "中断：中断のターンにも原因があれば上げる", `if (e.interrupted || !e.cause) return;`, `if (!e.cause) return;`),
    m(A, "原因なし：失敗なら何でも上げる（原因が無ければログイン切れ扱い）", `if (e.interrupted || !e.cause) return;`, `if (e.interrupted) return;\n    if (!e.cause) return void alerts.raise(authKey(runtime), "x");`),
    // 業務外は上限で鳴らさない（ログイン切れは鳴らす）
    m(A, "業務外：上限の [異常] に静かにする指定を付けない", `e.cause.text, { quietOffHours: true, quiet:`, `e.cause.text, { quiet:`),
    m(A, "業務外：上限の [直った] に静かにする指定を付けない", `e.backText?.limit, { quietOffHours: true, quiet }`, `e.backText?.limit`),
    // quiet：同じ上限の間は、解けて上げ直しても・範囲が変わっても、鳴るのは最初の 1 回だけ
    m(A, "quiet：範囲が変わるたびに別の事象として鳴らす", `quiet: { ...quiet, until:`, `quiet: { group: limitKey(runtime, e.cause.scope), until:`),
    m(A, "quiet：戻る時刻を期限に渡さない（既定の 5 時間にする）", `until: quietUntil(e.cause.resetsAt, alerts.now())`, `until: quietUntil(undefined, alerts.now())`),
    m(A, "quiet：[直った] は quiet の間も鳴らす", `, { quietOffHours: true, quiet })`, `, { quietOffHours: true })`),
    m(AL, "quiet：quiet の間も上げ直しを鳴らす", `tell("[異常]", key, msg, "high", o, !!was);`, `tell("[異常]", key, msg, "high", o, false);`),
    m(AL, "quiet：quiet の間も [直った] を鳴らす", `tell("[直った]", key, msg ?? was.msg, "normal", o, silenced);`, `tell("[直った]", key, msg ?? was.msg, "normal", o, false);`),
    m(AL, "quiet：期限の過ぎた控えを捨てない（二度と鳴らない）", `Date.parse(r.until) > d.now()`, `Date.parse(r.until) > 0`),
    m(AL, "quiet：解けたあとに quiet の期限を残さない", `const note: Quiet[] = o?.quiet && iso ? [{ quiet: o.quiet.group, until: iso }] : [];`, `const note: Quiet[] = [];`),
    m(A, "業務外：ログイン切れも静かにする", `else alerts.raise(authKey(runtime), e.cause.text);`, `else alerts.raise(authKey(runtime), e.cause.text, { quietOffHours: true });`),
    m(AL, "業務外：静かにする指定を見ない", `    if (o?.quietOffHours && d.working && !d.working()) return;\n`, ``),
    m(AL, "業務外：業務中のときに止める（向きが逆）", `if (o?.quietOffHours && d.working && !d.working()) return;`, `if (o?.quietOffHours && d.working && d.working()) return;`),
    m(AL, "業務外：秘書への知らせまで止める", `    d.notify(text);\n    if (o?.quietOffHours && d.working && !d.working()) return;`, `    if (o?.quietOffHours && d.working && !d.working()) return;\n    d.notify(text);`),
    m(AI, "業務外：本物の alerts が業務中・業務外を見ない", `  working: () => work().on,`, ``),
    // つなぎ
    m(C, "つなぎ：ターンの終わりに知らせ口を呼ばない", `env.onTurnCause?.(this.driver.id, e);`, `void 0;`),
    m(C, "つなぎ：知らせ口の例外を握りつぶさない", `        } catch (x) {\n          env.log(`, `        } catch (x) {\n          throw x;\n          env.log(`),
    m(S, "つなぎ：session の知らせ口を差し込んだ関数につながない", `onTurnCause: (rt, e) => onTurnCause?.(rt, e),`, `onTurnCause: undefined,`),
    m(V, "つなぎ：サーバーが alerts を差し込まない", `  setTurnCause(turnCauseHandler(alerts));`, `  void turnCauseHandler;`),
  ],
};
