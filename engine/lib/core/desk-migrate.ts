// 前の版の記録・書き間違いを、読み込むときに今の形に直す（机の規則 desk.ts から分けたもの）。記録（changes.jsonl）は書き換えない
import { audienceOf, isDue, isPj, isPriority, isWeight, TURNS, ymd, type Change, type Todo, type Turn, type Work } from "./desk-types.ts";

// 前の版の段「待っているもの」（wait）は、秘書が見張って知らせるものなので sec にまとめた（TODO にはせず作業 s にする）。前の版の TODO には lane だけがあり、turn は無い
// 前の版の段（移す前の todo.json・古い変化の記録を読むところだけで使う）
type Lane = "user" | "sec";
export const histLane = <T extends string | undefined>(l: T) => (l === "wait" ? "sec" : l) as T extends string ? Lane : Lane | undefined;
// 前の版の段「今すぐ」（now）・「近いうちに」（soon）は、あなたがやること（user）にまとめた。TODO は読み込むときに 無印 に直す。
// 記録（changes.jsonl）は前の段のまま読む（今すぐ → 近いうちに、の移動が履歴で読めるように。誰向けかも前の段で決まる）
export const laneOf = <T extends string | undefined>(l: T) => (l === "now" || l === "soon" ? "user" : histLane(l)) as T extends string ? Lane : Lane | undefined;

// 「今日」の日付は、記録の時刻（fmt）と同じく日本時間で決める（サーバーの時刻の設定によらない）
const tokyoDay = (d: Date) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" }).format(d);
// 前の版の期限（「今日」「11/11（明日の MTG まで）」「2026-12-04（金）」など）を、日付と補足に分ける。
// いちばん前にある日付の書き方を日付にする：年月日（2026-12-04・2026/12/04）・月日（11/20・11月20日。年は作った日にいちばん近い年）・
// 頭の今日/本日/明日（直した日から。文の途中の「今日」は日付にしない：「来週の月曜（今日の会議で決める）」）。
// 残りは、頭の「の」・頭の曜日・外側の括弧を外して補足にする。日付が読めなければ期限なしで、全部を補足にする
export function splitOldDue(s: string, createdAt: string, today = new Date()): { due?: string; note: string } {
  const toks: { at: number; len: number; day?: string }[] = [];
  const full = /(\d{4})[-/](\d{1,2})[-/](\d{1,2})/.exec(s);
  if (full) toks.push({ at: full.index, len: full[0].length, day: ymd(+full[1], +full[2], +full[3]) });
  const md = /(?<![\d\-/])(\d{1,2})(?:\/|月)(\d{1,2})日?(?![\d/])/.exec(s);
  if (md) {
    const c = new Date(createdAt);
    const base = isNaN(c.getTime()) ? today : c;
    const near = [0, 1, -1]
      .map((k) => ymd(base.getFullYear() + k, +md[1], +md[2]))
      .filter((d): d is string => !!d)
      .sort((a, b) => Math.abs(Date.parse(a) - base.getTime()) - Math.abs(Date.parse(b) - base.getTime()))[0];
    toks.push({ at: md.index, len: md[0].length, day: near });
  }
  const rel = /^\s*(今日|本日|明日)(中)?/.exec(s);
  if (rel) toks.push({ at: rel.index, len: rel[0].length, day: tokyoDay(new Date(today.getTime() + (rel[1] === "明日" ? 86400_000 : 0))) });
  const tok = toks.filter((t) => t.day).sort((a, b) => a.at - b.at)[0];
  if (!tok) return { note: s.trim() };
  let rest = (s.slice(0, tok.at) + s.slice(tok.at + tok.len)).trim().replace(/^の/, "").trim();
  rest = rest.replace(/^[（(]?[月火水木金土日](曜日?)?[）)]?(?=$|[\s（(\d])/, "").trim(); // 頭の曜日（「（金）」「（金）17:00」）
  const m = /^[（(](.*)[）)]$/s.exec(rest);
  if (m && !/[）)]/.test(m[1].replace(/[（(][^（()）]*[）)]/g, ""))) rest = m[1].trim(); // 外側が 1 組の括弧のときだけ外す
  return { due: tok.day, note: rest };
}

