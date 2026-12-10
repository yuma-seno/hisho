// リマインドの規則の文法と、次の回の計算（純粋な部分。表の読み書きは store.ts、見回りは patrol.ts、道具の中身は ops.ts）。書き方は RULE_HELP と remind_add の説明が正本
import { isOffDate, isWeekend, isYearEnd, offDays } from "./offdays.ts";
import type { Reminder } from "./store.ts";

export const SLACK_MS = 60_000; // 過ぎた時刻を登録してよい幅。鳴るのがこれより遅れたら「（遅れて）」
const JST = 9 * 3_600_000; // 日本は夏時間が無い

// 「YYYY-MM-DD HH:MM」（日本時間）→ ms。形が違う・無い日・無い時刻は null
export function parseAt(s: unknown): number | null {
  const m = typeof s === "string" ? s.match(/^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/) : null;
  if (!m) return null;
  const [y, mo, d, h, mi] = m.slice(1).map(Number);
  const u = new Date(Date.UTC(y, mo - 1, d, h, mi));
  if (u.getUTCFullYear() !== y || u.getUTCMonth() !== mo - 1 || u.getUTCDate() !== d || u.getUTCHours() !== h || u.getUTCMinutes() !== mi) return null;
  return u.getTime() - JST;
}

// 登録できるか。ok なら at（ms）、だめなら理由（日本語）
export function checkAt(s: unknown, now = Date.now()): { ok: true; at: number } | { ok: false; why: string } {
  const at = parseAt(s);
  if (at === null) return { ok: false, why: `時刻が読めない（${String(s ?? "なし")}）。日本時間の「YYYY-MM-DD HH:MM」で書く。例："2026-11-17 08:05"（無い日・無い時刻も断る）` };
  if (at < now - SLACK_MS) return { ok: false, why: `時刻が過ぎている（${s}。今は日本時間 ${fmtNow(now)}）` };
  return { ok: true, at };
}

// ---------- くり返しの規則 ----------
const WDAYS = "日月火水木金土"; // Date#getUTCDay の順
type Tm = { h: number; m: number };
export type DayKind = "平日" | "休日" | "毎日";
export type Rule =
  | ({ kind: "day"; dk: DayKind } & Tm)
  | { kind: "interval"; dk: DayKind; band?: { s: number; e: number }; n: number } // s・e は 0 時からの分
  | ({ kind: "week"; days: number[] } & Tm)
  | ({ kind: "month"; day: number | "end" } & Tm);
const RULE_HELP =
  '書き方：「平日 09:00」「休日 10:00」「毎日 09:00」「毎週 月 09:30」「毎週 月水金 09:30」（「月日」は月曜と日曜）「毎月 末 17:00」「毎月 15 09:00」、' +
  '時間帯の間隔は「平日 08:00-20:00 30 分ごと」「休日 120 分ごと」（時間帯は省ける＝終日。間隔は 1 以上の整数で時間帯より短く、終わりの時刻は鳴らさない。' +
  '平日・休日は、鳴る時刻の日で決まる。日本時間・24 時間表記。時は「9:00」でもよい）';
