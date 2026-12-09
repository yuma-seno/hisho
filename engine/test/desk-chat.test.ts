// 机のチャット・作業・読み取り専用・追記の改行補い（lib/core/desk.ts）の試験。保存先は os.tmpdir() の一時フォルダ（本物の secretary/desk/ には触らない）
import { afterAll, describe, expect, test } from "bun:test";
import { appendFileSync, chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileDeskStore } from "../lib/adapters/files/desk-store.ts";
import { checkPriority, Desk } from "../lib/core/desk.ts";
import { chatNotice } from "../lib/core/chat-notice.ts";
import { normalizeWorks, oddTodoNotes } from "../lib/core/desk-migrate.ts";
import { byWorkPriority } from "../lib/core/desk-types.ts";

const root = mkdtempSync(join(tmpdir(), "aw-deskchat-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
let n = 0;
const WHY = { summary: "要約", detail: "詳細" };
const A = { turn: "you" as const, priority: 50, title: "題名", quote: "元の言葉", link: "https://example.com/x", ...WHY };

function mk(dir?: string) {
  const d = dir ?? join(root, `d${n++}`);
  mkdirSync(d, { recursive: true });
  const calls: any[] = [];
  return { dir: d, calls, desk: new Desk(fileDeskStore(d), (w) => calls.push(w)), reopen: () => new Desk(fileDeskStore(d), () => {}) };
}
const rd = (dir: string, f: string) => (existsSync(join(dir, f)) ? readFileSync(join(dir, f), "utf8") : "");
const lines = (dir: string, f: string) => rd(dir, f).split("\n").filter(Boolean);
const todoJson = (dir: string) => JSON.parse(rd(dir, "todo.json"));
const withTodos = (x: ReturnType<typeof mk>, k = 2) => Array.from({ length: k }, () => x.desk.add("secretary", A).todo.id);
// 古い版で消えた TODO を作る（今の版は TODO を消さない）：todo.json からその t を外して、読み直した机を返す
const dropOld = (x: ReturnType<typeof mk>, ...ids: string[]) => {
  const j = todoJson(x.dir);
  j.items = j.items.filter((t: any) => !ids.includes(t.id));
  writeFileSync(join(x.dir, "todo.json"), JSON.stringify(j));
  return x.reopen();
};

describe("チャットの書き込み", () => {
  test("秘書は付け先（todos）が要る。ユーザーは付け先なしで書ける。ID は m1・m2…で、chat.jsonl に 1 行ずつ", () => {
    const x = mk();
    const [t1] = withTodos(x);
    expect(() => x.desk.chatPost("secretary", { text: "付け先なし" })).toThrow(/付け先/);
    expect(lines(x.dir, "chat.jsonl")).toHaveLength(0);
    const a = x.desk.chatPost("secretary", { text: "確認", todos: [t1] }).message;
    const u = x.desk.chatPost("user", { text: "はい" }).message;
    expect([a.id, u.id]).toEqual(["m1", "m2"]);
    expect(u.todos).toEqual([]);
    const ls = lines(x.dir, "chat.jsonl").map((l) => JSON.parse(l));
    expect(ls.map((l) => [l.k, l.id, l.by])).toEqual([["msg", "m1", "secretary"], ["msg", "m2", "user"]]);
    expect(x.calls.at(-1)).toEqual({ chat: "m2" });
  });

  test("空の文・ない付け先・配列でない付け先は断り、何も書かず・番号も進めない", () => {
    const x = mk();
    const [t1] = withTodos(x);
    const before = rd(x.dir, "chat.jsonl");
    for (const bad of [{ text: "  ", todos: [t1] }, { text: "x", todos: ["t99"] }, { text: "x", todos: "t1" as any }, { text: "x", todos: [5 as any] }, { text: "x", todos: [t1], nonce: "" }])
      expect(() => x.desk.chatPost("secretary", bad as any)).toThrow();
    expect(rd(x.dir, "chat.jsonl")).toBe(before);
    expect(x.desk.chatPost("secretary", { text: "ok", todos: [t1] }).message.id).toBe("m1");
  });

  test("追記に失敗したら、手元のメッセージ・番号・nonce・onChange は変わらない（書けたものだけが手元に載る）", () => {
    const d = join(root, `d${n++}`);
    mkdirSync(d, { recursive: true });
    const store = fileDeskStore(d);
    const calls: any[] = [];
    const desk = new Desk(store, (w) => calls.push(w));
    const ok = store.appendChat;
    store.appendChat = () => {
      throw new Error("disk full");
    };
    expect(() => desk.chatPost("user", { text: "a", nonce: "n1" })).toThrow(/disk full/);
    expect(desk.messages).toHaveLength(0);
    expect(calls.filter((c) => c.chat)).toHaveLength(0);
    store.appendChat = ok;
    const r = desk.chatPost("user", { text: "a", nonce: "n1" });
    expect([r.dup, r.message.id]).toEqual([false, "m2"]); // 失敗した m1 は使い回さない（追記が途中まで書けていても、重ならない）
  });

  test("引用（replyTo）：元のメッセージの番号を残し、付け先は元から写す（todos を渡せばそれ）。元がなければ断り、何も書かず・番号も進めない。秘書は todos を省けない（[] は可）", () => {
    const x = mk();
    const [t1] = withTodos(x);
    x.desk.chatPost("secretary", { text: "1", todos: [t1] });
    const before = rd(x.dir, "chat.jsonl");
    const calls = x.calls.length;
    for (const bad of ["m99", "t1", "", 5 as never]) expect(() => x.desk.chatPost("user", { text: "x", replyTo: bad })).toThrow(/引用の元/);
    expect(rd(x.dir, "chat.jsonl")).toBe(before);
    expect(x.calls).toHaveLength(calls);
    const m = x.desk.chatPost("user", { text: "2", replyTo: "m1" }).message;
    expect([m.id, m.replyTo, m.todos]).toEqual(["m2", "m1", [t1]]); // 元がなくて断ったものは、番号を使わない
    expect(JSON.parse(lines(x.dir, "chat.jsonl").at(-1)!).replyTo).toBe("m1");
    expect(x.reopen().getMessage("m2")!.replyTo).toBe("m1");
    expect(x.desk.chatPost("user", { text: "3" }).message).not.toHaveProperty("replyTo");
    expect(() => x.desk.chatPost("secretary", { text: "4", replyTo: "m1" })).toThrow(/付け先/);
    expect(() => x.desk.chatPost("secretary", { text: "4", todos: [], replyTo: "m1" })).toThrow(/ユーザーのメッセージだけ/); // 引用するのはユーザー
    expect(x.desk.chatPost("secretary", { text: "5", todos: [] }).message.todos).toEqual([]);
  });

  test("引用の元は、ユーザー自身のメッセージでもよい（元に付いていた付け先を写し、replyTo を残し、読み直しても残る）", () => {
    const x = mk();
    const [t1] = withTodos(x);
    x.desk.chatPost("secretary", { text: "1", todos: [t1] });
    x.desk.chatPost("user", { text: "2", replyTo: "m1" }); // 付け先 t1 を写す
    const m = x.desk.chatPost("user", { text: "3", replyTo: "m2" }).message; // 自分のメッセージを引用
    expect([m.id, m.replyTo, m.todos]).toEqual(["m3", "m2", [t1]]);
    expect(x.desk.checkReply("m2")).toEqual({ replyTo: "m2", todos: [t1] });
    expect(x.reopen().getMessage("m3")!.replyTo).toBe("m2");
  });

  test("checkReply：引用の元と付け先を 1 か所で決める。tags があればそれ（今の TODO のものだけ）、なければ元に付いていたもの。消えた TODO は、元から写すときだけ通る（引用を渡しても、消えた TODO を自由には付けられない）", () => {
    const x = mk();
    const [t1, t2] = withTodos(x);
    x.desk.chatPost("secretary", { text: "1", todos: [t1, t2] });
    const d = dropOld(x, t2);
    expect(d.checkReply("m1")).toEqual({ replyTo: "m1", todos: [t1, t2] });
    expect(d.checkReply(undefined)).toEqual({ todos: undefined });
    expect(d.checkReply(undefined, [t1])).toEqual({ todos: [t1] });
    expect(d.checkReply("m1", [t1])).toEqual({ replyTo: "m1", todos: [t1] }); // 詳細の欄の TODO が先
    expect(() => d.checkReply("m1", [t2])).toThrow(); // 消えた TODO を、引用を理由に付けることはできない
    expect(() => d.chatPost("user", { text: "x", todos: [t2], replyTo: "m1" })).toThrow();
    expect(() => d.checkReply("m99")).toThrow(/引用の元/);
    expect(() => d.checkReply(5)).toThrow(/引用の元/);
  });

  test("前の版が付けた quote（意味が逆の欄）は、読み直しても使わない。画面・chat_read・秘書への知らせに「を引用」は出ない", () => {
    const x = mk();
    const row = (id: string, o: object) => JSON.stringify({ k: "msg", id, ts: "2026-11-01T00:00:00.000Z", by: "secretary", text: id, todos: [], ...o }) + "\n";
    writeFileSync(join(x.dir, "chat.jsonl"), row("m1") + row("m2", { by: "user", quote: "m1" }));
    const d = x.reopen();
    expect(d.getMessage("m2")!.replyTo).toBeUndefined();
    expect(d.chatWindow().items.map((m) => m.replyTo)).toEqual([undefined, undefined]);
    expect(d.chatText({})).not.toContain("を引用");
    expect(chatNotice(d, d.getMessage("m2")!)).not.toContain("を引用");
  });

  test("引用つきのメッセージは、読み直しても画面に渡す窓にも replyTo が残る。replyTo のない行はそのまま", () => {
    const x = mk();
    const [t1] = withTodos(x);
    const row = (id: string, o: object) => JSON.stringify({ k: "msg", id, ts: "2026-11-01T00:00:00.000Z", by: "secretary", text: id, todos: [], ...o }) + "\n";
    writeFileSync(join(x.dir, "chat.jsonl"), row("m1", { todos: [t1] }) + row("m2", { by: "user", replyTo: "m1" }));
    const d = x.reopen();
    expect(d.getMessage("m2")!.todos).toEqual([]);
    expect(d.chatWindow().items.map((m) => m.replyTo)).toEqual([undefined, "m1"]);
    expect(d.chatText({})).toContain("（m1 を引用）m2");
  });

  test("付け先を重ねて渡しても 1 つにまとめる。作業に移った古い t は断る（作業を指す）", () => {
    const x = mk();
    const [t1] = withTodos(x);
    expect(x.desk.chatPost("secretary", { text: "1", todos: [t1, t1] }).message.todos).toEqual([t1]);
    const y = mk();
    writeFileSync(join(y.dir, "todo.json"), JSON.stringify({ seq: 9, items: [{ id: "t5", lane: "sec", title: "秘書の仕事", createdAt: "2026-11-01T00:00:00.000Z", updatedAt: "2026-11-01T00:00:00.000Z" }] }));
    const d = y.reopen();
    expect(() => d.chatPost("secretary", { text: "x", todos: ["t5"] })).toThrow(/作業 s1/);
    expect(d.resolveRef("t5")).toMatchObject({ kind: "work", work: { id: "s1", oldTodo: "t5" } });
  });

  test("同じ nonce は足さず同じメッセージを返す（dup）。onChange も呼ばず、作り直しても（新しい 500 件の中は）効く", () => {
    const x = mk();
    const a = x.desk.chatPost("user", { text: "1", nonce: "nn" });
    const calls = x.calls.length;
    const b = x.desk.chatPost("user", { text: "別の文", nonce: "nn" });
    expect(a.dup).toBe(false);
    expect(b.dup).toBe(true);
    expect(b.message.id).toBe(a.message.id);
    expect(x.calls).toHaveLength(calls);
    expect(lines(x.dir, "chat.jsonl")).toHaveLength(1);
    const again = x.reopen().chatPost("user", { text: "再送", nonce: "nn" });
    expect(again.dup).toBe(true);
    expect(again.message.id).toBe("m1");
  });

  test("番号は読み直しても続く：読めない行にある番号も数える（重ならない）", () => {
    const x = mk();
    const [t1] = withTodos(x);
    x.desk.chatPost("secretary", { text: "1", todos: [t1] });
    appendFileSync(join(x.dir, "chat.jsonl"), '{"k":"msg","id":"m7","ts":"2026-11-0\n');
    appendFileSync(join(x.dir, "chat.jsonl"), "壊れた行 ではない\n");
    const d = x.reopen();
    expect(d.messages.map((m) => m.id)).toEqual(["m1"]);
    expect(d.chatPost("user", { text: "次" }).message.id).toBe("m8");
    expect(d.startupNotes.some((s) => s.includes("chat.jsonl"))).toBe(true);
  });

  test("番号が途中で欠けても（m3 だけ残る）、最大から続く", () => {
    const x = mk();
    writeFileSync(join(x.dir, "chat.jsonl"), JSON.stringify({ k: "msg", id: "m3", ts: "2026-11-01T00:00:00.000Z", by: "user", text: "あ", todos: [] }) + "\n");
    expect(x.reopen().chatPost("user", { text: "い" }).message.id).toBe("m4");
  });
});

describe("追記の前の改行補い（途中で切れた最後の行のあとに足しても、行が混ざらない）", () => {
  test("chat.jsonl：最後が改行で終わっていなければ、改行を足してから追記する。切れた行だけが読めない行になる", () => {
    const x = mk();
    const [t1] = withTodos(x);
    x.desk.chatPost("secretary", { text: "1", todos: [t1] });
    appendFileSync(join(x.dir, "chat.jsonl"), '{"k":"msg","id":"m2","ts":"2026'); // 書きかけで途切れた
    const d = x.reopen();
    d.chatPost("user", { text: "続き" });
    const raw = rd(x.dir, "chat.jsonl").split("\n");
    expect(raw.filter(Boolean)).toHaveLength(3);
    expect(() => JSON.parse(raw[2])).not.toThrow();
    const again = x.reopen();
    expect(again.messages.map((m) => m.text)).toEqual(["1", "続き"]);
    expect(again.messages.map((m) => m.id)).toEqual(["m1", "m3"]); // 切れた行にあった m2 は使わない
  });

  test("changes.jsonl：同じく、切れた行のあとに足した記録が読める", () => {
    const x = mk();
    x.desk.add("secretary", A);
    appendFileSync(join(x.dir, "changes.jsonl"), '{"id":"c9","ts":"2026');
    x.reopen().add("secretary", A);
    const raw = rd(x.dir, "changes.jsonl").split("\n").filter(Boolean);
    expect(raw).toHaveLength(3);
    expect(() => JSON.parse(raw[2])).not.toThrow();
    expect(x.reopen().changes).toHaveLength(2);
  });
});

describe("付け先の付け直し（chat_tag）", () => {
  test("渡した全件に置き換える。tag の行で残り、作り直しても同じ。2 回当てても同じ（全件なので）", () => {
    const x = mk();
    const [t1, t2, t3] = withTodos(x, 3);
    x.desk.chatPost("secretary", { text: "1", todos: [t1] });
    x.desk.chatTag("secretary", "m1", [t2, t3]);
    x.desk.chatTag("secretary", "m1", [t3]);
    const ls = lines(x.dir, "chat.jsonl").map((l) => JSON.parse(l));
    expect(ls.map((l) => l.k)).toEqual(["msg", "tag", "tag"]);
    expect(x.reopen().getMessage("m1")?.todos).toEqual([t3]);
    expect(x.desk.getMessage("m1")?.todos).toEqual([t3]);
  });

  test("ないメッセージ・ない TODO は断り、何も書かない。すでに付いていた ID は、消えていても残せる", () => {
    const x = mk();
    const [t1, t2] = withTodos(x);
    x.desk.chatPost("secretary", { text: "1", todos: [t1] });
    const before = rd(x.dir, "chat.jsonl");
    expect(() => x.desk.chatTag("secretary", "m9", [])).toThrow();
    expect(() => x.desk.chatTag("secretary", "m1", [t1, "t99"])).toThrow();
    expect(rd(x.dir, "chat.jsonl")).toBe(before);
    const d = dropOld(x, t1);
    expect(() => d.chatTag("secretary", "m1", [t1, t2])).not.toThrow();
    expect(d.getMessage("m1")?.todos).toEqual([t1, t2]);
    expect(() => d.chatTag("secretary", "m1", [t1, t2, "t99"])).toThrow();
  });

  test("付け先の変更は、TODO の変化の記録には出ない（ユーザーに見せる変化ではない）", () => {
    const x = mk();
    const [t1, t2] = withTodos(x);
    const n0 = x.desk.changes.length;
    x.desk.chatPost("secretary", { text: "1", todos: [t1] });
    x.desk.chatTag("secretary", "m1", [t2]);
    expect(x.desk.changes).toHaveLength(n0);
  });

  test("範囲（from〜to）：間のメッセージ全部（ユーザー・秘書とも）に足し、もとの付け先は残る。1 通 1 行の tag で残り、作り直しても同じ", () => {
    const x = mk();
    const [t1, t2, t3] = withTodos(x, 3);
    x.desk.chatPost("secretary", { text: "1", todos: [t1] }); // m1
    x.desk.chatPost("user", { text: "2" }); // m2
    x.desk.chatPost("secretary", { text: "3", todos: [t2] }); // m3
    x.desk.chatPost("secretary", { text: "4", todos: [] }); // m4
    expect(x.desk.chatTagRange("secretary", "m2", "m3", [t3]).added).toEqual([t3]);
    expect(x.desk.messages.map((m) => m.todos)).toEqual([[t1], [t3], [t2, t3], []]);
    const calls = x.calls.length;
    x.desk.chatTagRange("secretary", "m2", "m3", [t3]); // 足すものがなければ、書かない・配らない
    expect(x.calls).toHaveLength(calls);
    expect(x.calls.at(-1)).toEqual({ chat: "m3" }); // 範囲でも画面へは 1 回
    const tags = lines(x.dir, "chat.jsonl").map((l) => JSON.parse(l)).filter((l) => l.k === "tag");
    expect(tags.map((l) => [l.msg, l.todos])).toEqual([["m2", [t3]], ["m3", [t2, t3]]]);
    expect(x.reopen().messages.map((m) => m.todos)).toEqual([[t1], [t3], [t2, t3], []]);
  });

  test("範囲：中にないメッセージ（切れた行の番号は数える）・逆の番号・ない TODO は断り、1 通も書かない。範囲のどれかに付いている古い ID は残せる", () => {
    const x = mk();
    const [t1, t2] = withTodos(x);
    x.desk.chatPost("secretary", { text: "1", todos: [t1] }); // m1
    x.desk.chatPost("secretary", { text: "2", todos: [] }); // m2
    appendFileSync(join(x.dir, "chat.jsonl"), '{"k":"msg","id":"m4","ts":"2026');
    const d = x.reopen();
    const before = rd(x.dir, "chat.jsonl");
    expect(() => d.chatTagRange("secretary", "m1", "m4", [t2])).toThrow(/m3/); // m3 は切れた行の番号だけ
    expect(() => d.chatTagRange("secretary", "m2", "m1", [t2])).toThrow(/範囲がおかしい/);
    expect(() => d.chatTagRange("secretary", "m1", "m2", [t2, "t99"])).toThrow();
    expect(rd(x.dir, "chat.jsonl")).toBe(before);
    const old = dropOld(x, t1);
    expect(old.chatTagRange("secretary", "m1", "m2", [t1, t2]).added).toEqual([t1, t2]);
    expect(old.messages.map((m) => m.todos)).toEqual([[t1, t2], [t1, t2]]);
  });
});

describe("最後のメッセージの ID（chatLast）", () => {
  test("snapshot が最後のメッセージの ID を渡す。1 通もなければ \"\"（画面が文中の m の実在を見るのに使う）", () => {
    const x = mk();
    expect(x.desk.snapshot().chatLast).toBe("");
    const [t1] = withTodos(x, 1);
    x.desk.chatPost("secretary", { text: "s", todos: [t1] });
    expect(x.desk.snapshot().chatLast).toBe("m1");
  });
});

describe("チャットの既読の位置", () => {
  const post = (x: ReturnType<typeof mk>, k: number) => {
    const [t1] = withTodos(x, 1);
    for (let i = 0; i < k; i++) x.desk.chatPost("secretary", { text: `s${i}`, todos: [t1] });
  };
  const posOf = (dir: string) => (rd(dir, "chat-read.json") ? JSON.parse(rd(dir, "chat-read.json")).id : undefined);
  test("初めて読むとき（ファイルがない）は最後のメッセージまで読んだことにして書く。1 通もなければ \"\"。そのあとの新着は未読", () => {
    const x = mk();
    post(x, 3);
    expect(x.desk.chatRead).toBe(""); // 机を作った時点で 1 通もなかった
    rmSync(join(x.dir, "chat-read.json"));
    const d = x.reopen();
    expect(d.chatRead).toBe("m3");
    expect(posOf(x.dir)).toBe("m3");
    d.chatPost("secretary", { text: "新着", todos: [] });
    expect(d.chatRead).toBe("m3");
    expect(d.snapshot().chatRead).toBe("m3");
    const e = mk();
    expect(e.desk.snapshot().chatRead).toBe("");
    expect(posOf(e.dir)).toBe("");
    e.desk.chatPost("secretary", { text: "最初", todos: [] });
    expect(e.reopen().chatRead).toBe(""); // 1 通もなかったときに書いた "" は、読み直しでも守る（全部を読んだことにしない）
  });
  test("位置は進むだけ：新しいほうへは進み、同じ・古いほうへは変えず、進んだときだけ画面に配る", () => {
    const x = mk();
    post(x, 5);
    x.calls.length = 0;
    expect(x.desk.markChatRead("m3")).toBe(true);
    expect(x.desk.chatRead).toBe("m3");
    expect(x.calls).toHaveLength(1);
    expect(x.desk.markChatRead("m3")).toBe(false);
    expect(x.desk.markChatRead("m2")).toBe(false);
    expect(x.desk.chatRead).toBe("m3");
    expect(posOf(x.dir)).toBe("m3");
    expect(x.calls).toHaveLength(1);
    expect(x.desk.markChatRead("m5")).toBe(true);
    expect(x.desk.snapshot().chatRead).toBe("m5");
  });
  test("ないメッセージ・文字でないものは断り、位置もファイルも変えない", () => {
    const x = mk();
    post(x, 2);
    for (const bad of ["m99", "", "t1", "x", 3 as unknown as string, undefined as unknown as string]) expect(() => x.desk.markChatRead(bad)).toThrow(/メッセージがない/);
    expect(x.desk.chatRead).toBe("");
    expect(posOf(x.dir)).toBe("");
  });
  test("読み直しても残る。変化の記録（changes.jsonl）には書かない", () => {
    const x = mk();
    post(x, 4);
    x.desk.markChatRead("m2");
    const ch = rd(x.dir, "changes.jsonl");
    x.desk.markChatRead("m3");
    expect(x.reopen().chatRead).toBe("m3");
    expect(rd(x.dir, "changes.jsonl")).toBe(ch);
  });
  test("保存が失敗したら、位置も画面への配りも変わらない（書けてから手元に反映）。直れば進める", () => {
    const d = join(root, `d${n++}`);
    mkdirSync(d, { recursive: true });
    const store = fileDeskStore(d);
    const calls: any[] = [];
    const desk = new Desk(store, (w) => calls.push(w));
    desk.chatPost("secretary", { text: "1", todos: [] });
    desk.chatPost("secretary", { text: "2", todos: [] });
    const ok = store.saveChatRead;
    store.saveChatRead = () => {
      throw new Error("disk full");
    };
    const before = calls.length;
    expect(() => desk.markChatRead("m2")).toThrow(/disk full/);
    expect(desk.chatRead).toBe("");
    expect(calls).toHaveLength(before);
    store.saveChatRead = ok;
    expect(desk.markChatRead("m2")).toBe(true);
    expect(desk.chatRead).toBe("m2");
  });
  test("読み取り専用の間は付けられない。壊れたファイルは退けて、最後のメッセージに合わせる", () => {
    const x = mk();
    post(x, 2);
    x.desk.readOnly = "試験";
    expect(() => x.desk.markChatRead("m1")).toThrow(/読み取り専用/);
    expect(x.desk.chatRead).toBe("");
    writeFileSync(join(x.dir, "chat-read.json"), "{壊れた");
    expect(x.reopen().chatRead).toBe("m2");
    expect(readdirSync(x.dir).some((f) => f.startsWith("chat-read.json.broken-"))).toBe(true);
    writeFileSync(join(x.dir, "chat-read.json"), JSON.stringify({ id: "m77" }));
    expect(x.reopen().chatRead).toBe("m2"); // 今のメッセージにない位置も使わない
  });
});

describe("作業（task）", () => {
  test("番号 s1・s2…は使い回さない：閉じても残り、読み直しても次は s3。作業だけで todo.json に書く", () => {
    const x = mk();
    const a = x.desk.taskAdd({ priority: 50, title: "一つ目" });
    const b = x.desk.taskAdd({ priority: 50, title: "二つ目" });
    x.desk.taskDone(b.id, "重複");
    expect(x.desk.getWork("s2")?.memo).toBe("重複");
    expect(x.desk.taskAdd({ priority: 50, title: "三つ目" }).id).toBe("s3");
    expect(a.id).toBe("s1");
    const j = todoJson(x.dir);
    expect(j.version).toBe(2);
    expect(j.workSeq).toBe(3);
    expect(j.works.map((w: any) => w.id)).toEqual(["s1", "s2", "s3"]);
    expect(x.reopen().taskAdd({ priority: 50, title: "四つ目" }).id).toBe("s4");
  });
  test("taskDone：reason を memo の末尾に空行を挟んで足す。memo が空なら reason だけ。前後の空白は落とす。memoAt は doneAt と同じ。読み直しても残る", () => {
    const x = mk();
    x.desk.taskAdd({ priority: 50, title: "a", memo: "途中" });
    x.desk.taskAdd({ priority: 50, title: "b" });
    const a = x.desk.taskDone("s1", "  重複（s2）\n");
    expect(a.memo).toBe("途中\n\n重複（s2）");
    expect(a.memoAt).toBe(a.doneAt);
    expect(x.desk.taskDone("s2", " s1 に移した ").memo).toBe("s1 に移した");
    const y = x.reopen();
    expect(y.getWork("s1")).toMatchObject({ memo: "途中\n\n重複（s2）", memoAt: a.doneAt, doneAt: a.doneAt });
    expect(y.getWork("s2")?.memo).toBe("s1 に移した");
  });
  test("taskDone：理由がない・空・空白だけ・文字でないものは断り、何も保存しない（todo.json・onChange・doneAt）", () => {
    const x = mk();
    x.desk.taskAdd({ priority: 50, title: "a", memo: "途中" });
    const f = rd(x.dir, "todo.json");
    const c = x.calls.length;
    for (const bad of [undefined, "", " \n ", 5, null]) expect(() => x.desk.taskDone("s1", bad as any)).toThrow(/閉じる理由（reason）/);
    expect(rd(x.dir, "todo.json")).toBe(f);
    expect(x.calls.length).toBe(c);
    expect(x.desk.getWork("s1")?.doneAt).toBeUndefined();
    expect(x.desk.getWork("s1")?.memo).toBe("途中");
  });
  test("taskText(all)：済んだ作業の行に memo（閉じた理由）が出る。古い「（取り消し）」の作業も印が見える。開いた作業の memo は今までどおり", () => {
    const x = mk();
    x.desk.taskAdd({ priority: 50, title: "理由つき", memo: "途中" });
    x.desk.taskAdd({ priority: 50, title: "古い取り消し" });
    x.desk.taskAdd({ priority: 50, title: "開いている", memo: "進行中" });
    x.desk.taskDone("s1", "s3 に移した");
    x.desk.taskDone("s2", "x");
    const j = todoJson(x.dir);
    j.works[1].memo = "前のメモ\n（取り消し）";
    writeFileSync(join(x.dir, "todo.json"), JSON.stringify(j));
    const t = x.reopen().taskText(true);
    expect(t).toContain("  途中\n  \n  s3 に移した");
    expect(t).toContain("  前のメモ\n  （取り消し）");
    expect(t).toContain("  進行中");
  });
  test("todo.json の workSeq が手で戻されても、works の最大の番号から続く（重ならない）", () => {
    const x = mk();
    x.desk.taskAdd({ priority: 50, title: "a" });
    x.desk.taskAdd({ priority: 50, title: "b" });
    const j = todoJson(x.dir);
    j.workSeq = 0;
    writeFileSync(join(x.dir, "todo.json"), JSON.stringify(j));
    expect(x.reopen().taskAdd({ priority: 50, title: "c" }).id).toBe("s3");
  });
  test("todo.json の workSeq が works の最大より大きければ、その値から続く（取り消した後ろの番号も使わない）", () => {
    const x = mk();
    x.desk.taskAdd({ priority: 50, title: "a" });
    const j = todoJson(x.dir);
    j.workSeq = 9;
    writeFileSync(join(x.dir, "todo.json"), JSON.stringify(j));
    expect(x.reopen().taskAdd({ priority: 50, title: "b" }).id).toBe("s10");
  });
  test("todo.json の seq が古くても、作業の oldTodo の t の番号は使わない（t の番号の使い回しを防ぐ）", () => {
    const x = mk();
    x.desk.taskAdd({ priority: 50, title: "a" });
    const j = todoJson(x.dir);
    j.seq = 3;
    j.works[0].oldTodo = "t10";
    writeFileSync(join(x.dir, "todo.json"), JSON.stringify(j));
    expect(x.reopen().add("secretary", A).todo.id).toBe("t11");
  });
  test("task_update の付け先も開いている TODO だけ。済んだ・ない t は断り、何も保存しない", () => {
    const x = mk();
    const [t1, t2] = withTodos(x);
    x.desk.done("secretary", { id: t2, ...WHY });
    const w = x.desk.taskAdd({ priority: 50, title: "a", todo: t1 });
    const f = rd(x.dir, "todo.json");
    expect(() => x.desk.taskUpdate({ id: w.id, todo: t2 })).toThrow();
    expect(() => x.desk.taskUpdate({ id: w.id, todo: "t99" })).toThrow();
    expect(rd(x.dir, "todo.json")).toBe(f);
    expect(x.desk.getWork(w.id)!.todo).toBe(t1);
  });
  test("1 つの TODO に複数の作業を付けられる。TODO を済んだ・消しても、作業は消えない（works は消さない）", () => {
    const x = mk();
    const [t1] = withTodos(x, 1);
    x.desk.taskAdd({ priority: 50, title: "a", todo: t1 });
    x.desk.taskAdd({ priority: 50, title: "b", todo: t1 });
    expect(x.desk.snapshot().todos[0].id).toBe(t1);
    x.desk.done("secretary", { id: t1, ...WHY });
    expect(x.desk.works.filter((w) => w.todo === t1)).toHaveLength(2);
    x.desk.taskDone("s1", "理由");
    expect(x.reopen().works.map((w) => w.id)).toEqual(["s1", "s2"]);
    expect(todoJson(x.dir).works).toHaveLength(2);
  });
  test("付け先は開いている TODO だけ。済んだ・ない・作業に移った古い t は断る。何も保存しない", () => {
    const x = mk();
    const [t1, t2] = withTodos(x);
    x.desk.done("secretary", { id: t2, ...WHY });
    const f = rd(x.dir, "todo.json");
    expect(() => x.desk.taskAdd({ priority: 50, title: "a", todo: t2 })).toThrow();
    expect(() => x.desk.taskAdd({ priority: 50, title: "a", todo: "t99" })).toThrow();
    expect(() => x.desk.taskAdd({ priority: 50, title: " " })).toThrow();
    expect(() => x.desk.taskAdd({ priority: 50, title: "a", due: "明日" })).toThrow();
    expect(() => x.desk.taskAdd({ priority: 50, title: "a", memo: 5 as any })).toThrow();
    expect(rd(x.dir, "todo.json")).toBe(f);
    expect(x.desk.works).toHaveLength(0);
    expect(() => x.desk.taskAdd({ priority: 50, title: "a", todo: t1 })).not.toThrow();
  });
  test("変える：渡した欄だけ。memo は空文字で消す・todo は空文字で外す。済んだ作業は変えられない", () => {
    const x = mk();
    const [t1] = withTodos(x, 1);
    x.desk.taskAdd({ priority: 50, title: "a", memo: "途中", todo: t1, due: "2026-12-01" });
    x.desk.taskUpdate({ id: "s1", title: "新" });
    expect(x.desk.getWork("s1")).toMatchObject({ title: "新", memo: "途中", todo: t1, due: "2026-12-01" });
    x.desk.taskUpdate({ id: "s1", memo: "", todo: "", due: "" });
    expect(x.desk.getWork("s1")?.memo).toBeUndefined();
    expect(x.desk.getWork("s1")?.todo).toBeUndefined();
    expect(x.desk.getWork("s1")?.due).toBeUndefined();
    const f = rd(x.dir, "todo.json");
    expect(() => x.desk.taskUpdate({ id: "s9", title: "x" })).toThrow();
    expect(() => x.desk.taskUpdate({ id: "s1", title: "" })).toThrow();
    expect(rd(x.dir, "todo.json")).toBe(f);
    x.desk.taskDone("s1", "理由");
    expect(() => x.desk.taskUpdate({ id: "s1", title: "x" })).toThrow();
    expect(() => x.desk.taskDone("s1", "別の理由")).toThrow(/もう済んでいる/);
  });
  test("作業の書き込みは TODO の変化の記録を作らず、onChange は {todo:true}", () => {
    const x = mk();
    const c = x.calls.length;
    x.desk.taskAdd({ priority: 50, title: "a" });
    expect(x.desk.changes).toHaveLength(0);
    expect(rd(x.dir, "changes.jsonl")).toBe("");
    expect(x.calls.slice(c)).toEqual([{ todo: true }]);
  });
  test("snapshot の works は、開いているものと 7 日以内に済んだものだけ。taskText は開いているもの（all で済んだものも）", () => {
    const x = mk();
    x.desk.taskAdd({ priority: 50, title: "開いている", memo: "メモ" });
    x.desk.taskAdd({ priority: 50, title: "済んだ" });
    x.desk.taskDone("s2", "理由");
    expect(x.desk.snapshot().works.map((w) => w.id)).toEqual(["s1", "s2"]);
    expect(x.desk.taskText(false)).toContain("開いている");
    expect(x.desk.taskText(false)).not.toContain("済んだ");
    expect(x.desk.taskText(true)).toContain("済んだ");
  });
});

describe("作業の優先度", () => {
  const ids = (d: Desk) => d.snapshot().works.map((w) => w.id);
  test("足すときは優先度が必須：無ければ断り、何も保存しない（番号も進めない）。付ければ足せる", () => {
    const x = mk();
    expect(() => x.desk.taskAdd({ title: "a" } as never)).toThrow(/優先度（priority）は必須/);
    expect(() => x.desk.taskAdd({ title: "a", priority: undefined } as never)).toThrow(/必須/);
    expect(x.desk.works).toHaveLength(0);
    expect(rd(x.dir, "todo.json")).toBe("");
    expect(x.desk.taskAdd({ title: "a", priority: 10 }).id).toBe("s1");
  });
  test("足すとき・変えるときに検査する（0〜100 の整数。null は足すときも変えるときも断る）。断ったら何も保存しない", () => {
    const x = mk();
    for (const priority of [-1, 101, 1.5, "5", NaN, null] as never[]) expect(() => x.desk.taskAdd({ title: "a", priority })).toThrow(/優先度/);
    expect(x.desk.works).toHaveLength(0);
    expect(rd(x.dir, "todo.json")).toBe("");
    const w = x.desk.taskAdd({ title: "a", priority: 0 });
    expect(w.priority).toBe(0); // 0 は有効
    const before = rd(x.dir, "todo.json");
    for (const priority of [-1, 101, 1.5, "5", NaN] as never[]) expect(() => x.desk.taskUpdate({ id: w.id, priority })).toThrow(/優先度/);
    expect(rd(x.dir, "todo.json")).toBe(before);
    x.desk.taskUpdate({ id: w.id, title: "b" });
    expect(x.desk.getWork(w.id)?.priority).toBe(0); // 省けば変えない
    const after = rd(x.dir, "todo.json");
    expect(() => x.desk.taskUpdate({ id: w.id, priority: null as never })).toThrow(/優先度/); // 外せない（足すときと同じ）
    expect(rd(x.dir, "todo.json")).toBe(after);
    expect(x.desk.getWork(w.id)?.priority).toBe(0);
    expect(() => checkPriority(101)).toThrow();
    expect(() => checkPriority(null)).toThrow();
    expect(() => checkPriority(undefined)).toThrow(/必須/);
  });
  test("並びは優先度の高い順。無いものは後ろ。同じなら足した順。済んだものは足した順のまま。画面（snapshot）と task_list は同じ並び", () => {
    const x = mk();
    x.desk.taskAdd({ priority: 50, title: "なし" }); // s1（あとで、古いファイルのように優先度を外す）
    x.desk.taskAdd({ title: "50", priority: 50 }); // s2
    x.desk.taskAdd({ title: "90", priority: 90 }); // s3
    x.desk.taskAdd({ title: "50 後", priority: 50 }); // s4
    x.desk.taskAdd({ title: "0", priority: 0 }); // s5
    x.desk.taskAdd({ title: "済む", priority: 100 }); // s6
    x.desk.taskDone("s6", "理由");
    const j = todoJson(x.dir);
    delete j.works[0].priority;
    writeFileSync(join(x.dir, "todo.json"), JSON.stringify(j));
    const d = x.reopen();
    expect(ids(d).filter((i) => i !== "s6")).toEqual(["s3", "s2", "s4", "s5", "s1"]);
    const text = d.taskText(true);
    expect([...text.matchAll(/\[(s\d)\]/g)].map((m) => m[1]).slice(0, 5)).toEqual(["s3", "s2", "s4", "s5", "s1"]);
    expect(text).toContain("優先度 90");
    expect(["a", "b", "c"].map((id, i) => ({ id, priority: i === 1 ? 5 : undefined })).sort(byWorkPriority).map((w) => w.id)).toEqual(["b", "a", "c"]);
  });
  test("snapshot の works に ok.priority。おかしい値（手で直したファイル）は false で、並べるときは無いものと同じ", () => {
    const x = mk();
    x.desk.taskAdd({ title: "ふつう", priority: 10 });
    x.desk.taskAdd({ priority: 50, title: "なし" });
    const j = todoJson(x.dir);
    delete j.works[1].priority;
    j.works.push({ ...j.works[1], id: "s3", title: "壊れ", priority: 500 });
    j.works.push({ ...j.works[1], id: "s4", title: "文字", priority: "高" });
    j.workSeq = 4;
    writeFileSync(join(x.dir, "todo.json"), JSON.stringify(j));
    const d = x.reopen();
    const ws = d.snapshot().works;
    expect(ws.map((w) => [w.id, w.ok.priority])).toEqual([["s1", true], ["s2", true], ["s3", false], ["s4", false]]);
  });
  test("読み込みで null の優先度を外す。点検（oddTodoNotes）は作業の優先度もログに出す", () => {
    const x = mk();
    x.desk.taskAdd({ title: "a", priority: 10 });
    const j = todoJson(x.dir);
    j.works[0].priority = null;
    writeFileSync(join(x.dir, "todo.json"), JSON.stringify(j));
    expect(x.reopen().getWork("s1")).not.toHaveProperty("priority");
    const w = (priority: unknown) => ({ id: "s9", title: "x", createdAt: "", updatedAt: "", priority }) as never;
    expect(normalizeWorks([w(null)])[0]).not.toHaveProperty("priority");
    expect(oddTodoNotes([], [w(101), w(5), w(undefined)])).toEqual(["作業 s9：優先度がおかしい（101）"]);
  });
});

describe("古い t の番号（resolveRef）", () => {
  const old = () => {
    const x = mk();
    writeFileSync(
      join(x.dir, "todo.json"),
      JSON.stringify({
        seq: 20,
        items: [
          { id: "t5", lane: "sec", title: "秘書の仕事", createdAt: "2026-11-01T00:00:00.000Z", updatedAt: "2026-11-01T00:00:00.000Z" },
          { id: "t6", lane: "user", title: "自分の仕事", createdAt: "2026-11-01T00:00:00.000Z", updatedAt: "2026-11-01T00:00:00.000Z" },
        ],
      }),
    );
    return x.reopen();
  };
  test("今の TODO はそれ。移した作業は oldTodo で引ける。どちらでもなければ null・文字でないものも null", () => {
    const d = old();
    expect(d.resolveRef("t6")).toMatchObject({ kind: "todo", todo: { id: "t6" } });
    expect(d.resolveRef("t5")).toMatchObject({ kind: "work", work: { id: "s1" } });
    expect(d.resolveRef("t77")).toBeNull();
    expect(d.resolveRef(5 as any)).toBeNull();
  });
  test("7 日より前に済んだ TODO（一覧に出ない古いもの）も、resolveRef と詳細（todoDetailMsg）で引ける。画面の詳細（ダイアログ）がそのまま開く", () => {
    const d = old();
    d.done("secretary", { id: "t6", ...WHY });
    d.get("t6")!.doneAt = "2026-01-01T00:00:00.000Z";
    expect(d.snapshot().todos.map((t) => t.id)).not.toContain("t6");
    expect(d.resolveRef("t6")).toMatchObject({ kind: "todo", todo: { id: "t6" } });
    const m = d.todoDetailMsg("t6") as any;
    expect(m.todo).toMatchObject({ id: "t6", title: "自分の仕事" });
    expect(m.movedTo).toBeUndefined();
  });
  test("7 日より前に閉じた TODO も、todoDetail（todo_list の id）に閉じた理由が出て、lookupRefs・checkReply で引ける", () => {
    const x = mk();
    const [t1] = withTodos(x, 1);
    x.desk.chatPost("secretary", { text: "1", todos: [t1] });
    x.desk.done("secretary", { id: t1, summary: "重複", detail: "t9 と同じ" });
    const j = todoJson(x.dir);
    j.items[0].doneAt = new Date(Date.now() - 8 * 86400_000).toISOString();
    writeFileSync(join(x.dir, "todo.json"), JSON.stringify(j));
    const d = x.reopen();
    expect(d.snapshot().todos.map((t) => t.id)).not.toContain(t1); // 画面と一覧からは外れている
    expect(d.todoDetail(t1)).toMatch(/閉じた理由（.*）：重複\nt9 と同じ/);
    expect(d.lookupRefs([t1], 50).todos[t1]).toMatchObject({ id: t1 });
    expect(d.checkReply("m1")).toEqual({ replyTo: "m1", todos: [t1] });
  });
  test("chatText（chat_read）：古い版で消えた t でも、付いたメッセージが残っていれば読める。付いたものがなければ断る", () => {
    const x = mk();
    const [t1, t2] = withTodos(x);
    x.desk.chatPost("secretary", { text: "古い話", todos: [t1] });
    const d = dropOld(x, t1, t2);
    expect(d.chatText({ todo: t1 })).toContain("古い話");
    expect(() => d.chatText({ todo: t2 })).toThrow(t2);
  });
  test("todoDetail：最後の done が最後の reopen より前なら、閉じた理由を出さない（新しい done の行が壊れて読めないとき、前の理由を今の理由にしない）", () => {
    const x = mk();
    const [t1] = withTodos(x, 1);
    x.desk.done("secretary", { id: t1, summary: "前の理由", detail: "A" });
    x.desk.reopen("secretary", { id: t1, ...WHY });
    x.desk.done("secretary", { id: t1, summary: "今の理由", detail: "B" });
    const ls = lines(x.dir, "changes.jsonl");
    writeFileSync(join(x.dir, "changes.jsonl"), [...ls.slice(0, -1), ls.at(-1)!.slice(0, 20)].join("\n") + "\n"); // 最後の done の行が途中で切れた
    const s = x.reopen().todoDetail(t1);
    expect(s).not.toContain("閉じた理由");
    expect(s).not.toContain("前の理由");
  });
  test("todoDetail：changes.jsonl が読めなくても、閉じた理由の行を出さずに本文を返す（ログに残す）", () => {
    const x = mk();
    const [t1] = withTodos(x, 1);
    x.desk.done("secretary", { id: t1, summary: "重複", detail: "t9 と同じ" });
    const base = fileDeskStore(x.dir);
    const logs: string[] = [];
    const d = new Desk({ ...base, loadChanges: (t?: string) => { if (t !== undefined) throw new Error("EBUSY"); return base.loadChanges(t); } }, () => {}, (s) => logs.push(s));
    const s = d.todoDetail(t1);
    expect(s).toContain(`[${t1}]`);
    expect(s).not.toContain("閉じた理由");
    expect(logs.some((l) => l.includes("EBUSY"))).toBe(true);
  });
  test("lookupRefs：受け取った文字列すべてに、works と todos の両方で答える。作業に移った古い t と s は作業、作業に移っていない t は TODO、どちらもない番号・形の違うもの（x1・S3・t05 など）は null。文字列でないものは入れない。max 件まで", () => {
    const d = old();
    d.taskDone("s1", "理由");
    d.getWork("s1")!.doneAt = "2026-01-01T00:00:00.000Z"; // 7 日より前に済んだ作業
    expect(d.snapshot().works.map((w) => w.id)).not.toContain("s1"); // 画面に渡る作業にはない
    d.done("secretary", { id: "t6", ...WHY });
    d.get("t6")!.doneAt = "2026-01-01T00:00:00.000Z"; // 7 日より前に済んだ TODO（作業には移っていない）
    expect(d.snapshot().todos.map((t) => t.id)).not.toContain("t6"); // 画面に渡る TODO にはない
    const { works, todos } = d.lookupRefs(["t5", "s1", "t6", "t77", "s9", "x1", "t5; drop", 7, "t05", "S3", "abc", "t1000000000000000000000", "__proto__"], 50);
    expect(works.t5).toMatchObject({ id: "s1", oldTodo: "t5" });
    expect(works.s1).toMatchObject({ id: "s1" });
    expect(todos.t6).toMatchObject({ id: "t6", title: "自分の仕事" }); // 古い済んだ TODO も引ける
    expect(works.t6).toBeNull();
    expect(todos.t5).toBeNull(); // 作業に移った t は TODO ではない
    expect(todos.s1).toBeNull();
    const keys = ["S3", "__proto__", "abc", "s1", "s9", "t05", "t1000000000000000000000", "t5", "t5; drop", "t6", "t77", "x1"]; // 文字列でない 7 だけ入れない
    expect(Object.keys(works).sort()).toEqual(keys);
    expect(Object.keys(todos).sort()).toEqual(keys);
    // TODO も作業もない番号・形の違う番号は、どちらも null
    for (const k of ["t77", "s9", "x1", "t5; drop", "t05", "S3", "abc", "t1000000000000000000000", "__proto__"]) {
      expect(Object.hasOwn(works, k) && works[k]).toBeNull();
      expect(Object.hasOwn(todos, k) && todos[k]).toBeNull();
    }
    expect(d.lookupRefs("t5", 50)).toEqual({ works: {}, todos: {} });
    const many = d.lookupRefs(Array.from({ length: 80 }, (_, i) => `t${100 + i}`), 50);
    expect(Object.keys(many.works)).toHaveLength(50);
    expect(Object.keys(many.todos)).toHaveLength(50);
    expect(Object.keys(d.lookupRefs(["t1", "t2", "t3"], 2).todos)).toEqual(["t1", "t2"]);
  });
  test("同じ t が TODO にも作業の oldTodo にも当たるとき、resolveRef・lookupRefs は TODO を先にする（works は null）", () => {
    const d = old();
    d.getWork("s1")!.oldTodo = "t6"; // t6 は今の TODO でもあり、作業 s1 の元の番号でもある
    expect(d.resolveRef("t6")).toMatchObject({ kind: "todo", todo: { id: "t6" } });
    const r = d.lookupRefs(["t6"], 50);
    expect(r.todos.t6).toMatchObject({ id: "t6" });
    expect(r.works.t6).toBeNull();
  });
  test("起動の点検（ログ）は、開いている TODO と直近 7 日に済んだ TODO だけ。7 日より前に済んだ区分のおかしい TODO は、毎回の起動で出さない", () => {
    const x = mk();
    const at = (ms: number) => new Date(Date.now() - ms).toISOString();
    const item = (id: string, doneAt?: string) => ({ id, title: id, turn: "bogus", createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z", ...(doneAt ? { doneAt } : {}) });
    writeFileSync(join(x.dir, "todo.json"), JSON.stringify({ version: 2, seq: 5, items: [item("t1"), item("t2", at(86400_000)), item("t3", at(40 * 86400_000))] }));
    const logs: string[] = [];
    new Desk(fileDeskStore(x.dir), () => {}, (s) => logs.push(s));
    const odd = logs.filter((l) => l.includes("区分がおかしい"));
    expect(odd.some((l) => l.includes("t1"))).toBe(true);
    expect(odd.some((l) => l.includes("t2"))).toBe(true);
    expect(odd.some((l) => l.includes("t3"))).toBe(false);
  });
  test("todo_* の道具に作業に移った t を渡すと、移った先を添えて断る。番号 t は新しく使い回さない", () => {
    const d = old();
    expect(() => d.done("secretary", { id: "t5", ...WHY })).toThrow(/s1/);
    expect(() => d.update("secretary", { id: "t5", title: "x", ...WHY })).toThrow(/s1/);
    expect(() => d.taskAdd({ priority: 50, title: "a", todo: "t5" })).toThrow(/s1/);
    expect(d.add("secretary", A).todo.id).toBe("t21");
  });
  test("todoDetailMsg：作業に移った t は todo: null・movedTo・works。agent 向けの記録は出さない", () => {
    const d = old();
    const m = d.todoDetailMsg("t5");
    expect(m).toMatchObject({ id: "t5", todo: null, movedTo: "s1" });
    expect(m.works.map((w) => w.id)).toEqual(["s1"]);
    expect(d.todoDetailMsg("t77")).toMatchObject({ todo: null, works: [], messages: [] });
    const t = d.add("secretary", A).todo;
    d.chatPost("secretary", { text: "付いた", todos: [t.id] });
    const dm = d.todoDetailMsg(t.id);
    expect(dm.todo?.id).toBe(t.id);
    expect(dm.messages.map((x) => x.id)).toEqual(["m1"]);
    expect(dm).not.toHaveProperty("history"); // 変化の履歴は詳細に載せない（変化の一覧が TODO で絞って出す）
  });
  test("todoDetailMsg：済んだ TODO は閉じた理由（closed。最後の done の時刻・要約・説明）を載せる。開いている間は付けない。閉じ直すと新しい理由", () => {
    const x = mk();
    const [t1] = withTodos(x, 1);
    expect(x.desk.todoDetailMsg(t1)).not.toHaveProperty("closed");
    x.desk.done("secretary", { id: t1, summary: "重複", detail: "t9 と同じ" });
    const a = x.desk.todoDetailMsg(t1) as any;
    expect(a.closed).toMatchObject({ summary: "重複", detail: "t9 と同じ" });
    expect(Date.parse(a.closed.ts)).toBeGreaterThan(0);
    x.desk.reopen("secretary", { id: t1, ...WHY });
    expect(x.desk.todoDetailMsg(t1)).not.toHaveProperty("closed");
    x.desk.done("secretary", { id: t1, summary: "移した", detail: "s3 へ" });
    expect((x.desk.todoDetailMsg(t1) as any).closed).toMatchObject({ summary: "移した", detail: "s3 へ" }); // 前の理由ではない
  });
});

describe("チャットの読み出し（chatWindow・chatText・todoChat）", () => {
  const many = (k: number) => {
    const x = mk();
    const [t1, t2] = withTodos(x);
    for (let i = 1; i <= k; i++) x.desk.chatPost(i % 2 ? "secretary" : "user", { text: `本文${i}`, todos: i % 3 ? [t1] : [t2] });
    return { ...x, t1, t2 };
  };
  test("chatWindow：新しい limit 件。before があればそのより前（m と数字の形なら、その ID があるかを問わない）。hasMore。形の違う before は空（最新を返さない）", () => {
    const x = many(10);
    const w = x.desk.chatWindow(undefined, 4);
    expect(w.items.map((m) => m.id)).toEqual(["m7", "m8", "m9", "m10"]);
    expect(w.hasMore).toBe(true);
    const w2 = x.desk.chatWindow("m7", 4);
    expect(w2.items.map((m) => m.id)).toEqual(["m3", "m4", "m5", "m6"]);
    expect(w2.before).toBe("m7");
    expect(x.desk.chatWindow("m3", 4)).toMatchObject({ hasMore: false });
    expect(x.desk.chatWindow("zz", 4)).toEqual({ items: [], hasMore: false, before: "zz" });
    expect(x.desk.chatWindow("m0", 4)).toMatchObject({ items: [], hasMore: false });
    // ない ID（手元の先頭が消えた・番号が抜けた）でも、番号より小さいものを返す：読み足しが止まらない
    const y = many(10);
    y.desk.messages.splice(y.desk.messages.findIndex((m) => m.id === "m6"), 1);
    const gap = y.desk.chatWindow("m6", 3);
    expect(gap.items.map((m) => m.id)).toEqual(["m3", "m4", "m5"]);
    expect(gap.hasMore).toBe(true);
    expect(y.desk.chatWindow("m99", 2).items.map((m) => m.id)).toEqual(["m9", "m10"]);
    // 返事の before は、頼まれたものをそのまま返す（ない ID でも）。before なしの頼み（最初の窓）の返事には付けない
    expect(x.desk.chatWindow("m99", 4).before).toBe("m99");
    expect(x.desk.chatWindow("zz", 4).before).toBe("zz");
    expect(w).not.toHaveProperty("before");
    expect(x.desk.chatWindow("", 4)).not.toHaveProperty("before");
    expect(x.desk.chatWindow(null, 4)).not.toHaveProperty("before");
    expect(x.desk.chatWindow(undefined, "x").items).toHaveLength(10);
  });
  test("todoChat：TODO ごとの関連メッセージ数・最後の m（未読の数はない）", () => {
    const x = many(6);
    const c = x.desk.snapshot().todoChat;
    expect(c[x.t1]).toEqual({ count: 4, last: "m5" });
    expect(c[x.t2]).toEqual({ count: 2, last: "m6" });
  });
  test("chatText：todo で絞る・before・around・limit。ない ID は断る。空は空と分かる", () => {
    const x = many(6);
    expect(x.desk.chatText({ todo: x.t2 })).toContain("本文3");
    expect(x.desk.chatText({ todo: x.t2 })).not.toContain("本文1");
    expect(x.desk.chatText({ before: "m3" })).not.toContain("本文3");
    expect(x.desk.chatText({ limit: 2 })).toContain("これより古いものがある");
    expect(x.desk.chatText({ around: "m3", limit: 3 })).toContain("本文2");
    expect(() => x.desk.chatText({ around: "m99" })).toThrow();
    expect(() => x.desk.chatText({ before: "m99" })).toThrow();
    expect(mk().desk.chatText({})).toBe("（該当するメッセージはない）");
  });
});

describe("読み取り専用（移し・保存の失敗）", () => {
  const readOnlyDesk = () => {
    const x = mk();
    writeFileSync(join(x.dir, "todo.json"), JSON.stringify({ seq: 1, items: [{ id: "t1", lane: "user", title: "題", createdAt: "2026-11-01T00:00:00.000Z", updatedAt: "2026-11-01T00:00:00.000Z" }] }));
    const store = fileDeskStore(x.dir);
    const desk = new Desk({ ...store, backup: () => { throw new Error("控えが作れない"); } }, () => {});
    return { ...x, desk };
  };
  test("控えが作れないと、読み取り専用：TODO・作業・チャット・次の一手のどれも断り、ファイルは変わらない", () => {
    const x = readOnlyDesk();
    const f = rd(x.dir, "todo.json");
    expect(x.desk.readOnly).toBeTruthy();
    expect(x.desk.snapshot().readOnly).toBeTruthy();
    const calls: (() => unknown)[] = [
      () => x.desk.add("secretary", A),
      () => x.desk.update("secretary", { id: "t1", title: "x", ...WHY }),
      () => x.desk.done("secretary", { id: "t1", ...WHY }),
      () => x.desk.taskDone("s1", "理由"),
      () => x.desk.taskAdd({ priority: 50, title: "a" }),
      () => x.desk.chatPost("user", { text: "a" }),
      () => x.desk.setNext("次"),
    ];
    for (const c of calls) expect(c).toThrow(/読み取り専用/);
    expect(rd(x.dir, "todo.json")).toBe(f);
    expect(rd(x.dir, "chat.jsonl")).toBe("");
    expect(rd(x.dir, "changes.jsonl")).toBe("");
    expect(x.desk.todos.map((t) => t.id)).toEqual(["t1"]); // 読むのはできる
  });
  test("読み取り専用の机は、既読の位置のファイルがなくても書かない（位置は手元の最後に合わせるだけ）", () => {
    const dir = join(root, `d${n++}`);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "todo.json"), JSON.stringify({ seq: 1, items: [{ id: "t1", lane: "user", title: "題", createdAt: "2026-11-01T00:00:00.000Z", updatedAt: "2026-11-01T00:00:00.000Z" }] }));
    writeFileSync(join(dir, "chat.jsonl"), ["m1", "m2"].map((id) => JSON.stringify({ k: "msg", id, by: "secretary", ts: "2026-11-01T00:00:00.000Z", text: id, todos: [] })).join(String.fromCharCode(10)) + String.fromCharCode(10));
    const desk = new Desk({ ...fileDeskStore(dir), backup: () => { throw new Error("控えが作れない"); } }, () => {});
    expect(desk.readOnly).toBeTruthy();
    expect(desk.chatRead).toBe("m2");
    expect(existsSync(join(dir, "chat-read.json"))).toBe(false);
  });
  test("保存できる状態に戻して作り直せば、また移せる（失敗の途中で半端に書かない）", () => {
    const x = readOnlyDesk();
    const d = x.reopen();
    expect(d.readOnly).toBeUndefined();
    expect(todoJson(x.dir).version).toBe(2);
    expect(d.resolveRef("t1")).toMatchObject({ kind: "todo" });
  });
});

describe("保存の形", () => {
  test("todo.json は version・seq・workSeq・items・works を持つ。新しい環境は最初から version 2", () => {
    const x = mk();
    expect(existsSync(join(x.dir, "todo.json"))).toBe(false);
    x.desk.add("secretary", A);
    expect(Object.keys(todoJson(x.dir)).sort()).toEqual(["items", "seq", "version", "workSeq", "works"]);
    expect(todoJson(x.dir)).toMatchObject({ version: 2, seq: 1, workSeq: 0, works: [] });
    expect(readdirNames(x.dir).filter((f) => f.startsWith("todo.json.bak"))).toEqual([]);
  });
  test("version 2 の todo.json は、works があっても読み込みで何も書き換えず、控えも作らない（2 回目は何もしない）", () => {
    const x = mk();
    x.desk.add("secretary", A);
    x.desk.taskAdd({ priority: 50, title: "作業" });
    const f = rd(x.dir, "todo.json");
    x.reopen();
    x.reopen();
    expect(rd(x.dir, "todo.json")).toBe(f);
    expect(readdirNames(x.dir).filter((n) => n.includes("bak"))).toEqual([]);
  });
});

import { readdirSync } from "node:fs";
const readdirNames = (d: string) => readdirSync(d);

describe("作業 s はメッセージの付け先にできない", () => {
  const S = { title: "作業", priority: 40 };
  test("checkTags：作業 s は、在る s（開いた・済んだ・TODO に結んだもの）もない s も断る。t は今までどおり（済んだ t も通す）", () => {
    const x = mk();
    const [t1, t2] = withTodos(x);
    const a = x.desk.taskAdd(S).id;
    const b = x.desk.taskAdd({ ...S, todo: t1 }).id;
    x.desk.taskDone(a, "理由");
    for (const s of [a, b, "s91", "s01"]) expect(() => x.desk.checkTags([s])).toThrow(new RegExp(`^作業 s はメッセージに付けられない: ${s}（付け先は TODO の ID（t12）だけ`));
    expect(() => x.desk.checkTags([t1, a])).toThrow(/作業 s はメッセージに付けられない/); // 混ぜても断る
    x.desk.done("secretary", { id: t2, ...WHY });
    expect(x.desk.checkTags([t1, t2])).toEqual([t1, t2]);
    expect(() => x.desk.checkTags(["t99"])).toThrow(/^TODO がない: t99（ID は t12 の形/); // 画面の NO_TODO_RE が見る頭は変えない
    expect(() => x.desk.checkTags([""])).toThrow(/付け先の ID が空（t12 の形で渡す）/);
    expect(() => x.desk.checkTags(["m1"])).toThrow(/TODO がない/);
  });
  test("chatPost・chatTag：s を渡すと断り、何も保存しない（追記も手元の付け先も変わらない）。外す・t への付け直しは通る", () => {
    const x = mk();
    const [t1] = withTodos(x);
    const s1 = x.desk.taskAdd(S).id;
    const before = rd(x.dir, "chat.jsonl");
    expect(() => x.desk.chatPost("secretary", { text: "作業の話", todos: [s1] })).toThrow(/作業 s はメッセージに付けられない/);
    expect(() => x.desk.chatPost("secretary", { text: "混ぜた", todos: [t1, s1] })).toThrow(/作業 s はメッセージに付けられない/);
    expect(x.desk.messages).toHaveLength(0);
    expect(rd(x.dir, "chat.jsonl")).toBe(before);
    const m = x.desk.chatPost("secretary", { text: "t の話", todos: [t1] }).message;
    const mid = rd(x.dir, "chat.jsonl");
    expect(() => x.desk.chatTag("secretary", m.id, [t1, s1])).toThrow(/作業 s はメッセージに付けられない/);
    expect(() => x.desk.chatTag("user", m.id, [s1])).toThrow(/作業 s はメッセージに付けられない/);
    expect(x.desk.getMessage(m.id)!.todos).toEqual([t1]);
    expect(rd(x.dir, "chat.jsonl")).toBe(mid);
    expect(x.desk.chatTag("secretary", m.id, []).todos).toEqual([]);
    expect(x.desk.chatTag("secretary", m.id, [t1]).todos).toEqual([t1]);
  });
  test("ユーザーの送信：詳細の欄の送り元が s なら断り、何も保存しない。引用の元の付け先も写す先は t だけ", () => {
    const x = mk();
    const [t1] = withTodos(x);
    const s1 = x.desk.taskAdd(S).id;
    expect(() => x.desk.chatPost("user", { text: "x", quoteTodo: s1 })).toThrow(/作業 s はメッセージに付けられない/);
    expect(x.desk.messages).toHaveLength(0);
    const q = x.desk.chatPost("secretary", { text: "話", todos: [t1] }).message;
    expect(x.desk.chatPost("user", { text: "返事", replyTo: q.id }).message.todos).toEqual([t1]);
    expect(() => x.desk.checkReply(q.id, [s1])).toThrow(/作業 s はメッセージに付けられない/);
  });
  test("作業に移った古い t：移った先が開いた t に結んであればその t を、なければ作業に付けられないことを示して断る（s を付けるようには言わない）", () => {
    const y = mk();
    writeFileSync(join(y.dir, "todo.json"), JSON.stringify({ seq: 9, items: [{ id: "t5", lane: "sec", title: "秘書の仕事", createdAt: "2026-11-01T00:00:00.000Z", updatedAt: "2026-11-01T00:00:00.000Z" }] }));
    const d = y.reopen();
    expect(() => d.checkTags(["t5"])).toThrow(/作業 s1 に移った.*作業はメッセージに付けられない。付け先なしで書く/);
    expect(() => d.checkTags(["t5"])).not.toThrow(/s1 を付ける/);
    const t = d.add("secretary", A).todo.id;
    d.taskUpdate({ id: "s1", todo: t });
    expect(() => d.checkTags(["t5"])).toThrow(new RegExp(`作業 s1 に移り、TODO ${t} に結んである.*付け先には ${t} を付ける`));
    d.done("secretary", { id: t, ...WHY });
    expect(() => d.checkTags(["t5"])).toThrow(/付け先なしで書く/); // t が済めば、付け先なしで書く
  });
  test("前に付いた s は、読み込みで外す：msg・tag の行に s が残っていても読め、t だけが残る。保存した行は書き換えない。付け直しで s は消える", () => {
    const x = mk();
    const [t1] = withTodos(x);
    const f = join(x.dir, "chat.jsonl");
    const msg = (id: string, todos: unknown) => JSON.stringify({ k: "msg", id, ts: "2026-11-20T00:00:00.000Z", by: "secretary", text: id, todos });
    writeFileSync(f, [msg("m1", ["s1", t1]), msg("m2", ["s2"]), msg("m3", [t1]), JSON.stringify({ k: "tag", ts: "2026-11-20T01:00:00.000Z", msg: "m3", todos: [t1, "s3"], by: "secretary" }), "{壊れた行"].join("\n") + "\n");
    const before = rd(x.dir, "chat.jsonl");
    const d = x.reopen();
    expect(d.messages.map((m) => m.todos)).toEqual([[t1], [], [t1]]);
    expect(d.chatText({})).not.toMatch(/s\d/); // chat_read にも s は出ない
    expect(d.snapshot().todoChat).toEqual({ [t1]: { count: 2, last: "m3" } });
    expect(d.chatTag("secretary", "m2", [t1]).todos).toEqual([t1]);
    expect(rd(x.dir, "chat.jsonl").startsWith(before)).toBe(true); // 前の行はそのまま、追記だけ
    expect(d.chatPost("secretary", { text: "次", todos: [] }).message.id).toBe("m4");
  });
  test("chatText：todo に s を渡すと断る（t は今までどおり。ない t は「TODO がない」）", () => {
    const x = mk();
    const [t1] = withTodos(x);
    const s1 = x.desk.taskAdd(S).id;
    x.desk.chatPost("secretary", { text: "t の話", todos: [t1] });
    x.desk.chatPost("secretary", { text: "別の話", todos: [] });
    for (const s of [s1, "s91"]) expect(() => x.desk.chatText({ todo: s })).toThrow(/^作業 s はメッセージに付けられない/);
    expect(x.desk.chatText({ todo: t1 })).toContain("t の話");
    expect(x.desk.chatText({ todo: t1 })).not.toContain("別の話");
    expect(() => x.desk.chatText({ todo: "t99" })).toThrow(/^TODO がない: t99（ID は t12 の形/);
  });
  test("todoDetailMsg：s を受けて、その作業だけを返す（付いたメッセージは空・記録の枠も使わない）。t は今までどおり", () => {
    const x = mk();
    const [t1] = withTodos(x);
    const s1 = x.desk.taskAdd(S).id;
    const s2 = x.desk.taskAdd({ ...S, todo: t1 }).id;
    x.desk.chatPost("secretary", { text: "t の話", todos: [t1] });
    const d = x.desk.todoDetailMsg(s1);
    expect(d).toMatchObject({ id: s1, todo: null, messages: [] });
    expect(d.works.map((w) => w.id)).toEqual([s1]);
    expect(d).not.toHaveProperty("movedTo");
    expect((x.desk as unknown as { history: Map<string, unknown> }).history.has(s1)).toBe(false); // s の記録は読まず、手元の枠も使わない
    expect(x.desk.todoDetailMsg(t1).works.map((w) => w.id)).toEqual([s2]);
    expect(x.desk.todoDetailMsg(t1).messages.map((m) => m.text)).toEqual(["t の話"]);
    expect(x.desk.todoDetailMsg("s91")).toMatchObject({ todo: null, works: [], messages: [] });
  });
  test("snapshot.todoChat は t の分だけ。taskText に「メッセージ N」は出ない", () => {
    const x = mk();
    const [t1] = withTodos(x);
    const s1 = x.desk.taskAdd(S).id;
    x.desk.chatPost("secretary", { text: "t の話", todos: [t1] });
    expect(x.desk.snapshot().todoChat).toEqual({ [t1]: { count: 1, last: "m1" } });
    expect(x.desk.snapshot().todoChat[s1]).toBeUndefined();
    expect(x.desk.taskText()).not.toContain("メッセージ");
  });
  test("作業の memo の全文（「出す話：」の先頭行を含む）が taskText に出る", () => {
    const x = mk();
    x.desk.taskAdd({ ...S, memo: "出す話：A さんの件を聞く\n進み具合：待ち" });
    expect(x.desk.taskText()).toContain("  出す話：A さんの件を聞く");
  });
});
