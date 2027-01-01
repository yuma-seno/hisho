// 画面の回答欄の受付：答えてよい問いかを確かめ、使えない欄の値を捨てて、秘書とチャットで読める文にする。
// 回答はノードに書かない（answer を持つユーザーのメッセージ 1 件になる）
import { answerOf, formOf, missing, NOTE } from "../../public/js/flow-form.js";
import { askOf, model } from "../../public/js/flow-logic.js";
import { linkLabel } from "../../public/js/md-link-logic.js";
import type { Answer, Field, Node } from "./node-types.ts";

export function readAnswer(nodes: Node[], answers: Answer[], a: { id: string; rev: number; values: unknown }) {
  const M = model(nodes, answers);
  const x = M.byId.get(a.id) as Node | undefined;
  if (!x) throw new Error(`ノードがない: ${a.id}`);
  // 版を先に見る：聞き直しのあとの古い画面には「回答済み」ではなく、問いが変わったことを返す
  if (a.rev !== x.askRev) throw new Error("問いが変わりました。新しい問いを確かめて、もう一度答えてください");
  const state = M.state(x);
  if (state === "answered") throw new Error("この問いは回答済みです。直すときは、このノードの会話に書いてください");
  if (state !== "you") throw new Error("いまは、あなたの番ではありません");
  if (!a.values || typeof a.values !== "object") throw new Error("回答の中身がありません");
  const given = a.values as Record<string, unknown>;
  const fields = formOf(x) as Field[];
  const lack = missing(fields, given) as Field[];
  if (lack.length) throw new Error(`入力が足りません：${lack.map((f) => f.label).join("、")}`);
  const values = answerOf(fields, given) as Record<string, unknown>;
  return { answer: { node: x.id, rev: x.askRev, values }, text: answerText(x, fields, values) };
}

// チャットに残る文と秘書に届く文は同じもの。あとから読んでも分かるように、ほかの候補も並べ、元のノードへのリンクを付ける
function answerText(x: Node, fields: Field[], values: Record<string, unknown>) {
  const ask = askOf(x.card?.html);
  const head = [`回答：[${linkLabel(x.title)} ${x.id} ›](#/flow/${x.id})`, ...(ask ? [`問い：${ask}`] : [])];
  const blocks = fields.filter((f) => Object.hasOwn(values, f.key)).map((f) => block(f, values[f.key], f.key === "choice" && !!x.card?.options?.length));
  return [head, ...blocks].map((lines) => lines.join("\n")).join("\n\n");
}

// 欄 1 つ分の行。案を選ぶ欄（choice）は項目名を出さず、画面が足す「どれでもない」は選んだときだけ出す
function block(f: Field, v: unknown, choice: boolean) {
  if (f.options) {
    const picked = [v].flat();
    const shown = f.options.filter((o) => !choice || o.value !== "other" || picked.includes(o.value));
    return [...(choice ? [] : [f.label]), ...shown.map((o) => (picked.includes(o.value) ? `● ${o.label}（選んだ）` : `○ ${o.label}`))];
  }
  if (v === true) return [`${f.label}：はい`];
  return [`${f.key === NOTE.key ? "補足・別の案" : f.label}：`, String(v)];
}