// 移したあとの todo.json（version 2 以降）の items を読む。形の読めない行（ID がないものなど）は、TODO として扱わずに取り分け、書き戻すときもそのまま残す（消さない。秘書の一覧に出す）。
// 区分・期限・優先度の値がおかしいものは TODO として残す（画面に「おかしい」と出す）。題名・本文は文字にそろえる。区分（turn）は waiting だけが値を持つ（無印は無い）ので、無くても TODO
export function normalizeTodos(items: unknown[]): { todos: Todo[]; broken: unknown[] } {
  const isTodo = (x: unknown): x is Todo => !!x && typeof x === "object" && !Array.isArray(x) && typeof (x as Todo).id === "string" && !!(x as Todo).id;
  const todos = items.filter(isTodo);
  const broken = items.filter((x) => !isTodo(x));
  const str = (v: unknown) => (typeof v === "string" ? v : v !== null && typeof v === "object" ? JSON.stringify(v) : String(v ?? ""));
  for (const x of todos) {
    if (typeof x.title !== "string") x.title = str(x.title);
    if ((x.body as unknown) === null) delete x.body;
    else if (x.body !== undefined && typeof x.body !== "string") x.body = str(x.body);
    if ((x.priority as unknown) === null) delete x.priority; // null は「優先度なし」の書き間違い（期限の null と同じく黙って消す）
    if ((x.pj as unknown) === null || (x.pj as unknown) === "") delete x.pj; // 空は「PJ なし」の書き間違い（同じく黙って消す）
  }
  return { todos, broken };
}

// 作業（version 2 の works）の読み込み：優先度の null は「なし」の書き間違いなので、黙って消す（TODO と同じ）。不正な値は残す（札で「おかしい」と出す）
export function normalizeWorks(works: Work[]): Work[] {
  for (const w of works) if ((w.priority as unknown) === null) delete w.priority;
  return works;
}

// ---------------- 前の形（lane）から、チャットの形（version 2）への移し ----------------

// t12 → 12（t の ID でなければ 0）
const numOfT = (id: unknown) => {
  const m = typeof id === "string" ? /^t(\d+)$/.exec(id) : null;
  return m ? Number(m[1]) : 0;
};
export type Migrated = { todos: Todo[]; works: Work[]; workSeq: number; broken: unknown[]; odd: string[] };
// 作業に移した項目の memo：本文のあとに、引用・元の場所・チケットを、あるものだけ足す
const memoOf = (x: Record<string, unknown>) => {
  const body = typeof x.body === "string" ? x.body.trim() : "";
  const parts = [body, typeof x.quote === "string" && x.quote.trim() ? `引用：${x.quote.trim()}` : "", typeof x.link === "string" && x.link.trim() ? `元：${x.link.trim()}` : "", x.ticket ? `チケット：k${x.ticket}` : ""].filter(Boolean);
  return parts.join("\n\n");
};
// 前の形の todo.json の items を、TODO（user → 無印）と作業（sec → Work）に分ける。純粋な関数（now は日時の欠けを埋めるだけ）。
// 前の段（now・soon・wait）は laneOf で user・sec に寄せてから分ける。user にも sec にも寄らないものは、形の読めない行として残す（odd に理由）。
// 作業の s 番号は、作った時刻の順に 1 から（同じ時刻なら元の ID の番号の順）。元の ID は oldTodo に残す
export function migrateToChat(raw: { items?: unknown[] }, now: string): Migrated {
  const items = Array.isArray(raw.items) ? raw.items : [];
  const todos: Todo[] = [];
  const secs: Record<string, unknown>[] = [];
  const broken: unknown[] = [];
  const odd: string[] = [];
  for (const it of items) {
    const x = it as Record<string, unknown> | null;
    if (!x || typeof x !== "object" || Array.isArray(x) || typeof x.id !== "string" || !x.id) {
      broken.push(it);
      continue;
    }
    const lane = typeof x.lane === "string" ? laneOf(x.lane) : undefined;
    if (lane === "user") {
      const { lane: _drop, ...rest } = x;
      todos.push(rest as unknown as Todo);
    } else if (lane === "sec") secs.push(x);
    else {
      broken.push(it);
      odd.push(`TODO ${x.id}：段がおかしくて移せない（${JSON.stringify(x.lane)}）。形の読めない行として残した`);
    }
  }
  const at = (v: unknown) => (typeof v === "string" && v ? v : now);
  secs.sort((a, b) => at(a.createdAt).localeCompare(at(b.createdAt)) || numOfT(a.id) - numOfT(b.id));
  const works: Work[] = secs.map((x, i) => {
    const memo = memoOf(x);
    const w: Work = { id: `s${i + 1}`, title: typeof x.title === "string" ? x.title : String(x.title ?? ""), createdAt: at(x.createdAt), updatedAt: at(x.updatedAt), oldTodo: String(x.id) };
    if (memo) (w.memo = memo), (w.memoAt = at(x.updatedAt));
    if (typeof x.due === "string" && x.due) w.due = x.due;
    if (typeof x.doneAt === "string" && x.doneAt) w.doneAt = x.doneAt;
    return w;
  });
  return { todos, works, workSeq: works.length, broken, odd };
}

// ---------------- 区分 3 つから 2 つへ（version 2 → 3）の移し ----------------

