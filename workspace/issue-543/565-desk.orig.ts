/**
 * 秘書の机：TODO（今の状態）・作業（秘書がやること）・チャット（ユーザーと秘書の 1 本の会話）・TODO の変化（差分の記録。既読の管理はしない）。チケットは過去の記録で、読むだけ。
 * 書くのはサーバーだけ（秘書は道具で、ユーザーは画面から）。ここは規則と、保存の 1 かたまり（tx）。置き場は DeskStore（ファイルは adapters/files/desk-store.ts）、見せ方は desk-view.ts。
 *
 * 保存の 1 かたまり：1 回の書き込みは、変化の記録 → todo.json（番号を持つので最後）の順に書く。
 * どこかで失敗したら、手元の状態を書く前に戻して、例外をそのまま投げる（画面・秘書には失敗として返る）。
 * 番号（seq・workSeq・msgSeq）だけは戻さない（記録が先に書かれていても、次の番号が重ならないように）。
 * 記録だけ書かれて TODO がない、という残りは許す（読み込みで seq を記録全体から戻すので、番号は重ならない）。
 * チャットのメッセージは chat.jsonl への追記が先で、書けたら手元に反映する（追記に失敗したら手元は変えない）
 *
 * 読み込みの最初に、前の形の todo.json を今の形（区分 2 つ・version 3）に移す（desk-migrate.ts）。移せなければ読み取り専用（readOnly）で、すべての保存を断る
 */
import { randomBytes } from "node:crypto";
import type { ChatLine, DeskStore } from "./ports.ts";
import { audienceOf, DESK_VERSION, isDue, isPriority, isWeight, keepDone, PJ_MAX, TURNS, TURN_LABEL, WEIGHT_LABEL, WEIGHTS, type By, type Change, type Diff, type Field, type Message, type Todo, type Turn, type Ticket, type Weight, type Work } from "./desk-types.ts";
import { fixDues, migrateToChat, migrateTurns, normalizeChange, normalizeTodos, normalizeWorks, oddTodoNotes } from "./desk-migrate.ts";
import { backupSuffix, classify } from "./form.ts";
import * as view from "./desk-view.ts";
import { searchChat } from "./chat-search.ts";
import { noTodo } from "./desk-view.ts";
import { descView, type DescBody } from "./desc-html.ts";

