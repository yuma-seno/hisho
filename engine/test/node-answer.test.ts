// 画面の回答欄の受付（#567）：回答は answer を持つユーザーのチャット 1 件になり、ノードは変わらない。
// 画面からの 1 通（web/ws.ts の answerSend）の受け・断りと、秘書に届く文（app/user-actions.ts）
import "./preload.ts";
import { mkdirSync } from "node:fs";
import { beforeAll, describe, expect, test } from "bun:test";
import { desk } from "../lib/app/desk-instance.ts";
import { ROOT } from "../lib/app/paths.ts";
import { deskDirOf } from "../lib/core/desk-place.ts";
import { userActions } from "../lib/app/user-actions.ts";
import { onClientMessage } from "../lib/web/ws.ts";
import { model } from "../public/js/flow-logic.js";
import { CARD, node, QUOTE, setup, WHY } from "./node-helpers.ts";

// 机は全部の試験で 1 つ。分離しない bun test では、ほかの試験が秘書のフォルダを消したあとに来ることがある
beforeAll(() => void mkdirSync(deskDirOf(ROOT), { recursive: true }));

const go = (m: unknown): any[] => {
  const sent: any[] = [];
  onClientMessage({ send: (s: string) => void sent.push(JSON.parse(s)) } as any, JSON.stringify(m), (t) => ["true", [t]]);
  return sent;
};
let seq = 0;
const nonce = () => `n${++seq}`;
const add = (o: Record<string, unknown> = {}) => desk.edit("secretary", { ops: [{ op: "add", title: "締め日を決める", kind: "decide", priority: 50, card: CARD, ...QUOTE, link: "https://example.com/mail/1", ...o }] as never, ...WHY }).added[0]!.id;
const send = (id: string, values: unknown, o: { rev?: number; nonce?: string } = {}) => go({ type: "answerSend", nonce: o.nonce ?? nonce(), id, rev: o.rev ?? 1, values })[0];
const answersOf = (id: string) => desk.messages.filter((m) => m.answer?.node === id);

// 秘書への配達まで見る（机は一時フォルダ、配達は控えるだけ）
function withDelivery(nodes: unknown[]) {
  const s = setup({ nodes });
  const delivered: { to: string; text: string; chat?: string }[] = [];
  const act = userActions({ desk: s.desk, secretary: "secretary", hasAgent: () => true, labelOf: (x) => x, deliverAsUser: (to, text, chat) => void delivered.push({ to, text, chat }), attach: (text) => String(text), notify: () => {} });
  const answer = (id: string, values: unknown) => act.answerSend({ nonce: nonce(), id, rev: 1, values });
  return { ...s, delivered, answer };
}
const human = (id: string, o: Record<string, unknown> = {}) => node(id, { kind: "decide", card: CARD, ...QUOTE, ...o });

describe("回答の受付", () => {
  test("回答は、answer を持つユーザーのチャット 1 件として保存され、ノードは変わらない", () => {
    const id = add();
    const before = structuredClone(desk.get(id));
    const ack = send(id, { choice: "a" });
    expect(ack).toMatchObject({ type: "chatAck" });
    expect(ack.error).toBeUndefined();
    expect(answersOf(id)).toHaveLength(1);
    expect(desk.getMessage(ack.id)).toMatchObject({ by: "user", todos: [id], quoteTodo: id, answer: { node: id, rev: 1, values: { choice: "a" } } });
    expect(desk.get(id)).toEqual(before!);
  });

  test("回答すると、仕事の画面でそのノードはあなたの番から AI作業中になる", () => {
    const id = add();
    const screen = () => {
      const { nodes, answers } = desk.snapshot();
      const M = model(nodes, answers);
      return M.screen(M.byId.get(id)!);
    };
    expect(screen()).toBe("you");
    send(id, { choice: "a" });
    expect(screen()).toBe("ai");
  });

  test("使えない欄・知らない欄・選択肢にない値は捨てる", () => {
    const id = add({ kind: "check", card: undefined });
    const ack = send(id, { result: "ok", fix: "条件が合わないので使えない欄", other: "知らない欄", note: "" });
    expect(desk.getMessage(ack.id)?.answer?.values).toEqual({ result: "ok" });
  });

  test("必須の欄が空なら断り、何も書かない", () => {
    const id = add();
    expect(send(id, { choice: "選択肢にない" }).error).toContain("どれにしますか");
    expect(send(id, { choice: "other" }).error).toContain("別の案");
    expect(send(id, null).error).toBeString();
    expect(answersOf(id)).toEqual([]);
  });

  test("二重送信：同じ nonce の再送は同じ ID を返し、別の nonce の 2 通目は断る", () => {
    const id = add();
    const n = nonce();
    const first = send(id, { choice: "a" }, { nonce: n });
    expect(send(id, { choice: "a" }, { nonce: n })).toEqual(first);
    expect(send(id, { choice: "b" }).error).toContain("回答済み");
    expect(answersOf(id)).toHaveLength(1);
  });

  test("古い版への回答は、問いが変わったと断る", () => {
    const id = add();
    desk.edit("secretary", { ops: [{ op: "set", id, card: { ...CARD, html: CARD.html.replace("締め日を何日にするか", "締め日をいつにするか") } }] as never, ...WHY });
    expect(send(id, { choice: "a" }, { rev: 1 }).error).toContain("問いが変わ");
    expect(answersOf(id)).toEqual([]);
    expect(send(id, { choice: "a" }, { rev: 2 }).error).toBeUndefined();
  });

  test("聞き直し：回答のあとに reask すると、新しい版にだけ答えられる", () => {
    const id = add();
    send(id, { choice: "a" });
    desk.edit("secretary", { ops: [{ op: "reask", id }], ...WHY });
    expect(send(id, { choice: "b" }, { rev: 1 }).error).toContain("問いが変わ");
    expect(send(id, { choice: "b" }, { rev: 2 }).error).toBeUndefined();
    expect(answersOf(id).map((m) => m.answer!.rev)).toEqual([1, 2]);
  });

  test("あなたの番でないもの（ない・済んだ・前が終わっていない・AI の作業）は断る", () => {
    const done = add();
    desk.edit("secretary", { ops: [{ op: "done", id: done }], ...WHY });
    const later = add({ after: [add()] });
    const ai = add({ kind: "ai", card: undefined });
    for (const id of ["n999999", done, later, ai]) {
      expect(send(id, { choice: "a", note: "x" }).error).toBeString();
      expect(answersOf(id)).toEqual([]);
    }
  });

  test("読み取り専用の間は断る", () => {
    const id = add();
    desk.readOnly = "試験";
    try {
      expect(send(id, { choice: "a" }).error).toContain("読み取り専用");
    } finally {
      desk.readOnly = undefined;
    }
  });
});

