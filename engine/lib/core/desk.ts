/**
 * 秘書の机：仕事の図のノード（version 4。計算と検査は public/js/flow-logic.js）・チャット（ユーザーと秘書の 1 本の会話）。チケットは過去の記録で、読むだけ。
 * 書くのはサーバーだけ（秘書は道具で、ユーザーは画面から）。ここは規則と保存。置き場は DeskStore（ファイルは adapters/files/desk-store.ts）、見せ方は desk-view.ts。
 *
 * 保存：ノードの変更は、写しに全部適用して検査し、記録（changes.jsonl）→ todo.json の順に書いて、書けたら手元に反映する（途中で失敗したら手元は変わらない）。
 * チャットのメッセージは chat.jsonl への追記が先で、書けたら手元に反映する
 *
 * 読み込みの最初に、前の版の todo.json を移す（desk-migrate.ts）。順は、控え → 済んだものを done-v3.json → version 4 で保存（ここで確定。途中で落ちてもやり直せる）。移せなければ読み取り専用
 */
import { randomBytes } from "node:crypto";
import type { ChatLine, DeskStore } from "./ports.ts";
import { DESK_VERSION, DIFF_FIELDS, type By, type Diff, type Message, type Ticket } from "./desk-types.ts";
import { markOf } from "./desk-types.ts";
import { nodesFromOld, readNodes } from "./desk-migrate.ts";
import { editNodes, singleOps, type EditOp, type EditResult } from "./node-edit.ts";
import type { Answer, Node } from "./node-types.ts";
import { readAnswer } from "./answer.ts";
import { backupSuffix, classify } from "./form.ts";
import * as view from "./desk-view.ts";
import { searchChat } from "./chat-search.ts";
import { noTodo } from "./desk-view.ts";

// 書き込みの検証。道具（秘書）からも画面（ユーザー）からも、机に書く前にここを通る。不正なら理由を付けて断る（何も保存しない）
const filled = (v: unknown, what: string) => {
  if (typeof v !== "string" || !v.trim()) throw new Error(`${what}が空`);
};

