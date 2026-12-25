// 道具（core/tools.ts）と、通知の実装（web/push-notifier.ts）の試験。道具は核の定義（ToolDef）を直接呼ぶ。
// 机は一時フォルダ、通知・送信・業務状態は偽物。本物の通知・Claude Code には触らない。
import { afterAll, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { z } from "zod";
import { fileDeskStore } from "../lib/adapters/files/desk-store.ts";
import { Desk } from "../lib/core/desk.ts";
import type { Notifier, ToolContext } from "../lib/core/ports.ts";
import { TOOL_NAMES, toolsFor } from "../lib/core/tools.ts";
import { chatNotice, todoRefs } from "../lib/core/chat-notice.ts";
import { pushNotifier } from "../lib/web/push-notifier.ts";

const root = mkdtempSync(join(tmpdir(), "aw-tools-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
let n = 0;

type Sent = { n: Parameters<Notifier["notify"]>[0]; when?: () => boolean };
function ctxOf(agent = "secretary", o: { on?: boolean; unseen?: () => { m: string; text: string }[]; archive?: boolean } = {}) {
  const dir = join(root, `d${n++}`);
  const ws = join(dir, "ws"); // ワークスペース（TODO の説明を置く todos/ の親）
  mkdirSync(join(ws, "todos"), { recursive: true });
  mkdirSync(dir, { recursive: true });
  const desk = new Desk(fileDeskStore(dir), () => {});
  const state = { on: o.on ?? true, since: "2026-11-23T09:00:00.000Z" };
  const sent: Sent[] = [];
  const relayed: { to: string; body: string }[] = [];
  const logs: string[] = [];
  const reminds: [string, unknown][] = []; // リマインドの口に渡ってきた呼び出し
  const searched: string[][] = []; // 保存庫の検索の口に渡ってきた引数
  const readArgs: string[][] = []; // 保存庫を読む口に渡ってきた引数
  let changed = 0;
  const asked = { n: 0 }; // chat_post が「読んでいない書き込み」を聞いた回数
  const ctx: ToolContext = {
    self: { agent, label: agent === "secretary" ? "秘書" : agent },
    relay: (to, body) => void relayed.push({ to, body }),
    has: (a) => ["secretary", "dev", "pm"].includes(a),
    names: () => ["secretary", "dev", "pm"],
    labelOf: (a) => `L-${a}`,
    listAgents: () => [{ name: "dev", label: "開発", purpose: "直す", pj: "経費精算", phase: "open", busy: true, runtime: "claude-code" }, { name: "pm", label: "PM", purpose: "見る", pj: "", phase: "closed", busy: false, runtime: "codex" }],
    desk,
    workspace: ws,
    remind: {
      add: (a) => (reminds.push(["add", a]), "足した"),
      list: (a) => (reminds.push(["list", a]), "一覧"),
      rm: (id, to) => (reminds.push(["rm", { id, to }]), "消した"),
      offdayList: () => (reminds.push(["offdayList", {}]), "休み一覧"),
      offdayAdd: (date, why) => (reminds.push(["offdayAdd", { date, why }]), "休みにした"),
      offdayRm: (date) => (reminds.push(["offdayRm", { date }]), "外した"),
    },
    watch: { add: async () => "張った" },
    archive: { available: () => o.archive ?? true, search: async (argv) => (searched.push(argv), "検索の結果"), read: async (argv) => (readArgs.push(argv), "前後の発言") },
    takeUnseenChat: () => (asked.n++, o.unseen?.() ?? []),
    notifier: { notify: async (x, when) => (sent.push({ n: x, when }), { sent: 1, failed: 0 }) },
    work: () => state,
    setWork: (on) => ((state.on === on ? false : ((state.on = on), true))),
    workTime: () => "11/23 18:40",
    // 実行体ごとの状況は、この試験では空（道具の形と、渡す相手だけを見る。中身は runtime-status.test.ts）
    runtimeReport: () => ({ rows: [], limits: null }),
    changed: () => void changed++,
    log: (s) => void logs.push(s),
  };
  const tools = Object.fromEntries(toolsFor(ctx, agent === "secretary").map((t) => [t.name, t]));
  return { ctx, desk, dir, ws, state, sent, relayed, logs, reminds, searched, readArgs, tools, asked, changed: () => changed };
}
const WHY = { summary: "要約", detail: "詳細" };

describe("道具の定義", () => {
  test("全部の道具の入力が JSON Schema になる（SDK・ほかの実行体に渡せる）", () => {
    const { tools } = ctxOf();
    expect(Object.keys(tools).length).toBe(TOOL_NAMES.length);
    for (const t of Object.values(tools)) {
      const s: any = z.toJSONSchema(t.input);
      expect(s.type).toBe("object");
      expect(typeof t.description).toBe("string");
      expect(t.description.length).toBeGreaterThan(5);
    }
    expect(Object.keys(tools).sort()).toEqual([...TOOL_NAMES].sort());
  });
  test("秘書でない会話にも、send・list_agents はある（机の道具は秘書だけ）", () => {
    expect(Object.keys(ctxOf("dev").tools).sort()).toEqual(["archive_read", "archive_search", "list_agents", "remind_add", "remind_list", "remind_rm", "send", "watch_add"]);
  });
  test("入力が形に合わなければ isError で断る（処理は走らない）", async () => {
    const { tools, relayed } = ctxOf();
    const r = await tools.send.handle({ to: 1 });
    expect(r.isError).toBe(true);
    expect(relayed).toEqual([]);
  });
});

describe("send・list_agents・request", () => {
  test("send は宛先に配って、名前を返す", async () => {
    const { tools, relayed } = ctxOf();
    const r = await tools.send.handle({ to: "dev", message: "こんにちは" });
    expect(r).toEqual({ text: "送った: L-dev" });
    expect(relayed).toEqual([{ to: "dev", body: "こんにちは" }]);
  });
  test("send は、いない宛先・自分宛てを断って何も配らない", async () => {
    const { tools, relayed } = ctxOf();
    const a = await tools.send.handle({ to: "zz", message: "x" });
    expect(a.isError).toBe(true);
    expect(a.text).toContain("いるもの: secretary, dev, pm");
    const b = await tools.send.handle({ to: "secretary", message: "x" });
    expect(b).toEqual({ text: "自分には送れない", isError: true });
    expect(relayed).toEqual([]);
  });
  test("list_agents は 1 行ずつ（PJ と、作業中の印と、実行体つき）", async () => {
    const { tools } = ctxOf();
    expect((await tools.list_agents.handle({})).text).toBe("dev | 開発 | 直す | 経費精算 | open（作業中） | claude-code\npm | PM | 見る | PJ なし | closed | codex");
  });
  test("request は元の言葉・場所を確かめ、おかしければ何も配らない", async () => {
    const { tools, relayed } = ctxOf();
    const bad = await tools.request.handle({ to: "dev", message: "頼む", quote: "", link: "" });
    expect(bad.isError).toBe(true);
    expect(relayed).toEqual([]);
    const ok = await tools.request.handle({ to: "dev", message: "頼む", quote: "元の言葉です", link: "https://example.com/x" });
    expect(ok.text).toBe("頼んだ: L-dev");
    expect(relayed.length).toBe(1);
    expect(relayed[0].body).toContain("元の言葉です");
    expect((await tools.request.handle({ to: "secretary", message: "m", quote: "元の言葉です", link: "https://example.com/x" })).isError).toBe(true);
  });
});

const Q = { priority: 50, quote: "元の言葉です", link: "https://example.com/x" };
const text = (r: { text: string }) => r.text;

describe("机の道具（TODO・作業）", () => {
  test("TODO の道具は机を動かし、通知はしない", async () => {
    const { tools, desk, sent } = ctxOf();
    const r = await tools.todo_add.handle({ title: "題", ...Q, ...WHY });
    expect(r.text).toBe("足した: t1");
    expect(desk.get("t1")?.title).toBe("題");
    expect((await tools.todo_done.handle({ id: "t1", ...WHY })).text).toBe("済んだにした: t1");
    expect(tools.todo_remove).toBeUndefined(); // 消す道具はない（閉じるのは todo_done）
    expect(tools.task_remove).toBeUndefined();
    expect(TOOL_NAMES).not.toContain("todo_remove");
    expect(TOOL_NAMES).not.toContain("task_remove");
    expect(sent).toEqual([]);
  });
  test("todo_reopen：済んだ TODO を戻す。不正な id・済んでいないものは断り、何も保存しない", async () => {
    const { tools, desk, sent } = ctxOf();
    await tools.todo_add.handle({ title: "題", ...Q, ...WHY });
    expect((await tools.todo_reopen.handle({ id: "t1", ...WHY })).isError).toBe(true); // 済んでいない
    await tools.todo_done.handle({ id: "t1", ...WHY });
    const before = JSON.stringify([desk.todos, desk.changes]);
    for (const bad of [{ id: "t9" }, { id: "" }, { id: 5 }, {}, { id: "t1", summary: " ", detail: "x" }, { id: "t1", ...WHY, mirror: "m9" }])
      expect((await tools.todo_reopen.handle({ ...WHY, ...bad } as any)).isError).toBe(true);
    expect(JSON.stringify([desk.todos, desk.changes])).toBe(before);
    expect((await tools.todo_reopen.handle({ id: "t1", ...WHY })).text).toBe("未完了に戻した: t1");
    expect(desk.get("t1")?.doneAt).toBeUndefined();
    expect(sent).toEqual([]);
  });
  test("重さ：todo_add・todo_update で付けられ、3 種の外は直し方つきの文で断る（噛み合う値の綴りは値そのもの）", async () => {
    const { tools, desk } = ctxOf();
    await tools.todo_add.handle({ title: "題", weight: "heavy", ...Q, ...WHY }); // 区分は付けない（無印）
    expect(desk.get("t1")?.weight).toBe("heavy");
    await tools.todo_update.handle({ id: "t1", weight: "light", ...WHY });
    expect(desk.get("t1")?.weight).toBe("light");
    const r = await tools.todo_add.handle({ title: "題", weight: "重" as any, ...Q, ...WHY });
    expect(r.isError).toBe(true);
    for (const w of ["light（軽）", "mid（中）", "heavy（重）"]) expect(r.text).toContain(w);
    expect((await tools.todo_update.handle({ id: "t1", weight: "huge" as any, ...WHY })).isError).toBe(true);
    expect(desk.get("t1")?.weight).toBe("light"); // 断った書き込みは何も変えない
    expect((await tools.todo_add.handle({ title: "題", ...Q, ...WHY })).isError).toBeUndefined(); // 重さは省ける
    expect("weight" in desk.get("t2")!).toBe(false);
  });
  test("turn の誤りは、直し方つきの文で断る。旧 lane は入力の形に合わず断る", async () => {
    const { tools, desk } = ctxOf();
    const r = await tools.todo_add.handle({ turn: "now", title: "題", ...Q, ...WHY });
    expect(r.isError).toBe(true);
    expect(r.text).toContain("渡した値：「now」");
    expect(r.text).toContain("waiting（待ち）"); // 区分の名前は TURN_LABEL（desk.ts の検証と同じ）
    expect(r.text).toContain("無印"); // 付けないのがふつう（無印）と、直し方を書く
    expect(() => desk.add("secretary", { turn: "now" as any, title: "題", ...Q, ...WHY })).toThrow(/waiting（待ち）/);
    // 前の版の lane は今の入力に無い欄なので、落ちて（turn なし＝無印で）足される
    expect((await tools.todo_add.handle({ lane: "user" as any, title: "題", ...Q, ...WHY })).isError).toBeUndefined();
    expect("turn" in desk.get("t1")!).toBe(false);
    expect(desk.todos).toHaveLength(1);
  });
  test("説明は todos/ の HTML：道具を呼んだ時点の中身を写しにして保存し、元を直しても写しは変わらない", async () => {
    const { tools, desk, ws, dir } = ctxOf();
    writeFileSync(join(ws, "todos", "t1.html"), `<div class="desc-flow"><span class="desc-step">出す</span><span class="desc-step">決める</span></div>`);
    await tools.todo_add.handle({ title: "題", ...Q, ...WHY });
    expect((await tools.todo_update.handle({ id: "t1", bodyPath: "todos/t1.html", ...WHY })).text).toBe("変えた: t1");
    expect(desk.get("t1")?.body).toBe(`<div class="desc-flow"><span class="desc-step">出す</span><span class="desc-step">決める</span></div>`);
    expect(desk.get("t1")?.bodyFile).toBe("todos/t1.html"); // 点検が写しと元を突き合わせるのに使う（todo.json にも残る）
    expect(JSON.parse(readFileSync(join(dir, "todo.json"), "utf8")).items.find((t: any) => t.id === "t1").bodyFile).toBe("todos/t1.html");
    // 元を直しても、道具を呼ぶまで写し（画面に出るもの）は変わらない。道具は元のファイルを編集しない
    writeFileSync(join(ws, "todos", "t1.html"), `<p>直した</p>`);
    expect(desk.get("t1")?.body).toContain("desc-step");
    expect(readFileSync(join(ws, "todos", "t1.html"), "utf8")).toBe(`<p>直した</p>`);
    await tools.todo_update.handle({ id: "t1", bodyPath: "todos/t1.html", ...WHY });
    expect(desk.get("t1")?.body).toBe(`<p>直した</p>`);
    // 空文字で写しを消す（元のファイルは残る）
    expect((await tools.todo_update.handle({ id: "t1", bodyPath: "", ...WHY })).text).toBe("変えた: t1");
    expect(desk.get("t1")?.body).toBeUndefined();
    expect(desk.get("t1")?.bodyFile).toBeUndefined();
    expect(existsSync(join(ws, "todos", "t1.html"))).toBe(true);
  });
  test("todo_add もパスを受け取り、足した時点の中身を写しにする", async () => {
    const { tools, desk, ws } = ctxOf();
    writeFileSync(join(ws, "todos", "下書き.html"), `<ol class="desc-time"><li>聞く</li></ol>`);
    expect((await tools.todo_add.handle({ title: "題", bodyPath: "todos/下書き.html", ...Q, ...WHY })).text).toBe("足した: t1");
    expect(desk.get("t1")?.body).toBe(`<ol class="desc-time"><li>聞く</li></ol>`);
    expect(desk.get("t1")?.bodyFile).toBe("todos/下書き.html");
    expect((await tools.todo_add.handle({ title: "題", ...Q, ...WHY })).isError).toBeUndefined(); // 説明は省ける
    expect("body" in desk.get("t2")!).toBe(false);
  });
  test("説明のパスは todos/ の中の .html だけ。外に出るパス・読めないファイル・空は断り、何も保存しない", async () => {
    const { tools, desk, ws } = ctxOf();
    await tools.todo_add.handle({ title: "題", ...Q, ...WHY });
    writeFileSync(join(ws, "secretary.html"), "<p>todos の外</p>");
    writeFileSync(join(ws, "todos", "notes.md"), "<p>md</p>");
    writeFileSync(join(ws, "todos", "empty.html"), " \n ");
    mkdirSync(join(ws, "todos", "dir.html"));
    const before = JSON.stringify([desk.todos, desk.changes]);
    for (const bodyPath of ["secretary.html", "todos/../secretary.html", "todos/notes.md", "todos/none.html", "todos/empty.html", "todos/dir.html"]) {
      const a = await tools.todo_add.handle({ title: "題", bodyPath, ...Q, ...WHY });
      expect(a.isError).toBe(true);
      const u = await tools.todo_update.handle({ id: "t1", bodyPath, ...WHY });
      expect(u.isError).toBe(true);
    }
    expect(JSON.stringify([desk.todos, desk.changes])).toBe(before); // 1 件も保存していない
    // 断る理由は、直し方が分かる文にする
    expect((await tools.todo_update.handle({ id: "t1", bodyPath: "todos/../secretary.html", ...WHY })).text).toContain("todos/ の中の .html だけ");
    expect((await tools.todo_update.handle({ id: "t1", bodyPath: "todos/none.html", ...WHY })).text).toContain("説明のファイルがない");
    expect((await tools.todo_update.handle({ id: "t1", bodyPath: "todos/empty.html", ...WHY })).text).toContain("説明のファイルが空");
  });
  test("todo_add・todo_update は PJ を受け、付け替え・空文字で消せる。文字でない・長すぎる PJ は断り、何も保存しない", async () => {
    const { tools, desk } = ctxOf();
    await tools.todo_add.handle({ title: "題", ...Q, ...WHY, pj: " 経費 精算 " });
    expect(desk.get("t1")?.pj).toBe("経費 精算");
    expect(text(await tools.todo_update.handle({ id: "t1", ...WHY, pj: "採用" }))).toBe("変えた: t1");
    expect(desk.get("t1")?.pj).toBe("採用");
    const before = JSON.stringify([desk.todos, desk.changes]);
    for (const pj of [5, "あ".repeat(21)]) expect((await tools.todo_update.handle({ id: "t1", ...WHY, pj } as any)).isError).toBe(true);
    expect(JSON.stringify([desk.todos, desk.changes])).toBe(before);
    expect((await tools.todo_add.handle({ title: "題", ...Q, ...WHY, pj: 5 } as any)).isError).toBe(true);
    expect(desk.todos).toHaveLength(1);
    await tools.todo_update.handle({ id: "t1", ...WHY, pj: "" });
    expect(desk.get("t1")?.pj).toBeUndefined();
  });
  test("todo_list は PJ を 1 行に出す（付けていないものには出さない）。id を渡した 1 件にも出る", async () => {
    const { tools } = ctxOf();
    await tools.todo_add.handle({ title: "経費の確認", ...Q, ...WHY, pj: "経費精算" });
    await tools.todo_add.handle({ title: "ふつうの題", ...Q, ...WHY });
    const s = text(await tools.todo_list.handle({}));
    expect(s).toContain("PJ：経費精算");
    expect(s.split("\n").find((l) => l.includes("ふつうの題"))).not.toContain("PJ");
    expect(text(await tools.todo_list.handle({ id: "t1" }))).toContain("PJ：経費精算");
  });
  test("chat_read：ない TODO を渡すと断る（空の答えと区別がつかないため）。付いたメッセージがあれば、TODO が閉じたあとでも読める", async () => {
    const { tools, desk } = ctxOf();
    desk.add("secretary", { title: "題", ...Q, ...WHY });
    const bad = await tools.chat_read.handle({ todo: "t9" });
    expect(bad.isError).toBe(true);
    expect(bad.text).toContain("t9");
    expect((await tools.chat_read.handle({ todo: "t1" })).isError).toBeFalsy(); // ある TODO で、付いたメッセージがなければ空の答え
    desk.chatPost("user", { text: "古い話", todos: ["t1"] });
    desk.done("secretary", { id: "t1", ...WHY });
    expect((await tools.chat_read.handle({ todo: "t1" })).text).toContain("古い話");
  });
  test("道具から書き込むとき、不正な項目が 1 つでもあれば何も保存しない（TODO・メッセージ・作業）", async () => {
    const { tools, desk, dir } = ctxOf();
    const base = await tools.todo_add.handle({ title: "題", ...Q, ...WHY });
    expect(base.isError).toBeUndefined();
    const snap = () => JSON.stringify({ t: desk.todos, w: desk.works, m: desk.messages, c: desk.changes.length, s: readFileSync(join(dir, "todo.json"), "utf8"), chat: existsSync(join(dir, "chat.jsonl")) ? readFileSync(join(dir, "chat.jsonl"), "utf8") : "", ch: readFileSync(join(dir, "changes.jsonl"), "utf8") });
    const before = snap();
    const bad = [
      tools.todo_add.handle({ title: "題", due: "明日", ...Q, ...WHY }),
      tools.todo_add.handle({ title: "題", ...Q, quote: "", summary: "要約", detail: "詳細" }),
      tools.todo_update.handle({ id: "t1", title: "新", due: "2026-02-31", ...WHY }),
      tools.todo_update.handle({ id: "t1", title: "新", priority: 101, ...WHY }),
      tools.todo_update.handle({ id: "t1", title: "新", mirror: "m9", ...WHY }),
      tools.todo_done.handle({ id: "t1", summary: " ", detail: "x" }),
      tools.chat_post.handle({ text: "本文", todos: ["t1", "t99"] }),
      tools.chat_post.handle({ text: "本文" }),
      tools.task_add.handle({ title: "作業", priority: 101 }),
      tools.task_add.handle({ title: "作業", priority: 1.5 }),
      tools.task_add.handle({ title: "作業", priority: null }),
      tools.chat_tag.handle({ id: "m9", todos: [] }),
      tools.task_add.handle({ title: "作業", priority: 50, todo: "t99" }),
      tools.task_add.handle({ title: "作業", priority: 50, due: "明日" }),
    ];
    for (const r of await Promise.all(bad)) expect(r.isError).toBe(true);
    expect(snap()).toBe(before);
  });
  test("task の priority：足すとき・変えるとき 0〜100 の整数だけ。null で外し、省けば変えない。断ったら何も保存しない。task_list は優先度の順（同じなら足した順）", async () => {
    const { tools, desk } = ctxOf();
    for (const priority of [-1, 101, 1.5, "5", null, NaN]) expect((await tools.task_add.handle({ title: "作業", priority })).isError).toBe(true);
    expect(desk.works).toHaveLength(0);
    await tools.task_add.handle({ title: "低", priority: 5 }); // s1
    await tools.task_add.handle({ title: "中", priority: 50 }); // s2
    await tools.task_add.handle({ title: "高", priority: 90 }); // s3
    await tools.task_add.handle({ title: "中 2", priority: 50 }); // s4
    expect(desk.getWork("s3")?.priority).toBe(90);
    const order = async () => [...(await tools.task_list.handle({})).text.matchAll(/\[(s\d+)\]/g)].map((m) => m[1]);
    expect(await order()).toEqual(["s3", "s2", "s4", "s1"]);
    expect((await tools.task_list.handle({})).text).toContain("優先度 90");
    for (const priority of [-1, 101, 1.5, "5", null]) expect((await tools.task_update.handle({ id: "s1", priority })).isError).toBe(true); // null（外す）も断る
    expect(desk.getWork("s1")?.priority).toBe(5);
    await tools.task_update.handle({ id: "s1", priority: 100 });
    expect(await order()).toEqual(["s1", "s3", "s2", "s4"]);
    await tools.task_update.handle({ id: "s1", title: "なし（名前だけ変える）" });
    expect(desk.getWork("s1")?.priority).toBe(100); // 省けば変えない
    expect(await order()).toEqual(["s1", "s3", "s2", "s4"]);
  });
  test("todo_next は 1 行・120 字まで。空文字で消す", async () => {
    const { tools, desk } = ctxOf();
    expect((await tools.todo_next.handle({ text: "m1 の返事を見る" })).text).toContain("次の一手を書いた");
    expect(desk.next?.text).toBe("m1 の返事を見る");
    expect((await tools.todo_next.handle({ text: "x".repeat(121) })).isError).toBe(true);
    expect(desk.next?.text).toBe("m1 の返事を見る");
    expect((await tools.todo_next.handle({ text: "" })).text).toBe("次の一手を消した");
  });
  test("task_*：足す・付ける・変える・閉じる。番号は使い回さず、TODO の変化には出ない", async () => {
    const { tools, desk } = ctxOf();
    await tools.todo_add.handle({ title: "題", ...Q, ...WHY }); // 無印（待ちでも、作業は付けられる）
    const n0 = desk.changes.length;
    expect((await tools.task_add.handle({ priority: 50, title: "調べる", todo: "t1", memo: "途中" })).text).toBe("足した: s1");
    expect((await tools.task_add.handle({ priority: 50, title: "別の作業", todo: "t1" })).text).toBe("足した: s2");
    expect(desk.getWork("s1")).toMatchObject({ todo: "t1", memo: "途中" });
    expect(desk.getWork("s2")?.todo).toBe("t1");
    expect((await tools.task_update.handle({ id: "s1", memo: "" })).text).toBe("変えた: s1");
    expect((await tools.task_done.handle({ id: "s1", reason: "済んだ" })).text).toBe("済んだにした: s1");
    expect(desk.getWork("s1")?.memo).toBe("済んだ"); // reason が memo に入る
    expect((await tools.task_update.handle({ id: "s1", title: "x" })).isError).toBe(true); // 済んだものは変えられない
    expect((await tools.task_done.handle({ id: "s2", reason: "重複（s1）" })).text).toBe("済んだにした: s2");
    expect(desk.getWork("s2")?.memo).toBe("重複（s1）");
    expect((await tools.task_add.handle({ priority: 50, title: "次" })).text).toBe("足した: s3");
    expect((await tools.task_list.handle({})).text).toContain("s3");
    const none = await tools.task_done.handle({ id: "s99", reason: "理由" });
    expect(none.isError).toBe(true);
    expect(none.text).toContain("作業がない");
    expect(desk.changes).toHaveLength(n0);
  });
  test("task_done：reason を省く・空・空白だけ・文字でないものは断り、何も保存しない。reason は task_list（all）に出る", async () => {
    const { tools, desk, dir } = ctxOf();
    await tools.task_add.handle({ priority: 50, title: "調べる", memo: "途中" });
    const f = readFileSync(join(dir, "todo.json"), "utf8");
    const none = await tools.task_done.handle({ id: "s1" });
    expect(none.isError).toBe(true);
    expect(none.text).toContain("閉じる理由（reason）は必須");
    for (const bad of ["", " \n ", 5]) expect((await tools.task_done.handle({ id: "s1", reason: bad as any })).isError).toBe(true);
    expect(readFileSync(join(dir, "todo.json"), "utf8")).toBe(f);
    expect(desk.getWork("s1")?.doneAt).toBeUndefined();
    await tools.task_done.handle({ id: "s1", reason: "  s99 に移した  " });
    expect(desk.getWork("s1")?.memo).toBe("途中\n\ns99 に移した");
    expect((await tools.task_list.handle({ all: true })).text).toContain("s99 に移した");
  });
  test("todo_list（id）：済んだ TODO は閉じた理由（最後の done の summary・detail）を出す。開いた TODO は出さない。閉じ直すと新しい理由", async () => {
    const { tools } = ctxOf();
    await tools.todo_add.handle({ title: "題", ...Q, ...WHY });
    expect((await tools.todo_list.handle({ id: "t1" })).text).not.toContain("閉じた理由");
    await tools.todo_done.handle({ id: "t1", summary: "重複", detail: "t5 と同じ" });
    const a = (await tools.todo_list.handle({ id: "t1" })).text;
    expect(a).toContain("閉じた理由");
    expect(a).toContain("重複");
    expect(a).toContain("t5 と同じ");
    await tools.todo_reopen.handle({ id: "t1", ...WHY });
    expect((await tools.todo_list.handle({ id: "t1" })).text).not.toContain("閉じた理由");
    await tools.todo_done.handle({ id: "t1", summary: "移した", detail: "s3 へ" });
    const b = (await tools.todo_list.handle({ id: "t1" })).text;
    expect(b).toContain("移した");
    expect(b).toContain("s3 へ");
    expect(b).not.toContain("重複");
  });
  test("作業に移った古い t は、TODO の道具では断り、移った先の作業を添える。chat_tag でも同じ", async () => {
    const dir = join(root, `old${n++}`);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "todo.json"), JSON.stringify({ seq: 9, items: [{ id: "t5", lane: "sec", title: "秘書の仕事", createdAt: "2026-11-01T00:00:00.000Z", updatedAt: "2026-11-01T00:00:00.000Z" }] }));
    const desk = new Desk(fileDeskStore(dir), () => {});
    const ctx = { ...ctxOf().ctx, desk };
    const tools = Object.fromEntries(toolsFor(ctx, true).map((t) => [t.name, t]));
    const r = await tools.todo_done.handle({ id: "t5", ...WHY });
    expect(r.isError).toBe(true);
    expect(r.text).toContain("作業 s1");
    const m = await tools.chat_post.handle({ text: "本文", todos: ["t5"] });
    expect(m.isError).toBe(true);
    expect(m.text).toContain("作業 s1");
    expect(desk.get("t5")).toBeUndefined();
    expect(desk.getWork("s1")?.oldTodo).toBe("t5");
  });
});

describe("チャットの道具と通知", () => {
  test("chat_post・chat_tag は付け先に作業 s を断り、何も保存しない。chat_read の todo も s は断る。t は今までどおり", async () => {
    const { tools, desk } = ctxOf();
    await tools.todo_add.handle({ title: "題", ...Q, ...WHY });
    await tools.task_add.handle({ title: "結ばない作業", priority: 10 });
    await tools.task_add.handle({ title: "結んだ作業", priority: 10, todo: "t1" });
    for (const s of ["s1", "s2"]) {
      const bad = await tools.chat_post.handle({ text: "作業の話", todos: [s] });
      expect(bad.isError).toBe(true);
      expect(bad.text).toContain("作業 s はメッセージに付けられない");
    }
    expect(desk.messages).toHaveLength(0);
    expect((await tools.chat_post.handle({ text: "作業の話（付け先なし）", todos: [] })).text).toBe("書いた: m1");
    const tag = await tools.chat_tag.handle({ id: "m1", todos: ["s1", "t1"] });
    expect(tag.isError).toBe(true);
    expect(tag.text).toContain("作業 s はメッセージに付けられない");
    expect(desk.getMessage("m1")!.todos).toEqual([]);
    expect((await tools.chat_tag.handle({ id: "m1", todos: ["t1"] })).text).toBe("付けた: m1 → t1");
    expect((await tools.chat_read.handle({ todo: "t1" })).text).toContain("作業の話（付け先なし）");
    const rd = await tools.chat_read.handle({ todo: "s1" });
    expect(rd.isError).toBe(true);
    expect(rd.text).toContain("作業 s はメッセージに付けられない");
  });
  test("chat_post：付け先がなければ断り、あれば書く。業務中ならそのメッセージを指す通知が出る", async () => {
    const { tools, desk, sent } = ctxOf();
    await tools.todo_add.handle({ title: "題", ...Q, ...WHY });
    const noTodos = await tools.chat_post.handle({ text: "確認です" });
    expect(noTodos.isError).toBe(true);
    expect(noTodos.text).toContain("付け先（todos）がない"); // 道具の入口で英語の検証に落とさず、机の日本語の断りを返す
    expect(sent).toEqual([]);
    const r = await tools.chat_post.handle({ text: "確認です  よろしく\n改行", todos: ["t1"] });
    expect(r.text).toBe("書いた: m1");
    expect(desk.getMessage("m1")).toMatchObject({ by: "secretary", todos: ["t1"] });
    expect(sent.length).toBe(1);
    expect(sent[0].n).toEqual({ title: "秘書からメッセージ", body: "確認です よろしく 改行", tag: "desk-m1", urgency: "high", target: { kind: "chat", id: "m1" } });
    expect(sent[0].when).toBeUndefined();
  });
  test("chat_post の suggestions：0〜3 件の空でない文だけ受け、そのままメッセージに保存する。4 件・空文字・文でないものは isError で断り、何も保存しない", async () => {
    const { tools, desk } = ctxOf();
    await tools.todo_add.handle({ title: "題", ...Q, ...WHY });
    expect(tools.chat_post.description).toContain("返信の案");
    const r = await tools.chat_post.handle({ text: "どちらにしますか", todos: ["t1"], suggestions: ["はい", "いいえ"] });
    expect(r.text).toBe("書いた: m1");
    expect(desk.getMessage("m1")!.suggestions).toEqual(["はい", "いいえ"]);
    expect((await tools.chat_post.handle({ text: "報告", todos: [] })).text).toBe("書いた: m2");
    expect(desk.getMessage("m2")).not.toHaveProperty("suggestions");
    for (const suggestions of [["1", "2", "3", "4"], [""], [" "]]) {
      const no = await tools.chat_post.handle({ text: "x", todos: [], suggestions });
      expect(no.isError).toBe(true);
      expect(no.text).toContain("返信の案（suggestions）");
    }
    for (const suggestions of ["はい", [5], [null], null]) expect((await tools.chat_post.handle({ text: "x", todos: [], suggestions })).isError).toBe(true);
    expect(desk.messages).toHaveLength(2);
  });
  test("chat_post：読んでいないユーザーの書き込みがあれば、保存せず断り、その全文（m の番号と本文）を返す。番号も進めず、通知も出さない", async () => {
    const pending = [{ m: "m1", text: "ユーザーから m1：本文その一（返事は chat_post で書く）" }, { m: "m2", text: "ユーザーから m2：本文その二" }];
    let unseen = pending;
    const { tools, desk, sent, asked } = ctxOf("secretary", { unseen: () => unseen });
    for (const args of [{ text: "返事", todos: [] as string[] }, { text: "急ぎ", todos: [] as string[], urgent: true }]) {
      const r = await tools.chat_post.handle(args);
      expect(r.isError).toBe(true);
      expect(r.text).toContain("書かなかった（何も保存していない）");
      expect(r.text).toContain("m1・m2");
      expect(r.text).toContain("ユーザーから m1：本文その一");
      expect(r.text).toContain("ユーザーから m2：本文その二");
    }
    expect(asked.n).toBe(2);
    expect(desk.getMessage("m1")).toBeUndefined(); // 何も保存していない
    expect(sent).toEqual([]);
    unseen = []; // 読んだあと（口が、もう返さない）
    const ok = await tools.chat_post.handle({ text: "返事", todos: [] });
    expect(ok.text).toBe("書いた: m1"); // 断っても番号は進んでいない
    expect(sent.length).toBe(1);
  });
  test("todos は必ず渡す（付けないなら []）。引用（quote）はもうなく、渡しても付け先は受け継がない", async () => {
    const { tools, desk } = ctxOf();
    await tools.todo_add.handle({ title: "題", ...Q, ...WHY });
    await tools.chat_post.handle({ text: "1", todos: ["t1"] });
    await tools.chat_post.handle({ text: "2", todos: [] });
    expect(desk.getMessage("m2")?.todos).toEqual([]);
    expect((await tools.chat_post.handle({ text: "3" })).isError).toBe(true);
    await tools.chat_post.handle({ text: "4", quote: "m1", todos: [] });
    expect(desk.getMessage("m3")).toMatchObject({ todos: [] });
    expect(desk.getMessage("m3")).not.toHaveProperty("quote");
    expect(tools.chat_post.description).not.toContain("引用");
    expect(tools.chat_read.description).not.toContain("引用");
  });
  test("task_add の説明は、作業 s を付け先にできるように読ませない（付け先の決まりは chat_post の説明）", () => {
    const { tools } = ctxOf("secretary");
    expect(tools.task_add.description).not.toContain("付け先");
    expect(tools.task_add.description).not.toContain("チャットに出せる");
  });
  test("業務外は通知しない（保存はされる・その旨を返す）。urgent なら鳴らす", async () => {
    const { tools, sent, desk } = ctxOf("secretary", { on: false });
    await tools.todo_add.handle({ title: "題", ...Q, ...WHY });
    const a = await tools.chat_post.handle({ text: "x", todos: ["t1"] });
    expect(a.text).toContain("業務外なので通知していない");
    expect(sent).toEqual([]);
    expect(desk.getMessage("m1")).toBeTruthy();
    const b = await tools.chat_post.handle({ text: "急ぎ", todos: ["t1"], urgent: true });
    expect(b.text).toBe("書いた: m2");
    expect(sent.length).toBe(1);
    expect(sent[0].n.tag).toBe("desk-m2");
    expect(desk.getMessage("m2")?.urgent).toBe(true);
  });
  test("chat_tag：渡した全件に置き換える。ない ID・ないメッセージは断り、何も変えない。ユーザーのメッセージにも付けられる", async () => {
    const { tools, desk } = ctxOf();
    await tools.todo_add.handle({ title: "題", ...Q, ...WHY });
    await tools.todo_add.handle({ title: "題 2", ...Q, ...WHY });
    await tools.chat_post.handle({ text: "1", todos: ["t1"] });
    expect((await tools.chat_tag.handle({ id: "m1", todos: ["t1", "t2"] })).text).toBe("付けた: m1 → t1,t2");
    expect((await tools.chat_tag.handle({ id: "m1", todos: ["t2"] })).text).toBe("付けた: m1 → t2");
    expect(desk.getMessage("m1")?.todos).toEqual(["t2"]);
    expect((await tools.chat_tag.handle({ id: "m1", todos: ["t2", "t9"] })).isError).toBe(true);
    expect(desk.getMessage("m1")?.todos).toEqual(["t2"]);
    expect((await tools.chat_tag.handle({ id: "m9", todos: [] })).isError).toBe(true);
    desk.chatPost("user", { text: "ユーザーの言葉" });
    expect((await tools.chat_tag.handle({ id: "m2", todos: ["t1"] })).text).toBe("付けた: m2 → t1");
    expect((await tools.chat_tag.handle({ id: "m2", todos: [] })).text).toBe("付けた: m2 → （なし）");
  });
  test("chat_tag：範囲（id〜to）なら、間のメッセージ全部に足し、もとから付いていた付け先は消さない", async () => {
    const { tools, desk } = ctxOf();
    for (const title of ["題", "題 2", "題 3"]) await tools.todo_add.handle({ title, ...Q, ...WHY });
    await tools.chat_post.handle({ text: "1", todos: ["t1"] }); // m1
    desk.chatPost("user", { text: "2" }); // m2
    await tools.chat_post.handle({ text: "3", todos: [] }); // m3
    desk.chatPost("user", { text: "4", todos: ["t2"] }); // m4
    await tools.chat_post.handle({ text: "5", todos: ["t3"] }); // m5
    expect((await tools.chat_tag.handle({ id: "m2", to: "m4", todos: ["t1"] })).text).toBe("付けた: m2〜m4（3 通）→ t1");
    expect(desk.messages.map((m) => m.todos)).toEqual([["t1"], ["t1"], ["t1"], ["t2", "t1"], ["t3"]]);
  });
  test("chat_tag：範囲にないメッセージ・逆の番号・ない TODO は断り、1 通も付けない", async () => {
    const { tools, desk, dir } = ctxOf();
    await tools.todo_add.handle({ title: "題", ...Q, ...WHY });
    await tools.chat_post.handle({ text: "1", todos: [] }); // m1
    desk.chatPost("user", { text: "2" }); // m2
    const before = readFileSync(join(dir, "chat.jsonl"), "utf8");
    expect((await tools.chat_tag.handle({ id: "m1", to: "m9", todos: ["t1"] })).isError).toBe(true);
    expect((await tools.chat_tag.handle({ id: "m2", to: "m1", todos: ["t1"] })).isError).toBe(true);
    expect((await tools.chat_tag.handle({ id: "m1", to: "m2", todos: ["t9"] })).isError).toBe(true);
    expect(readFileSync(join(dir, "chat.jsonl"), "utf8")).toBe(before);
  });
  test("閉じた TODO に付いていたタグは、付け直しのとき残せる（古い版で消えた TODO は desk-chat.test で確かめる）", async () => {
    const { tools, desk } = ctxOf();
    await tools.todo_add.handle({ title: "題", ...Q, ...WHY });
    await tools.todo_add.handle({ title: "題 2", ...Q, ...WHY });
    await tools.chat_post.handle({ text: "1", todos: ["t1"] });
    await tools.todo_done.handle({ id: "t1", ...WHY });
    expect((await tools.chat_tag.handle({ id: "m1", todos: ["t1", "t2"] })).isError).toBeUndefined();
    expect(desk.getMessage("m1")?.todos).toEqual(["t1", "t2"]);
  });
  test("chat_read：その TODO に付いたものだけ・前後・limit。書式は 1 行ずつ", async () => {
    const { tools } = ctxOf();
    await tools.todo_add.handle({ title: "題", ...Q, ...WHY });
    await tools.chat_post.handle({ text: "一つ目", todos: ["t1"] });
    await tools.chat_post.handle({ text: "二つ目", todos: [] });
    await tools.chat_post.handle({ text: "三つ目", todos: ["t1"] });
    const all = text(await tools.chat_read.handle({}));
    expect(all.split("\n")).toHaveLength(3);
    expect(all).toContain("m1");
    const one = text(await tools.chat_read.handle({ todo: "t1" }));
    expect(one).toContain("一つ目");
    expect(one).not.toContain("二つ目");
    expect(text(await tools.chat_read.handle({ before: "m3", limit: 1 }))).toContain("二つ目");
    expect(text(await tools.chat_read.handle({ around: "m2", limit: 3 }))).toContain("m1");
  });
  test("mirror：ユーザーのメッセージの ID だけ通る。秘書のメッセージ・ないメッセージは断り、何も変えない", async () => {
    const { tools, desk } = ctxOf();
    await tools.todo_add.handle({ title: "題", ...Q, ...WHY });
    await tools.chat_post.handle({ text: "秘書の文", todos: ["t1"] }); // m1
    desk.chatPost("user", { text: "ユーザーの言葉" }); // m2
    const n0 = desk.changes.length;
    expect((await tools.todo_update.handle({ id: "t1", title: "新", mirror: "m1", ...WHY })).isError).toBe(true);
    expect((await tools.todo_update.handle({ id: "t1", title: "新", mirror: "m9", ...WHY })).isError).toBe(true);
    expect(desk.changes).toHaveLength(n0);
    expect((await tools.todo_update.handle({ id: "t1", title: "新", mirror: "m2", ...WHY })).text).toBe("変えた: t1");
    expect(desk.get("t1")?.title).toBe("新");
  });
  test("通知が届かなかったときはログに残す。取り下げはログに出さない", async () => {
    const t = ctxOf();
    t.ctx.notifier = { notify: async () => ({ sent: 0, failed: 1, note: "端末がない" }) };
    const tools = Object.fromEntries(toolsFor(t.ctx, true).map((x) => [x.name, x]));
    await tools.chat_post.handle({ text: "x", todos: [] });
    await new Promise((r) => setTimeout(r, 0));
    expect(t.logs).toEqual(["[通知] 机の通知が届いていない: 端末がない"]);
    const u = ctxOf();
    u.ctx.notifier = { notify: async () => ({ sent: 0, failed: 0, note: "取り下げ" }) };
    const tools2 = Object.fromEntries(toolsFor(u.ctx, true).map((x) => [x.name, x]));
    await tools2.work_set.handle({ on: false });
    await new Promise((r) => setTimeout(r, 0));
    expect(u.logs).toEqual([]);
  });
  test("ticket_list・ticket_read は過去のチケットを読むだけ。ないものは断る", async () => {
    const { tools } = ctxOf();
    expect((await tools.ticket_read.handle({ id: 5 })).isError).toBe(true);
    expect((await tools.ticket_list.handle({})).isError).toBeUndefined();
    expect(Object.keys(tools).filter((k) => k.startsWith("ticket_")).sort()).toEqual(["ticket_list", "ticket_read"]);
  });
});

describe("work_set", () => {
  test("切り替えると 1 通知。順番が来たときに状態が戻っていたら送らない（when）", async () => {
    const { tools, state, sent, changed } = ctxOf();
    const r = await tools.work_set.handle({ on: false });
    expect(r.text).toContain("業務外にした");
    expect(state.on).toBe(false);
    expect(changed()).toBe(1);
    expect(sent.length).toBe(1);
    expect(sent[0].n).toMatchObject({ body: "秘書が業務終了にしました（18:40）", tag: "work-state", target: { kind: "todo" } });
    expect(sent[0].when!()).toBe(true);
    state.on = true; // 画面の札で戻された
    expect(sent[0].when!()).toBe(false);
  });
  test("もう同じ状態なら何もしない", async () => {
    const { tools, sent, changed } = ctxOf();
    const r = await tools.work_set.handle({ on: true });
    expect(r.text).toContain("もう業務中（11/23 18:40 から）。何もしていない");
    expect(sent).toEqual([]);
    expect(changed()).toBe(0);
  });
});

describe("チャットの知らせの文面", () => {
  test("本文の t の番号を、どの TODO か添える（題名・区分か印・期限。ない・済んだもの）。大文字の T や t2.micro は拾わない", () => {
    const { desk } = ctxOf();
    desk.add("secretary", { title: "レビューする", ...Q, due: "2026-12-01", ...WHY });
    desk.add("secretary", { turn: "waiting", title: "別件", ...Q, ...WHY });
    desk.done("secretary", { id: "t2", ...WHY });
    expect(todoRefs(desk, "t1 と t2 と t9。T10:30 と t2.micro と T1 は別")).toEqual([
      "t1: レビューする（印：新規・期限 12/1）", // まだ書き込みがないので新規
      "t2: 別件（済んだ）",
      "t9: その ID の TODO はない（消したか、別の意味かもしれない）",
    ]);
  });
  test("本文の s3 も添える（作業には区分がなく、題名と状態。ない・済んだ・期限つき）。並びは本文に出てきた順で、同じ番号は 1 回", () => {
    const { desk } = ctxOf();
    desk.taskAdd({ title: "ログの整理", priority: 10, due: "2026-11-26" });
    desk.taskAdd({ title: "終えた作業", priority: 10 });
    desk.taskDone("s2", "理由");
    expect(todoRefs(desk, "s2 のあと s1、s1 もｓ９は別。S1 と s1.5 と xs1 は拾わない")).toEqual([
      "s2: 終えた作業（済んだ）",
      "s1: ログの整理（開いている・期限 11/26）",
      "s9: その ID の作業はない（消したか、別の意味かもしれない）",
    ]);
    expect(todoRefs(desk, "番号なし")).toEqual([]);
  });
  test("作業に移った古い t は、その t の行に「作業 s1・開いている」と移った先を添える", () => {
    const dir = join(root, `old${n++}`);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "todo.json"), JSON.stringify({ seq: 9, items: [{ id: "t5", lane: "sec", title: "秘書の仕事", due: "2026-12-02", createdAt: "2026-11-01T00:00:00.000Z", updatedAt: "2026-11-01T00:00:00.000Z" }] }));
    const desk = new Desk(fileDeskStore(dir), () => {});
    expect(todoRefs(desk, "t5 の件")).toEqual(["t5: 秘書の仕事（作業 s1・開いている・期限 12/2）"]);
  });
  test("番号の拾い方：URL・リンク先・コード・?id=s2・#s3・s01・t①・AWS の s3 は拾わず、t1/t2・t1-t3・文末の t4.・t4: は拾う（画面の refs.js と同じ ref-scan.js）", () => {
    const { desk } = ctxOf();
    const ids = (body: string) => todoRefs(desk, body).map((l) => l.split(":")[0]);
    for (const s of ["AWS の s3 と s3://bucket/x", "?id=s2 と &t=t3 と #s3 と feature/t4", "`t3` と ```t4``` ", "https://example.com/t5?x=s6 と [資料](https://example.com/t7)", "s01 と t①", "t2x と t10:30"]) expect(ids(s)).toEqual([]);
    expect(ids("t1/t2")).toEqual(["t1", "t2"]);
    expect(ids("t1-t3")).toEqual(["t1", "t3"]);
    expect(ids("t4. 次に t5: 確認、s6、")).toEqual(["t4", "t5", "s6"]);
    expect(ids("[t8](https://example.com/x)")).toEqual(["t8"]); // リンクの見出しの番号は拾う
  });
  test("届く形：本文・ID の行・返事の書き方だけ（引用・付け先・番号の行は、あるときだけ。本文の m 番号は解決せず、そのまま渡す）", () => {
    const { desk } = ctxOf();
    const plain = desk.chatPost("user", { text: "ただの話" }).message;
    expect(chatNotice(desk, plain)).toBe("ただの話\n\nID:m1\nYour normal response will not reach the user. Reply via `chat_post`, and specify related to-dos using `chat_tag`. Send the user's own judgement axes, preferences, and what you learn about people and places to the memory keeper (`memory-keeper`), one line each; it writes `shared/memory/`.");
  });
  test("届く形：引用（Quote）・付け先（To-dos）・本文の t・s の番号の行は、それぞれあるときだけ、この順に ID の行と返事の行のあいだに出る", () => {
    const { desk } = ctxOf();
    desk.add("secretary", { title: "質問", ...Q, ...WHY });
    desk.taskAdd({ title: "作業", priority: 10 });
    const q = desk.chatPost("secretary", { text: "確認です", todos: ["t1"] }).message;
    const REPLY = "Your normal response will not reach the user. Reply via `chat_post`, and specify related to-dos using `chat_tag`. Send the user's own judgement axes, preferences, and what you learn about people and places to the memory keeper (`memory-keeper`), one line each; it writes `shared/memory/`.";
    // 引用だけ（付け先が引用から写る＝To-dos も出る）
    const a = desk.chatPost("user", { text: "はい", replyTo: q.id }).message;
    expect(chatNotice(desk, a)).toBe(`はい\n\nID:${a.id}\nQuote: ${q.id}\nTo-dos: t1\n${REPLY}`);
    // 付け先だけ（複数）
    desk.add("secretary", { title: "二つ目", ...Q, ...WHY });
    const b = desk.chatPost("user", { text: "付け先だけ", todos: ["t1", "t2"] }).message;
    expect(chatNotice(desk, b)).toBe(`付け先だけ\n\nID:${b.id}\nTo-dos: t1, t2\n${REPLY}`);
    // 本文の番号だけ（付け先は付かない）。m の番号は行にしない
    const c = desk.chatPost("user", { text: "m1 へ：t1 と s1 です" }).message;
    expect(chatNotice(desk, c)).toBe(`m1 へ：t1 と s1 です\n\nID:${c.id}\nt1: 質問（印：実施中）\ns1: 作業（開いている）\n${REPLY}`);
    // 詳細の欄から送った（quoteTodo。付け先と同じ ID は 1 回）／quoteTodo だけで付け先が外れていても To-dos に出る
    const d = desk.chatPost("user", { text: "t1 の返事", quoteTodo: "t1" }).message;
    expect(chatNotice(desk, d)).toBe(`t1 の返事\n\nID:${d.id}\nTo-dos: t1\nt1: 質問（印：実施中）\n${REPLY}`); // 最後の書き込みがユーザー
    desk.chatTag("secretary", d.id, []);
    expect(chatNotice(desk, desk.getMessage(d.id)!)).toContain("\nTo-dos: t1\n");
    // 全部あるとき
    const e = desk.chatPost("user", { text: "s1 の件", replyTo: q.id, quoteTodo: "t1" }).message;
    expect(chatNotice(desk, e)).toBe(`s1 の件\n\nID:${e.id}\nQuote: ${q.id}\nTo-dos: t1\ns1: 作業（開いている）\n${REPLY}`);
    // 古い見出し・括弧書きの形は出さない
    expect(chatNotice(desk, e)).not.toMatch(/ユーザーから|サーバーが添えた|付け先：|本文に出てくる/);
  });
  test("届く文の状態：区分の値が読めないときは、待ちと言わずに「区分がおかしい」と出す", () => {
    const { desk } = ctxOf();
    desk.add("secretary", { title: "おかしな区分", ...Q, ...WHY });
    (desk.todos[0] as any).turn = "bogus"; // 手で直した todo.json のような、読めない値
    const m = desk.chatPost("user", { text: "t1 の件" }).message;
    expect(chatNotice(desk, m)).toContain("t1: おかしな区分（区分がおかしい（bogus））");
  });
});

