// 机の見せ方：秘書が読む文（node_list・node_read・chat_read・ticket_*）と、画面に渡す形（snapshot ほか）。状態は持たず、机（desk.ts）の状態を受け取って文や形にするだけ
import { model, YOU } from "../../public/js/flow-logic.js";
import { DIFF_FIELDS, isDue, keepDone, markOf, type By, type Change, type Mark, type Message, type Ticket } from "./desk-types.ts";
import { sanitizeDesc } from "./desc-html.ts";
import type { Answer, Node } from "./node-types.ts";

export type DeskState = {
  nodes: Node[];
  broken: unknown[]; // 形の読めない行（ノードとして扱わず、書き戻すときに残す）
  tickets: Map<number, Ticket>;
  messages: Message[]; // チャットの全件（古い順）
  chatRead: string; // チャットの既読の位置（そこまで読んだメッセージの ID。"" は 1 通も読んでいない）
  readOnly?: string; // 立っている間はすべての保存を断る（理由の文）
  answers(): Answer[];
};

// 画面に渡すノード（カードは詳細を開いたときに渡す）。hasCard は、状態の計算（問いの準備中か）に要る
export type NodeSummary = Omit<Node, "card"> & { hasCard?: true };

// snapshot の返り値（画面の desk メッセージ）
export type DeskSnapshot = {
  nodes: NodeSummary[];
  tops: string[]; // 図と一覧に出す一番上のノード（nodes には、after の先の別の木も入る）
  answers: { node: string; rev: number }[]; // 画面も状態を同じ計算で出す
  todoChat: Record<string, { count: number; last: string }>; // 付け先ごとの関連メッセージ数・最後の m ID
  mark: Record<string, Mark>; // 開いているノードごとの印（付いたチャットの書き込みだけで決まる）
  badDue: string[]; // 期限として読めない値（画面はこれだけで読めるかを決める。util.js）
  chatLast: string; // 最後のメッセージの ID（"m12"。1 通もなければ ""）。画面が、文中の m の ID に実際のメッセージがあるかを見るのに使う
  chatRead: string; // 既読の位置（そのメッセージまで読んだ。全端末で 1 つ）。それより新しいメッセージが未読
  chatUnread: number; // チャットの未読の数（既読の位置より新しい、ノードに付いていない秘書の書き込み。付いたものは印で見えるので数えない）
  readOnly?: string;
};

export const DONE_SHOW_DAYS = 7; // 済んだものを画面に出す日数

export const noTodo = (id: unknown) => `TODO がない: ${id}（ID は t12 の形。新しいものは n12。node_list で確かめる）`;

// 日時。無い・読めない値でも落とさず「日時不明」と出す（閉じたのに closedAt が無いチケットなど）
export const fmt = (iso?: string) => (iso && !isNaN(Date.parse(iso)) ? new Date(iso).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "日時不明");
// request で頼むときに届ける文：頼む中身（message）の後ろに、サーバーが元の言葉と元の場所を添える（受けた係が、要約でなく元の言葉を直接読めるように）
export const requestText = (message: string, node: string, quote: string, link: string) =>
  `${message.trimEnd()}\n\nノード：${node}（report の node に付ける）\n\n--- 元の言葉（サーバーが添えた。言い換えずに、これに応える）\n${quote.trim().replace(/\r/g, "").replace(/^/gm, "> ")}\n元の場所：${link.trim()}`;

// node_list・node_read・chat_read が 1 回に返す量（#542。大きい返り値がそのまま秘書の会話に残り、compaction を早める）。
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
    // ない付け先は断る（空の答えは「付いたものがない」と区別がつかない）。ノードがなくなっていても、付いたメッセージが残っていれば読める
    if (!d.nodes.some((x) => x.id === a.todo) && !d.messages.some((m) => m.todos.includes(a.todo!))) throw new Error(noTodo(a.todo));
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

// ---------------- ノード ----------------

const STATE_LABEL = { done: "済", later: "まだ", ai: "AI", wait: "待ち", preparing: "問いの準備中", answered: "回答済み", you: "あなたの番" } as const;
export type NodeState = keyof typeof STATE_LABEL;
export const NODE_STATES = Object.keys(STATE_LABEL) as NodeState[];

