// チャットの位置・読み込み・画像の控え・行き先の、レビューで足した決まり（talk-logic.js・route.js）。画面（DOM）を立てず、関数を直接呼ぶ。時計は差し替える
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { chatJumpId, canonical, canonicalFix, parse } from "../public/js/route.js";
import { basePlan, shouldRender } from "../public/js/dlg-nav.js";
import { anchorDelta, applyReply, BOTTOM, classify, BUBBLE_IMG_MAX_H, bodyKey, FREE, gestureEvents, hasRefText, imgFail, imgKey, imgRemember, imgSizes, isUserScroll, mergeWindow, nextIntent, pickAnchor, refSig, seekPlan, seekStep, shiftAnchor, userGate, webStore } from "../public/js/views/talk-logic.js";

const m = (n: number) => ({ id: `m${n}`, by: "secretary", text: `x${n}` });
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => m(a + i));

describe("チャットの中で押した飛びが、ない ID のとき（seekPlan の inChat）：位置は動かさず、知らせだけ", () => {
  test("チャットの中：event なし・place なし・知らせあり（why none）。外から開いたときは今までどおり、いちばん下のまま", () => {
    expect(seekPlan("none", { inChat: true })).toEqual({ event: null, more: false, flash: false, clear: true, toast: true, why: "none", place: false });
    expect(seekPlan("none")).toMatchObject({ event: "latest", clear: true, place: true, toast: false });
    expect(seekPlan("giveup", { inChat: true })).toMatchObject({ why: "giveup", toast: true });
  });
});

describe("飛び先の動き（seekPlan）：決められないとき（wait）は何もしない", () => {
  test("wait は focus を残して何もしない（窓・新着が届くたびの seekOn で、また決める）", () => {
    expect(seekPlan("wait")).toEqual({ event: null, more: false, flash: false, clear: false, toast: false, place: false });
  });
  test("found は飛ぶ・more は読み足す（focus は残す）・giveup は諦めて知らせる・none は探すのをやめて下に置く", () => {
    expect(seekPlan("found")).toMatchObject({ flash: true, clear: false, event: null });
    expect(seekPlan("more")).toMatchObject({ event: "seek", more: true, clear: false, flash: false });
    expect(seekPlan("giveup")).toMatchObject({ event: "giveup", clear: true, toast: true, more: false });
    expect(seekPlan("none")).toMatchObject({ event: "latest", clear: true, place: true, toast: false });
  });
  test("通知から開いた直後（手元が空）・手元より新しい ID は、focus を外さず、最後は窓・新着で決まる（seekStep と合わせて）", () => {
    const base = { hasMore: true, seek: 0, max: 10 };
    const open = seekPlan(seekStep({ ...base, id: "m500", items: [] }));
    expect(open.clear).toBe(false);
    expect(open.event).toBeNull();
    // 窓が来て、その ID が入っていれば飛ぶ
    expect(seekPlan(seekStep({ ...base, id: "m500", items: range(451, 500) })).flash).toBe(true);
    // 新着で届いたものも飛ぶ
    expect(seekPlan(seekStep({ ...base, id: "m101", items: range(51, 100) })).clear).toBe(false);
    expect(seekPlan(seekStep({ ...base, id: "m101", items: range(51, 101) })).flash).toBe(true);
    // 形が違う ID は、待たずにやめる
    expect(seekPlan(seekStep({ ...base, id: "zz", items: [] })).clear).toBe(true);
  });
});

describe("探すのをやめた（giveup）あとの位置：下に近ければ下、そうでなければ FREE", () => {
  test("fromBottom で決める", () => {
    expect(nextIntent({ msg: "m3" }, { type: "giveup", fromBottom: 0 })).toBe(BOTTOM);
    expect(nextIntent({ msg: "m3" }, { type: "giveup", fromBottom: 8 })).toBe(BOTTOM);
    expect(nextIntent({ msg: "m3" }, { type: "giveup", fromBottom: 9 })).toBe(FREE);
    expect(nextIntent({ msg: "m3" }, { type: "giveup", fromBottom: 3000 })).toBe(FREE);
    expect(nextIntent({ msg: "m3" }, { type: "giveup" })).toBe(FREE);
  });
});

