// ユーザーがチャットに書いたものを秘書に届けるときの文面（届けるのは呼ぶ側。ここは文を組むだけ）
//   （本文）
//
//   ID:m156
//   Quote: m111                        引用したときだけ
//   To-dos: t12                        付け先があるときだけ（TODO の詳細の欄から送った TODO を含む）
//   t12: 題名（印：実施中・期限 11/26）  本文に出てくる t・s の番号を 1 行ずつ（あるときだけ）
//   このノードを人待ち（あなたの番）から AI 作業中に変えた   問いのカードなど、回答欄からの回答のときだけ
//   Your normal response will not reach the user. Reply via `chat_post`, and specify related to-dos using `chat_tag`. Send the user's own judgement axes, preferences, and what you learn about people and places to the memory keeper (`memory-keeper`), one line each; it writes `shared/memory/`.
//   カードの回答には、返事の書き方の代わりに、チャットで返事をしない旨が付く（base/common/secretary.md の「回答と聞き直し」）
import type { Desk } from "./desk.ts";
import { scanRefs } from "../../public/js/ref-scan.js";
import { MARK_LABEL, markOf, type Message } from "./desk-types.ts";
import type { Node } from "./node-types.ts";

// 期限 2026-11-26 → 11/26（読めない形はそのまま）
const dueText = (d: string) => { const m = /^\d{4}-(\d{2})-(\d{2})$/.exec(d); return m ? `${Number(m[1])}/${Number(m[2])}` : d; };
const note = (state: string, due?: string) => `（${state}${due ? `・期限 ${dueText(due)}` : ""}）`;

// 本文に出てくる t・s の番号（t24・s3 など。大文字の T24 は拾わない）が、どのノードか。秘書が node_list を引かなくても取り違えないように、届ける文に添える。
// 古い t の番号が作業に移っていれば、移った先のノードを添える。移さなかった済んだ記録は題だけ
// 状態の言葉：済んだ／待ち／人の番なら印（ノードに付いたチャットの書き込みから出る）／ほかは開いている
type NoticeDesk = Pick<Desk, "resolveRef" | "oldRecord" | "messages">;
const stateOf = (desk: NoticeDesk, x: Node) =>
  x.doneAt ? "済んだ" : x.kind === "wait" ? "待ち" : x.kind && x.kind !== "ai" ? `印：${MARK_LABEL[markOf(desk.messages.filter((m) => m.todos.includes(x.id)))]}` : "開いている";
export function todoRefs(desk: NoticeDesk, body: string) {
  // 拾い方は画面（refs.js）と同じ（public/js/ref-scan.js）：URL・リンク先・コードの中や、?id=s2・#s3・s01・t① などは拾わない
  const ids = [...new Set(scanRefs(body, "ts").map((m) => `${m.kind}${Number(m.n)}`))];
  return ids.map((id) => {
    const x = desk.resolveRef(id);
    if (x) return `${id}: ${x.title}${note(x.id === id ? stateOf(desk, x) : `${x.id}・${stateOf(desk, x)}`, x.due)}`;
    const old = desk.oldRecord(id);
    return old ? `${id}: ${old.title}${note("済んだ")}` : `${id}: その ID のものはない（消したか、別の意味かもしれない）`;
  });
}

const REPLY = "Your normal response will not reach the user. Reply via `chat_post`, and specify related to-dos using `chat_tag`. ";
const ANSWERED = "Your normal response will not reach the user. This is a card answer: Do not reply in chat (no acknowledgement); act on it by updating the node and adding or starting the next one. Use `chat_post` only when you need to ask or discuss something further. ";
const MEMORY = "Send the user's own judgement axes, preferences, and what you learn about people and places to the memory keeper (`memory-keeper`), one line each; it writes `shared/memory/`.";

export function chatNotice(desk: NoticeDesk, msg: Message) {
  const to = [...new Set([...(msg.quoteTodo ? [msg.quoteTodo] : []), ...msg.todos])];
  // 回答の見出しのリンクに入る元のノードの番号は、To-dos にあるので番号の行を足さない
  const said = msg.answer ? msg.text.replace(` ${msg.answer.node} ›](`, " ›](") : msg.text;
  return [
    msg.text,
    "",
    `ID:${msg.id}`,
    ...(msg.replyTo ? [`Quote: ${msg.replyTo}`] : []),
    ...(to.length ? [`To-dos: ${to.join(", ")}`] : []),
    ...todoRefs(desk, said),
    ...(msg.answer ? ["このノードを人待ち（あなたの番）から AI 作業中に変えた"] : []),
    (msg.answer ? ANSWERED : REPLY) + MEMORY,
  ].join("\n");
}