const modelOf = (d: DeskState) => model(d.nodes, d.answers());
const byPriority = (a: Node, b: Node) => (b.priority ?? -1) - (a.priority ?? -1);

// 一覧の 1 行。親は中の葉の集計
function nodeLine(M: ReturnType<typeof modelOf>, x: Node, indent = "") {
  const title = `${indent}- [${x.id}] ${x.title.slice(0, 120)}`;
  const after = x.after.length ? `after ${x.after.join(",")}` : "";
  if (M.kids.get(x.id).length) {
    const n = M.sum(x);
    return `${title}（あなた ${n.you}・AI ${n.ai}・待ち ${n.wait}・まだ ${n.later}・済 ${n.done}/${n.total}${n.due ? `・期限 ${n.due}` : ""}${after && `・${after}`}）`;
  }
  const state = M.state(x) as NodeState;
  const meta = [x.dropped ? "取りやめ" : STATE_LABEL[state], x.kind === "ai" || x.kind === "wait" || !x.kind ? "" : YOU[x.kind], x.priority === undefined ? "" : `優先度 ${x.priority}`, x.due ? `期限 ${x.due}` : "", x.urgent ? "急ぎ" : "", x.who ? `担当 ${x.who.slice(0, 40)}` : "", after];
  return `${title}（${meta.filter(Boolean).join("・")}）${x.note ? ` ${x.note.slice(0, 120)}` : ""}`;
}

// 見出し・案内を含めて READ_MAX 字まで。from 件目から、入る分だけ
function page(head: string, lines: string[], from = 1) {
  if (!lines.length) return `${head}\n（該当するノードはない）`;
  const start = Math.max(Math.floor(from) || 1, 1) - 1;
  if (start >= lines.length) return `（${start + 1} 件目はない。全 ${lines.length} 件）`;
  const end = fit(lines, start, start, lines.length)[1];
  const more = end < lines.length ? [`（続きがある。全 ${lines.length} 件のうち ${start + 1}〜${end} 件目。from: ${end + 1} で続きを読む）`] : [];
  return [head, ...lines.slice(start, end), ...more].join("\n");
}

// 道具の node_list。引数なしは、一番上の集計とあなたの番だけ
export function nodeList(d: DeskState, a: { in?: string; depth?: number; state?: NodeState; from?: number }) {
  const M = modelOf(d);
  const root = a.in ? M.byId.get(a.in) : undefined;
  if (a.in && !root) throw new Error(noTodo(a.in));
  const tops: Node[] = root ? M.kids.get(root.id) : d.nodes.filter((x) => !x.in);
  if (a.state) {
    const leaves = (root ? M.leavesOf(root) : M.leaves).filter((x: Node) => M.state(x) === a.state).sort(byPriority);
    return page(`## ${STATE_LABEL[a.state]}（${leaves.length}）`, leaves.map((x: Node) => nodeLine(M, x)), a.from);
  }
  const depth = Math.max(Math.floor(a.depth ?? 1) || 1, 1);
  const walk = (x: Node, level: number): string[] => [nodeLine(M, x, "  ".repeat(level)), ...(level + 1 < depth ? M.kids.get(x.id).flatMap((k: Node) => walk(k, level + 1)) : [])];
  const lines = tops.flatMap((x) => walk(x, 0));
  if (root) return page(`## ${nodeLine(M, root)}`, lines, a.from);
  if (a.depth === undefined) {
    const yours = M.leaves.filter((x: Node) => M.state(x) === "you" && x.in).sort(byPriority);
    lines.push(...(yours.length ? [`## あなたの番（${yours.length}）`, ...yours.map((x: Node) => nodeLine(M, x))] : []));
  }
  if (d.broken.length) lines.push(`## 形の読めない行（${d.broken.length}。todo.json に残してある）`, ...d.broken.map((x) => `- ${JSON.stringify(x)?.slice(0, 200)}`));
  return page("## 一番上", lines, a.from);
}

