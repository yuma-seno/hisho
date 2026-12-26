// 机の見せ方：秘書が読む文（todo_list・task_list・chat_read・ticket_*）と、画面に渡す形（snapshot ほか）。状態は持たず、机（desk.ts）の状態を受け取って文や形にするだけ
import { byPriority, byWorkPriority, isDue, isPj, isPriority, isWeight, keepDone, MARK_LABEL, markOf, OLD_LANE_LABEL, OLD_TURN_LABEL, TURN_LABEL, TURN_ORDER, TURNS, turnLabel, WEIGHT_LABEL, type By, type Change, type Diff, type Mark, type Message, type Todo, type Ticket, type Work } from "./desk-types.ts";
import { changeRows, stepRecords, type Row } from "./desk-changes.ts";
import { descView, type DescBody } from "./desc-html.ts";

export type DeskState = {
  todos: Todo[];
  broken: unknown[]; // 形の読めない行（TODO として扱わず、書き戻すときに残す）
  next?: { text: string; at: string };
  changes: Change[];
  tickets: Map<number, Ticket>;
  works: Work[]; // 作業（済んだものも持つ）
  messages: Message[]; // チャットの全件（古い順）
  chatRead: string; // チャットの既読の位置（そこまで読んだメッセージの ID。"" は 1 通も読んでいない）
  readOnly?: string; // 立っている間はすべての保存を断る（理由の文）
};

// snapshot の返り値（画面の desk メッセージ。3.3）。changes は変化の 1 行（desk-changes.ts の changeRows）
export type DeskSnapshot = ReturnType<typeof deskRules> & {
  badDue: string[];
  todos: (Todo & DescBody & { ok: { turn: boolean; priority: boolean; weight: boolean; pj: boolean } })[]; // 並べて渡す（byPriority。画面が区分ごとに分ける）。済んだものは後ろ。説明が HTML なら bodyHtml（サニタイズ済み）と、一覧に出す文字の body
  next: { text: string; at: string } | null;
  changes: Row[];
  steps: Record<string, Change>; // 変化の 1 行の steps（途中の記録の ID）の中身
  works: (Work & { ok: { priority: boolean } })[]; // 開いているものと、7 日以内に済んだもの。開いているものは優先度の順（byWorkPriority）に並べて渡す。済んだものは今の順のまま
  todoChat: Record<string, { count: number; last: string }>; // 付け先（t）ごとの関連メッセージ数・最後の m ID
  mark: Record<string, Mark>; // 開いている TODO ごとの印（付いたチャットの書き込みだけで決まる。waiting の TODO は出さない）
  chatLast: string; // 最後のメッセージの ID（"m12"。1 通もなければ ""）。画面が、文中の m の ID に実際のメッセージがあるかを見るのに使う
  chatRead: string; // 既読の位置（そのメッセージまで読んだ。全端末で 1 つ）。それより新しいメッセージが未読
  chatUnread: number; // チャットの未読の数（既読の位置より新しい、TODO に付いていない秘書の書き込み。TODO に付いたものは TODO の印で見えるので数えない）
  readOnly?: string;
};

export const DONE_SHOW_DAYS = 7; // 「済んだ」に出す日数

export const noTodo = (id: unknown) => `TODO がない: ${id}（ID は t12 の形。todo_list で確かめる。済んだものは done: true で出る）`;

// 日時。無い・読めない値でも落とさず「日時不明」と出す（閉じたのに closedAt が無いチケットなど）
export const fmt = (iso?: string) => (iso && !isNaN(Date.parse(iso)) ? new Date(iso).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "日時不明");
// request で頼むときに届ける文：頼む中身（message）の後ろに、サーバーが元の言葉と元の場所を添える（受けた係が、要約でなく元の言葉を直接読めるように）
export const requestText = (message: string, quote: string, link: string) =>
  `${message.trimEnd()}\n\n--- 元の言葉（サーバーが添えた。言い換えずに、これに応える）\n${quote.trim().replace(/\r/g, "").replace(/^/gm, "> ")}\n元の場所：${link.trim()}`;

