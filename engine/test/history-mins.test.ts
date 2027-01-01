// 履歴に出す「何がどう変わったか」と、ノードの「かかる時間（mins）」の廃止（#583）
import "./preload.ts";
import { appendFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "bun:test";
import * as view from "../public/js/views/changes-logic.js";
import { QUOTE, node, setup } from "./node-helpers.ts";

const WHY = { summary: "理由", detail: "経緯" };
const leaf = (o: Record<string, unknown> = {}) => node("n1", { kind: "hand", who: "ユーザー", ...QUOTE, ...o });

const desk = (o: Record<string, unknown> = {}) => {
  const d = setup({ nodes: [leaf(o)] });
  const edit = (op: Record<string, unknown>) => d.desk.edit("secretary", { ops: [op] as never, ...WHY });
  const latest = () => d.desk.changesPage().items[0] as any;
  return { ...d, edit, latest };
};

describe("変化の一覧は、変わった欄の前と後を返す", () => {
  test("優先度・重さ・期限・題名", () => {
    const d = desk({ title: "前の題", priority: 70, weight: "light", due: "2027-01-08" });
    d.edit({ op: "set", id: "n1", title: "後の題", priority: 90, weight: "mid", due: "2027-01-04" });
    expect(d.latest().diff).toEqual([
      { field: "title", before: "前の題", after: "後の題" },
      { field: "priority", before: "70", after: "90" },
      { field: "weight", before: "light", after: "mid" },
      { field: "due", before: "2027-01-08", after: "2027-01-04" },
    ]);
  });

  test("無かった値を付けたら後だけ、消したら前だけ", () => {
    const d = desk({ weight: "heavy" });
    d.edit({ op: "set", id: "n1", weight: "", due: "2027-01-02" });
    expect(d.latest().diff).toEqual([
      { field: "weight", before: "heavy" },
      { field: "due", after: "2027-01-02" },
    ]);
  });

  test("追加と、この 4 つが変わらない変更には、前後を付けない", () => {
    const d = desk();
    d.edit({ op: "add", title: "新しい仕事", kind: "hand", priority: 50, ...QUOTE });
    expect(d.latest().diff).toBeUndefined();
    d.edit({ op: "set", id: "n1", note: "一言" });
    expect(d.latest().diff).toBeUndefined();
  });

  test("前後のない古い記録と、前の版の欄を持つ記録も読める（知らない欄は出さない）", () => {
    const d = desk();
    const old = { ts: "2026-01-01T00:00:00.000Z", by: "secretary", action: "update", todo: "n1", title: "題", ...WHY };
    const lines = [
      { id: "c1", ...old },
      { id: "c2", ...old, diff: [{ field: "body", before: "長い説明", after: "直した説明" }, { field: "priority", before: "1", after: "2" }] },
    ];
    appendFileSync(join(d.dir, "changes.jsonl"), lines.map((l) => JSON.stringify(l) + "\n").join(""));
    const [c2, c1] = d.desk.changesPage().items as any[];
    expect(c1.diff).toBeUndefined();
    expect(c2.diff).toEqual([{ field: "priority", before: "1", after: "2" }]);
  });
});

describe("履歴の行に出す言葉", () => {
  test("種類", () => {
    expect(["add", "update", "done", "drop", "reopen", "remove"].map((a) => view.actionLabel(a))).toEqual(["追加", "変更", "完了", "取りやめ", "戻し", "削除"]);
  });

  test("変更前後は、欄の名前と、画面で読む形の値にする。無い値は「なし」", () => {
    expect(
      view.diffRows([
        { field: "title", before: "前の題", after: "後の題" },
        { field: "priority", before: "70", after: "90" },
        { field: "weight", before: "light", after: "heavy" },
        { field: "due", after: "2027-01-02" },
      ]),
    ).toEqual([
      { label: "題名", before: "前の題", after: "後の題" },
      { label: "優先度", before: "70", after: "90" },
      { label: "重さ", before: "軽", after: "重" },
      { label: "期限", before: "なし", after: "1/2" },
    ]);
  });

  test("前後のない記録には、行を出さない", () => {
    expect(view.diffRows(undefined)).toEqual([]);
  });
});

describe("ノードは、かかる時間（mins）を持たない", () => {
  test("node_edit に mins を渡しても、残らない", async () => {
    const d = desk();
    await d.call("node_edit", { ops: [{ op: "set", id: "n1", mins: 30, note: "一言" }, { op: "add", title: "新しい仕事", kind: "hand", priority: 50, mins: 15, ...QUOTE }], ...WHY });
    expect(d.savedNode("n1").note).toBe("一言");
    expect(d.savedNode("n1")).not.toHaveProperty("mins");
    expect(d.byTitle("新しい仕事")).not.toHaveProperty("mins");
  });

  test("mins が残ったデータも読み込めて、編集すると消える", async () => {
    const d = desk({ mins: 45 });
    expect(d.desk.get("n1")).not.toHaveProperty("mins");
    const read = (await d.call("node_read", { id: "n1" })) as { text?: string } | string;
    expect(JSON.stringify(read)).not.toContain("mins");
    d.edit({ op: "set", id: "n1", note: "一言" });
    expect(d.savedNode("n1")).not.toHaveProperty("mins");
  });
});
