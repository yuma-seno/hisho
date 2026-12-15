// 使用量の控え。使用量のダイアログ（usage.js）に、エージェントごとの割合と推移、利用枠（5 時間・週間）の推移を出す。
// エージェントごと：出どころは実行体が渡す使用量（TurnUsage）。Claude Code の結果（result）の modelUsage は、会話ごとの累計（cumulative）で、再開した会話は控えてあった累計から続く。累計は、
// その会話で前に見た累計との差を、そのエージェント・その実行体の、その日（days）と、その 10 分（slots）に足す。控えは data/spend.json（入れ直しても消さない）。
// 実行体ごと：鍵はエージェント名と実行体（runtime）の組。前の形（実行体のない記録）は既定の実行体の分として読む（古い分は KEEP_DAYS の日が巡って消える）。
// 割合の重みには、金額（cost）を出す実行体はその見積もり（Claude Code の costUSD。モデルごとの単価で重みを付けたもの）、
// 出さない実行体（Codex・Antigravity）はトークン数を使う。金額は画面に出さない（サブスクなので）
// modelUsage にはサブエージェント（Task）の分も入るので、呼んだエージェントに入る。
// 利用枠：サーバーが 5 分ごとに取る値（session.ts の refreshUsage）を、実行体ごとに、変わったとき（変わらなくても 30 分ごと）に limits に控える。
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { TurnUsage } from "../core/ports.ts";
import { DATA, DEFAULT_RUNTIME } from "./paths.ts";
import { log } from "../core/util.ts";

export type Tally = { cost: number; input: number; output: number; cacheRead: number; cacheWrite: number };
// 金額（cost）を除いた分。秘書に渡す道具（runtime_status）には金額を出さない
export type Tokens = Omit<Tally, "cost">;
type Limit = { at: string; runtime?: string; f: number | null; w: number | null }; // f は 5 時間、w は週間の割合（%）。runtime の無い古い控えは既定の実行体の分
type Store = { days: Record<string, Record<string, Tally>>; slots: Record<string, Record<string, Tally>>; slotsFrom: string; limits: Limit[]; seen: Record<string, { at: string; models: Record<string, Tally> }> };
const KEYS: (keyof Tally)[] = ["cost", "input", "output", "cacheRead", "cacheWrite"];
const FILE = join(DATA, "spend.json");
const KEEP_DAYS = 8; // 日ごとの合計を持つ日数（直近 7 日と、日をまたいだ分）
export const SLOT = 10 * 60_000; // 細かい控えのきざみ（1 時間・24 時間の集計と、1 時間ごとの推移に使う）
const KEEP_SLOTS_MS = 26 * 3600_000; // 細かい控えを持つ長さ（24 時間と、時をまたいだ分）
const KEEP_LIMITS_MS = 8 * 86400_000; // 利用枠の控えを持つ長さ（7 日の推移と、日をまたいだ分）
export const LIMIT_EVERY = 30 * 60_000; // 利用枠が変わらなくても控える間隔（取れていた印。画面は、これより大きく空いた所で線を切る）
const KEEP_SEEN_DAYS = 31; // 会話ごとの累計の控え（累計を差し分けるのに要る。会話が消えても、この日が巡れば忘れる）

const zero = (): Tally => ({ cost: 0, input: 0, output: 0, cacheRead: 0, cacheWrite: 0 });
const zeroTokens = (): Tokens => ({ input: 0, output: 0, cacheRead: 0, cacheWrite: 0 });
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : 0);
// 割合の重み：金額を出す実行体はその見積もり、出さない実行体（Codex・Antigravity）はトークンの量。
// input はどの実行体でも非キャッシュの入力（Codex の usage は input_tokens が cached を含む内数なので、アダプタが直して写す。#333）
// cost を捏造しないので、cost の無い実行体が重み 0 で集計から消えることはない。
// 同じグラフに金額とトークン数が混ざる（単位が違う）が、片方を 0 として消すよりは、その実行体の分が見える方を取る
const weightOf = (t: Tally) => (t.cost > 0 ? t.cost : t.input + t.output + t.cacheRead + t.cacheWrite);
export const dayOf = (d = new Date()) => d.toLocaleDateString("sv-SE"); // PC の時計の日付（YYYY-MM-DD）
const slotOf = (t: number) => Math.floor(t / SLOT) * SLOT;

