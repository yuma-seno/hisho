// 立て直し（core/recovery.ts）の試験：偽の env で、起動時と落ちたあとの決まりを見る。置き場所・実行体・時計に頼らない
import { describe, expect, test } from "bun:test";
import { newDelivery } from "../lib/core/delivery-types.ts";
import { afterCrash, planBoot, recoverAtBoot, seenOf, type BootEnv } from "../lib/core/recovery.ts";
import type { DeliverOpts } from "../lib/core/delivery-types.ts";
import type { Rec, Saved } from "../lib/core/agent-state.ts";

const saved = (id: string, o: Partial<Saved> = {}): Saved => ({ id, text: `T-${id}`, user: false, from: "", kind: "notice", ...o });

describe("落ちたあと（afterCrash）", () => {
  test("会話に出ていないものは届け直し、3 回目の失敗で諦める。出ているものは本文を送り直さず「続きをやる」1 通にまとめ、送り主を引き継ぐ", () => {
    const a = newDelivery("A", { from: "w1" });
    const b = newDelivery("B", { user: true });
    const c = newDelivery("C", { from: "w2" });
    c.attempts = 2;
    const r = afterCrash([a, b, c], new Set([b.id]), []);
    expect(r.again.map((d) => d.kind)).toEqual(["resume", "peer"]);
    expect(r.again[0].covers).toEqual([{ user: true, from: "", text: "B" }]);
    expect(r.again[1]).toBe(a);
    expect(a.attempts).toBe(1);
    expect(r.gaveUp).toEqual([c]);
  });

  test("届いたものがなければ「続きをやる」は作らない。裏の処理が消えたときは、そのことだけ知らせる", () => {
    const a = newDelivery("A", { from: "w1" });
    const r = afterCrash([a], new Set(), ["watch"]);
    expect(r.again.map((d) => d.kind)).toEqual(["notice", "peer"]);
    expect(r.again[0].text).toContain("watch");
    expect(afterCrash([a], new Set(), []).again.map((d) => d.kind)).toEqual(["peer"]);
  });

  test("前の「続きをやる」がまだ届いていなくても、中身（covers）を新しい「続きをやる」に引き継ぎ、本文としては重ねない", () => {
    const prev = newDelivery("前の続き", { kind: "resume", covers: [{ user: false, from: "w9", text: "元の依頼" }] });
    const x = newDelivery("X", { user: true });
    const r = afterCrash([prev, x], new Set([x.id]), []);
    expect(r.again.length).toBe(1);
    expect(r.again[0].covers).toEqual([{ user: false, from: "w9", text: "元の依頼" }, { user: true, from: "", text: "X" }]);
  });

  test("seenOf：実行体が取り込んだと知らせた（taken）ものも届いたものとして数える", () => {
    const t = newDelivery("t");
    t.taken = true;
    const u = newDelivery("u");
    expect([...seenOf([t, u], new Set(["z"]))].sort()).toEqual(["z", t.id].sort());
  });

  test("全エージェント停止で閉じたときは「異常終了」と言わず、届け直しの回数も数えない（3 回で諦めない）", () => {
    const a = newDelivery("A", { from: "w1" });
    a.attempts = 2;
    const seen = newDelivery("B", { user: true });
    const r = afterCrash([a, seen], new Set([seen.id]), [], "pause");
    expect(r.gaveUp).toEqual([]);
    expect(r.again.map((d) => d.kind)).toEqual(["resume", "peer"]);
    expect(r.again[0].text).toContain("全エージェント停止で作業が止まった");
    expect(r.again[0].text).not.toContain("異常終了");
    expect(a.attempts).toBe(2); // 数えない
    // 裏の処理だけが止まったときも、停止に合う文にする
    const n = afterCrash([newDelivery("C", { from: "w1" })], new Set(), ["watch"], "pause");
    expect(n.again[0].kind).toBe("notice");
    expect(n.again[0].text).toContain("全エージェント停止で会話のプロセスが止まった");
    expect(n.again[0].text).toContain("watch");
    // 落ちたときは今までどおり（3 回目で諦め、文面は異常終了）
    const c = newDelivery("D", { from: "w1" });
    c.attempts = 2;
    expect(afterCrash([c], new Set(["x"]), []).gaveUp).toEqual([c]);
    const e = newDelivery("E");
    expect(afterCrash([e], new Set([e.id]), []).again[0].text).toContain("異常終了で作業が止まった");
  });
});

