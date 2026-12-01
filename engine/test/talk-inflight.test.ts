// 送信の控え・区分の名前（talk-logic.js・turns.js・refs-logic.js）。画面（DOM）を立てず、関数を直接呼ぶ。Web Storage は差し替える
import { describe, expect, test } from "bun:test";
import { draftKey, inflightAck, inflightAdd, inflightAdopt, inflightHas, inflightResend, inflightRetry, inflightSettle, isNonce, makeNonce, submitChat, webStore } from "../public/js/views/talk-logic.js";
import { readFileSync } from "node:fs";
import { CHAT_NONCE } from "../lib/web/ws.ts";
import { REF_LOOKUP_MAX } from "../public/js/protocol.js";
import { makeOldRefs, makeRefLinks, movedWork, oldRefKey, pullTodo, resolveT, workFocus } from "../public/js/refs-logic.js";
import { turnName } from "../public/js/views/turns.js";

// Web Storage の代わり（length・key(i)・getItem・setItem・removeItem）。limit 件までしか入らない
const fakeStorage = (limit = Infinity) => {
  const mp = new Map<string, string>();
  return {
    mp,
    get length() {
      return mp.size;
    },
    key: (i: number) => [...mp.keys()][i] ?? null,
    getItem: (k: string) => mp.get(k) ?? null,
    setItem: (k: string, v: string) => {
      if (mp.size >= limit && !mp.has(k)) throw new Error("quota");
      mp.set(k, v);
    },
    removeItem: (k: string) => void mp.delete(k),
  };
};

describe("控えの置き場（webStore）と、前の版の控えの引き取り", () => {
  test("prefix 付きで置き、自分のキーだけ数える。入りきらなければ false。壊れた値は undefined", () => {
    const ss = fakeStorage(1);
    const st = webStore(ss);
    expect(st.set("inflight.a", { text: "x" })).toBe(true);
    expect(st.set("inflight.b", { text: "y" })).toBe(false);
    expect(st.get("inflight.a")).toEqual({ text: "x" });
    ss.mp.set("other", "1");
    ss.mp.set("ws.inflight.bad", "{");
    expect(st.keys().sort()).toEqual(["inflight.a", "inflight.bad"]);
    expect(st.get("inflight.bad")).toBeUndefined();
    st.del("inflight.a");
    expect(st.get("inflight.a")).toBeUndefined();
  });
  test("前の版が localStorage に置いた控えは、このタブへ移し、元は消す。ほかのキーには触らない", () => {
    const old = webStore(fakeStorage());
    old.set("inflight.n1", { text: "a", ts: 1 });
    old.set("theme", "dark");
    const to = webStore(fakeStorage());
    expect(inflightAdopt(old, to)).toBe(1);
    expect(to.get("inflight.n1")).toEqual({ text: "a", ts: 1 });
    expect(old.get("inflight.n1")).toBeUndefined();
    expect(old.get("theme")).toBe("dark");
  });
  test("移し先に同じ nonce があれば上書きしない。移せなければ数えない", () => {
    const old = webStore(fakeStorage());
    old.set("inflight.n1", { text: "古" });
    const to = webStore(fakeStorage());
    to.set("inflight.n1", { text: "新" });
    expect(inflightAdopt(old, to)).toBe(0);
    expect(to.get("inflight.n1")).toEqual({ text: "新" });
    old.set("inflight.n2", { text: "b" });
    expect(inflightAdopt(old, webStore(fakeStorage(0)))).toBe(0);
  });
  test("ほかのタブ（別の sessionStorage）の控えは見えないので、消されない。同じタブでは、読み込み直しても残る", () => {
    const tabA = webStore(fakeStorage());
    const tabB = webStore(fakeStorage());
    inflightAdd(tabA, new Map(), "n1", { text: "A の", images: ["x"], ts: 1 });
    expect(inflightRetry(tabB, new Map())).toEqual([]);
    expect(inflightSettle(tabB, new Map(), [])).toEqual([]);
    expect(inflightRetry(tabA, new Map()).map((f) => f.nonce)).toEqual(["n1"]); // 読み込み直した A（画像はない）に残っている
  });
});