describe("scroll がユーザーのものか（isUserScroll）：触っていなくても、自分で置いた位置と違えばユーザー", () => {
  test("操作の最中はユーザー。自分で置いた位置（誤差 1.5px まで）のままなら違う。置く前（expectTop なし）はユーザー", () => {
    expect(isUserScroll({ active: true, top: 100, expectTop: 100 })).toBe(true);
    expect(isUserScroll({ active: false, top: 100, expectTop: 100 })).toBe(false);
    expect(isUserScroll({ active: false, top: 101.5, expectTop: 100 })).toBe(false);
    expect(isUserScroll({ active: false, top: 101.6, expectTop: 100 })).toBe(true);
    expect(isUserScroll({ active: false, top: 98, expectTop: 100 })).toBe(true);
    expect(isUserScroll({ active: false, top: 0, expectTop: null })).toBe(true);
    expect(isUserScroll({ active: false, top: 0, expectTop: undefined })).toBe(true);
  });
  test("操作の窓の外のスクロール（スクロールバー・支援技術）でも、位置で下に近ければ BOTTOM・離れれば FREE になる", () => {
    const user = isUserScroll({ active: false, top: 500, expectTop: 900 });
    expect(nextIntent(BOTTOM, { type: "scroll", user, fromBottom: 400 })).toBe(FREE);
    expect(nextIntent(FREE, { type: "scroll", user, fromBottom: 3 })).toBe(BOTTOM);
  });
});

// 画面の代わり：n 件のメッセージが上から並ぶ（heights は高さ）。scrollTop だけ動き、logTop は 0
const layout = (heights: number[]) => {
  const tops: number[] = [];
  let y = 0;
  for (const h of heights) (tops.push(y), (y += h));
  return { tops, heights, total: y };
};
const rectsAt = (lay: ReturnType<typeof layout>, scrollTop: number) => (i: number) => ({ id: `m${i + 1}`, top: lay.tops[i] - scrollTop, bottom: lay.tops[i] + lay.heights[i] - scrollTop });

describe("自由に読んでいる間の目印（pickAnchor・anchorDelta・shiftAnchor）：高さが変わっても見ているものを動かさない", () => {
  test("画面の上端にかかる最初のメッセージを、二分探索で選ぶ（ID と上端からの距離）。全部上に出ていれば null", () => {
    const lay = layout(Array(100).fill(100)); // 各 100px
    expect(pickAnchor(100, rectsAt(lay, 0), 0, 0)).toEqual({ id: "m1", off: 0, top: 0 });
    expect(pickAnchor(100, rectsAt(lay, 1230), 0, 1230)).toEqual({ id: "m13", off: -30, top: 1230 }); // m13 は 1200〜1300：上端の 30px 上から
    expect(pickAnchor(100, rectsAt(lay, 1300), 0, 1300)).toEqual({ id: "m14", off: 0, top: 1300 }); // 下端がちょうど 0 のものは含まない
    expect(pickAnchor(100, rectsAt(lay, 99999), 0, 99999)).toBeNull();
    expect(pickAnchor(0, () => ({ id: "x", top: 0, bottom: 0 }), 0, 0)).toBeNull();
    expect(pickAnchor(100, rectsAt(lay, 0), 50, 0)).toMatchObject({ id: "m1", off: -50 }); // 画面の上端が 50 の位置（入れ物の top）
  });
  test("目印の上で高さが増えたら（画像の読み込み）、増えた分だけ scrollTop を足せば、同じ位置に見える", () => {
    const heights = Array(100).fill(100);
    let lay = layout(heights);
    let scrollTop = 1230;
    const a = pickAnchor(100, rectsAt(lay, scrollTop), 0, scrollTop)!;
    heights[3] += 160; // m4 の画像が読み込まれて 160px 伸びた（目印より上）
    lay = layout(heights);
    const d = anchorDelta(lay.tops[12] - scrollTop, 0, a.off); // いまの m13 の上端（画面内）
    expect(d).toBe(160);
    scrollTop += d;
    expect(lay.tops[12] - scrollTop).toBe(a.off);
    // 目印より下で伸びても、動かさない
    heights[50] += 99;
    lay = layout(heights);
    expect(anchorDelta(lay.tops[12] - scrollTop, 0, a.off)).toBe(0);
  });
  test("ユーザーが動かした分は、高さを読まずに目印へ進める。同じ描画の中の画像の伸びは、目印に取り込まれず、あとで補正される", () => {
    const heights = Array(100).fill(100);
    let lay = layout(heights);
    let scrollTop = 1230;
    let a = pickAnchor(100, rectsAt(lay, scrollTop), 0, scrollTop)!; // m13, off -30
    // ユーザーが 10px 動かし（scroll）、同じ描画の中で m4 の画像が 160px 伸びた
    scrollTop += 10;
    heights[3] += 160;
    lay = layout(heights);
    const s = shiftAnchor(a, scrollTop, 800);
    expect(s.anchor).toEqual({ id: "m13", off: -40, top: 1240 });
    expect(s.repick).toBe(false);
    a = s.anchor;
    scrollTop += anchorDelta(lay.tops[12] - scrollTop, 0, a.off); // 描いたあと
    expect(lay.tops[12] - scrollTop).toBe(-40); // 動かした 10px 分だけ見え方が進み、伸びた 160px は出ない
  });
  test("画面の高さより離れたら取り直す（repick）。ちょうど画面の高さなら取り直さない", () => {
    const a = { id: "m5", off: 100, top: 0 };
    expect(shiftAnchor(a, 900, 800)).toMatchObject({ repick: false, anchor: { off: -800 } });
    expect(shiftAnchor(a, 901, 800).repick).toBe(true);
    expect(shiftAnchor(a, -700, 800).repick).toBe(false); // 上へ戻って off=800
    expect(shiftAnchor(a, -701, 800).repick).toBe(true);
  });
});

