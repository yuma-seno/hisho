// ユーザーがチャットに書いたものを秘書に届けるときの文面（届けるのは呼ぶ側。ここは文を組むだけ）
//   （本文）
//
//   ID:m156
//   Quote: m111                        引用したときだけ
//   To-dos: t12                        付け先があるときだけ（TODO の詳細の欄から送った TODO を含む）
//   t12: 題名（印：実施中・期限 11/26）  本文に出てくる t・s の番号を 1 行ずつ（あるときだけ）
//   Your normal response will not reach the user. Reply via `chat_post`, and specify related to-dos using `chat_tag`. Send the user's own judgement axes, preferences, and what you learn about people and places to the memory keeper (`memory-keeper`), one line each; it writes `shared/memory/`.
import type { Desk } from "./desk.ts";
import { scanRefs } from "../../public/js/ref-scan.js";
import { MARK_LABEL, markOf, turnLabel, type Message } from "./desk-types.ts";

// 期限 2026-11-26 → 11/26（読めない形はそのまま）
const dueText = (d: string) => { const m = /^\d{4}-(\d{2})-(\d{2})$/.exec(d); return m ? `${Number(m[1])}/${Number(m[2])}` : d; };
const note = (state: string, due?: string) => `（${state}${due ? `・期限 ${dueText(due)}` : ""}）`;

// 本文に出てくる t・s の番号（t24・s3 など。大文字の T24 は拾わない）が、どの TODO・作業か。秘書が todo_list を引かなくても取り違えないように、届ける文に添える。
// 古い t の番号が作業に移っていれば、移った先の作業 s を添える
// 状態の言葉：済んだ／待ち／無印なら印（TODO に付いたチャットの書き込みから出る）
// 区分の値が読めないものは、待ちと言わずに「区分がおかしい」と出す（turnLabel）
const stateOf = (desk: Pick<Desk, "messages">, t: { id: string; turn?: string; doneAt?: string }) =>
  t.doneAt ? "済んだ" : t.turn ? turnLabel(t.turn) : `印：${MARK_LABEL[markOf(desk.messages.filter((m) => m.todos.includes(t.id)))]}`;
export function todoRefs(desk: Pick<Desk, "resolveRef" | "getWork" | "messages">, body: string) {
  // 拾い方は画面（refs.js）と同じ（public/js/ref-scan.js）：URL・リンク先・コードの中や、?id=s2・#s3・s01・t① などは拾わない
  const ids = [...new Set(scanRefs(body, "ts").map((m) => `${m.kind}${Number(m.n)}`))];
  return ids.map((id) => {
    if (id.startsWith("s")) {
      const w = desk.getWork(id);
      return w ? `${id}: ${w.title}${note(w.doneAt ? "済んだ" : "開いている", w.due)}` : `${id}: その ID の作業はない（消したか、別の意味かもしれない）`;
    }
    const r = desk.resolveRef(id);
    if (!r) return `${id}: その ID の TODO はない（消したか、別の意味かもしれない）`;
    if (r.kind === "work") return `${id}: ${r.work.title}${note(`作業 ${r.work.id}・${r.work.doneAt ? "済んだ" : "開いている"}`, r.work.due)}`;
    const t = r.todo;
    return `${id}: ${t.title}${note(stateOf(desk, t), t.due)}`;
  });
}

export function chatNotice(desk: Pick<Desk, "resolveRef" | "getWork" | "messages">, msg: Message) {
  const to = [...new Set([...(msg.quoteTodo ? [msg.quoteTodo] : []), ...msg.todos])];
  return [
    msg.text,
    "",
    `ID:${msg.id}`,
    ...(msg.replyTo ? [`Quote: ${msg.replyTo}`] : []),
    ...(to.length ? [`To-dos: ${to.join(", ")}`] : []),
    ...todoRefs(desk, msg.text),
    "Your normal response will not reach the user. Reply via `chat_post`, and specify related to-dos using `chat_tag`. Send the user's own judgement axes, preferences, and what you learn about people and places to the memory keeper (`memory-keeper`), one line each; it writes `shared/memory/`.",
  ].join("\n");
}
