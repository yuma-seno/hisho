import re
def sub(s,a,b,n=1):
    assert s.count(a)==n,(a,s.count(a))
    return s.replace(a,b)
def cut(s,start,end,new=""):
    i=s.index(start); j=s.index(end) if end else len(s)
    return s[:i]+new+s[j:]

# ---- types
p='lib/core/desk-types.ts'; s=open(p).read()
s=re.sub(r'DESK_VERSION = \d+','DESK_VERSION = 4',s)
open(p,'w').write(s)

# ---- desk.ts
p='lib/core/desk.ts'; s=open(p).read()
i=s.index('/**'); j=s.index(' */\n')+4
s='''/**
 * 秘書の机：仕事の図のノード（version 4。計算と検査は public/js/flow-logic.js）・チャット（ユーザーと秘書の 1 本の会話）。チケットは過去の記録で、読むだけ。
 * 書くのはサーバーだけ（秘書は道具で、ユーザーは画面から）。ここは規則と保存。置き場は DeskStore（ファイルは adapters/files/desk-store.ts）、見せ方は desk-view.ts。
 *
 * 保存：ノードの変更は、写しに全部適用して検査し、記録（changes.jsonl）→ todo.json の順に書いて、書けたら手元に反映する（途中で失敗したら手元は変わらない）。
 * チャットのメッセージは chat.jsonl への追記が先で、書けたら手元に反映する
 *
 * 読み込みの最初に、前の版の todo.json を移す（desk-migrate.ts）。順は、控え → 済んだものを done-v3.json → version 4 で保存（ここで確定。途中で落ちてもやり直せる）。移せなければ読み取り専用
 */
'''+s[j:]
s=cut(s,'import { randomBytes','// 書き込みの検証。',
'''import { randomBytes } from "node:crypto";
import type { ChatLine, DeskStore } from "./ports.ts";
import { DESK_VERSION, type By, type Message, type Ticket } from "./desk-types.ts";
import { markOf } from "./desk-types.ts";
import { nodesFromOld, readNodes } from "./desk-migrate.ts";
import { editNodes, type EditOp, type EditResult } from "./node-edit.ts";
import type { Answer, Node } from "./node-types.ts";
import { backupSuffix, classify } from "./form.ts";
import * as view from "./desk-view.ts";
import { searchChat } from "./chat-search.ts";
import { noTodo } from "./desk-view.ts";

''')
# validators: keep only what is still used
s=cut(s,'// 書き込みの検証。','// 元の言葉（quote）と元の場所（link）の検証。','''// 書き込みの検証。道具（秘書）からも画面（ユーザー）からも、机に書く前にここを通る。不正なら理由を付けて断る（何も保存しない）
const filled = (v: unknown, what: string) => {
  if (typeof v !== "string" || !v.trim()) throw new Error(`${what}が空`);
};

''')
s=cut(s,'export function checkDue','export class Desk {','''const NONCE_KEEP = 500; // 送信の重複よけに手元へ戻す nonce の数（新しいメッセージから）
const now = () => new Date().toISOString();
const rid = (p: string) => `${p}${Date.now().toString(36)}${randomBytes(2).toString("hex")}`;
// 番号の ID（m12 → 12）
const numOf = (id: unknown, p = "t") => {
  const m = typeof id === "string" ? new RegExp(`^${p}(\\\\d+)$`).exec(id) : null;
  return m ? Number(m[1]) : 0;
};

''')
# fields
s=cut(s,'  todos: Todo[] = [];\n','  tickets = new Map','''  nodes: Node[] = [];
  broken: unknown[] = []; // 形の読めない行（ノードとして扱わず、書き戻すときに残す）
  seq = 0; // 前の版の t・s の最大番号（引き継ぐだけ。新しい ID は n…）
  workSeq = 0;
''')
s=cut(s,'  works: Work[] = []; //','  messages: Message[] = [];')
s=sub(s,'  private history = new Map<string, Change[]>(); // TODO ごとの記録の全部（changes.jsonl の読み直しを、その TODO に記録が足されたときだけにする。HISTORY_KEEP 件まで）\n','')
s=sub(s,'private onChange: (what: { todo?: boolean; chat?: string }) => void,','private onChange: (what: { todo?: boolean; chat?: string }) => void,')
# load
s=cut(s,'  // 移したときの知らせ。','  // chat.jsonl を読む：','''  private load() {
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
    // unread は、このあとで読む chat 側のファイルでも付くので、ここでは readOnly と todo.json の読めなさだけを見る
    const moved = !!old && !this.noWrites() && this.saveMigrated(from, old.done);
    this.loadChat();
    this.loadChatRead();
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
    const waiting = this.nodes.filter((x) => !x.doneAt && markOf(this.messages.filter((m) => m.todos.includes(x.id))) === "doing");
    return [
      `todo.json を、仕事の図の形（version ${DESK_VERSION}）に移した。TODO と作業はノードになり（ID は t12・s3 のまま）、一番上は PJ ごと（PJ のないものは「未整理」）。済んだ ${done.items.length + done.works.length} 件は done-v3.json に残し、node_read で読める。控えは todo.json.bak-v${from}-to-v${DESK_VERSION}-*。`,
      "道具は todo_*・task_* がなくなり、node_list・node_read・node_edit になった。agents/secretary/agent.md などに古い道具名があれば直す。",
      "移したあとの整理を、1 回だけする：(1)「未整理」のノードを、まとまりに移す。(2) 人の番のノードの kind（decide・check・hand・teach）を見直す（移した直後は全部 hand）。(3) 前後（after）を付ける。",
      waiting.length ? `返事を待たせているもの：\\n${waiting.map((x) => `- ${x.id}「${x.title}」`).join("\\n")}` : "返事を待たせているものはない。",
    ].join("\\n");
  }

''')
# saving + TODO section replaced with node section
s=cut(s,'  private saveTodos() {','  // ---------------- チャット ----------------','''  private saveNodes(nodes: Node[]) {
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
    const r = editNodes({ nodes: this.nodes, answers: this.answers(), by, at: now(), ops: a.ops, checkQuote: (q, l) => this.checkQuote(q, l) });
    for (const x of r.touched) this.store.appendChange({ id: rid("c"), ts: now(), by, todo: x.id, title: x.title, summary: a.summary, detail: a.detail });
    this.saveNodes(r.nodes);
    this.nodes = r.nodes;
    this.onChange({ todo: true });
    return r;
  }

  // ID を確かめる（付け先）。文の頭は「TODO がない」（画面の NO_TODO_RE が見る）
  private requireTag(id: unknown, what: string): void {
    if (typeof id !== "string" || !id) throw new Error(`${what}の ID が空（n1・t12・s3 の形で渡す）`);
    if (!this.get(id)) throw new Error(noTodo(id));
  }

''')
# checkQuote region was removed with TODO section; re-insert from original
orig=open('/tmp/atomaton-workspace/565-desk.orig.ts').read()
cq=orig[orig.index('  // 元の言葉と元の場所。どちらも空'):orig.index('  add(by: By, a: { turn?')]
s=sub(s,'  // ---------------- チャット ----------------',cq+'  // ---------------- チャット ----------------')
# view
s=cut(s,'  todoText(withDone = false) {','  chatText(a:','''  nodeList(a: Parameters<typeof view.nodeList>[1]) {
    return view.nodeList(this, a);
  }
  nodeRead(id: string, part?: number) {
    const x = this.resolveRef(id);
    if (x) return view.nodeRead(this, x, this.store.loadChanges(x.id), part);
    const old = this.oldRecord(id);
    if (!old) throw new Error(noTodo(id));
    return view.oldRead(old, this.store.loadChanges(id), part);
  }
  todoDetailMsg(id: string) {
    return view.todoDetailMsg(this, id);
  }
''')
s=sub(s,'付け先（todos）は TODO の ID（t12）の配列で渡す','付け先（todos）はノードの ID（n1・t12・s3）の配列で渡す')
s=s.replace('どれも今の TODO（済んだものも可）。作業 s は断る','どれも今のノード（済んだものも可）').replace('付け先（t の ID の並び）','付け先（ノードの ID の並び）')
open(p,'w').write(s)