describe("通知の実装（pushNotifier）", () => {
  const gate = () => {
    let open!: () => void;
    const p = new Promise<void>((r) => (open = r));
    return { p, open };
  };
  const msg = (tag: string, target: any = { kind: "todo" }) => ({ title: "t", body: "b", tag, urgency: "high" as const, target });

  test("宛先を画面の URL にして送る", async () => {
    const got: any[] = [];
    const nt = pushNotifier(async (m, u) => (got.push([m.url, u]), { sent: 1, failed: 0 }));
    await nt.notify(msg("a", { kind: "chat", id: "m7" }));
    await nt.notify(msg("b", { kind: "agent", name: "dev" }));
    await nt.notify(msg("c"));
    expect(got).toEqual([["/#/chat/m7", "high"], ["/#/agents/dev", "high"], ["/#/todo", "high"]]);
  });
  test("when つきは、それまでの通知が済んでから送る（送る順で最後）", async () => {
    const order: string[] = [];
    const g = gate();
    const nt = pushNotifier(async (m) => {
      if (m.tag === "slow") await g.p;
      order.push(m.tag);
      return { sent: 1, failed: 0 };
    });
    const a = nt.notify(msg("slow"));
    const b = nt.notify(msg("fast"));
    const w = nt.notify(msg("work"), () => true);
    await b;
    expect(order).toEqual(["fast"]);
    g.open();
    await Promise.all([a, w]);
    expect(order).toEqual(["fast", "slow", "work"]);
  });
  test("待っている間に when が false になったら送らない", async () => {
    const order: string[] = [];
    const g = gate();
    let on = true;
    const nt = pushNotifier(async (m) => {
      if (m.tag === "slow") await g.p;
      order.push(m.tag);
      return { sent: 1, failed: 0 };
    });
    const a = nt.notify(msg("slow"));
    const w = nt.notify(msg("work"), () => on);
    on = false;
    g.open();
    await a;
    expect(await w).toEqual({ sent: 0, failed: 0, note: "取り下げ" });
    expect(order).toEqual(["slow"]);
  });
  test("送り側が落ちても、結果で返す（投げない）。when なしは待たない", async () => {
    const nt = pushNotifier(async () => {
      throw new Error("boom");
    });
    const r = await nt.notify(msg("x"));
    expect(r.sent).toBe(0);
    expect(r.failed).toBe(1);
    expect(r.note).toContain("boom");
  });
});