// 優先度（無ければ出さない。おかしい値は、秘書が直せるように値ごと出す）
const priorityText = (t: { priority?: unknown }) => (t.priority === undefined ? "" : isPriority(t.priority) ? `優先度 ${t.priority}` : `優先度がおかしい（${JSON.stringify(t.priority)}）`);
// PJ（案件）の札（無ければ出さない。おかしい値は、秘書が直せるように値ごと出す）
const pjText = (t: { pj?: unknown }) => (t.pj === undefined ? "" : isPj(t.pj) ? `PJ：${t.pj}` : `PJ がおかしい（${JSON.stringify(t.pj)}）`);
// 重さ（無ければ出さない。おかしい値は値ごと出す）
const weightText = (t: { weight?: unknown }) => (t.weight === undefined ? "" : isWeight(t.weight) ? `重さ ${WEIGHT_LABEL[t.weight]}` : `重さがおかしい（${JSON.stringify(t.weight)}）`);

// チャット：m の番号（m12 → 12）
const mNum = (id: string) => Number(/^m(\d+)$/.exec(id)?.[1] ?? 0);
// その TODO に付いたメッセージ（古い順）。印はこの書き込みだけから決まる
const taggedOf = (d: DeskState, tid: string) => d.messages.filter((m) => m.todos.includes(tid));
// 付け先（t）ごとの、関連メッセージの数・最後の m ID
function chatOf(d: DeskState, tid: string) {
  const ms = taggedOf(d, tid);
  return { count: ms.length, last: ms.at(-1)?.id ?? "" };
}
// TODO の状態の言葉（道具の文と画面で同じにする）：済んだ／待ち／無印なら印
// 区分の値が読めない（"now" など）ものは、待ちと言わずに「区分がおかしい」と出す（turnLabel）
const stateText = (t: Todo, mark: Mark) => (t.doneAt ? "済んだ" : t.turn ? turnLabel(t.turn) : `印：${MARK_LABEL[mark]}`);
const worksOf = (d: DeskState, tid: string) => d.works.filter((w) => w.todo === tid && !w.doneAt);

function todoLine(d: DeskState, t: Todo) {
  // 本文は出さず、あるかだけ（読むときは id を渡す）
  const c = chatOf(d, t.id);
  const ws = worksOf(d, t.id).map((w) => w.id);
  const meta = [stateText(t, markOf(taggedOf(d, t.id))), priorityText(t), weightText(t), t.due ? `期限：${t.due}` : "", pjText(t), c.count ? `メッセージ ${c.count}` : "", ws.length ? `作業 ${ws.join("・")}` : "", t.body?.trim() ? "本文あり" : ""].filter(Boolean).join("・");
  return `- [${t.id}] **${t.title}**${meta ? `（${meta}）` : ""}`;
}

// 秘書が読む形（道具の todo_list）。一覧は題名と期限・メッセージ・作業だけ（毎回全部の本文を読むと重いため。本文は todoDetail で 1 件ずつ）。済んだものは直近だけ
export function todoText(d: DeskState, withDone = false) {
  const lines: string[] = [d.next ? `次の一手：${d.next.text}${Date.parse(d.next.at) ? `（${fmt(d.next.at)}）` : ""}` : "次の一手：（なし。todo_next で書く）", ""];
  const open = d.todos.filter((t) => !t.doneAt);
  for (const turn of TURN_ORDER) {
    const list = open.filter((t) => t.turn === turn).sort(byPriority);
    lines.push(`## ${turnLabel(turn)}（${list.length}）`);
    for (const t of list) lines.push(todoLine(d, t));
    lines.push("");
  }
  const odd = open.filter((t) => t.turn !== undefined && !TURNS.includes(t.turn)).sort(byPriority);
  if (odd.length) lines.push(`## 区分がおかしい（${odd.length}）`, ...odd.map((t) => `${todoLine(d, t)}（区分：${JSON.stringify(t.turn)}）`), "");
  if (d.broken.length) lines.push(`## 形の読めない行（${d.broken.length}。ID がないなど。TODO として扱わず、todo.json に残してある）`, ...d.broken.map((x) => `- ${JSON.stringify(x)?.slice(0, 200)}`), "");
  if (withDone) {
    const cut = Date.now() - DONE_SHOW_DAYS * 86400_000;
    const done = d.todos.filter((t) => t.doneAt && keepDone(t.doneAt, cut)).sort((a, b) => b.doneAt!.localeCompare(a.doneAt!));
    lines.push(`## 済んだ（直近 ${DONE_SHOW_DAYS} 日・${done.length}）`);
    for (const t of done) lines.push(`- [${t.id}] ${t.title}（${t.doneAt!.slice(0, 10)}・${t.doneBy === "user" ? "あなた" : "秘書"}）`);
  }
  return lines.join("\n").trim();
}

