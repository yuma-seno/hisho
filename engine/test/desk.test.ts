// 秘書の机（lib/core/desk.ts）の試験（version 4：ノードとチャット）。保存先は os.tmpdir() の下の一時フォルダ（本物のワークスペースには触らない）。時刻は setSystemTime で固定する。
import "./preload.ts";
import { afterAll, afterEach, describe, expect, test, setSystemTime } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileDeskStore } from "../lib/adapters/files/desk-store.ts";
import { Desk } from "../lib/core/desk.ts";
import { audienceOf, byPriority, isDue, isPriority, isWeight, turnLabel, type Todo } from "../lib/core/desk-types.ts";
import { splitOldDue } from "../lib/core/desk-migrate.ts";
import { AT, node, QUOTE, WHY } from "./node-helpers.ts";

// 机の作り方（置き場はファイル）。核の Desk は DeskStore を受け取る
const newDesk = (dir: string, cb: (w: any) => void = () => {}) => new Desk(fileDeskStore(dir), cb);
const root = mkdtempSync(join(tmpdir(), "desk-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
afterEach(() => setSystemTime());
const at = (iso: string) => setSystemTime(new Date(iso));

// ---- 道具 ----
let n = 0;
const fresh = () => {
  const d = join(root, `d${n++}`);
  mkdirSync(d, { recursive: true });
  return d;
};
// 1 つの机。calls は onChange に渡された値。reopen は同じフォルダから作り直した机
function mk(dir = fresh()) {
  const calls: any[] = [];
  const desk = newDesk(dir, (w) => calls.push(w));
  return { dir, desk, calls, reopen: () => newDesk(dir) };
}
const rd = (dir: string, f: string) => (existsSync(join(dir, f)) ? readFileSync(join(dir, f), "utf8") : null);
const readJson = (dir: string, f: string) => JSON.parse(readFileSync(join(dir, f), "utf8"));
const putJson = (dir: string, f: string, v: unknown) => {
  mkdirSync(join(dir, f, ".."), { recursive: true });
  writeFileSync(join(dir, f), typeof v === "string" ? v : JSON.stringify(v));
};
const files = (dir: string, prefix: string) => readdirSync(dir).filter((f) => f.startsWith(prefix));
const todo = (o: Partial<Todo> & { id: string }) => ({ title: "t", createdAt: "2026-11-01T00:00:00.000Z", updatedAt: "2026-11-01T00:00:00.000Z", ...o });
// 机の状態の控え（断った書き込みで何も変わらないことの確かめ用）
const state = (x: ReturnType<typeof mk>) => JSON.stringify({ nodes: x.desk.nodes, seq: x.desk.seq, msgSeq: x.desk.msgSeq, calls: x.calls.length, f: rd(x.dir, "todo.json"), c: rd(x.dir, "chat.jsonl"), ch: rd(x.dir, "changes.jsonl") });
const rejects = (x: ReturnType<typeof mk>, fn: () => unknown, msg?: string | RegExp) => {
  const s = state(x);
  expect(fn).toThrow(msg);
  expect(state(x)).toBe(s);
};
const ticketFile = (dir: string, t: any) => putJson(dir, `tickets/${t.id}.json`, { title: "題", openedBy: "user", createdAt: "2026-11-01T00:00:00.000Z", updatedAt: "2026-11-01T00:00:00.000Z", status: "open", posts: [], ...t });
const post = (by: "user" | "secretary", text: string, ts = "2026-11-01T00:00:00.000Z") => ({ id: `p${Math.random()}`, ts, by, text });
// ノードの変更の道具：足す（元の言葉・場所は QUOTE）・ops を渡して edit する（理由は WHY）
const add = (title: string, o: Record<string, unknown> = {}) => ({ op: "add", title, priority: 50, ...QUOTE, ...o });
const edit = (x: ReturnType<typeof mk>, ops: unknown[], by: "secretary" | "user" = "secretary") => x.desk.edit(by, { ops, ...WHY } as any);
const actionsOf = (dir: string) => rd(dir, "changes.jsonl")!.trim().split("\n").map((l) => JSON.parse(l).action);

// ---- 値の検査 ----
describe("期限・優先度・段の検査", () => {
  test("期限は実在する YYYY-MM-DD だけ", () => {
    for (const ok of ["2026-11-12", "2028-02-29", "2026-12-31"]) expect(isDue(ok)).toBe(true);
    for (const ng of ["2026-02-29", "2026-13-01", "2026-04-31", "2026-1-5", " 2026-11-12", "2026-11-12 ", "今日", "11/12", "2026/11/12", 20261112, null, undefined, ""]) expect(isDue(ng)).toBe(false);
  });
  test("優先度は 0〜100 の整数（0 も値）", () => {
    for (const ok of [0, 1, 50, 100]) expect(isPriority(ok)).toBe(true);
    for (const ng of [-1, 101, 1.5, NaN, Infinity, "5", null, undefined, true]) expect(isPriority(ng)).toBe(false);
  });
  test("重さは light・mid・heavy のどれかだけ（付けなくてよい）", () => {
    for (const ok of ["light", "mid", "heavy"]) expect(isWeight(ok)).toBe(true);
    for (const ng of ["軽", "重い", "", "LIGHT", null, undefined, 0, true, {}]) expect(isWeight(ng)).toBe(false);
  });
  test("区分の名前：無印・今の区分・前の区分と段・おかしい値", () => {
    expect(turnLabel(undefined)).toBe("無印"); // turn を持たないのが無印
    expect(turnLabel("")).toBe("無印");
    expect(turnLabel("waiting")).toBe("待ち");
    expect(turnLabel("you")).toContain("前の区分"); // 前の版の記録は、そのままの名前で出す
    expect(turnLabel("working")).toContain("前の区分");
    expect(turnLabel("now")).toContain("前の段");
    expect(turnLabel("soon")).toContain("前の段");
    expect(turnLabel("zzz")).toContain("zzz");
  });
  test("誰向けの変化か：欄があればそれを使う。欄のない前の版の記録は、sec の中だけが agent、それ以外は human", () => {
    expect(audienceOf({ lane: "sec" })).toBe("agent");
    expect(audienceOf({ lane: "sec", from: "sec" })).toBe("agent");
    expect(audienceOf({ lane: "sec", from: "user" })).toBe("human");
    expect(audienceOf({ lane: "user", from: "sec" })).toBe("human");
    expect(audienceOf({ lane: "user" })).toBe("human");
    expect(audienceOf({ lane: "now" })).toBe("human");
    expect(audienceOf({ lane: "sec", audience: "human" })).toBe("human");
    expect(audienceOf({ lane: "user", audience: "agent" })).toBe("agent");
  });
});

describe("並べ方（byPriority）", () => {
  const t = (id: string, o: Partial<Todo> = {}) => todo({ id, ...o }) as Todo;
  const order = (l: Todo[]) => l.sort(byPriority).map((x) => x.id).join(",");
  test("優先度の高い順。無いものは後ろ。0 は無いものより前", () => {
    expect(order([t("a"), t("b", { priority: 0 }), t("c", { priority: 90 }), t("d", { priority: 10 })])).toBe("c,d,b,a");
  });
  test("同じ優先度なら期限の近い順。期限が無いものは後ろ", () => {
    expect(order([t("a", { priority: 5 }), t("b", { priority: 5, due: "2026-12-01" }), t("c", { priority: 5, due: "2026-11-15" })])).toBe("c,b,a");
  });
  test("同じ優先度・期限なら更新の新しい順", () => {
    expect(order([t("a", { updatedAt: "2026-11-01T00:00:00Z" }), t("b", { updatedAt: "2026-11-03T00:00:00Z" }), t("c", { updatedAt: "2026-11-02T00:00:00Z" })])).toBe("b,c,a");
  });
  test("優先度が期限より先に効く", () => {
    expect(order([t("a", { due: "2026-11-01" }), t("b", { priority: 1, due: "2027-01-01" })])).toBe("b,a");
  });
  test("おかしい優先度・期限は無いものと同じに扱う", () => {
    expect(order([t("b", { priority: "x" as any }), t("a", { priority: 3 })])).toBe("a,b");
    // おかしい優先度は 0 より後ろ（無いものと同じ）
    expect(order([t("x", { priority: 500 as any }), t("y", { priority: 0 })])).toBe("y,x");
    // おかしい期限は、期限なしと同じ（日付のあるほうが先）
    expect(order([t("p", { due: "今日" as any }), t("q", { due: "2030-01-01" })])).toBe("q,p");
  });
});

// ---- 元の言葉の検査 ----
describe("元の言葉（checkQuote）", () => {
  function setup() {
    const x = mk();
    ticketFile(x.dir, { id: 1, posts: [post("user", "これは元の言葉です。\nご確認ください。"), post("secretary", "秘書だけの文です、これは。"), post("user", "はい"), post("user", "ok!")] });
    ticketFile(x.dir, { id: 2, posts: [post("user", "二番目のチケットの依頼文")] });
    return newDesk(x.dir, () => {});
  }
  const k1 = "k1";
  test("ユーザーの書き込みに入っていれば通る（空白・改行の違いは見ない）", () => {
    const d = setup();
    expect(() => d.checkQuote("元の言葉です", k1)).not.toThrow();
    expect(() => d.checkQuote("これは 元の言葉 です。ご確認 ください。", k1)).not.toThrow();
    expect(() => d.checkQuote("これは元の言葉です。\nご確認ください。", k1)).not.toThrow();
  });
  test("見つからなければ断る・秘書の書き込みだけにある言葉も断る", () => {
    const d = setup();
    expect(() => d.checkQuote("言い換えた文です", k1)).toThrow(/見つからない/);
    expect(() => d.checkQuote("秘書だけの文です", k1)).toThrow(/見つからない/);
  });
  test("短い言葉（空白を除いて 4 字未満）は、書き込み 1 件の全文のときだけ通る。4 字からは部分一致", () => {
    const d = setup();
    expect(() => d.checkQuote("はい", k1)).not.toThrow(); // 全文
    expect(() => d.checkQuote("は い", k1)).not.toThrow(); // 空白は見ない
    expect(() => d.checkQuote("ok", k1)).toThrow(); // 「ok!」の一部だけ
    expect(() => d.checkQuote("これは", k1)).toThrow(); // 3 字の一部
    expect(() => d.checkQuote("これは元", k1)).not.toThrow(); // 4 字の一部
    expect(() => d.checkQuote("ご確認", k1)).toThrow();
  });
  test("場所のチケットの拾い方：k27・K27・(k27)・複数", () => {
    const d = setup();
    expect(() => d.checkQuote("二番目のチケット", "K2")).not.toThrow();
    expect(() => d.checkQuote("二番目のチケット", "（k2）の依頼")).not.toThrow();
    expect(() => d.checkQuote("二番目のチケット", "k1 と k2")).not.toThrow(); // どれか 1 つにあればよい
    expect(() => d.checkQuote("元の言葉です", "k1 と k99")).not.toThrow(); // ないチケットは除いて見る
  });
  test("場所のチケットが 1 つも無ければ断る", () => {
    const d = setup();
    expect(() => d.checkQuote("なんでも", "k99")).toThrow(/ない/);
    expect(() => d.checkQuote("なんでも", "m99")).toThrow(/ない/);
  });
  test("チケットでない場所は、言葉を照らさない（パスや URL の k5・k8 はチケットではない）", () => {
    const d = setup();
    for (const link of ["https://example.com/a", "work/k5/design.md", "https://github.com/org/k8-tools", "file_k3.md", "v1.k3", "k3:abc", "mk3"]) expect(() => d.checkQuote("どんな言葉でも", link)).not.toThrow();
  });
  test("空・空白・文字でないものは断る", () => {
    const d = setup();
    for (const [q, l] of [["", "k1"], ["  ", "k1"], ["言葉です", ""], ["言葉です", " "], [undefined, "k1"], ["言葉です", undefined], [5, "k1"], ["言葉です", 5]]) expect(() => d.checkQuote(q, l)).toThrow();
  });
  test("チャットのメッセージ（m12）も場所にできる：ユーザーのメッセージだけ。言葉の照らし方はチケットと同じ", () => {
    const x = mk();
    const u = x.desk.chatPost("user", { text: "ユーザーのメッセージの依頼です" }).message.id;
    const s = x.desk.chatPost("secretary", { text: "秘書のメッセージの返事です", todos: [] }).message.id;
    expect(() => x.desk.checkQuote("メッセージの依頼", u)).not.toThrow();
    expect(() => x.desk.checkQuote("言い換えた依頼", u)).toThrow(/見つからない/);
    expect(() => x.desk.checkQuote("メッセージの返事", s)).toThrow(/秘書のメッセージ/);
    expect(() => x.desk.checkQuote("なんでも", "m99")).toThrow(/ない/);
    expect(() => x.desk.checkQuote("メッセージの依頼", `${u} と m99`)).not.toThrow(); // ないものは除いて見る
    expect(() => x.desk.checkQuote("どんな言葉でも", "https://example.com/m3")).not.toThrow(); // URL の m3 はメッセージではない
  });
});

// ---- ノードの変更（edit） ----
describe("ノードの変更（edit）", () => {
  test("足した中身・記録・onChange・保存（version 4）", () => {
    at("2026-11-23T03:00:00Z");
    const x = mk();
    const r = edit(x, [add("経費精算")]);
    expect(r.added).toEqual([expect.objectContaining({ id: "n1", title: "経費精算" })]);
    const f = readJson(x.dir, "todo.json");
    expect(f.version).toBe(4);
    expect(f.nodes[0]).toMatchObject({ id: "n1", title: "経費精算", quote: QUOTE.quote, link: QUOTE.link, priority: 50 });
    const rows = rd(x.dir, "changes.jsonl")!.trim().split("\n").map((l) => JSON.parse(l));
    expect(rows).toEqual([expect.objectContaining({ by: "secretary", action: "add", todo: "n1", summary: "要約", detail: "詳細" })]);
    expect(x.calls).toEqual([{ todo: true }]);
  });
  test("done・reopen で済みを往復し、記録の action が残る", () => {
    const x = mk();
    edit(x, [add("経費精算")]);
    edit(x, [{ op: "done", id: "n1" }]);
    expect(x.desk.get("n1")!.doneAt).toBeTruthy();
    edit(x, [{ op: "reopen", id: "n1" }]);
    expect(x.desk.get("n1")!.doneAt).toBeUndefined();
    expect(x.reopen().get("n1")!.doneAt).toBeUndefined();
    expect(actionsOf(x.dir)).toEqual(["add", "done", "reopen"]);
  });
  test("中の葉を戻すと外も開いた状態になり、外をもう一度取りやめられる", () => {
    const x = mk();
    edit(x, [add("箱", { ref: "@a" }), add("葉", { in: "@a" })]);
    edit(x, [{ op: "drop", id: "n1" }]);
    edit(x, [{ op: "reopen", id: "n2" }]);
    expect(x.desk.get("n1")!.doneAt).toBeUndefined();
    edit(x, [{ op: "drop", id: "n1" }]);
    expect(x.desk.get("n2")!.dropped).toBe(true);
  });
  test("断る：要約・詳細が空、操作が空、言葉が見つからない、ない ID。何も保存しない", () => {
    const x = mk();
    edit(x, [add("経費精算")]);
    rejects(x, () => x.desk.edit("secretary", { ops: [{ op: "set", id: "n1", title: "変" }], summary: "", detail: "詳細" } as any), /要約/);
    rejects(x, () => x.desk.edit("secretary", { ops: [{ op: "set", id: "n1", title: "変" }], summary: "要約", detail: "  " } as any), /詳細/);
    rejects(x, () => x.desk.edit("secretary", { ops: [], ...WHY } as any), /操作/);
    rejects(x, () => edit(x, [add("別", { quote: "ない言葉", link: "k99" })]), /ない/);
    rejects(x, () => edit(x, [{ op: "set", id: "n9", title: "x" }]));
    expect(x.desk.get("n1")!.title).toBe("経費精算");
  });
  test("読み取り専用（新しい版の形）では、保存を断り、ファイルは変えない", () => {
    const dir = fresh();
    const orig = JSON.stringify({ version: 5, nodes: [] });
    putJson(dir, "todo.json", orig);
    const x = mk(dir);
    expect(x.desk.readOnly).toContain("新しい版");
    expect(x.desk.startupNotes.join("\n")).toContain("version 5");
    expect(() => edit(x, [add("経費精算")])).toThrow(/読み取り専用/);
    expect(() => x.desk.chatPost("user", { text: "a" })).toThrow(/読み取り専用/);
    expect(rd(dir, "todo.json")).toBe(orig);
    expect(readdirSync(dir).filter((f) => f.includes("bak") || f.includes("broken"))).toEqual([]);
  });
  test("形の読めない行は、ノードにせず、書き戻しでも残す", () => {
    const dir = fresh();
    putJson(dir, "todo.json", { version: 4, seq: 1, workSeq: 0, nodes: [node("n1"), null, 5, { title: "IDなし" }] });
    const x = mk(dir);
    expect(x.desk.nodes.map((y) => y.id)).toEqual(["n1"]);
    expect(x.desk.broken).toHaveLength(3);
    edit(x, [add("二つ目")]);
    const items = readJson(dir, "todo.json").nodes;
    expect(items.map((y: any) => y?.id).slice(0, 2)).toEqual(["n1", "n2"]);
    expect(items.slice(-3)).toEqual([null, 5, { title: "IDなし" }]);
  });
  test("保存に失敗したら例外を出し、手元のノードは書く前に戻る", () => {
    const x = mk();
    edit(x, [add("経費精算")]);
    x.calls.length = 0;
    rmSync(x.dir, { recursive: true, force: true }); // 保存先が消えて書けない
    expect(() => edit(x, [{ op: "set", id: "n1", title: "変わる" }])).toThrow();
    expect(x.desk.get("n1")!.title).toBe("経費精算");
    expect(x.calls).toEqual([]);
  });
});

// ---- 読み込みの失敗・壊れたファイル ----
describe("壊れたファイル", () => {
  test("todo.json が壊れた JSON なら、退けて（.broken-）空で起動し、そのまま使える。知らせは控えるだけ", () => {
    const dir = fresh();
    putJson(dir, "todo.json", "{こわれ");
    const x = mk(dir);
    expect(x.desk.nodes).toEqual([]);
    expect(rd(dir, "todo.json")).toBeNull();
    const aside = files(dir, "todo.json.broken-");
    expect(aside).toHaveLength(1);
    expect(rd(dir, aside[0])).toBe("{こわれ");
    expect(x.desk.startupNotes).toHaveLength(1);
    expect(x.calls).toEqual([]); // 机が自分で知らせを送ることはしない
    edit(x, [add("経費精算")]);
    expect(x.desk.get("n1")).toBeDefined();
  });
  test("changes.jsonl の読めない行は、その行だけ飛ばし、ファイルは直さない（TODO で絞って読むときも同じ）", () => {
    const dir = fresh();
    const ch = (id: string, todo: string) => JSON.stringify({ id, ts: "2026-11-01T00:00:00.000Z", by: "secretary", action: "add", todo, title: "t", summary: "s", detail: "d" });
    const body = [ch("c1", "n1"), "{壊れた", ch("c2", "n2"), "これも壊れ"].join("\n") + "\n";
    putJson(dir, "changes.jsonl", body);
    const store = fileDeskStore(dir);
    expect(store.loadChanges().map((c) => c.id)).toEqual(["c1", "c2"]);
    expect(store.loadChanges("n1").map((c) => c.id)).toEqual(["c1"]);
    expect(rd(dir, "changes.jsonl")).toBe(body);
  });
  test("chat.jsonl の読めない行は飛ばし、番号は読めたものの最大から続く", () => {
    const dir = fresh();
    const m = JSON.stringify({ k: "msg", id: "m1", by: "secretary", ts: AT, text: "a", todos: [] });
    putJson(dir, "chat.jsonl", [m, "{壊れた", "{}"].join("\n") + "\n");
    const x = mk(dir);
    expect(x.desk.messages.map((y) => y.id)).toEqual(["m1"]);
    expect(x.desk.startupNotes.some((s) => s.includes("chat.jsonl"))).toBe(true);
    expect(x.desk.chatPost("user", { text: "b" }).message.id).toBe("m2");
  });
});

// ---- 壊れたあとの番号 ----
describe("todo.json が壊れたあとの n の番号", () => {
  const broken = (f: string, line: unknown) => {
    const dir = fresh();
    putJson(dir, "todo.json", "{こわれ");
    putJson(dir, f, JSON.stringify(line) + "\n");
    return mk(dir);
  };
  const msg = (o: Record<string, unknown>) => ({ k: "msg", id: "m1", by: "user", ts: AT, text: "a", todos: [], ...o });
  test("記録・付け先・送り元・回答に残る最大の番号から続ける", () => {
    for (const [f, line] of [
      ["changes.jsonl", { id: "c1", ts: AT, by: "secretary", action: "add", todo: "n7", title: "t", summary: "s", detail: "d" }],
      ["chat.jsonl", msg({ todos: ["n7"] })],
      ["chat.jsonl", msg({ quoteTodo: "n7" })],
      ["chat.jsonl", msg({ answer: { node: "n7", rev: 1 } })],
    ] as const) {
      const x = broken(f, line);
      edit(x, [add("経費精算")]);
      expect(x.desk.nodes.map((n) => n.id)).toEqual(["n8"]);
    }
  });
  test("古い回答は、新しい問いに付かない", () => {
    const x = broken("chat.jsonl", msg({ answer: { node: "n1", rev: 1 } }));
    edit(x, [add("経費精算", { kind: "decide" })]);
    expect(x.desk.answers().map((a) => a.node)).not.toContain(x.desk.nodes[0]!.id);
  });
});

// ---- 読み取り専用と、前の版の記録 ----
describe("書き換えないもの・落ちないもの", () => {
  test("version が整数でない（文字・小数）ときは、移さず読み取り専用", () => {
    for (const v of ["3", 3.5]) {
      const dir = fresh();
      const orig = JSON.stringify({ version: v, items: [todo({ id: "t1" })] });
      putJson(dir, "todo.json", orig);
      expect(mk(dir).desk.readOnly).toBeTruthy();
      expect(rd(dir, "todo.json")).toBe(orig);
    }
  });
  test("読み取り専用の間は、壊れた chat-read.json・チケットを退けない", () => {
    const dir = fresh();
    putJson(dir, "todo.json", { version: 99, nodes: [] });
    putJson(dir, "chat-read.json", '{"pos":"m1"}');
    putJson(dir, "tickets/1.json", '{"broken":true}');
    expect(mk(dir).desk.readOnly).toBeTruthy();
    expect(files(dir, "chat-read.json")).toEqual(["chat-read.json"]);
    expect(rd(dir, "chat-read.json")).toBe('{"pos":"m1"}');
    expect(readdirSync(join(dir, "tickets"))).toEqual(["1.json"]);
  });
  test("新しい版の chat-read.json は、読んでも書き換えない・退けない。秘書に知らせる", () => {
    for (const v of [2, "2"]) {
      const x = mk();
      x.desk.chatPost("secretary", { text: "a", todos: [] });
      x.desk.chatPost("secretary", { text: "b", todos: [] });
      const orig = JSON.stringify({ version: v, id: "m1", extra: "x" });
      putJson(x.dir, "chat-read.json", orig);
      const d = x.reopen();
      expect(d.chatRead).toBe("m1");
      expect(d.markChatRead("m2")).toBe(true); // 手元では進むが、ファイルは書かない
      expect(rd(x.dir, "chat-read.json")).toBe(orig);
      expect(files(x.dir, "chat-read.json")).toEqual(["chat-read.json"]);
      expect(d.startupNotes.some((s) => s.includes("chat-read.json が新しい版"))).toBe(true);
    }
  });
  test("過去のチケット：閉じた順に並び、closedAt がないものは最後で「日時不明」", () => {
    const dir = fresh();
    ticketFile(dir, { id: 1, status: "closed", closedBy: "user", posts: [post("user", "あ")] });
    ticketFile(dir, { id: 2, status: "closed", closedAt: "2026-11-02T00:00:00.000Z", closedBy: "secretary", posts: [post("user", "い")] });
    ticketFile(dir, { id: 3, status: "closed", closedAt: "2026-11-03T00:00:00.000Z", closedBy: "user", posts: [post("user", "う")] });
    const d = mk(dir).desk;
    const list = d.ticketListText(true).split("\n");
    expect(list.map((l) => l.split(" ")[0])).toEqual(["k3", "k2", "k1"]);
    expect(list[2]).toContain("日時不明");
    expect(d.ticketText(d.ticket(1)!)).toContain("日時不明");
  });
});

// ---- チャット ----
describe("チャット", () => {
  test("足す：番号 m1 から。同じ nonce は足さず、同じものを返す（dup）", () => {
    const x = mk();
    const u = x.desk.chatPost("user", { text: "こんにちは", nonce: "k1" });
    expect(u).toMatchObject({ dup: false, message: { id: "m1", by: "user", text: "こんにちは", todos: [] } });
    const again = x.desk.chatPost("user", { text: "こんにちは", nonce: "k1" });
    expect(again).toMatchObject({ dup: true, message: { id: "m1" } });
    expect(x.calls).toEqual([{ chat: "m1" }]);
    expect(x.reopen().getMessage("m1")).toMatchObject({ text: "こんにちは", nonce: "k1" });
  });
  test("秘書は付け先（todos）を必ず渡す。引用（replyTo）はユーザーのメッセージだけ。ない引用は断る", () => {
    const x = mk();
    rejects(x, () => x.desk.chatPost("secretary", { text: "返事" }), /付け先/);
    x.desk.chatPost("user", { text: "依頼です" });
    rejects(x, () => x.desk.chatPost("secretary", { text: "返事", todos: [], replyTo: "m1" }), /引用/);
    rejects(x, () => x.desk.chatPost("user", { text: "x", replyTo: "m99" }), /引用の元/);
    expect(x.desk.chatPost("user", { text: "追記", replyTo: "m1" }).message.replyTo).toBe("m1");
  });
  test("付け先：ノードの ID だけ。ない ID は断る。付け先は全件で置き換える", () => {
    const x = mk();
    edit(x, [add("経費精算")]);
    x.desk.chatPost("secretary", { text: "話", todos: [] });
    rejects(x, () => x.desk.chatTag("secretary", "m1", ["n9"]), /TODO がない/);
    x.desk.chatTag("secretary", "m1", ["n1"]);
    expect(x.reopen().getMessage("m1")!.todos).toEqual(["n1"]);
    x.desk.chatTag("user", "m1", []);
    expect(x.reopen().getMessage("m1")!.todos).toEqual([]);
  });
  test("範囲の付け先：範囲に 1 つでもメッセージが無ければ、1 通も書かずに断る", () => {
    const x = mk();
    edit(x, [add("経費精算")]);
    x.desk.chatPost("secretary", { text: "a", todos: [] });
    x.desk.chatPost("user", { text: "b" });
    rejects(x, () => x.desk.chatTagRange("secretary", "m1", "m5", ["n1"]), /範囲/);
    expect(x.desk.chatTagRange("secretary", "m1", "m2", ["n1"]).added).toEqual(["n1"]);
    expect(x.reopen().messages.map((m) => m.todos)).toEqual([["n1"], ["n1"]]);
  });
  test("既読：進むだけ（戻さない）。ないメッセージは断る。進んだときだけ画面に配る", () => {
    const x = mk();
    x.desk.chatPost("secretary", { text: "a", todos: [] });
    x.desk.chatPost("secretary", { text: "b", todos: [] });
    expect(x.desk.chatRead).toBe("");
    x.calls.length = 0;
    expect(x.desk.markChatRead("m2")).toBe(true);
    expect(x.desk.markChatRead("m1")).toBe(false);
    expect(x.calls).toEqual([{}]);
    rejects(x, () => x.desk.markChatRead("m9"), /メッセージがない/);
    expect(x.reopen().chatRead).toBe("m2");
  });
  test("チャットの窓：新しい順に切り、before より前だけを返す（chatWindow）", () => {
    const x = mk();
    for (let i = 0; i < 3; i++) x.desk.chatPost("user", { text: `話${i}` });
    expect(x.desk.chatWindow(undefined, 2)).toMatchObject({ items: [expect.objectContaining({ text: "話1" }), expect.objectContaining({ text: "話2" })], hasMore: true });
    expect(x.desk.chatWindow("m3", 50).items.map((m) => m.id)).toEqual(["m1", "m2"]);
  });
});

describe("前の版の期限の読み分け（splitOldDue）", () => {
  const C = "2026-11-10T00:00:00Z";
  const T = new Date("2026-11-23T03:00:00Z"); // 日本時間 11/23 12:00
  test("年月日（曜日・時刻つきでも）", () => {
    expect(splitOldDue("2026-12-04（金）", C, T)).toEqual({ due: "2026-12-04", note: "" });
    expect(splitOldDue("2026/12/4", C, T)).toEqual({ due: "2026-12-04", note: "" });
    expect(splitOldDue("2026-12-04 17:00", C, T)).toEqual({ due: "2026-12-04", note: "17:00" });
  });
  test("月日：作った日にいちばん近い年。補足は括弧を外して残す", () => {
    expect(splitOldDue("11/20", C, T).due).toBe("2026-11-20");
    expect(splitOldDue("11月20日", C, T).due).toBe("2026-11-20");
    expect(splitOldDue("1/5", "2026-12-25T00:00:00Z", T).due).toBe("2027-01-05");
    expect(splitOldDue("12/28", "2027-01-03T00:00:00Z", T).due).toBe("2026-12-28");
    expect(splitOldDue("11/11（明日の MTG まで）", "2026-11-05T00:00:00Z", T)).toEqual({ due: "2026-11-11", note: "明日の MTG まで" });
    expect(splitOldDue("12/4 17:00 まで", C, T)).toEqual({ due: "2026-12-04", note: "17:00 まで" });
  });
  test("頭の今日・本日・明日は、日本時間の今日から", () => {
    expect(splitOldDue("今日", C, T)).toEqual({ due: "2026-11-23", note: "" });
    expect(splitOldDue("本日中", C, T)).toEqual({ due: "2026-11-23", note: "" });
    expect(splitOldDue("明日", C, T).due).toBe("2026-11-24");
    expect(splitOldDue("明日の午前", C, T)).toEqual({ due: "2026-11-24", note: "午前" });
    // 協定世界時で 11/23 16:00 は、日本時間では 11/24 の 1 時
    expect(splitOldDue("今日", C, new Date("2026-11-23T16:00:00Z")).due).toBe("2026-11-24");
    expect(splitOldDue("明日", C, new Date("2026-11-23T14:59:00Z")).due).toBe("2026-11-24");
  });
  test("文の途中の「今日」は日付にしない。日付が読めなければ期限なしで、全部が補足", () => {
    expect(splitOldDue("来週の月曜（今日の会議で決める）", C, T)).toEqual({ note: "来週の月曜（今日の会議で決める）" });
    expect(splitOldDue("  未定  ", C, T)).toEqual({ note: "未定" });
    expect(splitOldDue("2026-02-30", C, T)).toEqual({ note: "2026-02-30" }); // 実在しない日
  });
  test("年月日と月日が両方あれば、前にあるほうを日付にする", () => {
    expect(splitOldDue("2026-12-04 または 12/10", C, T).due).toBe("2026-12-04");
    expect(splitOldDue("12/10 または 2026-12-04", C, T).due).toBe("2026-12-10");
  });
});


// ---- チャットの返信の案 ----
describe("返信の案（suggestions）", () => {
  test("chat.jsonl の返信の案は、読むときに文だけを 3 件までにそろえる（手で書き換えた行があっても落ちない）", () => {
    const dir = fresh();
    const line = (id: string, suggestions: unknown) => JSON.stringify({ k: "msg", id, ts: "2026-11-01T00:00:00.000Z", by: "secretary", text: "t", todos: [], suggestions });
    writeFileSync(join(dir, "chat.jsonl"), [line("m1", "文字列"), line("m2", ["a", 5, "", " ", "b", "c", "d"]), line("m3", []), line("m4", ["ok"])].join("\n") + "\n");
    const x = mk(dir);
    expect(x.desk.getMessage("m1")).not.toHaveProperty("suggestions");
    expect(x.desk.getMessage("m2")!.suggestions).toEqual(["a", "b", "c"]);
    expect(x.desk.getMessage("m3")).not.toHaveProperty("suggestions");
    expect(x.desk.getMessage("m4")!.suggestions).toEqual(["ok"]);
  });
  test("返信の案（suggestions）：秘書のメッセージに 0〜3 件だけ付き、保存されて読み直しても残る。空なら欄ごと無い。4 件・空文字・ユーザーのメッセージは断り、何も書かず番号も進めない", () => {
    const x = mk();
    const s = x.desk.chatPost("secretary", { text: "どちらにしますか", todos: [], suggestions: ["A で進める", "B で進める"] }).message;
    expect(s.suggestions).toEqual(["A で進める", "B で進める"]);
    expect(x.desk.chatPost("user", { text: "はい" }).message).not.toHaveProperty("suggestions");
    const z = x.desk.chatPost("secretary", { text: "報告", todos: [], suggestions: [] }).message;
    expect(z).not.toHaveProperty("suggestions");
    const rows = rd(x.dir, "chat.jsonl")!.trim().split("\n").map((l) => JSON.parse(l));
    expect(rows.map((r) => r.suggestions)).toEqual([["A で進める", "B で進める"], undefined, undefined]);
    const y = x.reopen();
    expect(y.getMessage(s.id)!.suggestions).toEqual(["A で進める", "B で進める"]);
    expect(y.getMessage(z.id)).not.toHaveProperty("suggestions");
    const before = state(x);
    const chatBefore = rd(x.dir, "chat.jsonl");
    for (const bad of [["1", "2", "3", "4"], [""], [" "], "はい", [5], null])
      expect(() => x.desk.chatPost("secretary", { text: "x", todos: [], suggestions: bad as any })).toThrow(/返信の案/);
    expect(() => x.desk.chatPost("user", { text: "x", suggestions: ["はい"] })).toThrow(/秘書のメッセージだけ/);
    expect(state(x)).toBe(before);
    expect(rd(x.dir, "chat.jsonl")).toBe(chatBefore);
    expect(x.desk.chatPost("secretary", { text: "次", todos: [] }).message.id).toBe("m4"); // 断っても番号は進めない
  });
});

// ---- 元の言葉（checkQuote）の場所のチケット：壊れたチケットは退ける ----
describe("壊れたチケット", () => {
  test("壊れたチケットのファイルは退けて（.broken-<時刻>）飛ばす。番号でない名前は触らない", () => {
    const dir = fresh();
    ticketFile(dir, { id: 1, posts: [post("user", "ふつうのチケット")] });
    putJson(dir, "tickets/2.json", "{こわれ");
    putJson(dir, "tickets/4.json", { title: "id がない", posts: [] });
    putJson(dir, "tickets/memo.json", { id: 9 });
    putJson(dir, "tickets/3.json.bak", { id: 8 });
    const x = mk(dir);
    expect([...x.desk.tickets.keys()]).toEqual([1]);
    expect(rd(dir, "tickets/2.json")).toBeNull();
    expect(files(join(dir, "tickets"), "2.json.broken-")).toHaveLength(1);
    expect(files(join(dir, "tickets"), "4.json.broken-")).toHaveLength(1);
    expect(rd(dir, "tickets/memo.json")).not.toBeNull();
  });
});

// ---- link に書いたチャットのメッセージに、そのノードを付ける ----
describe("link に書いたメッセージにノードを付ける（edit）", () => {
  // m1・m2 はユーザー、m3 は秘書のメッセージ
  function setup() {
    const x = mk();
    x.desk.chatPost("user", { text: QUOTE.quote });
    x.desk.chatPost("user", { text: "二つ目の依頼" });
    x.desk.chatPost("secretary", { text: "承知しました", todos: [] });
    return x;
  }
  // 読み直した机での付け先（m1・m2・m3 の順）
  const tags = (x: ReturnType<typeof mk>) => x.reopen().messages.map((m) => m.todos);

  test("add：m12 の形でも #/chat/m12 の形でも付く（秘書のメッセージにも）", () => {
    const x = setup();
    const r = edit(x, [add("経費", { link: "m1" }), add("出張", { quote: undefined, link: "#/chat/m2" }), add("備品", { quote: undefined, link: "m3" })]);
    const [a, b, c] = r.added.map((n) => n.id);
    expect(tags(x)).toEqual([[a!], [b!], [c!]]);
    expect(x.desk.messages.map((m) => m.todos)).toEqual([[a!], [b!], [c!]]);
  });

  test("set：今の付け先を残して足し、同じ ID は重ねない", () => {
    const x = setup();
    const [a, b] = edit(x, [add("経費"), add("出張")]).added.map((n) => n.id);
    x.desk.chatTag("secretary", "m1", [a!]);
    edit(x, [{ op: "set", id: b, link: "m1" }]);
    edit(x, [{ op: "set", id: b, link: "m1・#/chat/m1" }]);
    expect(tags(x)[0]).toEqual([a!, b!]);
  });

  test("1 回の呼び出しの中：仮の名前（ref）の有無にかかわらず、それぞれのノードが付く", () => {
    const x = setup();
    const r = edit(x, [add("経費", { link: "m1" }), add("出張", { ref: "@b" }), { op: "set", id: "@b", quote: "", link: "m1・m2" }]);
    const [a, b] = r.added.map((n) => n.id);
    expect(tags(x)).toEqual([[a!, b!], [b!], []]);
  });

  test("ないメッセージの番号は飛ばして保存する（あるメッセージには付ける）", () => {
    const x = setup();
    const r = edit(x, [add("経費", { quote: undefined, link: "m99" }), add("出張", { quote: undefined, link: "m99・m2" })]);
    expect(x.reopen().nodes.map((n) => n.title)).toEqual(["経費", "出張"]);
    expect(tags(x)).toEqual([[], [r.added[1]!.id], []]);
  });

  test("付けたメッセージは、どれも画面に配る", () => {
    const x = setup();
    x.calls.length = 0;
    edit(x, [add("経費", { quote: undefined, link: "m1・m2" })]);
    expect(x.calls.flatMap((c) => (c.chat ? [c.chat] : [])).sort()).toEqual(["m1", "m2"]);
    expect(x.calls.some((c) => c.todo)).toBe(true);
  });

  test("断られた変更は、付け先も残さない", () => {
    const x = setup();
    rejects(x, () => edit(x, [add("経費", { link: "m1" }), { op: "done", id: "n999" }]), /ノードがない/);
  });
});
