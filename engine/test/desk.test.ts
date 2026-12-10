// 秘書の机（lib/core/desk.ts：TODO とチケットの決まり）の試験。作りを直す前に、今の動きを守る。
// 保存先は os.tmpdir() の下の一時フォルダ（本物のワークスペースの secretary/desk/ には触らない）。時刻は bun:test の setSystemTime で固定する。
import { afterAll, afterEach, describe, expect, test, setSystemTime } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileDeskStore } from "../lib/adapters/files/desk-store.ts";
import { checkDue, checkWeight, Desk } from "../lib/core/desk.ts";
import { audienceOf, byPriority, isDue, isPriority, isWeight, turnLabel, type Todo } from "../lib/core/desk-types.ts";
import { splitOldDue } from "../lib/core/desk-migrate.ts";

// 机の作り方（置き場はファイル）。核の Desk は DeskStore を受け取る
const newDesk = (dir: string, cb: (w: any) => void) => new Desk(fileDeskStore(dir), cb);
const root = mkdtempSync(join(tmpdir(), "aw-desk-test-"));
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
  return { dir, desk, calls, reopen: () => newDesk(dir, () => {}) };
}
const rd = (dir: string, f: string) => (existsSync(join(dir, f)) ? readFileSync(join(dir, f), "utf8") : null);
const readJson = (dir: string, f: string) => JSON.parse(readFileSync(join(dir, f), "utf8"));
const putJson = (dir: string, f: string, v: unknown) => {
  mkdirSync(join(dir, f, ".."), { recursive: true });
  writeFileSync(join(dir, f), typeof v === "string" ? v : JSON.stringify(v));
};
const files = (dir: string, prefix: string) => readdirSync(dir).filter((f) => f.startsWith(prefix));
const WHY = { summary: "要約", detail: "詳細" };
const A = { priority: 50, title: "題名", quote: "元の言葉", link: "https://example.com/x", ...WHY }; // 無印（turn を付けない）がふつう
const todo = (o: Partial<Todo> & { id: string }) => ({ title: "t", createdAt: "2026-11-01T00:00:00.000Z", updatedAt: "2026-11-01T00:00:00.000Z", ...o });
// 机の状態の控え（断った書き込みで何も変わらないことの確かめ用）
const state = (x: ReturnType<typeof mk>) => JSON.stringify({ todos: x.desk.todos, seq: x.desk.seq, ch: x.desk.changes.length, calls: x.calls.length, f: rd(x.dir, "todo.json"), c: rd(x.dir, "changes.jsonl") });
const rejects = (x: ReturnType<typeof mk>, fn: () => unknown, msg?: string | RegExp) => {
  const s = state(x);
  expect(fn).toThrow(msg);
  expect(state(x)).toBe(s);
};
const ticketFile = (dir: string, t: any) => putJson(dir, `tickets/${t.id}.json`, { title: "題", openedBy: "user", createdAt: "2026-11-01T00:00:00.000Z", updatedAt: "2026-11-01T00:00:00.000Z", status: "open", posts: [], ...t });
const post = (by: "user" | "secretary", text: string, ts = "2026-11-01T00:00:00.000Z") => ({ id: `p${Math.random()}`, ts, by, text });

