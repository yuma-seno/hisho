// チャットの位置・読み込みの決まり（talk-logic.js・dlg-nav.js の basePlan）。画面（DOM）を立てず、関数を直接呼ぶ。時計は差し替える
import { describe, expect, test } from "bun:test";
import { acceptItem, applyReply, BOTTOM, classify, FREE, inflightAdd, haveLatestWindow, inflightHas, mergeWindow, nextIntent, planPlace, seekStep, stickyTop, userGate, webStore } from "../public/js/views/talk-logic.js";
import { basePlan } from "../public/js/dlg-nav.js";

const m = (n: number) => ({ id: `m${n}`, by: "secretary", text: `x${n}` });
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => m(a + i));
const ids = (xs: { id: string }[]) => xs.map((x) => x.id);

describe("位置の持ち主（nextIntent）：変えるのは、決まった出来事だけ", () => {
  test("開く・送る・「最新へ」は下。自分の nonce の新着だけ下へ引っ張る（別の端末の書き込みでは動かさない）", () => {
    for (const type of ["open", "send", "latest"]) expect(nextIntent(FREE, { type })).toBe(BOTTOM);
    expect(nextIntent(FREE, { type: "item", own: true })).toBe(BOTTOM);
    expect(nextIntent(FREE, { type: "item", own: false })).toBe(FREE);
    expect(nextIntent({ msg: "m5" }, { type: "item", own: false })).toEqual({ msg: "m5" });
  });
  test("飛ぶ・探し始めるは、そのメッセージ。探すのをやめたら、いまの位置（FREE）", () => {
    expect(nextIntent(BOTTOM, { type: "jump", id: "m7" })).toEqual({ msg: "m7" });
    expect(nextIntent(FREE, { type: "seek", id: "m3" })).toEqual({ msg: "m3" });
    expect(nextIntent({ msg: "m3" }, { type: "giveup" })).toBe(FREE);
  });
  test("大きさの変化・描き直し・読み足し・ユーザーでない scroll では、変えない（画像が伸びても、置いた位置の持ち主は動かない）", () => {
    for (const intent of [BOTTOM, FREE, { msg: "m5" }]) {
      for (const type of ["resize", "render", "older"]) expect(nextIntent(intent, { type })).toBe(intent);
      expect(nextIntent(intent, { type: "scroll", user: false, fromBottom: 3000 })).toBe(intent);
      expect(nextIntent(intent, { type: "scroll", user: false, fromBottom: 0 })).toBe(intent);
    }
    expect(nextIntent(BOTTOM, undefined)).toBe(BOTTOM);
  });
  test("ユーザーの scroll：止まった位置が下から数 px 以内なら下、それより上なら FREE（飛び先からも離れる）", () => {
    expect(nextIntent(BOTTOM, { type: "scroll", user: true, fromBottom: 400 })).toBe(FREE);
    expect(nextIntent({ msg: "m5" }, { type: "scroll", user: true, fromBottom: 400 })).toBe(FREE);
    expect(nextIntent(FREE, { type: "scroll", user: true, fromBottom: 0 })).toBe(BOTTOM);
    expect(nextIntent(FREE, { type: "scroll", user: true, fromBottom: 8 })).toBe(BOTTOM);
    expect(nextIntent(FREE, { type: "scroll", user: true, fromBottom: 9 })).toBe(FREE);
    expect(nextIntent(FREE, { type: "scroll", user: true, fromBottom: -30 })).toBe(BOTTOM); // iOS の弾み
  });
});