// 1 件の中身（道具の todo_list に id を渡したとき）。ID の受け方・断り方は todo_update などと同じ
export function todoDetail(d: DeskState, id: string, closed?: Change) {
  const t = d.todos.find((x) => x.id === id);
  if (!t) {
    const w = d.works.find((x) => x.oldTodo === id);
    throw new Error(w ? `${id} は作業 ${w.id} に移った（task_list で読む）` : noTodo(id));
  }
  const state = t.doneAt ? `済んだ（${fmt(t.doneAt)}・${t.doneBy === "user" ? "あなた" : "秘書"}）` : stateText(t, markOf(taggedOf(d, t.id)));
  const c = chatOf(d, t.id);
  const ws = d.works.filter((w) => w.todo === t.id);
  const meta = [state, priorityText(t), weightText(t), t.due ? `期限：${t.due}` : "", pjText(t), t.ticket ? `元のチケット k${t.ticket}` : "", c.count ? `メッセージ ${c.count}` : "", ws.length ? `作業 ${ws.map((w) => w.id + (w.doneAt ? "（済）" : "")).join("・")}` : "", `更新 ${fmt(t.updatedAt)}`].filter(Boolean).join("・");
  const quote = t.quote ? `\n\n元の言葉（${t.link || "場所なし"}）：\n${t.quote.replace(/\r/g, "").trim().replace(/^/gm, "> ")}` : "";
  const why = t.doneAt && closed ? `\n\n閉じた理由（${fmt(closed.ts)}）：${closed.summary}\n${closed.detail}` : "";
  return `- [${t.id}] **${t.title}**（${meta}）${why}${quote}\n\n${t.body?.replace(/\r/g, "").trim() || "（本文なし）"}`;
}

// task_list・chat_read が 1 回に返す量（#542。大きい返り値がそのまま秘書の会話に残り、compaction を早める）。
// 見出し・案内を含めて READ_MAX 字まで。ROOM は中身の分で、残りは見出し・案内の分。
// 一覧の 1 件は、題名や付け先の数まで含めた全体を切る（どの欄が長くても上限を超えないように）。全文は id と offset で読む
const READ_MAX = 8000;
const ROOM = READ_MAX - 300;

// サロゲートペアの間では切らない
const cutAt = (s: string, i: number) => (/[\udc00-\udfff]/.test(s.charAt(i)) ? i - 1 : i);

// 先頭と末尾を残して中を省く（末尾も残すのは、済んだ作業の閉じた理由が memo の末尾に付くため）
function clip(s: string, head: number, tail: number, id: string) {
  if (s.length <= head + tail) return s;
  const a = cutAt(s, head);
  const b = cutAt(s, s.length - tail);
  return `${s.slice(0, a)}\n…（中略 ${b - a} 字。全文は id: "${id}" で読む）…\n${s.slice(b)}`;
}

// 1 件の全文を offset 字目から。分けたときは 1 行目が位置、続きがあれば最後の行が案内で、その間は原文のまま
function readPart(full: string, id: string, offset = 0) {
  const start = Math.max(Math.floor(offset) || 0, 0);
  if (!start && full.length <= ROOM) return full;
  if (start >= full.length) return `（ここより先はない。全 ${full.length} 字）`;
  const end = start + ROOM < full.length ? cutAt(full, start + ROOM) : full.length;
  const next = end < full.length ? `\n（続きがある。id: "${id}", offset: ${end} で読む）` : "";
  return `（${id} の ${start + 1}〜${end} 字目／全 ${full.length} 字）\n${full.slice(start, end)}${next}`;
}

