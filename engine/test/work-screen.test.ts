// 「仕事」画面を実データにつなぐ（#568）。画面に渡る値（snapshot・変化の一覧）と、画面の操作が秘書に届く文、
// 行き先の読み替え、判断材料の描画を、呼ぶ側と同じ入口で確かめる
import "./preload.ts";
import { appendFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, test } from "bun:test";
import { desk } from "../lib/app/desk-instance.ts";
import { ROOT } from "../lib/app/paths.ts";
import { userActions } from "../lib/app/user-actions.ts";
import { snapshot } from "../lib/core/desk-view.ts";
import { deskDirOf } from "../lib/core/desk-place.ts";
import { onClientMessage } from "../lib/web/ws.ts";
// @ts-ignore 画面の JS には型がない
import { model } from "../public/js/flow-logic.js";
// @ts-ignore
import { canonical, parse } from "../public/js/route.js";
// @ts-ignore
import { attrProblem, tagProblem } from "../public/js/card-safe.js";
// @ts-ignore
import { linkOf, shownOption, shownPlan } from "../public/js/card-view.js";
import { AT, CARD, node, QUOTE, setup, WHY } from "./node-helpers.ts";

beforeAll(() => void mkdirSync(deskDirOf(ROOT), { recursive: true }));

// 画面は snapshot の nodes と answers だけから状態を計算する
const screenStates = (s: any) => {
  const M = model(s.nodes, s.answers);
  return (id: string) => M.state(M.byId.get(id));
};

describe("画面に渡すノードと回答", () => {
  test("回答した問いは、画面でも「回答済み」になる（あなたの番のままにしない）", () => {
    const d = setup({ nodes: [node("t1", QUOTE), node("n1", { in: "t1", kind: "decide", card: CARD }), node("n2", { in: "t1", kind: "decide", card: CARD })] });
    d.desk.chatPost("user", { text: "25日で", answer: { node: "n1", rev: 1, values: { choice: "a" } } });
    const state = screenStates(snapshot(d.desk));
    expect(state("n1")).toBe("answered");
    expect(state("n2")).toBe("you");
  });

  test("after が、ずっと前に全部済んだ別の木の親を指していても、画面の状態はサーバーと同じ", () => {
    const old = "2020-01-01T00:00:00.000Z";
    const d = setup({
      nodes: [
        node("t1", QUOTE),
        node("n1", { in: "t1", kind: "hand", after: ["t2"] }),
        node("t2", QUOTE),
        node("n2", { in: "t2", kind: "hand", doneAt: old }),
      ],
    });
    expect(screenStates(snapshot(d.desk))("n1")).toBe("you");
  });
});

describe("前の版の番号（oldTodo）", () => {
  const old = { id: "c1", ts: AT, by: "user", action: "add", todo: "t190", title: "移した作業", summary: "足した", detail: "" };
  const moved = () => {
    const d = setup({ nodes: [node("s3", { kind: "ai", oldTodo: "t190" })] });
    appendFileSync(join(d.dir, "changes.jsonl"), `${JSON.stringify(old)}\n`);
    d.desk.edit("secretary", { ops: [{ op: "set", id: "s3", priority: 70 }] as never, summary: WHY.summary, detail: WHY.detail });
    return d.desk;
  };

  test("古い番号で詳細を取ると、今のノードが返る", () => {
    const r = moved().todoDetailMsg("t190");
    expect(r.id).toBe("t190");
    expect(r.node?.id).toBe("s3");
  });

  test("ノードで絞った変化に、古い番号の頃の記録が今の番号で入る", () => {
    const desk = moved();
    for (const asked of ["s3", "t190"]) expect(desk.changesPage(asked).items.map((c) => [c.todo, c.action])).toEqual([["s3", "update"], ["s3", "add"]]);
  });
});

// ---------------- 変化の一覧（タブを開いたときに WS で取る） ----------------

const go = (m: unknown): any[] => {
  const sent: any[] = [];
  onClientMessage({ send: (s: string) => void sent.push(JSON.parse(s)) } as any, JSON.stringify(m), (t) => ["true", [t]]);
  return sent;
};
const changes = (o: { node?: string; before?: string } = {}) => go({ type: "changesOpen", ...o })[0];
const edit = (op: Record<string, unknown>, summary = WHY.summary) => desk.edit("secretary", { ops: [op] as never, summary, detail: WHY.detail });
const add = (title: string) => edit({ op: "add", title, kind: "hand", priority: 50, ...QUOTE }).added[0]!.id;