const quoted = (s: string) => s.replace(/\r/g, "").trim().replace(/^/gm, "> ");
const whyOf = (changes: Change[]) => changes.slice(-5).map((c) => `- ${fmt(c.ts)} ${c.summary}：${c.detail}`);

// 道具の node_read：詳細・カード・回答・直接の前後
export function nodeRead(d: DeskState, x: Node, changes: Change[], offset?: number) {
  const M = modelOf(d);
  const name = (id: string) => `[${id}] ${M.byId.get(id).title}${M.isDone(id) ? "（済）" : ""}`;
  const answers = d.messages.filter((m) => m.by === "user" && m.answer?.node === x.id);
  const section = (title: string, lines: string[]) => (lines.length ? [`\n${title}`, ...lines] : []);
  const fields = (["who", "weight", "memoAt", "doneAt", "doneBy", "doneNote", "oldTodo", "updatedAt"] as const).filter((k) => x[k] !== undefined).map((k) => `${k}: ${x[k]}`);
  const full = [
    nodeLine(M, x),
    ...(x.in ? [`中にある場所: ${M.ancestors(x.id).reverse().map(name).join(" > ")}`] : []),
    `問いの版: ${x.askRev}`,
    ...fields,
    ...section("元の言葉", x.quote || x.link ? [...(x.quote ? [quoted(x.quote)] : []), `元の場所: ${x.link ?? "なし"}`] : []),
    ...section("メモ", x.memo ? [x.memo] : []),
    ...section("カード", x.card ? [JSON.stringify(x.card, null, 1)] : []),
    ...section("回答", answers.map((m) => `${m.id}（版 ${m.answer!.rev}）${fmt(m.ts)}: ${m.text}\n${JSON.stringify(m.answer!.values)}`)),
    ...section("直接の前", M.directBefore(x).map(name)),
    ...section("直接の後", M.directAfter(x).map(name)),
    ...section("中のノード", M.kids.get(x.id).map((k: Node) => nodeLine(M, k))),
    ...section("変更の理由（新しい 5 件）", whyOf(changes)),
  ].join("\n");
  return readPart(full, x.id, offset);
}

