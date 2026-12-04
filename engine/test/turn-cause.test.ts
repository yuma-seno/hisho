// 失敗したターンの原因の読み取り（adapters/claude-code/turn-cause.ts）・通知の文（turn-text.ts）と、[異常]・[直った] へのつなぎ（app/turn-alert.ts）の試験。
// 関数を直接呼ぶ（Claude Code・時計・画面に頼らない）。SDK のメッセージの形は、SDK の型（SDKRateLimitInfo など）に合わせてある
import "./preload.ts";
import { describe, expect, test } from "bun:test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { TurnCauseReader } from "../lib/adapters/claude-code/turn-cause.ts";
import { AUTH_TEXT, BACK_TEXT, limitText, resetAt } from "../lib/adapters/claude-code/turn-text.ts";
import { createAlerts, readAlerts } from "../lib/app/alerts.ts";
import { authKey, limitKey, turnCauseHandler } from "../lib/app/turn-alert.ts";
import type { RuntimeEvent } from "../lib/core/ports.ts";

// ---------------- SDK のメッセージ ----------------
const init = (model = "claude-opus-5-5") => ({ type: "system", subtype: "init", model });
const asst = (o: { error?: string; model?: string; sub?: boolean } = {}) => ({
  type: "assistant",
  parent_tool_use_id: o.sub ? "toolu_1" : null,
  message: { model: o.model ?? "<synthetic>", content: [] },
  ...(o.error ? { error: o.error } : {}),
});
const rl = (status: string, rateLimitType?: string, resetsAt?: number) => ({ type: "rate_limit_event", rate_limit_info: { status, ...(rateLimitType ? { rateLimitType } : {}), ...(resetsAt !== undefined ? { resetsAt } : {}) } });
const NOW = new Date(2030, 0, 15, 8, 0, 0).getTime(); // 固定の「今」（この PC の 2030/1/15 8:00）
const epoch = (mo: number, d: number, h: number, mi = 0) => new Date(2030, mo - 1, d, h, mi, 0).getTime() / 1000; // この PC の時刻のエポック秒
const reader = () => new TurnCauseReader(() => NOW);
// 1 ターン分を流して、result の読み取りを返す
function turn(r: TurnCauseReader, msgs: unknown[], ok: boolean) {
  for (const m of msgs) r.feed(m);
  return r.end(ok);
}