describe("変化の一覧（changesOpen）", () => {
  test("新しい順に、誰が・何を・番号と題名・理由を返す", () => {
    const id = add("領収書を出す");
    edit({ op: "set", id, priority: 70 }, "急ぎになった");
    const r = changes({ node: id });
    expect(r.type).toBe("changes");
    expect(r.node).toBe(id);
    expect(r.hasMore).toBe(false);
    expect(r.items.map((c: any) => [c.by, c.action, c.todo, c.title, c.summary, c.detail])).toEqual([
      ["secretary", "update", id, "領収書を出す", "急ぎになった", WHY.detail],
      ["secretary", "add", id, "領収書を出す", WHY.summary, WHY.detail],
    ]);
    expect(r.items[0].ts).toBeString();
  });

  test("ノードを指定しなければ全部のノードの変化", () => {
    const a = add("一つ目");
    const b = add("二つ目");
    expect(changes().items.slice(0, 2).map((c: any) => c.todo)).toEqual([b, a]);
  });

  test("多いときは新しい方から一部を返し、before で続きを重なりも抜けもなく読める", () => {
    const id = add("何度も直す");
    for (let i = 0; i < 120; i++) edit({ op: "set", id, priority: i % 100 }, `直し${i}`);
    let r = changes({ node: id });
    expect(r.hasMore).toBe(true);
    const got = [...r.items];
    while (r.hasMore) {
      const before = got.at(-1).id;
      r = changes({ node: id, before });
      expect(r.before).toBe(before);
      got.push(...r.items);
    }
    expect(got.map((c: any) => c.summary)).toEqual([...Array.from({ length: 120 }, (_, i) => `直し${119 - i}`), WHY.summary]);
  });

  test("取りやめは、済んだと区別して記録する", () => {
    const id = add("やめる仕事");
    edit({ op: "drop", id });
    expect(changes({ node: id }).items[0].action).toBe("drop");
  });
});

// ---------------- ✓ と戻す ----------------

const actionsOn = (nodes: unknown[], chat: (d: ReturnType<typeof setup>["desk"]) => void = () => {}) => {
  const d = setup({ nodes: nodes as never });
  chat(d.desk);
  const notices: string[] = [];
  const actions = userActions({ desk: d.desk, secretary: "secretary", hasAgent: () => true, labelOf: (x) => x, deliverAsUser: () => {}, attach: (t) => String(t), notify: (_, body) => void notices.push(body) });
  return { d, actions, notices };
};

describe("画面の ✓ と戻すは、秘書が次を判断できる事実を知らせる", () => {
  const box = node("t1", QUOTE);
  const decide = node("n1", { in: "t1", kind: "decide", card: CARD });

  test("問いに答えないまま閉じた", () => {
    const a = actionsOn([box, decide]);
    a.actions.doneTodo("n1");
    expect(a.notices.join()).toContain("n1");
    expect(a.notices.join()).toContain("答えないまま");
  });

  test("答えた問いを閉じたときは、そうは言わない", () => {
    const a = actionsOn([box, decide], (desk) => desk.chatPost("user", { text: "25日で", answer: { node: "n1", rev: 1, values: { choice: "a" } } }));
    a.actions.doneTodo("n1");
    expect(a.notices.join()).not.toContain("答えないまま");
  });

  test("担当が作業中の AI の葉を閉じたら、担当と「止める」ことを知らせる", () => {
    const a = actionsOn([box, node("n1", { in: "t1", kind: "ai", who: "dev" })]);
    a.actions.doneTodo("n1");
    expect(a.notices.join()).toContain("dev");
    expect(a.notices.join()).toContain("止め");
  });

  test("まだ始まっていない AI の葉では、止めることは言わない", () => {
    const a = actionsOn([box, node("n1", { in: "t1", kind: "ai", who: "dev", after: ["n2"] }), node("n2", { in: "t1", kind: "hand" })]);
    a.actions.doneTodo("n1");
    expect(a.notices.join()).not.toContain("止め");
  });

  test("戻したら、前の「済んだ」の知らせを取り消す", () => {
    const a = actionsOn([box, node("n1", { in: "t1", kind: "hand", doneAt: AT, doneBy: "user" })]);
    a.actions.reopenTodo("n1");
    expect(a.d.savedNode("n1").doneAt).toBeUndefined();
    expect(a.notices.join()).toContain("取り消");
  });

  test("取りやめたものも戻せる", () => {
    const a = actionsOn([box, node("n1", { in: "t1", kind: "hand", doneAt: AT, doneBy: "secretary", dropped: true })]);
    a.actions.reopenTodo("n1");
    expect(a.d.savedNode("n1").dropped).toBeUndefined();
    expect(a.d.savedNode("n1").doneAt).toBeUndefined();
  });
});