describe("触る操作の窓（gestureEvents）：動かすたびに延ばす。3 秒を超えて触り続けても、動いている間は切れない", () => {
  const mk = () => {
    let t = 0;
    const g = userGate(() => t, 150, 3000);
    let after = 0;
    const ev = gestureEvents(g, () => after++);
    return { g, ev, at: (x: number) => void (t = x), after: () => after };
  };
  test("touchmove が押下の時刻を延ばす：指を動かし続ければ、3 秒を超えても操作中", () => {
    const { g, ev, at } = mk();
    at(0);
    ev.touchstart();
    for (const t of [1000, 2000, 3000, 4000, 5000]) (at(t), ev.touchmove());
    at(7900);
    expect(g.active()).toBe(true); // 最後の touchmove（5000）から 3 秒未満
    at(8001);
    expect(g.active()).toBe(false); // 動きが止まって 3 秒（離した知らせが届かない場合の安全弁）
  });
  test("touchmove がなければ、従来どおり 3 秒で切れる（touchstart だけ）", () => {
    const { g, ev, at } = mk();
    at(0);
    ev.touchstart();
    at(2999);
    expect(g.active()).toBe(true);
    at(3000);
    expect(g.active()).toBe(false); // 3 秒ちょうどで切れる
  });
  test("touchend・touchcancel は、窓を閉じて（150ms の慣性の余韻）、置き直しを頼む。慣性の scroll は窓を延ばす", () => {
    for (const end of ["touchend", "touchcancel"] as const) {
      const { g, ev, at, after } = mk();
      at(0);
      ev.touchstart();
      expect(after()).toBe(1); // 押したときにも、置き直しの見張りを回し始める（描き直しで touchend を取りこぼしても、窓が切れたら置く）
      at(500);
      ev[end]();
      expect(after()).toBe(2);
      at(600);
      expect(g.active()).toBe(true); // 離して 150ms 未満
      expect(g.scroll()).toBe(true); // 慣性の scroll（ユーザーのもの）。窓を延ばす
      at(740);
      expect(g.active()).toBe(true);
      at(751);
      expect(g.active()).toBe(false);
    }
  });
  test("指を置いた間の scroll はユーザーのもの（押している間は窓を延ばさずに有効）", () => {
    const { g, ev, at } = mk();
    at(0);
    ev.touchstart();
    at(1000);
    expect(g.scroll()).toBe(true);
    at(1500);
    ev.touchmove();
    at(4000);
    expect(g.scroll()).toBe(true); // 1500 の touchmove から 3 秒未満
  });
});

describe("最初の窓で手元を置き換えた（replaced）：画面はいちばん下へ戻す", () => {
  test("離れていて hasMore の窓は置き換え（replaced）。つながる・手元がない・読み足しは置き換えでない", () => {
    expect(mergeWindow(range(1, 50), range(200, 249), true)).toMatchObject({ replaced: true, hasMore: true });
    expect(mergeWindow(range(1, 50), range(200, 249), false).replaced).toBe(false);
    expect(mergeWindow(range(1, 50), range(51, 100), true).replaced).toBe(false);
    expect(mergeWindow([], range(51, 100), true).replaced).toBe(false);
    expect(mergeWindow(range(1, 5), [], false).replaced).toBe(false);
    const st = { items: range(1, 50), hasMore: true, pendingBefore: null };
    expect(applyReply(st, { items: range(200, 249), hasMore: true })).toMatchObject({ kind: "first", replaced: true, hasMore: true });
    expect(applyReply(st, { items: range(51, 100), hasMore: true }).replaced).toBe(false);
    const older = applyReply({ items: range(51, 100), hasMore: true, pendingBefore: "m51" }, { items: range(1, 50), hasMore: false, before: "m51" });
    expect(older).toMatchObject({ kind: "older", replaced: false, hasMore: false });
  });
  test("置き換えのとき、読んでいた位置の先がないので、hasMore は窓のもの（手元の hasMore を引きずらない）", () => {
    expect(mergeWindow(range(1, 50), range(200, 249), true, false).hasMore).toBe(true);
    expect(mergeWindow(range(1, 50), range(200, 249), true, true).hasMore).toBe(true);
    expect(mergeWindow(range(1, 50), range(51, 100), false, true)).toMatchObject({ hasMore: true, replaced: false }); // 先頭は手元の側：手元の hasMore
    expect(mergeWindow(range(1, 50), range(51, 100), true, false)).toMatchObject({ hasMore: false });
  });
});