// texts[at] を必ず入れ、lo 以上 hi 未満の範囲で前後へ、ROOM に入る分だけ広げる。返すのは [始め, 終わりの次]
function fit(texts: string[], at: number, lo: number, hi: number): [number, number] {
  let a = at;
  let b = at + 1;
  let used = texts[at].length;
  for (let grew = true; grew; ) {
    grew = false;
    if (a > lo && used + texts[a - 1].length + 1 <= ROOM) (used += texts[--a].length + 1), (grew = true);
    if (b < hi && used + texts[b].length + 1 <= ROOM) (used += texts[b++].length + 1), (grew = true);
  }
  return [a, b];
}

// 作業の一覧（道具の task_list）。開いているもの（all で、7 日以内に済んだものも）を from 件目から、入る分だけ。長いメモは中を省く（済んだものは末尾が閉じた理由）。id はその 1 件の全文
export function taskText(d: DeskState, all = false, a: { from?: number; id?: string; offset?: number } = {}) {
  const line = (w: Work) => {
    const t = w.todo ? d.todos.find((x) => x.id === w.todo) : undefined;
    const meta = [priorityText(w), w.due ? `期限：${w.due}` : "", w.todo ? `TODO ${w.todo}${t ? `「${t.title}」${t.doneAt ? "（済）" : ""}` : "（もう TODO にない）"}` : "", w.oldTodo ? `元 ${w.oldTodo}` : "", `更新 ${fmt(w.updatedAt)}`, w.doneAt ? `済 ${fmt(w.doneAt)}` : ""].filter(Boolean).join("・");
    return `- [${w.id}] **${w.title}**（${meta}）${w.memo ? `\n${w.memo.replace(/\r/g, "").trim().replace(/^/gm, "  ")}` : ""}`;
  };
  if (a.id) {
    const w = d.works.find((x) => x.id === a.id);
    if (!w) throw new Error(`作業がない: ${JSON.stringify(a.id)}（s12 の形）`);
    return readPart(line(w), w.id, a.offset);
  }
  const cut = Date.now() - DONE_SHOW_DAYS * 86400_000;
  const open = d.works.filter((w) => !w.doneAt).sort(byWorkPriority); // 優先度の順（同じなら足した順）
  const done = all ? d.works.filter((w) => w.doneAt && keepDone(w.doneAt, cut)).sort((a, b) => b.doneAt!.localeCompare(a.doneAt!)) : [];
  const texts = [...open, ...done].map((w) => clip(line(w), 500, 500, w.id));
  const start = Math.max(Math.floor(a.from ?? 1) || 1, 1) - 1;
  const end = start < texts.length ? fit(texts, start, start, texts.length)[1] : start;
  const lines: string[] = [];
  if (start < open.length || !start) lines.push(`## 開いている作業（${open.length}）`, ...texts.slice(start, Math.min(end, open.length)));
  if (all && end >= open.length) lines.push("", `## 済んだ（直近 ${DONE_SHOW_DAYS} 日・${done.length}）`, ...texts.slice(Math.max(start, open.length), end));
  if (start && start >= texts.length) lines.push(`（${start + 1} 件目はない。全 ${texts.length} 件）`);
  else if (end < texts.length) lines.push(`（続きがある。全 ${texts.length} 件のうち ${start + 1}〜${end} 件目。from: ${end + 1} で続きを読む${all ? "（all: true も渡す）" : ""}）`);
  return lines.join("\n").trim();
}

