// 道具（core/tools.ts）と、通知の実装（web/push-notifier.ts）の試験。道具は核の定義（ToolDef）を直接呼ぶ。
// 机は一時フォルダ（仕事の図は version 4 の todo.json）、通知・送信・業務状態は偽物。本物の通知・Claude Code には触らない。
// ノードの道具の細部（node_list・node_read・node_edit・report・request の必須欄）は node-tools / node-report.test.ts で見る。
import "./preload.ts";
import { afterAll, describe, expect, test } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { z } from "zod";
import { fileDeskStore } from "../lib/adapters/files/desk-store.ts";
import { Desk } from "../lib/core/desk.ts";
import type { Notifier, ToolContext } from "../lib/core/ports.ts";
import { TOOL_NAMES, toolsFor } from "../lib/core/tools.ts";
import { chatNotice, todoRefs } from "../lib/core/chat-notice.ts";
import { pushNotifier } from "../lib/web/push-notifier.ts";
import { AT, node, put, WHY } from "./node-helpers.ts";

const root = mkdtempSync(join(tmpdir(), "aw-tools-test-"));
afterAll(() => rmSync(root, { recursive: true, force: true }));
let n = 0;

type Sent = { n: Parameters<Notifier["notify"]>[0]; when?: () => boolean };
// nodes を渡すと、その仕事の図（todo.json・version 4）を置いてから机を開く
function ctxOf(agent = "secretary", o: { on?: boolean; unseen?: () => { m: string; text: string }[]; archive?: boolean; nodes?: unknown[] } = {}) {
  const dir = join(root, `d${n++}`);
  const ws = join(dir, "ws"); // ワークスペース（カードの JSON を置く場所の親）
  mkdirSync(ws, { recursive: true });
  mkdirSync(dir, { recursive: true });
  if (o.nodes) put(join(dir, "todo.json"), { version: 4, seq: 100, workSeq: 100, nodes: o.nodes });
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

// 付け先に使う、ふつうの AI の葉（状態は「開いている」）
const TWO = [node("n1", { title: "題", kind: "ai", priority: 50 }), node("n2", { title: "題 2", kind: "ai", priority: 50 })];
const TRIO = [...TWO, node("n3", { title: "題 3", kind: "ai", priority: 50 })];
const text = (r: { text: string }) => r.text;

describe("道具の定義", () => {
  test("全部の道具の入力が JSON Schema になる（秘書には report がなく、ほかの道具はすべてある）", () => {
    const { tools } = ctxOf();
    expect(Object.keys(tools).sort()).toEqual(TOOL_NAMES.filter((x) => x !== "report").sort());
    for (const t of Object.values(tools)) {
      const s: any = z.toJSONSchema(t.input);
      expect(s.type).toBe("object");
      expect(typeof t.description).toBe("string");
      expect(t.description.length).toBeGreaterThan(5);
    }
  });
  test("秘書でない会話には、机の道具（chat_*・node_*・request・ticket_*・offday_*・runtime_status）はない。report はある", () => {
    expect(Object.keys(ctxOf("dev").tools).sort()).toEqual(["archive_read", "archive_search", "list_agents", "remind_add", "remind_list", "remind_rm", "report", "send", "watch_add"]);
  });
  test("道具の名前に todo_・task_・todo_next・mirror はない（TODO と作業の道具は廃止）", () => {
    for (const name of TOOL_NAMES) expect(name === "mirror" || name.startsWith("todo_") || name.startsWith("task_") || name === "todo_next").toBe(false);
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
  test("request は元の言葉・場所を確かめ、おかしければ何も配らない（node は実在するノード）", async () => {
    const { tools, relayed } = ctxOf("secretary", { nodes: TWO });
    const bad = await tools.request.handle({ to: "dev", message: "頼む", node: "n1", quote: "", link: "" });
    expect(bad.isError).toBe(true);
    expect(relayed).toEqual([]);
    const ok = await tools.request.handle({ to: "dev", message: "頼む", node: "n1", quote: "元の言葉です", link: "https://example.com/x" });
    expect(ok.text).toBe("頼んだ: L-dev");
    expect(relayed.length).toBe(1);
    expect(relayed[0].body).toContain("元の言葉です");
    expect((await tools.request.handle({ to: "dev", message: "頼む", node: "n9", quote: "元の言葉です", link: "https://example.com/x" })).isError).toBe(true);
    expect((await tools.request.handle({ to: "secretary", message: "m", node: "n1", quote: "元の言葉です", link: "https://example.com/x" })).isError).toBe(true);
  });
});

describe("チャットの道具と通知", () => {
  test("chat_post・chat_tag は、ない付け先（ノードの ID）を断り、何も保存しない。chat_read の todo も同じ", async () => {
    const { tools, desk } = ctxOf("secretary", { nodes: TWO });
    for (const bad of ["n9", ""]) {
      const r = await tools.chat_post.handle({ text: "付け先が変", todos: [bad] });
      expect(r.isError).toBe(true);
    }
    expect(desk.messages).toHaveLength(0);
    expect((await tools.chat_post.handle({ text: "付け先なしの話", todos: [] })).text).toBe("書いた: m1");
    const tag = await tools.chat_tag.handle({ id: "m1", todos: ["n9"] });
    expect(tag.isError).toBe(true);
    expect(tag.text).toContain("TODO がない: n9");
    expect(desk.getMessage("m1")!.todos).toEqual([]);
    expect((await tools.chat_tag.handle({ id: "m1", todos: ["n1"] })).text).toBe("付けた: m1 → n1");
    expect((await tools.chat_read.handle({ todo: "n1" })).text).toContain("付け先なしの話");
    const rd = await tools.chat_read.handle({ todo: "n9" });
    expect(rd.isError).toBe(true);
    expect(rd.text).toContain("n9");
  });
  test("chat_post：付け先がなければ断り、あれば書く。業務中ならそのメッセージを指す通知が出る", async () => {
    const { tools, desk, sent } = ctxOf("secretary", { nodes: TWO });
    const noTodos = await tools.chat_post.handle({ text: "確認です" });
    expect(noTodos.isError).toBe(true);
    expect(noTodos.text).toContain("付け先（todos）がない"); // 道具の入口で英語の検証に落とさず、机の日本語の断りを返す
    expect(sent).toEqual([]);
    const r = await tools.chat_post.handle({ text: "確認です  よろしく\n改行", todos: ["n1"] });
    expect(r.text).toBe("書いた: m1");
    expect(desk.getMessage("m1")).toMatchObject({ by: "secretary", todos: ["n1"] });
    expect(sent.length).toBe(1);
    expect(sent[0].n).toEqual({ title: "秘書からメッセージ", body: "確認です よろしく 改行", tag: "desk-m1", urgency: "high", target: { kind: "chat", id: "m1" } });
    expect(sent[0].when).toBeUndefined();
  });
  test("chat_post の suggestions：0〜3 件の空でない文だけ受け、そのままメッセージに保存する。4 件・空文字・文でないものは isError で断り、何も保存しない", async () => {
    const { tools, desk } = ctxOf("secretary", { nodes: TWO });
    expect(tools.chat_post.description).toContain("返信の案");
    const r = await tools.chat_post.handle({ text: "見積を送りました", todos: ["n1"], suggestions: ["ありがとう", "詳しく教えて"] });
    expect(r.text).toBe("書いた: m1");
    expect(desk.getMessage("m1")!.suggestions).toEqual(["ありがとう", "詳しく教えて"]);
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
    const { tools, desk } = ctxOf("secretary", { nodes: TWO });
    await tools.chat_post.handle({ text: "1", todos: ["n1"] });
    await tools.chat_post.handle({ text: "2", todos: [] });
    expect(desk.getMessage("m2")?.todos).toEqual([]);
    expect((await tools.chat_post.handle({ text: "3" })).isError).toBe(true);
    await tools.chat_post.handle({ text: "4", quote: "m1", todos: [] });
    expect(desk.getMessage("m3")).toMatchObject({ todos: [] });
    expect(desk.getMessage("m3")).not.toHaveProperty("quote");
    expect(tools.chat_post.description).not.toContain("引用");
    expect(tools.chat_read.description).not.toContain("引用");
  });
  test("業務外は通知しない（保存はされる・その旨を返す）。urgent なら鳴らす", async () => {
    const { tools, sent, desk } = ctxOf("secretary", { on: false, nodes: TWO });
    const a = await tools.chat_post.handle({ text: "x", todos: ["n1"] });
    expect(a.text).toContain("業務外なので通知していない");
    expect(sent).toEqual([]);
    expect(desk.getMessage("m1")).toBeTruthy();
    const b = await tools.chat_post.handle({ text: "急ぎ", todos: ["n1"], urgent: true });
    expect(b.text).toBe("書いた: m2");
    expect(sent.length).toBe(1);
    expect(sent[0].n.tag).toBe("desk-m2");
    expect(desk.getMessage("m2")?.urgent).toBe(true);
  });
  test("chat_tag：渡した全件に置き換える。ない ID・ないメッセージは断り、何も変えない。ユーザーのメッセージにも付けられる", async () => {
    const { tools, desk } = ctxOf("secretary", { nodes: TWO });
    await tools.chat_post.handle({ text: "1", todos: ["n1"] });
    expect((await tools.chat_tag.handle({ id: "m1", todos: ["n1", "n2"] })).text).toBe("付けた: m1 → n1,n2");
    expect((await tools.chat_tag.handle({ id: "m1", todos: ["n2"] })).text).toBe("付けた: m1 → n2");
    expect(desk.getMessage("m1")?.todos).toEqual(["n2"]);
    expect((await tools.chat_tag.handle({ id: "m1", todos: ["n2", "n9"] })).isError).toBe(true);
    expect(desk.getMessage("m1")?.todos).toEqual(["n2"]);
    expect((await tools.chat_tag.handle({ id: "m9", todos: [] })).isError).toBe(true);
    desk.chatPost("user", { text: "ユーザーの言葉" });
    expect((await tools.chat_tag.handle({ id: "m2", todos: ["n1"] })).text).toBe("付けた: m2 → n1");
    expect((await tools.chat_tag.handle({ id: "m2", todos: [] })).text).toBe("付けた: m2 → （なし）");
  });
  test("chat_tag：範囲（id〜to）なら、間のメッセージ全部に足し、もとから付いていた付け先は消さない", async () => {
    const { tools, desk } = ctxOf("secretary", { nodes: TRIO });
    await tools.chat_post.handle({ text: "1", todos: ["n1"] }); // m1
    desk.chatPost("user", { text: "2" }); // m2
    await tools.chat_post.handle({ text: "3", todos: [] }); // m3
    desk.chatPost("user", { text: "4", todos: ["n2"] }); // m4
    await tools.chat_post.handle({ text: "5", todos: ["n3"] }); // m5
    expect((await tools.chat_tag.handle({ id: "m2", to: "m4", todos: ["n1"] })).text).toBe("付けた: m2〜m4（3 通）→ n1");
    expect(desk.messages.map((m) => m.todos)).toEqual([["n1"], ["n1"], ["n1"], ["n2", "n1"], ["n3"]]);
  });
  test("chat_tag：範囲にないメッセージ・逆の番号・ない TODO は断り、1 通も付けない", async () => {
    const { tools, desk, dir } = ctxOf("secretary", { nodes: TWO });
    await tools.chat_post.handle({ text: "1", todos: [] }); // m1
    desk.chatPost("user", { text: "2" }); // m2
    const before = readFileSync(join(dir, "chat.jsonl"), "utf8");
    expect((await tools.chat_tag.handle({ id: "m1", to: "m9", todos: ["n1"] })).isError).toBe(true);
    expect((await tools.chat_tag.handle({ id: "m2", to: "m1", todos: ["n1"] })).isError).toBe(true);
    expect((await tools.chat_tag.handle({ id: "m1", to: "m2", todos: ["n9"] })).isError).toBe(true);
    expect(readFileSync(join(dir, "chat.jsonl"), "utf8")).toBe(before);
  });
  test("閉じたノードに付いていたタグは、付け直しのとき残せる", async () => {
    const { tools, desk } = ctxOf("secretary", { nodes: TWO });
    await tools.chat_post.handle({ text: "1", todos: ["n1"] });
    expect((await tools.node_edit.handle({ ops: [{ op: "done", id: "n1", note: "済み" }], ...WHY })).isError).toBeFalsy();
    expect(desk.get("n1")?.doneAt).toBeString();
    expect((await tools.chat_tag.handle({ id: "m1", todos: ["n1", "n2"] })).isError).toBeUndefined();
    expect(desk.getMessage("m1")?.todos).toEqual(["n1", "n2"]);
  });
  test("chat_read：その付け先に付いたものだけ・前後・limit。書式は 1 行ずつ", async () => {
    const { tools } = ctxOf("secretary", { nodes: TWO });
    await tools.chat_post.handle({ text: "一つ目", todos: ["n1"] });
    await tools.chat_post.handle({ text: "二つ目", todos: [] });
    await tools.chat_post.handle({ text: "三つ目", todos: ["n1"] });
    const all = text(await tools.chat_read.handle({}));
    expect(all.split("\n")).toHaveLength(3);
    expect(all).toContain("m1");
    const one = text(await tools.chat_read.handle({ todo: "n1" }));
    expect(one).toContain("一つ目");
    expect(one).not.toContain("二つ目");
    expect(text(await tools.chat_read.handle({ before: "m3", limit: 1 }))).toContain("二つ目");
    expect(text(await tools.chat_read.handle({ around: "m2", limit: 3 }))).toContain("m1");
  });
  test("道具から書き込むとき、不正な項目が 1 つでもあれば何も保存しない（node_edit・chat_post・chat_tag）", async () => {
    const { tools, desk, dir } = ctxOf("secretary", { nodes: TWO });
    expect((await tools.chat_post.handle({ text: "base", todos: ["n1"] })).isError).toBeUndefined();
    const snap = () => JSON.stringify({ nodes: desk.nodes, m: desk.messages, todo: readFileSync(join(dir, "todo.json"), "utf8"), chat: readFileSync(join(dir, "chat.jsonl"), "utf8") });
    const before = snap();
    const bad = [
      tools.node_edit.handle({ ops: [{ op: "done", id: "n1" }, { op: "set", id: "n9", title: "x" }], ...WHY }),
      tools.chat_post.handle({ text: "本文", todos: ["n1", "n9"] }),
      tools.chat_post.handle({ text: "本文" }),
      tools.chat_tag.handle({ id: "m9", todos: [] }),
      tools.chat_tag.handle({ id: "m1", todos: ["n9"] }),
    ];
    for (const r of await Promise.all(bad)) expect(r.isError).toBe(true);
    expect(snap()).toBe(before);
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
  test("本文の t の番号を、どのノードか添える（題・状態・期限。ない・済んだもの）。大文字の T や t2.micro は拾わない", () => {
    const { desk } = ctxOf("secretary", {
      nodes: [node("t1", { title: "レビューする", kind: "ai", due: "2026-12-01" }), node("t2", { title: "別件", kind: "ai", doneAt: AT })],
    });
    expect(todoRefs(desk, "t1 と t2 と t9。T10:30 と t2.micro と T1 は別")).toEqual([
      "t1: レビューする（開いている・期限 12/1）",
      "t2: 別件（済んだ）",
      "t9: その ID のものはない（消したか、別の意味かもしれない）",
    ]);
  });
  test("本文の s の番号も添える（作業の状態。待ち・ない・期限つき）。並びは本文に出てきた順で、同じ番号は 1 回", () => {
    const { desk } = ctxOf("secretary", {
      nodes: [node("s1", { title: "ログの整理", kind: "ai", due: "2026-11-26" }), node("s2", { title: "終えた作業", kind: "ai", doneAt: AT }), node("s4", { title: "外の返事", kind: "wait" })],
    });
    expect(todoRefs(desk, "s2 のあと s1、s1 もｓ９は別。S1 と s1.5 と xs1 は拾わない")).toEqual([
      "s2: 終えた作業（済んだ）",
      "s1: ログの整理（開いている・期限 11/26）",
      "s9: その ID のものはない（消したか、別の意味かもしれない）",
    ]);
    expect(todoRefs(desk, "s4 の件")).toEqual(["s4: 外の返事（待ち）"]);
    expect(todoRefs(desk, "番号なし")).toEqual([]);
  });
  test("作業に移った古い t（oldTodo）は、その t の行に「移った先の ID・状態」を添える", () => {
    const { desk } = ctxOf("secretary", { nodes: [node("s1", { title: "秘書の仕事", kind: "ai", oldTodo: "t5", due: "2026-12-02" })] });
    expect(todoRefs(desk, "t5 の件")).toEqual(["t5: 秘書の仕事（s1・開いている・期限 12/2）"]);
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
    const { desk } = ctxOf("secretary", { nodes: [node("t1", { title: "質問", kind: "ai" }), node("t2", { title: "二つ目", kind: "ai" }), node("s1", { title: "作業", kind: "ai" })] });
    const REPLY = "Your normal response will not reach the user. Reply via `chat_post`, and specify related to-dos using `chat_tag`. Send the user's own judgement axes, preferences, and what you learn about people and places to the memory keeper (`memory-keeper`), one line each; it writes `shared/memory/`.";
    const q = desk.chatPost("secretary", { text: "確認です", todos: ["t1"] }).message;
    // 引用だけ（付け先が引用から写る＝To-dos も出る）
    const a = desk.chatPost("user", { text: "はい", replyTo: q.id }).message;
    expect(chatNotice(desk, a)).toBe(`はい\n\nID:${a.id}\nQuote: ${q.id}\nTo-dos: t1\n${REPLY}`);
    // 付け先だけ（複数）
    const b = desk.chatPost("user", { text: "付け先だけ", todos: ["t1", "t2"] }).message;
    expect(chatNotice(desk, b)).toBe(`付け先だけ\n\nID:${b.id}\nTo-dos: t1, t2\n${REPLY}`);
    // 本文の番号だけ（付け先は付かない）。m の番号は行にしない
    const c = desk.chatPost("user", { text: "m1 へ：t1 と s1 です" }).message;
    expect(chatNotice(desk, c)).toBe(`m1 へ：t1 と s1 です\n\nID:${c.id}\nt1: 質問（開いている）\ns1: 作業（開いている）\n${REPLY}`);
    // 詳細の欄から送った（quoteTodo。付け先と同じ ID は 1 回）
    const d = desk.chatPost("user", { text: "t1 の返事", quoteTodo: "t1" }).message;
    expect(chatNotice(desk, d)).toBe(`t1 の返事\n\nID:${d.id}\nTo-dos: t1\nt1: 質問（開いている）\n${REPLY}`);
    // 付け先が外れても、quoteTodo は To-dos に出る
    desk.chatTag("secretary", d.id, []);
    expect(chatNotice(desk, desk.getMessage(d.id)!)).toContain("\nTo-dos: t1\n");
    // 全部あるとき
    const e = desk.chatPost("user", { text: "s1 の件", replyTo: q.id, quoteTodo: "t1" }).message;
    expect(chatNotice(desk, e)).toBe(`s1 の件\n\nID:${e.id}\nQuote: ${q.id}\nTo-dos: t1\ns1: 作業（開いている）\n${REPLY}`);
    // 古い見出し・括弧書きの形は出さない
    expect(chatNotice(desk, e)).not.toMatch(/ユーザーから|サーバーが添えた|付け先：|本文に出てくる/);
  });
  test("届く文の状態：人の葉は、印（新規・返信あり・実施中）で出す", () => {
    const { desk } = ctxOf("secretary", { nodes: [node("t1", { title: "決める", kind: "decide", quote: "元の言葉", link: "https://example.com/x" })] });
    expect(todoRefs(desk, "t1 の件")).toEqual(["t1: 決める（印：新規）"]);
    desk.chatPost("user", { text: "t1 の件", todos: ["t1"] });
    expect(todoRefs(desk, "t1 の件")).toEqual(["t1: 決める（印：実施中）"]);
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
    expect(Object.keys(ctxOf("dev", { archive: false }).tools).sort()).toEqual(["list_agents", "remind_add", "remind_list", "remind_rm", "report", "send", "watch_add"]);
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
    expect(got).toEqual([["/#/chat/m7", "high"], ["/#/agents/dev", "high"], ["/#/flow", "high"]]);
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
