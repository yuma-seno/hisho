// 画面が裏から戻ったときのつなぎ直し（public/js/conn.js の createConn・resumeEvents）。関数を直接呼ぶ。接続（WebSocket）と時計は差し替える
import "./preload.ts";
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { createConn, resumeEvents } from "../public/js/conn.js";
import { applyReply, BOTTOM, FREE, nextIntent } from "../public/js/views/talk-logic.js";

class FakeSock {
  readyState = 0;
  sent: any[] = [];
  closed = false;
  onopen: any = null;
  onmessage: any = null;
  onclose: any = null;
  send(s: string) {
    this.sent.push(JSON.parse(s));
  }
  close() {
    this.closed = true;
  }
  // 試験の側から起こす
  open() {
    this.readyState = 1;
    this.onopen?.();
  }
  hear(m: unknown) {
    this.onmessage?.({ data: JSON.stringify(m) });
  }
  die() {
    this.readyState = 3;
    this.onclose?.();
  }
}

// 手で進める時計
function rig() {
  let now = 0;
  const timers = new Map<number, { at: number; f: () => void }>();
  let nextId = 1;
  const socks: FakeSock[] = [];
  const log: string[] = [];
  const c = createConn({
    open: () => {
      const s = new FakeSock();
      socks.push(s);
      return s;
    },
    setTimer: (f: () => void, ms: number) => (timers.set(nextId, { at: now + ms, f }), nextId++),
    clearTimer: (t: number) => void timers.delete(t),
    probeMs: 4000,
    warn: () => {},
  });
  c.on("@open", () => log.push("open"));
  c.on("@close", () => log.push("close"));
  const advance = (ms: number) => {
    const end = now + ms;
    for (;;) {
      const due = [...timers.entries()].filter(([, t]) => t.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
      if (!due) break;
      timers.delete(due[0]);
      now = due[1].at;
      due[1].f();
    }
    now = end;
  };
  const last = () => socks[socks.length - 1];
  return { c, socks, log, advance, last, timers };
}
const up = (r: ReturnType<typeof rig>) => (r.c.connect(), r.last().open());

describe("裏から戻ったとき（revive）：死んだつなぎは、待たずにつなぎ直す", () => {
  test("開いて見えるだけで死んでいるつなぎ：desk を頼み、返事が来なければ捨てて、すぐつなぎ直す（切れた知らせを待たない）", () => {
    const r = rig();
    up(r);
    const old = r.last();
    r.log.length = 0;
    r.c.revive();
    expect(old.sent).toEqual([{ type: "desk" }]);
    r.advance(3999);
    expect(r.socks.length).toBe(1); // まだ待つ
    r.advance(1);
    expect(old.closed).toBe(true);
    expect(r.socks.length).toBe(2);
    expect(r.log).toEqual(["close"]);
    r.last().open();
    expect(r.log).toEqual(["close", "open"]); // 各画面の "@open" が、取りこぼした分を頼み直す
  });
  test("生きているつなぎ：何か返れば（desk でなくても）つなぎ直さない", () => {
    const r = rig();
    up(r);
    r.c.revive();
    r.advance(2000);
    r.last().hear({ type: "chatItem", item: { id: "m9" } });
    r.advance(10000);
    expect(r.socks.length).toBe(1);
    expect(r.last().closed).toBe(false);
    expect(r.log).toEqual(["open"]);
  });
  test("切れた知らせが来る前に、もう切れているつなぎ（CLOSED）は、確かめを待たずに捨てる", () => {
    const r = rig();
    up(r);
    r.last().readyState = 3; // onclose は来ていない
    r.c.revive();
    expect(r.socks.length).toBe(2);
  });
  test("切れて、つなぎ直しを待っている間（待ちは最大 15 秒）に戻ったら、待たずにつなぎ、予約した方では二重につながない", () => {
    const r = rig();
    up(r);
    for (let i = 0; i < 4; i++) {
      r.last().die(); // 失敗が続き、待ちが長くなる
      r.advance(100000);
    }
    expect(r.socks.length).toBe(5);
    r.last().die();
    expect(r.timers.size).toBe(1); // 待ちが 1 本
    r.c.revive();
    expect(r.socks.length).toBe(6); // すぐつないだ
    expect(r.timers.size).toBe(0); // 予約は消えた
    r.advance(100000);
    expect(r.socks.length).toBe(6);
  });
  test("つなぎかけ（CONNECTING）のまま止まっているもの：時間内につながればそのまま、つながらなければ捨てる", () => {
    const a = rig();
    a.c.connect();
    a.c.revive();
    a.advance(1000);
    a.last().open();
    a.advance(10000);
    expect(a.socks.length).toBe(1);
    const b = rig();
    b.c.connect();
    b.c.revive();
    b.advance(4000);
    expect(b.socks.length).toBe(2);
    expect(b.socks[0].closed).toBe(true);
  });
  test("戻ったときの出来事は続けて何本も来る：確かめは 1 回だけ（desk を重ねて頼まない・時間を延ばさない）", () => {
    const r = rig();
    up(r);
    r.c.revive();
    r.advance(2000);
    r.c.revive();
    r.c.revive();
    expect(r.last().sent).toEqual([{ type: "desk" }]);
    r.advance(2000);
    expect(r.socks.length).toBe(2); // 最初の確かめから 4 秒で捨てる
  });
  test("捨てたつなぎの遅れた close は、いまのつなぎを巻き込まない（二重につながない・切れた扱いにしない）", () => {
    const r = rig();
    up(r);
    const old = r.last();
    r.c.revive();
    r.advance(4000);
    r.last().open();
    r.log.length = 0;
    old.die(); // 遅れて届く
    r.advance(100000);
    expect(r.socks.length).toBe(2);
    expect(r.log).toEqual([]);
    expect(r.c.connected()).toBe(true);
  });
  test("失敗が続いて待ちが伸びても、つながれば 1 秒に戻る", () => {
    const r = rig();
    up(r);
    for (let i = 0; i < 3; i++) {
      r.last().die();
      r.advance(100000);
    }
    r.last().open();
    r.last().die();
    r.advance(999);
    expect(r.socks.length).toBe(4);
    r.advance(1);
    expect(r.socks.length).toBe(5);
  });
  test("まだつないでいない間の revive は何もしない。つながっていない間の send は false", () => {
    const r = rig();
    r.c.revive(); // connect の前でも落ちない
    expect(r.socks.length).toBe(0);
    r.c.connect();
    expect(r.c.send({ type: "desk" })).toBe(false);
    r.last().open();
    expect(r.c.send({ type: "desk" })).toBe(true);
  });
});

describe("戻ったときの出来事（resumeEvents）", () => {
  const target = () => {
    const fns = new Map<string, () => void>();
    return { visibilityState: "visible", addEventListener: (t: string, f: () => void) => void fns.set(t, f), fire: (t: string) => fns.get(t)!() };
  };
  test("前に出たとき・履歴から戻ったとき・ネットが戻ったとき・凍結が解けたときに呼ぶ。裏に回るときは呼ばない", () => {
    const doc = target();
    const win = target();
    let n = 0;
    resumeEvents(doc, win, () => n++);
    doc.visibilityState = "hidden";
    doc.fire("visibilitychange");
    expect(n).toBe(0);
    doc.visibilityState = "visible";
    doc.fire("visibilitychange");
    expect(n).toBe(1);
    win.fire("pageshow");
    win.fire("online");
    doc.fire("resume");
    expect(n).toBe(4);
  });
  test("画面の入口（app.js）が、つなぐ（connect）のに続けて resumeEvents を結んでいる", () => {
    const src = readFileSync(new URL("../public/js/app.js", import.meta.url), "utf8");
    expect(src).toContain("resumeEvents(document, window, revive);");
  });
});

describe("つなぎ直したあと、切れていた間のメッセージが出て、位置は動かない", () => {
  const m = (n: number) => ({ id: `m${n}`, by: "secretary", text: `x${n}` });
  const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => m(a + i));
  // talk.js と同じ受け方（つながったら最初の窓を頼み、返事を applyReply で手元に混ぜる）
  function talk(r: ReturnType<typeof rig>, items: any[], intent: any) {
    const T = { items, hasMore: true, pendingBefore: null as string | null, intent, asks: 0 };
    r.c.on("@open", () => (T.asks++, r.c.send({ type: "chatRange", before: null, limit: 50 })));
    r.c.on("chat", (msg: any) => {
      const x = applyReply(T, msg);
      if (x.kind === "drop") return;
      T.items = x.items;
      T.hasMore = x.hasMore;
      T.pendingBefore = x.pendingBefore;
      if (x.replaced) T.intent = nextIntent(T.intent, { type: "latest" });
    });
    return T;
  }
  test("死んだつなぎから戻る：つなぎ直して最初の窓を頼み、切れていた間のメッセージが手元に足される。上を読んでいた位置（FREE）は動かない", () => {
    const r = rig();
    const T = talk(r, range(1, 10), FREE);
    up(r);
    expect(T.asks).toBe(1);
    r.c.revive();
    r.advance(4000); // 返事なし：つなぎ直す
    r.last().open();
    expect(T.asks).toBe(2);
    expect(r.last().sent).toEqual([{ type: "chatRange", before: null, limit: 50 }]);
    r.last().hear({ type: "chat", items: range(6, 14), hasMore: true });
    expect(T.items.map((x) => x.id)).toEqual(range(1, 14).map((x) => x.id));
    expect(T.intent).toBe(FREE);
  });
  test("一番下を見ていたなら、下のまま（新しいものまで出して下に付く）", () => {
    const r = rig();
    const T = talk(r, range(1, 10), BOTTOM);
    up(r);
    r.c.revive();
    r.advance(4000);
    r.last().open();
    r.last().hear({ type: "chat", items: range(8, 12), hasMore: true });
    expect(T.items.at(-1)!.id).toBe("m12");
    expect(T.intent).toBe(BOTTOM);
  });
  test("窓より多く取りこぼして手元とつながらないときは、手元を置き換えて一番下へ（途中の穴を作らない）", () => {
    const r = rig();
    const T = talk(r, range(1, 10), FREE);
    up(r);
    r.last().die();
    r.advance(1000);
    r.last().open();
    r.last().hear({ type: "chat", items: range(100, 149), hasMore: true });
    expect(T.items[0].id).toBe("m100");
    expect(T.intent).toBe(BOTTOM);
  });
});
