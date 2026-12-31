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
// 人の葉（付け先にできる TODO）。quote と link があれば、チャットの元の場所の検査も通る
const HAND = { kind: "hand", priority: 50, title: "題名", quote: "元の言葉", link: "https://example.com/x" };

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
type Setup = ReturnType<typeof setup>;
// ノードを 1 つ足して、その ID を返す（秘書の書き込み）
const addNode = (a: Setup, o: Record<string, unknown> = {}) => a.desk.edit("secretary", { ops: [{ op: "add", ref: "@x", ...HAND, ...o }] as never, ...WHY }).added[0].id;
const doneNode = (a: Setup, id: string) => a.desk.edit("secretary", { ops: [{ op: "done", id }] as never, ...WHY });
const chatLines = (dir: string) => (existsSync(join(dir, "chat.jsonl")) ? readFileSync(join(dir, "chat.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l)) : []);
const changesOf = (dir: string) => (existsSync(join(dir, "changes.jsonl")) ? readFileSync(join(dir, "changes.jsonl"), "utf8").trim().split("\n").filter(Boolean).map((l) => JSON.parse(l)) : []);

describe("ユーザーの操作の決まり（app/user-actions）", () => {
  test("チャットに書く：机に書いて ID を返す。秘書に届けるのは deliver を呼んだときだけ（画面に返してから）", () => {
    const a = setup();
    const t = addNode(a);
    const r = a.act.chatSend({ nonce: "n1", text: `${t} の件です`, todo: t });
    expect(r.id).toBe("m1");
    expect(a.desk.getMessage("m1")).toMatchObject({ by: "user", text: `${t} の件です`, nonce: "n1", todos: [t] });
    expect(a.delivered).toEqual([]);
    r.deliver();
    expect(a.delivered).toHaveLength(1);
    expect(a.delivered[0][0]).toBe("sec");
    expect(a.delivered[0][1]).toContain("ID:m1");
    expect(a.delivered[0][1]).toContain(`To-dos: ${t}`);
    expect(a.delivered[0][1]).toContain("chat_post");
    expect(a.chats).toEqual(["m1"]); // 秘書が書く前の確かめ用に、チャットの書き込みの ID を付けて届ける
  });

  test("詳細の欄から送ると、その TODO が付け先になる（todo）。届ける文に付け先が出る。todo がなければ付け先なし", () => {
    const a = setup();
    const t = addNode(a);
    const r = a.act.chatSend({ nonce: "n1", text: "はい", todo: t });
    expect(a.desk.getMessage(r.id)).toMatchObject({ by: "user", todos: [t], quoteTodo: t }); // 送り元（quoteTodo）と付け先の両方に入る
    expect(chatLines(a.dir).at(-1)).toMatchObject({ quoteTodo: t, todos: [t] });
    r.deliver();
    expect(a.delivered[0][1]).toContain(`To-dos: ${t}`);
    const r2 = a.act.chatSend({ nonce: "n2", text: "返事" });
    expect(a.desk.getMessage(r2.id)!.todos).toEqual([]);
    expect("quoteTodo" in a.desk.getMessage(r2.id)!).toBe(false);
    r2.deliver();
    expect(a.delivered[1][1]).not.toContain("To-dos:");
  });

  test("引用して送る：元のメッセージと同じ TODO（複数・済んだものも）に付き、replyTo が残り、秘書へ届く文に「Quote: mNN」の行が付く。付け先の ID を引用に混ぜない", () => {
    const a = setup();
    const t1 = addNode(a);
    const t2 = addNode(a);
    const t3 = addNode(a);
    doneNode(a, t2);
    const s = a.desk.chatPost("secretary", { text: "確認です", todos: [t1, t2, t3] }).message;
    const r = a.act.chatSend({ nonce: "q1", text: "はい", replyTo: s.id });
    const m = a.desk.getMessage(r.id)!;
    expect([m.replyTo, m.todos, m.text]).toEqual([s.id, [t1, t2, t3], "はい"]);
    expect(chatLines(a.dir).at(-1)).toMatchObject({ replyTo: s.id, todos: [t1, t2, t3], text: "はい" });
    r.deliver();
    expect(a.delivered[0][1]).toContain(`ID:${r.id}\nQuote: ${s.id}\n`);
    expect(a.delivered[0][1]).toContain(`To-dos: ${t1}, ${t2}, ${t3}`);
    // 付け先のない元（その場で済む問答）を引用しても、付け先は付かない
    const s2 = a.desk.chatPost("secretary", { text: "了解", todos: [] }).message;
    expect(a.desk.getMessage(a.act.chatSend({ nonce: "q2", text: "ok", replyTo: s2.id }).id)).toMatchObject({ replyTo: s2.id, todos: [] });
    // 引用のない送信の文には「Quote:」の行が付かない
    a.act.chatSend({ nonce: "q3", text: "ふつう" }).deliver();
    expect(a.delivered[1][1]).not.toContain("Quote:");
  });

  test("引用と詳細の欄の TODO を両方渡すと、詳細の欄の TODO が付け先（元の TODO は付けない）", () => {
    const a = setup();
    const t1 = addNode(a);
    const t2 = addNode(a);
    const s = a.desk.chatPost("secretary", { text: "確認です", todos: [t1] }).message;
    const r = a.act.chatSend({ nonce: "q1", text: "はい", replyTo: s.id, todo: t2 });
    expect(a.desk.getMessage(r.id)).toMatchObject({ replyTo: s.id, todos: [t2] });
  });

  test("引用の元がない（ない番号・文字でない・番号の形でない）なら断り、画像を置かず、何も書かない。再送で済んでいるものは断らない", () => {
    const a = setup();
    const t = addNode(a);
    a.desk.chatPost("secretary", { text: "確認です", todos: [t] });
    for (const bad of ["m99", "n1", "", 5, null]) expect(() => a.act.chatSend({ nonce: "x", text: "返事", replyTo: bad, images: ["a.png"] })).toThrow(/引用の元/);
    expect(a.attached).toEqual([]);
    expect(chatLines(a.dir)).toHaveLength(1); // 断ったものは書かない（秘書の 1 通だけ）
    expect(a.act.chatSend({ nonce: "x", text: "返事", replyTo: "m1" }).id).toBe("m2"); // 断ったあとの番号は進んでいない
    expect(a.act.chatSend({ nonce: "x", text: "返事", replyTo: "m1" }).id).toBe("m2"); // 再送
    expect(chatLines(a.dir)).toHaveLength(2);
  });

  test("ない TODO への付け先は、画像を置く前に断る（画像だけが残らない）。済んだ TODO には付けられる", () => {
    const a = setup();
    const t = addNode(a);
    expect(() => a.act.chatSend({ nonce: "q1", text: "返事", todo: "n99", images: ["a.png"] })).toThrow(/n99/);
    expect(() => a.act.chatSend({ nonce: "q1", text: "返事", todo: 5, images: ["a.png"] })).toThrow();
    expect(a.attached).toHaveLength(0);
    expect(a.desk.messageOfNonce("q1")).toBeUndefined();
    doneNode(a, t);
    const r = a.act.chatSend({ nonce: "q2", text: "返事", todo: t, images: ["a.png"] });
    expect(a.attached).toHaveLength(1);
    expect(a.desk.getMessage(r.id)!.todos).toEqual([t]);
  });

  test("同じ nonce の再送：同じ ID を返し、足さず・秘書にも知らせない（付け先 todo が付いていても）", () => {
    const a = setup();
    const t = addNode(a);
    const first = a.act.chatSend({ nonce: "dup", text: "同じ", todo: t });
    first.deliver();
    const again = a.act.chatSend({ nonce: "dup", text: "同じ", todo: t });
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
    expect(() => a.act.chatSend({ nonce: "x2", text: "本文", todo: "n99" })).toThrow();
    expect(chatLines(a.dir)).toHaveLength(before);
    expect(a.delivered).toEqual([]);
    expect(a.act.chatSend({ nonce: "x1", text: "やり直し" }).id).toBe("m1");
  });

  test("古い t の番号がノードに移っていれば、届ける文にそのノードの ID と状態を添える。ない番号も添える", () => {
    const dir = join(root, `old${n++}`);
    mkdirSync(dir, { recursive: true });
    // 前の版から移ったノード（ID は s1・元の番号は t5）
    writeFileSync(join(dir, "todo.json"), JSON.stringify({ version: 4, seq: 9, workSeq: 9, nodes: [{ id: "s1", oldTodo: "t5", title: "秘書の仕事", after: [], kind: "ai", priority: 50, askRev: 1, createdAt: "2026-11-01T00:00:00.000Z", updatedAt: "2026-11-01T00:00:00.000Z" }] }));
    const a = setup({ dir });
    a.act.chatSend({ nonce: "n", text: "t5 はどうなった？ t77 も" }).deliver();
    expect(a.delivered[0][1]).toContain("t5: 秘書の仕事（s1・開いている）");
    expect(a.delivered[0][1]).toContain("t77: その ID のものはない");
  });

  test("済んだにする：すでに済んでいる・ないものは何もせず、知らせない。済んだら机に書き、秘書に知らせる", () => {
    const a = setup();
    const t1 = addNode(a);
    const t2 = addNode(a);
    doneNode(a, t2);
    const n0 = changesOf(a.dir).length;
    a.act.doneTodo(t2);
    a.act.doneTodo("n77");
    expect(changesOf(a.dir)).toHaveLength(n0);
    expect(a.notices).toEqual([]);
    a.act.doneTodo(t1);
    expect(a.desk.get(t1)!.doneBy).toBe("user");
    expect(changesOf(a.dir).at(-1)).toMatchObject({ by: "user", action: "done", todo: t1 });
    expect(a.notices.map((x) => x[0])).toEqual(["sec"]);
    expect(a.notices[0][1]).toContain(t1);
  });

  test("優先度を選び直す：机に user として書き、変化の記録を 1 件残して、秘書に知らせるだけ。重さ（秘書の欄）は変えない", () => {
    const a = setup();
    const t1 = addNode(a, { priority: 30, weight: "light" });
    a.act.setPriority(t1, 70);
    const t = a.desk.get(t1)!;
    expect(t.priority).toBe(70);
    expect(t.weight).toBe("light"); // ユーザーが変えられるのは優先度だけ
    expect(changesOf(a.dir).at(-1)).toMatchObject({ by: "user", action: "update", todo: t1 });
    expect(a.notices.map((x) => x[0])).toEqual(["sec"]);
    expect(a.notices[0][1]).toContain(t1);
    expect(a.notices[0][1]).toContain("70");
    expect(a.delivered).toEqual([]); // 知らせるだけで、秘書への頼みではない
    expect(a.desk.get(t1)!.doneAt).toBeUndefined();
  });

  test("優先度を選び直す：同じ値・済んだ TODO・ない TODO は何もせず、知らせない。範囲外は机が断る", () => {
    const a = setup();
    const t1 = addNode(a, { priority: 30 });
    const t2 = addNode(a);
    doneNode(a, t2);
    const n0 = changesOf(a.dir).length;
    a.act.setPriority(t1, 30); // 同じ値
    a.act.setPriority(t2, 10); // 済んだ TODO（何もしない）
    a.act.setPriority("n77", 10); // ない TODO
    expect(changesOf(a.dir)).toHaveLength(n0);
    expect(a.notices).toEqual([]);
    expect(a.desk.get(t1)!.priority).toBe(30);
    expect(() => a.act.setPriority(t1, 101)).toThrow(/priority は 0〜100 の整数/);
    expect(a.desk.get(t1)!.priority).toBe(30);
  });

  test("未完了に戻す：済んでいない・ないものは何もせず、知らせない。戻したら机に書き、秘書に知らせる", () => {
    const a = setup();
    const t1 = addNode(a);
    const t2 = addNode(a);
    doneNode(a, t2);
    const n0 = changesOf(a.dir).length;
    a.act.reopenTodo(t1); // 済んでいない
    a.act.reopenTodo("n77");
    expect(changesOf(a.dir)).toHaveLength(n0);
    expect(a.notices).toEqual([]);
    a.act.reopenTodo(t2);
    expect(a.desk.get(t2)!.doneAt).toBeUndefined();
    expect(changesOf(a.dir).at(-1)).toMatchObject({ by: "user", action: "reopen", todo: t2 });
    expect(a.notices.map((x) => x[0])).toEqual(["sec"]);
    expect(a.notices[0][1]).toContain(t2);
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
