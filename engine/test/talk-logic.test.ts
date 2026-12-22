// チャット・詳細の決まり（talk-logic.js）。画面（DOM）を立てず、関数を直接呼ぶ。時計・控えの置き場は差し替える
import { describe, expect, test } from "bun:test";
import { answeredIds, canMark, chatSendMsg, draftEmpty, failPlan, groupByMark, groupByPj, groupByTurn, inflightAck, inflightAdd, inflightRetry, makeNonce, mergeDraft, dayGroups, firstUnread, mergeItems, newestSeen, numOf, quoteHead, readAdvance, resumeUnread, unreadPlan, sendWithBackup, threadOf, whyText } from "../public/js/views/talk-logic.js";
import { refExists } from "../public/js/refs-logic.js";
import { moreCacheable } from "../public/js/views/talk-logic.js";

describe("押すと開く全文の控え（moreCacheable）", () => {
  test("中身のある返事は控える。途中の行（動いている道具）の返事と、読めなかった返事は控えない（閉じたあとに古い中身を出さない）", () => {
    expect(moreCacheable({ result: "1\n2\n180" })).toBe(true);
    expect(moreCacheable({ md: "全文" })).toBe(true);
    expect(moreCacheable({ input: "x", result: "1\n2", live: true })).toBe(false);
    expect(moreCacheable({ missing: "gone" })).toBe(false);
    expect(moreCacheable({})).toBe(false);
  });
  test("chat.js は、控えるかを moreCacheable で決める（DOM が要り関数を呼べないので、中身を読んで守る）", () => {
    const src = require("node:fs").readFileSync(new URL("../public/js/views/chat.js", import.meta.url), "utf8");
    expect(src).toMatch(/if \(moreCacheable\(m\)\) \{\s*moreCache\.set\(/);
  });
});

const m = (n: number, by = "secretary", o: Record<string, unknown> = {}) => ({ id: `m${n}`, by, ts: "2026-11-20T10:00:00Z", text: `x${n}`, ...o });
const store = () => {
  const mp = new Map<string, unknown>();
  return { get: (k: string) => mp.get(k), set: (k: string, v: unknown) => void mp.set(k, v), del: (k: string) => void mp.delete(k), keys: () => [...mp.keys()], mp };
};

describe("引用の頭（quoteHead）", () => {
  test("空でない最初の行から、見出し・箇条書き・強調・コードの記号を除いて 1 行にする", () => {
    expect(quoteHead("送り先について 2 点、教えてください。\n1. A さんだけでよいですか。")).toBe("送り先について 2 点、教えてください。");
    expect(quoteHead("\n\n  \n## **確認**です `x`\n本文")).toBe("確認です `x`"); // 行頭の記号だけ消す。途中のものは残す
    expect(quoteHead("- 項目 1\n- 項目 2")).toBe("項目 1");
    expect(quoteHead("> 引用された文")).toBe("引用された文");
    expect(quoteHead("a   b\tc")).toBe("a b c");
  });
  test("行の途中の記号（_ * | と、-5度 の -）は残す。[文](URL) は文だけにする。行頭の番号・入れ子の記号・太字は消す", () => {
    expect(quoteHead("snake_case と a*b と a|b")).toBe("snake_case と a*b と a|b");
    expect(quoteHead("-5度まで下がります")).toBe("-5度まで下がります");
    expect(quoteHead("[この PR](https://example.com/x/1) を見てください")).toBe("この PR を見てください");
    expect(quoteHead("![図](a.png) です")).toBe("図 です");
    expect(quoteHead("> - 1. 入れ子")).toBe("入れ子");
    expect(quoteHead("**重要**：確認です")).toBe("重要：確認です");
    expect(quoteHead("```ts\nconst a = 1;")).toBe("const a = 1;");
  });
  test("記号だけの行は飛ばす。何もなければ空。長いものは max で切る。文字でないものは空", () => {
    expect(quoteHead("---\n***\n本題")).toBe("本題");
    expect(quoteHead("")).toBe("");
    expect(quoteHead(null)).toBe("");
    expect(quoteHead("あ".repeat(300))).toHaveLength(120);
    expect(quoteHead("あいうえお", 3)).toBe("あいう");
  });
});

describe("並べ方", () => {
  test("同じ ID は後から来たほうで置き換え、番号順に並べる。形違いは捨てる", () => {
    const a = mergeItems([m(1), m(3)], [m(2), m(3, "secretary", { text: "new" }), { id: "bad" } as never, null as never]);
    expect(a.map((x) => x.id)).toEqual(["m1", "m2", "m3"]);
    expect(a[2].text).toBe("new");
    expect(mergeItems([m(9)], [m(10)]).map((x) => x.id)).toEqual(["m9", "m10"]);
  });
  test("日のまとまりは、日が同じ間ごと（from 以上 to 未満）。日が変わるところで分かれ、1 件だけの日も 1 つ。空なら何もない", () => {
    const day = (ts: string) => ts.slice(0, 10);
    const ts = ["2026-11-01T01:00:00Z", "2026-11-01T05:00:00Z", "2026-11-02T00:00:00Z", "2026-11-04T00:00:00Z", "2026-11-04T09:00:00Z"].map((t) => ({ ts: t }));
    expect(dayGroups(ts, day)).toEqual([{ key: "2026-11-01", from: 0, to: 2 }, { key: "2026-11-02", from: 2, to: 3 }, { key: "2026-11-04", from: 3, to: 5 }]);
    expect(dayGroups([], day)).toEqual([]);
  });
  test("付いたメッセージは番号順で、間に入るほかの話の数を添える（連続なら 0、先頭は 0）", () => {
    const r = threadOf([m(9), m(2), m(3)] as never);
    expect(r.map((x) => [x.msg.id, x.gap])).toEqual([["m2", 0], ["m3", 0], ["m9", 5]]);
  });
  test("区分ごとに分ける（無印が先）。turn を持たないのが無印。知らない区分は隠さず末尾に出し、空の区分は出さない", () => {
    const t = (id: string, turn?: string) => ({ id, ...(turn ? { turn } : {}) });
    // 無印は turn を持たないので、並びの "" に寄せてから分ける
    const g = groupByTurn([t("t1", "waiting"), t("t2"), t("t3", "weird"), t("t4"), t("t5", "waiting")], ["", "waiting"]);
    expect(g.map((x) => [x.turn, x.items.map((i) => i.id)])).toEqual([["", ["t2", "t4"]], ["waiting", ["t1", "t5"]], ["odd", ["t3"]]]);
  });
  test("印ごとに分ける：新規 → 返信あり → 実施中の順で、印のない行は最後。中の並びは崩さず、読めない印は印なしに寄せる", () => {
    const t = (id: string) => ({ id });
    const marks = { t1: "owed", t2: "new", t3: "answered", t5: "new", t6: "weird" };
    const all = [t("t1"), t("t2"), t("t3"), t("t4"), t("t5"), t("t6")];
    const order = ["new", "answered", "owed"];
    expect(groupByMark(all, marks, order).map((x) => [x.mark, x.items.map((i) => i.id)])).toEqual([
      ["new", ["t2", "t5"]],
      ["answered", ["t3"]],
      ["owed", ["t1"]],
      ["", ["t4", "t6"]], // 印がない行と、読めない印の行
    ]);
    // 空のまとまりは出さない。印が 1 つもなければ、まとまりは「印なし」だけ
    expect(groupByMark([t("t1")], { t1: "new" }, order)).toEqual([{ mark: "new", items: [t("t1")] }]);
    expect(groupByMark([t("t1"), t("t2")], {}, order)).toEqual([{ mark: "", items: [t("t1"), t("t2")] }]);
    expect(groupByMark([], {}, order)).toEqual([]);
  });
  test("PJ ごとに分ける：値の名前の順で、PJ なしは最後。中の並びは崩さない。読めない値は PJ なし に寄せる", () => {
    const t = (id: string, pj?: unknown) => ({ id, pj });
    // 漢字の並びは環境の辞書に任せる（決めごとは「値の名前の順」まで）。だから期待値の順も同じ規則で作る
    const order = ["経費精算", "採用"].sort((a, b) => a.localeCompare(b, "ja"));
    const ids: Record<string, string[]> = { 経費精算: ["t3"], 採用: ["t1", "t4"] };
    const g = groupByPj([t("t1", "採用"), t("t2"), t("t3", "経費精算"), t("t4", "採用"), t("t5", 5), t("t6", "  ")]);
    expect(g.map((x) => [x.pj, x.items.map((i) => i.id)])).toEqual([...order.map((n) => [n, ids[n]]), ["PJ なし", ["t2", "t5", "t6"]]]);
    expect(groupByPj([])).toEqual([]);
  });
});

describe("送信の控え（nonce・ack）", () => {
  test("nonce は時刻と乱数で作り、時刻が違えば変わる", () => {
    expect(makeNonce(1000, () => 0.5)).toBe(makeNonce(1000, () => 0.5));
    expect(makeNonce(1000, () => 0.5)).not.toBe(makeNonce(1001, () => 0.5));
    expect(makeNonce(1000, () => 0.1)).not.toBe(makeNonce(1000, () => 0.9));
  });
  test("入れたと返ってきたら控えを消す。エラーなら控えを消して、書く欄に戻すもの（画像はページの中の持ち分から）を返す", () => {
    const st = store();
    const mem = new Map();
    inflightAdd(st, mem, "n1", { text: "a", ts: 1 });
    inflightAdd(st, mem, "n2", { text: "b", todo: "t3", images: ["i.png"], ts: 2 });
    expect(inflightAck(st, mem, { nonce: "n1", id: "m7" })).toBeNull();
    expect(st.keys()).toEqual(["inflight.n2"]);
    expect(inflightAck(st, mem, { nonce: "n2", error: "だめ" })).toEqual({ text: "b", todo: "t3", images: ["i.png"], error: "だめ" });
    expect(st.keys()).toEqual([]);
    expect(mem.size).toBe(0);
  });
  test("知らない nonce の返事は何も起こさない（二重の返事で書く欄を戻さない）", () => {
    const st = store();
    const mem = new Map();
    inflightAdd(st, mem, "n1", { text: "a", ts: 1 });
    expect(inflightAck(st, mem, { nonce: "zz", error: "x" })).toBeNull();
    expect(inflightAck(st, mem, { nonce: "n1", id: "m1" })).toBeNull();
    expect(inflightAck(st, mem, { nonce: "n1", error: "x" })).toBeNull();
    expect(st.keys()).toEqual([]);
  });
  test("つなぎ直しで送り直すものは、古い順に同じ nonce で。控え以外のキーは拾わない", () => {
    const st = store();
    const mem = new Map();
    inflightAdd(st, mem, "nb", { text: "後", ts: 20 });
    inflightAdd(st, mem, "na", { text: "先", ts: 10 });
    st.set("other.x", 1);
    expect(inflightRetry(st, mem).map((x) => [x.nonce, x.text, x.lost])).toEqual([["na", "先", false], ["nb", "後", false]]);
  });
  test("控えには画像の中身を置かない（localStorage に入りきらないので、文・付け先・枚数だけ）。画像はページの中に持つ", () => {
    const st = store();
    const mem = new Map();
    inflightAdd(st, mem, "n1", { text: "a", images: ["data:image/png;base64,AAAA", "data:image/png;base64,BBBB"], ts: 1 });
    const saved = st.mp.get("inflight.n1") as Record<string, unknown>;
    expect(JSON.stringify(saved)).not.toContain("base64");
    expect(saved.imageCount).toBe(2);
    expect(mem.get("n1")).toHaveLength(2);
    expect(inflightRetry(st, mem)[0].images).toHaveLength(2);
    expect(inflightRetry(st, mem)[0].lost).toBe(false); // 画像が揃っていれば送り直す
  });
  test("ページを読み込み直して画像が残っていない控えは lost（送り直さず、書く欄へ戻す）。画像のない控えは lost にしない", () => {
    const st = store();
    inflightAdd(st, new Map(), "n1", { text: "a", images: ["x"], ts: 1 });
    inflightAdd(st, new Map(), "n2", { text: "b", ts: 2 });
    const r = inflightRetry(st, new Map());
    expect(r.map((x) => [x.nonce, x.lost])).toEqual([["n1", true], ["n2", false]]);
  });
  test("控えが残せなければ false を返し、画像も持たない。残せたとき true", () => {
    const full = { ...store(), set: () => false };
    const mem = new Map();
    expect(inflightAdd(full, mem, "n1", { text: "a", images: ["x"], ts: 1 })).toBe(false);
    expect(mem.size).toBe(0);
    expect(inflightAdd(store(), mem, "n2", { text: "a", ts: 1 })).toBe(true);
  });
  test("控えが残せなければ送らない（書く欄を消さない）。つながっていなければ控えを消して offline。送れたら sent", () => {
    const full = { ...store(), set: () => false };
    let sent = 0;
    expect(sendWithBackup(full, new Map(), "n1", { text: "a", ts: 1 }, () => (sent++, true))).toBe("backup");
    expect(sent).toBe(0);
    const st = store();
    const mem = new Map();
    expect(sendWithBackup(st, mem, "n2", { text: "a", images: ["x"], ts: 1 }, () => false)).toBe("offline");
    expect(st.keys()).toEqual([]);
    expect(mem.size).toBe(0);
    expect(sendWithBackup(st, mem, "n3", { text: "a", ts: 1 }, () => true)).toBe("sent");
    expect(st.keys()).toEqual(["inflight.n3"]);
  });
});

describe("文中の ID の行き先があるか（refs-logic）", () => {
  const desk = { chatLast: "m12", works: [{ id: "s3" }, { id: "s10" }] };
  test("m は 1 から最後のメッセージまで。0・最後より先・形違いは行き先なし。t07 のような 0 付きは番号で見る", () => {
    expect(refExists(desk, "m", "1")).toBe(true);
    expect(refExists(desk, "m", "12")).toBe(true);
    expect(refExists(desk, "m", "012")).toBe(true);
    expect(refExists(desk, "m", "13")).toBe(false);
    expect(refExists(desk, "m", "0")).toBe(false);
    expect(refExists({ chatLast: "" }, "m", "1")).toBe(false);
    expect(refExists(null, "m", "1")).toBe(false);
  });
  test("s は机にある作業だけ。知らない種類は false", () => {
    expect(refExists(desk, "s", "3")).toBe(true);
    expect(refExists(desk, "s", "03")).toBe(true);
    expect(refExists(desk, "s", "4")).toBe(false);
    expect(refExists({}, "s", "3")).toBe(false);
    expect(refExists(desk, "x", "3")).toBe(false);
  });
});

describe("送れなかったときの戻し先（failPlan）・断る理由の文（whyText）", () => {
  test("詳細の欄から送ったもの（todo 付き）は、その TODO の書く欄へ。知らせは「書く欄に戻しました」", () => {
    const p = failPlan({ text: "a", todo: "t7", error: "だめ" });
    expect(p).toMatchObject({ to: "todo", todo: "t7" });
    expect(p.toast).toContain("書く欄に戻しました");
  });
  test("その TODO がもうないとき（サーバーの「TODO がない」）は、詳細の欄が出ないので、チャットの書く欄へ。秘書向けのサーバーの文は出さない", () => {
    const p = failPlan({ text: "a", todo: "t7", error: "TODO がない: t7（ID は t12 の形。…" });
    expect(p).toMatchObject({ to: "chat", todo: null });
    expect(p.toast).toContain("この TODO はもうありません");
    expect(p.toast).not.toContain("ID は");
  });
  test("秘書向けの「付け先（todos）がない」も、TODO がないのと同じ戻し先・短い知らせ。文の途中に出てくるだけのもの・todo のない送信は、ふつうの戻し", () => {
    const p = failPlan({ text: "a", todo: "t91", error: "付け先（todos）がない（その話の TODO（t）を付ける。…" });
    expect(p).toMatchObject({ to: "chat", todo: null });
    expect(p.toast).toContain("この TODO はもうありません");
    expect(failPlan({ text: "a", todo: "t7", error: "別の理由で付け先（todos）がない" }).to).toBe("todo");
    expect(failPlan({ text: "a", error: "TODO がない: t91" }).to).toBe("chat");
  });
  test("チャットから送ったもの（todo なし）は、チャットの書く欄へ（TODO がないという文でも todo がなければ通常の戻し）", () => {
    expect(failPlan({ text: "a", todo: null, error: "だめ" })).toMatchObject({ to: "chat", todo: null });
    expect(failPlan({ text: "a", error: "TODO がない: t1" }).to).toBe("chat");
  });
  test("断る理由は 3 通りで、知らない理由はつながっていない扱い", () => {
    expect(whyText("readonly")).toContain("読み取り専用");
    expect(whyText("backup")).toContain("控え");
    expect(whyText("offline")).toContain("つながっていません");
  });
});

describe("帯の色と列", () => {
  test("色は TODO の番号だけで決まる：同じ TODO は、並び・読み込んだ範囲・ほかの TODO に関わらず、帯に同じ色が付く", async () => {
    const { bandLayout, bandRuns, railEl, colorOf } = await import("../public/js/views/todo-tags.js");
    expect(colorOf("t1")).toBe(colorOf("t13")); // 番号の色は重なることがある（それでも番号どおり）
    expect([colorOf("t1"), colorOf("t2"), colorOf("t6")]).toEqual(["var(--tag-5)", "var(--tag-10)", "var(--tag-6)"]); // 番号の剰余で決まる（並びで塗らない）
    // 帯（画面の部品。見出し付き）に付く色を、画面の部品の代わりの入れ物で読む
    const doc = globalThis.document;
    (globalThis as any).document = { createElement: (tag: string) => ({ tag, attrs: {} as Record<string, string>, kids: [] as any[], dataset: {}, setAttribute(k: string, v: string) { this.attrs[k] = v; }, append(...c: any[]) { this.kids.push(...c); }, addEventListener() {} }) };
    try {
      const colorsOf = (items: any[], at: number) => {
        const plan = bandRuns(items, bandLayout(items).cols);
        const msg = items[at];
        // msg に付いた TODO の帯のうち、msg を含むもの（talk.js と同じく railEl で作る）
        return Object.fromEntries((msg.todos ?? []).map((id: string) => [id, /--c:([^;]+)/.exec(railEl(plan.runs.find((r: any) => r.id === id && r.s <= at && at <= r.e), { id }).attrs.style)![1]]));
      };
      const list = [m(5, "secretary", { todos: ["t1", "t7"] }), m(6, "user", { todos: ["t7"] }), m(7, "secretary", { todos: ["t1"] }), m(8)];
      const c = colorsOf(list, 0);
      for (const id of ["t1", "t7"]) expect(c[id]).toBe(colorOf(id));
      // 古いメッセージを読み足した（前に付いた）あとも、同じ色
      const older = [1, 2, 3, 4].map((k) => m(k, "secretary", { todos: [`t${k + 1}`, "t9"] }));
      expect(colorsOf([...older, ...list], 4)).toEqual(c);
      // 窓の前のほうのメッセージに TODO が付いた（chat_tag）あとも、同じ色
      const tagged = list.map((x, i) => (i === 0 ? { ...x, todos: ["t1", "t7", "t2", "t3", "t13"] } : x));
      const t = colorsOf(tagged, 0);
      for (const id of ["t1", "t7"]) expect(t[id]).toBe(c[id]);
      expect(t.t13).toBe(colorOf("t13"));
      // 後ろに足したあとも
      expect(colorsOf([...list, m(9, "user", { todos: ["t1", "t7", "t13"] })], 0)).toEqual(c);
    } finally {
      (globalThis as any).document = doc;
    }
  });
  test("後ろにメッセージを足しても、前の TODO の列は変わらない", async () => {
    const { bandLayout } = await import("../public/js/views/todo-tags.js");
    const list = [1, 2, 3, 4, 5, 6, 7, 8].map((k, i) => m(i + 1, "secretary", { todos: k % 3 ? [`t${k}`, `t${k + 7}`] : [`t${k}`] }));
    const before = bandLayout(list);
    const after = bandLayout([...list, m(9, "user", { todos: ["t1", "t9", "t30"] }), m(10, "secretary", { todos: ["t30", "t31"] }), m(11)]);
    list.forEach((_, i) => expect(after.cols[i]).toEqual(before.cols[i]));
  });
  test("続く TODO は前のメッセージと同じ列。新しいものは空き列に左から詰める", async () => {
    const { bandLayout } = await import("../public/js/views/todo-tags.js");
    const { cols } = bandLayout([m(1, "secretary", { todos: ["t11", "t19"] }), m(2, "secretary", { todos: ["t19"] }), m(3, "secretary", { todos: ["t11", "t19", "t13"] })]);
    expect(cols[0].get("t11")).toBe(0);
    expect(cols[0].get("t19")).toBe(1);
    expect(cols[1].get("t19")).toBe(1); // m1 と同じ列（1 列目に動かない）
    expect(cols[2].get("t19")).toBe(1);
    expect(cols[2].get("t13")).toBe(2);
    expect(cols[2].get("t11")).toBe(0);
  });
});

describe("引用の送信・戻し（画面の doSend・送り直し・失敗の戻し）", () => {
  test("chatSend の電文は 1 か所で組む：replyTo・todo は、あるときだけ付く", () => {
    expect(chatSendMsg({ nonce: "n", text: "a", images: [] })).toEqual({ type: "chatSend", nonce: "n", text: "a", images: [] });
    expect(chatSendMsg({ nonce: "n", text: "a", images: [], todo: "t1", replyTo: "m5" })).toEqual({ type: "chatSend", nonce: "n", text: "a", images: [], todo: "t1", replyTo: "m5" });
    expect(chatSendMsg({ nonce: "n", text: "a", images: undefined, todo: null, replyTo: null })).not.toHaveProperty("replyTo");
  });
  test("failPlan：引用の元がなくて断られたら、引用を外して戻す（同じ失敗を繰り返さない）。ほかの失敗は引用を残す。詳細の欄の送信は引用を持たない", () => {
    expect(failPlan({ text: "a", replyTo: "m5", error: "引用の元のメッセージがない: \"m5\"" })).toMatchObject({ to: "chat", replyTo: null });
    expect(failPlan({ text: "a", replyTo: "m5", error: "読み取り専用" })).toMatchObject({ to: "chat", replyTo: "m5" });
    expect(failPlan({ text: "a", error: "だめ" })).toMatchObject({ to: "chat", replyTo: null });
    expect(failPlan({ text: "a", todo: "t1", error: "だめ" })).toMatchObject({ to: "todo", replyTo: null });
  });
  test("mergeDraft：戻す文は後ろに足し、画像は並べ、引用は書きかけにあるものを守る（上書きしない）。なければ戻すもの", () => {
    expect(mergeDraft({ text: "新", images: [1], replyTo: "m9" }, { text: "旧", images: [2], replyTo: "m5" })).toEqual({ text: "新\n旧", images: [1, 2], replyTo: "m9" });
    expect(mergeDraft({ text: "", images: [], replyTo: null }, { text: "旧", replyTo: "m5" })).toEqual({ text: "旧", images: [], replyTo: "m5" });
    expect(mergeDraft(undefined, { text: "旧", images: [2] })).toEqual({ text: "旧", images: [2], replyTo: null });
    expect(mergeDraft({ text: "新", images: [], replyTo: "m9" }, { text: "", images: [], replyTo: null }).text).toBe("新");
  });
  test("draftEmpty：引用だけの書きかけも、控える（読み込み直しても戻る）。何もなければ控えない", () => {
    expect(draftEmpty({ text: "", images: [], replyTo: "m5" })).toBe(false);
    expect(draftEmpty({ text: "a", images: [] })).toBe(false);
    expect(draftEmpty({ text: "", images: [{}] })).toBe(false);
    expect(draftEmpty({ text: "", images: [], replyTo: null })).toBe(true);
    expect(draftEmpty(undefined)).toBe(true);
  });
});

describe("既読（firstUnread・newestSeen・readAdvance・unreadPlan）", () => {
  const items = [m(3), m(4, "user"), m(5), m(6), m(7, "user")];
  test("未読の最初は、位置より新しい、あなた以外のメッセージ。あなたの書き込み・位置以前は数えない。なければ null", () => {
    expect(firstUnread(items, "m3")?.id).toBe("m5"); // m4 はあなたの書き込み
    expect(firstUnread(items, "")?.id).toBe("m3");
    expect(firstUnread(items, "m5")?.id).toBe("m6");
    expect(firstUnread(items, "m6")).toBeNull(); // m7 はあなたの書き込み
    expect(firstUnread([], "m1")).toBeNull();
  });
  test("読んだのは、下の縁が画面の中にあるもののうち、いちばん新しいもの。下の縁が画面の下にあるもの（途中までしか見えない）は読んでいない", () => {
    const rows = [{ id: "m1", bottom: 40 }, { id: "m2", bottom: 120 }, { id: "m3", bottom: 300 }, { id: "m4", bottom: 500 }];
    expect(newestSeen(rows, 100, 400)).toBe("m3");
    expect(newestSeen(rows, 100, 500)).toBe("m4"); // ちょうど下の縁
    expect(newestSeen(rows, 100, 298)).toBe("m2");
    expect(newestSeen(rows, 0, 30)).toBe(""); // 見えている下の縁がない
    expect(newestSeen([], 0, 100)).toBe("");
    expect(newestSeen([{ id: "m9", bottom: 900 }], 100, 400)).toBe(""); // 長くて下が画面の外
  });
  test("位置は進むときだけ送る：サーバーの位置・送った位置のどちらより新しいときだけ。同じ・古いのは送らない", () => {
    expect(readAdvance("m5", "m3", "")).toBe("m5");
    expect(readAdvance("m5", "m5", "")).toBe("");
    expect(readAdvance("m5", "m3", "m7")).toBe("");
    expect(readAdvance("m5", "", "")).toBe("m5");
    expect(readAdvance("", "m3")).toBe("");
  });
  test("読んだことにしてよいか（canMark）：全部そろうときだけ。1 つでも欠ければ付けない", () => {
    const ok = { shown: true, deciding: false, loaded: true, desk: true, visible: true, focused: true, dialog: false, height: 400 };
    expect(canMark(ok)).toBe(true);
    for (const [k, v] of Object.entries({ shown: false, deciding: true, loaded: false, desk: false, visible: false, focused: false, dialog: true, height: 0 })) expect(canMark({ ...ok, [k]: v })).toBe(false);
  });
  test("決め直し（resumeUnread）：最新の窓まで待つ。move は開いた直後の「置く」の引き継ぎだけで決まり、戻ったときは置かない", () => {
    expect(resumeUnread(null)).toEqual({ seek: 0, move: false, wait: true });
    expect(resumeUnread({ seek: 0, move: false } as never)).toEqual({ seek: 0, move: false, wait: true });
    expect(resumeUnread({ seek: 3, move: true } as never)).toEqual({ seek: 0, move: true, wait: true });
  });
  test("待っている間は、線があっても決めない（wait）", () => {
    expect(unreadPlan({ items: [m(10), m(11)], hasMore: false, readId: "m10", seek: 0, max: 3, wait: true })).toEqual({ kind: "wait" });
    expect(unreadPlan({ items: [m(10), m(11)], hasMore: false, readId: "m10", seek: 0, max: 3, wait: false })).toEqual({ kind: "line", id: "m11" });
  });
  test("戻ったとき（手元 m1..m5・位置 m5）：最新の窓が届くまで決めず、窓（m1..m8）が届いてから m6 に線。位置は動かさない", () => {
    const local = [1, 2, 3, 4, 5].map((n) => m(n));
    const u = resumeUnread(null);
    expect(u.move).toBe(false); // 開き直しただけでは線へ置かない
    expect(unreadPlan({ items: local, hasMore: false, readId: "m5", seek: u.seek, max: 3, wait: u.wait })).toEqual({ kind: "wait" });
    const merged = mergeItems(local, [1, 2, 3, 4, 5, 6, 7, 8].map((n) => m(n)));
    expect(unreadPlan({ items: merged, hasMore: false, readId: "m5", seek: u.seek, max: 3, wait: false })).toEqual({ kind: "line", id: "m6" });
  });
  test("開いたときの置き場所：未読の最初に線。位置の境目が手元に来るまで読み足す。上限・未読なしは、いちばん下", () => {
    const near = [m(10), m(11), m(12, "user"), m(13)];
    expect(unreadPlan({ items: near, hasMore: true, readId: "m11", seek: 0, max: 3 })).toEqual({ kind: "line", id: "m13" });
    expect(unreadPlan({ items: near, hasMore: true, readId: "m13", seek: 0, max: 3 })).toEqual({ kind: "none" }); // 最後まで読んである
    expect(unreadPlan({ items: near, hasMore: true, readId: "m5", seek: 0, max: 3 })).toEqual({ kind: "older" }); // 位置より前がまだ手元にない
    expect(unreadPlan({ items: near, hasMore: true, readId: "m5", seek: 3, max: 3 })).toEqual({ kind: "none" }); // 上限
    expect(unreadPlan({ items: near, hasMore: false, readId: "m5", seek: 0, max: 3 })).toEqual({ kind: "line", id: "m10" }); // これ以上古いものがない
    expect(unreadPlan({ items: near, hasMore: true, readId: "", seek: 0, max: 3 })).toEqual({ kind: "older" });
    expect(unreadPlan({ items: [m(12, "user")], hasMore: false, readId: "m5", seek: 0, max: 3 })).toEqual({ kind: "none" }); // 未読があなたの書き込みだけ
    expect(unreadPlan({ items: [], hasMore: false, readId: "", seek: 0, max: 3 })).toEqual({ kind: "none" });
  });
});

describe("返信の案を押せるか（answeredIds）", () => {
  test("そのメッセージを引用したユーザーの書き込みがあれば押せない。送信中のもの（pending の replyTo）も数える。引用のない書き込み・別のメッセージへの引用・秘書の引用は数えない", () => {
    const items = [
      { id: "m1", by: "user" },
      { id: "m2", by: "secretary", suggestions: ["はい"] },
      { id: "m3", by: "user", replyTo: "m2" },
      { id: "m4", by: "secretary", suggestions: ["はい"] },
      { id: "m5", by: "secretary", replyTo: "m4" }, // 秘書は引用しない（データにあっても数えない）
      { id: "m6", by: "user" },
      { id: "m7", by: "user", replyTo: "m6" },
    ];
    expect([...answeredIds(items)]).toEqual(["m2", "m6"]);
    expect([...answeredIds(items, ["m4", null, ""])]).toEqual(["m2", "m6", "m4"]); // まだ返事の来ていない送信も、押した直後から数える
    expect([...answeredIds([])]).toEqual([]);
  });
});