// 書き込みの検証。道具（秘書）からも画面（ユーザー）からも、机に書く前にここを通る。不正なら理由を付けて断る（何も保存しない）
const filled = (v: unknown, what: string) => {
  if (typeof v !== "string" || !v.trim()) throw new Error(`${what}が空（空白だけも不可）`);
};
const checkTurn = (l: unknown) => {
  if (!TURNS.includes(l as Turn)) throw new Error(`区分（turn）は ${TURNS.map((t) => `${t}（${TURN_LABEL[t]}）`).join("・")}だけ（ボールの所在は、TODO に付いたチャットの書き込みから出るので、付けないのがふつう＝無印）。渡した値：「${l}」`);
};
// 優先度。足すときは必須（TODO も作業も。無いのは断る。読み込んだ前の版の、優先度のないものは今までどおり読める。点検が拾う）。外せない（変えるときの null も断る。0 は「いちばん低い」という値）
export const checkPriority = (p: unknown) => {
  if (p === undefined) throw new Error("優先度（priority）は必須（0〜100 の整数。大きいほど先）");
  if (!isPriority(p)) throw new Error(`優先度（priority）は 0〜100 の整数（大きいほど先）。渡した値：${JSON.stringify(p)}`);
};
// 重さ（軽・中・重。秘書だけが付ける）。付けなくてよい（前の版の TODO や、秘書が付けなかったものは無いまま）。値は 3 つだけ
export const checkWeight = (w: unknown) => {
  if (!isWeight(w)) throw new Error(`重さ（weight）は ${WEIGHTS.map((x) => `${x}（${WEIGHT_LABEL[x]}）`).join("・")}のどれか。渡した値：${JSON.stringify(w)}`);
};
// 本文は、空文字（足すときは「なし」、変えるときは「消す」）か、中身のある文だけ
const checkBody = (b: unknown) => {
  if (b !== undefined && typeof b !== "string") throw new Error("本文（body）は文字で渡す");
  if (typeof b === "string" && b && !b.trim()) throw new Error("本文（body）が空白だけ（本文がなければ省く。消すときは空文字）");
};
// PJ（案件）の札。自由文の短い 1 行（前後の空白は落とし、中の空白は 1 つにまとめる）。空（空白だけも）は「なし」（足すときは付けない・変えるときは消す）。
// 見出しに出るので長すぎる値は断る（切ると、書いた人と見出しの値が静かに食い違う）
const pjOf = (p: string) => p.replace(/\s+/g, " ").trim();
export const checkPj = (p: unknown) => {
  if (p === undefined) return;
  if (typeof p !== "string") throw new Error(`PJ は文字で渡す（消すときは空文字）。渡した値：${JSON.stringify(p)}`);
  if (pjOf(p).length > PJ_MAX) throw new Error(`PJ が長すぎる（${PJ_MAX} 字まで。値ごとに見出しでまとめるので短く書く）。渡した値：「${p}」`);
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

export function checkDue(s: string) {
  if (!isDue(s)) throw new Error(`期限は日付だけで書く（YYYY-MM-DD。例 2026-11-12）。「今日」・曜日・時刻・文は入れられない（曜日は画面が付ける。時刻や補足は本文に書く）。渡した値：「${s}」`);
}

const FIELDS: Field[] = ["turn", "title", "priority", "weight", "due", "pj", "body", "quote", "link"];
const fieldOf = (t: Todo, f: Field) => (t[f] === undefined || t[f] === "" ? undefined : String(t[f]));

const CHANGES_KEEP = 500; // 手元に持つ変化の数（ファイルには全部残る）
const HISTORY_KEEP = 30; // 手元に持つ TODO ごとの記録の数（開いた TODO の分。古いものから捨てる）
const NONCE_KEEP = 500; // 送信の重複よけに手元へ戻す nonce の数（新しいメッセージから）
const NEXT_MAX = 120; // 次の一手の長さ（画面の 1 行に収まるくらい）
const oneLine = (s: string) => s.replace(/\s+/g, " ").trim(); // 次の一手は、書くときも読むときも空白を 1 つにまとめる
const now = () => new Date().toISOString();
const rid = (p: string) => `${p}${Date.now().toString(36)}${randomBytes(2).toString("hex")}`;
const stamp = () => new Date().toISOString().replace(/[-:]/g, "").replace(/\..*/, "");
// 番号の ID（t12 → 12）
const numOf = (id: unknown, p = "t") => {
  const m = typeof id === "string" ? new RegExp(`^${p}(\\d+)$`).exec(id) : null;
  return m ? Number(m[1]) : 0;
};

export type TodoRef = { kind: "todo"; todo: Todo } | { kind: "work"; work: Work };

export class Desk {
  todos: Todo[] = [];
  broken: unknown[] = []; // 形の読めない行（TODO として扱わず、書き戻すときに残す）
  seq = 0;
  workSeq = 0;
  next?: { text: string; at: string }; // 次の一手（秘書が書く 1 行。TODO 画面のいちばん上に出す）
  changes: Change[] = [];
  tickets = new Map<number, Ticket>(); // 過去の記録（読むだけ）
  works: Work[] = []; // 作業（済んだものも消さない）
  messages: Message[] = []; // チャットの全件（古い順）
  chatRead = ""; // チャットの既読の位置（そこまで読んだメッセージの ID。全端末で 1 つ。進むだけ）
  msgSeq = 0;
  readOnly?: string; // 立っている間はすべての保存を断る
  private unreadBlocked = false; // 読めなかったファイルが理由で読み取り専用になっている（retryUnread の対象）
  private nonces = new Set<string>();
  private history = new Map<string, Change[]>(); // TODO ごとの記録の全部（changes.jsonl の読み直しを、その TODO に記録が足されたときだけにする。HISTORY_KEEP 件まで）

  constructor(
    private store: DeskStore,
    private onChange: (what: { todo?: boolean; chat?: string }) => void,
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

  // 移したときの知らせ。v2 からの移しは区分の片づけだけなので短く、v1 からは、そのあとに 1 回だけする手順も書く
  private migratedNote(from: number, turnFix: { cleared: number; waiting: number }) {
    const mark = "ボールは区分ではなく、TODO に付いた書き込みから出る印（新規・返信あり・実施中）で見る。受けるだけの返事（「進めます」など）は TODO に付けない（付けると印が実施中に戻る）";
    if (from < 2)
      return `todo.json を、区分 2 つ（無印・待ち）の形（version ${DESK_VERSION}）に移した。作業 ${this.works.length} 件・TODO ${this.todos.length} 件。控えは todo.json.bak-v${from}-to-v${DESK_VERSION}-*。移したあとの手順を、1 回だけする。(1) 全 TODO の区分を見直す（移した直後は全部「無印」。外の人の返事を待っているものだけ waiting（待ち）を付ける。ユーザーのボールでないものは TODO にせず作業 s にする）。(2) 開いていたチケットを、TODO があれば付け先（t）を付けて、チャットで 1 件ずつ出し直す（まだ出していない話は、その話の作業 s の memo の先頭に「出す話：」で置き、優先度の順に 1 つずつ出す。元のチケットの k 番号を添える。チケットの書き込みは移さない）。(3) 作業 s の memo を見て、今の状況に合わないものを直す。${mark}`;
    return `todo.json を、区分 2 つ（無印・待ち）の形（version ${DESK_VERSION}）に移した（前の区分 3 つのうち「あなたの番」「秘書が対応中」${turnFix.cleared} 件を無印にした。待ち ${turnFix.waiting} 件はそのまま）。控えは todo.json.bak-v${from}-to-v${DESK_VERSION}-*。${mark}`;
  }

  private load() {
    this.store.forgetUnread(); // 読み直しのとき、前の「読めなかった」を持ち越さない
    this.history.clear(); // 読めなかったあいだに控えた記録（空）を持ち越さない（読めるようになったら読み直す）
    this.tickets.clear();
    const t = this.store.loadTodos();
    let works: Work[] = [];
    let migrated = 0; // 移した前の版（0 は移していない）
    let turnFix: { cleared: number; waiting: number } = { cleared: 0, waiting: 0 };
    if (t) {
      let raw: unknown[] = Array.isArray(t.items) ? t.items : [];
      let unreadable: unknown[] = []; // 前の版から移せなかった行（TODO にせず、書き戻しでも残す）
      const readWorks = () => Array.isArray(t.works) ? normalizeWorks(t.works.filter((w) => w && typeof w === "object" && typeof w.id === "string" && w.id)) : [];
      const form = classify(t.version, DESK_VERSION);
      if (form === "newer") {
        // 新しい版が書いた todo.json（version 4 以上など）：形が分からないので、移さず・書き換えず、読み取り専用で起きる。秘書に知らせる
        const v = JSON.stringify(t.version);
        this.readOnly = `todo.json が新しい版の形（version ${v}）。この版は ${DESK_VERSION} までしか読めない`;
        this.note(`todo.json が新しい版の形（version ${v}）だった。この版のエンジンは version ${DESK_VERSION} までしか読めないので、机を読み取り専用で起こした（何も書き換えない）。ユーザーの画面には帯が出ている。チャット・TODO・作業への書き込みは断られるので、試さない。エンジンを新しい版へ上げれば直る`);
        works = readWorks();
      } else if (form === "migrate") {
        // 前の形：今の形（区分 2 つ・version 3）に移す。移すのは最初の 1 回だけ（version が 3 になる）。移す前に控えを作り、作れなければ読み取り専用
        const from = Number.isInteger(t.version) ? t.version! : 1;
        if (from < 2) {
          // 段（lane）から、TODO（無印）と作業（s）へ
          const m = migrateToChat(t, now());
          for (const s of m.odd) this.log(`机：${s}`);
          raw = m.todos;
          unreadable = m.broken;
          works = m.works;
          this.workSeq = m.workSeq;
        } else works = readWorks();
        turnFix = migrateTurns(raw); // version 2 の区分（あなたの番・秘書が対応中）は無印に、待ちはそのまま
        migrated = from;
        // v2 で区分を直すものが 1 件も無ければ中身は変わらない（version を書き戻すだけ）ので、控えも知らせも作らない
        if (from < 2 || turnFix.cleared) {
          let bak: string | null = null;
          try {
            bak = this.store.backup(backupSuffix(from, DESK_VERSION));
          } catch (e) {
            this.log(`机：移す前の控えを作れなかった: ${e}`);
          }
          if (!bak) this.readOnly = "移す前の控えが作れない";
          else this.log(`机：todo.json を、区分 2 つ（無印・待ち）の形（version ${DESK_VERSION}）に移す（控え ${bak}。作業 ${works.length} 件・TODO ${raw.length} 件）`);
        }
      } else {
        works = readWorks();
      }
      const n = normalizeTodos(raw);
      this.todos = n.todos;
      this.broken = [...unreadable, ...n.broken];
      if (this.broken.length) this.log(`TODO：形の読めない行が ${this.broken.length} 件ある（TODO として扱わず、todo.json には残す）`);
      this.works = works;
      this.seq = Number.isInteger(t.seq) ? t.seq! : 0;
      if (t.next && typeof t.next.text === "string" && t.next.text.trim()) this.next = { text: oneLine(t.next.text), at: String(t.next.at ?? "") };
    }
    // 作業の番号は使い回さない：控えた値と、作業の最大の番号の大きいほうから続ける
    this.workSeq = Math.max(this.workSeq, Number.isInteger(t?.workSeq) ? t!.workSeq! : 0, ...this.works.map((w) => numOf(w.id, "s")));
    for (const w of this.works) this.seq = Math.max(this.seq, numOf(w.oldTodo));
    // 書き戻すのは、中身が変わる移しのときだけ（v2 で区分を直すものが無ければ、version も書き換えない）。
    // unread は、この行のあとで読む chat 側のファイル（chat.jsonl・changes.jsonl など）で付くので、ここでは readOnly だけを見る
    if (migrated && !this.readOnly && (migrated < 2 || turnFix.cleared)) {
      try {
        this.saveTodos();
        this.note(this.migratedNote(migrated, turnFix));
      } catch (e) {
        this.readOnly = "移した結果を保存できない";
        this.log(`机：移した結果を保存できなかった（読み取り専用にした）: ${e}`);
      }
    }
    // 変化の記録は、ファイル全体から番号の最大を取る（手元に持つのは新しい CHANGES_KEEP 件だけ）
    const all = this.store.loadChanges();
    for (const c of all) this.seq = Math.max(this.seq, numOf(c.todo));
    this.changes = all.map(normalizeChange).slice(-CHANGES_KEEP);
    this.loadChat();
    this.loadChatRead();
    for (const tk of this.store.loadTickets(!this.noWrites())) {
      this.tickets.set(tk.id, tk);
      this.seq = Math.max(this.seq, numOf(tk.todo)); // チケットの todo 欄に残る番号も、記録元の 1 つ
    }
    if (!this.noWrites()) {
      const st = stamp();
      const dues = fixDues(this.todos, st);
      // 期限を直したときは、書き戻せてから記録を 1 件足す（書き戻しに失敗して次に読み直したとき、記録が 2 件にならないように）。書き戻す前に todo.json を控える
      if (dues) {
        this.store.backup(`bak-${st}`);
        this.saveTodos();
        this.record({ by: "secretary", action: "update", todo: "", title: dues.title, audience: "agent", summary: "期限を日付にそろえた", detail: dues.detail });
        this.log(`TODO：${dues.title}（控え ${dues.bak}）`);
      }
    }
    // 開いている TODO と、直近に済んだものだけ点検する（済んだ古いものは消さずに残るので、毎回の起動で同じ指摘が増え続けないように）
    const cut = Date.now() - view.DONE_SHOW_DAYS * 86400_000;
    for (const s of oddTodoNotes(this.todos.filter((t) => keepDone(t.doneAt, cut)), this.works.filter((w) => keepDone(w.doneAt, cut)))) this.log(s);
    this.readOnlyIfUnread();
  }

  // chat.jsonl を読む：msg を並べ、tag を順に当てる（付け先の全件なので、2 回当てても同じ）。番号は、読めない行にある番号も数える
  private loadChat() {
    const { lines, broken } = this.store.loadChat();
    const byId = new Map<string, Message>();
    // 作業 s は付け先にできない。前に付いた s は読むときに外す（保存した行は書き換えない。画面・道具へはここから渡るので、s は出ない）
    const tagsOf = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && !/^s\d+$/.test(x)) : []);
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

  private saveTodos() {
    this.writable();
    this.store.saveTodos({ version: DESK_VERSION, seq: this.seq, workSeq: this.workSeq, ...(this.next ? { next: this.next } : {}), items: [...this.todos, ...this.broken], works: this.works });
  }

  // 保存の 1 かたまり。失敗したら手元の状態を戻して、例外をそのまま投げる（番号 seq・workSeq は戻さない）
  private tx<T>(fn: () => T): T {
    this.writable();
    const snap = {
      todos: structuredClone(this.todos),
      works: structuredClone(this.works),
      next: this.next,
      changes: [...this.changes],
    };
    try {
      return fn();
    } catch (e) {
      this.todos = snap.todos;
      this.works = snap.works;
      this.next = snap.next;
      this.changes = snap.changes;
      throw e;
    }
  }

  // ---------------- TODO ----------------

  // 変化の記録。ファイルへの追記が先（TODO の保存より前）
  private record(c: Omit<Change, "id" | "ts">): Change {
    this.writable();
    const ch: Change = { id: rid("c"), ts: now(), ...c, audience: audienceOf(c) };
    this.store.appendChange(ch);
    this.changes.push(ch);
    this.history.delete(c.todo);
    if (this.changes.length > CHANGES_KEEP) this.changes.splice(0, this.changes.length - CHANGES_KEEP);
    return ch;
  }

  get(id: string) {
    return this.todos.find((t) => t.id === id);
  }
  getWork(id: string) {
    return this.works.find((w) => w.id === id);
  }
  getMessage(id: string) {
    const n = numOf(id, "m");
    return n ? this.messages.find((m) => m.id === `m${n}`) : undefined; // 並びは番号順だが、探すのは ID（番号の書き方の違い m01 は別物として扱わない）
  }

  // 古い t の番号を引く：t が今の TODO にあればそれ、なければ移した先の作業（oldTodo）。どちらにもなければ null
  resolveRef(id: string): TodoRef | null {
    if (typeof id !== "string") return null;
    const todo = this.get(id);
    if (todo) return { kind: "todo", todo };
    const work = this.works.find((w) => w.oldTodo === id);
    return work ? { kind: "work", work } : null;
  }
  // 画面が持っていない古い作業・TODO を番号で引く（画面に渡すのは、開いているものと直近 7 日に済んだものだけ。済んだ TODO・作業は消さずに持っているので、それより前のものは、画面がリンクや開くときに頼む）。
  // works＝s は作業、t は作業に移った古い t の移った先。todos＝t は TODO そのもの（作業に移っていないもの）。受け取った文字列（max 件まで）すべてに、works と todos の両方で答える：
  // 形の違うもの（t12・s3 の形でない）・ないものは null（画面が答えを待ち続けないように）。max は画面と共有する上限（protocol.js の REF_LOOKUP_MAX）。文字列でないものは答えに入れない
  lookupRefs(ids: unknown, max: number): { works: Record<string, Work | null>; todos: Record<string, (Todo & DescBody) | null> } {
    const works: [string, Work | null][] = [];
    const todos: [string, (Todo & DescBody) | null][] = [];
    if (Array.isArray(ids))
      for (const id of ids.slice(0, max)) {
        if (typeof id !== "string") continue;
        let work: Work | null = null;
        let todo: Todo | null = null;
        if (/^s\d+$/.test(id)) work = this.getWork(id) ?? null;
        else if (/^t\d+$/.test(id)) {
          const r = this.resolveRef(id);
          if (r?.kind === "work") work = r.work;
          else if (r) todo = r.todo;
        }
        works.push([id, work]);
        todos.push([id, todo && { ...todo, ...descView(todo.body) }]); // 説明が HTML なら、開いたときのためにサニタイズした写しも渡す
      }
    return { works: Object.fromEntries(works), todos: Object.fromEntries(todos) }; // "__proto__" のような名前も、ふつうの項目として入る
  }
  // t の ID を確かめて TODO を返す。作業に移った古い t は、移った先を添えて断る
  private requireTodo(id: unknown, what: string): Todo {
    if (typeof id !== "string" || !id) throw new Error(`${what}の TODO の ID が空（t12 の形で渡す）`);
    const r = this.resolveRef(id);
    if (r?.kind === "work") throw new Error(`${id} は作業 ${r.work.id} に移った（秘書がやることだった TODO。作業 ${r.work.id} は task_* で扱う。${what}には TODO を渡す）`);
    if (!r) throw new Error(noTodo(id));
    return r.todo;
  }
  // 作業が結んでいる開いた TODO（なければ・済んでいれば・古い版で消えていれば undefined）。その作業の話の付け先は、この t
  private openTodoOf(w: Work): Todo | undefined {
    const t = w.todo ? this.get(w.todo) : undefined;
    return t && !t.doneAt ? t : undefined;
  }
  // 付け先の ID を確かめる：今の TODO（t。済んだものも可）だけ。作業 s は付けられない（在るかを問わず断る）。
  // 文の頭は t が「TODO がない」（画面の NO_TODO_RE が見る）
  private requireTag(id: unknown, what: string): void {
    if (typeof id !== "string" || !id) throw new Error(`${what}の ID が空（t12 の形で渡す）`);
    if (/^s\d+$/.test(id)) throw new Error(`作業 s はメッセージに付けられない: ${id}（${what}は TODO の ID（t12）だけ。作業の話は付け先なしで書く）`);
    const r = this.resolveRef(id);
    if (r?.kind === "work") {
      const t = this.openTodoOf(r.work); // 移った先の作業が開いた t に結んであれば、その t を直接示す
      throw new Error(t ? `${id} は作業 ${r.work.id} に移り、TODO ${t.id} に結んである（秘書がやることだった TODO。${what}には ${t.id} を付ける）` : `${id} は作業 ${r.work.id} に移った（秘書がやることだった TODO。作業はメッセージに付けられない。付け先なしで書く）`);
    }
    if (!r) throw new Error(noTodo(id));
  }
  private checkWhy(a: { summary: unknown; detail: unknown }) {
    filled(a.summary, "理由の要約（summary）");
    filled(a.detail, "理由の詳細（detail）");
  }
  // 元のユーザー発言（mirror）：あるメッセージで、by が user のもの
  private checkMirror(m: unknown) {
    if (m === undefined) return;
    const msg = typeof m === "string" ? this.getMessage(m) : undefined;
    if (!msg) throw new Error(`mirror のメッセージがない: ${JSON.stringify(m)}（元のユーザー発言の m ID を渡す。なければ省く）`);
    if (msg.by !== "user") throw new Error(`mirror は、ユーザーのメッセージだけ（${msg.id} は秘書のメッセージ）`);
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

  add(by: By, a: { turn?: Turn; title: string; priority: number; weight?: Weight; due?: string; pj?: string; body?: string; bodyFile?: string; quote: string; link: string; summary: string; detail: string; mirror?: string }) {
    this.writable();
    if (a.turn !== undefined) checkTurn(a.turn);
    filled(a.title, "題名（title）");
    this.checkQuote(a.quote, a.link);
    checkPriority(a.priority); // null も断る
    if (a.weight !== undefined) checkWeight(a.weight);
    if (a.due) checkDue(a.due);
    checkPj(a.pj);
    checkBody(a.body);
    this.checkMirror(a.mirror);
    this.checkWhy(a);
    const pj = a.pj === undefined ? "" : pjOf(a.pj);
    const res = this.tx(() => {
      const t: Todo = { id: `t${++this.seq}`, ...(a.turn ? { turn: a.turn } : {}), title: a.title.trim(), priority: a.priority, ...(a.weight ? { weight: a.weight } : {}), ...(a.due ? { due: a.due } : {}), ...(pj ? { pj } : {}), ...(a.body ? { body: a.body, ...(a.bodyFile ? { bodyFile: a.bodyFile } : {}) } : {}), quote: a.quote.trim(), link: a.link.trim(), createdAt: now(), updatedAt: now() };
      this.todos.push(t);
      const diff: Diff[] = FIELDS.map((field) => ({ field, after: fieldOf(t, field) })).filter((d) => d.after !== undefined);
      const ch = this.record({ by, action: "add", todo: t.id, title: t.title, ...(t.turn ? { turn: t.turn } : {}), summary: a.summary, detail: a.detail, diff, ...(a.mirror ? { mirror: a.mirror } : {}) });
      this.saveTodos();
      return { todo: t, change: ch };
    });
    this.onChange({ todo: true });
    return res;
  }

  update(by: By, a: { id: string; turn?: Turn | ""; title?: string; priority?: number; weight?: Weight; due?: string; pj?: string; body?: string; bodyFile?: string; quote?: string; link?: string; summary: string; detail: string; mirror?: string }) {
    this.writable();
    const t0 = this.requireTodo(a.id, "変える");
    if (t0.doneAt) throw new Error(`済んだ TODO は変えられない: ${a.id}（要るなら新しく足す）`);
    // 元の言葉・場所は直せるが、空にはできない。どちらかを渡したら、変えたあとの組を確かめる（前の TODO で片方しか無いときは、両方そろえて渡す）
    if (a.quote !== undefined || a.link !== undefined) this.checkQuote(a.quote ?? t0.quote, a.link ?? t0.link);
    if (a.turn !== undefined && a.turn !== "") checkTurn(a.turn); // 空文字は待ちを外す（無印に戻す）
    if (a.title !== undefined) filled(a.title, "題名（title。消せない）");
    if (a.priority !== undefined) checkPriority(a.priority);
    if (a.weight !== undefined) checkWeight(a.weight);
    if (a.due) checkDue(a.due);
    checkPj(a.pj);
    checkBody(a.body);
    this.checkMirror(a.mirror);
    this.checkWhy(a);
    const res = this.tx(() => {
      const t = this.get(a.id)!;
      const from = t.turn;
      const before = { ...t };
      if (a.turn === "") delete t.turn;
      else if (a.turn) t.turn = a.turn;
      if (a.title !== undefined) t.title = a.title.trim();
      if (a.priority !== undefined) t.priority = a.priority;
      if (a.weight !== undefined) t.weight = a.weight;
      if (a.due !== undefined) a.due ? (t.due = a.due) : delete t.due;
      if (a.pj !== undefined) pjOf(a.pj) ? (t.pj = pjOf(a.pj)) : delete t.pj;
      if (a.body !== undefined) {
        // 写しを置き換えたら、元の指し先も置き換える（写しを消したら、指し先も消す）
        if (a.body) {
          t.body = a.body;
          if (a.bodyFile) t.bodyFile = a.bodyFile;
          else delete t.bodyFile;
        } else {
          delete t.body;
          delete t.bodyFile;
        }
      }
      if (a.quote !== undefined) t.quote = a.quote.trim();
      if (a.link !== undefined) t.link = a.link.trim();
      t.updatedAt = now();
      const diff = FIELDS.map((field) => ({ field, before: fieldOf(before, field), after: fieldOf(t, field) })).filter((d) => d.before !== d.after);
      const ch = this.record({ by, action: "update", todo: t.id, title: t.title, ...(t.turn ? { turn: t.turn } : {}), ...(from && from !== t.turn ? { from } : {}), summary: a.summary, detail: a.detail, diff, ...(a.mirror ? { mirror: a.mirror } : {}) });
      this.saveTodos();
      return { todo: t, change: ch };
    });
    this.onChange({ todo: true });
    return res;
  }

  // 済んだとき、付いた作業は外さない（作業の todo は残り、画面は「済んだ TODO」として出す）
  done(by: By, a: { id: string; summary: string; detail: string; mirror?: string }) {
    this.writable();
    const t0 = this.requireTodo(a.id, "済んだにする");
    if (t0.doneAt) throw new Error(`もう済んでいる: ${a.id}`);
    this.checkMirror(a.mirror);
    this.checkWhy(a);
    const res = this.tx(() => {
      const t = this.get(a.id)!;
      t.doneAt = now();
      t.doneBy = by;
      t.updatedAt = t.doneAt;
      const ch = this.record({ by, action: "done", todo: t.id, title: t.title, ...(t.turn ? { turn: t.turn } : {}), summary: a.summary, detail: a.detail, ...(a.mirror ? { mirror: a.mirror } : {}) });
      this.saveTodos();
      return { todo: t, change: ch };
    });
    this.onChange({ todo: true });
    return res;
  }

  // 済んだを未完了に戻す。7 日より前に済んだものも戻せる（机は済んだものを消さない）。
  // 区分（turn）は触らない：済むときも変えていない（done は doneAt・doneBy だけ）ので、済む前の区分のまま開く
  reopen(by: By, a: { id: string; summary: string; detail: string; mirror?: string }) {
    this.writable();
    const t0 = this.requireTodo(a.id, "未完了に戻す");
    if (!t0.doneAt) throw new Error(`済んでいない: ${a.id}（戻せるのは済んだ TODO だけ）`);
    this.checkMirror(a.mirror);
    this.checkWhy(a);
    const res = this.tx(() => {
      const t = this.get(a.id)!;
      delete t.doneAt;
      delete t.doneBy;
      t.updatedAt = now();
      const ch = this.record({ by, action: "reopen", todo: t.id, title: t.title, ...(t.turn ? { turn: t.turn } : {}), summary: a.summary, detail: a.detail, ...(a.mirror ? { mirror: a.mirror } : {}) });
      this.saveTodos();
      return { todo: t, change: ch };
    });
    this.onChange({ todo: true });
    return res;
  }

  // 次の一手を書く（空文字で消す）。1 行だけ。変化の記録・通知はしない（画面の 1 行が変わるだけ）
  setNext(text: unknown) {
    this.writable();
    if (typeof text !== "string") throw new Error("次の一手（text）は文字で渡す（消すときは空文字）");
    if (text && !text.trim()) throw new Error("次の一手（text）が空白だけ（消すときは空文字）");
    if (/[\r\n\v\f\x85\p{Zl}\p{Zp}]/u.test(text)) throw new Error("次の一手（text）は 1 行で書く（改行は入れられない。詳しくはチャットに）");
    const v = oneLine(text);
    if (v.length > NEXT_MAX) throw new Error(`次の一手（text）は ${NEXT_MAX} 字まで（いまは ${v.length} 字。詳しくはチャットに）`);
    this.tx(() => {
      this.next = v ? { text: v, at: now() } : undefined;
      this.saveTodos();
    });
    this.onChange({ todo: true });
    return this.next;
  }

  // ---------------- 作業（秘書がやること。変化の記録は残さない） ----------------

  // 作業に付ける TODO：開いている t だけ（なければ・済んでいれば・作業に移った古い番号なら断る）
  private checkWorkTodo(id: unknown) {
    const t = this.requireTodo(id, "作業を付ける");
    if (t.doneAt) throw new Error(`済んだ TODO には作業を付けられない: ${t.id}（開いている TODO を渡す。付けないなら省く）`);
  }
  private checkWorkMemo(m: unknown) {
    if (m !== undefined && typeof m !== "string") throw new Error("メモ（memo）は文字で渡す");
  }

  taskAdd(a: { title: string; memo?: string; todo?: string; priority: number; due?: string }) {
    this.writable();
    filled(a.title, "作業の題名（title）");
    checkPriority(a.priority);
    this.checkWorkMemo(a.memo);
    if (a.todo) this.checkWorkTodo(a.todo);
    if (a.due) checkDue(a.due);
    const w = this.tx(() => {
      const at = now();
      const w: Work = { id: `s${++this.workSeq}`, title: a.title.trim(), ...(a.memo?.trim() ? { memo: a.memo.trim(), memoAt: at } : {}), ...(a.todo ? { todo: a.todo } : {}), priority: a.priority, ...(a.due ? { due: a.due } : {}), createdAt: at, updatedAt: at };
      this.works.push(w);
      this.saveTodos();
      return w;
    });
    this.onChange({ todo: true });
    return w;
  }

  // memo は上書き（memoAt を今に）。todo: "" で外す。結ぶ TODO があとで済んでいても更新はできる（新しく付ける TODO は開いているものだけ）。済んだ作業は断る
  taskUpdate(a: { id: string; title?: string; memo?: string; todo?: string; priority?: number; due?: string }) {
    this.writable();
    const w0 = this.getWork(a.id);
    if (!w0) throw new Error(`作業がない: ${a.id}（ID は s12 の形。task_list で確かめる）`);
    if (w0.doneAt) throw new Error(`済んだ作業は変えられない: ${a.id}（要るなら新しく足す）`);
    if (a.title !== undefined) filled(a.title, "作業の題名（title。消せない）");
    this.checkWorkMemo(a.memo);
    if (a.priority !== undefined) checkPriority(a.priority);
    if (a.todo && a.todo !== w0.todo) this.checkWorkTodo(a.todo);
    if (a.due) checkDue(a.due);
    const w = this.tx(() => {
      const w = this.getWork(a.id)!;
      const at = now();
      if (a.title !== undefined) w.title = a.title.trim();
      if (a.memo !== undefined) a.memo.trim() ? ((w.memo = a.memo.trim()), (w.memoAt = at)) : (delete w.memo, delete w.memoAt);
      if (a.todo !== undefined) a.todo ? (w.todo = a.todo) : delete w.todo;
      if (a.priority !== undefined) w.priority = a.priority;
      if (a.due !== undefined) a.due ? (w.due = a.due) : delete w.due;
      w.updatedAt = at;
      this.saveTodos();
      return w;
    });
    this.onChange({ todo: true });
    return w;
  }

  taskDone(id: string, reason: string) {
    this.writable();
    const w0 = this.getWork(id);
    if (!w0) throw new Error(`作業がない: ${id}（ID は s12 の形。task_list で確かめる）`);
    if (w0.doneAt) throw new Error(`もう済んでいる: ${id}`);
    filled(reason, "閉じる理由（reason）");
    const r = reason.trim();
    const w = this.tx(() => {
      const w = this.getWork(id)!;
      w.doneAt = w.updatedAt = now();
      w.memo = w.memo ? `${w.memo}\n\n${r}` : r; // 閉じた理由は memo の末尾に足す（済んだ作業の memo は変えられないので、上書きで消えない）
      w.memoAt = w.doneAt;
      this.saveTodos();
      return w;
    });
    this.onChange({ todo: true });
    return w;
  }

  // ---------------- チャット ----------------

  // 同じ nonce で送られたメッセージ（なければ undefined）。画面の再送で二重にならないための確かめ
  messageOfNonce(nonce: unknown): Message | undefined {
    return typeof nonce === "string" && nonce && this.nonces.has(nonce) ? this.messages.findLast((x) => x.nonce === nonce) : undefined;
  }

  // 付け先（t の ID の並び）の検証：配列で、重ねず、どれも今の TODO（済んだものも可）。作業 s は断る。すでに付いているものは確かめない（keep）
  checkTags(todos: unknown, keep: string[] = []): string[] {
    if (!Array.isArray(todos) || todos.some((x) => typeof x !== "string")) throw new Error("付け先（todos）は TODO の ID（t12）の配列で渡す（付けないなら []）");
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
  chatPost(by: By, a: { text: string; todos?: string[]; urgent?: boolean; nonce?: string; replyTo?: string; quoteTodo?: string; suggestions?: string[] }): { message: Message; dup: boolean } {
    this.writable();
    filled(a.text, "メッセージの文（text）");
    if (a.nonce !== undefined && (typeof a.nonce !== "string" || !a.nonce)) throw new Error("nonce は文字で渡す");
    const same = this.messageOfNonce(a.nonce);
    if (same) return { message: same, dup: true };
    if (a.todos === undefined && by === "secretary") throw new Error("付け先（todos）がない（その話の TODO（t）を付ける。付け先の無い話・作業の話・その場で済む問答は todos: []）");
    if (a.replyTo !== undefined && by !== "user") throw new Error("引用（replyTo）できるのは、ユーザーのメッセージだけ");
    if (a.quoteTodo !== undefined && by !== "user") throw new Error("quoteTodo を付けられるのは、ユーザーのメッセージだけ");
    const suggestions = this.checkSuggestions(a.suggestions, by);
    const tags = a.quoteTodo === undefined ? a.todos : [...new Set([a.quoteTodo, ...(a.todos ?? [])])]; // 送り元の TODO は、付け先にも入れる
    const r = this.checkReply(a.replyTo, tags);
    const todos = r.todos ?? [];
    // 番号は追記の前に進める：追記が途中で失敗しても（切れた行が残ることがある）、次のメッセージが同じ番号にならないように
    const m: Message = { id: `m${++this.msgSeq}`, ts: now(), by, text: a.text, todos, ...(suggestions.length ? { suggestions } : {}), ...(a.quoteTodo !== undefined ? { quoteTodo: a.quoteTodo } : {}), ...(a.urgent ? { urgent: true } : {}), ...(a.nonce ? { nonce: a.nonce } : {}), ...(r.replyTo ? { replyTo: r.replyTo } : {}) };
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

  todoText(withDone = false) {
    return view.todoText(this, withDone);
  }
  // その TODO の記録の全部（changes.jsonl から読む。手元には直近 HISTORY_KEEP 件の TODO の分だけ持つ）
  private historyOf(id: string): Change[] {
    let all: Change[] | undefined = /^s\d+$/.test(id) ? [] : this.history.get(id); // 作業 s に記録はない（読み直さず、手元の枠も使わない）
    if (!all) {
      all = this.store.loadChanges(id).map(normalizeChange);
      this.history.set(id, all);
      if (this.history.size > HISTORY_KEEP) this.history.delete(this.history.keys().next().value!);
    }
    return all;
  }
  // 済んだ TODO の、閉じた理由（最後の done の記録）。最後の reopen より後の done だけ使う（新しい done の行が壊れて読めないとき、前の理由を今の理由として出さない）。
  // changes.jsonl が読めないときは、理由なしで返す
  private closedOf(t: Todo | undefined): Change | undefined {
    if (!t?.doneAt) return undefined;
    try {
      const last = this.historyOf(t.id).findLast((c) => c.action === "done" || c.action === "reopen");
      return last?.action === "done" ? last : undefined;
    } catch (e) {
      this.log(`机：${t.id} の記録を読めなかった（閉じた理由を出さずに返す）: ${(e as Error).message}`);
      return undefined;
    }
  }
  todoDetail(id: string) {
    return view.todoDetail(this, id, this.closedOf(this.get(id)));
  }
  todoDetailMsg(id: string) {
    return view.todoDetailMsg(this, id, (x) => this.resolveRef(x), (t) => this.closedOf(t));
  }
  taskText(all = false, a?: Parameters<typeof view.taskText>[2]) {
    return view.taskText(this, all, a);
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