describe("吹き出しの本文を使い回す印（bodyKey・refSig）", () => {
  const desk = (todos: string[], works: string[], chatLast = "m10") => ({ chatLast, todos: todos.map((id) => ({ id })), works: works.map((id) => ({ id })) });
  test("ID らしいものを含む本文は、机の TODO・作業・最後のメッセージが変わると別の印。含まない本文は変わらない", () => {
    const a = desk(["t1"], ["s1"]);
    const b = desk(["t1", "t2"], ["s1"]);
    const c = desk(["t1"], ["s1"], "m11");
    const msg = { id: "m5" };
    expect(bodyKey(msg, "t2 を見て", a)).not.toBe(bodyKey(msg, "t2 を見て", b));
    expect(bodyKey(msg, "m11 の話", a)).not.toBe(bodyKey(msg, "m11 の話", c));
    expect(bodyKey(msg, "s3 は？", a)).not.toBe(bodyKey(msg, "s3 は？", desk(["t1"], [])));
    expect(bodyKey(msg, "ただの文", a)).toBe(bodyKey(msg, "ただの文", b));
    expect(bodyKey(msg, "ただの文", a)).toBe(bodyKey(msg, "ただの文", c));
  });
  test("ID・本文・机の有無が違えば別の印。同じなら同じ印", () => {
    const a = desk(["t1"], []);
    expect(bodyKey({ id: "m5" }, "x", a)).toBe(bodyKey({ id: "m5" }, "x", a));
    expect(bodyKey({ id: "m5" }, "x", a)).not.toBe(bodyKey({ id: "m6" }, "x", a));
    expect(bodyKey({ id: "m5" }, "x", a)).not.toBe(bodyKey({ id: "m5" }, "y", a));
    expect(bodyKey({ id: "m5" }, "x", a)).not.toBe(bodyKey({ id: "m5" }, "x", null));
  });
  test("hasRefText・refSig：机がなければ空。値がなくても落ちない", () => {
    expect(hasRefText("t12 と m3")).toBe(true);
    expect(hasRefText("何もなし")).toBe(false);
    expect(hasRefText(null)).toBe(false);
    expect(refSig(null)).toBe("");
    expect(refSig({})).toBe("||");
    expect(refSig(desk(["t1", "t2"], ["s1"], "m9"))).toBe("m9|s1|t1,t2");
  });
});

describe("吹き出しの画像の高さの上限（BUBBLE_IMG_MAX_H）は style.css と同じ", () => {
  test(".bubble-imgs img の max-height と一致する（片方だけ変えると、先取りの枠が歪む）", () => {
    const css = readFileSync(new URL("../public/style.css", import.meta.url), "utf8");
    const mm = /[.]bubble-imgs img [{][^}]*max-height: ([0-9]+)px/.exec(css);
    expect(mm).not.toBeNull();
    expect(Number(mm![1])).toBe(BUBBLE_IMG_MAX_H);
    expect(BUBBLE_IMG_MAX_H).toBe(160);
  });
  test("チャットの中身の入れ物は、スクロール固定を使える端末では切らない。使えない端末（.own-hold）だけ切って、自前の目印で保つ", () => {
    const css = readFileSync(new URL("../public/style.css", import.meta.url), "utf8");
    expect(/[.]log [{][^}]*overflow-anchor/.test(css)).toBe(false);
    expect(/[.]log[.]own-hold [{][^}]*overflow-anchor: none/.test(css)).toBe(true);
    const js = readFileSync(new URL("../public/js/views/talk.js", import.meta.url), "utf8");
    expect(js).toContain('CSS?.supports?.("overflow-anchor", "auto")');
    expect(js).toContain("own-hold");
  });
});

