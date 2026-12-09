// app 層の決まり（ユーザーの操作・状態の語）。机は本物の Desk を一時フォルダで動かす（os.tmpdir() の下。本物の secretary/desk/ には触らない）。会話・時計は偽物
import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileDeskStore } from "../lib/adapters/files/desk-store.ts";
import { activityOf } from "../lib/app/status.ts";
import { userActions } from "../lib/app/user-actions.ts";
import { withImages } from "../lib/web/uploads.ts";
import { Desk } from "../lib/core/desk.ts";

const root = mkdtempSync(join(tmpdir(), "aw-app-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
let n = 0;
const WHY = { summary: "要約", detail: "詳細" };
const A = { turn: "you" as const, priority: 50, title: "題名", quote: "元の言葉", link: "https://example.com/x", ...WHY };

function setup(o: { agents?: string[]; dir?: string } = {}) {
  const dir = o.dir ?? join(root, `d${n++}`);
  mkdirSync(dir, { recursive: true });
  const logs: string[] = [];
  const delivered: [string, string][] = [];
  const chats: (string | undefined)[] = []; // deliverAsUser に渡った、チャットの書き込みの ID
  const notices: [string, string][] = [];
  const attached: unknown[] = []; // attach（画像を置く）が呼ばれたときの画像
  const desk = new Desk(fileDeskStore(dir), () => {});
  const agents = new Set(o.agents ?? ["sec", "w1"]);
  const act = userActions({ desk, secretary: "sec", hasAgent: (x) => agents.has(x), labelOf: (x) => `L-${x}`, deliverAsUser: (to, t, chat) => (delivered.push([to, t]), void chats.push(chat)), attach: (text, images) => (attached.push(images), withImages(text, Array.isArray(images) ? images.map(String) : [])), notify: (to, b) => void notices.push([to, b]), log: (s) => void logs.push(s) });
  return { act, desk, dir, logs, delivered, chats, notices, attached };
}
const chatLines = (dir: string) => (existsSync(join(dir, "chat.jsonl")) ? readFileSync(join(dir, "chat.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l)) : []);

describe("ユーザーの操作の決まり（app/user-actions）", () => {
  test("チャットに書く：机に書いて ID を返す。秘書に届けるのは deliver を呼んだときだけ（画面に返してから）", () => {
    const a = setup();
    const t = a.desk.add("secretary", A).todo;
    const r = a.act.chatSend({ nonce: "n1", text: `${t.id} の件です` });
    expect(r.id).toBe("m1");
    expect(a.desk.getMessage("m1")).toMatchObject({ by: "user", text: `${t.id} の件です`, nonce: "n1", todos: [] });
    expect(a.delivered).toEqual([]);
    r.deliver();
    expect(a.delivered).toHaveLength(1);
    expect(a.delivered[0][0]).toBe("sec");
    expect(a.delivered[0][1]).toContain("ID:m1");
    expect(a.delivered[0][1]).toContain(`${t.id}: 題名（あなたの番）`);
    expect(a.delivered[0][1]).toContain("chat_post");
    expect(a.chats).toEqual(["m1"]); // 秘書が書く前の確かめ用に、チャットの書き込みの ID を付けて届ける
  });

  test("チャットの書き込みの送り元・付け先に作業 s は使えない（在る s・TODO に結んだ s・ない s。断り、何も保存しない）", () => {
    const a = setup();
    const t = a.desk.add("secretary", A).todo;
    const s1 = a.desk.taskAdd({ title: "作業", priority: 10 }).id;
    const s2 = a.desk.taskAdd({ title: "結んだ作業", priority: 10, todo: t.id }).id;
    for (const [i, s] of [s1, s2, "s91"].entries()) expect(() => a.act.chatSend({ nonce: `b${i}`, text: "x", todo: s })).toThrow(/作業 s はメッセージに付けられない/);
    expect(a.desk.messages).toHaveLength(0);
    expect(() => a.act.chatSend({ nonce: "b9", text: "画像つき", images: ["x.png"], todo: s1 })).toThrow(/作業 s はメッセージに付けられない/);
    expect(a.attached).toEqual([]); // 断る付け先なら、画像を置かない
  });

  test("詳細の欄から送ると、その TODO が付け先になる（todo）。届ける文に付け先が出る。todo がなければ付け先なし", () => {
    const a = setup();
    const t = a.desk.add("secretary", A).todo;
    const r = a.act.chatSend({ nonce: "n1", text: "はい", todo: t.id });
    expect(a.desk.getMessage(r.id)).toMatchObject({ by: "user", todos: [t.id], quoteTodo: t.id }); // 送り元（quoteTodo）と付け先の両方に入る
    expect(chatLines(a.dir).at(-1)).toMatchObject({ quoteTodo: t.id, todos: [t.id] });
    r.deliver();
    expect(a.delivered[0][1]).toContain(`To-dos: ${t.id}`);
    const r2 = a.act.chatSend({ nonce: "n2", text: "返事" });
    expect(a.desk.getMessage(r2.id)!.todos).toEqual([]);
    expect("quoteTodo" in a.desk.getMessage(r2.id)!).toBe(false);
    r2.deliver();
    expect(a.delivered[1][1]).not.toContain("To-dos:");
  });

  test("引用して送る：元のメッセージと同じ TODO（複数・済んだものも）に付き、replyTo が残り、秘書へ届く文に「Quote: mNN」の行が付く。付け先の ID を引用に混ぜない", () => {
    const a = setup();
    const t1 = a.desk.add("secretary", A).todo;
    const t2 = a.desk.add("secretary", A).todo;
    const t3 = a.desk.add("secretary", A).todo;
    a.desk.done("secretary", { id: t2.id, ...WHY });
    const s = a.desk.chatPost("secretary", { text: "確認です", todos: [t1.id, t2.id, t3.id] }).message;
    const r = a.act.chatSend({ nonce: "q1", text: "はい", replyTo: s.id });
    const m = a.desk.getMessage(r.id)!;
    expect([m.replyTo, m.todos, m.text]).toEqual([s.id, [t1.id, t2.id, t3.id], "はい"]);
    expect(chatLines(a.dir).at(-1)).toMatchObject({ replyTo: s.id, todos: [t1.id, t2.id, t3.id], text: "はい" });
    r.deliver();
    expect(a.delivered[0][1]).toContain(`ID:${r.id}\nQuote: ${s.id}\n`);
    expect(a.delivered[0][1]).toContain(`To-dos: ${t1.id}, ${t2.id}, ${t3.id}`);
    // 付け先のない元（その場で済む問答）を引用しても、付け先は付かない
    const s2 = a.desk.chatPost("secretary", { text: "了解", todos: [] }).message;
    expect(a.desk.getMessage(a.act.chatSend({ nonce: "q2", text: "ok", replyTo: s2.id }).id)).toMatchObject({ replyTo: s2.id, todos: [] });
    // 引用のない送信の文には「Quote:」の行が付かない
    a.act.chatSend({ nonce: "q3", text: "ふつう" }).deliver();
    expect(a.delivered[1][1]).not.toContain("Quote:");
  });

  test("引用と詳細の欄の TODO を両方渡すと、詳細の欄の TODO が付け先（元の TODO は付けない）", () => {
    const a = setup();
    const t1 = a.desk.add("secretary", A).todo;
    const t2 = a.desk.add("secretary", A).todo;
    const s = a.desk.chatPost("secretary", { text: "確認です", todos: [t1.id] }).message;
    const r = a.act.chatSend({ nonce: "q1", text: "はい", replyTo: s.id, todo: t2.id });
    expect(a.desk.getMessage(r.id)).toMatchObject({ replyTo: s.id, todos: [t2.id] });
  });

  test("引用の元がない（ない番号・文字でない・番号の形でない）なら断り、画像を置かず、何も書かない。再送で済んでいるものは断らない", () => {
    const a = setup();
    const t = a.desk.add("secretary", A).todo;
    a.desk.chatPost("secretary", { text: "確認です", todos: [t.id] });
    for (const bad of ["m99", "t1", "", 5, null]) expect(() => a.act.chatSend({ nonce: "x", text: "返事", replyTo: bad, images: ["a.png"] })).toThrow(/引用の元/);
    expect(a.attached).toEqual([]);
    expect(chatLines(a.dir)).toHaveLength(1);
    expect(a.act.chatSend({ nonce: "x", text: "返事", replyTo: "m1" }).id).toBe("m2"); // 断ったあとの番号は進んでいない
    expect(a.act.chatSend({ nonce: "x", text: "返事", replyTo: "m1" }).id).toBe("m2"); // 再送
    expect(chatLines(a.dir)).toHaveLength(2);
  });

  test("ない TODO への付け先は、画像を置く前に断る（画像だけが残らない）。済んだ TODO には付けられる", () => {
    const a = setup();
    const t = a.desk.add("secretary", A).todo;
    expect(() => a.act.chatSend({ nonce: "q1", text: "返事", todo: "t99", images: ["a.png"] })).toThrow(/t99/);
    expect(() => a.act.chatSend({ nonce: "q1", text: "返事", todo: 5, images: ["a.png"] })).toThrow();
    expect(a.attached).toHaveLength(0);
    expect(a.desk.messageOfNonce("q1")).toBeUndefined();
    a.desk.done("secretary", { id: t.id, summary: "s", detail: "d" });
    const r = a.act.chatSend({ nonce: "q2", text: "返事", todo: t.id, images: ["a.png"] });
    expect(a.attached).toHaveLength(1);
    expect(a.desk.getMessage(r.id)!.todos).toEqual([t.id]);
  });

  test("同じ nonce の再送：同じ ID を返し、足さず・秘書にも知らせない（付け先 todo が付いていても）", () => {
    const a = setup();
    const t = a.desk.add("secretary", A).todo;
    const first = a.act.chatSend({ nonce: "dup", text: "同じ", todo: t.id });
    first.deliver();
    const again = a.act.chatSend({ nonce: "dup", text: "同じ", todo: t.id });
    expect(again.id).toBe(first.id);
    again.deliver();
    expect(a.delivered).toHaveLength(1);
    expect(chatLines(a.dir).filter((l) => l.k === "msg" && l.by === "user")).toHaveLength(1);
  });

  test("画像は本文に [画像] の行として足して書く（メッセージに画像の別の欄は持たない）", () => {
    const a = setup();
    const r = a.act.chatSend({ nonce: "i1", text: "見て", images: ["agents/x/uploads/a.png"] });
    expect(a.desk.getMessage(r.id)).toMatchObject({ text: "見て\n[画像] agents/x/uploads/a.png" });
    expect(a.desk.getMessage(r.id)).not.toHaveProperty("images");
    expect(a.act.chatSend({ nonce: "i2", text: "", images: ["p.png"] }).id).toBe("m2"); // 画像だけでも送れる
  });

  test("画像を置くのは、書けると決まってから：読み取り専用・再送（同じ nonce）では置かない", () => {
    const a = setup();
    a.act.chatSend({ nonce: "n1", text: "1", images: ["a.png"] });
    expect(a.attached).toHaveLength(1);
    a.act.chatSend({ nonce: "n1", text: "1", images: ["a.png"] }); // 再送
    expect(a.attached).toHaveLength(1);
    a.desk.readOnly = "試験";
    expect(() => a.act.chatSend({ nonce: "n3", text: "3", images: ["b.png"] })).toThrow(/読み取り専用/);
    expect(a.attached).toHaveLength(1);
  });

  test("読み取り専用でも、すでに書けた nonce の再送は同じ ID を返す（失敗にしない）。新しい nonce は断る", () => {
    const a = setup();
    const first = a.act.chatSend({ nonce: "ro1", text: "書けた", images: ["a.png"] });
    a.desk.readOnly = "試験";
    const again = a.act.chatSend({ nonce: "ro1", text: "書けた", images: ["a.png"] });
    expect(again.id).toBe(first.id);
    expect(a.attached).toHaveLength(1);
    expect(() => a.act.chatSend({ nonce: "ro2", text: "新しい" })).toThrow(/読み取り専用/);
  });

  test("失敗（空の文・ない付け先）は投げる：何も書かず、知らせない。失敗した nonce はもう一度使える", () => {
    const a = setup();
    const before = chatLines(a.dir).length;
    expect(() => a.act.chatSend({ nonce: "x1", text: "  " })).toThrow();
    expect(() => a.act.chatSend({ nonce: "x2", text: "本文", todo: "t99" })).toThrow();
    expect(chatLines(a.dir)).toHaveLength(before);
    expect(a.delivered).toEqual([]);
    expect(a.act.chatSend({ nonce: "x1", text: "やり直し" }).id).toBe("m1");
  });

  test("古い t の番号が作業に移っていれば、届ける文に「作業 s1」と添える。ない番号も添える", () => {
    const dir = join(root, `old${n++}`);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "todo.json"), JSON.stringify({ seq: 9, items: [{ id: "t5", lane: "sec", title: "秘書の仕事", createdAt: "2026-11-01T00:00:00.000Z", updatedAt: "2026-11-01T00:00:00.000Z" }] }));
    const a = setup({ dir });
    a.act.chatSend({ nonce: "n", text: "t5 はどうなった？ t77 も" }).deliver();
    expect(a.delivered[0][1]).toContain("t5: 秘書の仕事（作業 s1・開いている）");
    expect(a.delivered[0][1]).toContain("t77: その ID の TODO はない");
  });

  test("済んだにする：すでに済んでいる・ないものは何もせず、知らせない。済んだら机に書き、秘書に知らせる", () => {
    const a = setup();
    const t1 = a.desk.add("secretary", A).todo;
    const t2 = a.desk.add("secretary", A).todo;
    a.desk.done("secretary", { id: t2.id, ...WHY });
    const n0 = a.desk.changes.length;
    a.act.doneTodo(t2.id);
    a.act.doneTodo("t77");
    expect(a.desk.changes).toHaveLength(n0);
    expect(a.notices).toEqual([]);
    a.act.doneTodo(t1.id);
    expect(a.desk.get(t1.id)!.doneBy).toBe("user");
    expect(a.desk.changes.at(-1)).toMatchObject({ by: "user", action: "done" });
    expect(a.notices.map((x) => x[0])).toEqual(["sec"]);
    expect(a.notices[0][1]).toContain(t1.id);
  });

  test("優先度を選び直す：机に user として書き、変化の記録を 1 件残して、秘書に知らせるだけ。重さ（秘書の欄）は変えない", () => {
    const a = setup();
    const t1 = a.desk.add("secretary", { ...A, priority: 30, weight: "light" }).todo;
    a.act.setPriority(t1.id, 70);
    const t = a.desk.get(t1.id)!;
    expect(t.priority).toBe(70);
    expect(t.weight).toBe("light"); // ユーザーが変えられるのは優先度だけ
    expect(a.desk.changes.at(-1)).toMatchObject({ by: "user", action: "update", todo: t1.id, diff: [{ field: "priority", before: "30", after: "70" }] });
    expect(a.notices.map((x) => x[0])).toEqual(["sec"]);
    expect(a.notices[0][1]).toContain(t1.id);
    expect(a.notices[0][1]).toContain("70");
    expect(a.delivered).toEqual([]); // 知らせるだけで、秘書への頼みではない
    expect(a.desk.get(t1.id)!.doneAt).toBeUndefined();
  });

  test("優先度を選び直す：同じ値・済んだ TODO・ない TODO は何もせず、知らせない。範囲外は机が断る", () => {
    const a = setup();
    const t1 = a.desk.add("secretary", { ...A, priority: 30 }).todo;
    const t2 = a.desk.add("secretary", A).todo;
    a.desk.done("secretary", { id: t2.id, ...WHY });
    const n0 = a.desk.changes.length;
    a.act.setPriority(t1.id, 30); // 同じ値
    a.act.setPriority(t2.id, 10); // 済んだ TODO（机も断る）
    a.act.setPriority("t77", 10); // ない TODO
    expect(a.desk.changes).toHaveLength(n0);
    expect(a.notices).toEqual([]);
    expect(a.desk.get(t1.id)!.priority).toBe(30);
    expect(() => a.act.setPriority(t1.id, 101)).toThrow(/優先度/);
    expect(a.desk.get(t1.id)!.priority).toBe(30);
  });

  test("未完了に戻す：済んでいない・ないものは何もせず、知らせない。戻したら机に書き、秘書に知らせる", () => {
    const a = setup();
    const t1 = a.desk.add("secretary", A).todo;
    const t2 = a.desk.add("secretary", A).todo;
    a.desk.done("secretary", { id: t2.id, ...WHY });
    const n0 = a.desk.changes.length;
    a.act.reopenTodo(t1.id); // 済んでいない
    a.act.reopenTodo("t77");
    expect(a.desk.changes).toHaveLength(n0);
    expect(a.notices).toEqual([]);
    a.act.reopenTodo(t2.id);
    expect(a.desk.get(t2.id)!.doneAt).toBeUndefined();
    expect(a.desk.changes.at(-1)).toMatchObject({ by: "user", action: "reopen", todo: t2.id });
    expect(a.notices.map((x) => x[0])).toEqual(["sec"]);
    expect(a.notices[0][1]).toContain(t2.id);
  });

  test("直接送る：本人に届け、秘書以外に送ったときだけ秘書に知らせる（秘書がいなければ知らせない）", () => {
    const a = setup();
    a.act.sendTo("w1", "やって");
    expect(a.delivered).toEqual([["w1", "やって"]]);
    expect(a.chats).toEqual([undefined]); // 直接送ったものはチャットの書き込みではない
    expect(a.notices[0][0]).toBe("sec");
    expect(a.notices[0][1]).toContain("L-w1（w1）に直接送った");
    expect(a.notices[0][1]).toContain("やって");
    a.act.sendTo("sec", "秘書へ");
    expect(a.notices.length).toBe(1);
    const b = setup({ agents: ["w1"] });
    b.act.sendTo("w1", "x");
    expect(b.notices).toEqual([]);
  });

  test("業務の札：開始と終了で秘書への知らせの中身が違う", () => {
    const a = setup();
    a.act.workNotice(true, "9:00 から");
    a.act.workNotice(false, "18:00 から");
    expect(a.notices[0][1]).toContain("業務開始にした（9:00 から）");
    expect(a.notices[0][1]).toContain("チャットの通知が届くようになった");
    expect(a.notices[1][1]).toContain("業務終了にした");
    expect(a.notices[1][1]).toContain("止まる");
  });
});

describe("状態の語（app/status）", () => {
  test("許可の待ちが最優先。動いていれば作業中・裏だけ・手すき。動いていなければ会話の段階のまま", () => {
    expect(activityOf({ phase: "running", busy: true, bg: 2, cards: 1 })).toBe("waiting");
    expect(activityOf({ phase: "closed", busy: false, bg: 0, cards: 1 })).toBe("waiting");
    expect(activityOf({ phase: "running", busy: true, bg: 2, cards: 0 })).toBe("busy");
    expect(activityOf({ phase: "running", busy: false, bg: 2, cards: 0 })).toBe("bg");
    expect(activityOf({ phase: "running", busy: false, bg: 0, cards: 0 })).toBe("idle");
    expect(activityOf({ phase: "starting", busy: true, bg: 0, cards: 0 })).toBe("starting");
    expect(activityOf({ phase: "queued", busy: false, bg: 0, cards: 0 })).toBe("queued");
    expect(activityOf({ phase: "closed", busy: false, bg: 0, cards: 0 })).toBe("closed");
  });
});
