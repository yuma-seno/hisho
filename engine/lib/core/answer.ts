// 画面の回答欄の受付：答えてよい問いかを確かめ、使えない欄の値を捨てて、秘書とチャットで読める文にする。
// 回答はノードに書かない（answer を持つユーザーのメッセージ 1 件になる）
import { answerOf, formOf, missing } from "../../public/js/flow-form.js";
import { askOf, model } from "../../public/js/flow-logic.js";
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

function answerText(x: Node, fields: Field[], values: Record<string, unknown>) {
  const ask = askOf(x.card?.html);
  const said = (f: Field, v: unknown) => {
    if (v === true) return "はい";
    return [v].flat().map((one) => f.options?.find((o) => o.value === one)?.label ?? String(one)).join("、");
  };
  return [
    `回答：${x.title}`,
    ...(ask ? [`問い：${ask}`] : []),
    ...fields.filter((f) => Object.hasOwn(values, f.key)).map((f) => `${f.label}：${said(f, values[f.key])}`),
  ].join("\n");
}