// チャットの読み取り（道具の chat_read）。1 行は `m12 [ユーザー] 11/24 08:10 → t5,t9  本文`。todo＝その付け先（t）が付いたもの、before＝その m より前、after＝その m より後、around＝その m の前後。古い順。
// limit 件のうち入る分だけ返す（指定なしと before は新しい方、after は古い方、around はその 1 通に近い方を残す）。長い本文は中を省き、id はその 1 通の全文
export function chatText(d: DeskState, a: { todo?: string; before?: string; after?: string; around?: string; limit?: number; id?: string; offset?: number }) {
  const line = (m: Message) => `${m.id} [${m.by === "user" ? "ユーザー" : "秘書"}] ${fmt(m.ts)}${m.todos.length ? ` → ${m.todos.join(",")}` : ""}${m.urgent ? " 急ぎ" : ""}  ${m.replyTo ? `（${m.replyTo} を引用）` : ""}${m.text}`;
  const known = (name: string, id: string) => {
    const m = d.messages.find((x) => x.id === id);
    if (!m) throw new Error(`${name} のメッセージがない: ${JSON.stringify(id)}（m12 の形）`);
    return m;
  };
  if (a.id) return readPart(line(known("id", a.id)), a.id, a.offset);
  const limit = Math.min(Math.max(Math.floor(a.limit ?? 30) || 30, 1), 100);
  let list = d.messages;
  if (a.todo) {
    if (/^s\d+$/.test(a.todo)) throw new Error(`作業 s はメッセージに付けられない: ${a.todo}（todo は TODO の ID（t12）で渡す）`);
    // ない付け先は断る（空の答えは「付いたものがない」と区別がつかない）。TODO を消したあとでも、付いたメッセージが残っていれば読める（済んだ TODO は消えずに残っている）。
    if (!d.todos.some((t) => t.id === a.todo) && !d.messages.some((m) => m.todos.includes(a.todo!))) throw new Error(noTodo(a.todo));
    list = list.filter((m) => m.todos.includes(a.todo!));
  }
  // [from, to) が読みたい範囲、at はその中で必ず残す 1 通
  let from: number;
  let to: number;
  let at: number;
  if (a.around) {
    at = list.findIndex((m) => m.id === a.around);
    if (at < 0) throw new Error(`around のメッセージがない${a.todo ? `（${a.todo} に付いたものの中に）` : ""}: ${JSON.stringify(a.around)}（m12 の形）`);
    from = Math.max(0, at - Math.floor(limit / 2));
    to = Math.min(list.length, from + limit);
  } else if (a.after) {
    known("after", a.after);
    at = from = list.filter((m) => mNum(m.id) <= mNum(a.after!)).length;
    to = Math.min(list.length, from + limit);
  } else {
    if (a.before) known("before", a.before);
    to = a.before ? list.filter((m) => mNum(m.id) < mNum(a.before!)).length : list.length;
    from = Math.max(0, to - limit);
    at = to - 1;
  }
  if (from >= to) return "（該当するメッセージはない）";
  const texts = list.slice(from, to).map((m) => clip(line(m), 1200, 300, m.id));
  const [i, j] = fit(texts, at - from, 0, texts.length);
  const lines = texts.slice(i, j);
  const same = a.todo ? "（todo も同じに渡す）" : "";
  if ((a.around || !a.after) && from + i > 0) lines.unshift(`（これより古いものがある。before: ${list[from + i].id} で続きを読む${same}）`);
  if ((a.around || a.after) && from + j < list.length) lines.push(`（これより新しいものがある。after: ${list[from + j - 1].id} で続きを読む${same}）`);
  return lines.join("\n");
}

// 画面の chat メッセージ：ひと窓分（before の前の新しい limit 件。既定 50・上限 200）。hasMore＝さらに古いものがある。
// 返事の before は、頼まれた文字列をそのまま返す（ない ID でも）。画面が、読み足しの返事と最初の窓（before なし）を取り違えないように。
// before は、m と数字の形なら、その ID があるかを問わず「番号が小さい」で絞る（さかのぼりの chat_tag で入った古い 1 件が手元の先頭でも、その先頭が消えたあとでも、読み足しが止まらない）。形の違うもの（番号 0 になる）には、最新の窓を返さず、空（hasMore なし）を返す（最新を「古い方」として混ぜると、順がずれる）
export function chatWindow(d: DeskState, before?: unknown, limit?: unknown) {
  const n = Math.min(Math.max(Math.floor(Number(limit)) || 50, 1), 200);
  const asked = typeof before === "string" && before ? before : undefined;
  const list = asked ? d.messages.filter((m) => mNum(m.id) < mNum(asked)) : d.messages;
  return { items: list.slice(-n), hasMore: list.length > n, ...(asked ? { before: asked } : {}) };
}