describe("置くか（planPlace）：ユーザーの操作の最中は置かない", () => {
  test("操作中は何もしない。下なら下、飛び先があれば飛び先、なければ（FREE・探している間）その場", () => {
    expect(planPlace(BOTTOM, { userActive: true })).toBe("none");
    expect(planPlace({ msg: "m5" }, { userActive: true, hasTarget: true })).toBe("none");
    expect(planPlace(BOTTOM, { userActive: true, anchored: true })).toBe("keep"); // 読み足しの位置合わせだけは、触っている最中でも行う
    expect(planPlace(BOTTOM, { anchored: true })).toBe("bottom");
    expect(planPlace(BOTTOM, {})).toBe("bottom");
    expect(planPlace({ msg: "m5" }, { hasTarget: true })).toBe("target");
    expect(planPlace({ msg: "m5" }, { hasTarget: false })).toBe("keep");
    expect(planPlace(FREE, { hasTarget: true })).toBe("keep");
  });
  test("未読の線（seek に top）は上端へ。top のない飛び先は真ん中。飛び先が描かれていなければ動かさない", () => {
    expect(nextIntent(BOTTOM, { type: "seek", id: "m5", top: true })).toEqual({ msg: "m5", top: true });
    expect(nextIntent(BOTTOM, { type: "seek", id: "m5" })).toEqual({ msg: "m5" });
    expect(nextIntent(BOTTOM, { type: "jump", id: "m5", top: true })).toEqual({ msg: "m5" }); // 飛ぶのは真ん中のまま
    expect(planPlace({ msg: "m5", top: true }, { hasTarget: true })).toBe("top");
    expect(planPlace({ msg: "m5" }, { hasTarget: true })).toBe("target");
    expect(planPlace({ msg: "m5", top: true }, { hasTarget: false })).toBe("keep");
    expect(planPlace({ msg: "m5", top: true }, { userActive: true, hasTarget: true })).toBe("none");
  });
  test("上端に置くとき上に留まる見出しの高さ（stickyTop）：日の見出し＋そのメッセージより前から続く帯の段。そのメッセージで始まる帯は数えない", () => {
    const run = (s: number, e: number, col: number) => ({ s, e, col });
    expect(stickyTop([], 4, 26, 24)).toBe(26);
    expect(stickyTop([run(1, 3, 0)], 4, 26, 24)).toBe(26); // 前で終わった帯
    expect(stickyTop([run(1, 4, 0), run(2, 5, 1)], 4, 26, 24)).toBe(26 + 2 * 24); // col 0 と 1 が続く
    expect(stickyTop([run(1, 5, 0)], 4, 26, 24)).toBe(26 + 24);
    expect(stickyTop([run(4, 6, 0)], 4, 26, 24)).toBe(26); // そのメッセージで始まる帯はメッセージ自身の上の余白にある
    expect(stickyTop([run(1, 5, 1)], 4, 26, 24)).toBe(26 + 2 * 24); // 外側の列が空いていても、内側の列の段まで空く
  });
});

describe("ユーザーの操作の窓（userGate）：押している間と、動きが止まってから 150ms まで", () => {
  const mk = () => {
    let t = 0;
    const g = userGate(() => t, 150, 3000);
    return { g, at: (x: number) => void (t = x) };
  };
  test("何も触っていなければ操作中でない。wheel・key のあと 150ms は操作中、その間の scroll は窓を延ばす", () => {
    const { g, at } = mk();
    expect(g.active()).toBe(false);
    expect(g.scroll()).toBe(false); // 触っていない scroll（自分で置いた分・ブラウザーの調整）はユーザーのものでない
    g.poke();
    at(100);
    expect(g.scroll()).toBe(true);
    at(240);
    expect(g.active()).toBe(true); // 100 + 150 まで延びた
    at(251);
    expect(g.active()).toBe(false);
  });
  test("押している間は操作中。離してから 150ms まで続く。自分で置いたら窓を閉じる", () => {
    const { g, at } = mk();
    g.hold();
    at(1000);
    expect(g.active()).toBe(true);
    g.release();
    at(1100);
    expect(g.active()).toBe(true);
    at(1151);
    expect(g.active()).toBe(false);
    g.hold();
    g.placed();
    expect(g.active()).toBe(false);
    g.poke();
    g.placed();
    expect(g.scroll()).toBe(false);
  });
  test("離した知らせが届かなくても（押した要素が消えた）、動きがないまま 3 秒たてば無効。scroll が続く間は有効", () => {
    const { g, at } = mk();
    g.hold();
    at(2900);
    expect(g.scroll()).toBe(true); // 押している間の scroll は stamp を延ばす
    at(5800);
    expect(g.active()).toBe(true);
    at(5901);
    expect(g.active()).toBe(false);
  });
});