describe("起動時の計画（planBoot）", () => {
  test("起動し直しで失われた待ち受け（watch_add）は、本人に知らせる。自動では再開しない", () => {
    const told: string[] = [];
    const rec = { id: "s1", watches: ["承認を待つ"] } as unknown as Rec;
    recoverAtBoot({
      agentNames: () => ["w1"],
      rec: () => rec,
      save: () => {},
      createdBy: () => true,
      confirmDelivered: () => new Set(),
      killLeftover: () => {},
      takeRetiredPending: () => [],
      loadAgents: () => {},
      hasAgent: () => true,
      notify: (_to: string, body: string) => void told.push(body),
      deliver: () => {},
      log: () => {},
      secretary: "sec",
    } as unknown as BootEnv);
    expect(told.some((t) => t.includes("承認を待つ"))).toBe(true);
    expect((rec as { watches?: string[] }).watches).toBeUndefined();
  });

  test("何も控えがなければ何もしない。作業の途中だけ（届け途中なし）でも続きをやる。届け途中があれば、出ているものがあるときだけ続きをやる", () => {
    expect(planBoot("a", { pending: [], busy: false, tasks: [], seen: new Set() })).toBeNull();
    expect(planBoot("a", { pending: [], busy: true, tasks: [], seen: new Set() })?.resume).toBe(true);
    expect(planBoot("a", { pending: [saved("1")], busy: true, tasks: [], seen: new Set() })?.resume).toBe(false);
    const p = planBoot("a", { pending: [saved("1", { user: true }), saved("2", { from: "w1", kind: "peer" })], busy: false, tasks: [], seen: new Set(["1"]) })!;
    expect(p.resume).toBe(true);
    expect(p.covers).toEqual([{ user: true, from: "", text: "T-1" }]);
    expect(p.unseen.map((s) => s.id)).toEqual(["2"]);
  });

  test("控えに出ていない「続きをやる」の covers も捨てない（落ちたあとと同じに引き継ぐ）。続きをやるを新しく作るときは、重ねて届けない", () => {
    const prev = saved("r", { kind: "resume", covers: [{ user: false, from: "w9", text: "元の依頼" }] });
    const p = planBoot("a", { pending: [prev, saved("1", { user: true })], busy: false, tasks: [], seen: new Set(["1"]) })!;
    expect(p.covers).toEqual([{ user: false, from: "w9", text: "元の依頼" }, { user: true, from: "", text: "T-1" }]);
    expect(p.unseen).toEqual([]);
    // 届いたものがなければ、前の「続きをやる」は本文のまま（covers つき）届け直す
    const q = planBoot("a", { pending: [prev, saved("2", { from: "w1", kind: "peer" })], busy: false, tasks: [], seen: new Set() })!;
    expect(q.resume).toBe(false);
    expect(q.unseen.map((s) => s.id)).toEqual(["r", "2"]);
    expect(q.unseen[0].covers).toEqual(prev.covers);
  });
});

function boot(o: { recs?: Record<string, Rec>; conv?: Set<string>; seen?: Record<string, string[]>; retired?: { agent: string; p: Saved }[]; agents?: string[]; notes?: string[] } = {}) {
  const log: string[] = [];
  const asked: [string, string | undefined][] = [];
  const out = { notices: [] as [string, string, DeliverOpts | undefined][], delivered: [] as [string, string, DeliverOpts][], logs: [] as string[] };
  const recs = o.recs ?? {};
  const agents = new Set(o.agents ?? ["sec", "w1"]);
  const env: BootEnv = {
    secretary: "sec",
    recorded: () => Object.keys(recs),
    rec: (a) => recs[a],
    save: (a) => void log.push(`save ${a}`),
    reap: (a) => void log.push(`reap ${a}`),
    hasConversation: (id, runtime) => (asked.push(["has", runtime]), o.conv?.has(id) ?? false),
    confirmDelivered: (id, ids, runtime) => (asked.push(["confirm", runtime]), new Set((o.seen?.[id] ?? []).filter((x) => ids.includes(x)))),
    takeRetiredPending: () => o.retired ?? [],
    loadAgents: () => void log.push("load"),
    hasAgent: (n) => agents.has(n),
    notify: (to, body, opts) => void out.notices.push([to, body, opts]),
    deliver: (a, t, opts) => void out.delivered.push([a, t, opts]),
    startupNotes: () => o.notes ?? [],
    log: (s) => void out.logs.push(s),
  };
  recoverAtBoot(env);
  return { ...out, log, recs, asked };
}

