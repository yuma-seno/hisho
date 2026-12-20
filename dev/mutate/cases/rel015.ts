// rel-015：quoteTodo・NO_TODO_RE・秘書へ届く形・再レビューの直し（新着の入れ方・飛び先・読み足し）の変異試験。
// 守る動きを 1 か所ずつ壊し、関わる試験が落ちるかを確かめる。
//   bun dev/mutate/mutate.ts dev/mutate/cases/rel015.ts [ラベルの絞り込み]
import { join, resolve } from "node:path";

const T = (w: string, f: string) => ({ name: f, cmd: ["bun", "test", `--cwd=${join(w, "engine")}`, `test/${f}`] });
const D = "engine/lib/core/desk.ts";
const V = "engine/lib/core/desk-view.ts";
const U = "engine/lib/app/user-actions.ts";
const N = "engine/lib/core/chat-notice.ts";
const L = "engine/public/js/views/talk-logic.js";
const G = "engine/public/js/views/todo-tags.js";
const R = "engine/public/js/ref-scan.js";
const m = (file: string, label: string, from: string | string[], to: string | string[]) => ({ file, label, from, to });

export default {
  src: resolve(import.meta.dir, "../../.."),
  copy: ["engine", "package.json", "bunfig.toml"],
  tests: (w: string) => ["ref-scan.test.ts", "quote-todo.test.ts", "talk-logic.test.ts", "talk-place.test.ts", "talk-review.test.ts", "tools.test.ts", "app.test.ts", "desk-chat.test.ts"].map((f) => T(w, f)),
  killMs: 60000,
  mutations: [
    // quoteTodo（机）
    m(D, "quoteTodo：付け先（todos）に入れない", "[...new Set([a.quoteTodo, ...(a.todos ?? [])])]", "a.todos"),
    m(D, "quoteTodo：秘書のメッセージにも付けられる", 'if (a.quoteTodo !== undefined && by !== "user") throw', "if (false) throw"),
    m(D, "quoteTodo：読み直しで文字でないものも通す", 'typeof quoteTodo === "string" && quoteTodo ? { quoteTodo } : {}', "quoteTodo !== undefined ? { quoteTodo } : {}"),
    m(D, "quoteTodo：保存しない", "...(a.quoteTodo !== undefined ? { quoteTodo: a.quoteTodo } : {}), ", ""),
    m(U, "quoteTodo：画面の todo を quoteTodo に写さない", "quoteTodo: a.todo as string | undefined, ", ""),
    // quoteTodo（画面）
    m(L, "枠：quoteTodo でなく付け先の先頭で決める", String.raw`(typeof m?.quoteTodo === "string" && /^t\d+$/.test(m.quoteTodo) ? m.quoteTodo : null)`, "(m?.todos?.[0] ?? null)"),
    m(L, "枠：quoteTodo の形を確かめない", String.raw` && /^t\d+$/.test(m.quoteTodo)`, ""),
    m(G, "枠：同じ TODO の札も上に重ねる", "!!id && plan.runs.some((r) => r.id === id && r.s === at && !r.folded)", "false"), // startsBand（todo-tags.js）。帯が始まるメッセージでは送り元の札を省く。壊すと、見出しと同じ TODO が枠にも重なって出る
    m(G, "枠：帯が始まるメッセージでも送り元の札を重ねる（fromBoxOf）", "!src || startsBand(plan, at, src) ? null : fromBox(t)", "fromBox(t)"), // fromBoxOf（todo-tags.js）。送り元の枠を出す・省くの判断（talk.js:490 が従う）を壊す変異。quote-todo.test.ts の fromBoxOf の節が落とす
    // NO_TODO_RE
    // 届く形
    m(N, "届く形：Quote を引用がなくても出す", "...(msg.replyTo ? [`Quote: ${msg.replyTo}`] : []),", "`Quote: ${msg.replyTo}`,"),
    m(N, "届く形：Quote を出さない", "...(msg.replyTo ? [`Quote: ${msg.replyTo}`] : []),", ""),
    m(N, "届く形：To-dos を空でも出す", "...(to.length ? [`To-dos: ${to.join(\", \")}`] : []),", "`To-dos: ${to.join(\", \")}`,"),
    m(N, "届く形：To-dos に quoteTodo を入れない", "...(msg.quoteTodo ? [msg.quoteTodo] : []), ", ""),
    m(N, "届く形：To-dos の重なりを 1 つにしない", "[...new Set([...(msg.quoteTodo ? [msg.quoteTodo] : []), ...msg.todos])]", "[...(msg.quoteTodo ? [msg.quoteTodo] : []), ...msg.todos]"),
    m(N, "届く形：s を作業として引かない", 'if (id.startsWith("s")) {', "if (false) {"),
    m(N, "届く形：期限がなくても期限を出す", "due ? `・期限", "true ? `・期限"),
    m(N, "届く形：期限を M/D にしない", "`${Number(m[1])}/${Number(m[2])}`", "`${m[1]}/${m[2]}`"),
    m(N, "届く形：済んだ TODO の状態を出さない", 't.doneAt ? "済んだ" : t.turn ? turnLabel(t.turn)', "false ? \"済んだ\" : t.turn ? turnLabel(t.turn)"),
    m(N, "届く形：返事の書き方の行を出さない", '    "Your normal response will not reach the user. Reply via `chat_post`, and specify related to-dos using `chat_tag`. Send the user\'s own judgement axes, preferences, and what you learn about people and places to the memory keeper (`memory-keeper`), one line each; it writes `shared/memory/`.",\n', ""),
    // NO_TODO_RE（TODO がない・秘書の付け先（todos）がないの断りを拾う）
    m(L, "NO_TODO_RE：付け先（todos）がない を拾わない", "/^(TODO |付け先（todos）)がない/", "/^(TODO )がない/"),
    m(L, "NO_TODO_RE：TODO がない を拾わない", "/^(TODO |付け先（todos）)がない/", "/^(付け先（todos）)がない/"),
    // 番号の拾い方（画面と秘書へ届ける文が共有）
    m(N, "届く形：本文の s の番号を拾わない", 'scanRefs(body, "ts")', 'scanRefs(body, "t")'),
    m(R, "拾い方：URL の中も拾う", "/https?:\\/\\/[A-Za-z0-9", "/xhttps?:\\/\\/[A-Za-z0-9"),
    m(R, "拾い方：リンク先の中も拾う", "/\\]\\([^)]*\\)/g, ", ""),
    m(R, "拾い方：コード（`…`）の中も拾う", "/`[^`\\n]*`/g, ", ""),
    m(R, "拾い方：= ? & # のあとも拾う", "A-Za-z0-9_.\\-/=?&#]", "A-Za-z0-9_.\\-/]"),
    m(R, "拾い方：0 付き（s01）も拾う", "([1-9]\\d*)", "(\\d+)"),
    m(R, "拾い方：t2.micro の . のあとの英数字を見ない", "(?!\\.[A-Za-z0-9])", ""),
    m(R, "拾い方：t10:30 の : のあとの数字を見ない", "(?!:\\d)", ""),
    m(R, "拾い方：s3:// を見ない", "(?!://)", ""),
    m(R, "拾い方：AWS のあとの s3 も拾う", "|AWS\\s*(?:の\\s*)?", ""),
    m(R, "拾い方：t1/t2・t1-t3 のつなぎのあとを拾わない", 'while (s[end] === "/" || s[end] === "-") {', "while (false) {"),
    m(R, "拾い方：全角の番号を半角にしない", "String.fromCharCode(c.charCodeAt(0) - 0xfee0)", "c"),
    m(R, "拾い方：丸数字（t①）まで半角にそろえる", 'let s = half(String(text ?? ""));', 'let s = String(text ?? "").normalize("NFKC");'),
    // 開く・飛ぶときの最初の窓
    m(L, "haveLatestWindow：読み込み済みでも最初の窓を待つ", "export const haveLatestWindow = (loaded, connected) => !!loaded && !!connected;", "export const haveLatestWindow = (loaded, connected) => false;"),
    m(L, "haveLatestWindow：つながっていなくても来ているとみなす", "!!loaded && !!connected;", "!!loaded;"),
    m(L, "haveLatestWindow：読み込み前でも来ているとみなす", "!!loaded && !!connected;", "!!connected;"),
    // 枠：机にない TODO は中立の色
    m(G, "枠：机にない TODO にも区分の色（赤）を付ける", 'from-todo${known ? ` t-${turnOf(t)}` : ""}', "from-todo t-${turnOf(t)}"),
    // 再レビューの直し
    m(L, "acceptItem：手元の先頭より古い見知らぬ 1 件も混ぜる", "n < numOf(items[0].id)) return { items, kept: false };", "false) return { items, kept: false };"),
    m(L, "seekStep：先頭から最後のあいだの抜けを none にしない", 'if (n >= numOf(items[0].id)) return "none"; // 手元の先頭以上', '// 手元の先頭以上'),
    m(L, "seekStep：飛んだあとの最初の窓のあとも、新しい ID を待ち続ける", 'if (n > last) return win ? "none" : "wait";', 'if (n > last) return "wait";'),
    m(L, "seekStep：窓が来ても空の手元で待ち続ける", 'if (!items.length) return win ? "none" : "wait";', 'if (!items.length) return "wait";'),
    m(L, "seekPlan：チャットの中で押した none でも、位置を動かす", "if (inChat) return { event: null,", "if (false) return { event: null,"),
    m(L, "touchstart：置き直しの見張りを回さない", "touchstart: () => (gate.hold(), after())", "touchstart: () => gate.hold()"),
    m(V, "chatWindow：ない ID の before は空を返す", "const list = asked ? d.messages.filter((m) => mNum(m.id) < mNum(asked)) : d.messages;", "const list = asked ? (d.messages.some((m) => m.id === asked) ? d.messages.filter((m) => mNum(m.id) < mNum(asked)) : []) : d.messages;"),
  ],
};