// 控え（days・slots）の鍵：エージェント名と実行体。前の形（実行体のない記録）は既定の実行体の分として読む
const KEY = "\u0000";
const keyOf = (agent: string, runtime: string) => `${agent}${KEY}${runtime}`;
const keyParts = (key: string) => {
  const i = key.indexOf(KEY);
  return i < 0 ? { agent: key, runtime: DEFAULT_RUNTIME } : { agent: key.slice(0, i), runtime: key.slice(i + 1) };
};

// slotsFrom：細かい控え（slots）と利用枠の控え（limits）を取り始めた時刻（前の形の控えを読んだときは、読んだ時刻）。
// 使っていなかった間に古い控えが消えても、数え始めがずれないように、控えの中に持つ
const empty = (): Store => ({ days: {}, slots: {}, slotsFrom: new Date().toISOString(), limits: [], seen: {} });
let store: Store = empty();
try {
  if (existsSync(FILE)) store = { ...empty(), ...JSON.parse(readFileSync(FILE, "utf8")) };
} catch (e) {
  log(`使用量の控えを読めない（数え直す）: ${e}`);
}

let timer: ReturnType<typeof setTimeout> | null = null;
function write() {
  if (timer) clearTimeout(timer), (timer = null);
  try {
    writeFileSync(FILE + ".tmp", JSON.stringify(store));
    renameSync(FILE + ".tmp", FILE);
  } catch (e) {
    log(`使用量の控えを書けない: ${e}`);
  }
}
process.on("exit", () => timer && write()); // 止まる直前の分も書き出す
function saveSoon() {
  timer ??= setTimeout(write, 2000);
}

// 結果が届いたら呼ぶ。fresh は、この会話をこのプロセスで新しく始めたか（/clear で ID が変わったときも）。runtime は、その会話を動かしている実行体。
// 初めて見る会話のうち、再開したものは、今の累計を起点にするだけで足さない（前の日々の分を、今日に数えないように）
// 実行体が渡す使用量（TurnUsage）：cumulative が true なら会話ごとの累計（差を取る）、false ならこのターンの分（そのまま足す）
export function recordUsage(agent: string, runtime: string, sessionId: string, usage: TurnUsage, fresh: boolean, now = new Date()) {
  if (!sessionId || !usage || typeof usage.byModel !== "object" || !usage.byModel) return;
  // 落ちた・起動に失敗したときの結果は 0 が入っていることがある。起点を 0 にすると、次の結果で累計を丸ごと足してしまうので、見なかったことにする
  if (!Object.values(usage.byModel).some((u) => num(u?.cost) || num(u?.input) || num(u?.output))) return;
  const prevSeen = store.seen[sessionId];
  const seen = usage.cumulative ? (store.seen[sessionId] = { at: now.toISOString(), models: prevSeen?.models ?? {} }) : { at: "", models: {} as Record<string, Tally> };
  const add = zero();
  for (const [model, u] of Object.entries(usage.byModel)) {
    const cur: Tally = { cost: num(u?.cost), input: num(u?.input), output: num(u?.output), cacheRead: num(u?.cacheRead), cacheWrite: num(u?.cacheWrite) };
    if (!usage.cumulative) {
      for (const k of KEYS) add[k] += cur[k];
      continue;
    }
    const prev = seen.models[model];
    seen.models[model] = cur;
    if (!prev && !prevSeen && !fresh) continue; // 再開した会話を初めて見た：起点だけ控える
    // 累計が前より減っていれば、数え直しが始まった（/clear・累計の控えがない再開）とみて、今の累計をそのまま足す
    const reset = !prev || KEYS.some((k) => cur[k] < prev[k] - 1e-9);
    for (const k of KEYS) add[k] += reset ? cur[k] : cur[k] - prev[k];
  }
  if (KEYS.some((k) => add[k] > 0)) {
    const key = keyOf(agent, runtime);
    const day = ((store.days[dayOf(now)] ??= {})[key] ??= zero());
    const slot = ((store.slots[slotOf(now.getTime())] ??= {})[key] ??= zero());
    for (const k of KEYS) (day[k] += add[k]), (slot[k] += add[k]);
  }
  prune(now);
  saveSoon();
}

