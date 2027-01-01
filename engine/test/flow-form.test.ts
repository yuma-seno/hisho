// 仕事の回答欄の計算（public/js/flow-form.js）：カードから欄を作る、条件で使える欄、足りない欄、送る中身
import { describe, expect, test } from "bun:test";
// @ts-ignore 画面の JS には型がない
import { answerOf, enabled, fieldErrors, formOf, missing } from "../public/js/flow-form.js";

const opts = (...values: string[]) => values.map((value) => ({ value, label: value }));
const F = [
  { key: "plan", type: "radio", required: true, options: opts("A", "B", "C") },
  { key: "mail", type: "checks", when: { plan: ["B", "C"] }, options: opts("limit", "visit") },
  { key: "limit", type: "text", required: true, when: { mail: "limit" } },
];
const keys = (fields: { key: string }[]) => fields.map((f) => f.key);

describe("回答欄の計算", () => {
  test("必須が埋まるまで足りない欄が残り、条件を満たした欄だけが必須になる", () => {
    expect(keys(missing(F, {}))).toEqual(["plan"]);
    expect(missing(F, { plan: "B" })).toEqual([]);
    expect(keys(missing(F, { plan: "B", mail: ["limit"], limit: " " }))).toEqual(["limit"]);
  });
  test("元の条件が外れると、その先の欄も使えず、送る中身にも入らない", () => {
    const values = { plan: "A", mail: ["limit"], limit: "12/25" };
    expect([...enabled(F, values)]).toEqual(["plan"]);
    expect(answerOf(F, values)).toEqual({ plan: "A" });
  });
  test("欄にない key、選択肢にない値、型の違う値は捨てる", () => {
    const values = { plan: "B", mail: ["limit", "zzz"], limit: { x: 1 }, extra: "1" };
    expect([...enabled(F, values)]).toContain("limit");
    expect(answerOf(F, values)).toEqual({ plan: "B", mail: ["limit"] });
    expect(keys(missing(F, values))).toEqual(["limit"]);
    expect(answerOf(F, { plan: "Z" })).toEqual({});
    expect(keys(missing(F, { plan: "Z" }))).toEqual(["plan"]);
  });
  test("欄を書いていないノードにも種類ごとの欄があり、どれも自由記述が付く", () => {
    for (const kind of ["decide", "check", "hand", "teach"]) expect(keys(formOf({ kind })).at(-1)).toBe("note");
    expect(keys(missing(formOf({ kind: "check" }), { result: "ng" }))).toEqual(["fix"]);
  });
  test("案も fields もないカードは、種類ごとの欄を使う（何も答えずには進めない）", () => {
    const fields = formOf({ kind: "teach", card: { html: '<p class="desc-action">教えてください</p>' } });
    expect(keys(fields)).toEqual(["answer", "note"]);
    expect(keys(missing(fields, {}))).toEqual(["answer"]);
  });
  test("案があれば、案を選ぶ欄を作る。どれでもないと補足欄が付き、おすすめは印だけ", () => {
    const fields = formOf({
      kind: "decide",
      card: { html: '<p class="desc-action">問い</p>', options: [{ value: "A", label: "案A" }, { value: "B", label: "案B", desc: "早い" }], recommend: "B", fields: [{ key: "memo", type: "text", label: "欄" }] },
    });
    expect(keys(fields)).toEqual(["choice", "choice.other", "memo", "note"]);
    const choice = fields[0];
    expect(choice.type).toBe("radio");
    expect(choice.required).toBe(true);
    expect(choice.options.map((o: any) => o.value)).toEqual(["A", "B", "other"]);
    // おすすめの印は案の desc の前に付く。おすすめでない案は desc を持たない（空）
    expect(choice.options[1].desc).toBe("秘書のおすすめ・早い");
    expect(choice.options[0].desc).toBe("");
    expect(keys(missing(fields, {}))).toEqual(["choice"]);
    expect(keys(missing(fields, { choice: "other" }))).toEqual(["choice.other"]);
    expect(missing(fields, { choice: "A" })).toEqual([]);
  });
  test("自由入力付きの選択肢は、選んだときだけ使える欄になる", () => {
    const text = { label: "詳しく", required: true };
    const fields = formOf({
      kind: "teach",
      card: {
        html: '<p class="desc-action">問い</p>',
        fields: [
          { key: "who", type: "checks", label: "見る人", options: [{ value: "acc", label: "経理" }, { value: "etc", label: "ほか", text }] },
          { key: "how", type: "radio", label: "方法", options: [{ value: "mail", label: "メール", text: { label: "宛先", required: false } }] },
        ],
      },
    });
    expect(keys(fields)).toEqual(["who", "who.etc", "how", "how.mail", "note"]);
    expect([...enabled(fields, {})]).toEqual(["who", "how", "note"]);
    expect(keys(missing(fields, { who: ["acc", "etc"] }))).toEqual(["who.etc"]);
    expect(answerOf(fields, { who: ["acc"], "who.etc": "営業", how: "mail", "how.mail": "経理へ" })).toEqual({ who: ["acc"], how: "mail", "how.mail": "経理へ" });
  });
  test("案の自由入力欄も、その案を選んだときだけ使える", () => {
    const fields = formOf({
      kind: "decide",
      card: { html: '<p class="desc-action">問い</p>', options: [{ value: "A", label: "案A", text: { label: "いつ", required: true } }, { value: "B", label: "案B" }] },
    });
    expect(keys(missing(fields, { choice: "A" }))).toEqual(["choice.A"]);
    expect(answerOf(fields, { choice: "B", "choice.A": "明日" })).toEqual({ choice: "B" });
  });
  test("画面の属性や選択子を壊す字の入った key は、カードの段階で断る", () => {
    const errors = (key: string) => fieldErrors({ fields: [{ key, type: "text", label: "欄" }] });
    for (const key of ['a"b', '"><img src=x>', "a b", "a.b", ""]) expect(errors(key)).toHaveLength(1);
    for (const key of ["plan", "due_date-2", "期限"]) expect(errors(key)).toEqual([]);
  });
});
