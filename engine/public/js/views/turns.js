// 区分（無印・人待ち）と印（新規・返信あり・秘書の番）の名前と並び。サーバーの TURNS・TURN_LABEL・MARK_LABEL（lib/core/desk-types.ts）と同じ。画面はここだけを見る
import { h } from "../util.js";

// 区分。無印は turn を持たないので、並びの値は ""（サーバーの todo_list と同じ順：無印が先）
export const TURNS = ["", "waiting"];
export const TURN_LABELS = { "": "無印", waiting: "人待ち" };
// 印。TODO に付いたチャットの書き込みだけで決まる（既読や、TODO を開いたことでは変わらない）
export const MARK_LABELS = { new: "新規", answered: "返信あり", owed: "秘書の番" };
export const markLabel = (m) => MARK_LABELS[m] ?? "";
// 区分の名前。機の turnNames（今の区分に、記録に残る前の区分・前の段 now・soon なども足したもの）から引く。なければ、画面の持つ名前、それもなければ値のまま（undefined は undefined）
export const turnName = (desk, v) => desk?.turnNames?.[v] ?? TURN_LABELS[v] ?? v;

// 優先度（0〜100 の整数。TODO・作業で共通）。なければ null。「値があって、読めない」ものがおかしい（無いのは読める。サーバーの ok.priority と同じ）。サーバーの判断があればそれに、なければ同じ規則で見て、赤い札で読んだ値を出す
export const priorityBad = (x) => (x.ok ? x.ok.priority === false : x.priority !== undefined && !(Number.isInteger(x.priority) && x.priority >= 0 && x.priority <= 100));
export function priorityTag(x) {
  if (x?.priority === undefined || x?.priority === null) return null;
  return priorityBad(x) ? h("span", { class: "tag bad", text: "優先度がおかしい", title: `読んだ値：${JSON.stringify(x.priority)}` }) : h("span", { class: "tag pri", text: `優先度 ${x.priority}` });
}