// 受け付ける書き方は、この 1 本だけ（全角を半角にして、空白を 1 つにした後）
const TIME = String.raw`\d{1,2}:\d{2}`;
const GRAMMAR = new RegExp(
  String.raw`^(?:` +
    String.raw`(?<dk>平日|休日|毎日)(?: (?<bs>${TIME}) ?- ?(?<be>${TIME}))? (?<n>[1-9]\d*) ?分ごと` + // 間隔
    String.raw`|(?<dk2>平日|休日|毎日) (?<t1>${TIME})` + // 毎日・平日・休日の決まった時刻
    String.raw`|毎週 (?<wd>[ ・,、]*(?:[月火水木金土日](?:曜日?)?[ ・,、]*)+) (?<t2>${TIME})` +
    String.raw`|毎月 (?<md>末日?|\d{1,2}日?) (?<t3>${TIME})` +
    String.raw`)$`,
  "u",
);
const parseTm = (s: string): Tm | null => {
  const t = s.match(/^(\d{1,2}):(\d{2})$/);
  return t && Number(t[1]) < 24 && Number(t[2]) < 60 ? { h: Number(t[1]), m: Number(t[2]) } : null;
};
// 規則の文字 → 規則。読めなければ理由（日本語）
export function parseRule(s: unknown): Rule | string {
  const bad = (why: string) => `くり返しの規則が読めない（${String(s ?? "なし")}）：${why}。${RULE_HELP}`;
  if (typeof s !== "string") return bad("文字ではない");
  const g = s.normalize("NFKC").trim().replace(/\s+/g, " ").match(GRAMMAR)?.groups;
  if (!g) return bad("書き方に合わない");
  const timeOf = (t: string) => parseTm(t);
  if (g.n !== undefined) {
    let band: { s: number; e: number } | undefined;
    if (g.bs !== undefined) {
      const a = timeOf(g.bs);
      const b = timeOf(g.be);
      if (!a || !b) return bad("時間帯は「08:00-20:00」の形の時刻にする（00:00〜23:59。24:00 は無い。終日は時間帯を省く）");
      if (a.h * 60 + a.m === b.h * 60 + b.m) return bad("時間帯の始まりと終わりが同じ");
      band = { s: a.h * 60 + a.m, e: b.h * 60 + b.m };
    }
    const len = band ? (band.e - band.s + 1440) % 1440 : 1440;
    const n = Number(g.n);
    if (!Number.isSafeInteger(n) || n >= len) return bad(`間隔は時間帯の長さ（${len} 分）より短くする（1 回しか鳴らないものは「平日 08:00」のように書く）`);
    return { kind: "interval", dk: g.dk as DayKind, ...(band ? { band } : {}), n };
  }
  const tm = timeOf(g.t1 ?? g.t2 ?? g.t3);
  if (!tm) return bad("時刻は「09:00」の形にする（00:00〜23:59）");
  if (g.t1 !== undefined) return { kind: "day", dk: g.dk2 as DayKind, ...tm };
  if (g.wd !== undefined) {
    if (/^[ ・,、]|[ ・,、]$/.test(g.wd)) return bad("曜日の区切り（・ , 、 空白）は、曜日と曜日の間にだけ置く（先頭や最後に置かない）");
    const cs = [...g.wd.replace(/曜日?/g, "").replace(/[ ・,、]/g, "")];
    if (new Set(cs).size !== cs.length) return bad("同じ曜日が 2 回ある");
    return { kind: "week", days: cs.map((c) => WDAYS.indexOf(c)).sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)), ...tm };
  }
  if (/^末日?$/.test(g.md)) return { kind: "month", day: "end", ...tm };
  if (/^0[0-9]/.test(g.md)) return bad("日は先頭に 0 を付けない（「毎月 5 09:00」と書く）");
  const d = Number(g.md.replace("日", ""));
  return d >= 1 && d <= 31 ? { kind: "month", day: d, ...tm } : bad("日は 1〜31 か「末」");
}
// 規則 → 決まった書き方の文字（「毎週 月水金 09:30」「平日 08:00-20:00 30 分ごと」）
export function ruleText(r: Rule): string {
  const hm = (min: number) => `${p2(Math.floor(min / 60))}:${p2(min % 60)}`;
  if (r.kind === "interval") return `${r.dk}${r.band ? ` ${hm(r.band.s)}-${hm(r.band.e)}` : ""} ${r.n} 分ごと`;
  const t = `${p2(r.h)}:${p2(r.m)}`;
  return r.kind === "day" ? `${r.dk} ${t}` : r.kind === "week" ? `毎週 ${r.days.map((d) => WDAYS[d]).join("")} ${t}` : `毎月 ${r.day === "end" ? "末" : r.day} ${t}`;
}