describe("リマインドと休みの日の道具（誰が呼べるか）", () => {
  const call = (tools: ReturnType<typeof ctxOf>["tools"], name: string, a: object) => tools[name].handle(a);
  test("宛先を省くと自分宛て（秘書も、ほかのエージェントも）", async () => {
    for (const who of ["secretary", "dev"]) {
      const { tools, reminds } = ctxOf(who);
      const r = await call(tools, "remind_add", { at: "2026-11-24 10:00", text: "待つ" });
      expect(r.isError).toBeUndefined();
      expect(reminds).toEqual([["add", { to: who, at: "2026-11-24 10:00", every: undefined, text: "待つ", skipQuiet: undefined }]]);
    }
  });
  test("skipQuiet はそのまま口へ渡す（飛ばすかどうかはサーバーが決める）", async () => {
    const { tools, reminds } = ctxOf("secretary");
    const r = await call(tools, "remind_add", { every: "平日 09:00", text: "見直し", skipQuiet: true });
    expect(r.isError).toBeUndefined();
    expect(reminds).toEqual([["add", { to: "secretary", at: undefined, every: "平日 09:00", text: "見直し", skipQuiet: true }]]);
  });
  test("秘書以外は、ほかのエージェント宛てに足せない（何も渡らない）。自分の名前を書くのはよい", async () => {
    const { tools, reminds } = ctxOf("dev");
    const r = await call(tools, "remind_add", { at: "2026-11-24 10:00", text: "x", to: "pm" });
    expect(r.isError).toBe(true);
    expect(reminds).toEqual([]);
    expect((await call(tools, "remind_add", { every: "毎日 09:00", text: "x", to: "dev" })).isError).toBeUndefined();
    expect(reminds.length).toBe(1);
  });
  test("いないエージェント宛ては、秘書でも断る（何も渡らない）。自分宛て・いる宛先はよい", async () => {
    const { tools, reminds } = ctxOf("secretary");
    const r = await call(tools, "remind_add", { at: "2026-11-24 10:00", text: "x", to: "nope" });
    expect(r.isError).toBe(true);
    expect(JSON.stringify(r)).toContain("エージェントがない: nope");
    expect(reminds).toEqual([]);
    expect((await call(tools, "remind_add", { at: "2026-11-24 10:00", text: "x", to: "pm" })).isError).toBeUndefined();
    expect(reminds.length).toBe(1);
  });
  test("秘書は、ほかのエージェント宛てに足せる", async () => {
    const { tools, reminds } = ctxOf("secretary");
    await call(tools, "remind_add", { at: "2026-11-24 10:00", text: "x", to: "pm" });
    expect(reminds).toEqual([["add", { to: "pm", at: "2026-11-24 10:00", every: undefined, text: "x", skipQuiet: undefined }]]);
  });
  test("一覧は、秘書以外は自分宛てだけ（to を渡しても自分に直す）。秘書は全部か、渡した宛先だけ", async () => {
    const dev = ctxOf("dev");
    await call(dev.tools, "remind_list", { to: "pm", all: true });
    expect(dev.reminds).toEqual([["list", { all: true, to: "dev" }]]);
    const sec = ctxOf("secretary");
    await call(sec.tools, "remind_list", {});
    await call(sec.tools, "remind_list", { to: "pm" });
    expect(sec.reminds).toEqual([["list", { all: undefined, to: undefined }], ["list", { all: undefined, to: "pm" }]]);
  });
  test("取り消しは、秘書以外は自分宛てのものだけ（範囲を口に渡す）。秘書は誰のものでも", async () => {
    const dev = ctxOf("dev");
    await call(dev.tools, "remind_rm", { id: "r3" });
    expect(dev.reminds).toEqual([["rm", { id: "r3", to: "dev" }]]);
    const sec = ctxOf("secretary");
    await call(sec.tools, "remind_rm", { id: "r3" });
    expect(sec.reminds).toEqual([["rm", { id: "r3", to: undefined }]]);
  });
  test("archive_search の入力に place は無い（place だけの引き方は道具に残らない）。archive_read は place が必須", () => {
    const { tools } = ctxOf("dev");
    expect(Object.keys((tools.archive_search!.input as z.ZodObject<any>).shape)).toEqual(["terms", "re", "source", "from", "since", "until", "limit"]);
    expect(tools.archive_search!.description).not.toContain("place");
    expect(Object.keys((tools.archive_read!.input as z.ZodObject<any>).shape)).toEqual(["place", "source", "at", "id", "count"]);
  });
  test("archive_read：入力を hisho archive read の引数にして渡し、結果をそのまま返す。起点（at か id）が 1 つでなければ断る。件数は 1〜50", async () => {
    const { tools, readArgs } = ctxOf("secretary");
    expect(await call(tools, "archive_read", { place: "P1", source: "s1", id: "m3", count: 5 })).toEqual({ text: "前後の発言" });
    expect(await call(tools, "archive_read", { place: "P1", at: "2026-11-20 06:00" })).toEqual({ text: "前後の発言" });
    expect(readArgs).toEqual([["--place", "P1", "--source", "s1", "--id", "m3", "--count", "5"], ["--place", "P1", "--at", "2026-11-20 06:00"]]);
    for (const bad of [{ place: "P1" }, { place: "P1", id: "m3", at: "2026-11-20 06:00" }, { place: "P1", id: "m3", count: 0 }, { place: "P1", id: "m3", count: 51 }, { id: "m3" }])
      expect((await call(tools, "archive_read", bad)).isError).toBe(true);
    expect(readArgs.length).toBe(2);
  });
  test("archive_read：口が投げた理由は isError で返る", async () => {
    const { tools, ctx } = ctxOf("dev");
    ctx.archive.read = async () => { throw new Error("時間切れ"); };
    expect(await call(tools, "archive_read", { place: "P1", id: "m3" })).toEqual({ text: "時間切れ", isError: true });
  });
  test("archive_search は全員に出るが、保存庫の設定が無い PC（available が false）では出ない", () => {
    expect(Object.keys(ctxOf("dev").tools)).toContain("archive_search");
    expect(Object.keys(ctxOf("secretary").tools)).toContain("archive_search");
    expect(Object.keys(ctxOf("dev").tools)).toContain("archive_read");
    for (const a of ["dev", "secretary"]) for (const t of ["archive_search", "archive_read"]) expect(Object.keys(ctxOf(a, { archive: false }).tools)).not.toContain(t);
    expect(Object.keys(ctxOf("dev", { archive: false }).tools).sort()).toEqual(["list_agents", "remind_add", "remind_list", "remind_rm", "send", "watch_add"]);
  });
  test("archive_search：入力を hisho archive search の引数にして渡し、結果をそのまま返す。「--」で始まる語は断る", async () => {
    const { tools, searched } = ctxOf("dev");
    const r = await call(tools, "archive_search", { terms: "見積り  確認", place: "P1", from: "山田", since: "2026-11-01", limit: 5 }); // place は入力に無いので渡らない
    expect(r).toEqual({ text: "検索の結果" });
    expect(searched).toEqual([["見積り", "確認", "--from", "山田", "--since", "2026-11-01", "--limit", "5"]]);
    const bad = await call(tools, "archive_search", { terms: "--json" });
    expect(bad.isError).toBe(true);
    expect(searched.length).toBe(1);
  });
  test("archive_search：terms は文字列・配列・配列の形の文字列のどれでも語になる。パースできない [ 始まりは空白で分ける。「--」の語は配列でも断る", async () => {
    const run = async (terms: unknown) => {
      const { tools, searched } = ctxOf("dev");
      const r = await call(tools, "archive_search", { terms });
      return { r, argv: searched[0] };
    };
    expect((await run("山田 太郎")).argv).toEqual(["山田", "太郎"]);
    expect((await run(["山田", "太郎  次郎", ""])).argv).toEqual(["山田", "太郎", "次郎"]);
    expect((await run('["山田"]')).argv).toEqual(["山田"]);
    expect((await run(' ["山田", "太郎 次郎"] ')).argv).toEqual(["山田", "太郎", "次郎"]);
    expect((await run("[山田 太郎")).argv).toEqual(["[山田", "太郎"]);
    expect((await run("[1, 2]")).argv).toEqual(["[1,", "2]"]);
    for (const bad of [["山田", "--json"], '["--json"]', "--json", '["山田", " --re x"]']) {
      const { r, argv } = await run(bad);
      expect(r.isError).toBe(true);
      expect(argv).toBeUndefined();
    }
  });
  test("archive_search：口が投げた理由は isError で返る", async () => {
    const { tools, ctx } = ctxOf("dev");
    ctx.archive.search = async () => { throw new Error("時間切れ"); };
    expect(await call(tools, "archive_search", { re: "x" })).toEqual({ text: "時間切れ", isError: true });
  });
  test("休みの日の道具は秘書だけにある", async () => {
    const names = ["offday_list", "offday_add", "offday_rm"];
    for (const n of names) expect(Object.keys(ctxOf("dev").tools)).not.toContain(n);
    const { tools, reminds } = ctxOf("secretary");
    for (const n of names) expect(Object.keys(tools)).toContain(n);
    await call(tools, "offday_add", { date: "2026-12-29", why: "休み" });
    await call(tools, "offday_rm", { date: "2026-12-29" });
    expect(reminds).toEqual([["offdayAdd", { date: "2026-12-29", why: "休み" }], ["offdayRm", { date: "2026-12-29" }]]);
  });
  test("口が投げた理由は、そのまま isError で返る", async () => {
    const { tools, ctx } = ctxOf("secretary");
    ctx.remind.add = () => { throw new Error("日時が過去"); };
    const r = await call(tools, "remind_add", { at: "2000-01-01 00:00", text: "x" });
    expect(r).toEqual({ text: "日時が過去", isError: true });
  });
});