describe("秘書に届く回答", () => {
  test("問いと選んだ案が読める文になり、チャットと同じ経路で届く", () => {
    const s = withDelivery([human("n1", { title: "締め日を決める" })]);
    const r = s.answer("n1", { choice: "a", note: "周知は私がします" });
    r.deliver();
    expect(s.delivered).toHaveLength(1);
    const { to, text, chat } = s.delivered[0]!;
    expect([to, chat]).toEqual(["secretary", r.id]);
    for (const part of ["締め日を決める", "締め日を何日にするか", "25日", "周知は私がします", `ID:${r.id}`, "To-dos: n1"]) expect(text).toContain(part);
    expect(text).not.toContain("末日");
    expect(s.desk.getMessage(r.id)?.text).toContain("25日");
  });

  test("自由入力・複数選択・チェックの欄も、欄の名前と選んだ言葉で読める", () => {
    const fields = [
      { key: "days", type: "checks", label: "出られる日", options: [{ value: "mon", label: "月曜" }, { value: "tue", label: "火曜" }] },
      { key: "ok", type: "check", label: "先方に伝えてよい" },
    ];
    const s = withDelivery([human("n1", { card: { ...CARD, fields } })]);
    const text = s.desk.getMessage(s.answer("n1", { choice: "other", "choice.other": "20日にする", days: ["mon", "tue"], ok: true }).id)!.text;
    for (const part of ["どれでもない", "20日にする", "出られる日", "月曜、火曜", "先方に伝えてよい"]) expect(text).toContain(part);
  });

  test("回答には、チャットの返事を求めない。メモ係に送る指示は残る", () => {
    const s = withDelivery([human("n1")]);
    s.answer("n1", { choice: "a" }).deliver();
    const { text } = s.delivered[0]!;
    expect(text).not.toContain("Reply via `chat_post`");
    expect(text).toContain("Do not reply in chat");
    expect(text).toContain("memory-keeper");
  });

  const MOVED = "このノードを人待ち（あなたの番）から AI 作業中に変えた";

  test("回答の通知には、人待ちから AI 作業中に変えたことが書かれ、チャットに残る本文には書かれない", () => {
    const s = withDelivery([human("n1")]);
    const r = s.answer("n1", { choice: "a" });
    r.deliver();
    expect(s.delivered[0]!.text).toContain(MOVED);
    expect(s.desk.getMessage(r.id)!.text).not.toContain(MOVED);
  });

  test("回答でないメッセージの通知には、書かれない", () => {
    const s = withDelivery([human("n1")]);
    const act = userActions({ desk: s.desk, secretary: "secretary", hasAgent: () => true, labelOf: (x) => x, deliverAsUser: (to, text, chat) => void s.delivered.push({ to, text, chat }), attach: (text) => String(text), notify: () => {} });
    act.chatSend({ nonce: nonce(), text: "状況を教えて", todo: "n1" }).deliver();
    expect(s.delivered[0]!.text).not.toContain(MOVED);
  });
});

describe("会話の付け先", () => {
  test("前の版の作業（s）を含む、どのノードの詳細の欄からも送れる", () => {
    const s = withDelivery([node("s3", { kind: "ai" })]);
    const act = userActions({ desk: s.desk, secretary: "secretary", hasAgent: () => true, labelOf: (x) => x, deliverAsUser: () => {}, attach: (text) => String(text), notify: () => {} });
    const r = act.chatSend({ nonce: nonce(), text: "状況を教えて", todo: "s3" });
    expect(s.desk.getMessage(r.id)).toMatchObject({ todos: ["s3"], quoteTodo: "s3" });
  });
});