// 変化の一覧に、本文の前 → 後は出さない（説明は HTML で長く、読む量を減らすのが目的。要約 summary と詳細 detail で読む）。
// 画面に渡す前に落とす。記録（changes.jsonl）には残る
const noBody = <T extends { diff?: Diff[] }>(r: T): T => (r.diff?.some((x) => x.field === "body") ? { ...r, diff: r.diff.filter((x) => x.field !== "body") } : r);

// 画面の todoDetail メッセージ：その TODO（t か、作業 s）の付いたメッセージ・作業。
// 古い t の番号が作業に移っていれば movedTo（resolve は desk.resolveRef）。済んだ TODO には、閉じた理由 closed（closedOf は desk.closedOf）
export function todoDetailMsg(
  d: DeskState,
  id: string,
  resolve: (id: string) => { kind: "todo"; todo: Todo } | { kind: "work"; work: Work } | null,
  closedOf: (t: Todo) => Change | undefined,
) {
  const own = /^s\d+$/.test(id) ? d.works.find((w) => w.id === id) : undefined; // s の ID なら、その作業だけを受ける
  const r = own ? null : resolve(id);
  const closed = r?.kind === "todo" ? closedOf(r.todo) : undefined;
  return {
    id,
    todo: r?.kind === "todo" ? { ...r.todo, ...descView(r.todo.body), ok: okOf(r.todo) } : null, // 7 日より前に済んだ TODO も、ここから開ける（一覧と同じく ok を添える）
    ...(r?.kind === "work" ? { movedTo: r.work.id } : {}),
    ...(closed ? { closed: { ts: closed.ts, summary: closed.summary, detail: closed.detail } } : {}),
    works: (r?.kind === "work" ? [r.work] : own ? [own] : d.works.filter((w) => w.todo === id)).map(withWorkOk),
    messages: d.messages.filter((m) => m.todos.includes(id)),
    mark: r?.kind === "todo" && !r.todo.doneAt ? markOf(taggedOf(d, r.todo.id)) : null,
  };
}


export function ticketListText(d: DeskState, closed: boolean) {
  const list = [...d.tickets.values()].filter((t) => (closed ? t.status === "closed" : t.status === "open"));
  // 閉じたのに closedAt が無いもの（壊れた・古いファイル）は、いちばん古い扱いで並べる（落とさない）
  list.sort((a, b) => (closed ? (b.closedAt ?? "").localeCompare(a.closedAt ?? "") : b.updatedAt.localeCompare(a.updatedAt)));
  if (!list.length) return closed ? "閉じたチケットはない" : "開いているチケットはない";
  return list
    .slice(0, closed ? 30 : 200)
    .map((t) => {
      const last = t.posts.at(-1);
      const who = last?.by === "user" ? "ユーザー" : "秘書";
      return `k${t.id} ${t.title}（開いた人：${t.openedBy === "user" ? "ユーザー" : "秘書"}${t.todo ? `・TODO ${t.todo}` : ""}${closed ? `・閉じた：${t.closedBy === "user" ? "ユーザー" : "秘書"} ${fmt(t.closedAt)}` : ""}・最後の書き込み：${who} ${fmt(last?.ts ?? t.updatedAt)}）`;
    })
    .join("\n");
}

export function ticketText(t: Ticket) {
  const head = `k${t.id} ${t.title}\n状態：${t.status === "open" ? "開いている" : `閉じた（${t.closedBy === "user" ? "ユーザー" : "秘書"}・${fmt(t.closedAt)}）`}／開いた人：${t.openedBy === "user" ? "ユーザー" : "秘書"}${t.todo ? `／TODO ${t.todo}` : ""}`;
  const who = (b: By) => (b === "user" ? "ユーザー" : "秘書");
  // 同じ時刻なら、開き直した → 書き込み → 閉じた（書き込みで開き直す・一言を書いてから閉じる、が同じミリ秒になることがある）
  const lines = [
    ...(t.events ?? []).map((e) => ({ ts: e.ts, o: e.kind === "close" ? 2 : 0, s: `--- （出来事）${who(e.by)}が${e.kind === "close" ? "閉じた" : "開き直した"}（${fmt(e.ts)}）` })),
    ...t.posts.map((p) => ({ ts: p.ts, o: 1, s: `--- ${who(p.by)}（${fmt(p.ts)}）\n${p.text}` })),
  ].sort((a, b) => a.ts.localeCompare(b.ts) || a.o - b.o);
  return [head, ...lines.map((l) => l.s)].join("\n\n");
}

