// チャットの引用（メッセージを引用して送る。保存の欄は replyTo）の変異試験。守る動きを 1 か所ずつ壊し、関わる試験が落ちるかを確かめる。
//   bun dev/mutate/mutate.ts dev/mutate/cases/k113-quote.ts
import { join, resolve } from "node:path";

const T = (w: string, f: string) => ({ name: f, cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, `test/${f}`] });
const D = "engine/lib/core/desk.ts";
const U = "engine/lib/app/user-actions.ts";
const N = "engine/lib/core/chat-notice.ts";
const V = "engine/lib/core/desk-view.ts";
const W = "engine/lib/web/ws.ts";
const L = "engine/public/js/views/talk-logic.js";
const m = (file: string, label: string, from: string | string[], to: string | string[]) => ({ file, label, from, to });

export default {
  src: resolve(import.meta.dir, "../../.."), // このファイルの場所（dev/mutate/cases）から、リポジトリの根
  copy: ["engine", "package.json", "bunfig.toml"],
  tests: (w: string) => ["desk-chat.test.ts", "app.test.ts", "ws-guard.test.ts", "talk-logic.test.ts", "talk-inflight.test.ts"].map((f) => T(w, f)),
  killMs: 60000,
  mutations: [
    // 元がなければ断る。断ったら何も保存しない
    m(D, "元がなければ断る：確かめない", "    if (!src) throw new Error(`引用の元のメッセージがない", "    if (false) throw new Error(`引用の元のメッセージがない"),
    m(D, "元の確かめを机（chatPost）でしない（送信側だけに任せる）", "const r = this.checkReply(a.replyTo, tags);", "const r = { replyTo: a.replyTo, todos: tags };"),
    m(U, "送信（chatSend）で、画像を置く前に確かめない", "      desk.checkReply(a.replyTo, a.todo === undefined ? undefined : [a.todo]);\n", ""),
    m(U, "断ったら画像を置かない：画像を置いてから元を確かめる", "      desk.checkReply(a.replyTo, a.todo === undefined ? undefined : [a.todo]);\n      const text = env.attach(a.text, a.images);", "      const text = env.attach(a.text, a.images);\n      desk.checkReply(a.replyTo, a.todo === undefined ? undefined : [a.todo]);"),
    m(D, "秘書のメッセージに引用を付けられる", 'if (a.replyTo !== undefined && by !== "user") throw', "if (false) throw"),
    // 保存
    m(D, "保存：replyTo を残さない（机）", "...(r.replyTo ? { replyTo: r.replyTo } : {}) };", "};"),
    m(U, "保存：replyTo を机へ渡さない（送信）", "nonce: a.nonce, replyTo: a.replyTo as string | undefined }", "nonce: a.nonce }"),
    // TODO の写し方
    m(D, "写し方：元の TODO を写さない", "todos: tags === undefined ? this.followTags(src.todos) : this.checkTags(tags) };", "todos: tags === undefined ? [] : this.checkTags(tags) };"),
    m(D, "写し方：詳細の欄の TODO より元の TODO を優先する", "todos: tags === undefined ? this.followTags(src.todos) : this.checkTags(tags) };", "todos: this.followTags(src.todos) };"),
    m(D, "写し方：詳細の欄の TODO に元の TODO も足す", "this.followTags(src.todos) : this.checkTags(tags) };", "this.followTags(src.todos) : this.checkTags([...(tags as string[]), ...src.todos]) };"),
    m(D, "写し方：引用を理由に、消えた TODO を渡された付け先にも通す", "this.followTags(src.todos) : this.checkTags(tags) };", "this.followTags(src.todos) : this.checkTags(tags, src.todos) };"),
    // 届ける文（Quote の行。引用がなければ出さないほうは rel015.ts）
    m(N, "届ける文：Quote に元でなく自分の番号を付ける", "[`Quote: ${msg.replyTo}`]", "[`Quote: ${msg.id}`]"),
    m(V, "chat_read：「（mNN を引用）」を付けない", '${m.replyTo ? `（${m.replyTo} を引用）` : ""}${m.text}', "${m.text}"),
    m(W, "ws：replyTo を送信の処理へ渡さない", "todo: msg.todo, replyTo: msg.replyTo }", "todo: msg.todo }"),
    // 画面（送る・送り直す・送れなかったとき引用が書く欄に戻る）
    m(L, "電文：replyTo を入れない（送る・送り直す）", ", ...(replyTo ? { replyTo } : {}) });", " });"),
    m(L, "送る：replyTo を電文の組み立てへ渡さない", "send(chatSendMsg({ nonce, text, images, todo, replyTo }))", "send(chatSendMsg({ nonce, text, images, todo }))"),
    m(L, "控え：replyTo を残さない（送り直し・戻しで消える）", "...(replyTo ? { replyTo } : {}), imageCount", "imageCount"),
    m(L, "戻し：断られたとき replyTo を返さない", "...(f.replyTo ? { replyTo: f.replyTo } : {}), images, error", "images, error"),
    m(L, "戻し：画像を失った控えを戻すとき replyTo を返さない", "back.push({ text: f.text, todo: f.todo ?? null, ...(f.replyTo ? { replyTo: f.replyTo } : {}) })", "back.push({ text: f.text, todo: f.todo ?? null })"),
    m(L, "戻し：元がなくて断られても引用を戻す（同じ失敗を繰り返す）", "if (back.replyTo && NO_REPLY_RE.test(back.error)) return", "if (false) return"),
    m(L, "戻し：ほかの失敗でも引用を外す", "replyTo: back.replyTo ?? null, toast: `送れませんでした：${back.error}` }", "replyTo: null, toast: `送れませんでした：${back.error}` }"),
    m(L, "戻し：いまの引用を、戻す引用で上書きする", "replyTo: d?.replyTo || back.replyTo || null", "replyTo: back.replyTo || d?.replyTo || null"),
    m(L, "書きかけ：引用だけの書きかけを控えない（読み込み直しで消える）", "!d.images?.length && !d.replyTo);", "!d.images?.length);"),
    // 引用の頭
    m(L, "引用の頭：記号だけの行を飛ばさない", "&& /[^\\s`*_#>|\\-+=~]/.test(l))", "&& l.trim())"),
    m(L, "引用の頭：行の途中の記号も消す", '.replace(/!?\\[([^\\]]*)\\]\\([^)]*\\)/g, "$1")', '.replace(/!?\\[([^\\]]*)\\]\\([^)]*\\)/g, "$1").replace(/[_|]+/g, "")'),
    m(L, "引用の頭：リンクの URL を消さない", '    .replace(/!?\\[([^\\]]*)\\]\\([^)]*\\)/g, "$1")\n', ""),
  ],
};