// 元の言葉（quote）と元の場所（link）の検証。場所が k27（過去のチケット）・m12（チャットのメッセージ）の形なら、そのユーザーの書き込みに言葉がそのまま入っていること（空白・改行の違いは見ない）
const noSpace = (s: string) => s.replace(/\s+/g, "");
// 場所の中にあるチケットの番号（k27 の形の語）。複数あれば全部
const ticketsOfLink = (link: string) => {
  const ids = new Set<number>();
  for (const m of link.matchAll(/(?<![A-Za-z0-9_.\-/])k(\d+)(?![A-Za-z0-9_:.\-/])/gi)) ids.add(Number(m[1])); // 画面の ref-scan.js と同じ拾い方：前後が英数字・_ . - /（あとは : も）なら拾わない（work/k5/design.md・github.com/org/k8-tools はチケットではない）
  return [...ids];
};
// 場所の中にあるメッセージの番号（m12 の形の語、または #/chat/m12 のリンク）
const messagesOfLink = (link: string) => {
  const ids = new Set<number>();
  for (const m of link.matchAll(/(?<![A-Za-z0-9_.\-/])m(\d+)(?![A-Za-z0-9_:.\-/])/gi)) ids.add(Number(m[1]));
  for (const m of link.matchAll(/#\/chat\/m(\d+)/g)) ids.add(Number(m[1]));
  return [...ids];
};
const MIN_QUOTE = 4; // 書き込みと照らす言葉の最小の長さ（空白を除く）。これより短い言葉は、書き込み 1 件の全文のときだけ通す

const NONCE_KEEP = 500; // 送信の重複よけに手元へ戻す nonce の数（新しいメッセージから）
const now = () => new Date().toISOString();
const diffOf = (was: Node, x: Node): Diff[] =>
  DIFF_FIELDS.flatMap((field) => {
    const [before, after] = [was[field], x[field]].map((v) => (v === undefined || v === null ? undefined : String(v)));
    return before === after ? [] : [{ field, ...(before !== undefined && { before }), ...(after !== undefined && { after }) }];
  });
const rid = (p: string) => `${p}${Date.now().toString(36)}${randomBytes(2).toString("hex")}`;
// 番号の ID（m12 → 12）
const numOf = (id: unknown, p = "t") => {
  const m = typeof id === "string" ? new RegExp(`^${p}(\\d+)$`).exec(id) : null;
  return m ? Number(m[1]) : 0;
};

export class Desk {
  nodes: Node[] = [];
  broken: unknown[] = []; // 形の読めない行（ノードとして扱わず、書き戻すときに残す）
  seq = 0; // 前の版の t・s の最大番号（引き継ぐだけ。新しい ID は n…）
  workSeq = 0;
  private nodeSeq = 0; // 記録に残る n の最大番号。todo.json が壊れて退けたあとも、同じ番号を使わない（古い回答や付け先が、新しいノードに付く）
  tickets = new Map<number, Ticket>(); // 過去の記録（読むだけ）
  messages: Message[] = []; // チャットの全件（古い順）
  chatRead = ""; // チャットの既読の位置（そこまで読んだメッセージの ID。全端末で 1 つ。進むだけ）
  msgSeq = 0;
  readOnly?: string; // 立っている間はすべての保存を断る
  private unreadBlocked = false; // 読めなかったファイルが理由で読み取り専用になっている（retryUnread の対象）
  private nonces = new Set<string>();

  constructor(
    private store: DeskStore,
    private onChange: (what: { todo?: boolean; chat?: string; yours?: Node[] }) => void, // yours は、保存した変更のうち通知するノード
    private log: (s: string) => void = () => {},
  ) {
    this.load();
  }

  // 読み込みで退けたものの知らせ（壊れた todo.json・移したことなど）。送るのは立て直しの 4 段目（ここでは控えるだけ）
  get startupNotes() {
    return this.store.notes;
  }

  private note(msg: string) {
    this.log(`机：${msg}`);
    this.store.notes.push(msg);
  }

  // 読み取り専用か、読めなかったファイルがある。読み込みの途中で、読めなかったものを空のまま保存しないための見張り
  private noWrites() {
    return !!this.readOnly || this.store.unread.length > 0;
  }

  // 読めなかったファイルがある間は、読み取り専用で起きる（読めなかったものを空のまま保存すると、中身を失う）
  private readOnlyIfUnread() {
    if (!this.store.unread.length) return;
    this.unreadBlocked = true;
    this.readOnly ??= `OneDrive などクラウドの未ダウンロードのファイルがあって読めなかった（${this.store.unread.join("・")}）。読めるようになるまで保存しない`;
  }

  // 読めなかったファイルを読み直す（OneDrive などの未ダウンロードが終わったかもしれない）。
  // 読めるようになっていれば、起きたときと同じ状態に戻す（restart しない）。戻したら true
  retryUnread(): boolean {
    if (!this.unreadBlocked) return false;
    const before = this.readOnly;
    this.unreadBlocked = false;
    this.readOnly = undefined; // 読み込みで、いまのファイルから理由を付け直す
    try {
      this.load();
    } catch (e) {
      // 読み直しに失敗した：中途半端に読めた状態で書かせない（読めなかったものを空のまま保存しない）
      this.readOnly = before;
      this.log(`机：読めなかったファイルを読み直せなかった（読み取り専用のまま）: ${e instanceof Error ? e.message : e}`);
      return false;
    }
    if (this.noWrites()) return false; // まだ読めない（ほかの理由の読み取り専用も、そのまま残る）
    this.log("机：読めなかったファイルが読めるようになったので、読み直した（読み取り専用を外した）");
    this.onChange({});
    return true;
  }

  private load() {
    this.store.forgetUnread(); // 読み直しのとき、前の「読めなかった」を持ち越さない
    this.tickets.clear();
    const t = this.store.loadTodos();
    let old: ReturnType<typeof nodesFromOld> | undefined; // 前の版から移すもの
    let from = 0;
    this.nodes = [];
    this.broken = [];
    if (t) {
      const form = classify(t.version, DESK_VERSION);
      if (form === "migrate") {
        from = Number.isInteger(t.version) ? t.version! : 1;
        old = nodesFromOld(t, now());
        for (const s of old.odd) this.log(`机：${s}`);
        ({ nodes: this.nodes, broken: this.broken, seq: this.seq, workSeq: this.workSeq } = old);
      } else {
        if (form === "newer") {
          // 新しい版が書いた todo.json：移さず・書き換えず、読み取り専用で起きる。秘書に知らせる
          const v = JSON.stringify(t.version);
          this.readOnly = `todo.json が新しい版の形（version ${v}）。この版は ${DESK_VERSION} までしか読めない`;
          this.note(`todo.json が新しい版の形（version ${v}）だった。この版のエンジンは version ${DESK_VERSION} までしか読めないので、机を読み取り専用で起こした（何も書き換えない）。ユーザーの画面には帯が出ている。チャット・ノードへの書き込みは断られるので、試さない。エンジンを新しい版へ上げれば直る`);
        }
        ({ nodes: this.nodes, broken: this.broken } = readNodes(Array.isArray(t.nodes) ? t.nodes : []));
        this.seq = Number.isInteger(t.seq) ? t.seq! : 0;
        this.workSeq = Number.isInteger(t.workSeq) ? t.workSeq! : 0;
      }
      if (this.broken.length) this.log(`机：形の読めない行が ${this.broken.length} 件ある（ノードとして扱わず、todo.json には残す）`);
    }
    this.loadChat();
    // 移しの知らせ（返事を待たせているもの）はチャットから作る。読めないうちに version 4 にすると、正しい一覧を届ける機会がなくなる
    const moved = !!old && !this.readOnly && !this.store.unread.includes("chat.jsonl") && this.saveMigrated(from, old.done);
    this.loadChatRead();
    // 中身は使うときに読むが、ここで番号を拾う（書き足す先が読めないことにも、起動のときに気づける）
    const used = [...this.store.loadChanges().map((c) => c.todo), ...this.messages.flatMap((m) => [...m.todos, m.quoteTodo, m.answer?.node])];
    this.nodeSeq = used.reduce((max, id) => Math.max(max, numOf(id ?? "", "n")), this.nodeSeq);
    for (const tk of this.store.loadTickets(!this.noWrites())) this.tickets.set(tk.id, tk);
    if (moved) this.note(this.migratedNote(from, old!.done));
    this.readOnlyIfUnread();
  }

  // 移した結果を残す。控え → 済んだもの → 本体（version 4）の順。どこかで失敗したら読み取り専用にする（本体を書くまでは前の版のままなので、次の起動でやり直せる）
  private saveMigrated(from: number, done: ReturnType<typeof nodesFromOld>["done"]): boolean {
    let step = "移す前の控えが作れない";
    try {
      const bak = this.store.backup(backupSuffix(from, DESK_VERSION));
      if (!bak) throw new Error("控えがない");
      step = "移した結果を保存できない";
      this.store.saveDone(done);
      this.saveNodes(this.nodes);
      this.log(`机：todo.json を version ${DESK_VERSION} に移した（控え ${bak}。ノード ${this.nodes.length} 件）`);
      return true;
    } catch (e) {
      this.readOnly = step;
      this.log(`机：${step}（読み取り専用にした）: ${e}`);
      return false;
    }
  }

  // 移したあと、秘書に 1 回だけ届ける知らせ
  private migratedNote(from: number, done: ReturnType<typeof nodesFromOld>["done"]) {
    const waiting = this.nodes.filter((x) => !x.doneAt && markOf(this.messages.filter((m) => m.todos.includes(x.id))) === "owed");
    return [
      `todo.json を、仕事の図の形（version ${DESK_VERSION}）に移した。TODO と作業はノードになり（ID は t12・s3 のまま）、一番上は PJ ごと（PJ のないものは「未整理」）。済んだ ${done.items.length + done.works.length} 件は done-v3.json に残し、node_read で読める。控えは todo.json.bak-v${from}-to-v${DESK_VERSION}-*。`,
      "道具は todo_*・task_* がなくなり、node_list・node_read・node_edit になった。agents/secretary/agent.md などに古い道具名があれば直す。",
      "移したあとの整理を、1 回だけする：(1)「未整理」のノードを、まとまりに移す。(2) 人の番のノードの kind（decide・check・hand・teach）を見直す（移した直後は全部 hand）。(3) 前後（after）を付ける。",
      waiting.length ? `返事を待たせているもの：\n${waiting.map((x) => `- ${x.id}「${x.title}」`).join("\n")}` : "返事を待たせているものはない。",
    ].join("\n");
  }

  // chat.jsonl を読む：msg を並べ、tag を順に当てる（付け先の全件なので、2 回当てても同じ）。番号は、読めない行にある番号も数える
  private loadChat() {
    const { lines, broken } = this.store.loadChat();
    const byId = new Map<string, Message>();
    const tagsOf = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
    // 返信の案は、文だけを 3 件までにそろえる（手で書き換えた行・前の版の行が混ざっても、画面が落ちないように）
    const suggestionsOf = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && !!x.trim()).slice(0, 3) : []);
    for (const l of lines) {
      if (l.k === "msg") {
        const { k: _k, ...m } = l;
        if (typeof m.id !== "string" || byId.has(m.id)) continue;
        const { quoteTodo, suggestions, ...rest } = m;
        const sugg = suggestionsOf(suggestions);
        byId.set(m.id, { ...rest, ...(typeof quoteTodo === "string" && quoteTodo ? { quoteTodo } : {}), ...(sugg.length ? { suggestions: sugg } : {}), todos: tagsOf(m.todos) });
      }
    }
    for (const l of lines) if (l.k === "tag") {
      const m = byId.get(l.msg);
      if (m && Array.isArray(l.todos)) m.todos = tagsOf(l.todos);
    }
    this.messages = [...byId.values()];
    this.msgSeq = Math.max(0, ...this.messages.map((m) => numOf(m.id, "m")));
    for (const l of broken) for (const x of l.matchAll(/"id"\s*:\s*"m(\d+)"/g)) this.msgSeq = Math.max(this.msgSeq, Number(x[1]));
    this.nonces = new Set(this.messages.slice(-NONCE_KEEP).flatMap((m) => (m.nonce ? [m.nonce] : [])));
    if (broken.length) this.note(`chat.jsonl に読めない行が ${broken.length} 件あった（その行だけ飛ばした。ほかの行は読めている）`);
  }

  // 既読の位置を読む。ファイルが無い（この仕組みの前から使っている・初めて）・壊れた・今のメッセージにない ID のときは、最後のメッセージまで読んだことにして書く（それまでの全部を未読にしない）
  private loadChatRead() {
    const id = this.store.loadChatRead(!this.noWrites()); // 読み取り専用・読めなかったファイルがあるあいだは、壊れていても退けない（何も書き換えない）
    if (id !== null && (id === "" || this.getMessage(id))) {
      this.chatRead = id;
      return;
    }
    this.chatRead = this.messages.at(-1)?.id ?? "";
    if (this.noWrites()) return;
    try {
      this.store.saveChatRead(this.chatRead);
    } catch (e) {
      this.log(`机：チャットの既読の位置を書けなかった（次の起動でも最後に合わせる）: ${e}`);
    }
  }

  // ---------------- 保存 ----------------

  // 読み取り専用の間は、すべての保存を断る
  writable() {
    if (this.readOnly) throw new Error(`机が読み取り専用（${this.readOnly}）。何も保存しない。仕組み係に知らせる`);
  }

  private saveNodes(nodes: Node[]) {
    this.writable();
    this.store.saveTodos({ version: DESK_VERSION, seq: this.seq, workSeq: this.workSeq, nodes: [...nodes, ...(this.broken as Node[])] });
  }

  // ---------------- ノード ----------------

  get(id: string) {
    return this.nodes.find((x) => x.id === id);
  }
  getMessage(id: string) {
    const n = numOf(id, "m");
    return n ? this.messages.find((m) => m.id === `m${n}`) : undefined; // 並びは番号順だが、探すのは ID（番号の書き方の違い m01 は別物として扱わない）
  }
  // 番号を引く：その ID のノード、なければ前の版で t から作業に移したノード（oldTodo）
  resolveRef(id: string): Node | undefined {
    return typeof id === "string" ? this.get(id) ?? this.nodes.find((x) => x.oldTodo === id) : undefined;
  }
  // 移さなかった古い記録（done-v3.json）から引く
  oldRecord(id: string) {
    const done = this.store.loadDone();
    return [...done.items, ...done.works].find((x) => x.id === id);
  }
  // 届いた回答（ユーザーのメッセージに付く。ノードには書かない）
  answers(): Answer[] {
    return this.messages.flatMap((m) => (m.by === "user" && m.answer ? [m.answer] : []));
  }

  // ノードの変更。全部通れば保存し、1 つでも通らなければ何も保存しない
  edit(by: By, a: { ops: EditOp[]; summary: string; detail: string }): EditResult {
    this.writable();
    filled(a.summary, "理由の要約（summary）");
    filled(a.detail, "理由の詳細（detail）");
    const ops = singleOps(a.ops);
    const r = editNodes({ last: this.nodeSeq, nodes: this.nodes, answers: this.answers(), by, at: now(), ops, checkQuote: (q, l) => this.checkQuote(q, l) });
    this.nodeSeq = r.added.reduce((max, x) => Math.max(max, numOf(x.id, "n")), this.nodeSeq);
    for (const x of r.touched) {
      const was = this.get(x.id);
      const action = !was ? "add" : x.doneAt && !was.doneAt ? (x.dropped ? "drop" : "done") : !x.doneAt && was.doneAt ? "reopen" : "update";
      const diff = was ? diffOf(was, x) : [];
      this.store.appendChange({ id: rid("c"), ts: now(), by, action, todo: x.id, title: x.title, summary: a.summary, detail: a.detail, ...(diff.length && { diff }) });
    }
    this.saveNodes(r.nodes);
    this.nodes = r.nodes;
    const tagged = this.tagLinked(by, ops, r.added);
    this.onChange({ todo: true, ...(r.yours.length ? { yours: r.yours.map((id) => this.get(id)!) } : {}) });
    for (const chat of tagged) this.onChange({ chat }); // 画面へ中身が届くのは chat に渡した 1 通だけなので、付けた分だけ配る
    return r;
  }

  // 操作の link に書いたチャットのメッセージに、そのノードを付ける（秘書の付け忘れを防ぐ）。今の付け先は残し、ないメッセージは飛ばす。付けたメッセージの ID を返す
  private tagLinked(by: By, ops: EditOp[], added: EditResult["added"]): string[] {
    const refs = new Map(added.map((x) => [x.ref, x.id]));
    const tagged = new Set<string>();
    let n = 0; // added は add の操作と同じ順
    for (const o of ops) {
      if (o.op !== "add" && o.op !== "set") continue;
      const node = o.op === "add" ? added[n++]!.id : (refs.get(o.id) ?? o.id!);
      for (const num of messagesOfLink(o.link ?? "")) {
        const m = this.getMessage(`m${num}`);
        if (!m || m.todos.includes(node)) continue;
        const todos = [...m.todos, node];
        this.appendTag(by, m, todos);
        m.todos = todos;
        tagged.add(m.id);
      }
    }
    return [...tagged];
  }

  // 画面の回答欄の中身を、チャットに書ける形にする（断るものは投げる）
  readAnswer(a: { id: string; rev: number; values: unknown }) {
    return readAnswer(this.nodes, this.answers(), a);
  }

  // ID を確かめる（付け先）。文の頭は「TODO がない」（画面の NO_TODO_RE が見る）
  private requireTag(id: unknown, what: string): void {
    if (typeof id !== "string" || !id) throw new Error(`${what}の ID が空（n1・t12・s3 の形で渡す）`);
    if (!this.get(id)) throw new Error(noTodo(id));
  }

  // 元の言葉と元の場所。どちらも空（空白だけも）は断る。場所がチケット・メッセージなら、そのユーザーの書き込みに言葉が入っているか確かめる
  checkQuote(quote: unknown, link: unknown) {
    filled(quote, "元の言葉（quote。ユーザーの文をそのまま引く）");
    filled(link, "元の場所（link。チャットのメッセージなら m12、過去のチケットなら k27 の形、ほかは URL かファイルのパス）");
    const tIds = ticketsOfLink(link as string);
    const mIds = messagesOfLink(link as string);
    if (!tIds.length && !mIds.length) return;
    const ts = tIds.map((n) => this.tickets.get(n)).filter((t): t is Ticket => !!t);
    const ms = mIds.map((n) => this.getMessage(`m${n}`)).filter((m): m is Message => !!m);
    if (!ts.length && !ms.length) throw new Error(`元の場所のチケット・メッセージがない: ${[...tIds.map((n) => `k${n}`), ...mIds.map((n) => `m${n}`)].join("・")}`);
    const um = ms.filter((m) => m.by === "user");
    if (!ts.length && !um.length) throw new Error(`元の場所の ${ms.map((m) => m.id).join("・")} は秘書のメッセージ（元の場所は、ユーザーのメッセージを指す）`);
    const q = noSpace(quote as string);
    const texts = [...ts.flatMap((t) => t.posts.filter((p) => p.by === "user").map((p) => p.text)), ...um.map((m) => m.text)];
    // どれか 1 つのユーザーの書き込みに入っていればよい。短い言葉は、書き込み 1 件の全文のときだけ（1〜2 字で何にでも当たるのを防ぐ）
    const found = texts.some((x) => noSpace(x) === q || (q.length >= MIN_QUOTE && noSpace(x).includes(q)));
    if (!found)
      throw new Error(`元の言葉が ${[...ts.map((t) => `k${t.id}`), ...um.map((m) => m.id)].join("・")} のユーザーの書き込みに見つからない（言い換えず、書き込みの文をそのまま引く。空白・改行の違いは見ない。空白を除いて ${MIN_QUOTE} 字に満たない言葉は、書き込み 1 件の全文のときだけ通る）`);
  }

  // ---------------- チャット ----------------

  // 同じ nonce で送られたメッセージ（なければ undefined）。画面の再送で二重にならないための確かめ
  messageOfNonce(nonce: unknown): Message | undefined {
    return typeof nonce === "string" && nonce && this.nonces.has(nonce) ? this.messages.findLast((x) => x.nonce === nonce) : undefined;
  }

  // 付け先（ノードの ID の並び）の検証：配列で、重ねず、どれも今のノード（済んだものも可）。すでに付いているものは確かめない（keep）
  checkTags(todos: unknown, keep: string[] = []): string[] {
    if (!Array.isArray(todos) || todos.some((x) => typeof x !== "string")) throw new Error("付け先（todos）はノードの ID（n1・t12・s3）の配列で渡す（付けないなら []）");
    const out = [...new Set(todos as string[])];
    for (const id of out) if (!keep.includes(id)) this.requireTag(id, "付け先");
    return out;
  }

  // 返信の案（suggestions）の検証：秘書のメッセージだけ、0〜3 件の空でない文。未指定・空配列は付けない（欄自体を作らない）
  checkSuggestions(suggestions: unknown, by: By): string[] {
    if (suggestions === undefined) return [];
    if (by !== "secretary") throw new Error("返信の案（suggestions）を付けられるのは、秘書のメッセージだけ");
    if (!Array.isArray(suggestions) || suggestions.length > 3 || suggestions.some((x) => typeof x !== "string" || !x.trim())) throw new Error("返信の案（suggestions）は 0〜3 件で、各項目は空でない文にする");
    return suggestions as string[];
  }

  // 引用の検証と付け先。replyTo（引用の元のメッセージの ID）は、秘書・ユーザーどちらのメッセージでもよい（なければ断る）。
  // 付け先は、tags（詳細の欄の TODO など）があればそれ（今の TODO にあるものだけ）、なければ引用の元と同じ TODO（元に付いていたものをそのまま写す。済み・古い版で消えたものも）。どちらもなければ undefined
  checkReply(replyTo: unknown, tags?: unknown): { replyTo?: string; todos?: string[] } {
    if (replyTo === undefined) return { todos: tags === undefined ? undefined : this.checkTags(tags) };
    const src = this.getMessage(replyTo as string); // 文字でないものは見つからない（numOf）
    if (!src) throw new Error(`引用の元のメッセージがない: ${JSON.stringify(replyTo)}`);
    return { replyTo: src.id, todos: tags === undefined ? [...src.todos] : this.checkTags(tags) };
  }

  // メッセージを足す。順は「検証 → 追記 → 手元に反映」（追記に失敗したら手元は変えない）。付け先は todos があればそれ（[] なら付けない）。
  // 秘書は todos を必ず渡す（1 メッセージ 1 議題。付けない問答は []）。ユーザーは省けば付け先なし（TODO の詳細の欄から送るときだけ付く）。同じ nonce がすでにあれば足さずに、そのメッセージを返す（dup）
  // quoteTodo：TODO の詳細の欄から送ったユーザーのメッセージの送り元（t）。付け先（todos）にも同じものを入れる（付け先は、あとで chat_tag で変わっても、quoteTodo は変わらない）
  // suggestions：秘書のメッセージに付く返信の案（0〜3 件）。空なら欄を作らない
  chatPost(by: By, a: { text: string; todos?: string[]; urgent?: boolean; nonce?: string; replyTo?: string; quoteTodo?: string; suggestions?: string[]; answer?: Message["answer"] }): { message: Message; dup: boolean } {
    this.writable();
    filled(a.text, "メッセージの文（text）");
    if (a.nonce !== undefined && (typeof a.nonce !== "string" || !a.nonce)) throw new Error("nonce は文字で渡す");
    const same = this.messageOfNonce(a.nonce);
    if (same) return { message: same, dup: true };
    if (a.todos === undefined && by === "secretary") throw new Error("付け先（todos）がない（その話のノードの ID を付ける。付け先の無い話・その場で済む問答は todos: []）");
    if (a.replyTo !== undefined && by !== "user") throw new Error("引用（replyTo）できるのは、ユーザーのメッセージだけ");
    if (a.quoteTodo !== undefined && by !== "user") throw new Error("quoteTodo を付けられるのは、ユーザーのメッセージだけ");
    if (a.answer !== undefined && by !== "user") throw new Error("回答（answer）を付けられるのは、ユーザーのメッセージだけ");
    const suggestions = this.checkSuggestions(a.suggestions, by);
    const tags = a.quoteTodo === undefined ? a.todos : [...new Set([a.quoteTodo, ...(a.todos ?? [])])]; // 送り元の TODO は、付け先にも入れる
    const r = this.checkReply(a.replyTo, tags);
    const todos = r.todos ?? [];
    // 番号は追記の前に進める：追記が途中で失敗しても（切れた行が残ることがある）、次のメッセージが同じ番号にならないように
    const m: Message = { id: `m${++this.msgSeq}`, ts: now(), by, text: a.text, todos, ...(suggestions.length ? { suggestions } : {}), ...(a.quoteTodo !== undefined ? { quoteTodo: a.quoteTodo } : {}), ...(a.answer ? { answer: a.answer } : {}), ...(a.urgent ? { urgent: true } : {}), ...(a.nonce ? { nonce: a.nonce } : {}), ...(r.replyTo ? { replyTo: r.replyTo } : {}) };
    this.store.appendChat({ k: "msg", ...m } satisfies ChatLine);
    this.messages.push(m);
    if (m.nonce) this.nonces.add(m.nonce);
    this.onChange({ chat: m.id });
    return { message: m, dup: false };
  }

  // 付け先の追記（tag の行 1 件）。読み直すと、その行の todos がそのまま付く
  private appendTag(by: By, m: Message, todos: string[]) {
    this.store.appendChat({ k: "tag", ts: now(), msg: m.id, todos, by });
  }

  // 付け先を全件で置き換える。新しく足す ID だけ確かめる（すでに付いていた ID は、済み・古い版で消えたものでもそのまま残せる）。ユーザーのメッセージにも付けられる
  chatTag(by: By, id: string, todos: string[]) {
    this.writable();
    const m = typeof id === "string" ? this.getMessage(id) : undefined;
    if (!m) throw new Error(`メッセージがない: ${JSON.stringify(id)}（m12 の形。chat_read で確かめる）`);
    const next = this.checkTags(todos, m.todos);
    this.appendTag(by, m, next);
    m.todos = next;
    this.onChange({ chat: m.id });
    return m;
  }

  // from から to までの範囲（両端を含み、ユーザー・秘書のどちらのメッセージにも）の付け先に、渡した ID を足す（今付いている付け先は消さない）。
  // 範囲の中にないメッセージ・ない TODO があれば、1 通も書かずに断る。足す ID は、書く前に全部確かめる
  chatTagRange(by: By, from: string, to: string, todos: string[]): { messages: Message[]; added: string[] } {
    this.writable();
    const a = numOf(from, "m"), b = numOf(to, "m");
    if (!a || !b || a > b) throw new Error(`範囲がおかしい: ${JSON.stringify(from)}〜${JSON.stringify(to)}（m12〜m20 の形で、始まりを終わりより前にする）`);
    const messages: Message[] = [];
    for (let n = a; n <= b; n++) {
      const m = this.getMessage(`m${n}`);
      if (!m) throw new Error(`範囲の中にメッセージがない: m${n}（${from}〜${to} の間。chat_read で確かめる）`);
      messages.push(m);
    }
    // 範囲のどれかに付いている ID は、済み・古い版で消えたものでも残せる（付け先は消さないので、そのまま残る）
    const added = this.checkTags(todos, messages.flatMap((m) => m.todos));
    let last = "";
    for (const m of messages) {
      const add = added.filter((x) => !m.todos.includes(x));
      if (!add.length) continue; // 足すものがなければ、そのメッセージには書かない
      const next = [...m.todos, ...add];
      this.appendTag(by, m, next);
      m.todos = next;
      last = m.id;
    }
    if (last) this.onChange({ chat: last }); // 画面へは 1 回（全部を配る）
    return { messages, added };
  }

  // チャットの既読の位置を進める（全端末で 1 つ）。ないメッセージは断る。今の位置と同じか古いときは何もしない（進むだけ。戻さない）。書けてから手元に反映し、進んだときだけ画面に配る。進んだかを返す
  markChatRead(id: string): boolean {
    this.writable();
    const m = typeof id === "string" ? this.getMessage(id) : undefined;
    if (!m) throw new Error(`メッセージがない: ${JSON.stringify(id)}（m12 の形）`);
    if (numOf(m.id, "m") <= numOf(this.chatRead, "m")) return false;
    this.store.saveChatRead(m.id);
    this.chatRead = m.id;
    this.onChange({});
    return true;
  }

  // ---------------- チケット（過去の記録。読むだけ） ----------------

  ticket(id: number) {
    return this.tickets.get(id);
  }

  // ---------------- 見せ方（desk-view.ts への取り次ぎ） ----------------

  nodeList(a: Parameters<typeof view.nodeList>[1]) {
    return view.nodeList(this, a);
  }
  nodeRead(id: string, part?: number) {
    const x = this.resolveRef(id);
    if (x) return view.nodeRead(this, x, this.store.loadChanges(x.id), part);
    const old = this.oldRecord(id);
    if (!old) throw new Error(noTodo(id));
    return view.oldRead(old, this.store.loadChanges(id), part);
  }
  // 画面の変化の一覧（node で絞る）
  changesPage(node?: string, before?: string) {
    return view.changesPage(this.store.loadChanges(), this.nodes, node, before);
  }
  todoDetailMsg(id: string) {
    return view.todoDetailMsg(this, id);
  }
  // 画面が持っていないノードを番号で引く（文中のリンク）。受け取った ID（max 件まで）すべてに答える。ないものは null（画面が答えを待ち続けないように）
  lookupRefs(ids: unknown, max: number) {
    const asked = (Array.isArray(ids) ? ids : []).filter((x): x is string => typeof x === "string").slice(0, max);
    return { nodes: Object.fromEntries(asked.map((id) => [id, this.resolveRef(id) ?? null])) };
  }
  chatText(a: Parameters<typeof view.chatText>[1]) {
    return view.chatText(this, a);
  }
  chatWindow(before?: unknown, limit?: unknown) {
    return view.chatWindow(this, before, limit);
  }
  chatSearch(a: { q?: unknown; from?: unknown; to?: unknown }) {
    return searchChat(this.messages, a);
  }
  ticketListText(closed: boolean) {
    return view.ticketListText(this, closed);
  }
  ticketText(t: Ticket) {
    return view.ticketText(t);
  }
  snapshot() {
    return view.snapshot(this);
  }
}
