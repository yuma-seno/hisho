// 赤ペン：変わった所に、その場で印を付ける（古い方は赤の取り消し線、新しい方は緑の下線）。
// 使う所：変化の一覧の「前 → 今」の値（題名・期限・区分・優先度など）。本文（説明）は前 → 後を出さない（changes.js）
import { wordDiff } from "./diff.js";
import { h } from "./util.js";

export const del = (text) => h("del", { class: "x", text });
export const ins = (text) => h("ins", { class: "x", text });

// 短い値（題名・期限など）：語ごとの差分をその場に。前がなければ全部が新しい方、今がなければ全部が古い方
export const pen = (before, after) => wordDiff(before ?? "", after ?? "").map((r) => (r.op === "=" ? r.text : r.op === "-" ? del(r.text) : ins(r.text)));