// 暦の日（日本の日付）を、UTC の 0 時の ms で持つ。ymd はそれを「YYYY-MM-DD」にする
const DAY = 86_400_000;
const ymd = (day: number) => new Date(day).toISOString().slice(0, 10);
const dayOf = (ms: number) => {
  const d = new Date(ms + JST); // getUTC… が日本時間の暦になる
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
};
// 日の種類（平日・休日・毎日）に、その日（休みか）が合うか
const kindOk = (dk: DayKind, isOffDay: boolean) => dk === "毎日" || (dk === "休日") === isOffDay;
// 間隔の規則の、時間帯の始まりの日 D（UTC 0 時の ms）の回を、鳴る日（D か、日をまたいだ D+1）ごとの k の幅にしたもの（鳴る時刻 = D + (s + k·N) 分 - JST）
function bands(rule: Extract<Rule, { kind: "interval" }>, D: number) {
  const s = rule.band?.s ?? 0;
  const len = rule.band ? (rule.band.e - s + 1440) % 1440 : 1440;
  const kmax = Math.floor((len - 1) / rule.n);
  const kDay = Math.min(kmax, Math.floor((1439 - s) / rule.n)); // 0 時をまたぐ前の最後の k
  const t0 = D - JST + s * 60_000; // k=0 の時刻（日をまたいだあとの回も、この始まりから数える）
  const out = [{ date: D, k0: 0, k1: kDay, t0, step: rule.n * 60_000 }];
  if (kDay < kmax) out.push({ date: D + DAY, k0: kDay + 1, k1: kmax, t0, step: rule.n * 60_000 });
  return out;
}
// 規則の、after より後の最初の回（Date）。無ければ null。isOffDay は祝日・ユーザーの休みの判定（「YYYY-MM-DD」）。土日・年末年始は中で見る
export function nextOccurrence(rule: Rule, after: Date, isOffDay: (ymd: string) => boolean): Date | null {
  const off = (day: number) => isWeekend(ymd(day)) || isYearEnd(ymd(day)) || isOffDay(ymd(day));
  const a = after.getTime();
  const today = dayOf(a);
  if (rule.kind === "day") {
    for (let i = 0; i <= 400; i++) {
      const day = today + i * DAY;
      const at = day + (rule.h * 60 + rule.m) * 60_000 - JST;
      if (kindOk(rule.dk, off(day)) && at > a) return new Date(at);
    }
    return null;
  }
  if (rule.kind === "interval") {
    for (let i = -1; i <= 400; i++) {
      for (const b of bands(rule, today + i * DAY)) {
        if (!kindOk(rule.dk, off(b.date))) continue; // 平日・休日は、鳴る時刻の日で決める
        const k = Math.max(b.k0, Math.floor((a - b.t0) / b.step) + 1);
        if (k <= b.k1) return new Date(b.t0 + k * b.step);
      }
    }
    return null;
  }
  const forward = (day: number) => { for (let i = 0; i < 60 && off(day); i++) day += DAY; return off(day) ? null : day; }; // 次の営業日
  const backward = (day: number) => { for (let i = 0; i < 60 && off(day); i++) day -= DAY; return off(day) ? null : day; }; // 前の営業日
  const inMonth = (day: number, last: number) => { for (let d = day; d <= last; d += DAY) if (!off(d)) return d; return backward(day); }; // 同じ月の次の営業日。後ろに無ければ前の営業日
  const from = new Date(a + JST);
  const days: (number | null)[] = []; // 規則の予定日を営業日に直したもの（毎週は、送られて今日より先になるものがあるので、少し前から数える。毎月は月をまたがない）
  if (rule.kind === "month") {
    for (let i = 0; i <= 14; i++) {
      const first = Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + i, 1);
      const last = Date.UTC(from.getUTCFullYear(), from.getUTCMonth() + i + 1, 0);
      const lastDay = (last - first) / DAY + 1;
      days.push(rule.day === "end" || rule.day > lastDay ? backward(last) : inMonth(first + (rule.day - 1) * DAY, last));
    }
  } else {
    for (let i = -60; i <= 400; i++) {
      const day = today + i * DAY;
      const w = new Date(day).getUTCDay();
      if (rule.days.includes(w)) days.push(w === 0 || w === 6 ? day : forward(day)); // 土・日の指定はその日に鳴る。月〜金の指定が祝日・ユーザーの休みなら次の営業日へ
    }
  }
  let best: number | null = null;
  for (const day of days) {
    if (day === null) continue;
    const at = day + (rule.h * 60 + rule.m) * 60_000 - JST;
    if (at > a && (best === null || at < best)) best = at;
  }
  return best === null ? null : new Date(best);
}
// 休みの日の判定（土日・祝日・ユーザーの休みを読む。土日も休みとして答える）。読むのは使うときだけ
export const lazyOff = () => { let off: Set<string> | undefined; return (d: string) => isOffDate(d, (off ??= offDays())); };
// 項目の、after より後の次の回の時刻（「YYYY-MM-DD HH:MM」）。くり返しでなければ・次が無ければ undefined
export function nextAt(r: Reminder, after: number, isOff: (ymd: string) => boolean): string | undefined {
  const rule = r.every === undefined ? null : parseRule(r.every);
  const next = rule && typeof rule !== "string" ? nextOccurrence(rule, new Date(after), isOff) : null;
  return next ? fmtNow(next.getTime()) : undefined;
}
// 項目の、今の休みで数え直した「次の回」（「YYYY-MM-DD HH:MM」）。くり返しは、前に鳴った時刻（lastFiredAt。無ければ登録した時刻）より後の最初の回
// （休みを足す・取り消すと、控えた at が古くなるため）。次が見つからなければ null。くり返しでなければ at のまま
export function occurrence(r: Reminder, isOff: (ymd: string) => boolean): string | null {
  const rule = r.every === undefined ? null : parseRule(r.every);
  if (!rule || typeof rule === "string") return r.at;
  const next = nextOccurrence(rule, new Date(Date.parse(r.lastFiredAt ?? r.createdAt)), isOff);
  return next ? fmtNow(next.getTime()) : null;
}