describe("読み込みの突き合わせ（classify）：返事がどの頼みへのものか", () => {
  test("before がなければ最初の窓。頼んだ before と手元の先頭の両方に合えば古い分。それ以外は捨てる", () => {
    expect(classify(null, "m50", { items: [] })).toBe("first");
    expect(classify("m50", "m50", { before: null })).toBe("first");
    expect(classify("m50", "m50", { before: "m50" })).toBe("older");
    expect(classify("m50", "m50", { before: "m30" })).toBe("drop"); // 古い頼みの返事
    expect(classify("m50", "m20", { before: "m50" })).toBe("drop"); // 手元の先頭が変わった（置き換わった）
    expect(classify("m30", "m50", { before: "m50" })).toBe("drop"); // 頼んだ先頭と違う（頼みと返事の食い違い）
    expect(classify(null, "m50", { before: "m50" })).toBe("drop"); // 頼んでいないのに来た
    expect(classify(undefined, "m50", { before: "m50" })).toBe("drop");
  });
});

describe("最初の窓を手元と混ぜる（mergeWindow）", () => {
  test("手元がなければ窓がそのまま。手元とつながるなら混ぜる（読み足していた分を捨てない）", () => {
    expect(mergeWindow([], range(51, 100), true)).toEqual({ items: range(51, 100), hasMore: true, replaced: false });
    const r = mergeWindow(range(1, 100), range(51, 110), true, false);
    expect(ids(r.items)).toEqual(ids(range(1, 110)));
    expect(r.hasMore).toBe(false); // 先頭は手元の側：手元の hasMore
    expect(mergeWindow(range(60, 100), range(51, 110), true, false)).toMatchObject({ hasMore: true }); // 先頭が窓の側：窓の hasMore
    expect(mergeWindow(range(1, 50), range(51, 100), true, false).items).toHaveLength(100); // 隣り合う（離れていない）
  });
  test("手元の最後と窓の先頭が離れていて hasMore のときだけ、置き換える。離れていても hasMore でなければ混ぜる", () => {
    expect(mergeWindow(range(1, 50), range(200, 249), true).items).toEqual(range(200, 249));
    expect(ids(mergeWindow(range(1, 50), range(200, 249), false).items)).toHaveLength(100);
  });
  test("空の窓は、手元を空にする（机が空）", () => {
    expect(mergeWindow(range(1, 5), [], false)).toEqual({ items: [], hasMore: false, replaced: false });
  });
});

describe("返事を入れる（applyReply）：取り違えて最新を捨てない", () => {
  test("読み足し：手元の前に足し、頼みを空にする。hasMore は返事のもの", () => {
    const r = applyReply({ items: range(51, 100), hasMore: true, pendingBefore: "m51" }, { items: range(1, 50), hasMore: false, before: "m51" });
    expect(r.kind).toBe("older");
    expect(ids(r.items)).toEqual(ids(range(1, 100)));
    expect(r.hasMore).toBe(false);
    expect(r.pendingBefore).toBeNull();
  });
  test("つなぎ直したあと、最初の窓の返事の前に上端へ着いて読み足しを頼んでも、返事の順が入れ替わらない（最新を捨てない）", () => {
    // 手元は m51〜100。再接続して「最初の窓」を頼み、返事が来る前に上端で m51 より前を頼んだ
    const st = { items: range(51, 100), hasMore: true, pendingBefore: "m51" as string | null };
    // 最初の窓（最新 m201〜250 のつもり：離れていて hasMore）が先に来る → 手元を置き換え、頼みは空になる
    const a = applyReply(st, { items: range(201, 250), hasMore: true });
    expect(a.kind).toBe("first");
    expect(ids(a.items)).toEqual(ids(range(201, 250)));
    expect(a.pendingBefore).toBeNull(); // 先頭が変わったので、頼みはもう要らない
    // そのあと古い頼み（before=m51）の返事が来ても、捨てる
    const b = applyReply(a, { items: range(1, 50), hasMore: false, before: "m51" });
    expect(b.kind).toBe("drop");
    expect(ids(b.items)).toEqual(ids(range(201, 250)));
  });
  test("最初の窓が手元とつながるなら、手元を残し、頼みも生かす（先頭が変わらない）", () => {
    const st = { items: range(51, 100), hasMore: true, pendingBefore: "m51" as string | null };
    const a = applyReply(st, { items: range(76, 125), hasMore: true });
    expect(ids(a.items)).toEqual(ids(range(51, 125)));
    expect(a.pendingBefore).toBe("m51");
    const b = applyReply(a, { items: range(1, 50), hasMore: false, before: "m51" });
    expect(b.kind).toBe("older");
    expect(ids(b.items)).toHaveLength(125);
  });
  test("ない ID の before の返事（サーバーは before をそのまま返す）は、最初の窓と取り違えず、捨てる", () => {
    const r = applyReply({ items: range(51, 100), hasMore: true, pendingBefore: "m51" }, { items: range(51, 100), hasMore: true, before: "m999" });
    expect(r.kind).toBe("drop");
  });
});