// ---- 値の検査 ----
describe("期限・優先度・段の検査", () => {
  test("期限は実在する YYYY-MM-DD だけ", () => {
    for (const ok of ["2026-11-12", "2028-02-29", "2026-12-31"]) expect(isDue(ok)).toBe(true);
    for (const ng of ["2026-02-29", "2026-13-01", "2026-04-31", "2026-1-5", " 2026-11-12", "2026-11-12 ", "今日", "11/12", "2026/11/12", 20261112, null, undefined, ""]) expect(isDue(ng)).toBe(false);
    expect(() => checkDue("2026-02-30")).toThrow();
    expect(() => checkDue("2026-02-28")).not.toThrow();
  });
  test("優先度は 0〜100 の整数（0 も値）", () => {
    for (const ok of [0, 1, 50, 100]) expect(isPriority(ok)).toBe(true);
    for (const ng of [-1, 101, 1.5, NaN, Infinity, "5", null, undefined, true]) expect(isPriority(ng)).toBe(false);
  });
  test("重さは light・mid・heavy のどれかだけ（付けなくてよい）", () => {
    for (const ok of ["light", "mid", "heavy"]) expect(isWeight(ok)).toBe(true);
    for (const ng of ["軽", "重い", "", "LIGHT", null, undefined, 0, true, {}]) expect(isWeight(ng)).toBe(false);
    expect(() => checkWeight("light")).not.toThrow();
    expect(() => checkWeight("tiny")).toThrow(/重さ/); // 断りの文に、渡した値と選べる値が入る
    expect(() => checkWeight("tiny")).toThrow(/light/);
  });
  test("区分の名前：無印・今の区分・前の区分と段・おかしい値", () => {
    expect(turnLabel(undefined)).toBe("無印"); // turn を持たないのが無印
    expect(turnLabel("")).toBe("無印");
    expect(turnLabel("waiting")).toBe("人待ち");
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

// ---- TODO の追加 ----
describe("TODO の追加", () => {
  test("足した中身・ID・変化の記録・onChange・保存", () => {
    at("2026-11-23T03:00:00Z");
    const x = mk();
    const r = x.desk.add("secretary", { ...A, title: "  題名  ", quote: " 元の言葉 ", link: " https://example.com/x ", priority: 0, due: "2026-12-01", body: "本文" });
    expect(r.todo).toMatchObject({ id: "t1", title: "題名", priority: 0, due: "2026-12-01", body: "本文", quote: "元の言葉", link: "https://example.com/x", createdAt: "2026-11-23T03:00:00.000Z", updatedAt: "2026-11-23T03:00:00.000Z" });
    expect("turn" in r.todo).toBe(false); // 足すときに turn を渡さなければ無印
    expect(x.desk.add("user", { ...A }).todo.id).toBe("t2");
    expect(r.change).toMatchObject({ by: "secretary", action: "add", todo: "t1", title: "題名", summary: "要約", detail: "詳細", audience: "human" });
    // 足したときの diff は後だけ。priority 0 も入る（turn は無いので入らない）
    expect(r.change.diff!.map((d) => d.field).sort()).toEqual(["body", "due", "link", "priority", "quote", "title"]);
    expect(r.change.diff!.find((d) => d.field === "priority")).toEqual({ field: "priority", after: "0" });
    expect(x.calls).toEqual([{ todo: true }, { todo: true }]);
    expect(readJson(x.dir, "todo.json").items.map((i: any) => i.id)).toEqual(["t1", "t2"]);
    expect(readJson(x.dir, "todo.json").seq).toBe(2);
    expect(rd(x.dir, "changes.jsonl")!.trim().split("\n")).toHaveLength(2);
  });
  test("省いた欄は持たない", () => {
    const t = mk().desk.add("secretary", A).todo;
    expect("due" in t || "body" in t || "ticket" in t || "lane" in t || "pj" in t).toBe(false);
    const u = mk().desk.add("secretary", { ...A, due: "", body: "", pj: "" }).todo;
    expect("due" in u || "body" in u || "pj" in u).toBe(false);
  });
  test("PJ：前後の空白は落とし、中の空白は 1 つにまとめる。diff に pj が入る", () => {
    const x = mk();
    const r = x.desk.add("secretary", { ...A, pj: "  経費  精算 " });
    expect(r.todo.pj).toBe("経費 精算");
    expect(r.change.diff!.find((d) => d.field === "pj")).toEqual({ field: "pj", after: "経費 精算" });
    expect(x.reopen().get("t1")!.pj).toBe("経費 精算");
    expect(mk().desk.add("secretary", { ...A, pj: "あ".repeat(20) }).todo.pj).toHaveLength(20); // 上限ちょうどは通る
  });
  test("新しい記録の audience はいつも human（人待ちでも）", () => {
    const x = mk();
    expect(x.desk.add("secretary", { ...A }).change.audience).toBe("human");
    expect(x.desk.add("secretary", { ...A, turn: "waiting" }).change.audience).toBe("human");
  });
  test("区分は 2 つ（無印と waiting）。ticket 欄は渡しても持たない", () => {
    const x = mk();
    expect("turn" in x.desk.add("secretary", { ...A }).todo).toBe(false);
    const w = x.desk.add("secretary", { ...A, turn: "waiting" });
    expect(w.todo.turn).toBe("waiting");
    expect(w.change).toMatchObject({ turn: "waiting" });
    expect(w.change.diff).toEqual([{ field: "turn", after: "waiting" }, { field: "title", after: "題名" }, { field: "priority", after: "50" }, { field: "quote", after: "元の言葉" }, { field: "link", after: "https://example.com/x" }]);
    expect("ticket" in x.desk.add("secretary", { ...A, ticket: 1 } as any).todo).toBe(false);
  });
  test("mirror：あるユーザーのメッセージの ID なら記録に残る。ない・秘書のメッセージ・文字でないものは断る", () => {
    const x = mk();
    const u = x.desk.chatPost("user", { text: "ユーザーの言葉" }).message.id;
    const s = x.desk.chatPost("secretary", { text: "秘書の言葉", todos: [] }).message.id;
    expect(x.desk.add("secretary", { ...A, mirror: u }).change.mirror).toBe(u);
    rejects(x, () => x.desk.add("secretary", { ...A, mirror: s }), /ユーザーのメッセージだけ/);
    rejects(x, () => x.desk.add("secretary", { ...A, mirror: "m99" }), /mirror/);
    rejects(x, () => x.desk.add("secretary", { ...A, mirror: 5 as any }), /mirror/);
    expect(x.desk.update("secretary", { id: "t1", title: "別", ...WHY, mirror: u }).change.mirror).toBe(u);
    expect(() => x.desk.done("secretary", { id: "t1", ...WHY, mirror: s })).toThrow();
  });

  const bad: [string, any][] = [
    ["区分が前の段 now", { turn: "now" }],
    ["区分が前の段 sec", { turn: "sec" }],
    ["区分が前の版 you", { turn: "you" }],
    ["区分が前の版 working", { turn: "working" }],
    ["題名が空", { title: "" }],
    ["題名が空白だけ", { title: "  \n " }],
    ["元の言葉が空", { quote: "" }],
    ["元の言葉が空白だけ", { quote: "   " }],
    ["元の場所が空", { link: "" }],
    ["元の場所が空白だけ", { link: " " }],
    ["優先度が範囲外（-1）", { priority: -1 }],
    ["優先度が範囲外（101）", { priority: 101 }],
    ["優先度が整数でない", { priority: 1.5 }],
    ["優先度が文字", { priority: "5" }],
    ["優先度が null", { priority: null }],
    ["優先度が無い（足すときは必須）", { priority: undefined }],
    ["期限が「今日」", { due: "今日" }],
    ["期限が存在しない日", { due: "2026-02-30" }],
    ["期限に曜日付き", { due: "2026-11-12（木）" }],
    ["本文が空白だけ", { body: "  \n" }],
    ["PJ が文字でない", { pj: 5 }],
    ["PJ が長すぎる", { pj: "あ".repeat(21) }],
    ["元の場所がないチケット", { link: "k99" }],
    ["元の場所が秘書のメッセージ", { link: "m1" }],
    ["要約が空", { summary: "" }],
    ["要約が空白だけ", { summary: "  " }],
    ["詳細が空", { detail: "" }],
    ["詳細が無い", { detail: undefined }],
  ];
  test.each(bad)("断る：%s（何も保存しない）", (_n, over) => {
    const x = mk();
    x.desk.add("secretary", A); // 状態が変わらないことを見るため、1 件ある状態から
    rejects(x, () => x.desk.add("secretary", { ...A, ...over }));
    expect(x.desk.seq).toBe(1); // 番号も進めない
  });
  test("断ったあとも、次の ID は詰まる（t2）", () => {
    const x = mk();
    expect(() => x.desk.add("secretary", { ...A, title: "" })).toThrow();
    expect(x.desk.add("secretary", A).todo.id).toBe("t1");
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
  test("add でも効く：言葉が見つからなければ断り、何も保存しない", () => {
    const x = mk();
    ticketFile(x.dir, { id: 1, posts: [post("user", "ユーザーの依頼の文です")] });
    const d = newDesk(x.dir, () => {});
    expect(() => d.add("secretary", { ...A, quote: "ちがう文章です", link: "k1" })).toThrow();
    expect(d.todos).toHaveLength(0);
    expect(d.add("secretary", { ...A, quote: "依頼の文", link: "k1" }).todo.id).toBe("t1");
  });
});

// ---- TODO の更新 ----
describe("TODO の更新", () => {
  const setup = () => {
    at("2026-11-23T00:00:00Z");
    const x = mk();
    x.desk.add("secretary", { ...A, priority: 50, due: "2026-12-01", body: "本文" });
    x.calls.length = 0;
    return x;
  };
  test("渡した欄だけ変わる。更新時刻が進み、変化の記録と diff に前後が残る", () => {
    const x = setup();
    at("2026-11-24T00:00:00Z");
    const r = x.desk.update("secretary", { id: "t1", title: " 新題名 ", priority: 80, ...WHY });
    expect(r.todo).toMatchObject({ title: "新題名", priority: 80, due: "2026-12-01", body: "本文", createdAt: "2026-11-23T00:00:00.000Z", updatedAt: "2026-11-24T00:00:00.000Z" });
    expect(r.change.diff).toEqual([{ field: "title", before: "題名", after: "新題名" }, { field: "priority", before: "50", after: "80" }]);
    expect(r.change.action).toBe("update");
    expect(r.change.from).toBeUndefined();
    expect(x.calls).toEqual([{ todo: true }]);
    expect(x.reopen().get("t1")!.title).toBe("新題名");
  });
  test("人待ちを付けると from が付き、diff に turn の前後が残る。外す（空文字）と無印に戻る。変えなければ from は付かない", () => {
    const x = setup();
    expect(x.desk.update("secretary", { id: "t1", title: "別", ...WHY }).change.from).toBeUndefined();
    const r = x.desk.update("secretary", { id: "t1", turn: "waiting", ...WHY });
    expect(r.change).toMatchObject({ turn: "waiting", audience: "human" });
    expect(r.change.from).toBeUndefined(); // 無印から人待ちへ（前の値が無い）
    expect(r.change.diff).toEqual([{ field: "turn", before: undefined, after: "waiting" }]);
    const off = x.desk.update("secretary", { id: "t1", turn: "", ...WHY });
    expect(off.change).toMatchObject({ from: "waiting" });
    expect("turn" in off.change).toBe(false); // 無印は turn を持たない
    expect(off.change.diff).toEqual([{ field: "turn", before: "waiting", after: undefined }]);
    expect("turn" in off.todo).toBe(false);
    expect(off.change.diff).toHaveLength(1);
  });
  test("優先度は外せない（null を断り、何も変えない）。期限と本文は空文字で消す。優先度 0 は値", () => {
    const x = setup();
    const before = rd(x.dir, "todo.json");
    rejects(x, () => x.desk.update("secretary", { id: "t1", priority: null as never, due: "", ...WHY }), /優先度/);
    expect(rd(x.dir, "todo.json")).toBe(before);
    expect(x.desk.get("t1")?.priority).toBeDefined();
    const t = x.desk.update("secretary", { id: "t1", due: "", body: "", ...WHY }).todo;
    expect("due" in t || "body" in t).toBe(false);
    expect(x.desk.update("secretary", { id: "t1", priority: 0, ...WHY }).todo.priority).toBe(0);
    expect(x.desk.update("secretary", { id: "t1", priority: 0, ...WHY }).change.diff).toEqual([]); // 変わらない欄は diff に出ない
  });
  test("PJ：付け替え・空文字で消す。前後とも diff に残り、pj が変わるだけなら区分の from は付かない", () => {
    const x = setup();
    const a = x.desk.update("secretary", { id: "t1", pj: " 採用 ", ...WHY });
    expect(a.todo.pj).toBe("採用");
    expect(a.change.diff).toEqual([{ field: "pj", before: undefined, after: "採用" }]);
    const b = x.desk.update("secretary", { id: "t1", pj: "経費精算", ...WHY });
    expect(b.change.diff).toEqual([{ field: "pj", before: "採用", after: "経費精算" }]);
    expect(b.change.from).toBeUndefined();
    const c = x.desk.update("secretary", { id: "t1", pj: "", ...WHY });
    expect("pj" in c.todo).toBe(false);
    expect(c.change.diff).toEqual([{ field: "pj", before: "経費精算", after: undefined }]);
    expect(x.reopen().get("t1")!.pj).toBeUndefined();
  });
  test("元の言葉・場所は直せる（変えたあとの組を確かめる）", () => {
    const x = setup();
    expect(x.desk.update("secretary", { id: "t1", quote: " 新しい言葉 ", ...WHY }).todo.quote).toBe("新しい言葉");
    expect(x.desk.update("secretary", { id: "t1", link: " https://b.example/ ", ...WHY }).todo.link).toBe("https://b.example/");
    rejects(x, () => x.desk.update("secretary", { id: "t1", quote: "", ...WHY }));
    rejects(x, () => x.desk.update("secretary", { id: "t1", link: "  ", ...WHY }));
    // 場所をチケットにしたら、いまの言葉がそのチケットのユーザーの書き込みに入っていること
    ticketFile(x.dir, { id: 7, posts: [post("user", "新しい言葉を含む依頼です")] });
    const d = newDesk(x.dir, () => {});
    expect(() => d.update("secretary", { id: "t1", link: "k7", ...WHY })).not.toThrow();
    expect(() => d.update("secretary", { id: "t1", quote: "どこにもない言葉", ...WHY })).toThrow(/見つからない/);
    expect(d.get("t1")!.quote).toBe("新しい言葉");
  });
  test("前の TODO（元の言葉・場所が無い）：渡さなければ確かめない。片方だけ渡すと、もう片方も要る", () => {
    const dir = fresh();
    putJson(dir, "todo.json", { version: 3, seq: 1, items: [todo({ id: "t1" })] });
    const x = mk(dir);
    expect(() => x.desk.update("secretary", { id: "t1", title: "直す", ...WHY })).not.toThrow();
    rejects(x, () => x.desk.update("secretary", { id: "t1", link: "https://a/", ...WHY }));
    expect(() => x.desk.update("secretary", { id: "t1", quote: "言葉", link: "https://a/", ...WHY })).not.toThrow();
  });

  const bad: [string, any][] = [
    ["区分が不正", { turn: "now" }],
    ["区分が前の版", { turn: "working" }],
    ["題名が空", { title: "" }],
    ["題名が空白だけ", { title: " " }],
    ["優先度が範囲外", { priority: 101 }],
    ["優先度が負", { priority: -1 }],
    ["優先度が小数", { priority: 0.5 }],
    ["優先度が文字", { priority: "高" }],
    ["優先度が null（外せない）", { priority: null }],
    ["重さが 3 種の外", { weight: "tiny" }],
    ["重さが字（値ではない）", { weight: "重" }],
    ["重さが null", { weight: null }],
    ["期限が日付でない", { due: "明日" }],
    ["期限が存在しない日", { due: "2026-06-31" }],
    ["本文が空白だけ", { body: "   " }],
    ["PJ が文字でない", { pj: 5 }],
    ["PJ が長すぎる", { pj: "あ".repeat(21) }],
    ["元の場所がないチケット", { link: "k99" }],
    ["要約が空", { summary: "" }],
    ["詳細が空白だけ", { detail: " " }],
  ];
  test.each(bad)("断る：%s（何も変えず、保存せず、記録しない）", (_n, over) => {
    const x = setup();
    rejects(x, () => x.desk.update("secretary", { id: "t1", ...WHY, ...over }));
  });
  test("ない ID・済んだ TODO は断る", () => {
    const x = setup();
    rejects(x, () => x.desk.update("secretary", { id: "t99", title: "a", ...WHY }), /TODO がない/);
    x.desk.done("secretary", { id: "t1", ...WHY });
    rejects(x, () => x.desk.update("secretary", { id: "t1", title: "a", ...WHY }), /済んだ/);
  });
  test("一部が不正なら、ほかの欄も変えない", () => {
    const x = setup();
    rejects(x, () => x.desk.update("secretary", { id: "t1", title: "変える", due: "2026-02-30", ...WHY }));
    expect(x.desk.get("t1")!.title).toBe("題名");
  });
});

// ---- 重さ（軽・中・重） ----
describe("重さ（weight）：秘書が付ける欄。付けなくてもよく、並びは変えない", () => {
  test("足すときに付けられる。付けなければ欄ごと無い（前の版の TODO と同じ形）", () => {
    const x = mk();
    expect(x.desk.add("secretary", { ...A, weight: "heavy" }).todo).toMatchObject({ weight: "heavy" });
    expect("weight" in x.desk.add("secretary", A).todo).toBe(false);
    expect(() => x.desk.add("secretary", { ...A, weight: "" as any })).toThrow(/重さ/); // 空文字は「付けない」ではない（欄を省く）
  });
  test("付けても並びは変わらない（優先度 → 期限 → 更新の順のまま）", () => {
    at("2026-11-23T00:00:00Z");
    const x = mk();
    x.desk.add("secretary", { ...A, title: "a", priority: 10 });
    at("2026-11-23T00:01:00Z");
    x.desk.add("secretary", { ...A, title: "b", priority: 90, weight: "light" });
    expect(x.desk.todos.sort(byPriority).map((t) => t.title)).toEqual(["b", "a"]);
  });
  test("変化の記録の diff に載る（足したときは後だけ、変えたときは前後）", () => {
    const x = mk();
    const r = x.desk.add("secretary", { ...A, weight: "mid" });
    expect(r.change.diff!.find((d) => d.field === "weight")).toEqual({ field: "weight", after: "mid" });
    const u = x.desk.update("secretary", { id: r.todo.id, weight: "light", ...WHY });
    expect(u.change.diff).toEqual([{ field: "weight", before: "mid", after: "light" }]);
    expect(x.desk.update("secretary", { id: r.todo.id, weight: "light", ...WHY }).change.diff).toEqual([]); // 変わらない欄は diff に出ない
  });
  test("保存され、作り直した机が同じ値を読む。読めない値は消さずに残す（札で「おかしい」と出す）", () => {
    const x = mk();
    x.desk.add("secretary", { ...A, weight: "heavy" });
    expect(x.reopen().get("t1")!.weight).toBe("heavy");
    const dir = fresh();
    putJson(dir, "todo.json", { version: 3, seq: 1, items: [todo({ id: "t1", weight: "huge" as any })] });
    const y = mk(dir);
    expect(y.desk.get("t1")!.weight).toBe("huge"); // 落とさない・書き換えない
  });
});

describe("済み・消す", () => {
  test("done：済みにして、誰が・いつを残す。二重・ない ID・理由なしは断る", () => {
    at("2026-11-23T00:00:00Z");
    const x = mk();
    x.desk.add("secretary", A);
    x.desk.add("secretary", A);
    x.calls.length = 0;
    at("2026-11-24T00:00:00Z");
    const r = x.desk.done("user", { id: "t1", ...WHY });
    expect(r.todo).toMatchObject({ doneAt: "2026-11-24T00:00:00.000Z", doneBy: "user", updatedAt: "2026-11-24T00:00:00.000Z" });
    expect(r.change).toMatchObject({ action: "done", todo: "t1", by: "user" });
    expect(x.calls).toEqual([{ todo: true }]);
    expect(x.reopen().get("t1")!.doneBy).toBe("user");
    rejects(x, () => x.desk.done("secretary", { id: "t1", ...WHY }), /済んでいる/);
    rejects(x, () => x.desk.done("secretary", { id: "t9", ...WHY }), /TODO がない/);
    rejects(x, () => x.desk.done("secretary", { id: "t2", summary: "", detail: "d" }));
    rejects(x, () => x.desk.done("secretary", { id: "t2", summary: "s", detail: " " }));
    expect(x.desk.get("t2")!.doneAt).toBeUndefined();
  });
  test("reopen：済みを開きに戻す。doneAt・doneBy が消え、区分は済む前のまま。記録（reopen）が残り、保存される。7 日より前に済んだものも戻せる", () => {
    at("2026-11-01T00:00:00Z");
    const x = mk();
    x.desk.add("secretary", { ...A, turn: "waiting" });
    x.desk.add("secretary", A);
    x.desk.done("secretary", { id: "t1", ...WHY });
    expect(x.desk.snapshot().todos.map((t) => t.id)).toEqual(["t2", "t1"]);
    at("2026-11-24T00:00:00Z"); // 7 日より前に済んだ（画面に出なくなっている）
    expect(x.desk.snapshot().todos.map((t) => t.id)).toEqual(["t2"]);
    x.calls.length = 0;
    const r = x.desk.reopen("user", { id: "t1", ...WHY });
    expect(r.todo.doneAt).toBeUndefined();
    expect(r.todo.doneBy).toBeUndefined();
    expect(r.todo).toMatchObject({ turn: "waiting", updatedAt: "2026-11-24T00:00:00.000Z" });
    expect(r.change).toMatchObject({ action: "reopen", todo: "t1", by: "user", turn: "waiting" });
    expect(x.desk.changes.at(-1)!.id).toBe(r.change.id);
    expect(x.calls).toEqual([{ todo: true }]);
    expect(x.desk.snapshot().todos.map((t) => t.id).sort()).toEqual(["t1", "t2"]);
    const back = x.reopen().get("t1")!;
    expect(back.doneAt).toBeUndefined();
    expect(back.turn).toBe("waiting");
    expect(rd(x.dir, "changes.jsonl")).toContain('"action":"reopen"');
    x.desk.done("secretary", { id: "t1", ...WHY }); // 戻したあとは、また済んだにできる
    expect(x.desk.get("t1")!.doneAt).toBeDefined();
  });
  test("reopen：済んでいない・ない ID・理由なし・読み取り専用は断り、何も保存しない", () => {
    const x = mk();
    x.desk.add("secretary", A);
    x.desk.add("secretary", A);
    x.desk.done("secretary", { id: "t2", ...WHY });
    rejects(x, () => x.desk.reopen("user", { id: "t1", ...WHY }), /済んでいない/);
    rejects(x, () => x.desk.reopen("user", { id: "t9", ...WHY }), /TODO がない/);
    rejects(x, () => x.desk.reopen("user", { id: "t2", summary: "", detail: "d" }));
    rejects(x, () => x.desk.reopen("user", { id: "t2", summary: "s", detail: " " }));
    rejects(x, () => x.desk.reopen("user", { id: "t2", ...WHY, mirror: "m9" }));
    x.desk.readOnly = "試験";
    rejects(x, () => x.desk.reopen("user", { id: "t2", ...WHY }), /読み取り専用/);
    expect(x.desk.get("t2")!.doneAt).toBeDefined();
  });
  test("reopen：変化の一覧に reopen の札で出る", () => {
    const x = mk();
    x.desk.add("secretary", A);
    x.desk.done("secretary", { id: "t1", ...WHY });
    x.desk.reopen("secretary", { id: "t1", ...WHY });
    const row = x.desk.snapshot().changes.find((r: any) => r.todo === "t1")!;
    expect(row.kinds).toContain("reopen");
  });
  test("済んだ TODO は、何日たっても消えない（保存し直しても・読み直しても残る）。画面には直近 7 日だけ渡る", () => {
    at("2026-11-01T00:00:00Z");
    const x = mk();
    x.desk.add("secretary", A);
    x.desk.add("secretary", A);
    x.desk.done("secretary", { id: "t1", ...WHY });
    at("2026-11-02T00:00:00Z");
    x.desk.done("secretary", { id: "t2", ...WHY });
    at("2027-03-01T00:00:00Z"); // t1 は 120 日・t2 は 119 日
    x.desk.add("secretary", A);
    expect(x.desk.todos.map((t) => t.id)).toEqual(["t1", "t2", "t3"]);
    expect(readJson(x.dir, "todo.json").items.map((i: any) => i.id)).toEqual(["t1", "t2", "t3"]);
    expect(x.reopen().todos.map((t) => t.id)).toEqual(["t1", "t2", "t3"]);
    expect(x.desk.snapshot().todos.map((t) => t.id)).toEqual(["t3"]); // 画面に渡すのは、開いているものと直近 7 日に済んだものだけ
    expect(x.desk.todoDetail("t1")).toContain("t1"); // 秘書は、古い済んだ TODO も id を渡して読める
  });
  test("済んだものは直近 7 日だけ画面（snapshot）と todo_list に出る（ちょうど 7 日は出ない）", () => {
    at("2026-11-01T00:00:00Z");
    const x = mk();
    x.desk.add("secretary", A);
    x.desk.done("secretary", { id: "t1", ...WHY });
    at("2026-11-08T00:00:00Z");
    expect(x.desk.snapshot().todos).toHaveLength(0);
    expect(x.desk.todoText(true)).not.toContain("[t1]");
    at("2026-11-07T23:59:59Z");
    expect(x.desk.snapshot().todos).toHaveLength(1);
    expect(x.desk.todoText(true)).toContain("[t1]");
    expect(x.desk.todoText(false)).not.toContain("[t1]"); // 済んだものは withDone のときだけ
  });
});

describe("todo_list の文（todoText・todoDetail）", () => {
  test("段ごとに、優先度の順で並べる。済んだものは入れない。本文は出さない", () => {
    const x = mk();
    x.desk.add("secretary", { ...A, title: "低", priority: 1, body: "秘密の本文" });
    x.desk.add("secretary", { ...A, title: "高", priority: 90 });
    x.desk.add("secretary", { ...A, title: "秘書の", priority: 0, lane: "sec" });
    x.desk.add("secretary", { ...A, title: "済み" });
    x.desk.done("secretary", { id: "t4", ...WHY });
    const s = x.desk.todoText();
    expect(s.indexOf("高")).toBeLessThan(s.indexOf("低"));
    expect(s.indexOf("低")).toBeLessThan(s.indexOf("秘書の"));
    expect(s).not.toContain("済み");
    expect(s).not.toContain("秘密の本文");
  });
  test("1 件の中身：本文と元の言葉が出る。ない ID は断る", () => {
    const x = mk();
    x.desk.add("secretary", { ...A, body: "本文だよ", quote: "引いた言葉" });
    const s = x.desk.todoDetail("t1");
    expect(s).toContain("本文だよ");
    expect(s).toContain("引いた言葉");
    expect(() => x.desk.todoDetail("t9")).toThrow(/TODO がない/);
  });
  test("PJ は一覧の 1 行にも 1 件の中身にも出る。付けていないものには出さない。読めない値は値ごと「おかしい」と出す", () => {
    const dir = fresh();
    putJson(dir, "todo.json", { version: 2, seq: 3, items: [todo({ id: "t1", priority: 10, pj: "経費精算" }), todo({ id: "t2", priority: 10 }), todo({ id: "t3", priority: 10, pj: 5 as never })] });
    const x = mk(dir);
    const line = (id: string) => x.desk.todoText().split("\n").find((l) => l.includes(`[${id}]`))!;
    expect(line("t1")).toContain("PJ：経費精算");
    expect(line("t2")).not.toContain("PJ");
    expect(line("t3")).toContain("PJ がおかしい（5）");
    expect(x.desk.todoDetail("t1")).toContain("PJ：経費精算");
    expect(x.desk.todoDetail("t2")).not.toContain("PJ");
  });
  test("画面に渡す形：読めない PJ（文字でない・長すぎる）は ok.pj が false。無いもの・空文字は読める（空は読み込みで消す）", () => {
    const dir = fresh();
    putJson(dir, "todo.json", { version: 2, seq: 4, items: [todo({ id: "t1" }), todo({ id: "t2", pj: "採用" }), todo({ id: "t3", pj: 5 as never }), todo({ id: "t4", pj: "あ".repeat(21) }), todo({ id: "t5", pj: "" })] });
    const snap = mk(dir).desk.snapshot().todos;
    expect(Object.fromEntries(snap.map((t) => [t.id, t.ok.pj]))).toEqual({ t1: true, t2: true, t3: false, t4: false, t5: true });
    expect("pj" in snap.find((t) => t.id === "t5")!).toBe(false);
  });
  test("区分の値が読めないときは、人待ちと言わずに「区分がおかしい」と出す（一覧・詳細）", () => {
    const x = mk();
    x.desk.add("secretary", { ...A, title: "おかしな区分" });
    (x.desk.todos[0] as any).turn = "bogus"; // 手で直した todo.json のような、読めない値
    const line = x.desk.todoText().split("\n").find((l) => l.includes("[t1]"))!;
    expect(line).toContain("区分がおかしい（bogus）");
    expect(line).not.toContain("人待ち");
    expect(x.desk.todoDetail("t1")).toContain("区分がおかしい（bogus）");
  });
});

// ---- 次の一手 ----
describe("次の一手（setNext）", () => {
  test("空白を 1 つにまとめて書く。記録は残さず、onChange と保存はする", () => {
    at("2026-11-23T00:00:00Z");
    const x = mk();
    expect(x.desk.setNext("  あ   い\tう  ")).toEqual({ text: "あ い う", at: "2026-11-23T00:00:00.000Z" });
    expect(x.calls).toEqual([{ todo: true }]);
    expect(x.desk.changes).toHaveLength(0);
    expect(readJson(x.dir, "todo.json").next.text).toBe("あ い う");
    expect(x.reopen().next?.text).toBe("あ い う");
    expect(x.desk.todoText()).toContain("あ い う");
  });
  test("空文字で消す。消したことも保存される", () => {
    const x = mk();
    x.desk.setNext("a");
    expect(x.desk.setNext("")).toBeUndefined();
    expect(x.desk.next).toBeUndefined();
    expect("next" in readJson(x.dir, "todo.json")).toBe(false);
    expect(x.reopen().next).toBeUndefined();
  });
  test("120 字まで。それを超える・空白だけ・文字でない・改行は断る", () => {
    const x = mk();
    x.desk.setNext("あ".repeat(120));
    expect(x.desk.next!.text).toHaveLength(120);
    const before = JSON.stringify(x.desk.next);
    for (const bad of ["あ".repeat(121), "   ", 5, null, undefined, "a\nb", "a\rb", "a b", "a\u0085b", "a\vb", "a\fb"]) expect(() => x.desk.setNext(bad)).toThrow();
    expect(JSON.stringify(x.desk.next)).toBe(before);
    // 空白をまとめた長さで数える
    expect(() => x.desk.setNext("a" + " ".repeat(200) + "b")).not.toThrow();
  });
  test("読み込むときも空白をまとめる。空・文字でないものは無いものにする", () => {
    const dir = fresh();
    putJson(dir, "todo.json", { next: { text: "x    y", at: "2026-11-01T00:00:00Z" }, items: [] });
    expect(mk(dir).desk.next).toEqual({ text: "x y", at: "2026-11-01T00:00:00Z" });
    for (const nx of [{ text: "   ", at: "a" }, { text: 5 }, "文字", null]) {
      const d = fresh();
      putJson(d, "todo.json", { next: nx, items: [] });
      expect(mk(d).desk.next).toBeUndefined();
    }
  });
});

// ---- 前の版の移行（詳しくは desk-migrate.test.ts。ここは load の受け口だけ） ----
describe("前の版（version なし）の読み込み：移しは load の最初に 1 回だけ", () => {
  const OLD = { seq: 6, items: [todo({ id: "t1", lane: "now" as any, turn: undefined }), todo({ id: "t2", lane: "soon" as any, turn: undefined }), todo({ id: "t3", lane: "wait" as any, turn: undefined }), todo({ id: "t4", lane: "sec" as any, turn: undefined }), todo({ id: "t5", lane: "user" as any, turn: undefined })] };
  test("user 系は TODO（無印）、sec 系は作業に移し、version 3 で書き戻す。移す前の todo.json を bak-v1-to-v3- に控える", () => {
    const dir = fresh();
    const orig = JSON.stringify(OLD);
    putJson(dir, "todo.json", orig);
    const x = mk(dir);
    expect(x.desk.todos.map((t) => [t.id, t.turn])).toEqual([["t1", undefined], ["t2", undefined], ["t5", undefined]]);
    expect(x.desk.works.map((w) => w.oldTodo)).toEqual(["t3", "t4"]);
    const saved = readJson(dir, "todo.json");
    expect(saved).toMatchObject({ version: 3, seq: 6, workSeq: 2 });
    expect(saved.items.map((t: any) => t.lane)).toEqual([undefined, undefined, undefined]);
    expect(saved.items.map((t: any) => t.turn)).toEqual([undefined, undefined, undefined]);
    expect(saved.works.map((w: any) => w.id)).toEqual(["s1", "s2"]);
    const bak = files(dir, "todo.json.bak-v1-to-v3-");
    expect(bak).toHaveLength(1);
    expect(readFileSync(join(dir, bak[0]), "utf8")).toBe(orig);
    // 移しただけ：変化の記録は残さない
    expect(x.desk.changes).toHaveLength(0);
    expect(rd(dir, "changes.jsonl")).toBeNull();
    expect(x.calls).toEqual([]);
  });
  test("2 回目の読み込みでは、何もしない（控えを作り足さず、todo.json も変わらない）", () => {
    const dir = fresh();
    putJson(dir, "todo.json", OLD);
    mk(dir);
    const once = rd(dir, "todo.json");
    mk(dir);
    expect(files(dir, "todo.json.bak-v1-to-v3-")).toHaveLength(1);
    expect(rd(dir, "todo.json")).toBe(once);
  });
  test("新しい環境（todo.json がない）は最初から version 3。控えは作らない", () => {
    const dir = fresh();
    const x = mk(dir);
    x.desk.add("secretary", A);
    expect(readJson(dir, "todo.json")).toMatchObject({ version: 3, workSeq: 0 });
    expect(files(dir, "todo.json.bak")).toHaveLength(0);
  });
  test("想定外の段（zzz）は移さず、形の読めない行として残す", () => {
    const dir = fresh();
    putJson(dir, "todo.json", { items: [todo({ id: "t1", lane: "zzz" as any, turn: undefined, title: "変な段" })] });
    const x = mk(dir);
    expect(x.desk.todos).toHaveLength(0);
    expect(x.desk.broken).toHaveLength(1);
    expect(readJson(dir, "todo.json").items[0]).toMatchObject({ id: "t1", lane: "zzz" });
  });
  test("移した TODO は、更新時刻などをそのまま持つ", () => {
    const dir = fresh();
    putJson(dir, "todo.json", OLD);
    expect(mk(dir).desk.get("t1")).toMatchObject({ title: "t", updatedAt: "2026-11-01T00:00:00.000Z" });
  });
  test("控えが作れなければ、読み取り専用：全部の保存を断り、todo.json は変わらない（fixDues の保存も）", () => {
    const dir = fresh();
    const orig = JSON.stringify({ seq: 1, items: [todo({ id: "t1", lane: "user" as any, turn: undefined, due: "今日" as any })] });
    putJson(dir, "todo.json", orig);
    const store = fileDeskStore(dir);
    store.backup = () => {
      throw new Error("disk full");
    };
    const d = new Desk(store, () => {});
    expect(d.readOnly).toBeTruthy();
    expect(() => d.add("secretary", A)).toThrow(/読み取り専用/);
    expect(() => d.setNext("a")).toThrow(/読み取り専用/);
    expect(() => d.chatPost("user", { text: "a" })).toThrow(/読み取り専用/);
    expect(() => d.taskAdd({ priority: 50, title: "a" })).toThrow(/読み取り専用/);
    expect(rd(dir, "todo.json")).toBe(orig);
    expect(rd(dir, "changes.jsonl")).toBeNull();
    expect(rd(dir, "chat.jsonl")).toBeNull();
  });
  test("移した結果が保存できなければ、読み取り専用（元の todo.json は残る）", () => {
    const dir = fresh();
    const orig = JSON.stringify(OLD);
    putJson(dir, "todo.json", orig);
    const store = fileDeskStore(dir);
    store.saveTodos = () => {
      throw new Error("readonly fs");
    };
    const d = new Desk(store, () => {});
    expect(d.readOnly).toBeTruthy();
    expect(() => d.add("secretary", A)).toThrow(/読み取り専用/);
    expect(rd(dir, "todo.json")).toBe(orig);
  });
});

describe("前の版の変化の記録の読み出し（changes.jsonl は書き換えない）", () => {
  const line = (o: any) => JSON.stringify({ id: "c" + Math.random(), ts: "2026-11-01T00:00:00Z", by: "secretary", action: "update", todo: "t1", title: "t", summary: "s", detail: "d", ...o });
  test("audience が無い記録は、前の段のままで決め、turn に読み替える（wait は waiting、user・sec は無印）", () => {
    const dir = fresh();
    const L = [line({ id: "c1", lane: "wait" }), line({ id: "c2", lane: "sec" }), line({ id: "c3", lane: "sec", from: "now" }), line({ id: "c4", lane: "now" }), line({ id: "c5", lane: "sec", from: "wait" }), line({ id: "c6", lane: "user", audience: "agent" })];
    putJson(dir, "changes.jsonl", L.join("\n") + "\n");
    const c = Object.fromEntries(mk(dir).desk.changes.map((x) => [x.id, x]));
    expect(c.c1).toMatchObject({ turn: "waiting", audience: "human" }); // 前の wait は、いまの sec ではないとして human
    expect(c.c2).toMatchObject({ audience: "agent" });
    expect(c.c2.turn).toBeUndefined(); // 前の sec は無印
    expect(c.c3).toMatchObject({ audience: "human", from: "now" });
    expect(c.c4).toMatchObject({ turn: "now", audience: "human" }); // now は読み替えない（前の段のまま名前を出す）
    expect(c.c5).toMatchObject({ from: "waiting", audience: "human" }); // 前の wait（人待ち）から無印へ
    expect(c.c5.turn).toBeUndefined();
    expect(c.c6).toMatchObject({ audience: "agent" }); // 書いてある欄はそのまま（前の版の you）
    expect(c.c1.lane).toBeUndefined();
    expect(rd(dir, "changes.jsonl")).toBe(L.join("\n") + "\n");
  });
  test("diff の段の欄は turn に、前後の値も読み替える（now は残す）。段以外の欄の値は直さない", () => {
    const dir = fresh();
    putJson(dir, "changes.jsonl", line({ id: "c1", lane: "sec", from: "now", diff: [{ field: "lane", before: "now", after: "wait" }, { field: "title", before: "wait", after: "x" }] }) + "\n");
    expect(mk(dir).desk.changes[0].diff).toEqual([{ field: "turn", before: "now", after: "waiting" }, { field: "title", before: "wait", after: "x" }]);
  });
  test("読めない行・空行は飛ばす", () => {
    const dir = fresh();
    putJson(dir, "changes.jsonl", `${line({ id: "c1", lane: "user" })}\n\n{こわれた\n${line({ id: "c2", lane: "user" })}\n`);
    expect(mk(dir).desk.changes.map((c) => c.id)).toEqual(["c1", "c2"]);
  });
  test("手元に持つのは新しい 500 件。ファイルには全部残る", () => {
    const dir = fresh();
    const L = Array.from({ length: 505 }, (_, i) => line({ id: `c${i}`, lane: "user" }));
    putJson(dir, "changes.jsonl", L.join("\n") + "\n");
    const x = mk(dir);
    expect(x.desk.changes).toHaveLength(500);
    expect(x.desk.changes[0].id).toBe("c5");
    x.desk.add("secretary", A);
    expect(x.desk.changes).toHaveLength(500);
    expect(x.desk.changes[0].id).toBe("c6");
    expect(rd(dir, "changes.jsonl")!.trim().split("\n")).toHaveLength(506);
  });
});

describe("前の版の期限の移行（fixDues）", () => {
  test("日付に直し、補足は本文へ。直す前の todo.json を控え、変化の記録を 1 件（agent 向け）残す", () => {
    at("2026-11-23T03:00:00Z");
    const dir = fresh();
    const orig = JSON.stringify({ version: 2, seq: 3, items: [todo({ id: "t1", due: "今日" as any }), todo({ id: "t2", due: "2026-12-04（金）" as any, body: "元の本文" }), todo({ id: "t3", due: "金曜まで" as any }), todo({ id: "t4", due: "2026-12-05" })] });
    putJson(dir, "todo.json", orig);
    const x = mk(dir);
    expect(x.desk.get("t1")!.due).toBe("2026-11-23");
    expect(x.desk.get("t2")).toMatchObject({ due: "2026-12-04", body: "元の本文" }); // 補足が空なら本文は変えない
    expect(x.desk.get("t3")!.due).toBeUndefined();
    expect(x.desk.get("t3")!.body).toContain("金曜まで");
    expect(x.desk.get("t4")!.due).toBe("2026-12-05");
    const saved = readJson(dir, "todo.json");
    expect(saved.items.map((i: any) => i.due)).toEqual(["2026-11-23", "2026-12-04", undefined, "2026-12-05"]);
    const bak = files(dir, "todo.json.bak-");
    expect(bak).toHaveLength(1);
    expect(readFileSync(join(dir, bak[0]), "utf8")).toBe(orig);
    expect(x.desk.changes).toHaveLength(1);
    expect(x.desk.changes[0]).toMatchObject({ by: "secretary", action: "update", audience: "agent" });
    expect(x.desk.changes[0].detail).toContain(bak[0]);
    expect(rd(dir, "changes.jsonl")!.trim().split("\n")).toHaveLength(1);
    // 直したあとの読み込みでは、控えも記録も増えない
    const y = mk(dir);
    expect(y.desk.changes).toHaveLength(1);
    expect(files(dir, "todo.json.bak-")).toHaveLength(1);
  });
  test("補足が既にある本文には、空行をはさんで足す", () => {
    at("2026-11-23T03:00:00Z");
    const dir = fresh();
    putJson(dir, "todo.json", { version: 2, items: [todo({ id: "t1", due: "12/4 17:00 まで" as any, body: "本文\n", createdAt: "2026-11-20T00:00:00Z" })] });
    const t = mk(dir).desk.get("t1")!;
    expect(t.due).toBe("2026-12-04");
    expect(t.body).toBe("本文\n\n期限の補足：17:00 まで");
  });
  test("空・null の期限は黙って消す（記録も控えも作らない）", () => {
    const dir = fresh();
    putJson(dir, "todo.json", { version: 2, items: [todo({ id: "t1", due: null as any }), todo({ id: "t2", due: "" as any })] });
    const x = mk(dir);
    expect("due" in x.desk.get("t1")! || "due" in x.desk.get("t2")!).toBe(false);
    expect(x.desk.changes).toHaveLength(0);
    expect(files(dir, "todo.json.bak")).toHaveLength(0);
  });
  test("区分の移しと期限の直しが同時でも、控えは両方（bak-v1-to-v2-<時刻>・bak-<時刻>）。記録は期限の分だけ", () => {
    at("2026-11-23T03:00:00Z");
    const dir = fresh();
    putJson(dir, "todo.json", { items: [todo({ id: "t1", lane: "now" as any, turn: undefined, due: "明日" as any })] });
    const x = mk(dir);
    expect(x.desk.get("t1")).toMatchObject({ due: "2026-11-24" });
    expect(files(dir, "todo.json.bak-v1-to-v3-")).toHaveLength(1);
    expect(files(dir, "todo.json.bak-2")).toHaveLength(1);
    expect(x.desk.changes).toHaveLength(1);
  });
  test("読み取り専用の間は、期限の直しも保存しない（todo.json は変わらず、記録も控えも作らない）", () => {
    const dir = fresh();
    const orig = JSON.stringify({ items: [todo({ id: "t1", lane: "user" as any, turn: undefined, due: "今日" as any })] });
    putJson(dir, "todo.json", orig);
    const store = fileDeskStore(dir);
    store.backup = () => {
      throw new Error("disk full");
    };
    const d = new Desk(store, () => {});
    expect(d.readOnly).toBeTruthy();
    expect(rd(dir, "todo.json")).toBe(orig);
    expect(rd(dir, "changes.jsonl")).toBeNull();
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

// ---- 壊れたファイル・形の読めない行 ----
describe("読み込みの失敗・形の読めない行", () => {
  // 段 3a で変えた試験（作り直し）：壊れた todo.json は、起動で落ちずに .broken-<時刻> へ退けて、空で始める
  test("todo.json が壊れた JSON なら、退けて（.broken-<時刻>）空で起動する。秘書への知らせは控えるだけ", () => {
    const dir = fresh();
    putJson(dir, "todo.json", "{こわれ");
    const x = mk(dir);
    expect(x.desk.todos).toEqual([]);
    expect(rd(dir, "todo.json")).toBeNull();
    const aside = files(dir, "todo.json.broken-");
    expect(aside).toHaveLength(1);
    expect(rd(dir, aside[0])).toBe("{こわれ");
    expect(x.desk.startupNotes).toHaveLength(1);
    expect(x.desk.startupNotes[0]).toContain("todo.json が壊れていた");
    expect(x.calls).toEqual([]); // 机が自分で知らせを送ることはしない（送るのは立て直しの 4 段目）
    expect(x.desk.add("secretary", A).todo.id).toBe("t1"); // そのまま使える
  });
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
  test("todo.json がオブジェクトでない（配列など）ときも、壊れたものとして退けて空で始める。控え（backup）は todo.json があるときだけ作る", () => {
    const dir = fresh();
    putJson(dir, "todo.json", [1, 2]);
    const x = mk(dir);
    expect(x.desk.todos).toEqual([]);
    expect(files(dir, "todo.json.broken-")).toHaveLength(1);
    expect(x.desk.startupNotes).toHaveLength(1);
    const dir2 = fresh();
    const store = fileDeskStore(dir2);
    expect(store.backup("t1")).toBeNull();
    putJson(dir2, "todo.json", { version: 2, items: [] });
    expect(store.backup("t1")).toBe("todo.json.t1");
    expect(files(dir2, "todo.json.t1")).toHaveLength(1);
  });
  test("中身が null・items が配列でない（文字列・数）ときは、壊れたものとして退けて空で始める。{} や items が無いのは空の机として受ける", () => {
    for (const v of ["null", { version: 2, items: "x" }, { version: 2, items: 3 }]) {
      const dir = fresh();
      putJson(dir, "todo.json", v);
      const x = mk(dir);
      expect(x.desk.todos).toEqual([]);
      expect(files(dir, "todo.json.broken-")).toHaveLength(1);
      expect(x.desk.startupNotes).toHaveLength(1);
    }
    for (const v of [{ version: 2 }, { version: 2, seq: 4 }]) {
      const dir = fresh();
      putJson(dir, "todo.json", v);
      const x = mk(dir);
      expect(x.desk.todos).toEqual([]);
      expect(files(dir, "todo.json.broken-")).toEqual([]);
      expect(x.desk.startupNotes).toEqual([]);
    }
  });
  // 段 3a で変えた試験：壊れたチケットは黙って飛ばさず退ける（.broken-<時刻>）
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
  test("形の読めない行（ID がない・オブジェクトでない）は TODO にせず、書き戻しでも残す", () => {
    const dir = fresh();
    const junk = [null, 5, "x", [], { title: "IDなし" }, { id: "" }];
    putJson(dir, "todo.json", { version: 2, seq: 1, items: [todo({ id: "t1" }), ...junk] });
    const x = mk(dir);
    expect(x.desk.todos.map((t) => t.id)).toEqual(["t1"]);
    expect(x.desk.todoText()).toContain("形の読めない行（6");
    x.desk.add("secretary", A);
    const items = readJson(dir, "todo.json").items;
    expect(items.map((i: any) => i?.id)).toEqual(["t1", "t2", undefined, undefined, undefined, undefined, undefined, ""]);
    expect(items.slice(2)).toEqual(junk);
    expect(x.reopen().todoText()).toContain("形の読めない行（6");
  });
  test("題名・本文・優先度の書き間違いは直して読む（文字でない題名は文字に、null の本文・優先度は消す）", () => {
    const dir = fresh();
    putJson(dir, "todo.json", { version: 2, items: [todo({ id: "t1", title: 123 as any, body: null as any, priority: null as any }), todo({ id: "t2", title: { a: 1 } as any, body: { b: 2 } as any }), todo({ id: "t3", title: null as any, body: 5 as any })] });
    const d = mk(dir).desk;
    expect(d.get("t1")!.title).toBe("123");
    expect("body" in d.get("t1")! || "priority" in d.get("t1")!).toBe(false);
    expect(d.get("t2")!.title).toBe('{"a":1}');
    expect(d.get("t2")!.body).toBe('{"b":2}');
    expect(d.get("t3")!.title).toBe("");
    expect(d.get("t3")!.body).toBe("5");
  });
  test("優先度のない古い TODO・作業も読める。優先度に触れない更新は通り、足すときだけ優先度が要る", () => {
    const dir = fresh();
    putJson(dir, "todo.json", { version: 2, items: [todo({ id: "t1" })], works: [{ id: "s1", title: "古い作業", createdAt: "2026-11-01T00:00:00.000Z", updatedAt: "2026-11-01T00:00:00.000Z" }], seq: 1, workSeq: 1 });
    const x = mk(dir);
    expect(x.desk.todos).toHaveLength(1);
    expect(x.desk.get("t1")).not.toHaveProperty("priority");
    expect(x.desk.update("secretary", { id: "t1", title: "題を直す", ...WHY }).todo.title).toBe("題を直す");
    expect(x.desk.get("t1")).not.toHaveProperty("priority");
    expect(x.desk.taskUpdate({ id: "s1", memo: "進んだ" }).memo).toBe("進んだ");
    expect(x.desk.getWork("s1")).not.toHaveProperty("priority");
    expect(() => x.desk.add("secretary", { ...A, priority: undefined as never })).toThrow(/優先度（priority）は必須/);
    expect(() => x.desk.taskAdd({ title: "新しい作業" } as never)).toThrow(/優先度（priority）は必須/);
  });
  test("段・チケット・優先度の値がおかしい TODO も落とさず残す。おかしい優先度は並べるとき無いものと同じ", () => {
    const dir = fresh();
    putJson(dir, "todo.json", { version: 2, items: [todo({ id: "t1", priority: 500 as any }), todo({ id: "t2", ticket: -1 as any }), todo({ id: "t3", priority: "x" as any })] });
    const x = mk(dir);
    expect(x.desk.todos).toHaveLength(3);
    expect(x.desk.get("t1")!.priority).toBe(500);
    expect(x.desk.todoText()).toContain("優先度がおかしい");
  });
  test("tickets フォルダがない環境でも起動できる（チケットは空）。作らない", () => {
    const dir = fresh();
    const x = mk(dir);
    expect(x.desk.tickets.size).toBe(0);
    expect(existsSync(join(dir, "tickets"))).toBe(false);
  });
  // 段 3a で変えた試験：保存に失敗したら、手元の状態を書く前に戻す（以前は進んだまま残っていた）。番号 seq だけは戻さない
  test("保存に失敗したら、例外は出て、手元の todos・記録・onChange は書く前に戻る。番号 seq だけは進んだまま（重ならないように）", () => {
    const x = mk();
    x.desk.add("secretary", A);
    const w = x.desk.taskAdd({ priority: 50, title: "作業", memo: "前" });
    const wBefore = JSON.stringify(x.desk.getWork(w.id));
    x.calls.length = 0;
    rmSync(x.dir, { recursive: true, force: true }); // 保存先が消えて書けない
    expect(() => x.desk.add("secretary", A)).toThrow();
    expect(x.desk.todos).toHaveLength(1); // 保存できなかった TODO は手元からも消える
    expect(x.desk.seq).toBe(2); // 番号は戻さない
    expect(x.desk.changes).toHaveLength(1);
    expect(x.calls).toEqual([]);
    expect(() => x.desk.update("secretary", { id: "t1", title: "変わる", ...WHY })).toThrow();
    expect(x.desk.get("t1")!.title).toBe("題名"); // update も戻る
    expect(x.desk.changes).toHaveLength(1);
    expect(() => x.desk.done("secretary", { id: "t1", ...WHY })).toThrow();
    expect(x.desk.get("t1")!.doneAt).toBeUndefined();
    expect(() => x.desk.taskDone(w.id, "理由")).toThrow();
    expect(JSON.stringify(x.desk.getWork(w.id))).toBe(wBefore); // doneAt・memo・memoAt とも前のまま
    expect(() => x.desk.setNext("次")).toThrow();
    expect(x.desk.next).toBeUndefined();
    expect(x.calls).toEqual([]);
  });
  test("保存の順は、記録（changes.jsonl）が先で todo.json が最後。todo.json だけ書けないと、記録だけが残るが、手元は戻り、番号は重ならない", () => {
    const x = mk();
    x.desk.add("secretary", A); // t1
    rmSync(join(x.dir, "todo.json"));
    mkdirSync(join(x.dir, "todo.json")); // todo.json の場所がフォルダで、書けない
    expect(() => x.desk.add("secretary", A)).toThrow();
    expect(x.desk.todos).toHaveLength(1);
    expect(x.desk.changes).toHaveLength(1); // 手元は戻る
    expect(rd(x.dir, "changes.jsonl")!.trim().split("\n")).toHaveLength(2); // 記録は書かれている（残りとして許す）
    expect(x.desk.seq).toBe(2);
    rmSync(join(x.dir, "todo.json"), { recursive: true }); // 書けるようになったら
    expect(x.desk.add("secretary", A).todo.id).toBe("t3"); // 同じ机のまま使い続けても重ならない
  });
});

// ---- 壊れたあとの番号（seq）の立て直し ----
describe("壊れた記録からの起動：番号は重ならない", () => {
  const change = (todoId: string) => JSON.stringify({ id: `c${todoId}`, ts: "2026-11-01T00:00:00.000Z", by: "secretary", action: "add", todo: todoId, title: "x", lane: "user", summary: "s", detail: "d" });
  test("todo.json が壊れても、changes.jsonl に残る最大の番号から続く（記録だけが最大のとき）", () => {
    const dir = fresh();
    putJson(dir, "todo.json", "{こわれ");
    putJson(dir, "changes.jsonl", [change("t3"), change("t7"), change("t5")].join("\n") + "\n");
    const x = mk(dir);
    expect(x.desk.todos).toEqual([]);
    expect(x.desk.seq).toBe(7);
    expect(x.desk.add("secretary", A).todo.id).toBe("t8");
  });
  test("todo.json が壊れても、チケットの todo 欄に残る最大の番号から続く（チケットだけが最大のとき）", () => {
    const dir = fresh();
    putJson(dir, "todo.json", "{こわれ");
    putJson(dir, "changes.jsonl", change("t3") + "\n");
    ticketFile(dir, { id: 1, todo: "t9", posts: [post("user", "あ")] });
    ticketFile(dir, { id: 2, todo: "t4", posts: [post("user", "い")] });
    const x = mk(dir);
    expect(x.desk.seq).toBe(9);
    expect(x.desk.add("secretary", A).todo.id).toBe("t10");
  });
  test("最大の番号は手元の 500 件でなく、changes.jsonl のファイル全体から取る", () => {
    const dir = fresh();
    putJson(dir, "todo.json", "{こわれ");
    const lines = [change("t900"), ...Array.from({ length: 600 }, (_, i) => change(`t${i + 1}`))];
    putJson(dir, "changes.jsonl", lines.join("\n") + "\n");
    const x = mk(dir);
    expect(x.desk.changes).toHaveLength(500); // 手元は新しい 500 件
    expect(x.desk.add("secretary", A).todo.id).toBe("t901");
  });
  test("todo.json が生きていても、その seq より記録・チケットの番号が大きければ、大きいほうから続く", () => {
    const dir = fresh();
    putJson(dir, "todo.json", { version: 2, seq: 2, items: [] });
    putJson(dir, "changes.jsonl", change("t6") + "\n");
    expect(mk(dir).desk.seq).toBe(6);
    const dir2 = fresh();
    putJson(dir2, "todo.json", { version: 2, seq: 2, items: [] });
    ticketFile(dir2, { id: 1, todo: "t8", posts: [post("user", "あ")] });
    expect(mk(dir2).desk.seq).toBe(8);
  });
  test("todo.json が壊れた起動のあと、再起動しても、退けた控えが増えず同じ番号から続く", () => {
    const dir = fresh();
    putJson(dir, "todo.json", "{こわれ");
    const x = mk(dir);
    x.desk.add("secretary", A);
    const y = x.reopen();
    expect(y.todos.map((t) => t.id)).toEqual(["t1"]);
    expect(y.startupNotes).toEqual([]);
    expect(files(dir, "todo.json.broken-")).toHaveLength(1);
  });
});

// ---- 閉じたのに closedAt がないチケット ----
describe("closedAt のない閉じたチケット", () => {
  test("一覧・本文で落ちず、並べ順は最後。日時は「日時不明」", () => {
    const dir = fresh();
    ticketFile(dir, { id: 1, status: "closed", closedBy: "user", posts: [post("user", "あ")] }); // closedAt なし
    ticketFile(dir, { id: 2, status: "closed", closedAt: "2026-11-02T00:00:00.000Z", closedBy: "secretary", posts: [post("user", "い")] });
    ticketFile(dir, { id: 3, status: "closed", closedAt: "2026-11-03T00:00:00.000Z", closedBy: "user", posts: [post("user", "う")] });
    const d = mk(dir).desk;
    const list = d.ticketListText(true).split("\n");
    expect(list.map((l) => l.split(" ")[0])).toEqual(["k3", "k2", "k1"]);
    expect(list[2]).toContain("日時不明");
    expect(d.ticketText(d.ticket(1)!)).toContain("日時不明");
  });
});

// ---- 変化の行（snapshot） ----
describe("変化の行（snapshot）", () => {
  test("TODO×日で 1 行。ユーザー本人の操作は出さず、途中の記録は steps で渡す。本文の前 → 後は渡さない。既読の欄は持たない", () => {
    const x = mk();
    x.desk.add("user", { ...A, title: "ユーザーの" });
    const t = x.desk.add("secretary", { ...A, body: "あ".repeat(5000) }).todo;
    x.desk.update("secretary", { id: t.id, title: "直した", ...WHY });
    const snap = x.desk.snapshot();
    expect(snap.changes).toHaveLength(1);
    expect(snap.changes[0]).toMatchObject({ todo: t.id, kinds: ["add"] });
    expect(snap.changes[0]).not.toHaveProperty("unread");
    expect(snap.changes[0].steps).toHaveLength(2);
    for (const id of snap.changes[0].steps) {
      expect(snap.steps[id]).toBeDefined();
      expect(snap.steps[id].diff?.some((d) => d.field === "body") ?? false).toBe(false); // 途中の記録も本文の前後は渡さない
    }
    expect(snap.changes[0].diff.some((d) => d.field === "body")).toBe(false);
    expect(snap.changes[0].diff.map((d) => d.field)).toContain("title"); // 本文以外の差は今までどおり
    expect(x.desk.changes[1].diff!.find((d) => d.field === "body")!.after!.length).toBe(5000); // 記録（changes.jsonl）は切らない
  });
});

// ---- 過去のチケット（読むだけ。書き込む道具はない） ----
describe("過去のチケット（読むだけ）", () => {
  test("チケットを書く・閉じる・見る道具は、Desk にない（読むだけ）", () => {
    const x = mk();
    for (const m of ["open", "post", "close", "seen", "unread", "closedTickets"]) expect((x.desk as any)[m]).toBeUndefined();
  });
  test("ticketListText：開いている一覧は更新の新しい順、閉じた一覧は閉じた新しい順。空のときは空と分かる", () => {
    const e = mk();
    expect(e.desk.ticketListText(false)).toContain("ない");
    expect(e.desk.ticketListText(true)).toContain("ない");
    const dir = fresh();
    ticketFile(dir, { id: 1, title: "古い題", updatedAt: "2026-11-01T00:00:00.000Z", posts: [post("user", "文")] });
    ticketFile(dir, { id: 2, title: "新しい題", updatedAt: "2026-11-02T00:00:00.000Z", posts: [post("user", "文")] });
    ticketFile(dir, { id: 3, title: "閉じる題", status: "closed", closedAt: "2026-11-03T00:00:00.000Z", closedBy: "user", posts: [post("user", "文")] });
    const d = newDesk(dir, () => {});
    const s = d.ticketListText(false);
    expect(s.indexOf("新しい題")).toBeLessThan(s.indexOf("古い題"));
    expect(s).not.toContain("閉じる題");
    expect(d.ticketListText(true)).toContain("閉じる題");
    expect(d.ticketListText(true)).not.toContain("古い題");
  });
  test("ticketText：書き込みと出来事が時刻順（同時刻は 開き直した → 書き込み → 閉じた）", () => {
    const dir = fresh();
    const ts = (d: string) => `2026-11-${d}T00:00:00.000Z`;
    ticketFile(dir, { id: 1, posts: [post("user", "最初の書き込み", ts("23")), post("secretary", "二つ目の書き込み", ts("24")), post("user", "三つ目の書き込み", ts("26"))], events: [{ ts: ts("25"), by: "secretary", kind: "close" }, { ts: ts("26"), by: "user", kind: "reopen" }] });
    ticketFile(dir, { id: 2, posts: [post("user", "最初の書き込み", ts("27")), post("user", "三つ目の書き込み", ts("27"))], events: [{ ts: ts("27"), by: "user", kind: "reopen" }, { ts: ts("27"), by: "secretary", kind: "close" }] });
    const d = newDesk(dir, () => {});
    const pos = (s: string, w: string) => s.indexOf(w);
    let s = d.ticketText(d.ticket(1)!);
    expect(pos(s, "最初の書き込み")).toBeLessThan(pos(s, "二つ目の書き込み"));
    expect(pos(s, "二つ目の書き込み")).toBeLessThan(pos(s, "閉じた（"));
    expect(pos(s, "閉じた（")).toBeLessThan(pos(s, "開き直した"));
    expect(pos(s, "開き直した")).toBeLessThan(pos(s, "三つ目の書き込み"));
    s = d.ticketText(d.ticket(2)!);
    expect(pos(s, "開き直した")).toBeLessThan(pos(s, "最初の書き込み"));
    expect(pos(s, "最初の書き込み")).toBeLessThan(pos(s, "三つ目の書き込み"));
    expect(pos(s, "三つ目の書き込み")).toBeLessThan(pos(s, "閉じた（"));
  });
});

// ---- 保存と作り直し ----
describe("保存がファイルに残り、作り直した Desk が同じ状態を読む", () => {
  test("TODO・番号・次の一手・変化・既読・作業・チャットが全部そろう", () => {
    at("2026-11-23T00:00:00Z");
    const x = mk();
    x.desk.add("secretary", { ...A, priority: 70, due: "2026-12-01", body: "本文" });
    x.desk.add("secretary", { ...A, turn: "waiting" });
    x.desk.add("user", A);
    x.desk.update("secretary", { id: "t2", turn: "", ...WHY }); // 人待ちを外す
    x.desk.done("user", { id: "t3", ...WHY });
    x.desk.done("secretary", { id: "t2", ...WHY });
    x.desk.setNext("次にやること");
    x.desk.taskAdd({ priority: 50, title: "作業", memo: "メモ", todo: "t1", due: "2026-12-02" });
    const u = x.desk.chatPost("user", { text: "ユーザーの言葉", nonce: "n1" }).message;
    const s = x.desk.chatPost("secretary", { text: "返事", todos: ["t1"] }).message;
    const y = x.reopen();
    expect(y.todos).toEqual(x.desk.todos);
    expect(y.seq).toBe(3);
    expect(y.workSeq).toBe(1);
    expect(y.works).toEqual(x.desk.works);
    expect(y.next).toEqual(x.desk.next);
    expect(y.changes).toEqual(x.desk.changes);
    expect(y.messages).toEqual(x.desk.messages);
    expect(y.msgSeq).toBe(2);
    expect(y.add("secretary", A).todo.id).toBe("t4");
    expect(y.chatPost("user", { text: "再送", nonce: "n1" })).toMatchObject({ dup: true });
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
  test("変化の記録（changes.jsonl）は 1 行 1 件で追記される。前の行は書き換わらない", () => {
    const x = mk();
    x.desk.add("secretary", A);
    const first = rd(x.dir, "changes.jsonl")!;
    x.desk.update("secretary", { id: "t1", title: "変更", ...WHY });
    x.desk.done("secretary", { id: "t1", ...WHY });
    const all = rd(x.dir, "changes.jsonl")!;
    expect(all.startsWith(first)).toBe(true);
    const rows = all.trim().split("\n").map((l) => JSON.parse(l));
    expect(rows.map((r) => r.action)).toEqual(["add", "update", "done"]);
    expect(rows.map((r) => r.id)).toEqual(x.desk.changes.map((c) => c.id));
    expect(new Set(rows.map((r) => r.id)).size).toBe(3);
  });
  test("onChange：TODO・作業の書き込みは {todo:true}、チャットは {chat:ID}。断った書き込みでは呼ばない", () => {
    const x = mk();
    x.desk.add("secretary", A);
    x.desk.update("secretary", { id: "t1", title: "a", ...WHY });
    x.desk.done("secretary", { id: "t1", ...WHY });
    x.desk.add("secretary", A);
    x.desk.done("secretary", { id: "t2", ...WHY });
    x.desk.setNext("n");
    const w = x.desk.taskAdd({ priority: 50, title: "作業" });
    x.desk.taskUpdate({ id: w.id, memo: "m" });
    x.desk.taskDone(w.id, "理由");
    expect(x.calls).toEqual(Array(9).fill({ todo: true }));
    x.calls.length = 0;
    const m = x.desk.chatPost("user", { text: "a" }).message;
    x.desk.chatTag("secretary", m.id, []);
    expect(x.calls).toEqual([{ chat: m.id }, { chat: m.id }]);
    x.calls.length = 0;
    expect(() => x.desk.add("secretary", { ...A, title: "" })).toThrow();
    expect(() => x.desk.done("secretary", { id: "t1", ...WHY })).toThrow();
    expect(() => x.desk.update("secretary", { id: "t9", ...WHY })).toThrow();
    expect(() => x.desk.taskDone("s9", "理由")).toThrow(/作業がない/);
    expect(() => x.desk.chatPost("user", { text: " " })).toThrow();
    expect(x.desk.chatPost("user", { text: "b", nonce: "z" }).dup).toBe(false);
    x.calls.length = 0;
    expect(x.desk.chatPost("user", { text: "b", nonce: "z" }).dup).toBe(true); // 重複は足さず、知らせない
    expect(x.calls).toEqual([]);
  });
  test("一時ファイル（.tmp）は残らない", () => {
    const x = mk();
    x.desk.add("secretary", A);
    x.desk.chatPost("user", { text: "a" });
    expect(files(x.dir, "").filter((f) => f.endsWith(".tmp"))).toEqual([]);
  });
});

describe("画面に渡す TODO（snapshot）", () => {
  test("next は無ければ null。あれば出す", () => {
    const x = mk();
    expect(x.desk.snapshot().next).toBeNull();
    x.desk.add("secretary", A);
    x.desk.setNext("やること");
    expect(x.desk.snapshot().next!.text).toBe("やること");
    expect(x.desk.snapshot().todos.map((t) => t.id)).toEqual(["t1"]);
  });
});

describe("TODO の記録（historyOf。閉じた理由を引く）は、手元の 500 件を超えても全部", () => {
  const historyOf = (d: Desk, id: string) => (d as unknown as { historyOf(id: string): { id: string; todo: string; turn?: string }[] }).historyOf(id);
  const rec = (i: number, o: any = {}) => JSON.stringify({ id: `c${i}`, ts: new Date(Date.UTC(2026, 0, 1, 0, i)).toISOString(), by: "secretary", action: "update", todo: "t1", title: "t", turn: "you", summary: "s", detail: "d", audience: "human", ...o });
  test("t1 の記録 600 件と、ほかの TODO の記録が混ざっていても、t1 の分だけ全部読む（手元は新しい 500 件）", () => {
    const dir = fresh();
    const lines: string[] = [];
    for (let i = 0; i < 600; i++) lines.push(rec(i));
    for (let i = 600; i < 700; i++) lines.push(rec(i, { todo: "t2", title: `"t1" を含む題` })); // t2 の記録で、本文に "t1" の文字があっても混ざらない
    lines.push(rec(700, { todo: "t10" })); // t1 の接頭辞だけ同じ
    lines.push(rec(701, { audience: "agent" })); // t1 の記録の全部には、agent 向けも入る（出すかは使う側が決める）
    putJson(dir, "changes.jsonl", lines.join("\n") + "\n");
    const { desk } = mk(dir);
    expect(desk.changes).toHaveLength(500);
    const h = historyOf(desk, "t1");
    expect(h).toHaveLength(601); // 秘書の作業の控え（agent 向け）の 1 件も、記録としては t1 のもの
    expect(h.every((c) => c.todo === "t1")).toBe(true);
    expect(h[0].id).toBe("c0");
    expect(historyOf(desk, "t2")).toHaveLength(100);
  });
  test("前の版の記録（lane）も読み替えて返す。読めない行は飛ばす", () => {
    const dir = fresh();
    putJson(dir, "changes.jsonl", [rec(1, { turn: undefined, lane: "wait", audience: undefined }), "{壊れた行", rec(2)].join("\n") + "\n");
    const h = historyOf(mk(dir).desk, "t1");
    expect(h.map((c) => c.id)).toEqual(["c1", "c2"]);
    expect(h[0]).toMatchObject({ turn: "waiting" }); // 前の wait は人待ち
  });
  test("store.loadChanges(todo) は、その TODO の分だけ返す（引数なしは全部）", () => {
    const dir = fresh();
    putJson(dir, "changes.jsonl", [rec(1), rec(2, { todo: "t2" }), rec(3, { todo: "t2", detail: "t1" })].join("\n") + "\n");
    const s = fileDeskStore(dir);
    expect(s.loadChanges("t1").map((c) => c.id)).toEqual(["c1"]);
    expect(s.loadChanges("t2").map((c) => c.id)).toEqual(["c2", "c3"]);
    expect(s.loadChanges()).toHaveLength(3);
  });
});

describe("todo_list の済んだ欄（todoText(true)・task_list）は、読めない済んだ時刻も出す（画面・保存と同じ keepDone の考え方）", () => {
  test("doneAt が読めない TODO・作業も出る。読める古いもの（7 日より前）は出ない", () => {
    at("2026-11-20T00:00:00Z");
    const dir = fresh();
    putJson(dir, "todo.json", { version: 2, seq: 3, workSeq: 2, items: [todo({ id: "t1", doneAt: "きのう", doneBy: "secretary" }), todo({ id: "t2", doneAt: "2026-11-01T00:00:00Z", doneBy: "secretary" }), todo({ id: "t3", doneAt: "2026-11-19T00:00:00Z", doneBy: "user" })], works: [{ id: "s1", title: "読めない作業", createdAt: "2026-11-01T00:00:00Z", updatedAt: "2026-11-01T00:00:00Z", doneAt: "きのう" }, { id: "s2", title: "古い作業", createdAt: "2026-11-01T00:00:00Z", updatedAt: "2026-11-01T00:00:00Z", doneAt: "2026-11-01T00:00:00Z" }] });
    const x = mk(dir);
    const text = x.desk.todoText(true);
    expect(text).toContain("[t1]");
    expect(text).toContain("[t3]");
    expect(text).not.toContain("[t2]");
    const tasks = x.desk.taskText(true);
    expect(tasks).toContain("[s1]");
    expect(tasks).not.toContain("[s2]");
  });
});

describe("済んだ TODO は、日時が読めなくても読める古い日時でも、保存のたびに消さない（画面に出すかは日数で決まる）", () => {
  test("doneAt が読めない値の TODO は、ほかの保存（新しい TODO を足す）のあとも todo.json に残る。画面にも出る", () => {
    const dir = fresh();
    putJson(dir, "todo.json", { version: 2, seq: 2, items: [todo({ id: "t1", doneAt: "きのう" }), todo({ id: "t2", doneAt: "2020-01-01T00:00:00Z" })] });
    const x = mk(dir);
    x.desk.add("secretary", A);
    const ids = readJson(dir, "todo.json").items.map((t: any) => t.id);
    expect(ids).toContain("t1"); // 読めない日時は残す
    expect(ids).toContain("t2"); // 読める古い日時も消さない（済んだ TODO はずっと残す）
    expect(x.desk.snapshot().todos.map((t) => t.id)).not.toContain("t2"); // 画面に渡すのは直近 7 日だけ
    expect(x.desk.snapshot().todos.map((t) => t.id)).toContain("t1");
  });
});

describe("読み取り専用になるのは、移した結果の保存に失敗したときだけ（控えは作れている）", () => {
  test("控えは作れて、todo.json の書き込みだけ失敗：読み取り専用。控えがあり、元の todo.json は変わらない", () => {
    const dir = fresh();
    const orig = JSON.stringify({ seq: 1, items: [todo({ id: "t1", lane: "user" as any, turn: undefined })] });
    putJson(dir, "todo.json", orig);
    const store = fileDeskStore(dir);
    store.saveTodos = () => {
      throw new Error("readonly fs");
    };
    const d = new Desk(store, () => {});
    expect(d.readOnly).toBeTruthy();
    expect(files(dir, "todo.json.bak-v1-to-v3-")).toHaveLength(1); // 控えは作れた
    expect(rd(dir, "todo.json")).toBe(orig);
  });
  test("控えも書き込みも成功すれば、読み取り専用ではない", () => {
    const dir = fresh();
    putJson(dir, "todo.json", { seq: 1, items: [todo({ id: "t1", lane: "user" as any, turn: undefined })] });
    const d = mk(dir).desk;
    expect(d.readOnly).toBeUndefined();
    expect(readJson(dir, "todo.json").version).toBe(3);
  });
});

describe("形の番号（version）の取り違え：新しい番号は移さず、読み取り専用", () => {
  const T = () => [todo({ id: "t1" })];
  test("version 4（新しい版の形）は、前の形と取り違えて移さない：何も書き換えず・控えも作らず、読み取り専用で起き、秘書に知らせる", () => {
    const dir = fresh();
    const orig = JSON.stringify({ version: 4, seq: 1, newField: "x", items: T(), works: [] });
    putJson(dir, "todo.json", orig);
    const x = mk(dir);
    expect(x.desk.readOnly).toContain("新しい版");
    expect(x.desk.startupNotes).toHaveLength(1);
    expect(x.desk.startupNotes[0]).toContain("version 4");
    expect(x.desk.todos.map((t) => t.id)).toEqual(["t1"]); // 読むのはできる
    expect(rd(dir, "todo.json")).toBe(orig);
    expect(readdirSync(dir).filter((f) => f.includes("bak"))).toEqual([]);
    expect(() => x.desk.add("secretary", A)).toThrow(/読み取り専用/);
    expect(() => x.desk.chatPost("user", { text: "a" })).toThrow(/読み取り専用/);
    expect(rd(dir, "todo.json")).toBe(orig);
  });
  test("version 4 の机は、期限の直しも既読の位置の書き出しもしない（読み取り専用のまま）", () => {
    const dir = fresh();
    const orig = JSON.stringify({ version: 4, items: [todo({ id: "t1", due: "今日" as any })] });
    putJson(dir, "todo.json", orig);
    putJson(dir, "chat.jsonl", JSON.stringify({ k: "msg", id: "m1", by: "secretary", ts: "2026-11-01T00:00:00.000Z", text: "a", todos: [] }) + "\n");
    mk(dir);
    expect(rd(dir, "todo.json")).toBe(orig);
    expect(existsSync(join(dir, "chat-read.json"))).toBe(false);
    expect(readdirSync(dir).filter((f) => f.includes("bak"))).toEqual([]);
  });
  test("version が整数でない（文字・小数）ときも、移さず読み取り専用", () => {
    for (const v of ["2", 2.5]) {
      const dir = fresh();
      const orig = JSON.stringify({ version: v, items: T() });
      putJson(dir, "todo.json", orig);
      const x = mk(dir);
      expect(x.desk.readOnly).toBeTruthy();
      expect(rd(dir, "todo.json")).toBe(orig);
    }
  });
  test("新しい版の todo.json は、items が配列でなくても「壊れた」として退けず、読み取り専用で起きる（何も書き換えない）", () => {
    const dir = fresh();
    const orig = JSON.stringify({ version: 4, seq: 1, items: { t1: todo({ id: "t1" }) } });
    putJson(dir, "todo.json", orig);
    const x = mk(dir);
    expect(x.desk.readOnly).toContain("新しい版");
    expect(x.desk.todos).toEqual([]); // 形が分からないので、TODO としては読まない
    expect(rd(dir, "todo.json")).toBe(orig);
    expect(readdirSync(dir).filter((f) => f.includes("broken") || f.includes("bak"))).toEqual([]);
    expect(() => x.desk.chatPost("user", { text: "a" })).toThrow(/読み取り専用/);
    expect(existsSync(join(dir, "chat.jsonl"))).toBe(false);
    expect(existsSync(join(dir, "chat-read.json"))).toBe(false);
    expect(rd(dir, "todo.json")).toBe(orig);
  });
  test("読み取り専用のあいだは、壊れた chat-read.json・チケットも退けない（名前を変えない）", () => {
    const dir = fresh();
    putJson(dir, "todo.json", JSON.stringify({ version: 4, items: T() }));
    putJson(dir, "chat-read.json", '{"pos":"m1"}');
    mkdirSync(join(dir, "tickets"));
    putJson(join(dir, "tickets"), "1.json", '{"broken":true}');
    const x = mk(dir);
    expect(x.desk.readOnly).toBeTruthy();
    expect(readdirSync(dir).filter((f) => f.includes("broken"))).toEqual([]);
    expect(readdirSync(join(dir, "tickets"))).toEqual(["1.json"]);
    expect(rd(dir, "chat-read.json")).toBe('{"pos":"m1"}');
  });
  test("読み取り専用でなければ、壊れた chat-read.json・チケットは今までどおり退ける", () => {
    const dir = fresh();
    putJson(dir, "todo.json", { version: 2, items: T() });
    putJson(dir, "chat-read.json", '{"pos":"m1"}');
    mkdirSync(join(dir, "tickets"));
    putJson(join(dir, "tickets"), "1.json", '{"broken":true}');
    mk(dir);
    expect(files(dir, "chat-read.json.broken-")).toHaveLength(1);
    expect(readdirSync(join(dir, "tickets")).filter((f) => f.includes("broken"))).toHaveLength(1);
  });
  test("新しい版の知らせは、書き込みが断られることを伝える（ユーザーに伝えてと頼まない）", () => {
    const dir = fresh();
    putJson(dir, "todo.json", { version: 4, items: T() });
    const note = mk(dir).desk.startupNotes[0];
    expect(note).toContain("書き込みは断られる");
    expect(note).not.toContain("ユーザーに伝える");
  });
  test("version 1 と書いてある前の形は、今までどおり移す（控えは bak-v1-to-v3-）", () => {
    const dir = fresh();
    putJson(dir, "todo.json", { version: 1, seq: 1, items: [todo({ id: "t1", lane: "user" as any, turn: undefined })] });
    const x = mk(dir);
    expect(x.desk.readOnly).toBeUndefined();
    expect(readJson(dir, "todo.json").version).toBe(3);
    expect(files(dir, "todo.json.bak-v1-to-v3-")).toHaveLength(1);
    expect(x.desk.startupNotes.some((s) => s.includes("bak-v1-to-v3-"))).toBe(true);
  });
  test("version 2 は移す（version 3）。区分を直すものが無ければ、控えも知らせも作らない", () => {
    const dir = fresh();
    putJson(dir, "todo.json", { version: 2, seq: 1, items: T(), works: [] });
    const x = mk(dir);
    expect(x.desk.readOnly).toBeUndefined();
    expect(x.desk.startupNotes).toEqual([]);
    expect(readdirSync(dir).filter((f) => f.includes("bak"))).toEqual([]);
  });
  test("version 2 の区分 3 つは、無印と人待ちに移す（控えを取り、知らせる）。待ちは waiting のまま", () => {
    const dir = fresh();
    putJson(dir, "todo.json", { version: 2, seq: 3, items: [todo({ id: "t1", turn: "you" }), todo({ id: "t2", turn: "working" }), todo({ id: "t3", turn: "waiting" })] });
    const x = mk(dir);
    expect(x.desk.todos.map((t) => [t.id, t.turn])).toEqual([["t1", undefined], ["t2", undefined], ["t3", "waiting"]]);
    expect(readJson(dir, "todo.json")).toMatchObject({ version: 3 });
    expect(files(dir, "todo.json.bak-v2-to-v3-")).toHaveLength(1);
    expect(x.desk.startupNotes).toHaveLength(1);
    expect(x.desk.startupNotes[0]).toContain("2 件を無印にした");
  });
  test("version 3 は今の形：移さず、控えも知らせも作らない", () => {
    const dir = fresh();
    const orig = JSON.stringify({ version: 3, seq: 1, items: T(), works: [] });
    putJson(dir, "todo.json", orig);
    const x = mk(dir);
    expect(x.desk.readOnly).toBeUndefined();
    expect(x.desk.startupNotes).toEqual([]);
    expect(rd(dir, "todo.json")).toBe(orig);
  });
});

describe("changes.jsonl・chat.jsonl・chat-read.json：読めない行を数えて知らせる・番号を付ける・新しい番号は書かない", () => {
  const ch = (id: string, todo: string) => JSON.stringify({ id, ts: "2026-11-01T00:00:00.000Z", by: "secretary", action: "update", todo, title: "t", turn: "you", audience: "user", summary: "s", detail: "d" });
  test("changes.jsonl の読めない行は、数えて秘書へ知らせる（その行だけ飛ばし、ほかは読む。ファイルは直さない）", () => {
    const dir = fresh();
    const body = [ch("c1", "t1"), "{壊れた", ch("c2", "t2"), "これも壊れ"].join("\n") + "\n";
    putJson(dir, "changes.jsonl", body);
    const x = mk(dir);
    expect(x.desk.changes.map((c) => c.id)).toEqual(["c1", "c2"]);
    expect(x.desk.startupNotes.filter((s) => s.includes("changes.jsonl"))).toHaveLength(1);
    expect(x.desk.startupNotes.find((s) => s.includes("changes.jsonl"))).toContain("2 件");
    expect(rd(dir, "changes.jsonl")).toBe(body);
  });
  test("changes.jsonl が全部読めるなら、知らせない。TODO で絞って読むときは数えない", () => {
    const dir = fresh();
    putJson(dir, "changes.jsonl", [ch("c1", "t1"), "{壊れた"].join("\n") + "\n");
    const s = fileDeskStore(dir);
    expect(s.loadChanges("t1").map((c) => c.id)).toEqual(["c1"]);
    expect(s.notes).toEqual([]);
    const ok = fresh();
    putJson(ok, "changes.jsonl", ch("c1", "t1") + "\n");
    expect(mk(ok).desk.startupNotes).toEqual([]);
  });
  test("chat.jsonl の読めない行も、数えて知らせる", () => {
    const dir = fresh();
    const m = JSON.stringify({ k: "msg", id: "m1", by: "secretary", ts: "2026-11-01T00:00:00.000Z", text: "a", todos: [] });
    putJson(dir, "chat.jsonl", [m, "{壊れた", "{}"].join("\n") + "\n");
    const x = mk(dir);
    expect(x.desk.messages.map((y) => y.id)).toEqual(["m1"]);
    expect(x.desk.startupNotes.find((s) => s.includes("chat.jsonl"))).toContain("2 件");
  });
  test("chat-read.json は最初から version 1 を付けて書く。version のない（付ける前の）ものも読める", () => {
    const dir = fresh();
    const x = mk(dir);
    x.desk.chatPost("secretary", { text: "a", todos: [] });
    x.desk.markChatRead("m1");
    expect(readJson(dir, "chat-read.json")).toEqual({ version: 1, id: "m1" });
    putJson(dir, "chat-read.json", { id: "m1" });
    expect(x.reopen().chatRead).toBe("m1");
  });
  test("chat-read.json が新しい番号（version 2・整数でない）なら、読んでも書き換えない・退けない・控えも作らない。秘書に知らせる", () => {
    for (const v of [2, "2"]) {
      const dir = fresh();
      const x = mk(dir);
      x.desk.chatPost("secretary", { text: "a", todos: [] });
      x.desk.chatPost("secretary", { text: "b", todos: [] });
      const orig = JSON.stringify({ version: v, id: "m1", extra: "x" });
      putJson(dir, "chat-read.json", orig);
      const d = x.reopen();
      expect(d.chatRead).toBe("m1"); // id は読める
      expect(d.markChatRead("m2")).toBe(true); // 手元では進むが、ファイルは書かない
      expect(rd(dir, "chat-read.json")).toBe(orig);
      expect(readdirSync(dir).filter((f) => f.includes("bak") || f.includes("broken"))).toEqual([]);
      expect(d.startupNotes.some((s) => s.includes("chat-read.json が新しい版"))).toBe(true);
    }
  });
});