describe("エージェントの会話の控えは、秘書チャットから送り直さない（nonce の形）", () => {
  // 秘書チャット側（talk.js）の「localStorage から移す → つないで送り直す」を、関数で通す
  const pass = (local: ReturnType<typeof webStore>) => {
    const tab = webStore(fakeStorage());
    inflightAdopt(local, tab);
    expect(tab.keys().filter((k) => k.startsWith("inflight.chat:"))).toEqual([]); // 秘書チャットの置き場には入れない
    return inflightResend(tab, new Map());
  };
  test("前の版の控え（inflight.chat:<名前>）は、秘書チャットへは移さず送り直さず、同じ localStorage の draftKey(<名前>) へ名前を替えて移す（元は消える）。すでにあれば上書きしない", () => {
    const local = webStore(fakeStorage());
    local.set("inflight.chat:workspace-dev", { text: "古い続けて", ts: 1 });
    local.set("inflight.chat:other", { text: "別", ts: 1 });
    local.set(draftKey("other"), { text: "新しい別", ts: 2 });
    local.set("theme", "dark");
    expect(pass(local)).toEqual([]);
    expect(local.get("inflight.chat:workspace-dev")).toBeUndefined();
    expect(local.get(draftKey("workspace-dev"))).toEqual({ text: "古い続けて", ts: 1 });
    expect(local.get("inflight.chat:other")).toBeUndefined();
    expect(local.get(draftKey("other"))).toEqual({ text: "新しい別", ts: 2 }); // 移し先にあるものは上書きしない
    expect(local.get("theme")).toBe("dark");
  });
  test("今の名前（draftKey）の控えには触らない。ほかの形違いの控えは、移さず捨てる", () => {
    const local = webStore(fakeStorage());
    local.set(draftKey("workspace-dev"), { text: "続けて", ts: 1 });
    local.set("inflight.ws-dup", { text: "別の画面", ts: 1 });
    expect(pass(local)).toEqual([]);
    expect(local.get(draftKey("workspace-dev"))).toEqual({ text: "続けて", ts: 1 });
    expect(local.get("inflight.ws-dup")).toBeUndefined();
    expect(local.keys()).toEqual([draftKey("workspace-dev")]);
  });
  test("inflightHas は、形の違う nonce に false を返す（控えがあっても）", () => {
    const st = webStore(fakeStorage());
    st.set("inflight.chat:workspace-dev", { text: "x", ts: 1 });
    st.set("inflight.n1", { text: "y", ts: 1 });
    expect(inflightHas(st, "chat:workspace-dev")).toBe(false);
    expect(inflightHas(st, "n1")).toBe(true);
    expect(inflightHas(st, undefined)).toBe(false);
  });
  test("chat.js は、控えのキーを draftKey で作り、inflight.chat: を直に書かない（DOM が要り関数を呼べないので、中身を読んで守る）", () => {
    const src = readFileSync(new URL("../public/js/views/chat.js", import.meta.url), "utf8");
    expect(src).toContain("draftKey(");
    expect(src.match(/draftKey[(]/g)!.length).toBeGreaterThanOrEqual(3);
    expect(src).not.toContain("inflight.chat:");
  });
  test("エージェントの会話の控えのキーは、秘書チャットの控えの前置き（inflight.）と重ならない", () => {
    expect(draftKey("workspace-dev").startsWith("inflight.")).toBe(false);
    expect(isNonce(draftKey("workspace-dev"))).toBe(false);
  });
  test("正しい形の nonce の控えは、今までどおり移って送り直される（エージェントの控えと一緒にあっても）", () => {
    const local = webStore(fakeStorage());
    const nonce = makeNonce();
    local.set("inflight." + nonce, { text: "秘書へ", ts: 2 });
    local.set("inflight.chat:workspace-dev", { text: "続けて", ts: 1 });
    expect(pass(local)).toMatchObject([{ nonce, text: "秘書へ" }]);
  });
  test("移し終えたあとの置き場に形の違う控えが混ざっていても、送り直しに入らず、窓の確かめ・数にも入らない", () => {
    const tab = webStore(fakeStorage());
    tab.set("inflight.chat:workspace-dev", { text: "続けて", ts: 1 });
    expect(inflightResend(tab, new Map())).toEqual([]);
    expect(inflightRetry(tab, new Map())).toEqual([]);
  });
  test("isNonce は makeNonce の形だけを通し、サーバーの形（CHAT_NONCE）と同じ答えを返す", () => {
    const good = [makeNonce(), makeNonce(0, () => 0), makeNonce(Date.now(), () => 0.999999), "n1"];
    const bad = ["", "chat:workspace-dev", "chat:", "ws-dup", "n", "nA", "n-1", "n1 ", "x1", "n1\n", "n" +"a".repeat(41), undefined, null, 5];
    for (const x of good) {
      expect(isNonce(x)).toBe(true);
      expect(CHAT_NONCE.test(x)).toBe(true);
    }
    for (const x of bad) {
      expect(isNonce(x)).toBe(false);
      expect(typeof x === "string" && CHAT_NONCE.test(x)).toBe(false); // 文字でないものは、サーバーが型で先に断る（RegExp は null を "null" にして通してしまう）
    }
  });
});

describe("前の版の控え（imageCount がなく、images に中身がある）", () => {
  test("images の中身で数える。画像を落とさず、lost にしない。中身がなければ画像なし", () => {
    const st = webStore(fakeStorage());
    st.set("inflight.no1", { text: "古い", images: ["a", "b"], ts: 1 });
    st.set("inflight.no2", { text: "画像なし", ts: 2 });
    const [a, b] = inflightRetry(st, new Map());
    expect(a.images).toEqual(["a", "b"]);
    expect(a.lost).toBe(false);
    expect(b.images).toEqual([]);
    expect(b.lost).toBe(false);
    expect(inflightResend(st, new Map()).map((f) => f.nonce)).toEqual(["no1", "no2"]);
  });
  test("新しい形で画像を失ったもの（imageCount > 持っている枚数）は lost。ページに画像があれば lost でない", () => {
    const st = webStore(fakeStorage());
    st.set("inflight.n1", { text: "a", imageCount: 2, ts: 1 });
    expect(inflightRetry(st, new Map())[0].lost).toBe(true);
    expect(inflightRetry(st, new Map([["n1", ["x", "y"]]]))[0].lost).toBe(false);
  });
});

describe("つないで最初の窓（inflightSettle）・送り直し（inflightResend）", () => {
  const setup = () => {
    const st = webStore(fakeStorage());
    inflightAdd(st, new Map(), "nlostin", { text: "窓にある", todo: "t1", images: ["x"], ts: 1 });
    inflightAdd(st, new Map(), "nlostout", { text: "窓にない", todo: "t2", images: ["x"], ts: 2 });
    inflightAdd(st, new Map(), "nplainout", { text: "文だけ", ts: 3 });
    return st;
  };
  const items = [{ id: "m5", by: "user", nonce: "nlostin" }, { id: "m6", by: "secretary" }, null];
  test("窓に同じ nonce があれば、書けているので黙って消す（書く欄に戻さない）", () => {
    const st = setup();
    const back = inflightSettle(st, new Map(), items);
    expect(back.map((f: { text: string }) => f.text)).not.toContain("窓にある");
    expect(st.get("inflight.nlostin")).toBeUndefined();
  });
  test("窓になく画像を失ったものは、書けていないので消し、文と付け先を返す。画像のないものは残して送り直す", () => {
    const st = setup();
    expect(inflightSettle(st, new Map(), items)).toEqual([{ text: "窓にない", todo: "t2" }]);
    expect(st.get("inflight.nlostout")).toBeUndefined();
    expect(st.keys()).toEqual(["inflight.nplainout"]);
  });
  test("窓にある文だけの控えは消える（送り直しで二重に書かない）。画像がページにあって窓にないものは、そのまま", () => {
    const st = webStore(fakeStorage());
    const mem = new Map();
    inflightAdd(st, mem, "na", { text: "文", ts: 1 });
    inflightAdd(st, mem, "nb", { text: "画像", images: ["x"], ts: 2 });
    expect(inflightSettle(st, mem, [{ id: "m1", nonce: "na" }])).toEqual([]);
    expect(st.keys()).toEqual(["inflight.nb"]);
  });
  test("つなぎ直しで送るのは lost でないものだけ", () => {
    const st = setup();
    expect(inflightResend(st, new Map()).map((f: { nonce: string }) => f.nonce)).toEqual(["nplainout"]);
  });
});

describe("送る（submitChat）", () => {
  const mk = () => ({ sent: [] as unknown[], st: webStore(fakeStorage()), mem: new Map() });
  test("読み取り専用なら、控えも置かず送らない", () => {
    const x = mk();
    const r = submitChat({ st: x.st, mem: x.mem, readOnly: true, text: "a", send: (m: unknown) => (x.sent.push(m), true) });
    expect(r).toMatchObject({ ok: false, why: "readonly" });
    expect(x.sent).toEqual([]);
    expect(x.st.keys()).toEqual([]);
  });
  test("控えと同じ nonce で送る。チャットから送るなら todo は付けない", () => {
    const x = mk();
    const r = submitChat({ st: x.st, mem: x.mem, readOnly: false, text: "a", images: ["i"], send: (m: unknown) => (x.sent.push(m), true), nonce: "nn", now: 7 });
    expect(r).toMatchObject({ ok: true, why: "", nonce: "nn" });
    expect(x.sent).toEqual([{ type: "chatSend", nonce: "nn", text: "a", images: ["i"] }]);
    expect(x.st.get("inflight.nn")).toMatchObject({ text: "a", todo: null, imageCount: 1, ts: 7 });
  });
  test("詳細の欄から送るなら、付け先の TODO を todo に入れて送り、控えにも残す（送り直し・戻しで付け先が変わらない）", () => {
    const x = mk();
    submitChat({ st: x.st, mem: x.mem, readOnly: false, text: "a", todo: "t7", send: (m: unknown) => (x.sent.push(m), true), nonce: "nn", now: 7 });
    expect(x.sent).toEqual([{ type: "chatSend", nonce: "nn", text: "a", images: undefined, todo: "t7" }]);
    expect(x.st.get("inflight.nn")).toMatchObject({ todo: "t7" });
    expect(inflightResend(x.st, x.mem)[0]).toMatchObject({ nonce: "nn", todo: "t7" });
  });
  test("引用して送るなら、元の ID を replyTo に入れて送り、控えにも残す（送り直し・戻しで引用が消えない）。引用がなければ replyTo は付けない", () => {
    const x = mk();
    submitChat({ st: x.st, mem: x.mem, readOnly: false, text: "a", replyTo: "m111", send: (m: unknown) => (x.sent.push(m), true), nonce: "nn", now: 7 });
    expect(x.sent).toEqual([{ type: "chatSend", nonce: "nn", text: "a", images: undefined, replyTo: "m111" }]);
    expect(x.st.get("inflight.nn")).toMatchObject({ replyTo: "m111" });
    expect(inflightResend(x.st, x.mem)[0]).toMatchObject({ nonce: "nn", replyTo: "m111" });
    submitChat({ st: x.st, mem: x.mem, readOnly: false, text: "b", send: (m: unknown) => (x.sent.push(m), true), nonce: "n2" });
    expect(x.sent[1]).not.toHaveProperty("replyTo");
    expect(x.st.get("inflight.n2")).not.toHaveProperty("replyTo");
  });
  test("引用つきの送信が断られたら、戻すもの（inflightAck）に replyTo が付く（書く欄の上の引用を元に戻せる）。画像を失った控えを書く欄に戻すとき（inflightSettle）も同じ", () => {
    const x = mk();
    submitChat({ st: x.st, mem: x.mem, readOnly: false, text: "a", replyTo: "m111", send: () => true, nonce: "n1" });
    expect(inflightAck(x.st, x.mem, { nonce: "n1", error: "だめ" })).toMatchObject({ text: "a", replyTo: "m111", error: "だめ" });
    const mem2 = new Map();
    submitChat({ st: x.st, mem: mem2, readOnly: false, text: "b", replyTo: "m5", images: ["i"], send: () => true, nonce: "n2" });
    expect(inflightSettle(x.st, new Map(), [])).toEqual([{ text: "b", todo: null, replyTo: "m5" }]);
  });
  test("つながっていなければ offline で控えを消す。控えが残せなければ送らない", () => {
    const x = mk();
    const r = submitChat({ st: x.st, mem: x.mem, readOnly: false, text: "a", send: () => false, nonce: "n1" });
    expect(r).toMatchObject({ ok: false, why: "offline" });
    expect(x.st.keys()).toEqual([]);
    const sent: unknown[] = [];
    const r2 = submitChat({ st: webStore(fakeStorage(0)), mem: new Map(), readOnly: false, text: "a", send: (m: unknown) => (sent.push(m), true) });
    expect(r2).toMatchObject({ ok: false, why: "backup" });
    expect(sent).toEqual([]);
  });
});

describe("区分の名前（turnName）・作業に移った古い t（movedWork）", () => {
  test("机の turnNames を先に引く（記録に残る前の段 now・soon なども）。なければ値のまま。undefined は undefined", () => {
    const desk = { turnNames: { now: "いま", you: "あなた" } };
    expect(turnName(desk, "now")).toBe("いま");
    expect(turnName(desk, "you")).toBe("あなた");
    expect(turnName(desk, "zzz")).toBe("zzz");
    expect(turnName(desk, undefined)).toBeUndefined();
    expect(turnName(undefined, "zzz")).toBe("zzz");
  });
  test("作業に移った古い t は、作業の oldTodo で引く。t07 のような 0 付きは番号で見る。なければ undefined", () => {
    const desk = { works: [{ id: "s3", oldTodo: "t190", title: "a" }, { id: "s4", title: "b" }] };
    expect(movedWork(desk, "190")?.id).toBe("s3");
    expect(movedWork(desk, "0190")?.id).toBe("s3");
    expect(movedWork(desk, "191")).toBeUndefined();
    expect(movedWork(desk, "0")).toBeUndefined();
    expect(movedWork(desk, "x")).toBeUndefined();
    expect(movedWork({}, "190")).toBeUndefined();
  });
});

describe("古い作業・TODO の入れ物（makeOldRefs）：知らない番号だけサーバーに頼む", () => {
  const mk = (ok = true) => {
    const asks: string[][] = [];
    const queue: (() => void)[] = [];
    const o = makeOldRefs((ids: string[]) => (asks.push(ids), ok), (fn: () => void) => queue.push(fn), 3);
    return { o, asks, run: () => queue.splice(0).forEach((f) => f()) };
  };
  test("同じ描画で出会った番号は 1 通にまとめて頼む。同じ番号は答えが来るまで 1 度だけ。上限ごとに分ける", () => {
    const { o, asks, run } = mk();
    for (const k of ["t2", "t8", "t2", "s1", "t9"]) o.want(k);
    expect(asks).toEqual([]); // 描画が終わるまで送らない
    run();
    expect(asks).toEqual([["t2", "t8", "s1"], ["t9"]]);
    o.want("t2");
    run();
    expect(asks).toHaveLength(2);
    expect(o.waiting("t2")).toBe(true);
  });
  test("答えの作業は、番号でも作業の ID でも引ける。「ない」と答えた番号はリンクにならず、もう頼まない", () => {
    const { o, asks, run } = mk();
    o.want("t2");
    o.want("t999");
    run();
    o.take({ works: { t2: { id: "s1", title: "古い作業" }, t999: null } });
    expect(o.get("t2")?.id).toBe("s1");
    expect(o.get("s1")?.title).toBe("古い作業");
    expect(o.get("t999")).toBeUndefined();
    expect(o.waiting("t2")).toBe(false);
    expect(o.waiting("t999")).toBe(false);
    o.want("t999");
    o.want("t2");
    run();
    expect(asks).toHaveLength(1);
  });
  test("送れなかった（つながっていない）番号・つなぎが切れて答えが来なかった番号は、次に出会ったときにまた頼む", () => {
    const a = mk(false);
    a.o.want("t2");
    a.run();
    expect(a.o.waiting("t2")).toBe(false);
    a.o.want("t2");
    a.run();
    expect(a.asks).toHaveLength(2);
    const b = mk();
    b.o.want("t3");
    b.run();
    b.o.lost();
    expect(b.o.waiting("t3")).toBe(false);
    b.o.want("t3");
    b.run();
    expect(b.asks).toHaveLength(2);
  });
});

describe("頼めない番号は頼まず、「ない」の答えはつなぎ直すと取り直す", () => {
  test("oldRefKey：t・s と 1 以上の安全な整数だけ。0 付きは数に直す。t0・s0・桁あふれ・形の違うものは null", () => {
    expect(oldRefKey("t", "2")).toBe("t2");
    expect(oldRefKey("s", "03")).toBe("s3");
    expect(oldRefKey("t", "0")).toBeNull();
    expect(oldRefKey("s", "00")).toBeNull();
    expect(oldRefKey("t", "1000000000000000000000")).toBeNull(); // Number にすると 1e+21 になる
    expect(oldRefKey("t", "9007199254740993")).toBeNull(); // 安全な整数を超える
    expect(oldRefKey("t", "9007199254740991")).toBe("t9007199254740991");
    expect(oldRefKey("m", "3")).toBeNull();
    expect(oldRefKey("S", "3")).toBeNull();
    expect(oldRefKey("t", "abc")).toBeNull();
    expect(oldRefKey("t", "")).toBeNull();
  });
  test("workFocus：#/tasks/s03 は s3。s0・S3・abc はそのまま（見つかりません）", () => {
    expect(workFocus("s03")).toBe("s3");
    expect(workFocus("s3")).toBe("s3");
    expect(workFocus("s0")).toBe("s0");
    expect(workFocus("S3")).toBe("S3");
    expect(workFocus("abc")).toBe("abc");
    expect(workFocus(undefined)).toBe("");
    expect(workFocus(null)).toBe("");
  });
  test("makeOldRefs.want：頼めない形（abc・S3・t0・桁あふれ）は頼まず、答え待ちにもならない", () => {
    const asks: string[][] = [];
    const queue: (() => void)[] = [];
    const o = makeOldRefs((ids: string[]) => (asks.push(ids), true), (fn: () => void) => queue.push(fn));
    for (const k of ["abc", "S3", "t0", "s0", "t1e+21", "t1000000000000000000000", "", undefined as any, "t2"]) o.want(k);
    queue.splice(0).forEach((f) => f());
    expect(asks).toEqual([["t2"]]);
    for (const k of ["abc", "S3", "t0", "t1e+21"]) expect(o.waiting(k)).toBe(false);
  });
  test("既定の 1 通の数は、サーバーと共有する REF_LOOKUP_MAX", () => {
    const asks: string[][] = [];
    const queue: (() => void)[] = [];
    const o = makeOldRefs((ids: string[]) => (asks.push(ids), true), (fn: () => void) => queue.push(fn));
    for (let i = 1; i <= REF_LOOKUP_MAX + 1; i++) o.want(`t${i}`);
    queue.splice(0).forEach((f) => f());
    expect(asks.map((a) => a.length)).toEqual([REF_LOOKUP_MAX, 1]);
  });
  test("つなぎ直すと、「ない」の答えは忘れて取り直す。見つかった作業は残す", () => {
    const asks: string[][] = [];
    const queue: (() => void)[] = [];
    const o = makeOldRefs((ids: string[]) => (asks.push(ids), true), (fn: () => void) => queue.push(fn));
    const run = () => queue.splice(0).forEach((f) => f());
    o.want("t2");
    o.want("t999");
    run();
    o.take({ works: { t2: { id: "s1", title: "古い作業" }, t999: null } });
    o.want("t999");
    run();
    expect(asks).toHaveLength(1); // ない番号は、つながっている間は頼み直さない
    o.lost();
    expect(o.get("t2")?.id).toBe("s1");
    o.want("t999");
    o.want("t2");
    run();
    expect(asks).toEqual([["t2", "t999"], ["t999"]]);
  });
});

// 文の中の番号をリンクにする側の組み立て（refs.js の中身）。DOM の代わりに、所（root）を文字列で表し、relink が find を呼んでリンクにできた分を数える
describe("makeRefLinks：答え待ちの所を、答えのあとと、つなぎ直したあとにリンクにする", () => {
  const mk = (opts: { live?: (r: string) => boolean; connected?: () => boolean } = {}) => {
    const asks: string[][] = [];
    const queue: (() => void)[] = [];
    const linked: Record<string, string[]> = {}; // 所 → リンクにできた番号
    const roots: Record<string, [string, string][]> = { A: [["t", "2"], ["s", "1"], ["t", "999"]] }; // 所 → 文の中の番号
    let rl: any;
    const link = (root: string) => {
      rl.begin();
      linked[root] = [];
      for (const [kind, n] of roots[root] ?? []) if (rl.find(kind, n)) linked[root].push(`${kind}${n}`);
      rl.end(root);
    };
    rl = makeRefLinks({ ask: (ids: string[]) => (asks.push(ids), opts.connected ? opts.connected() : true), relink: link, isLive: opts.live, defer: (fn: () => void) => queue.push(fn) });
    return { rl, asks, linked, link, roots, run: () => queue.splice(0).forEach((f) => f()) };
  };
  const W = (id: string) => ({ id, title: id });
  test("頼む：1 か所の番号を 1 通にまとめる。答えが来たら、その所をリンクにし直す。「ない」は null のまま", () => {
    const { rl, asks, linked, link, run } = mk();
    link("A");
    expect(linked.A).toEqual([]);
    run();
    expect(asks).toEqual([["t2", "s1", "t999"]]);
    rl.answer({ works: { t2: W("s5"), s1: W("s1"), t999: null } });
    expect(linked.A).toEqual(["t2", "s1"]);
    run();
    expect(asks).toHaveLength(1); // もう頼まない
  });
  test("答えの前につなぎが切れても、答え待ちの所は残り、つなぎ直すと頼み直してリンクになる", () => {
    const { rl, asks, linked, link, run } = mk();
    link("A");
    run();
    expect(asks).toHaveLength(1);
    rl.close(); // 答えが来る前に切れた
    rl.open(); // つなぎ直した
    run();
    expect(asks).toHaveLength(2); // 頼み直した
    expect(asks[1]).toEqual(["t2", "s1", "t999"]);
    rl.answer({ works: { t2: W("s5"), s1: W("s1"), t999: null } });
    expect(linked.A).toEqual(["t2", "s1"]);
  });
  test("送れなかった（つながっていない）頼みも、つながったときに頼み直す", () => {
    let up = false;
    const { rl, asks, linked, link, run } = mk({ connected: () => up });
    link("A");
    run(); // 送れなかった
    up = true;
    rl.open();
    run();
    expect(asks).toHaveLength(2);
    rl.answer({ works: { t2: W("s5"), s1: W("s1"), t999: null } });
    expect(linked.A).toEqual(["t2", "s1"]);
  });
  test("頼めない番号（t0・桁あふれ・形の違うもの）は頼まず、答え待ちの所にもしない", () => {
    const { rl, asks, link, run, roots } = mk();
    roots.B = [["t", "0"], ["t", "1000000000000000000000"], ["x", "1"], ["s", "00"]];
    link("B");
    run();
    expect(asks).toEqual([]);
    rl.open();
    run();
    expect(asks).toEqual([]);
  });
  test("画面から外れた所は、やり直さずに捨てる。答えのあとに残る待ちはない", () => {
    let live = true;
    const { rl, asks, linked, link, run } = mk({ live: () => live });
    link("A");
    run();
    live = false;
    linked.A = [];
    rl.answer({ works: { t2: W("s5"), s1: W("s1"), t999: null } });
    expect(linked.A).toEqual([]);
    rl.open();
    run();
    expect(asks).toHaveLength(1);
  });
  test("つなぎ直したとき、「ない」の答えを取り直す（切れる前に「ない」と答えた番号が、あとで作業になっていることがある）", () => {
    const { rl, asks, linked, link, run } = mk();
    link("A");
    run();
    rl.answer({ works: { t2: W("s5"), s1: W("s1"), t999: null } });
    rl.close();
    link("A");
    run();
    expect(asks).toEqual([["t2", "s1", "t999"], ["t999"]]);
    rl.answer({ works: { t999: W("s9") } });
    expect(linked.A).toEqual(["t2", "s1", "t999"]);
  });
});

describe("古い TODO（作業に移っていない t）を引く：makeOldRefs・makeRefLinks.findTodo", () => {
  const T = (id: string) => ({ id, title: `${id} の題`, doneAt: "2026-01-01T00:00:00.000Z" });
  const mk = () => {
    const asks: string[][] = [];
    const queue: (() => void)[] = [];
    const rl = makeRefLinks({ ask: (ids: string[]) => (asks.push(ids), true), relink: () => {}, defer: (fn: () => void) => queue.push(fn) });
    return { rl, asks, run: () => queue.splice(0).forEach((f) => f()) };
  };
  test("TODO の答えは getTodo で引ける。TODO も作業もない番号は、どちらも undefined で、もう頼まない", () => {
    const { rl, asks, run } = mk();
    rl.begin();
    expect(rl.find("t", "7")).toBeUndefined();
    expect(rl.findTodo("7")).toBeUndefined();
    rl.end("A");
    run();
    expect(asks).toEqual([["t7"]]);
    rl.answer({ works: { t7: null, t8: null }, todos: { t7: T("t7"), t8: null } });
    expect(rl.findTodo("7")?.title).toBe("t7 の題");
    expect(rl.findTodo("07")?.id).toBe("t7"); // 0 付きは数に直す
    expect(rl.findTodo("8")).toBeUndefined();
    rl.find("t", "7");
    rl.find("t", "8");
    run();
    expect(asks).toHaveLength(1); // 答え済み（TODO でも「ない」でも）は頼み直さない
  });
  test("つなぎ直すと、「ない」も TODO の控えも全部忘れて取り直す（切れている間に消された TODO を残さない）。頼めない番号（t0・桁あふれ）は引かない", () => {
    const { rl, asks, run } = mk();
    rl.find("t", "7");
    rl.find("t", "8");
    run();
    rl.answer({ works: { t7: null, t8: null }, todos: { t7: T("t7"), t8: null } });
    expect(rl.findTodo("7")?.id).toBe("t7");
    rl.close();
    expect(rl.findTodo("7")).toBeUndefined(); // 控えは忘れた
    rl.find("t", "7");
    rl.find("t", "8");
    run();
    expect(asks).toEqual([["t7", "t8"], ["t7", "t8"]]);
    expect(rl.findTodo("0")).toBeUndefined();
    expect(rl.findTodo("1000000000000000000000")).toBeUndefined();
  });
  test("控えに入れるのは済んだ TODO だけ。開いている TODO（doneAt なし）は入れず、前に入れた控えがあれば外す", () => {
    const { rl, run } = mk();
    rl.find("t", "7");
    run();
    rl.answer({ works: { t7: null }, todos: { t7: T("t7") } });
    expect(rl.findTodo("7")?.id).toBe("t7");
    rl.answer({ works: { t7: null }, todos: { t7: { id: "t7", title: "開いている" } } }); // 取り直したら開いていた
    expect(rl.findTodo("7")).toBeUndefined();
    rl.answer({ works: { t8: null }, todos: { t8: { id: "t8", title: "開いている" } } });
    expect(rl.findTodo("8")).toBeUndefined();
  });
});

describe("画面の判断（refs-logic）：一覧にある TODO は頼まない・find のあとに findTodo・TODO が作業より先", () => {
  const W = (id: string, oldTodo?: string) => ({ id, title: `${id} の題`, ...(oldTodo ? { oldTodo } : {}) });
  const T = (id: string) => ({ id, title: `${id} の題`, doneAt: "2026-01-01T00:00:00.000Z" });
  const mk = () => {
    const asks: string[][] = [];
    const queue: (() => void)[] = [];
    const rl = makeRefLinks({ ask: (ids: string[]) => (asks.push(ids), true), relink: () => {}, defer: (fn: () => void) => queue.push(fn) });
    return { rl, asks, run: () => queue.splice(0).forEach((f) => f()) };
  };
  test("resolveT：一覧にある TODO（t7・t07 の書き方でも）は、サーバーに頼まずにその TODO", () => {
    const { rl, asks, run } = mk();
    const desk = { todos: [{ id: "t7", title: "一覧の" }], works: [] };
    expect(resolveT(desk, rl, "7")).toEqual({ todo: desk.todos[0] });
    expect(resolveT(desk, rl, "07")).toEqual({ todo: desk.todos[0] });
    run();
    expect(asks).toEqual([]);
  });
  test("resolveT：一覧にないときは find が頼む（findTodo は読むだけ）。答えが来るまでは null、来たら TODO。find を呼ばない作りだと頼みが出ない", () => {
    const { rl, asks, run } = mk();
    const desk = { todos: [], works: [] };
    expect(resolveT(desk, rl, "9")).toBeNull();
    run();
    expect(asks).toEqual([["t9"]]);
    expect(rl.findTodo("9")).toBeUndefined(); // findTodo だけでは頼まない
    rl.answer({ works: { t9: null }, todos: { t9: T("t9") } });
    expect(resolveT(desk, rl, "9")).toEqual({ todo: T("t9") });
    run();
    expect(asks).toHaveLength(1);
  });
  test("resolveT：TODO が作業より先。一覧の作業に移った古い t でも、サーバーが TODO と答えたら TODO。TODO がなければ作業（一覧の作業・引いた作業）", () => {
    const { rl, asks, run } = mk();
    const desk = { todos: [], works: [W("s1", "t5")] };
    expect(resolveT(desk, rl, "5")).toEqual({ work: desk.works[0] }); // 答えが来るまでは、一覧の作業へ
    run();
    expect(asks).toEqual([["t5"]]); // 一覧に作業があっても、TODO かどうかはサーバーに確かめる
    rl.answer({ works: { t5: null }, todos: { t5: T("t5") } });
    expect(resolveT(desk, rl, "5")).toEqual({ todo: T("t5") });
    run();
    rl.answer({ works: { t6: W("s2", "t6") }, todos: { t6: null } });
    expect(resolveT({ todos: [], works: [] }, rl, "6")).toEqual({ work: W("s2", "t6") });
  });
  test("pullTodo（TODO の画面）：一覧にある番号は頼まない。一覧にない番号は頼み、答えのあとは控えの TODO。頼めない形は頼まない", () => {
    const { rl, asks, run } = mk();
    const desk = { todos: [{ id: "t7", title: "一覧の" }], works: [] };
    expect(pullTodo(desk, rl.refs, "t7")).toBeUndefined();
    expect(pullTodo(desk, rl.refs, "")).toBeUndefined();
    expect(pullTodo(desk, rl.refs, "abc")).toBeUndefined();
    expect(pullTodo(desk, rl.refs, "t1000000000000000000000")).toBeUndefined();
    run();
    expect(asks).toEqual([]);
    expect(pullTodo(desk, rl.refs, "t9")).toBeUndefined();
    run();
    expect(asks).toEqual([["t9"]]);
    rl.answer({ works: { t9: null }, todos: { t9: T("t9") } });
    expect(pullTodo(desk, rl.refs, "t9")?.id).toBe("t9");
  });
});
