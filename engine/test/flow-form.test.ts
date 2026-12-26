// 仕事の回答欄の計算（public/js/flow-form.js）：条件で使える欄と、「この内容で進める」が押せるか
import { describe, expect, test } from "bun:test";
// @ts-ignore 画面の JS には型がない
import { answerOf, enabled, formOf, missing } from "../public/js/flow-form.js";
// @ts-ignore
import { ITEMS } from "../public/js/flow-demo.js";

const F = [
  { key: "plan", type: "radio", required: true },
  { key: "mail", type: "checks", when: { plan: ["B", "C"] } },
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
  test("欄を書いていないノードにも種類ごとの欄があり、どれも自由記述が付く", () => {
    for (const type of ["decide", "check", "hand", "teach"]) expect(keys(formOf({ type })).at(-1)).toBe("note");
    expect(keys(missing(formOf({ type: "check" }), { result: "ng" }))).toEqual(["fix"]);
  });
  test("見本の欄の条件は、前にある欄の実在する値を指す", () => {
    for (const x of ITEMS) {
      const fields = x.card?.form ?? [];
      fields.forEach((f: any, i: number) => {
        for (const [key, want] of Object.entries(f.when ?? {})) {
          const src = fields.slice(0, i).find((g: any) => g.key === key);
          for (const v of [want].flat()) expect(src?.options.map((o: string[]) => o[0])).toContain(v);
        }
      });
    }
  });
});