describe("原因の読み取り（TurnCauseReader）", () => {
  test("assistant.error: rate_limit と rate_limit_event（rejected）→ 失敗のターンに、上限・範囲・文（モデル名・戻る時刻つき）が付く", () => {
    const r = reader();
    expect(turn(r, [init(), asst({ error: "rate_limit" }), rl("rejected", "seven_day_opus", epoch(1, 15, 12))], false)).toEqual({
      cause: { kind: "limit", scope: "seven_day_opus", resetsAt: epoch(1, 15, 12), text: "Claude の使用量の上限です（Opus）。12:00 ごろ戻ります" }, // resetsAt は quiet の期限に使う（エポック秒のまま渡す）
    });
  });

  test("範囲が返らないときは、答えていたモデル（assistant の message.model）の範囲。init の model は範囲に使わない。<synthetic> は答えたモデルに数えない", () => {
    const r = reader();
    expect(turn(r, [init("claude-sonnet-5"), asst({ model: "claude-haiku-5" }), asst({ error: "rate_limit" })], false)).toEqual({
      cause: { kind: "limit", scope: "model:claude-haiku-5", text: "Claude の使用量の上限です（Haiku）" },
    });
  });

  test("モデルが分からないとき（init の model だけ）は範囲なし（unknown 扱い）。文はモデル名も時刻も付けない", () => {
    expect(turn(reader(), [init("claude-opus-5-5"), asst({ error: "rate_limit" })], false)).toEqual({ cause: { kind: "limit", text: "Claude の使用量の上限です" } });
  });

  test("サブエージェント（parent_tool_use_id 付き）の assistant.error だけでは、原因を付けない", () => {
    const r = reader();
    expect(turn(r, [init(), asst({ error: "rate_limit", sub: true }), asst({ error: "authentication_failed", sub: true })], false)).toEqual({});
  });

  test("rate_limit_event の rejected だけ（assistant.error なし）では、失敗にも原因を付けない。成功したターンにも付かない", () => {
    const r = reader();
    expect(turn(r, [init(), rl("rejected", "five_hour", 1893456000)], false)).toEqual({});
    const out = turn(r, [rl("rejected", "five_hour", 1893456000)], true);
    expect(out.cause).toBeUndefined();
  });

  test("rejected でない rate_limit_event（allowed_warning）の範囲・時刻は取らない", () => {
    const r = reader();
    expect(turn(r, [asst({ model: "claude-opus-5-5" }), rl("allowed_warning", "seven_day", 1893456000), asst({ error: "rate_limit" })], false)).toEqual({
      cause: { kind: "limit", scope: "model:claude-opus-5-5", text: "Claude の使用量の上限です（Opus）" },
    });
  });

  test("ログイン切れは authentication_failed と oauth_org_not_allowed だけ。billing_error・account_on_hold・overloaded などは原因なし", () => {
    for (const e of ["authentication_failed", "oauth_org_not_allowed"]) expect(turn(reader(), [asst({ error: e })], false)).toEqual({ cause: { kind: "auth", text: AUTH_TEXT } });
    for (const e of ["billing_error", "account_on_hold", "overloaded", "server_error", "invalid_request", "unknown"]) expect(turn(reader(), [asst({ error: e })], false)).toEqual({});
  });

  test("成功したターンは、使えると分かった範囲（共通 4 つ＋unknown＋答えたモデルのもの）と [直った] の文を返す。モデルごとに別（opus は sonnet の範囲を含まない）", () => {
    const common = ["five_hour", "seven_day", "seven_day_overage_included", "overage", "unknown"];
    expect(turn(reader(), [asst({ model: "claude-opus-5-5" })], true)).toEqual({ clears: [...common, "seven_day_opus", "model:claude-opus-5-5"], backText: BACK_TEXT });
    expect(turn(reader(), [asst({ model: "claude-sonnet-5" })], true).clears).toEqual([...common, "seven_day_sonnet", "model:claude-sonnet-5"]);
    expect(turn(reader(), [asst({ model: "claude-haiku-5" })], true).clears).toEqual([...common, "model:claude-haiku-5"]);
    expect(turn(reader(), [init("claude-opus-5-5")], true).clears).toEqual(common); // モデルが分からなければ共通だけ（init の文字は使わない）
  });

  test("error はターンごとに捨てる（次のターンに前の error が残らない）", () => {
    const r = reader();
    turn(r, [asst({ error: "rate_limit" })], false);
    expect(turn(r, [], false)).toEqual({});
  });

  test("上限の間、2 ターン目以降は rate_limit_event が来ない：rejected は会話の状態として残り、同じ範囲・戻る時刻になる。allowed の event で消える", () => {
    const r = reader();
    const want = { cause: { kind: "limit", scope: "seven_day_opus", resetsAt: epoch(1, 15, 12), text: "Claude の使用量の上限です（Opus）。12:00 ごろ戻ります" } };
    expect(turn(r, [asst({ model: "claude-opus-5-5" }), asst({ error: "rate_limit" }), rl("rejected", "seven_day_opus", epoch(1, 15, 12))], false)).toEqual(want);
    expect(turn(r, [asst({ error: "rate_limit" })], false)).toEqual(want); // event なし
    expect(turn(r, [asst({ error: "rate_limit" })], false)).toEqual(want);
    turn(r, [rl("allowed", "seven_day_opus", epoch(1, 15, 12))], true); // 解けた
    expect(turn(r, [asst({ error: "rate_limit" })], false)).toEqual({ cause: { kind: "limit", scope: "model:claude-opus-5-5", text: "Claude の使用量の上限です（Opus）" } });
  });
});

