// k113 A 班（エンジン）の変異試験。守る動きを 1 か所ずつ壊し、関わる試験が落ちるかを確かめる（設計書 7 章の A の一覧）。
//   bun dev/mutate/mutate.ts dev/mutate/cases/k113-a.ts
import { join, resolve } from "node:path";

const T = (w: string, f: string) => ({ name: f, cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, `test/${f}`] });
const D = "engine/lib/core/desk.ts";
const S = "engine/lib/adapters/files/desk-store.ts";
const U = "engine/lib/app/user-actions.ts";
const N = "engine/lib/core/chat-notice.ts";
const G = "engine/lib/web/gate.ts";
const M = "engine/lib/core/desk-migrate.ts";
const V = "engine/lib/core/desk-view.ts";
const m = (file: string, label: string, from: string | string[], to: string | string[]) => ({ file, label, from, to });

export default {
  src: resolve(import.meta.dir, "../../.."), // このファイルの場所（dev/mutate/cases）から、リポジトリの根
  copy: ["engine", "package.json", "bunfig.toml"],
  tests: (w: string) => ["desk.test.ts", "desk-chat.test.ts", "desk-migrate.test.ts", "tools.test.ts", "app.test.ts", "desk-rules.test.ts", "chat-ws.test.ts"].map((f) => T(w, f)),
  killMs: 60000,
  mutations: [
    // 1 データ・移し・保存
    m(D, "移し：version が 3 でも毎回移す（2 回目は何もしない）", ['} else if (form === "migrate") {', "if (migrated && !this.readOnly && (migrated < 2 || turnFix.cleared)) {"], ['} else if (form !== "newer") {', "if (migrated && !this.readOnly) {"]),
    m(D, "移し：控えが作れなくても読み取り専用にしない", 'if (!bak) this.readOnly = "移す前の控えが作れない";', 'if (!bak) this.log("x");'),
    m(D, "移し：移した結果を保存できなくても読み取り専用にしない", 'this.readOnly = "移した結果を保存できない";', 'this.log("x");'),
    m(D, "保存：読み取り専用でも保存を断らない", "if (this.readOnly) throw new Error(`机が読み取り専用", "if (false) throw new Error(`机が読み取り専用"),
    m(D, "保存：期限直しの保存を読み取り専用でも流す", "if (!this.readOnly) {\n      const st = stamp();", "if (true) {\n      const st = stamp();"),
    m(D, "保存：saveTodos が works を書かない", "items: [...this.todos, ...this.broken], works: this.works });", "items: [...this.todos, ...this.broken] });"),
    m(D, "保存：saveTodos が version を書かない", "this.store.saveTodos({ version: DESK_VERSION, seq", "this.store.saveTodos({ seq"),
    m(D, "保存：saveTodos が workSeq を書かない", "workSeq: this.workSeq, ...(this.next", "...(this.next"),
    m(D, "番号：workSeq を works の最大の番号から戻さない", ", ...this.works.map((w) => numOf(w.id, \"s\")));", ");"),
    m(D, "番号：workSeq を todo.json の値から戻さない", "Number.isInteger(t?.workSeq) ? t!.workSeq! : 0, ", "0, "),
    m(D, "番号：作業の oldTodo の t を seq に数えない（t の番号の使い回し）", "for (const w of this.works) this.seq = Math.max(this.seq, numOf(w.oldTodo));", ""),
    m(S, "追記：途中で切れた行のあとに改行を補わない（chat.jsonl・changes.jsonl）", 'if (b[0] !== 0x0a) lead = "\\n";', 'if (false) lead = "\\n";'),
    m(S, "保存庫：控えの名前・中身を作らない（backup が null）", "return out && basename(out);", "return null;"),
    m(M, "移し：sec 系の本文・引用・場所・チケットを作業のメモに寄せない", "const memo = memoOf(x);", 'const memo = "";'),
    m(M, "移し：作業に元の ID（oldTodo）を残さない", "oldTodo: String(x.id) };", "oldTodo: \"\" };"),
    // 2 道具・検証（全項目を検証し、不正なら何も保存しない）
    m(D, "検証：todo_add で mirror を確かめない", "this.checkMirror(a.mirror);\n    this.checkWhy(a);\n    const res = this.tx(() => {\n      const t: Todo = {", "this.checkWhy(a);\n    const res = this.tx(() => {\n      const t: Todo = {"),
    m(D, "検証：todo_add で理由を確かめない", "this.checkWhy(a);\n    const res = this.tx(() => {\n      const t: Todo = {", "const res = this.tx(() => {\n      const t: Todo = {"),
    m(D, "検証：todo_add で区分を確かめない", "checkTurn(a.turn);\n    filled(a.title", "filled(a.title"),
    m(D, "検証：todo_update で期限を確かめない", "if (a.due) checkDue(a.due);\n    checkBody(a.body);\n    this.checkMirror(a.mirror);\n    this.checkWhy(a);\n    const res = this.tx(() => {\n      const t = this.get(a.id)!;\n      const from", "checkBody(a.body);\n    this.checkMirror(a.mirror);\n    this.checkWhy(a);\n    const res = this.tx(() => {\n      const t = this.get(a.id)!;\n      const from"),
    m(D, "検証：todo_update で引用・場所の組を確かめない", "if (a.quote !== undefined || a.link !== undefined) this.checkQuote(a.quote ?? t0.quote, a.link ?? t0.link);", ""),
    m(D, "検証：todo_update で済んだものを断らない", "if (t0.doneAt) throw new Error(`済んだ TODO は変えられない", "if (false) throw new Error(`済んだ TODO は変えられない"),
    m(D, "検証：todo_done で理由を確かめない", "this.checkWhy(a);\n    const res = this.tx(() => {\n      const t = this.get(a.id)!;\n      t.doneAt", "const res = this.tx(() => {\n      const t = this.get(a.id)!;\n      t.doneAt"),
    m(D, "検証：task_add で付け先の TODO を確かめない", "if (a.todo) this.checkWorkTodo(a.todo);\n    if (a.due) checkDue(a.due);\n    const w = this.tx(() => {\n      const at = now();", "if (a.due) checkDue(a.due);\n    const w = this.tx(() => {\n      const at = now();"),
    m(D, "検証：task_update で付け先の TODO を確かめない", "if (a.todo && a.todo !== w0.todo) this.checkWorkTodo(a.todo);", ""),
    m(D, "検証：task_update で済んだ作業を断らない", "if (w0.doneAt) throw new Error(`済んだ作業は変えられない", "if (false) throw new Error(`済んだ作業は変えられない"),
    m(D, "検証：移った古い t を TODO として扱う（requireTodo が作業への案内で断らない）", 'if (r?.kind === "work") throw new Error(', 'if (false) throw new Error('),
    m(D, "検証：mirror のメッセージがなくても通す", "if (!msg) throw new Error(`mirror のメッセージがない", "if (!msg) return;\n    if (!msg) throw new Error(`mirror のメッセージがない"),
    m(D, "検証：mirror が秘書のメッセージでも通す", 'if (msg.by !== "user") throw new Error(`mirror は', 'if (false) throw new Error(`mirror は'),
    // 3 チャット
    m(D, "chat_post：秘書が付け先（todos）なしで書けてしまう", 'if (a.todos === undefined && by === "secretary") throw', 'if (false) throw'),
    m(D, "chat_post：本文が空でも通す", 'filled(a.text, "メッセージの文（text）");', ""),
    m(D, "chat_post：追記の前に手元へ足す（追記に失敗しても残る）", "this.store.appendChat({ k: \"msg\", ...m } satisfies ChatLine);\n    this.messages.push(m);", "this.messages.push(m);\n    this.store.appendChat({ k: \"msg\", ...m } satisfies ChatLine);"),
    m(D, "chat_tag：新しく付ける TODO が今あるかを確かめない", "const next = this.checkTags(todos, m.todos);", "const next = [...new Set(todos)];"),
    m(D, "chat_tag：すでに付いていた済みの TODO を残せない（keep を使わない）", "const next = this.checkTags(todos, m.todos);", "const next = this.checkTags(todos);"),
    m(D, "chat_tag：付け先を足すだけにして置き換えない", "m.todos = next;\n    this.onChange({ chat: m.id });", "m.todos = [...new Set([...m.todos, ...next])];\n    this.onChange({ chat: m.id });"),
    m(D, "chat_tag：tag の行を読み直しで当てない", "if (m && Array.isArray(l.todos)) m.todos", "if (false && m && Array.isArray(l.todos)) m.todos"),
    m(D, "chat_tag：tag の行を追記しない（再起動で付け先が消える）", 'this.store.appendChat({ k: "tag", ts: now(), msg: m.id, todos, by });', ""),
    m(D, "chat_tag：範囲でも今付いている付け先を消す（足さない）", "const next = [...m.todos, ...add];", "const next = [...add];"),
    m(D, "chat_tag：範囲の中にないメッセージを飛ばして付ける", "if (!m) throw new Error(`範囲の中にメッセージがない: m${n}（${from}〜${to} の間。chat_read で確かめる）`);", "if (!m) continue;"),
    m(D, "番号：読めない行の中の m 番号を数えない（番号が重なる）", "for (const l of broken) for (const x of l.matchAll", "for (const l of [] as string[]) for (const x of l.matchAll"),
    m(D, "送信：同じ nonce でも二重に足す", "if (same) return { message: same, dup: true };", "if (false) return { message: same, dup: true };"),
    m(D, "送信：起動し直したあとの nonce を戻さない", "this.nonces = new Set(this.messages.slice(-NONCE_KEEP).flatMap((m) => (m.nonce ? [m.nonce] : [])));\n    if (broken.length)", "this.nonces = new Set();\n    if (broken.length)"),
    m(U, "送信：同じ nonce の再送でも秘書に知らせる", "if (same) return { id: same.id, deliver: () => {} };", "if (same) return { id: same.id, deliver: () => env.deliverAsUser(secretary, chatNotice(desk, same)) };"),
    // 古い番号・知らない電文
    m(D, "古い t：resolveRef が作業（oldTodo）を引かない", "const work = this.works.find((w) => w.oldTodo === id);", "const work = undefined as Work | undefined;"),
    m(N, "古い t：知らせの本文の t を作業として添えない", 'if (r.kind === "work") return', 'if (false) return'),
    m(G, "電文：知らない種類に toast を返さない", 'return { ok: false, reply: { type: "toast", text: "画面が古いので読み込み直してください" } };', "return { ok: false };"),
  ],
};