// --- 画像の控え（複数タブ・書けなかった・読み込めなかった） ---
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
const fakeImg = (src: string, natural: [number, number] = [0, 0], attrs: Record<string, string> = {}) => {
  const a: Record<string, string> = { src, ...attrs };
  return { naturalWidth: natural[0], naturalHeight: natural[1], a, getAttribute: (k: string) => a[k] ?? null, setAttribute: (k: string, v: string) => void (a[k] = v), removeAttribute: (k: string) => void delete a[k] };
};
const P = (n: number) => `pic${n}.png`;
const SRC = (p: string) => `/api/file?p=${encodeURIComponent(p)}`;

describe("画像の控え：複数のタブ・書けなかった・読み込めなかった", () => {
  test("書くとき、端末の控えを読み直して混ぜる：別のタブが足した分を消さない", () => {
    const ss = fakeStorage();
    const tab1 = imgSizes(webStore(ss, "imgsize."));
    const tab2 = imgSizes(webStore(ss, "imgsize."));
    tab1.put(P(1), 100, 50);
    tab2.put(P(2), 200, 50); // tab2 は P(1) を知らないまま書く
    const disk = imgSizes(webStore(ss, "imgsize."));
    expect(disk.get(P(1))).toEqual({ w: 100, h: 50 });
    expect(disk.get(P(2))).toEqual({ w: 200, h: 50 });
    expect(tab2.get(P(1))).toEqual({ w: 100, h: 50 }); // 書いたとき、手元にも取り込む
    tab1.put(P(3), 300, 50);
    expect(imgSizes(webStore(ss, "imgsize.")).size).toBe(3);
  });
  test("混ぜたあとも上限を守り、古い方から捨てる（別のタブの分も数える）", () => {
    const ss = fakeStorage();
    const a = imgSizes(webStore(ss, "imgsize."), 3);
    const b = imgSizes(webStore(ss, "imgsize."), 3);
    a.put(P(1), 10, 10);
    a.put(P(2), 10, 10);
    b.put(P(3), 10, 10);
    b.put(P(4), 10, 10);
    const d = imgSizes(webStore(ss, "imgsize."), 3);
    expect(d.size).toBe(3);
    expect(d.get(P(1))).toBeNull(); // いちばん古い
    expect(d.get(P(4))).not.toBeNull();
  });
  test("別のタブがすでに同じ寸法を書いていれば、書かない（false）", () => {
    const ss = fakeStorage();
    const a = imgSizes(webStore(ss, "imgsize."));
    const b = imgSizes(webStore(ss, "imgsize."));
    expect(a.put(P(1), 10, 20)).toBe(true);
    expect(b.put(P(1), 10, 20)).toBe(false);
  });
  test("端末に書けなかったら false（手元には残す）。あとで書けるようになれば、手元の分も書く", () => {
    const ss = fakeStorage(0);
    const a = imgSizes(webStore(ss, "imgsize."));
    expect(a.put(P(1), 10, 10)).toBe(false);
    expect(a.get(P(1))).toEqual({ w: 10, h: 10 });
    expect(a.put(P(1), 10, 10)).toBe(false); // 同じ寸法
    const ok = fakeStorage();
    const b = imgSizes(webStore(ok, "imgsize."));
    expect(b.put(P(1), 10, 10)).toBe(true);
  });
  test("忘れる（forget）：あれば消して端末にも反映して true。なければ false", () => {
    const ss = fakeStorage();
    const a = imgSizes(webStore(ss, "imgsize."));
    a.put(P(1), 10, 10);
    a.put(P(2), 20, 20);
    expect(a.forget(P(1))).toBe(true);
    expect(a.get(P(1))).toBeNull();
    expect(imgSizes(webStore(ss, "imgsize.")).get(P(1))).toBeNull();
    expect(imgSizes(webStore(ss, "imgsize.")).get(P(2))).not.toBeNull();
    expect(a.forget(P(1))).toBe(false);
    expect(a.forget("")).toBe(false);
  });
  test("読み込めなかった画像（imgFail）は、付けた枠を外し、控えも忘れる（空の枠が残らない）。ファイルでない src でも落ちない", () => {
    const ss = fakeStorage();
    const sizes = imgSizes(webStore(ss, "imgsize."));
    sizes.put(P(1), 600, 400);
    const im = fakeImg(SRC(P(1)), [0, 0], { width: "240", height: "160" });
    expect(imgFail(sizes, im)).toBe(true);
    expect(im.a.width).toBeUndefined();
    expect(im.a.height).toBeUndefined();
    expect(sizes.get(P(1))).toBeNull();
    const ext = fakeImg("https://example.com/a.png", [0, 0], { width: "10", height: "10" });
    expect(imgFail(sizes, ext)).toBe(false);
    expect(ext.a.width).toBeUndefined();
    // 読み込めたときの記録は、そのあとの再読み込みで戻る
    expect(imgRemember(sizes, fakeImg(SRC(P(1)), [600, 400]))).toBe(true);
    expect(sizes.get(imgKey(SRC(P(1)))!)).toEqual({ w: 600, h: 400 });
  });
});