describe("通知の文と戻る時刻（turn-text.ts）", () => {
  test("戻る時刻：今日なら HH:MM、今日でなければ「月/日 HH:MM」（月・日は 0 埋めなし）", () => {
    expect(resetAt(epoch(1, 15, 12), NOW)).toBe("12:00");
    expect(resetAt(epoch(1, 15, 7, 5), NOW)).toBe("07:05");
    expect(resetAt(epoch(1, 16, 0, 0), NOW)).toBe("1/16 00:00"); // 日付が変わった
    expect(resetAt(epoch(2, 3, 12), NOW)).toBe("2/3 12:00");
    expect(resetAt(epoch(2, 15, 12), NOW)).toBe("2/15 12:00"); // 月だけ違う（日は同じ）
    expect(resetAt(epoch(12, 3, 9, 30), NOW)).toBe("12/3 09:30");
  });
  test("上限の文：モデルごとの上限は常にモデル名を添える（opus・sonnet・model:<モデル>）。共通の範囲・範囲なしには添えない。時刻は resetsAt が返ったときだけ", () => {
    const at = epoch(1, 15, 12);
    expect(limitText("seven_day_opus", at, NOW)).toBe("Claude の使用量の上限です（Opus）。12:00 ごろ戻ります");
    expect(limitText("seven_day_sonnet", at, NOW)).toBe("Claude の使用量の上限です（Sonnet）。12:00 ごろ戻ります");
    expect(limitText("model:claude-haiku-5", undefined, NOW)).toBe("Claude の使用量の上限です（Haiku）");
    expect(limitText("five_hour", at, NOW)).toBe("Claude の使用量の上限です。12:00 ごろ戻ります");
    expect(limitText("seven_day", epoch(12, 3, 12), NOW)).toBe("Claude の使用量の上限です。12/3 12:00 ごろ戻ります");
    expect(limitText(undefined, undefined, NOW)).toBe("Claude の使用量の上限です");
  });
  test("戻る時刻は、この PC の時刻（タイムゾーン）で出す。日本時間に決め打たない・UTC のままにしない（bun test は既定で UTC なので、TZ を指定して確かめる）", () => {
    const before = process.env.TZ;
    try {
      const at = Date.UTC(2030, 0, 15, 3, 0, 0) / 1000; // 03:00 UTC
      const now = Date.UTC(2030, 0, 15, 1, 0, 0);
      process.env.TZ = "Asia/Tokyo";
      expect(resetAt(at, now)).toBe("12:00");
      process.env.TZ = "America/New_York";
      expect(resetAt(at, now)).toBe("22:00");
    } finally {
      if (before === undefined) delete process.env.TZ;
      else process.env.TZ = before;
    }
  });
  test("決まった文：ログイン切れ・直ったとき", () => {
    expect(AUTH_TEXT).toBe("Claude のログインが切れています。PC で claude を開いてログインし直してください");
    expect(BACK_TEXT).toEqual({ limit: "Claude の使用量の上限が解けました", auth: "Claude にログインできるようになりました" });
  });
});

// ---------------- つなぎ ----------------
const FIVE_HOURS = 5 * 60 * 60 * 1000;
function setup() {
  const pushes: { title: string; body: string; tag: string }[] = [];
  const told: string[] = [];
  const logs: string[] = [];
  const dir = mkdtempSync(join(tmpdir(), "aw-turn-alert-"));
  const state = { working: true, now: NOW }; // 時計は手で進める（quiet の期限を跨ぐ）
  const file = join(dir, "alerts.json");
  const alerts = createAlerts({ file, notify: (b) => void told.push(b), push: (n) => void pushes.push(n), now: () => state.now, working: () => state.working, log: (s) => void logs.push(s) });
  const handle = turnCauseHandler(alerts);
  const heads = () => pushes.map((p) => p.title);
  return { alerts, handle, pushes, heads, told, logs, state, file };
}
type End = Extract<RuntimeEvent, { t: "turnEnd" }>;
const fail = (cause?: End["cause"], o: Partial<End> = {}): End => ({ t: "turnEnd", ok: false, message: "API エラー", ...(cause ? { cause } : {}), ...o });
const okEnd = (clears?: string[]): End => ({ t: "turnEnd", ok: true, ...(clears ? { clears, backText: BACK_TEXT } : {}) });
const OPUS: End["cause"] = { kind: "limit", scope: "seven_day_opus", text: "Claude の使用量の上限です（Opus）。12:00 ごろ戻ります" };
const AUTH: End["cause"] = { kind: "auth", text: AUTH_TEXT };

