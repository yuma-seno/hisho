// 点検（hisho audit）の見方：優先度（TODO・作業とも、値があって 0〜100 の整数でなければ疑い）・人待ちと書き込みの食い違い・説明の写しと元のずれ。関数を直接呼ぶ
import { describe, expect, test } from "bun:test";
import { descFlags, priorityFlag, waitingFlag, workFlags } from "../tools/review/audit-rules.ts";

describe("点検の優先度", () => {
  test("0〜100 の整数は疑わない。無いのは、付けてもらうために疑う（TODO も作業も）", () => {
    expect(priorityFlag(undefined)).toContain("優先度がない");
    for (const p of [0, 1, 50, 100]) expect(priorityFlag(p)).toBeNull();
  });
  test("範囲外・小数・文字・null は、読んだ値を添えて疑う", () => {
    for (const p of [-1, 101, 1.5, "高", null, NaN]) expect(priorityFlag(p)).toContain("優先度がおかしい");
    expect(priorityFlag(500)).toContain("500");
  });
  test("開いている作業の優先度も見る", () => {
    expect(workFlags({})).toHaveLength(1);
    expect(workFlags({ priority: 30 })).toEqual([]);
    expect(workFlags({ priority: 500 })).toHaveLength(1);
    expect(workFlags({ priority: "高" })[0]).toContain("優先度がおかしい");
  });
});

describe("点検の返事待ち（人待ちなのに、最後の書き込みがユーザー）", () => {
  test("人待ちで、印が秘書の番（最後がユーザー）なら疑う（秘書が返していない）", () => {
    expect(waitingFlag("waiting", "owed")).toContain("最後の書き込みがユーザー");
    expect(waitingFlag("waiting", "owed")).toContain("人待ち");
  });
  test("最後が秘書なら疑わない（外の人の返事待ちのままでよい）", () => {
    expect(waitingFlag("waiting", "answered")).toBeNull();
    expect(waitingFlag("waiting", "new")).toBeNull();
  });
  test("無印なら疑わない（印は、無印の TODO の印なので、人待ちとは食い違わない）", () => {
    expect(waitingFlag(undefined, "owed")).toBeNull();
    expect(waitingFlag("", "owed")).toBeNull();
  });
});

describe("点検の説明（写しと元の todos/<ID>.html）", () => {
  const copy = "<p>説明</p>";
  const src = (text: string | null) => ({ file: "todos/t1.html", text });
  test("写しと元が同じなら疑わない", () => {
    expect(descFlags(copy, src(copy))).toEqual([]);
  });
  test("元を直したのに道具を呼んでいない（写しと元が違う）のは疑う", () => {
    const f = descFlags(copy, src("<p>直した</p>"));
    expect(f).toHaveLength(1);
    expect(f[0]).toContain("todos/t1.html");
    expect(f[0]).toContain("同じターンで todo_update");
  });
  test("道具が指すファイルが無いのは疑う（写しだけが残っている）", () => {
    const f = descFlags(copy, src(null));
    expect(f[0]).toContain("無い");
    expect(f[0]).toContain("todos/t1.html");
  });
  test("写しが空（元のファイルはあるのに、画面に説明が出ていない）のは疑う", () => {
    for (const body of [undefined, "", "  \n "]) expect(descFlags(body, src(copy))[0]).toContain("空");
  });
  test("元のファイルの記録が無い（前の版の Markdown の本文・説明なし）のは疑わない", () => {
    expect(descFlags("Markdown の本文", null)).toEqual([]);
    expect(descFlags("<p>ここだけにある</p>", null)).toEqual([]);
    expect(descFlags(undefined, null)).toEqual([]);
  });
  test("記録が無くても、写しが空白だけなら疑う（手で直した todo.json）", () => {
    expect(descFlags("  ", null)[0]).toContain("空白");
  });
});