describe("飛び先を探す（seekStep）", () => {
  const base = { id: "m10", items: range(51, 100), hasMore: true, seek: 0, max: 10 };
  test("あれば飛ぶ。なければ古い方を読み足し、上限の回数を超えたら諦める", () => {
    expect(seekStep({ ...base, id: "m60" })).toBe("found");
    expect(seekStep(base)).toBe("more");
    expect(seekStep({ ...base, seek: 9 })).toBe("more");
    expect(seekStep({ ...base, seek: 10 })).toBe("giveup");
  });
  test("これ以上古いものがない・手元より新しい・形が違うときは、探さない（none）", () => {
    expect(seekStep({ ...base, hasMore: false })).toBe("none");
    expect(seekStep({ ...base, id: "x" })).toBe("none");
  });
  test("まだ決められない（最初の窓が来ていない・手元が空・手元の最後より新しい）ときは wait。窓か新着が届いたら、また決める", () => {
    expect(seekStep({ ...base, items: [] })).toBe("wait");
    expect(seekStep({ ...base, items: [], hasMore: false, id: "m500" })).toBe("wait"); // 通知から開いた直後（全部閉じたあと）：窓が来るまで待つ
    expect(seekStep({ ...base, id: "m500" })).toBe("wait");
    expect(seekStep({ ...base, id: "m500", hasMore: false })).toBe("wait"); // 手元の最後より新しい：新着を待つ
    expect(seekStep({ ...base, id: "m101" })).toBe("wait");
    expect(seekStep({ ...base, id: "m100" })).toBe("found");
    // 手元の先頭から最後のあいだで見つからない（番号の抜け）ものは、読み足しても出ない：none
    expect(seekStep({ ...base, id: "m75", items: [...range(51, 70), ...range(80, 100)] })).toBe("none");
    expect(seekStep({ ...base, id: "m51", items: range(52, 100) })).toBe("more"); // 先頭より古いのは、まだ読み足す
    // 飛んだあとの最初の窓が来たあとは、手元の最後より新しくても待たない（空の手元も）
    expect(seekStep({ ...base, id: "m500", win: true })).toBe("none");
    expect(seekStep({ ...base, id: "m500", win: false })).toBe("wait");
    expect(seekStep({ ...base, items: [], win: true })).toBe("none");
    // 窓が届けば決まる
    expect(seekStep({ ...base, items: range(1, 50), id: "m10", hasMore: false })).toBe("found");
    expect(seekStep({ ...base, items: range(11, 50), id: "m10", hasMore: false })).toBe("none");
  });
});

