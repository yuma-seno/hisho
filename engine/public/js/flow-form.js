// 回答欄の計算（DOM を持たない）。欄は秘書がデータで書き、画面はコードを実行せずに描く。
// 欄：{ key, type: radio・checks・check・select・text・textarea, label, options?: [[値, 名前, 説明?]], required?, when?, placeholder? }
// when は「ほかの欄がこの値のとき使える」。{ plan: "B" } や { plan: ["A", "B"] }。複数書けば全部。required は使えるときだけ効く

// どのノードの回答欄にも、最後に自由に書く欄が付く
export const NOTE = { key: "note", type: "textarea", label: "補足・別の案（自由に書けます）" };

const BY_TYPE = {
  decide: [{ key: "answer", type: "textarea", label: "どうするかを書いてください", required: true }],
  check: [
    { key: "result", type: "radio", label: "確かめた結果", required: true, options: [["ok", "問題なし"], ["ng", "直してほしい"]] },
    { key: "fix", type: "textarea", label: "直してほしい所", required: true, when: { result: "ng" } },
  ],
  hand: [{ key: "did", type: "check", label: "作業が終わった", required: true }],
  teach: [{ key: "answer", type: "textarea", label: "分かることを書いてください", required: true }],
};
export const formOf = (x) => [...(x.card?.form ?? BY_TYPE[x.type] ?? []), NOTE];

const filled = (v) => (Array.isArray(v) ? v.length > 0 : typeof v === "string" ? v.trim() !== "" : !!v);

// 使える欄の key。使えない欄の値は、ほかの欄の条件にも数えない
export function enabled(fields, values) {
  const on = new Set();
  for (const f of fields) {
    const ok = Object.entries(f.when ?? {}).every(([key, want]) => on.has(key) && [values[key]].flat().some((v) => [want].flat().includes(v)));
    if (ok) on.add(f.key);
  }
  return on;
}
// まだ埋まっていない必須の欄
export function missing(fields, values) {
  const on = enabled(fields, values);
  return fields.filter((f) => f.required && on.has(f.key) && !filled(values[f.key]));
}
// 送る中身：使えて、埋まっている欄だけ
export function answerOf(fields, values) {
  const on = enabled(fields, values);
  return Object.fromEntries(fields.filter((f) => on.has(f.key) && filled(values[f.key])).map((f) => [f.key, values[f.key]]));
}