// 利用枠を取れたら呼ぶ（割合は 0〜100。取れなかった枠は null）。runtime は、その枠を返した会話の実行体。
// 前と同じ値なら、その実行体の分は 30 分たつまで控えない（実行体ごとに、控えの線を別々に持つ）
export function recordLimits(runtime: string, f: unknown, w: unknown, now = new Date()) {
  const v = (x: unknown) => (typeof x === "number" && Number.isFinite(x) ? x : null);
  const row: Limit = { at: now.toISOString(), runtime, f: v(f), w: v(w) };
  if (row.f === null && row.w === null) return;
  const last = store.limits.findLast((l) => (l.runtime ?? DEFAULT_RUNTIME) === runtime);
  if (last && last.f === row.f && last.w === row.w && now.getTime() - Date.parse(last.at) < LIMIT_EVERY) return;
  store.limits.push(row);
  prune(now);
  saveSoon();
}

function prune(now: Date) {
  const days = Object.keys(store.days).sort();
  for (const d of days.slice(0, Math.max(0, days.length - KEEP_DAYS))) delete store.days[d];
  const t = now.getTime();
  for (const k of Object.keys(store.slots)) if (Number(k) < t - KEEP_SLOTS_MS) delete store.slots[k];
  const i = store.limits.findIndex((l) => Date.parse(l.at) >= t - KEEP_LIMITS_MS);
  if (i !== 0) store.limits.splice(0, i < 0 ? store.limits.length : i);
  const limit = t - KEEP_SEEN_DAYS * 86400_000;
  for (const [id, s] of Object.entries(store.seen)) if (Date.parse(s.at) < limit) delete store.seen[id];
}