// ---------------- 行き先 ----------------

describe("行き先（route.js）", () => {
  const flow = (tab: string, over: object = {}) => ({ view: "flow", tab, ...over });
  test("開いて最初の画面は「仕事」の「全体の流れ」", () => {
    for (const hash of ["", "#/", "#/foo", "#/flow"]) expect(parse(hash)).toEqual(flow("flow"));
  });
  test("ノードの詳細は、場所の上に ?node= で重ねる", () => {
    expect(parse("#/yours?node=s03")).toEqual(flow("list", { node: "s3" }));
    expect(canonical(parse("#/chat?node=t2"))).toBe("#/chat?node=t2");
    expect(canonical(parse("#/agents/a?node=t2"))).toBe("#/agents/a?node=t2");
  });
  test("前の書き方（#/flow/<ID>・#/todo/<ID>・#/tasks/<ID>・#/yours/<ID>）は、同じ所に読み替える", () => {
    for (const hash of ["#/flow/n3", "#/todo/n3", "#/tasks/n3"]) expect(canonical(parse(hash))).toBe("#/flow?node=n3");
    expect(canonical(parse("#/yours/t7"))).toBe("#/yours?node=t7");
    expect(parse("#/tasks/s03")).toEqual(flow("flow", { node: "s3" }));
  });
  test("履歴のパネルは ?changes。前の #/changes[/<ID>] は「全体の流れ」の上に読み替える", () => {
    expect(canonical(parse("#/changes"))).toBe("#/flow?changes");
    expect(canonical(parse("#/changes/t3"))).toBe("#/flow?changes=t3");
    expect(parse("#/chat?changes").changes).toBeNull();
    expect(parse("#/chat").changes).toBeUndefined();
  });
  test("書き直した行き先を読み直しても、同じ所になる", () => {
    for (const hash of ["#/flow", "#/flow/n3", "#/todo", "#/changes", "#/changes/t3", "#/yours?changes=t3&node=t2"]) expect(parse(canonical(parse(hash)))).toEqual(parse(hash));
  });
});

// ---------------- 判断材料 ----------------

// 説明（card.html）のリンクと出す案は card-view.js、危ないものの決まりは card-safe.js。画面の描画（views/card-desc.js）はこの結果を DOM に当てる
describe("説明の link と html（カード）", () => {
  test("外への link は、別のタブで開く", () => {
    for (const href of ["https://example.com/a", "HTTP://example.com"]) expect(linkOf(href)).toEqual({ as: "tab" });
  });
  test("この PC のファイルへの link は、文中のパスと同じく開く", () => {
    expect(linkOf("agents/secretary/work/4%E6%A1%88.html#a")).toEqual({ as: "file", path: "agents/secretary/work/4案.html" });
    expect(linkOf("C:/work/a.csv")).toEqual({ as: "file", path: "C:/work/a.csv" });
  });
  test("説明の中の行き先（#id）と mailto は、書いたままにする", () => {
    for (const href of ["#detail", "mailto:a@example.com", ""]) expect(linkOf(href)).toEqual({ as: "keep" });
  });
  test("javascript: の href は断る（画面も取り除く）", () => {
    for (const tag of ["a", "area"]) expect(attrProblem(tag, "href", "javascript:alert(1)")).not.toBe("");
  });
  test("表の html は、無害化を通ってそのまま残る（<td> の中身を落とさない）", () => {
    expect(tagProblem("table")).toBe("");
    expect(tagProblem("td")).toBe("");
    expect(attrProblem("td", "class", "desc-muted")).toBe("");
  });
});

describe("説明で強調する案と、出す日程", () => {
  const card = { options: [{ value: "a" }, { value: "b" }], recommend: "b" };
  test("選んだ案があればそれ、選ぶ前・案でない答えはおすすめ", () => {
    expect(shownOption(card, "a")).toBe("a");
    expect(shownOption(card, undefined)).toBe("b");
    expect(shownOption(card, "other")).toBe("b");
  });
  test("日程は選んだ案の 1 つ。その案のものが無ければ先頭", () => {
    expect(shownPlan(["a", "b"], "b")).toBe(1);
    expect(shownPlan(["a", "b"], "c")).toBe(0);
  });
});