describe("行き先の読み書き（route.js）", () => {
  test("parse：#/chat/<m の ID> は飛び先。ID の形が違えば飛び先なし。何も付いていない URL（アプリを開いたとき）と知らない行き先は TODO", () => {
    expect(parse("#/chat/m5")).toEqual({ view: "talk", focus: "m5" });
    expect(parse("#/chat/x5")).toEqual({ view: "talk", focus: null });
    expect(parse("#/chat/m5x")).toEqual({ view: "talk", focus: null });
    expect(parse("#/chat")).toEqual({ view: "talk", focus: null });
    expect(parse("")).toEqual({ view: "todo", focus: null });
    expect(parse("#/")).toEqual({ view: "todo", focus: null });
    expect(parse("#/secretary/log")).toEqual({ view: "todo", focus: null });
    expect(parse("#/todo/t3")).toEqual({ view: "todo", focus: "t3" });
    expect(parse("#/tasks/s03")).toEqual({ view: "tasks", focus: "s3" });
    expect(parse("#/tickets/12")).toEqual({ view: "todo", focus: null });
    expect(parse("#/agents/a%20b")).toEqual({ view: "chat", name: "a b" });
    expect(parse("#/foo")).toEqual({ view: "todo", focus: null });
  });
  test("canonical：チャットの飛び先（m の ID）は外す。TODO・作業の飛び先は残す。名前は URL 用に直す", () => {
    expect(canonical(parse("#/chat/m5"))).toBe("#/chat");
    expect(canonical(parse("#/"))).toBe("#/todo");
    expect(canonical(parse("#/todo/t3"))).toBe("#/todo/t3");
    expect(canonical(parse("#/tasks/s03"))).toBe("#/tasks/s3");
    expect(canonical(parse("#/agents/a%20b"))).toBe("#/agents/a%20b");
    expect(canonical(parse("#/retired/x"))).toBe("#/retired/x");
  });
  test("canonicalFix：basePlan の置き換え先があればそれ。なければ（act が show・keep・詳細）canonical のまま。null を URL にしない", () => {
    const want = "#/agents/a";
    expect(canonicalFix(null, want)).toBe(want);
    expect(canonicalFix({ act: "show", hash: want, replace: null }, want)).toBe(want); // 前は null になり、書き方がそろわなかった
    expect(canonicalFix({ act: "keep", hash: "#/chat", replace: null }, "#/chat")).toBe("#/chat");
    expect(canonicalFix({ act: "jump", hash: "#/chat", replace: "#/chat" }, "#/chat")).toBe("#/chat");
    expect(canonicalFix({ act: "jump", hash: "#/a", replace: "#/a" }, "#/b")).toBe("#/a"); // 置き換え先と書き方が違えば、置き換え先
    // basePlan と一緒に：行き先の書き方が違う（#/ だけ）ときも、canonical にそろう
    const r = parse("#/");
    const want2 = canonical(r);
    expect(canonicalFix(basePlan(r, want2, { sameView: false, shownHash: "" }), want2)).toBe("#/todo");
    const rj = parse("#/chat/m7");
    expect(canonicalFix(basePlan(rj, canonical(rj), { sameView: true, shownHash: "#/chat" }), canonical(rj))).toBe("#/chat");
  });
  test("chatJumpId：#/chat/<m の ID> のリンクの、左クリックだけ（修飾キー・ほかのボタンはブラウザーに任せる）。ほかのリンクは null", () => {
    const click = (o = {}) => ({ button: 0, ctrlKey: false, metaKey: false, shiftKey: false, altKey: false, ...o });
    expect(chatJumpId("#/chat/m12", click())).toBe("m12");
    expect(chatJumpId("#/chat/m12", click({ ctrlKey: true }))).toBeNull();
    expect(chatJumpId("#/chat/m12", click({ metaKey: true }))).toBeNull();
    expect(chatJumpId("#/chat/m12", click({ shiftKey: true }))).toBeNull();
    expect(chatJumpId("#/chat/m12", click({ altKey: true }))).toBeNull();
    expect(chatJumpId("#/chat/m12", click({ button: 1 }))).toBeNull();
    expect(chatJumpId("#/chat", click())).toBeNull();
    expect(chatJumpId("#/chat/t5", click())).toBeNull();
    expect(chatJumpId("#/chat/m12/x", click())).toBeNull();
    expect(chatJumpId("#/todo/t5", click())).toBeNull();
    expect(chatJumpId("https://example.com/#/chat/m12", click())).toBeNull();
    expect(chatJumpId(null, click())).toBeNull();
  });
});

