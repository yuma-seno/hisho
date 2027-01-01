// 机のチャット・既読・追記の改行補い・付け先（ノードの ID）の試験（lib/core/desk.ts）。保存先は os.tmpdir() の一時フォルダ（本物の secretary/desk/ には触らない）
import { afterAll, describe, expect, test } from "bun:test";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileDeskStore } from "../lib/adapters/files/desk-store.ts";
import { Desk } from "../lib/core/desk.ts";
import { chatNotice } from "../lib/core/chat-notice.ts";

const root = mkdtempSync(join(tmpdir(), "aw-deskchat-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
let n = 0;
const WHY = { summary: "要約", detail: "詳細" };
const AT = "2026-11-01T00:00:00.000Z";

function mk(dir?: string) {
  const d = dir ?? join(root, `d${n++}`);
  mkdirSync(d, { recursive: true });
  const calls: any[] = [];
  return { dir: d, calls, desk: new Desk(fileDeskStore(d), (w) => calls.push(w)), reopen: () => new Desk(fileDeskStore(d), () => {}) };
}
const rd = (dir: string, f: string) => (existsSync(join(dir, f)) ? readFileSync(join(dir, f), "utf8") : "");
const lines = (dir: string, f: string) => rd(dir, f).split("\n").filter(Boolean);
const todoJson = (dir: string) => JSON.parse(rd(dir, "todo.json"));
// ノードを 1 つの変更で k 件足す（AI の葉。優先度つき）。ID は n1・n2…
const withTodos = (x: ReturnType<typeof mk>, k = 2): string[] =>
  x.desk.edit("secretary", { ops: Array.from({ length: k }, (_, i) => ({ op: "add" as const, title: `題${i + 1}`, kind: "ai" as const, priority: 50 })), ...WHY }).added.map((a) => a.id);
// 手で置いたノード（version 4 の形）。t・s の古い番号も、そのまま置ける
const node = (id: string, o: Record<string, unknown> = {}) => ({ id, title: `題${id}`, after: [], priority: 50, kind: "ai", askRev: 1, createdAt: AT, updatedAt: AT, ...o });
const writeNodes = (dir: string, nodes: unknown[], seq = 0) => writeFileSync(join(dir, "todo.json"), JSON.stringify({ version: 4, seq, workSeq: 0, nodes }));
// 消えたノードを作る（今の版は消さない）：todo.json からそのノードを外して、読み直した机を返す
const dropOld = (x: ReturnType<typeof mk>, ...ids: string[]) => {
  const j = todoJson(x.dir);
  j.nodes = j.nodes.filter((t: any) => !ids.includes(t.id));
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
    expect(ls.map((l) => [l.k, l.id, l.by])).toEqual([
      ["msg", "m1", "secretary"],
      ["msg", "m2", "user"],
    ]);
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

  test("checkReply：引用の元と付け先を 1 か所で決める。tags があればそれ（今のノードのものだけ）、なければ元に付いていたもの。消えたノードは、元から写すときだけ通る（引用を渡しても、消えたノードを自由には付けられない）", () => {
    const x = mk();
    const [t1, t2] = withTodos(x);
    x.desk.chatPost("secretary", { text: "1", todos: [t1, t2] });
    const d = dropOld(x, t2);
    expect(d.checkReply("m1")).toEqual({ replyTo: "m1", todos: [t1, t2] });
    expect(d.checkReply(undefined)).toEqual({ todos: undefined });
    expect(d.checkReply(undefined, [t1])).toEqual({ todos: [t1] });
    expect(d.checkReply("m1", [t1])).toEqual({ replyTo: "m1", todos: [t1] }); // 詳細の欄の付け先が先
    expect(() => d.checkReply("m1", [t2])).toThrow(); // 消えたノードを、引用を理由に付けることはできない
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

  test("付け先を重ねて渡しても 1 つにまとめる。ないノードは断る（TODO がない）", () => {
    const x = mk();
    const [t1] = withTodos(x);
    expect(x.desk.chatPost("secretary", { text: "1", todos: [t1, t1] }).message.todos).toEqual([t1]);
    expect(() => x.desk.chatPost("secretary", { text: "x", todos: ["t5"] })).toThrow(/^TODO がない: t5（ID は t12 の形/);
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
    withTodos(x, 1);
    appendFileSync(join(x.dir, "changes.jsonl"), '{"id":"c9","ts":"2026');
    x.reopen().edit("secretary", { ops: [{ op: "add", title: "二つ目", kind: "ai", priority: 50 }], ...WHY });
    const raw = rd(x.dir, "changes.jsonl").split("\n").filter(Boolean);
    expect(raw).toHaveLength(3);
    expect(() => JSON.parse(raw[2])).not.toThrow();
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

  test("ないメッセージ・ない付け先は断り、何も書かない。すでに付いていた ID は、消えていても残せる", () => {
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

  test("付け先の変更は、ノードの変化の記録（changes.jsonl）には出ない（ユーザーに見せる変化ではない）", () => {
    const x = mk();
    const [t1, t2] = withTodos(x);
    const ch = rd(x.dir, "changes.jsonl");
    x.desk.chatPost("secretary", { text: "1", todos: [t1] });
    x.desk.chatTag("secretary", "m1", [t2]);
    expect(rd(x.dir, "changes.jsonl")).toBe(ch);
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
    expect(tags.map((l) => [l.msg, l.todos])).toEqual([
      ["m2", [t3]],
      ["m3", [t2, t3]],
    ]);
    expect(x.reopen().messages.map((m) => m.todos)).toEqual([[t1], [t3], [t2, t3], []]);
  });

  test("範囲：中にないメッセージ（切れた行の番号は数える）・逆の番号・ないノードは断り、1 通も書かない。範囲のどれかに付いている古い ID は残せる", () => {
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

describe("古い番号・ノードの引き方（resolveRef・lookupRefs・todoDetailMsg）", () => {
  test("ノードの ID で引ける。移した作業の古い t（oldTodo）でも引ける。どちらもなければ undefined・文字でないものも undefined", () => {
    const x = mk();
    writeNodes(x.dir, [node("s1", { oldTodo: "t5" }), node("n7")]);
    const d = x.reopen();
    expect(d.resolveRef("n7")).toMatchObject({ id: "n7" });
    expect(d.resolveRef("t5")).toMatchObject({ id: "s1" });
    expect(d.resolveRef("t77")).toBeUndefined();
    expect(d.resolveRef(5 as any)).toBeUndefined();
  });
  test("lookupRefs：受け取った ID それぞれに、ノードか null で答える。文字でないものは入れない。max 件まで", () => {
    const x = mk();
    const [t1] = withTodos(x, 1);
    const r = x.desk.lookupRefs([t1, "t99", 7, "t5; drop"], 50);
    expect(Object.keys(r.nodes)).toEqual([t1, "t99", "t5; drop"]);
    expect(r.nodes[t1]).toMatchObject({ id: t1 });
    expect(r.nodes.t99).toBeNull();
    expect(r.nodes["t5; drop"]).toBeNull();
    expect(Object.keys(x.desk.lookupRefs([t1, "t99"], 1).nodes)).toEqual([t1]);
    expect(x.desk.lookupRefs("t5", 50)).toEqual({ nodes: {} });
  });
  test("todoDetailMsg：ノードと、付いたメッセージを返す。ないものは node: null・messages は空。agent 向けの記録は載せない", () => {
    const x = mk();
    const [t1] = withTodos(x);
    x.desk.chatPost("secretary", { text: "付いた", todos: [t1] });
    const dm = x.desk.todoDetailMsg(t1);
    expect(dm.node?.id).toBe(t1);
    expect(dm.messages.map((m) => m.id)).toEqual(["m1"]);
    expect(dm).not.toHaveProperty("history");
    expect(x.desk.todoDetailMsg("t99")).toMatchObject({ node: null, messages: [] });
  });
  test("chatText（chat_read）：ノードがなくなっても、付いたメッセージが残っていれば読める。付いたものがなければ断る", () => {
    const x = mk();
    const [t1, t2] = withTodos(x);
    x.desk.chatPost("secretary", { text: "古い話", todos: [t1] });
    const d = dropOld(x, t1, t2);
    expect(d.chatText({ todo: t1 })).toContain("古い話");
    expect(() => d.chatText({ todo: t2 })).toThrow(t2);
  });
});

describe("ノードの ID はどれでも付け先になる（n・t・s）", () => {
  test("checkTags：n・t・s のどれも今のノードなら通す。ないものは「TODO がない」で断る（空・配列でないものも断る）", () => {
    const x = mk();
    writeNodes(x.dir, [node("t5"), node("s1"), node("n7")]);
    const d = x.reopen();
    expect(d.checkTags(["t5", "s1", "n7"])).toEqual(["t5", "s1", "n7"]);
    expect(() => d.checkTags(["s91"])).toThrow(/^TODO がない: s91（ID は t12 の形/);
    expect(() => d.checkTags(["t99"])).toThrow(/^TODO がない: t99（ID は t12 の形/); // 画面の NO_TODO_RE が見る頭は変えない
    expect(() => d.checkTags([""])).toThrow(/付け先の ID が空（n1・t12・s3 の形で渡す）/);
    expect(() => d.checkTags(["m1"])).toThrow(/TODO がない/);
    expect(() => d.checkTags("t5")).toThrow(/配列で渡す/);
  });
  test("chatPost・chatTag：s・n の付け先を受ける。外すのも付け直すのも通る", () => {
    const x = mk();
    writeNodes(x.dir, [node("t5"), node("s1")]);
    const d = x.reopen();
    const m = d.chatPost("secretary", { text: "作業の話", todos: ["s1"] }).message;
    expect(m.todos).toEqual(["s1"]);
    expect(d.chatTag("secretary", m.id, ["t5", "s1"]).todos).toEqual(["t5", "s1"]);
    expect(d.chatTag("secretary", m.id, []).todos).toEqual([]);
    expect(() => d.chatTag("secretary", m.id, ["s91"])).toThrow(/TODO がない/);
  });
  test("chatText・todoDetailMsg：s を付け先として読める（t と同じ）", () => {
    const x = mk();
    writeNodes(x.dir, [node("t5"), node("s1")]);
    const d = x.reopen();
    d.chatPost("secretary", { text: "s の話", todos: ["s1"] });
    d.chatPost("secretary", { text: "別の話", todos: ["t5"] });
    expect(d.chatText({ todo: "s1" })).toContain("s の話");
    expect(d.chatText({ todo: "s1" })).not.toContain("別の話");
    expect(d.todoDetailMsg("s1")).toMatchObject({ node: { id: "s1" } });
    expect(d.todoDetailMsg("s1").messages.map((m) => m.text)).toEqual(["s の話"]);
  });
  test("nodeRead：メモの全文（「出す話：」の先頭行を含む）を返す", () => {
    const x = mk();
    writeNodes(x.dir, [node("s1", { memo: "出す話：A さんの件を聞く\n進み具合：待ち" })]);
    expect(x.reopen().nodeRead("s1")).toContain("出す話：A さんの件を聞く\n進み具合：待ち");
  });
  test("snapshot.todoChat は、付いたノードごとに件数と最後の m。付いていないノードは載らない", () => {
    const x = mk();
    const [t1, t2] = withTodos(x);
    x.desk.chatPost("secretary", { text: "t の話", todos: [t1] });
    const s = x.desk.snapshot().todoChat;
    expect(s).toEqual({ [t1]: { count: 1, last: "m1" } });
    expect(s[t2]).toBeUndefined();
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
    y.desk.messages.splice(
      y.desk.messages.findIndex((m) => m.id === "m6"),
      1,
    );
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
  test("todoChat：ノードごとの関連メッセージ数・最後の m（未読の数はない）", () => {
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
  test("読み取り専用の机は、ノード・チャット・既読の位置を変えない（読むのはできる）", () => {
    const x = mk();
    const [t1] = withTodos(x, 1);
    const f = rd(x.dir, "todo.json");
    const ch = rd(x.dir, "changes.jsonl");
    x.desk.readOnly = "試験";
    expect(x.desk.snapshot().readOnly).toBeTruthy();
    const calls: (() => unknown)[] = [
      () => x.desk.edit("secretary", { ops: [{ op: "add", title: "a", kind: "ai", priority: 50 }], ...WHY }),
      () => x.desk.chatPost("user", { text: "a" }),
      () => x.desk.markChatRead("m1"),
    ];
    for (const c of calls) expect(c).toThrow(/読み取り専用/);
    expect(rd(x.dir, "todo.json")).toBe(f);
    expect(rd(x.dir, "chat.jsonl")).toBe("");
    expect(rd(x.dir, "changes.jsonl")).toBe(ch);
    expect(x.desk.nodes.map((n) => n.id)).toEqual([t1]); // 読むのはできる
  });
  test("控えが作れないと、読み取り専用：ノード・チャットはどれも断り、ファイルは変わらない。直れば移す", () => {
    const x = mk();
    writeFileSync(join(x.dir, "todo.json"), JSON.stringify({ seq: 1, items: [{ id: "t1", lane: "user", title: "題", createdAt: AT, updatedAt: AT }] }));
    const store = fileDeskStore(x.dir);
    const desk = new Desk({ ...store, backup: () => {
      throw new Error("控えが作れない");
    } }, () => {});
    const f = rd(x.dir, "todo.json");
    expect(desk.readOnly).toBeTruthy();
    expect(desk.snapshot().readOnly).toBeTruthy();
    expect(() => desk.edit("secretary", { ops: [{ op: "add", title: "a", kind: "ai", priority: 1 }], ...WHY })).toThrow(/読み取り専用/);
    expect(() => desk.chatPost("user", { text: "a" })).toThrow(/読み取り専用/);
    expect(rd(x.dir, "todo.json")).toBe(f);
    expect(rd(x.dir, "chat.jsonl")).toBe("");
    const d = x.reopen();
    expect(d.readOnly).toBeUndefined();
    expect(todoJson(x.dir).version).toBe(4);
    expect(d.resolveRef("t1")).toMatchObject({ id: "t1" });
  });
  test("読み取り専用の机は、既読の位置のファイルがなくても書かない（位置は手元の最後に合わせるだけ）", () => {
    const dir = join(root, `d${n++}`);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "todo.json"), JSON.stringify({ seq: 1, items: [{ id: "t1", lane: "user", title: "題", createdAt: AT, updatedAt: AT }] }));
    writeFileSync(join(dir, "chat.jsonl"), ["m1", "m2"].map((id) => JSON.stringify({ k: "msg", id, by: "secretary", ts: AT, text: id, todos: [] })).join(String.fromCharCode(10)) + String.fromCharCode(10));
    const desk = new Desk({ ...fileDeskStore(dir), backup: () => {
      throw new Error("控えが作れない");
    } }, () => {});
    expect(desk.readOnly).toBeTruthy();
    expect(desk.chatRead).toBe("m2");
    expect(existsSync(join(dir, "chat-read.json"))).toBe(false);
  });
});

describe("保存の形", () => {
  test("todo.json は version・seq・workSeq・nodes を持つ。新しい環境は最初から version 4。控えは作らない", () => {
    const x = mk();
    expect(existsSync(join(x.dir, "todo.json"))).toBe(false);
    x.desk.edit("secretary", { ops: [{ op: "add", title: "a", kind: "ai", priority: 50 }], ...WHY });
    expect(Object.keys(todoJson(x.dir)).sort()).toEqual(["nodes", "seq", "version", "workSeq"]);
    expect(todoJson(x.dir)).toMatchObject({ version: 4, workSeq: 0 });
    expect(readdirSync(x.dir).filter((f) => f.startsWith("todo.json.bak"))).toEqual([]);
  });
  test("version 4 の todo.json は、読み込みで何も書き換えず、控えも作らない（2 回目は何もしない）", () => {
    const x = mk();
    x.desk.edit("secretary", { ops: [{ op: "add", title: "作業", kind: "ai", priority: 50 }], ...WHY });
    const f = rd(x.dir, "todo.json");
    x.reopen();
    x.reopen();
    expect(rd(x.dir, "todo.json")).toBe(f);
    expect(readdirSync(x.dir).filter((n) => n.includes("bak"))).toEqual([]);
  });
});