describe("[異常]・[直った] へのつなぎ", () => {
  test("上限：同じ範囲の失敗は、何度流しても [異常] が 1 回。控えの key は範囲ごと（<実行体>:limit:<範囲>）で、範囲が違えば別に載る。文は実行体が渡したもの", () => {
    const t = setup();
    for (let i = 0; i < 3; i++) t.handle("claude-code", fail(OPUS));
    expect(t.heads()).toEqual(["[異常]"]);
    expect(t.alerts.list().map((a) => a.key)).toEqual([limitKey("claude-code", "seven_day_opus")]);
    expect(t.alerts.list()[0].msg).toBe(OPUS!.text);
    t.handle("claude-code", fail({ kind: "limit", scope: "five_hour", text: "x" }));
    t.handle("other", fail(OPUS)); // 別の実行体は、quiet も別
    expect(t.alerts.list().map((a) => a.key)).toEqual(["claude-code:limit:seven_day_opus", "claude-code:limit:five_hour", "other:limit:seven_day_opus"]);
    expect(t.heads()).toEqual(["[異常]", "[異常]"]); // 同じ実行体の範囲違いは同じ上限（quiet）なので鳴らない。別の実行体は鳴る
  });

  test("上限：同じ範囲の成功で [直った] が 1 回（2 回目の成功は何も出さない）。文は実行体が渡したもの", () => {
    const t = setup();
    t.handle("claude-code", fail(OPUS));
    t.state.now += FIVE_HOURS; // quiet が過ぎた（本当に解けたことを知らせる）
    t.handle("claude-code", okEnd(["five_hour", "seven_day_opus"]));
    t.handle("claude-code", okEnd(["five_hour", "seven_day_opus"]));
    expect(t.heads()).toEqual(["[異常]", "[直った]"]);
    expect(t.pushes[1].body).toBe("Claude の使用量の上限が解けました");
    expect(t.alerts.list()).toEqual([]);
  });

  test("quiet：同じ上限の間は、成功で解けて次の失敗で上げ直しても、画面の通知も秘書への知らせも 1 回だけ。控え・ログは今どおり", () => {
    const t = setup();
    for (let i = 0; i < 3; i++) {
      t.handle("claude-code", fail(OPUS));
      if (i < 2) t.handle("claude-code", okEnd(["seven_day_opus"])); // 別のエージェントの成功で解ける（上限は続いている）
    }
    expect(t.heads()).toEqual(["[異常]"]); // 上げ直しても鳴らない
    expect(t.told).toEqual([`[異常] ${OPUS!.text}`]); // 秘書への知らせも 1 回だけ
    expect(t.logs.filter((l) => l.startsWith("[異常]")).length).toBe(3); // ログと控えは今どおり（上げた 3 回とも残る）
    expect(t.logs.filter((l) => l.startsWith("[直った]")).length).toBe(2);
    expect(t.alerts.list().map((a) => a.key)).toEqual([limitKey("claude-code", "seven_day_opus")]);
  });

  test("quiet：期限が過ぎたあとの失敗は、今どおり 1 通鳴る（そのあとまた静かになる）", () => {
    const t = setup();
    t.handle("claude-code", fail(OPUS));
    t.handle("claude-code", okEnd(["seven_day_opus"])); // 解ける（鳴らない）
    t.state.now += FIVE_HOURS; // quiet の期限が過ぎた
    t.handle("claude-code", fail(OPUS));
    t.handle("claude-code", okEnd(["seven_day_opus"]));
    t.handle("claude-code", fail(OPUS));
    expect(t.heads()).toEqual(["[異常]", "[異常]"]); // 新しい事象として 1 通だけ
  });

  test("quiet の期限：戻る時刻（resetsAt）が分かればそこまで、分からなければ 5 時間、もう過ぎていれば 5 時間", () => {
    const at = (t: ReturnType<typeof setup>) => t.alerts.list()[0].quietUntil;
    const unknown = setup(); // 戻る時刻なし
    unknown.handle("claude-code", fail(OPUS));
    expect(at(unknown)).toBe(new Date(NOW + FIVE_HOURS).toISOString());
    const known = setup(); // 3 時間後に戻る
    known.handle("claude-code", fail({ ...OPUS, resetsAt: (NOW + 3 * 60 * 60 * 1000) / 1000 }));
    expect(at(known)).toBe(new Date(NOW + 3 * 60 * 60 * 1000).toISOString());
    const past = setup(); // 会話の状態に残っていた、もう過ぎた時刻は今の窓のものではない
    past.handle("claude-code", fail({ ...OPUS, resetsAt: (NOW - 60 * 60 * 1000) / 1000 }));
    expect(at(past)).toBe(new Date(NOW + FIVE_HOURS).toISOString());
  });

  test("上限：clears に入っていない範囲の成功では閉じない（opus が失敗・sonnet が成功、を 3 回繰り返しても [異常] 1 回だけで [直った] は出ない）", () => {
    const r = reader();
    const t = setup();
    // opus の上限は、最初のターンだけ rate_limit_event が来る（CLI は状態が変わったときだけ出す）
    for (let i = 0; i < 3; i++) {
      const bad = turn(r, [asst({ model: "claude-opus-5-5" }), asst({ error: "rate_limit" }), ...(i === 0 ? [rl("rejected", "seven_day_opus", epoch(1, 15, 12))] : [])], false);
      t.handle("claude-code", fail(bad.cause));
      const good = turn(r, [asst({ model: "claude-sonnet-5" })], true);
      t.handle("claude-code", { ...okEnd(good.clears), backText: good.backText });
    }
    expect(t.heads()).toEqual(["[異常]"]);
    expect(t.alerts.list().map((a) => a.key)).toEqual(["claude-code:limit:seven_day_opus"]); // 2 ターン目以降も、範囲は同じ（別の key が増えない）
    t.state.now += FIVE_HOURS; // quiet が過ぎた
    const good = turn(r, [asst({ model: "claude-opus-5-5" })], true); // opus が使えれば閉じる
    t.handle("claude-code", { ...okEnd(good.clears), backText: good.backText });
    expect(t.heads()).toEqual(["[異常]", "[直った]"]);
  });

  test("上限：同じ会話で上限が 2 ターン続いても、[異常] は 1 回（2 ターン目は rate_limit_event なし）", () => {
    const r = reader();
    const t = setup();
    t.handle("claude-code", fail(turn(r, [asst({ model: "claude-opus-5-5" }), asst({ error: "rate_limit" }), rl("rejected", "seven_day_opus", epoch(1, 15, 12))], false).cause));
    t.handle("claude-code", fail(turn(r, [asst({ error: "rate_limit" })], false).cause));
    t.handle("claude-code", fail(turn(r, [asst({ error: "rate_limit" })], false).cause));
    expect(t.heads()).toEqual(["[異常]"]);
    expect(t.alerts.list().map((a) => a.key)).toEqual(["claude-code:limit:seven_day_opus"]);
  });

  test("上限：範囲が分からなかった失敗（unknown）は、どのモデルの成功でも閉じる。init の model の文字が違っても取り残さない", () => {
    const r = reader();
    const t = setup();
    t.handle("claude-code", fail(turn(r, [init("opus"), asst({ error: "rate_limit" })], false).cause));
    expect(t.alerts.list().map((a) => a.key)).toEqual(["claude-code:limit:unknown"]);
    t.state.now += FIVE_HOURS; // quiet が過ぎた
    const good = turn(r, [init("opus"), asst({ model: "claude-opus-5-5" })], true);
    t.handle("claude-code", { ...okEnd(good.clears), backText: good.backText });
    expect(t.heads()).toEqual(["[異常]", "[直った]"]);
    expect(t.alerts.list()).toEqual([]);
  });

  test("ログイン切れ：[異常] は 1 回。上限の key とは別。成功したターンで閉じる", () => {
    const t = setup();
    t.handle("claude-code", fail(AUTH));
    t.handle("claude-code", fail(AUTH));
    t.handle("claude-code", fail(OPUS));
    expect(t.alerts.list().map((a) => a.key)).toEqual([authKey("claude-code"), limitKey("claude-code", "seven_day_opus")]);
    expect(t.alerts.list()[0].msg).toBe(AUTH_TEXT);
    t.handle("claude-code", okEnd([])); // 成功は、ログインできていること（上限の範囲は clears が決める）
    expect(t.alerts.list().map((a) => a.key)).toEqual([limitKey("claude-code", "seven_day_opus")]);
    expect(t.pushes.at(-1)!.body).toBe("Claude にログインできるようになりました");
  });

  test("原因の無い失敗・中断では、何も上げず何も閉じない", () => {
    const t = setup();
    t.handle("claude-code", fail(OPUS));
    t.pushes.length = 0;
    t.handle("claude-code", fail());
    t.handle("claude-code", fail(OPUS, { interrupted: true })); // 中断は、原因が付いていても数えない
    t.handle("claude-code", fail(AUTH, { interrupted: true }));
    t.handle("claude-code", fail(undefined, { interrupted: true }));
    expect(t.pushes).toEqual([]);
    expect(t.alerts.list().map((a) => a.key)).toEqual([limitKey("claude-code", "seven_day_opus")]); // 上がっていたものはそのまま
  });

  test("業務外：使用量の上限は画面の通知を出さない（控えには残る）。直ったときも出さない。ログイン切れは業務外も鳴らす", () => {
    const t = setup();
    t.state.working = false;
    t.handle("claude-code", fail(OPUS));
    expect(t.pushes).toEqual([]); // 夜の上限は鳴らさない
    expect(t.alerts.list().map((a) => a.key)).toEqual([limitKey("claude-code", "seven_day_opus")]); // alerts.json・status には残る
    t.handle("claude-code", okEnd(["seven_day_opus"]));
    expect(t.pushes).toEqual([]); // 夜に直ったことも鳴らさない
    expect(t.alerts.list()).toEqual([]);
    t.handle("claude-code", fail(AUTH));
    expect(t.heads()).toEqual(["[異常]"]); // ログイン切れは今どおり鳴らす
    t.handle("claude-code", okEnd([]));
    expect(t.heads()).toEqual(["[異常]", "[直った]"]);
  });

  test("業務中：使用量の上限は画面の通知を出す。業務外で控えだけに残った分は、朝に出し直さない", () => {
    const t = setup();
    t.state.working = false;
    t.handle("claude-code", fail(OPUS));
    t.state.working = true; // 朝
    t.handle("claude-code", fail(OPUS));
    expect(t.pushes).toEqual([]); // 同じ key は上げ直さない（出し直しの仕組みは無い）
    t.handle("claude-code", fail({ kind: "limit", scope: "five_hour", text: "Claude の使用量の上限です" }));
    expect(t.heads()).toEqual([]); // 同じ上限の間（quiet）なので、範囲が変わっても鳴らさない
    t.state.now += FIVE_HOURS; // quiet が過ぎて、まだ上限が続いている
    t.handle("claude-code", fail({ kind: "limit", scope: "seven_day", text: "Claude の使用量の上限です" }));
    expect(t.heads()).toEqual(["[異常]"]); // 新しい事象として鳴る
  });
});