describe("引用を押して飛ぶ（0.1.4 で飛ばなかった）：同じ画面の中で、最新の窓を頼み直さず、古い方の返事を最初の窓と取り違えない", () => {
  const SEEK = { hasMore: true, seek: 0, max: 10 };
  test("押した引用は、ハッシュを変えない（描き直しも、最新の窓の頼み直しも起きない）", () => {
    expect(chatJumpId("#/chat/m150", { button: 0 })).toBe("m150");
    // ハッシュが同じなら、描き直さない（描き直すと、画面に入り直して最新の窓を頼む）。古い作りの `location.hash = "#/chat/m150"` は、ここが違って描き直していた
    expect(shouldRender("hashchange", "#/chat", "#/chat")).toBe(false);
    expect(shouldRender("hashchange", "#/chat", "#/chat/m150")).toBe(true);
    // 開いたあとの URL は #/chat に戻る（同じ行き先を、ブックマーク・再読み込みで繰り返さない）
    const plan = basePlan({ view: "talk", focus: "m150" }, "#/chat/m150", { sameView: true, shownHash: "#/chat" });
    expect(plan).toMatchObject({ act: "jump" }); // 同じ画面なら、入り直さず飛ぶだけ
    expect(canonicalFix(plan, "#/chat/m150")).toBe("#/chat");
  });
  test("飛び先が手元にあれば、読み足しを頼まずに飛ぶ（最新の窓も頼まない）", () => {
    const items = range(101, 200);
    const p = seekPlan(seekStep({ ...SEEK, id: "m150", items }));
    expect(p).toMatchObject({ flash: true, more: false, event: null, clear: false });
  });
  test("飛び先が古ければ、頼んだ読み足し（before）の返事は older。手元に足されて、探し直すと飛べる。最初の窓としては扱わない", () => {
    let st = { items: range(101, 200), hasMore: true, pendingBefore: null as string | null };
    const step = () => seekStep({ ...SEEK, id: "m60", items: st.items, hasMore: st.hasMore });
    expect(step()).toBe("more");
    st = { ...st, pendingBefore: "m101" }; // more() が before=m101 で頼んだ
    const r = applyReply(st, { items: range(51, 100), hasMore: false, before: "m101" });
    expect(r).toMatchObject({ kind: "older", replaced: false, pendingBefore: null, hasMore: false });
    expect(r.items.length).toBe(150); // 手元は捨てず、前に足す
    expect(r.items[0].id).toBe("m51");
    st = { items: r.items, hasMore: r.hasMore, pendingBefore: r.pendingBefore };
    expect(step()).toBe("found");
  });
  test("読み足しの返事（before あり）は、頼みと手元の先頭に合わなければ捨てる。最初の窓（before なし）にはならない", () => {
    const items = range(101, 200);
    // 頼みがない（再接続で空になった）・別の before・手元の先頭が動いた：どれも first にならず、手元はそのまま
    for (const [pending, before] of [[null, "m101"], ["m101", "m90"], ["m90", "m101"]] as const) {
      expect(classify(pending, "m101", { before })).toBe("drop");
      const r = applyReply({ items, hasMore: true, pendingBefore: pending }, { items: range(51, 100), hasMore: true, before });
      expect(r.kind).toBe("drop");
      expect(r.items).toBe(items);
      expect(r.replaced).toBeUndefined();
    }
    expect(classify(null, "m101", { items: [] })).toBe("first"); // before なしだけが最初の窓
  });
});