// 使用量のダイアログに渡す（開いたときに画面が頼む。いつもの一覧には載せない）
//   rows：エージェントごとの、直近 1 時間（h1）・24 時間（h24）・7 日（d7。今日を含む 7 日）の合計と、実行体ごとの重み（byRuntime）。7 日の重い順
//   runtimeRows：実行体（動かしている CLI のツール）ごとの、直近 1 時間・24 時間・7 日の合計（エージェントをまたいだ分）
//   hours：直近 24 時間の、1 時間ごとのエージェントごと（by）と実行体ごと（byRuntime）の重さ（古い順。t はその時の始まり。最後が今の時）
//   days：直近 7 日の、日ごとのエージェントごと（by）と実行体ごと（byRuntime）の重さ（古い順。最後が今日）
//   byRuntimeAgent（hours・days の各きざみ）：実行体を選んだときの積み上げ棒が使う、実行体の中のエージェントごとの重さ。
//     エージェント×実行体の合計（rows[].byRuntime）は期間の合計しか無いので、きざみごとの分はここに持つ
//   limits：直近 7 日の利用枠の控えのうち、画面が「いま」の枠として出している実行体（primary）の分だけ（古い順）。
//     利用枠の線は 1 本なので、2 つの実行体の控えを 1 本につなぐと行き来する嘘の線になる（画面はこの 1 系列だけを描く）
//   limitsAll：同じ控えの全実行体の分（古い順。runtime は、その枠を返した実行体）。実行体ごとの線を描く画面（#329）が使う
//   runtimeLabels：rows・runtimeRows・limits に出てくる実行体の表示名（id → "Claude Code"）。画面は id ではなくこれを出す
//   since：日ごとの控えの最初の日。slotsSince：細かい控えを取り始めた時刻（1 時間・24 時間は、ここから数えている）
//   now：この時刻で数えた（画面は、グラフの右端をこれにする。見ている端末の時計がずれていても合うように）
// 1 時間・24 時間は 10 分きざみなので、今の 10 分を含む（1 時間なら 60〜70 分の）合計になる
// 画面のエージェントごとでは、同じエージェントの実行体が変わった分はまとめる。実行体で絞るときは、その行の byRuntime を使う
// （エージェント×実行体の重み。runtimeRows はエージェントをまたいだ分なので、行の内訳には使えない）
// labelOf：実行体の表示名（web 層が driverOf の label から作って渡す。app から adapters は読めない）
// primary：画面が「いま」の枠として出している実行体（session.ts の usage.runtime）。無ければ、最後に控えた実行体の系列を返す
// （起動したばかりでまだ取れていないときも、前の版から続く 1 本の線を出せる）
export function spendDetail(labelOf: (runtime: string) => string, primary?: string, now = new Date()) {
  const t = now.getTime();
  const rows = new Map<string, { agent: string; runtimes: string[]; h1: Tally; h24: Tally; d7: Tally; byRuntime: Record<string, { h1: number; h24: number; d7: number }> }>();
  const row = (agent: string, runtime: string) => {
    let r = rows.get(agent);
    if (!r) rows.set(agent, (r = { agent, runtimes: [], h1: zero(), h24: zero(), d7: zero(), byRuntime: {} }));
    if (!r.runtimes.includes(runtime)) r.runtimes.push(runtime); // どの実行体の重みか（金額かトークンか）を行から分かるように
    r.byRuntime[runtime] ??= { h1: 0, h24: 0, d7: 0 }; // エージェント×実行体の重み（実行体で絞ったときの、その行の分）
    return r;
  };
  // 実行体（動かしている CLI のツール）ごとの同じ合計。エージェントをまたいで、どのツールがどれだけ使ったかを出す
  const rtRows = new Map<string, { runtime: string; h1: Tally; h24: Tally; d7: Tally }>();
  const rtRow = (runtime: string) => {
    let r = rtRows.get(runtime);
    if (!r) rtRows.set(runtime, (r = { runtime, h1: zero(), h24: zero(), d7: zero() }));
    return r;
  };
  const dayList = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (6 - i));
    return dayOf(d);
  });
  const days = dayList.map((d) => ({ d, by: {} as Record<string, number>, byRuntime: {} as Record<string, number>, byRuntimeAgent: {} as Record<string, Record<string, number>> }));
  dayList.forEach((d, i) => {
    for (const [key, x] of Object.entries(store.days[d] ?? {})) {
      const { agent, runtime } = keyParts(key);
      const r = row(agent, runtime);
      for (const k of KEYS) r.d7[k] += x[k];
      r.byRuntime[runtime].d7 += weightOf(x);
      for (const k of KEYS) rtRow(runtime).d7[k] += x[k];
      days[i].by[agent] = (days[i].by[agent] ?? 0) + weightOf(x);
      days[i].byRuntime[runtime] = (days[i].byRuntime[runtime] ?? 0) + weightOf(x);
      const inRt = (days[i].byRuntimeAgent[runtime] ??= {});
      inRt[agent] = (inRt[agent] ?? 0) + weightOf(x);
    }
  });
  const h0 = new Date(now);
  h0.setMinutes(0, 0, 0);
  const hours = Array.from({ length: 24 }, (_, i) => ({ t: h0.getTime() - (23 - i) * 3600_000, by: {} as Record<string, number>, byRuntime: {} as Record<string, number>, byRuntimeAgent: {} as Record<string, Record<string, number>> }));
  for (const [slotKey, bySlot] of Object.entries(store.slots)) {
    const s = Number(slotKey);
    const hour = hours.find((x) => s >= x.t && s < x.t + 3600_000);
    for (const [key, x] of Object.entries(bySlot)) {
      const { agent, runtime } = keyParts(key);
      const r = row(agent, runtime);
      const rr = rtRow(runtime);
      const h1 = s + SLOT > t - 3600_000;
      const h24 = s + SLOT > t - 86400_000;
      if (h1) r.byRuntime[runtime].h1 += weightOf(x);
      if (h24) r.byRuntime[runtime].h24 += weightOf(x);
      if (h1) for (const k of KEYS) (r.h1[k] += x[k]), (rr.h1[k] += x[k]);
      if (h24) for (const k of KEYS) (r.h24[k] += x[k]), (rr.h24[k] += x[k]);
      if (!hour) continue;
      hour.by[agent] = (hour.by[agent] ?? 0) + weightOf(x);
      hour.byRuntime[runtime] = (hour.byRuntime[runtime] ?? 0) + weightOf(x);
      const inRt = (hour.byRuntimeAgent[runtime] ??= {});
      inRt[agent] = (inRt[agent] ?? 0) + weightOf(x);
    }
  }
  const list = [...rows.values()].map((r) => ({ ...r, runtimes: [...r.runtimes].sort() })).sort((a, b) => weightOf(b.d7) - weightOf(a.d7) || weightOf(b.h24) - weightOf(a.h24));
  // 控えに出てくる実行体（行・実行体ごとの行・利用枠の控え）の表示名。画面は id ではなくこれを出す
  const ids = [...new Set([...list.flatMap((r) => r.runtimes), ...rtRows.keys(), ...store.limits.map((l) => l.runtime ?? DEFAULT_RUNTIME)])].sort();
  // 7 日の左端まで線が届くように、その前の 1 点も残す。runtime の無い古い控えは既定の実行体の分として読む
  const limitsAll = store.limits.filter((l) => Date.parse(l.at) >= t - 7 * 86400_000 - LIMIT_EVERY * 2).map((l) => ({ ...l, runtime: l.runtime ?? DEFAULT_RUNTIME }));
  const one = primary ?? limitsAll.at(-1)?.runtime ?? DEFAULT_RUNTIME;
  return {
    now: now.toISOString(),
    since: Object.keys(store.days).sort()[0] ?? dayOf(now),
    slotsSince: store.slotsFrom,
    rows: list,
    // 実行体ごとの同じ合計（エージェントをまたいだ分）。画面の「実行体ごと」と、積み上げ棒の切り替えが使う
    runtimeRows: [...rtRows.values()].sort((a, b) => weightOf(b.d7) - weightOf(a.d7) || weightOf(b.h24) - weightOf(a.h24)),
    runtimeLabels: Object.fromEntries(ids.map((id) => [id, labelOf(id)])),
    hours,
    days,
    limits: limitsAll.filter((l) => l.runtime === one),
    limitsAll,
  };
}