// 画面が TODO を読むときの規則。画面に同じ式を持たせず、規則（desk-types.ts）の答えをここで渡す：
// turns＝区分の並びと名前、turnNames＝記録に残る前の区分・前の段の名前も含めた名前。
// TODO ごとの ok＝区分・優先度・重さ・PJ が読めるか（読めなければ画面が「おかしい」と出す）。badDue＝期限として読めない値（TODO と変化の記録に出てくる分。画面は、ここにないものを日付として読む）
export const deskRules = () => ({
  turns: TURNS.map((id) => [id, TURN_LABEL[id]]),
  turnNames: { ...TURN_LABEL, ...OLD_TURN_LABEL, ...OLD_LANE_LABEL },
});
const okOf = (t: Todo) => ({ turn: t.turn === undefined || (TURNS as string[]).includes(t.turn), priority: t.priority === undefined || isPriority(t.priority), weight: t.weight === undefined || isWeight(t.weight), pj: t.pj === undefined || isPj(t.pj) }); // 値があって読めなければ false（無いのは読める。作業の withWorkOk と同じ）
const withWorkOk = (w: Work) => ({ ...w, ok: { priority: w.priority === undefined || isPriority(w.priority) } }); // 作業の優先度が読めるか（無いのは読める）

// 画面に渡すもの
export function snapshot(d: DeskState): DeskSnapshot {
  const cut = Date.now() - DONE_SHOW_DAYS * 86400_000;
  const shownTodos = d.todos.filter((t) => keepDone(t.doneAt, cut));
  // 済んでいないものは並べて渡す（画面は並べ直さない）。済んだものは今の順のまま（画面が済んだ順に並べる）
  const todos = [...shownTodos.filter((t) => !t.doneAt).sort(byPriority), ...shownTodos.filter((t) => t.doneAt)];
  const rows = changeRows(d.changes).map(noBody);
  const steps = Object.fromEntries(Object.entries(stepRecords(d.changes, rows)).map(([k, c]) => [k, noBody(c)]));
  const badDue = new Set<string>();
  const note = (v: unknown) => void (v !== undefined && v !== null && !isDue(v) && badDue.add(String(v)));
  for (const t of todos) note(t.due);
  for (const w of d.works) note(w.due);
  for (const r of rows) for (const x of r.diff ?? []) if (x.field === "due") (note(x.before), note(x.after));
  // 開いている作業は優先度の順（同じなら足した順）。済んだものは今の順のまま
  const shownWorks = d.works.filter((w) => keepDone(w.doneAt, cut));
  const worksShown = [...shownWorks.filter((w) => !w.doneAt).sort(byWorkPriority), ...shownWorks.filter((w) => w.doneAt)].map(withWorkOk);
  const todoChat: DeskSnapshot["todoChat"] = {};
  const mark: DeskSnapshot["mark"] = {};
  for (const t of todos) {
    const ms = taggedOf(d, t.id);
    if (ms.length) todoChat[t.id] = { count: ms.length, last: ms.at(-1)!.id };
    if (!t.doneAt) mark[t.id] = markOf(ms); // 済んだ TODO に印は出さない
  }
  // チャットの未読：既読の位置より新しい、TODO に付いていない秘書の書き込み（TODO に付いたものは TODO の印で見えるので数えない。ユーザー自身の書き込みは読むものではないので数えない）
  const readN = mNum(d.chatRead);
  const chatUnread = d.messages.filter((m) => m.by === "secretary" && !m.todos.length && mNum(m.id) > readN).length;
  return { ...deskRules(), badDue: [...badDue], todos: todos.map((t) => ({ ...t, ...descView(t.body), ok: okOf(t) })), next: d.next ?? null, changes: rows, steps, works: worksShown, todoChat, mark, chatLast: d.messages.at(-1)?.id ?? "", chatRead: d.chatRead, chatUnread, ...(d.readOnly ? { readOnly: d.readOnly } : {}) };
}