describe("alerts の quietOffHours", () => {
  test("指定したものだけ、業務外の画面の通知を止める。指定なし・業務中は出す。秘書への知らせは常に出す", () => {
    const pushes: string[] = [];
    const told: string[] = [];
    let working = false;
    const dir = mkdtempSync(join(tmpdir(), "aw-alert-quiet-"));
    const a = createAlerts({ file: join(dir, "alerts.json"), notify: (b) => void told.push(b), push: (n) => void pushes.push(n.title + n.tag), now: Date.now, working: () => working, log: () => {} });
    a.raise("q", "静か", { quietOffHours: true });
    a.raise("l", "鳴らす");
    expect(pushes).toEqual(["[異常]alert-l"]);
    expect(told).toEqual(["[異常] 静か", "[異常] 鳴らす"]);
    working = true;
    a.resolve("q", "戻った", { quietOffHours: true });
    expect(pushes).toEqual(["[異常]alert-l", "[直った]alert-q"]);
  });
});

// quiet（group ごとの「いつまで黙るか」）は、alerts の側の約束：上げた 1 回目だけ鳴る・解けても鳴らない・期限が過ぎたら次の上げ下げは鳴る
describe("alerts の quiet", () => {
  test("group の quiet の間は、上げ下げとも秘書への知らせと画面の通知を出さない（控え・ログは今どおり）。期限が過ぎたら鳴る", () => {
    const pushes: string[] = [];
    const told: string[] = [];
    const logs: string[] = [];
    let now = NOW;
    const file = join(mkdtempSync(join(tmpdir(), "aw-alert-silent-")), "alerts.json");
    const a = createAlerts({ file, notify: (b) => void told.push(b), push: (n) => void pushes.push(n.title + n.tag), now: () => now, log: (s) => void logs.push(s) });
    const q = { group: "g", until: NOW + 60_000 };
    a.raise("k", "上限", { quiet: q }); // 事象の最初の 1 回
    a.resolve("k", "解けた", { quiet: { group: "g" } });
    a.raise("k", "上限", { quiet: q }); // 同じ事象の上げ直し
    expect(pushes).toEqual(["[異常]alert-k"]);
    expect(told).toEqual(["[異常] 上限"]);
    expect(logs).toEqual(["[異常] 上限", "[直った] 解けた", "[異常] 上限"]); // ログは今どおり
    expect(readAlerts(file).map((x) => x.key)).toEqual(["k"]); // quiet の控えは status には出ない
    expect(readAlerts(file)[0].quietUntil).toBe(new Date(NOW + 60_000).toISOString()); // 期限は控えに残る（status が読む）
    now += 60_000; // 期限が過ぎた
    a.resolve("k", "解けた", { quiet: { group: "g" } });
    a.raise("k", "上限", { quiet: q });
    expect(pushes).toEqual(["[異常]alert-k", "[直った]alert-k", "[異常]alert-k"]);
  });
});