// 実行体ごとの、今日と直近 1 時間の合計（金額は含めない）。秘書に渡す道具（runtime_status）が使う。
// 前の形の控え（実行体のない記録）は、既定の実行体（DEFAULT_RUNTIME）の分として読む
export function spendByRuntime(now = new Date()): { runtime: string; day: Tokens; hour: Tokens }[] {
  const out = new Map<string, { runtime: string; day: Tokens; hour: Tokens }>();
  const at = (key: string) => {
    const { runtime } = keyParts(key);
    let r = out.get(runtime);
    if (!r) out.set(runtime, (r = { runtime, day: zeroTokens(), hour: zeroTokens() }));
    return r;
  };
  const add = (to: Tokens, from: Tally) => {
    for (const k of ["input", "output", "cacheRead", "cacheWrite"] as const) to[k] += from[k];
  };
  for (const [key, x] of Object.entries(store.days[dayOf(now)] ?? {})) add(at(key).day, x);
  const t = now.getTime();
  for (const [k, bySlot] of Object.entries(store.slots)) {
    if (Number(k) + SLOT <= t - 3600_000) continue; // 1 時間より前のきざみは数えない（spendDetail の h1 と同じ幅）
    for (const [key, x] of Object.entries(bySlot)) add(at(key).hour, x);
  }
  return [...out.values()];
}

// 直近に控えた利用枠の割合（5 時間・週間。%）。まだ取れていなければ null。runtime は、その値を返した実行体（最後に控えた 1 行）
export function lastLimits() {
  const l = store.limits.at(-1);
  return l ? { at: l.at, runtime: l.runtime ?? DEFAULT_RUNTIME, fiveHour: l.f, weekly: l.w } : null;
}

// 試験用：控えを差し替える・見る
export const _reset = (s: Partial<Store> = {}) => void (store = { ...empty(), ...s });
export const _store = () => store;
