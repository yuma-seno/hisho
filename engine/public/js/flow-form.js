// 回答欄の計算（DOM を持たない）。欄は秘書がカードにデータで書き、画面はコードを実行せずに描く。型は lib/core/node-types.ts の Card・Field。
// when は「前にある欄がこの値のとき使える」。{ plan: "B" } や { plan: ["A", "B"] }。複数書けば全部。required は使えるときだけ効く

// どのノードの回答欄にも、最後に自由に書く欄が付く
export const NOTE = { key: "note", type: "textarea", label: "補足・別の案（自由に書けます）" };
// 案を選ぶ欄。カードの options から作り、「どれでもない」を必ず足す。おすすめは印だけで、選んだ状態にはしない
const CHOICE = "choice";
const OTHER = { value: "other", label: "どれでもない（自由入力）", text: { label: "別の案", required: true } };

// カードに案も欄もないときの、種類ごとの欄
const BY_KIND = {
  decide: [{ key: "answer", type: "textarea", label: "どうするかを書いてください", required: true }],
  check: [
    { key: "result", type: "radio", label: "確かめた結果", required: true, options: [{ value: "ok", label: "問題なし" }, { value: "ng", label: "直してほしい" }] },
    { key: "fix", type: "textarea", label: "直してほしい所", required: true, when: { result: "ng" } },
  ],
  hand: [{ key: "did", type: "check", label: "作業が終わった", required: true }],
  teach: [{ key: "answer", type: "textarea", label: "分かることを書いてください", required: true }],
};

const choiceField = ({ options, recommend }) => ({
  key: CHOICE,
  type: "radio",
  label: "どれにしますか",
  required: true,
  options: [...options.map((o) => ({ value: o.value, label: o.label, text: o.text, desc: [recommend === o.value && "秘書のおすすめ", o.desc].filter(Boolean).join("・") })), OTHER],
});

// 自由入力付きの選択肢は、その選択肢を選んだときだけ使える欄（choice.other など）を後ろに足す
const withText = (f) => [
  f,
  ...(f.options ?? [])
    .filter((o) => o.text)
    .map((o) => ({ key: `${f.key}.${o.value}`, type: "textarea", label: o.text.label, required: o.text.required, when: { [f.key]: o.value } })),
];

export function formOf(node) {
  const { card } = node;
  const own = [...(card?.options?.length ? [choiceField(card)] : []), ...(card?.fields ?? [])];
  return [...(own.length ? own : (BY_KIND[node.kind] ?? [])).flatMap(withText), NOTE];
}

// 欄の型に合う値だけを返す。空・型違い・選択肢にない値は undefined
function accept(f, v) {
  const known = (x) => f.options.some((o) => o.value === x);
  if (f.type === "radio" || f.type === "select") return known(v) ? v : undefined;
  if (f.type === "checks") {
    const picked = Array.isArray(v) ? v.filter(known) : [];
    return picked.length ? picked : undefined;
  }
  if (f.type === "check") return v === true ? v : undefined;
  return typeof v === "string" && v.trim() ? v : undefined;
}

// 前の欄から順に見る。使えない欄や捨てた値は、後ろの欄の条件にも数えない
function sift(fields, values) {
  const on = new Set();
  const answer = {};
  for (const f of fields) {
    const open = Object.entries(f.when ?? {}).every(([key, want]) => Object.hasOwn(answer, key) && [answer[key]].flat().some((v) => [want].flat().includes(v)));
    if (!open) continue;
    on.add(f.key);
    const v = accept(f, values[f.key]);
    if (v !== undefined) answer[f.key] = v;
  }
  return { on, answer };
}

// 使える欄の key
export const enabled = (fields, values) => sift(fields, values).on;
// 送る中身：使えて、正しい値が入っている欄だけ
export const answerOf = (fields, values) => sift(fields, values).answer;
// まだ埋まっていない必須の欄
export function missing(fields, values) {
  const { on, answer } = sift(fields, values);
  return fields.filter((f) => f.required && on.has(f.key) && !Object.hasOwn(answer, f.key));
}

const FIELD_TYPES = ["radio", "checks", "check", "select", "text", "textarea"];
const WITH_OPTIONS = ["radio", "checks", "select"];
const WITH_TEXT = ["radio", "checks"];
// key は画面の属性と CSS の選択子にそのまま入る。「.」は自由入力の答えの名前の区切り
const KEY = /^[\p{L}\p{M}\p{N}_-]+$/u;

// カードの fields の誤り（どのノードかは呼ぶ側が付ける）
export function fieldErrors(card) {
  const errors = [];
  const earlier = card.options?.length ? [choiceField(card)] : [];
  for (const f of card.fields ?? []) {
    const bad = (text) => errors.push(`欄 ${f.key}：${text}`);
    if (!KEY.test(f.key ?? "") || f.key === CHOICE || f.key === NOTE.key) bad(`key に使えない名前です（空・${CHOICE}・${NOTE.key}・字と数字と「_」「-」以外の入ったもの）`);
    if (earlier.some((e) => e.key === f.key)) bad("key が重なっています");
    if (!FIELD_TYPES.includes(f.type)) bad(`type が不明です（${f.type}）`);
    if (!f.label?.trim()) bad("label がありません");
    if (WITH_OPTIONS.includes(f.type) && !f.options?.length) bad("options がありません");
    const values = (f.options ?? []).map((o) => o.value);
    if (new Set(values).size !== values.length) bad("options の value が重なっています");
    for (const o of f.options ?? []) {
      if (!o.value || !o.label?.trim()) bad("options の value か label がありません");
      if (o.text && !WITH_TEXT.includes(f.type)) bad("自由入力（text）を持てるのは radio と checks の選択肢だけです");
      if (o.text && !o.text.label?.trim()) bad("text の label がありません");
    }
    for (const [key, want] of Object.entries(f.when ?? {})) {
      const source = earlier.find((e) => e.key === key);
      const real = source?.type === "check" ? [true] : (source?.options ?? []).map((o) => o.value);
      if (![want].flat().every((v) => real.includes(v))) bad(`when は、前にある欄の実在する値だけを指せます（${key}）`);
    }
    earlier.push(f);
  }
  return errors;
}