describe("変化の画面の行き先と並べ方（route.js・changes-logic.js）", () => {
  test("#/changes/<TODO の ID> はその TODO に絞る。ID なしは絞らない。書き戻しても同じ", () => {
    expect(parse("#/changes")).toEqual({ view: "changes", focus: null });
    expect(parse("#/changes/t3")).toEqual({ view: "changes", focus: "t3" });
    expect(canonical(parse("#/changes/t3"))).toBe("#/changes/t3");
    expect(canonical(parse("#/changes"))).toBe("#/changes");
  });
  test("groupByDay：日ごとにまとめ、only の TODO だけに絞る。順は渡されたまま。絞って 0 件なら空", async () => {
    const { groupByDay } = await import("../public/js/views/changes-logic.js");
    const rows = [
      { todo: "t1", day: "2026-11-29" },
      { todo: "t2", day: "2026-11-29" },
      { todo: "t1", day: "2026-11-28" },
    ];
    expect([...groupByDay(rows)].map(([d, rs]: any) => [d, rs.map((r: any) => r.todo)])).toEqual([["2026-11-29", ["t1", "t2"]], ["2026-11-28", ["t1"]]]);
    expect([...groupByDay(rows, "t1")].map(([d, rs]: any) => [d, rs.length])).toEqual([["2026-11-29", 1], ["2026-11-28", 1]]);
    expect([...groupByDay(rows, "t2").keys()]).toEqual(["2026-11-29"]);
    expect(groupByDay(rows, "t9").size).toBe(0);
  });
});

describe("TODO の詳細の、元のメッセージと外のリンク（todo-dialog-logic.js）", () => {
  test("sourceOf：元の言葉の箱は Teams の URL が最初の 1 本。本文の GitHub の Issue・PR だけが札になり、アンカー違い・太字の URL・文字が URL の link も 1 本にまとまる", async () => {
    const { sourceOf } = await import("../public/js/views/todo-dialog-logic.js");
    const teams = "https://teams.microsoft.com/l/message/19:abc/123?x=1";
    const body = `[投稿](${teams}) と https://github.com/o/r/pull/5#issuecomment-9 と https://github.com/O/r/pull/5 と **https://github.com/o/r/issues/6** と https://example.com/a`;
    const s = sourceOf({ quote: " 元 ", link: teams, body });
    expect(s).toMatchObject({ quote: "元", chat: null, url: teams, path: null, other: null, label: "Teams" });
    expect(s.links.map((x: any) => x.label)).toEqual(["r #5", "r #6"]);
    expect(s.links[1].url).toBe("https://github.com/o/r/issues/6"); // ** で終わらない
    // 元の箱と同じ Issue・PR は札にしない（アンカー違いでも）
    expect(sourceOf({ link: "https://github.com/o/r/pull/481#issuecomment-1", body: "https://github.com/o/r/pull/481" })).toMatchObject({ label: "r #481", links: [] });
    // 文字が URL の Markdown リンクは 1 本
    expect(sourceOf({ link: "[https://github.com/o/r/issues/1](https://github.com/o/r/issues/1)" }).url).toBe("https://github.com/o/r/issues/1");
    // 別々の Issue が 6 本あっても札は 4 枚
    const six = [1, 2, 3, 4, 5, 6].map((n) => `https://github.com/o/r/issues/${n}`).join(" ");
    expect(sourceOf({ body: six }).links).toHaveLength(4);
  });
  test("githubRef・sourceLabel：GitHub の Issue・PR だけが番号つき。Teams は「Teams」、ほかはホスト名だけ", async () => {
    const { githubRef, sourceLabel } = await import("../public/js/views/todo-dialog-logic.js");
    expect(githubRef("https://gitlab.example/o/r/pull/3")).toBeNull();
    expect(githubRef("https://github.com/Acme/Web/issues/7#issuecomment-1")).toEqual({ key: "acme/web#7", label: "Web #7" });
    expect(sourceLabel("https://gitlab.example/o/r/pull/3")).toBe("gitlab.example");
    expect(sourceLabel("https://github.com/acme/web/pull/466")).toBe("web #466");
    expect(sourceLabel("https://example.com/a/b/c")).toBe("example.com");
    expect(sourceLabel("not a url")).toBe("not a url");
  });
  test("sourceOf：元の場所の形（m・パス・それ以外・空）で、押す先が決まる", async () => {
    const { sourceOf } = await import("../public/js/views/todo-dialog-logic.js");
    expect(sourceOf({ link: "m12" })).toMatchObject({ chat: "m12", url: null, path: null, other: null });
    expect(sourceOf({ link: "#/chat/m7" }).chat).toBe("m7");
    expect(sourceOf({ link: "secretary/work/notes.md" })).toMatchObject({ chat: null, url: null, path: "secretary/work/notes.md", other: null });
    expect(sourceOf({ link: "C:/work/a.xlsx" }).path).toBe("C:/work/a.xlsx");
    expect(sourceOf({ link: "k27" })).toMatchObject({ path: null, other: "k27" });
    expect(sourceOf({ link: "secretary/work" })).toMatchObject({ path: null, other: "secretary/work" });
    expect(sourceOf({ title: "t" })).toEqual({ quote: "", chat: null, url: null, path: null, other: null, label: null, links: [] });
  });
});