// 移さなかった古い記録（done-v3.json の TODO・作業）
export function oldRead(old: { id: string; title?: unknown }, changes: Change[], offset?: number) {
  const full = [`[${old.id}] ${String(old.title)}（前の版で済んだ記録）`, JSON.stringify(old, null, 1), ...whyOf(changes)].join("\n");
  return readPart(full, old.id, offset);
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

// ---------------- 画面に渡すもの ----------------

// チャット：m の番号（m12 → 12）
const mNum = (id: string) => Number(/^m(\d+)$/.exec(id)?.[1] ?? 0);
// そのノードに付いたメッセージ（古い順）。印はこの書き込みだけから決まる
const taggedOf = (d: DeskState, id: string) => d.messages.filter((m) => m.todos.includes(id));

// 画面の todoDetail メッセージ：ノード（カード込み。HTML の材料は無害化する）と、付いたメッセージ。
// path（外側からの題名）と parent（中にノードがある）は、snapshot にない古いノードを開くときに要る
export function todoDetailMsg(d: DeskState, ref: string) {
  // 前の版の番号（oldTodo）でも引ける。返事の id は聞かれた番号のまま（node.id が今の番号）
  const x = d.nodes.find((n) => n.id === ref) ?? d.nodes.find((n) => n.oldTodo === ref);
  const id = x?.id ?? ref;
  const materials = x?.card?.materials?.map((m) => (m.type === "html" ? { ...m, html: sanitizeDesc(m.html) } : m));
  const node = x && materials ? { ...x, card: { ...x.card, materials } } : (x ?? null);
  const M = x && modelOf(d);
  const path = M ? M.ancestors(id).reverse().map((a: string) => M.byId.get(a).title) : [];
  return { id: ref, node, path, parent: !!M && M.kids.get(id).length > 0, messages: taggedOf(d, id), mark: x && !x.doneAt ? markOf(taggedOf(d, id)) : null };
}

// 画面に渡すノード：開いた葉があるか、済んでから日が浅いものがある一番上の中身全部（tops）と、
// after で指す別の木のノード（中の葉まで。状態が中の葉で決まるため）と祖先
function shownNodes(d: DeskState): { tops: string[]; nodes: NodeSummary[] } {
  const M = modelOf(d);
  const cut = Date.now() - DONE_SHOW_DAYS * 86400_000;
  const tops = [...new Set<string>(M.leaves.filter((x: Node) => keepDone(x.doneAt, cut)).map((x: Node) => M.rootOf(x).id))];
  const shown = new Set<string>(d.nodes.filter((x) => tops.includes(M.rootOf(x).id)).map((x) => x.id));
  const subtree = (id: string): string[] => [id, ...M.kids.get(id).flatMap((k: Node) => subtree(k.id))];
  // 足したノードの after もたどる
  for (const id of shown) for (const p of M.byId.get(id).after) for (const n of [...subtree(p), ...M.ancestors(p)]) shown.add(n);
  const nodes = d.nodes.filter((x) => shown.has(x.id)).map(({ card, ...x }): NodeSummary => (card ? { ...x, hasCard: true } : x));
  return { tops: d.nodes.filter((x) => tops.includes(x.id)).map((x) => x.id), nodes };
}

export const CHANGES_PAGE = 50;

// 変化の一覧：新しい順に一定の件数。before（前の返事の最後の記録の ID）より古いものが続き。
// 前の版の記録のうち、秘書の作業の控え（agent）と、ユーザーの発言の写し（mirror）は出さない。
// 前の版の番号（oldTodo）の記録は、今の番号にして返す（押すと今のノードが開き、絞り込みにも入る）
export function changesPage(all: Change[], nodes: Node[], node?: string, before?: string) {
  const moved = new Map(nodes.flatMap((x): [string, string][] => (x.oldTodo ? [[x.oldTodo, x.id]] : [])));
  const now = (id: string) => moved.get(id) ?? id;
  const list = all
    .filter((c) => !c.mirror && c.audience !== "agent" && (!node || now(c.todo) === now(node)))
    .map((c) => ({ ...c, todo: now(c.todo) }))
    .reverse();
  const from = before ? list.findIndex((c) => c.id === before) + 1 : 0;
  const items = list.slice(from, from + CHANGES_PAGE).map(({ id, ts, by, action, todo, title, summary, detail, diff }) => {
    const shown = Array.isArray(diff) ? diff.filter((x) => DIFF_FIELDS.includes(x?.field)) : [];
    return { id, ts, by, action, todo, title, summary, detail, ...(shown.length && { diff: shown }) };
  });
  return { items, hasMore: from + items.length < list.length };
}

export function snapshot(d: DeskState): DeskSnapshot {
  const { tops, nodes } = shownNodes(d);
  const todoChat: DeskSnapshot["todoChat"] = {};
  const mark: DeskSnapshot["mark"] = {};
  for (const x of nodes) {
    const ms = taggedOf(d, x.id);
    if (ms.length) todoChat[x.id] = { count: ms.length, last: ms.at(-1)!.id };
    if (!x.doneAt) mark[x.id] = markOf(ms);
  }
  // ユーザー自身の書き込みは読むものではないので数えない
  const readN = mNum(d.chatRead);
  const chatUnread = d.messages.filter((m) => m.by === "secretary" && !m.todos.length && mNum(m.id) > readN).length;
  const badDue = [...new Set(nodes.filter((x) => x.due !== undefined && x.due !== null && !isDue(x.due)).map((x) => String(x.due)))];
  const shownIds = new Set(nodes.map((x) => x.id));
  const answers = d.answers().filter((a) => shownIds.has(a.node)).map(({ node, rev }) => ({ node, rev }));
  return { nodes, tops, answers, todoChat, mark, badDue, chatLast: d.messages.at(-1)?.id ?? "", chatRead: d.chatRead, chatUnread, ...(d.readOnly ? { readOnly: d.readOnly } : {}) };
}
