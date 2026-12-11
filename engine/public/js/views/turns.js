// 区分（あなたのTODO・待ち）と印（新規・返信あり・実施中）の名前と並び。サーバーの TURNS・TURN_LABEL・MARK_LABEL（lib/core/desk-types.ts）と同じ。画面はここだけを見る
import { h } from "../util.js";

// 区分。turn を持たないものは、並びの値は ""（サーバーの todo_list と同じ順：あなたのTODO が先）。
// その名前は画面では「あなたのTODO」。サーバーの NO_TURN_LABEL（無印）は秘書の道具の文だけの内部の呼び名なので、画面には出さない
export const TURNS = ["", "waiting"];
export const TURN_LABELS = { "": "あなたのTODO", waiting: "待ち" };
// 印。TODO に付いたチャットの書き込みだけで決まる（既読や、TODO を開いたことでは変わらない）。
// 並びもこの順（新規 → 返信あり → 実施中）。印は済んでいない TODO すべてに入る。待ちの行には、画面が出さないだけ
export const MARKS = ["new", "answered", "owed"];
export const MARK_LABELS = { new: "新規", answered: "返信あり", owed: "実施中" };
export const markLabel = (m) => MARK_LABELS[m] ?? "";
// 印と区分の意味。一覧の行の札（TODO の題名のすぐ左）に、カーソルを合わせたときのチップとして出す（weightTag と同じ title 属性の仕組み）。
// 札の字だけでは分からないので、ここで意味を補う
export const MARK_TIPS = {
  new: "新規：あなたの書き込みがまだない（秘書が立てた TODO）",
  answered: "返信あり：あなたが書いたあとに、秘書が書いた",
  owed: "実施中：最後に書いたのはあなた（これから秘書が返事をする）",
};
export const TURN_TIPS = { waiting: "待ち：外の人の返事や結果を待っている（来たらあなたが動く）" };
// 区分の名前。機の turnNames（今の区分に、記録に残る前の区分・前の段 now・soon なども足したもの）から引く。なければ、画面の持つ名前、それもなければ値のまま（undefined は undefined）
export const turnName = (desk, v) => desk?.turnNames?.[v] ?? TURN_LABELS[v] ?? v;

// 優先度（0〜100 の整数。TODO・作業で共通）。なければ null。「値があって、読めない」ものがおかしい（無いのは読める。サーバーの ok.priority と同じ）。サーバーの判断があればそれに、なければ同じ規則で見て、赤い札で読んだ値を出す
export const priorityBad = (x) => (x.ok ? x.ok.priority === false : x.priority !== undefined && !(Number.isInteger(x.priority) && x.priority >= 0 && x.priority <= 100));
// 優先度のリング：数字の周りの帯。埋まり（--pri-p）は値そのもの（0〜100 の割合）、色（--pri-h）は 0＝緑 → 50＝黄 → 100＝赤。
// 一覧は優先度の高い順に並ぶので、赤いものほど上に集まる（--pri-p・--pri-h は style.css の .tag.pri・.sel-pri が読む）。
// 刻みごとの class ではなく値から決めるのは、10 刻みでない値（5 や 75）でも帯の埋まりを値どおりにするため
export const PRIORITY_HUE = { green: 140, yellow: 55, red: 0 };
export function priorityRing(p) {
  const v = Math.min(100, Math.max(0, Number(p)));
  const hue = v <= 50 ? PRIORITY_HUE.green - (v / 50) * (PRIORITY_HUE.green - PRIORITY_HUE.yellow) : PRIORITY_HUE.yellow - ((v - 50) / 50) * (PRIORITY_HUE.yellow - PRIORITY_HUE.red);
  return `--pri-p:${v};--pri-h:${Math.round(hue)}`;
}
export function priorityTag(x) {
  if (x?.priority === undefined || x?.priority === null) return null;
  return priorityBad(x)
    ? h("span", { class: "tag bad", text: "優先度がおかしい", title: `読んだ値：${JSON.stringify(x.priority)}` })
    : h("span", { class: "tag pri", style: priorityRing(x.priority), title: `優先度 ${x.priority}（0〜100。大きいほど先）`, text: String(x.priority) });
}