// くり返しの項目 r の、now までに来ていた回の数（at の回を含む。止まっていた間の回を、まとめて 1 回で鳴らすときの「何回分」）。
// 数えるのは MISSED_MAX 回まで：それより多いときは MISSED_MAX + 1 を返す（出すときは「1000 回以上」）。間隔の規則は、日ごとの掛け算で数える
export const MISSED_MAX = 1000;
export function missedCount(r: Reminder, now: number, isOff: (ymd: string) => boolean): number {
  const rule = parseRule(r.every ?? "");
  let t = parseAt(r.at);
  if (typeof rule === "string" || t === null) return 1;
  if (rule.kind === "interval") {
    const off = (day: number) => isWeekend(ymd(day)) || isYearEnd(ymd(day)) || isOff(ymd(day));
    let n = 1;
    for (let day = dayOf(t) - DAY; day <= dayOf(now) && n <= MISSED_MAX; day += DAY) {
      for (const b of bands(rule, day)) {
        if (!kindOk(rule.dk, off(b.date))) continue;
        const lo = Math.max(b.k0, Math.floor((t - b.t0) / b.step) + 1); // t より後
        const hi = Math.min(b.k1, Math.floor((now - b.t0) / b.step)); // now まで
        if (hi >= lo) n += hi - lo + 1;
      }
    }
    return Math.min(n, MISSED_MAX + 1);
  }
  let n = 1;
  while (n <= MISSED_MAX) {
    const next = nextOccurrence(rule, new Date(t), isOff);
    if (!next || next.getTime() > now) break;
    t = next.getTime();
    n++;
  }
  return n;
}