describe("新着 1 件の入れ方（acceptItem）：手元より古い見知らぬ 1 件は混ぜない", () => {
  const msg = (n: number, x = {}) => ({ id: `m${n}`, ...x });
  test("手元にある ID は差し替え、最後より新しいものは足す。手元の先頭より古く手元にないものは捨てる（先頭が下がって間が読まれなくなるのを防ぐ）", () => {
    const items = range(41, 150);
    const a = acceptItem(items, msg(40, { todos: ["t1"] }));
    expect(a.kept).toBe(false);
    expect(a.items).toBe(items);
    const b = acceptItem(items, msg(100, { todos: ["t9"] }));
    expect(b.kept).toBe(true);
    expect(b.items.find((m) => m.id === "m100")).toMatchObject({ todos: ["t9"] });
    expect(b.items.length).toBe(110);
    const c = acceptItem(items, msg(151));
    expect([c.kept, c.items.at(-1)!.id, c.items[0].id]).toEqual([true, "m151", "m41"]);
    expect(acceptItem(items, msg(41)).kept).toBe(true); // 先頭そのもの（手元にある）は差し替え
    expect(acceptItem([], msg(5)).kept).toBe(true); // 手元が空なら入れる
    expect(acceptItem(items, { id: "zz" }).kept).toBe(false);
    expect(acceptItem(items, null).kept).toBe(false);
  });
  test("先頭の古い 1 件が入らないので、続けて古い方を読み足すと、間の分も読める（hasMore のまま・先頭は m41 のまま）", () => {
    const st = { items: range(41, 150), hasMore: true, pendingBefore: null as string | null };
    const a = acceptItem(st.items, msg(40));
    expect(a.items[0].id).toBe("m41");
    const r = applyReply({ ...st, items: a.items, pendingBefore: "m41" }, { items: range(1, 40), hasMore: false, before: "m41" });
    expect(r.kind).toBe("older");
    expect(r.items.length).toBe(150);
  });
});

describe("自分が送ったか（inflightHas）：控えの nonce で見分ける", () => {
  test("控えがある nonce だけ自分のもの。nonce がなければ違う", () => {
    const st = webStore({ _: new Map<string, string>(), get length() { return this._.size; }, key(i: number) { return [...this._.keys()][i] ?? null; }, getItem(k: string) { return this._.get(k) ?? null; }, setItem(k: string, v: string) { this._.set(k, v); }, removeItem(k: string) { this._.delete(k); } });
    const mem = new Map();
    inflightAdd(st, mem, "n1", { text: "a", ts: 1 });
    expect(inflightHas(st, "n1")).toBe(true);
    expect(inflightHas(st, "n2")).toBe(false);
    expect(inflightHas(st, undefined)).toBe(false);
    expect(inflightHas(st, "")).toBe(false);
  });
});

describe("下の画面の出し方（basePlan）：飛んだら URL を #/chat に戻す", () => {
  const focus = { view: "talk", focus: "m5" };
  test("チャットが出ていなければ出し、出ていれば飛ぶだけ。どちらも URL と shownHash は #/chat（2 回目のリンクも飛ぶ）", () => {
    expect(basePlan(focus, "#/chat", { sameView: false, shownHash: "#/todo" })).toEqual({ act: "show", hash: "#/chat", replace: "#/chat" });
    expect(basePlan(focus, "#/chat", { sameView: true, shownHash: "#/chat" })).toEqual({ act: "jump", hash: "#/chat", replace: "#/chat" });
    expect(basePlan(focus, "#/chat", { sameView: true, shownHash: "#/chat" }).act).toBe("jump"); // 戻したあとの同じリンク
  });
  test("詳細を閉じて同じ画面に戻っただけなら、描き直さない。行き先が違えば出す", () => {
    expect(basePlan({ view: "talk", focus: null }, "#/chat", { sameView: true, shownHash: "#/chat" })).toEqual({ act: "keep", hash: "#/chat", replace: null });
    expect(basePlan({ view: "talk", focus: null }, "#/chat", { sameView: false, shownHash: "#/chat" }).act).toBe("show");
    expect(basePlan({ view: "agents", name: "a" }, "#/agents/a", { sameView: true, shownHash: "#/agents/b" })).toEqual({ act: "show", hash: "#/agents/a", replace: null });
  });
});

describe("開く・飛ぶときの「最初の窓は来ている」（haveLatestWindow）", () => {
  test("読み込み済みでつながっていれば来ているとみなし、手元より新しい ID を待ち続けない。どちらかが欠ければ、最初の窓を待つ", () => {
    const base = { items: range(101, 150), hasMore: true, seek: 0, max: 10, id: "m200" };
    expect(seekStep({ ...base, win: haveLatestWindow(true, true) })).toBe("none");
    expect(seekStep({ ...base, win: haveLatestWindow(false, true) })).toBe("wait");
    expect(seekStep({ ...base, win: haveLatestWindow(true, false) })).toBe("wait");
  });
});