describe("起動時の立て直し（recoverAtBoot）", () => {
  test("止める・控えを空にする → 定義を読む → 続きを頼む・届け直す → 秘書に知らせる、の順。控えの pending・busy・tasks・retiredAt は外す", () => {
    const x = boot({
      recs: { w1: { id: "s1", pending: [saved("1", { user: true }), saved("2", { from: "sec", kind: "peer" })], busy: true, tasks: ["watch"], retiredAt: "x" } as Rec },
      conv: new Set(["s1"]),
      seen: { s1: ["1"] },
    });
    expect(x.log).toEqual(["reap w1", "save w1", "load"]);
    expect(x.recs.w1).toMatchObject({ pending: undefined, busy: undefined, tasks: undefined, retiredAt: undefined });
    expect(x.notices[0][0]).toBe("w1");
    expect(x.notices[0][1]).toContain("サーバー停止で作業が止まった");
    expect(x.notices[0][1]).toContain("watch");
    expect(x.notices[0][2]).toMatchObject({ kind: "resume", covers: [{ user: true, text: "T-1" }] });
    expect(x.delivered.map((d) => [d[0], d[1], d[2].id])).toEqual([["w1", "T-2", "2"]]);
    expect(x.notices.at(-1)![0]).toBe("sec");
  });

  test("初めての起動（控えが空）でも、秘書がいれば、秘書に起動の知らせが届く（導入の聞き取りは、この知らせで始まる）。秘書がいなければ届けない", () => {
    const first = boot({ recs: {} });
    expect(first.notices.map((n) => n[0])).toEqual(["sec"]);
    expect(first.notices[0][1]).toContain("サーバーが起動した");
    expect(boot({ recs: {}, agents: ["w1"] }).notices).toEqual([]);
  });

  test("新しい版の控え（version が今より大きい）は、会話 ID だけ使い、届け途中・作業中・裏の処理は引き継がない（書き戻されないので、読んで配ると起動のたびに同じものが届く）。ふつうの版は引き継ぐ", () => {
    const mk = (version?: number) => ({ w1: { version, id: "s1", pending: [saved("1", { user: true }), saved("2", { from: "sec", kind: "peer" })], busy: true, tasks: ["watch"] } as Rec });
    const n = boot({ recs: mk(2), conv: new Set(["s1"]), seen: { s1: ["1"] } });
    expect(n.notices.filter((x) => x[0] === "w1")).toEqual([]);
    expect(n.delivered).toEqual([]);
    expect(n.recs.w1.id).toBe("s1");
    const same = boot({ recs: mk(1), conv: new Set(["s1"]), seen: { s1: ["1"] } });
    expect(same.notices.some((x) => x[0] === "w1")).toBe(true);
    expect(same.delivered.length).toBe(1);
  });

  test("届け直すチャットの書き込みは、チャットの書き込みの ID（chat）を持ったまま届け直す", () => {
    const x = boot({ recs: { w1: { id: "s1", pending: [saved("1", { user: true, chat: "m7" })] } as Rec }, conv: new Set(["s1"]), seen: {} });
    expect(x.delivered.map((d) => [d[1], d[2].chat])).toEqual([["T-1", "m7"]]);
  });

  test("会話の有無・届いたかの確かめは、控えに書かれた実行体（runtime）を渡して行う。無ければ undefined（既定）", () => {
    const x = boot({
      recs: { w1: { id: "s1", runtime: "alt", pending: [saved("1", { from: "sec", kind: "peer" })] } as Rec, w2: { id: "s2", pending: [saved("2", { from: "sec", kind: "peer" })] } as Rec },
      conv: new Set(["s1", "s2"]),
      agents: ["sec", "w1", "w2"],
    });
    expect(x.asked).toEqual([["has", "alt"], ["confirm", "alt"], ["has", undefined], ["confirm", undefined]]);
  });

  test("会話ファイルがなければ、作業の途中でも続きをやるを頼まず、届け途中の本文はそのまま届け直す", () => {
    const x = boot({ recs: { w1: { id: "s1", busy: true, pending: [saved("1", { from: "sec", kind: "peer" })] } as Rec }, conv: new Set(), seen: { s1: ["1"] } });
    expect(x.notices.filter((n) => n[0] === "w1")).toEqual([]);
    expect(x.delivered.map((d) => d[1])).toEqual(["T-1"]);
  });

  test("作業中の控えだけ（届け途中なし）は、会話ファイルがあれば続きをやるを頼み、なければ頼まない。届け途中が taken のものは、会話ファイルに出ていなくても届いたものとして続きをやるにまとめる", () => {
    const withConv = boot({ recs: { w1: { id: "s1", busy: true } as Rec }, conv: new Set(["s1"]) });
    expect(withConv.notices.find((n) => n[0] === "w1")![2]).toMatchObject({ kind: "resume" });
    expect(boot({ recs: { w1: { id: "s1", busy: true } as Rec }, conv: new Set() }).notices.filter((n) => n[0] === "w1")).toEqual([]);
    const t = boot({ recs: { w1: { id: "s1", pending: [saved("1", { user: true, taken: true })] } as Rec }, conv: new Set(["s1"]), seen: {} });
    expect(t.notices.find((n) => n[0] === "w1")![2]).toMatchObject({ kind: "resume", covers: [{ user: true, text: "T-1" }] });
    expect(t.delivered).toEqual([]);
  });

  test("裏の処理だけ消えたとき（届け途中も作業中もなし）は、続きをやるにせず、消えたことだけ知らせる", () => {
    const x = boot({ recs: { w1: { id: "s1", tasks: ["watch"] } as Rec }, conv: new Set(["s1"]) });
    const n = x.notices.find((m) => m[0] === "w1")!;
    expect(n[1]).toContain("サーバーを起動し直した");
    expect(n[1]).toContain("watch");
    expect(n[2]?.kind).toBeUndefined();
  });

  test("しまわれたエージェント宛ての届け途中は、送り主（いれば）に知らせる。しまわれたものの控えは、ユーザーの分はログだけ", () => {
    const x = boot({
      recs: { gone: { id: "g", pending: [saved("1", { from: "sec", kind: "peer" }), saved("2", { user: true })] } as Rec },
      retired: [
        { agent: "old", p: saved("3", { from: "w1", kind: "peer", text: "<x>本文</x>" }) },
        { agent: "old", p: saved("4", { user: true, text: "ユーザーの" }) },
      ],
    });
    const to = x.notices.map((n) => n[0]);
    expect(to).toContain("w1");
    expect(x.notices.find((n) => n[0] === "w1")![1]).toContain("old は定義がしまわれた");
    expect(x.notices.find((n) => n[0] === "w1")![1]).toContain("本文");
    expect(x.notices.find((n) => n[0] === "sec" && n[1].includes("gone は定義がしまわれている"))).toBeDefined();
    expect(x.delivered).toEqual([]);
    expect(x.logs.some((l) => l.includes("ユーザーの"))).toBe(true);
  });

  test("起動のとき分かった記録の壊れ（startupNotes）は、見張りの確かめの知らせのあとに、1 件 1 通で秘書に送る。秘書がいなければ送らない", () => {
    const x = boot({ notes: ["todo.json が壊れていた", "別の壊れ"] });
    expect(x.notices.map((n) => n[0])).toEqual(["sec", "sec", "sec"]);
    expect(x.notices[0][1]).toContain("list_agents");
    expect(x.notices[1][1]).toBe("todo.json が壊れていた");
    expect(x.notices[2][1]).toBe("別の壊れ");
    expect(boot({ notes: ["n"], agents: ["w1"] }).notices).toEqual([]);
  });
});