const p2 = (n: number) => String(n).padStart(2, "0");
// ms → 日本時間の「YYYY-MM-DD HH:MM」
export function fmtNow(ms: number): string {
  const d = new Date(ms + JST);
  return `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())} ${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`;
}
// 「11/17 8:05」。pad なら時を 2 桁にする（くり返しの行は、規則の「09:00」とそろえて「11/17 09:05」）。year（日本時間の年）が違う年のものなら「2021/11/17 09:05」
const md = (at: string, pad = false, year?: number): string | null => {
  const m = at.match(/^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})$/);
  return m ? `${year !== undefined && Number(m[1]) !== year ? `${m[1]}/` : ""}${Number(m[2])}/${Number(m[3])} ${pad ? m[4] : Number(m[4])}:${m[5]}` : null;
};
// 「r3（11/17 8:05）」。くり返しは「r4（11/18 09:00）」
export function label(r: Pick<Reminder, "id" | "at"> & { every?: string }): string {
  const t = md(r.at, !!r.every);
  return t ? `${r.id}（${t}）` : r.id;
}
// 一覧の 1 行。くり返しは「r4 毎週 月 09:30（次 11/23 09:30）：文」。次の回は今の休みで数え直す（過ぎていれば「・過ぎている」、無ければ「次の回は無い」）。
// skipQuiet の項目は「（変化がなければ飛ばす）」を添える（新着も期限もない回は届かない）
export function listLine(r: Reminder, isOff: (ymd: string) => boolean = lazyOff(), now = Date.now()): string {
  let head = label(r);
  if (r.every) {
    const at = occurrence(r, isOff);
    head = `${r.id} ${r.every}（${at === null ? "次の回は無い" : `次 ${md(at, true)}${(parseAt(at) ?? Infinity) <= now ? "・過ぎている" : ""}`}）`;
  }
  if (r.skipQuiet) head += "（変化がなければ飛ばす）";
  return `${head}：${r.text}${r.firedAt ? `（鳴った ${fmtNow(Date.parse(r.firedAt))}）` : ""}`;
}
// 鳴ったもの。くり返しなら、次の回（nextAt。無ければ undefined）と、来ていた回の数（missed）も持つ
// dueAt：間隔の規則が、区切りでまとめられて出るはずだった時刻（その回の時刻以後の最初の区切り）。遅れは、そこから測る
export type Fired = Reminder & { nextAt?: string; missed?: number; dueAt?: number };
// 鳴ったときの 1 行。時刻から 1 分より遅れていたら「（遅れて）」。くり返しは、そのことと次の回を添える。
// くり返しで、止まっていた間に 2 回以上来ていたら 1 回にまとめ、「（遅れて：11/18 09:00 から 3 回分）」（最初の回の時刻と、来ていた回の数。年が違えば年も。1000 回を超えたら「1000 回以上」）。
// 遅れは、出るはずだった時刻（dueAt。間隔の規則は区切りまで待つ決まりなので、at ではなくそこ）から測る。遅れていない 2 回以上は「（11/17 08:30 から 2 回分）」
// このときは最初の回の時刻を行頭の（）に重ねて出さない（「r1：文（遅れて：…）」）
export function fireLine(r: Fired, firedMs: number): string {
  const rep = r.every ? `（くり返し：${r.every}。${r.nextAt ? `次 ${md(r.nextAt, true)}` : "次の回は無い"}）` : "";
  const many = (r.missed ?? 1) > 1;
  const isLate = firedMs - (r.dueAt ?? parseAt(r.at) ?? firedMs) > SLACK_MS;
  const late = many
    ? `（${isLate ? "遅れて：" : ""}${md(r.at, true, new Date(firedMs + JST).getUTCFullYear())} から ${r.missed! > MISSED_MAX ? `${MISSED_MAX} 回以上` : `${r.missed} 回分`}）`
    : isLate ? "（遅れて）" : "";
  return `${many ? r.id : label(r)}：${r.text}${late}${rep}`;
}