// 前の版の区分（you＝あなたの番・working＝秘書が対応中）を、無印（turn を消す）に直す。人待ち（waiting）はそのまま。
// それ以外の値は、読めない値として残す（画面・一覧に「区分がおかしい」と出る。黙って消さない）
export function migrateTurns(items: unknown[]): { cleared: number; waiting: number } {
  let cleared = 0;
  let waiting = 0;
  for (const it of items) {
    if (!it || typeof it !== "object" || Array.isArray(it)) continue;
    const x = it as { turn?: unknown };
    if (x.turn === "waiting") waiting++;
    else if (x.turn === "you" || x.turn === "working") (delete x.turn, cleared++);
  }
  return { cleared, waiting };
}

// 変化の記録 1 行を今の形に（前の版の記録 lane・from・diff の段を turn に。誰向けかは前の段のままで決めてから直す）。
// user・sec → 無印（turn なし）、wait → waiting。前の段の now・soon は、前の段のままの名前で出す（今すぐ → 近いうちに、の移動が履歴で読める）
const turnOfLane = (l: string): Turn | undefined => (l === "wait" ? "waiting" : l === "user" || l === "sec" ? undefined : (l as Turn));
export function normalizeChange(c: Change): Change {
  c.audience ??= audienceOf(c);
  if (c.lane !== undefined) {
    // 前の版の記録（lane がある）：段を直す。turn がすでにある記録は、新しい形なので直さない
    const turn = turnOfLane(c.lane);
    if (turn) c.turn = turn;
    else delete c.turn;
    delete c.lane;
    if (c.from) {
      const from = turnOfLane(c.from);
      if (from) (c as { from: string }).from = from;
      else delete c.from;
    }
    for (const d of (c.diff ?? []) as Change["diff"] & { field: string }[]) {
      if (d.field === ("lane" as string)) {
        d.field = "turn";
        d.before = d.before === undefined ? undefined : turnOfLane(d.before);
        d.after = d.after === undefined ? undefined : turnOfLane(d.after);
      }
    }
  }
  return c;
}

// 前の版の期限（日付でないもの）を日付にそろえる。空・null の期限は「期限なし」の書き間違いなので、黙って消す。
// 直したものがあれば、記録に残す文面と控えの名前を返す（控えを作るのは呼び出し側）
export function fixDues(todos: Todo[], stamp: string): { title: string; detail: string; bak: string } | null {
  for (const x of todos) if ((x.due as unknown) === null || x.due === "") delete x.due;
  const bad = todos.filter((x) => x.due !== undefined && !isDue(x.due));
  if (!bad.length) return null;
  const lines: string[] = [];
  for (const x of bad) {
    const old = String(x.due);
    const { due, note } = splitOldDue(old, x.createdAt);
    if (due) x.due = due;
    else delete x.due;
    if (note) x.body = `${x.body?.trimEnd() ? x.body.trimEnd() + "\n\n" : ""}期限の補足：${note}`;
    lines.push(`- ${x.id}「${x.title}」：「${old}」→ ${due ?? "期限なし"}${note ? `（補足「${note}」は本文へ）` : ""}`);
  }
  const bak = `todo.json.bak-${stamp}`;
  return { title: `期限を日付にそろえた（${bad.length} 件）`, detail: `期限は日付（YYYY-MM-DD）だけにした。前の値は ${bak} に控えた。\n\n${lines.join("\n")}`, bak };
}

// 読み込み後の点検（直さず、ログに出すだけ）
export function oddTodoNotes(todos: Todo[], works: Work[] = []): string[] {
  const out: string[] = [];
  for (const x of todos) {
    if (x.turn !== undefined && !TURNS.includes(x.turn)) out.push(`TODO ${x.id}：区分がおかしい（${JSON.stringify(x.turn)}）`);
    if (x.ticket !== undefined && !(Number.isInteger(x.ticket) && x.ticket > 0)) out.push(`TODO ${x.id}：チケットの番号がおかしい（${JSON.stringify(x.ticket)}）`);
    if (x.priority !== undefined && !isPriority(x.priority)) out.push(`TODO ${x.id}：優先度がおかしい（${JSON.stringify(x.priority)}）`);
    if (x.pj !== undefined && !isPj(x.pj)) out.push(`TODO ${x.id}：PJ がおかしい（${JSON.stringify(x.pj)}）`);
    if (x.weight !== undefined && !isWeight(x.weight)) out.push(`TODO ${x.id}：重さがおかしい（${JSON.stringify(x.weight)}）`);
  }
  for (const w of works) if (w.priority !== undefined && !isPriority(w.priority)) out.push(`作業 ${w.id}：優先度がおかしい（${JSON.stringify(w.priority)}）`);
  return out;
}