// PJ（案件）の札。短い自由文（上限はサーバーの PJ_MAX（lib/core/desk-types.ts）と同じ値）。なければ null。
// 優先度と同じく「値があって、読めない」ものがおかしい（無いのは読める。サーバーの ok.pj と同じ）。
// 札は案件名だけ（PJ の 3 字は付けない。行の中では欄の位置が PJ を語る）。欄に収まらないときは省略し、全文と意味はチップ（title）で出す
export const PJ_MAX = 20;
export const pjBad = (x) => (x.ok ? x.ok.pj === false : x.pj !== undefined && !(typeof x.pj === "string" && x.pj.trim() && x.pj.trim().length <= PJ_MAX));
export function pjTag(x) {
  if (x?.pj === undefined || x?.pj === null) return null;
  return pjBad(x) ? h("span", { class: "tag bad", text: "PJ がおかしい", title: `読んだ値：${JSON.stringify(x.pj)}` }) : h("span", { class: "tag pj", text: x.pj, title: `PJ：${x.pj}` });
}
// 優先度の選択肢（0〜100 を 10 刻み）。画面からは、この 11 個から選ぶだけ（数字は打たない）
export const PRIORITY_STEPS = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
// 画面から変えてよいか。済んだ TODO は変えられず（サーバーの update が断る）、値のない・読めないものは札のまま出す（どれも同じ理由：選び直せないので、押せない札にする）
export const priorityEditable = (x) => !x?.doneAt && Number.isInteger(x?.priority) && x.priority >= 0 && x.priority <= 100;
// 選択肢に並べる値。今の値が 10 刻みでなければ、その値も足す（10 刻みでない優先度は正常な値で、秘書も道具から付けられる）。
// 足さないと、一致する option が無いのでどれも選ばれていない状態になり（ブラウザーは先頭も選ばない）、優先度が画面から消える
export const priorityOptions = (p) => (Number.isInteger(p) && !PRIORITY_STEPS.includes(p) ? [...PRIORITY_STEPS, p].sort((a, b) => a - b) : PRIORITY_STEPS);
// 優先度の札の代わりに置く選択。押すと選択肢が開き、値を選ぶと onPick(値) を呼ぶ（押す → 選ぶ の 2 手）。
// 見た目は札（.tag.pri）と同じリング。矢印は消す（リングと重なるため。押せば開くことは aria-label とチップが持つ）
export function prioritySelect(x, onPick) {
  const sel = h("select", { class: "sel-pri", style: priorityRing(x.priority), "aria-label": "優先度", title: "優先度（0〜100。大きいほど先）" }, ...priorityOptions(x.priority).map((p) => h("option", { value: String(p), text: String(p) })));
  sel.value = String(x.priority);
  sel.addEventListener("change", () => onPick(Number(sel.value)));
  return sel;
}

// 重さ（軽・中・重。秘書が付ける。優先度とは別の欄で、並びには使わない）。札の字は 1 字だけ。付けていない TODO には出さない。
// 札の字 1 字では何の札か分からないので、チップでは「重要度」と呼ぶ（人に伝わる言葉。コードと記録の欄名は weight のまま）
// 優先度と同じく、「値があって、読めない」ものは赤い札にする（無いのは読める。サーバーの ok.weight と同じ）
export const WEIGHTS = ["light", "mid", "heavy"];
export const WEIGHT_LABELS = { light: "軽", mid: "中", heavy: "重" };
export const weightBad = (x) => (x?.ok ? x.ok.weight === false : x?.weight !== undefined && !WEIGHTS.includes(x.weight));
export function weightTag(x) {
  if (x?.weight === undefined || x?.weight === null) return null;
  const label = WEIGHT_LABELS[x.weight];
  return weightBad(x)
    ? h("span", { class: "tag bad", text: "重さがおかしい", title: `読んだ値：${JSON.stringify(x.weight)}` })
    : h("span", { class: `tag weight w-${x.weight}`, text: label, title: `重要度：${label}（秘書が付ける）` });
}
