// 区分（あなたの番・人待ち・秘書が対応中）の名前と並び。サーバーの TURNS・TURN_LABEL（lib/core/desk-types.ts）と同じ。画面はここだけを見る
import { h } from "../util.js";

export const TURNS = ["you", "waiting", "working"];
export const TURN_LABELS = { you: "あなたの番", waiting: "人待ち", working: "秘書が対応中" };
// 区分の名前。机の turnNames（今の区分に、記録に残る前の段 now・soon なども足したもの）から引く。なければ、画面の持つ名前、それもなければ値のまま（undefined は undefined）
export const turnName = (desk, v) => desk?.turnNames?.[v] ?? TURN_LABELS[v] ?? v;

// 優先度（0〜100 の整数。TODO・作業で共通）。なければ null。「値があって、読めない」ものがおかしい（無いのは読める。サーバーの ok.priority と同じ）。サーバーの判断があればそれに、なければ同じ規則で見て、赤い札で読んだ値を出す
export const priorityBad = (x) => (x.ok ? x.ok.priority === false : x.priority !== undefined && !(Number.isInteger(x.priority) && x.priority >= 0 && x.priority <= 100));
export function priorityTag(x) {
  if (x?.priority === undefined || x?.priority === null) return null;
  return priorityBad(x) ? h("span", { class: "tag bad", text: "優先度がおかしい", title: `読んだ値：${JSON.stringify(x.priority)}` }) : h("span", { class: "tag pri", text: `優先度 ${x.priority}` });
}

// PJ（案件）の札。短い自由文（上限はサーバーの PJ_MAX（lib/core/desk-types.ts）と同じ値）。なければ null。
// 優先度と同じく「値があって、読めない」ものがおかしい（無いのは読める。サーバーの ok.pj と同じ）
export const PJ_MAX = 20;
export const pjBad = (x) => (x.ok ? x.ok.pj === false : x.pj !== undefined && !(typeof x.pj === "string" && x.pj.trim() && x.pj.trim().length <= PJ_MAX));
export function pjTag(x) {
  if (x?.pj === undefined || x?.pj === null) return null;
  return pjBad(x) ? h("span", { class: "tag bad", text: "PJ がおかしい", title: `読んだ値：${JSON.stringify(x.pj)}` }) : h("span", { class: "tag", text: `PJ ${x.pj}` });
}
