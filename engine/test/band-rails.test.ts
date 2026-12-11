// チャットの左の帯と見出し（案 B2）の段・列の決まり（todo-tags.js の bandRuns・railBox・bandOf）と、見出しの色。画面（DOM）を立てず、関数を直接呼ぶ
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { anyOpen, bandFoldKey, bandKey, bandKeyMatches, bandLayout, bandOf, bandRuns, bandsAt, colorOf, DEFAULT_BAND_KEY, dayRows, foldedEl, foldSpot, hiddenBy, railBox, startsBand, TAG_ORDER, visibleBands } from "../public/js/views/todo-tags.js";
import { readLimit, stickyTop } from "../public/js/views/talk-logic.js";

const m = (n: number, todos: string[] = []) => ({ id: `m${n}`, by: "secretary", text: `x${n}`, todos });
const plan = (todos: string[][]) => {
  const items = todos.map((t, i) => m(i + 1, t));
  return bandRuns(items, bandLayout(items).cols);
};
const run = (p: ReturnType<typeof plan>, id: string, nth = 0) => p.runs.filter((r: any) => r.id === id)[nth] as any;

describe("帯の並び（bandRuns）", () => {
  test("付け先が続く間が 1 本。途切れたら別の 1 本（同じ TODO でも、間にない所は引かない）", () => {
    const p = plan([["t1"], ["t1"], [], ["t1"], ["t1"], ["t1"]]);
    expect(p.runs.map((r: any) => [r.id, r.s, r.e])).toEqual([["t1", 0, 1], ["t1", 3, 5]]);
  });
  test("1 件だけのメッセージ・先頭と末尾でも、始まりと終わりを数える", () => {
    const p = plan([["t1"]]);
    expect([p.lead, p.ends]).toEqual([[1], [1]]);
    const q = plan([[], ["t1"], []]);
    expect([q.lead, q.ends]).toEqual([[0, 1, 0], [0, 1, 0]]);
  });
  test("同じメッセージで始まる帯は、外側（左の列）ほど上の段。内側ほど下", () => {
    const p = plan([["t1", "t2", "s3"], ["t1", "t2", "s3"]]);
    expect(p.lead).toEqual([3, 0]);
    expect(["t1", "t2", "s3"].map((id) => [run(p, id).col, run(p, id).rank])).toEqual([[0, 0], [1, 1], [2, 2]]);
  });
  test("段は付けた順でなく列の順：あとから加わった内側の帯の見出しは、続く外側の帯の下の段になる", () => {
    const p = plan([["t1"], ["t1", "t2"], ["t1", "t2", "t3"]]);
    expect(p.lead).toEqual([1, 1, 1]); // 各メッセージで 1 本ずつ始まる
    expect([run(p, "t2"), run(p, "t3")].map((r) => [r.col, r.rank])).toEqual([[1, 0], [2, 0]]);
  });
  test("空いた列は左から詰める。外側の帯が終わったあとに始まる帯は、その列（外側）を使い、同時に始まる帯の中で上の段", () => {
    const p = plan([["t1", "t2"], ["t2"], ["t2", "t3", "t4"]]);
    expect(run(p, "t1").col).toBe(0);
    expect(run(p, "t3").col).toBe(0);
    expect(run(p, "t4").col).toBe(2);
    expect([run(p, "t3").rank, run(p, "t4").rank]).toEqual([0, 1]);
    expect(p.lead).toEqual([2, 0, 2]);
  });
  test("同じメッセージで終わる帯は、外側ほど上で終わる（見出しが同じ所に重ならない）", () => {
    const p = plan([["t1", "t2", "t3"], ["t1", "t2", "t3"], ["t3"]]);
    expect(p.ends).toEqual([0, 2, 1]); // 2 件目で t1・t2 が、3 件目で t3 が終わる
    expect([run(p, "t1").endRank, run(p, "t2").endRank]).toEqual([0, 1]);
    expect(run(p, "t3").endRank).toBe(0); // 最後のメッセージで終わるのは t3 だけ
  });
  test("同じ日の中なら 1 本（時刻が違っても、日が同じなら切らない）", () => {
    const p = plan([["t1"], ["t1"], ["t1"]]);
    expect(p.runs).toHaveLength(1);
  });
});

// 日（その土地の暦の日）が変わるところで帯が切れる。時刻は、実行する土地の日付で組む（日をまたぐ判断は dayKey＝その土地の日付）
describe("日をまたぐ帯（bandRuns・bandLayout）", () => {
  const at = (d: number, h: number, mi = 0, s = 0, ms = 0) => new Date(2026, 10, d, h, mi, s, ms).getTime();
  const msgs = (list: [number, string[]][]) => list.map(([ts, todos], i) => ({ id: `m${i + 1}`, by: "secretary", text: "x", ts, todos }));
  const make = (list: [number, string[]][]) => {
    const items = msgs(list);
    const layout = bandLayout(items);
    return { items, layout, plan: bandRuns(items, layout.cols) };
  };
  test("同じ TODO が続いていても、日が変わるところで切れ、次の日の最初のメッセージで見出しが付き直る", () => {
    const { plan: p } = make([[at(29, 10), ["t1"]], [at(29, 11), ["t1"]], [at(30, 9), ["t1"]], [at(30, 10), ["t1"]]]);
    expect(p.runs.map((r: any) => [r.id, r.s, r.e])).toEqual([["t1", 0, 1], ["t1", 2, 3]]);
    expect(p.lead).toEqual([1, 0, 1, 0]); // 日の最初のメッセージの上に、見出しの段が付く
    expect(startsBand(p, 2, "t1")).toBe(true);
  });
  test("日の境の時刻：23:59:59.999 と翌 0:00:00.000 は別の日（切れる）。0:00 と 23:59 は同じ日（切れない）", () => {
    const cut = make([[at(29, 23, 59, 59, 999), ["t1"]], [at(30, 0, 0, 0, 0), ["t1"]]]).plan.runs;
    expect(cut).toHaveLength(2);
    const keep = make([[at(30, 0, 0, 0, 0), ["t1"]], [at(30, 23, 59, 59, 999), ["t1"]]]).plan.runs;
    expect(keep).toHaveLength(1);
  });
  test("日をまたいで続いていた帯が複数あっても、全部が切れる。列は新しい日の最初から詰め直す", () => {
    const { plan: p, layout } = make([[at(29, 10), ["t1", "t2"]], [at(29, 11), ["t2"]], [at(30, 9), ["t2"]]]);
    expect(p.runs.map((r: any) => [r.id, r.s, r.e, r.col])).toEqual([["t1", 0, 0, 0], ["t2", 0, 1, 1], ["t2", 2, 2, 0]]);
    expect(layout.cols[2].get("t2")).toBe(0); // 前の日の列（1）を引き継がない
  });
  test("年をまたぐ（12/31 → 1/1）も別の日", () => {
    const items = [{ id: "m1", ts: new Date(2026, 11, 31, 23, 0).getTime(), todos: ["t1"] }, { id: "m2", ts: new Date(2027, 0, 1, 1, 0).getTime(), todos: ["t1"] }];
    expect(bandRuns(items, bandLayout(items).cols).runs).toHaveLength(2);
  });
});

describe("送り元の枠との重なり（startsBand）", () => {
  test("その TODO の帯が、そのメッセージで始まるときだけ true（続いているメッセージ・付いていないメッセージは false）", () => {
    const p = plan([["t1"], ["t1", "t2"], ["t2"], []]);
    expect([0, 1, 2, 3].map((i) => startsBand(p, i, "t1"))).toEqual([true, false, false, false]);
    expect([0, 1, 2, 3].map((i) => startsBand(p, i, "t2"))).toEqual([false, true, false, false]);
    expect(startsBand(p, 0, null)).toBe(false);
  });
  test("途切れたあとの新しい帯は、また始まり", () => {
    const p = plan([["t1"], [], ["t1"]]);
    expect([0, 1, 2].map((i) => startsBand(p, i, "t1"))).toEqual([true, false, true]);
  });
});

describe("帯の箱（railBox）", () => {
  const row = 24;
  const boxes = [{ top: 100, bottom: 200 }, { top: 210, bottom: 300 }, { top: 310, bottom: 420 }];
  test("上は始まるメッセージの上端から rank 段ぶん下（見出しの段は、そのメッセージの上の余白の中）。下は終わるメッセージの下端", () => {
    const p = plan([["t1", "t2"], ["t1", "t2"], ["t1"]]);
    expect(railBox(run(p, "t1"), boxes, row, p)).toEqual({ top: 100, height: 320 });
    expect(railBox(run(p, "t2"), boxes, row, p)).toEqual({ top: 124, height: 176 }); // 2 段目から、2 件目の下端 300 まで（その下端で終わるのは t2 だけ）
  });
  test("同じメッセージで終わる帯は、外側ほど ends 段ぶん上で止まる（内側は下端まで）", () => {
    const p = plan([["t1", "t2", "t3"], ["t1", "t2", "t3"]]);
    const b = [{ top: 0, bottom: 100 }, { top: 110, bottom: 250 }];
    expect([run(p, "t1"), run(p, "t2"), run(p, "t3")].map((r) => railBox(r, b, row, p).top + railBox(r, b, row, p).height)).toEqual([250 - 48, 250 - 24, 250]);
  });
  test("1 本だけなら、メッセージの上端〜下端", () => {
    const p = plan([[], ["t1"], []]);
    expect(railBox(run(p, "t1"), [{ top: 0, bottom: 50 }, { top: 60, bottom: 160 }, { top: 170, bottom: 200 }], row, p)).toEqual({ top: 60, height: 100 });
  });
});

describe("メッセージの余白（bandOf）", () => {
  test("付け先がなければ何も付けない", () => {
    expect(bandOf(m(1), { todos: [], cols: new Map() })).toEqual({ cls: "", style: "" });
  });
  test("左の余白は列の数（空き列があっても右端まで）。始まる・終わる帯の数は段の数", () => {
    const g = bandOf(m(1, ["t1"]), { todos: [{ id: "t1" }], cols: new Map([["t1", 2]]), lead: 2, ends: 1 });
    expect(g.style).toBe("--band-w:18px;--lead:2;--ends:1"); // 3 列：4*3 + 3*2
    expect(g.cls).toBe("band end");
    expect(bandOf(m(1, ["t1"]), { todos: [{ id: "t1" }], cols: new Map([["t1", 0]]) }).cls).toBe("band");
  });
});

describe("帯と見出しの色（style.css・colorOf）", () => {
  const css = readFileSync(join(import.meta.dir, "../public/style.css"), "utf8");
  const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const lum = (c: number[]) => {
    const [r, g, b] = c.map((v) => v / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const ratio = (a: number[], b: number[]) => {
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  const mix = (a: number[], b: number[], pct: number) => a.map((v, i) => (v * pct + b[i] * (100 - pct)) / 100);
  // 変数の値を、出てくる順に取る（1 つめ＝ライト、2 つめ＝ダーク）
  const vars = (name: string) => [...css.matchAll(new RegExp(`--${name}: (#[0-9a-f]{6});`, "g"))].map((x) => rgb(x[1]));
  const tags = Array.from({ length: 12 }, (_, k) => vars(`tag-${k}`));
  const flagPct = Number(/\.flag \{[^}]*color-mix\(in srgb, var\(--c\) (\d+)%/.exec(css)![1]);
  const hoverPct = Number(/\.flag:hover \{[^}]*color-mix\(in srgb, var\(--c\) (\d+)%/.exec(css)![1]);

  test("12 色がライト・ダークの両方にあり、番号→色の並べ替えは 12 色を 1 度ずつ使う。続く番号は色相が離れる", () => {
    for (const t of tags) expect(t).toHaveLength(2);
    expect([...TAG_ORDER].sort((a, b) => a - b)).toEqual([...Array(12).keys()]);
    const names = Array.from({ length: 12 }, (_, n) => colorOf(`t${n}`));
    expect(new Set(names).size).toBe(12);
    for (let n = 0; n < 24; n++) {
      const d = Math.abs(TAG_ORDER[n % 12] - TAG_ORDER[(n + 1) % 12]);
      expect(Math.min(d, 12 - d)).toBeGreaterThanOrEqual(3); // 隣り合う番号の TODO が、似た色にならない
    }
  });
  test("見出しの文字（本文色）は、12 色すべての見出しの地（通常・触れたとき）の上で 4.5:1 以上。ライト・ダークとも", () => {
    const [text, surface] = [vars("text"), vars("surface")];
    for (const theme of [0, 1]) {
      for (const t of [...tags, vars("tag-done")]) {
        for (const pct of [flagPct, hoverPct]) expect(ratio(text[theme], mix(t[theme], surface[theme], pct))).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
  test("帯の線は、画面の地の上で見える濃さ（1.6:1 以上）で、淡い（地とほぼ同じにはならない）", () => {
    const surface = vars("surface");
    for (const theme of [0, 1]) for (const t of [...tags, vars("tag-done")]) expect(ratio(t[theme], surface[theme])).toBeGreaterThanOrEqual(1.6);
  });
  test("済んだ TODO は灰（番号の色にしない）。机にない TODO（doneAt なし）は番号の色のまま", () => {
    expect(colorOf("t5", true)).toBe("var(--tag-done)");
    expect(colorOf("t5")).not.toBe("var(--tag-done)");
  });
});

// 畳んだ帯（fold.js の band:<t の ID>。既定は開く）：見出しの段（lead・ends）を取らず、帯の線も引かない。見出しは隠した範囲の前（流れの中）に出す。
// 帯の箱（railBox）は、メッセージの上端から
describe("畳んだ帯（bandRuns・railBox・stickyTop・startsBand）", () => {
  const its = (todos: string[][]) => todos.map((t, i) => m(i + 1, t));
  const folded = (ids: string[]) => (id: string) => ids.includes(id);
  const mk = (todos: string[][], ids: string[]) => {
    const items = its(todos);
    return bandRuns(items, bandLayout(items).cols, undefined, folded(ids));
  };
  const boxes = [{ top: 0, bottom: 100 }, { top: 110, bottom: 250 }, { top: 260, bottom: 320 }];
  test("畳んだ帯は lead・ends に入らない（見出しの段を空けない）。開いている帯の段は詰める", () => {
    const p = mk([["t1", "t2"], ["t1", "t2"]], ["t1"]);
    expect([p.lead, p.ends]).toEqual([[1, 0], [0, 1]]);
    expect([run(p, "t1").folded, run(p, "t2").rank, run(p, "t2").endRank]).toEqual([true, 0, 0]);
  });
  test("畳んだ帯の箱はメッセージの上端から下端まで。開いている帯は、畳んだ分だけ詰まった段に従う", () => {
    const p = mk([["t1", "t2"], ["t1", "t2"]], ["t1"]);
    expect(railBox(run(p, "t1"), boxes, 24, p)).toEqual({ top: 0, height: 250 }); // 段を取らない
    expect(railBox(run(p, "t2"), boxes, 24, p)).toEqual({ top: 0, height: 250 }); // t1 が退いたので最上段、下も 1 段詰まる
    const q = mk([["t1", "t2"], ["t1", "t2"]], []);
    expect(railBox(run(q, "t2"), boxes, 24, q)).toEqual({ top: 24, height: 226 }); // 畳まなければ 2 段目から、下端の 1 段上まで
  });
  test("上端に留まる見出しの高さ（stickyTop）は、畳んだ帯を数えない", () => {
    expect(stickyTop([{ s: 0, e: 4, col: 0 }], 2, 26, 24)).toBe(26 + 24);
    expect(stickyTop([{ s: 0, e: 4, col: 0, folded: true }], 2, 26, 24)).toBe(26);
    expect(stickyTop([{ s: 0, e: 4, col: 0, folded: true }, { s: 0, e: 4, col: 1 }], 2, 26, 24)).toBe(26 + 2 * 24); // 内側の列の段は残る
  });
  test("畳んだ帯は見出しを出さないので、送り元の枠を省かない（startsBand）", () => {
    expect(startsBand(mk([["t1"], ["t1"]], []), 0, "t1")).toBe(true);
    expect(startsBand(mk([["t1"], ["t1"]], ["t1"]), 0, "t1")).toBe(false);
  });
  test("帯の控えのキーは TODO の ID だけ（同じ TODO が別の日の帯でも同じ控え）", () => {
    expect(bandFoldKey("t12")).toBe("band:t12");
  });
});

// 畳んだ帯は、その範囲のメッセージごと隠れる。描く帯は、見えているメッセージだけで立て直す（hiddenBy・visibleBands）ので、
// 隠れた範囲にまたがる別の帯はそこで切れ、同じ TODO が 2 本に分かれることもある。畳んだ帯の見出しは隠した所（foldSpot）に残す
describe("畳んだ帯が隠すメッセージ（hiddenBy・visibleBands・foldSpot）", () => {
  const its = (todos: string[][]) => todos.map((t, i) => m(i + 1, t));
  const folded = (ids: string[]) => (id: string) => ids.includes(id);
  const mk = (items: any[], ids: string[]) => {
    const { cols } = bandLayout(items);
    const full = bandRuns(items, cols, undefined, folded(ids));
    const hidden = hiddenBy(full);
    return { full, hidden, ...visibleBands(items, hidden) };
  };
  test("畳んだ帯の範囲（s〜e）が隠れる。見えている並びは元の番号を持ち、隠れた帯の線は引かない（plan に残らない）", () => {
    const v = mk(its([["t1"], ["t1"], []]), ["t1"]);
    expect([...v.hidden].sort()).toEqual([0, 1]);
    expect(v.vis).toEqual([2]);
    expect(v.plan.runs).toHaveLength(0);
  });
  test("畳みは TODO の ID ごと：同じ TODO の帯が 2 本あれば、どちらも隠れる", () => {
    const v = mk(its([["t1"], [], ["t1"]]), ["t1"]);
    expect([...v.hidden].sort()).toEqual([0, 2]);
    expect(v.vis).toEqual([1]);
  });
  test("隠れた範囲にまたがる別の帯は、見えているメッセージだけで立て直す（隠れた分は詰まり、1 本のままつながる）", () => {
    // m2 が t1・t2。t1 を畳むと m2 が隠れ、t2 は見えている m1・m3 で 1 本
    const v = mk(its([["t2"], ["t1", "t2"], ["t2"]]), ["t1"]);
    expect(v.vis).toEqual([0, 2]);
    expect(v.plan.runs.map((r: any) => [r.id, r.s, r.e])).toEqual([["t2", 0, 1]]);
  });
  test("隠れた範囲が 2 つに分かれると、その間の帯は 2 本に分かれる（同じ TODO でも 2 本）", () => {
    // m1・m5 が t2。m2（t3）と m4（t4）を隠すので、見えている m3（帯なし）で t2 が切れる
    const v = mk(its([["t2"], ["t3"], [], ["t4"], ["t2"]]), ["t3", "t4"]);
    expect(v.vis).toEqual([0, 2, 4]);
    expect(v.plan.runs.map((r: any) => [r.id, r.s, r.e])).toEqual([["t2", 0, 0], ["t2", 2, 2]]);
  });
  test("隠れているメッセージでも、飛び先・新着の自動開き（bandsAt）は元の並びの帯で拾える", () => {
    const { full } = mk(its([["t1"], ["t1"], []]), ["t1"]);
    expect(bandsAt(full, 1)).toEqual(["t1"]);
    expect(anyOpen(full)).toBe(false);
  });
  test("見出しを置く所：隠した範囲のあった所（見えている並びで、隠した範囲の直前のスロット）。同じ日に後ろがなければ null（その日の終わり）", () => {
    const at = (d: number, hh: number) => new Date(2026, 10, d, hh).getTime();
    const items = [
      { id: "m1", by: "secretary", text: "x", ts: at(29, 10), todos: ["t1"] },
      { id: "m2", by: "secretary", text: "x", ts: at(29, 11), todos: ["t1"] },
      { id: "m3", by: "secretary", text: "x", ts: at(29, 12) },
      { id: "m4", by: "secretary", text: "x", ts: at(30, 9), todos: ["t2"] },
      { id: "m5", by: "secretary", text: "x", ts: at(30, 10), todos: ["t2"] },
    ];
    const { cols } = bandLayout(items);
    const full = bandRuns(items, cols, undefined, folded(["t1", "t2"]));
    const { vis } = visibleBands(items, hiddenBy(full));
    expect(vis).toEqual([2]); // 29 日は m3 だけ、30 日は全部隠れる
    expect(foldSpot(items, vis, full.runs.find((r: any) => r.id === "t1"))).toBe(0); // 29 日の先頭（隠した m1・m2 のあった所）＝ m3 の前
    expect(foldSpot(items, vis, full.runs.find((r: any) => r.id === "t2"))).toBe(null); // 30 日には見えているものが残らない → その日の終わり
  });
  test("見出しを置く所：隠した範囲の前後に見えているメッセージがあれば、その間（隠した範囲のあった所）", () => {
    const at = (hh: number) => new Date(2026, 10, 29, hh).getTime();
    const items = [
      { id: "m1", by: "secretary", text: "x", ts: at(10) },
      { id: "m2", by: "secretary", text: "x", ts: at(11), todos: ["t1"] },
      { id: "m3", by: "secretary", text: "x", ts: at(12), todos: ["t1"] },
      { id: "m4", by: "secretary", text: "x", ts: at(13) },
    ];
    const { cols } = bandLayout(items);
    const full = bandRuns(items, cols, undefined, folded(["t1"]));
    const { vis } = visibleBands(items, hiddenBy(full));
    expect(vis).toEqual([0, 3]);
    expect(foldSpot(items, vis, full.runs.find((r: any) => r.id === "t1"))).toBe(1); // m1 と m4 の間（隠した m2・m3 のあった所）
  });
  test("画面の並び（dayRows）：その日に見えるメッセージがなければ日の見出しを出さず、畳んだ帯の見出しだけ残す。ある日は見出しを次のメッセージの前に置く", () => {
    const at = (d: number, hh: number) => new Date(2026, 10, d, hh).getTime();
    const items = [
      { id: "m1", by: "secretary", text: "x", ts: at(29, 10), todos: ["t1"] },
      { id: "m2", by: "secretary", text: "x", ts: at(29, 11), todos: ["t1"] },
      { id: "m3", by: "secretary", text: "x", ts: at(29, 12) },
      { id: "m4", by: "secretary", text: "x", ts: at(30, 9), todos: ["t2"] },
      { id: "m5", by: "secretary", text: "x", ts: at(30, 10), todos: ["t2"] },
    ];
    const { cols } = bandLayout(items);
    const full = bandRuns(items, cols, undefined, folded(["t1", "t2"]));
    const { vis } = visibleBands(items, hiddenBy(full));
    const rows = dayRows(items, vis, full.runs.filter((r: any) => r.folded));
    expect(rows.map((d: any) => [d.key, d.head, d.parts.map((p: any) => (p.folded ? `folded:${p.folded.id}` : `at:${p.at}`))])).toEqual([
      ["2026-11-29", true, ["folded:t1", "at:0"]], // 29 日：m3 の前に t1 の見出し。日の見出しは出す
      ["2026-11-30", false, ["folded:t2"]], // 30 日：全部隠れたので見出しだけ。日の見出しは出さない
    ]);
  });
});

// 畳んだ帯の見出し（foldedEl）：開いている帯と同じ見出し（題名・ID・区分）を流れの中に残し、右端の矢印で開く。
// 隠した件数と題名は、開く矢印の title に添える。画面を立てず、document の代わりの入れ物に組み立てて読む
describe("畳んだ帯の見出し（foldedEl）", () => {
  const node = (tag: string) => ({
    tag,
    className: "",
    textContent: "",
    innerHTML: "",
    attrs: {} as Record<string, string>,
    kids: [] as any[],
    dataset: {},
    on: {} as Record<string, () => void>,
    setAttribute(k: string, v: string) {
      this.attrs[k] = v;
    },
    append(...c: any[]) {
      this.kids.push(...c);
    },
    addEventListener(k: string, fn: () => void) {
      this.on[k] = fn;
    },
  });
  const build = (fn: () => any) => {
    const prev = (globalThis as any).document;
    (globalThis as any).document = { createElement: node };
    try {
      return fn();
    } finally {
      (globalThis as any).document = prev;
    }
  };
  const items = [m(1, ["t1"]), m(2, ["t1"]), m(3, [])];
  const p = bandRuns(items, bandLayout(items).cols, undefined, () => true);
  test("題名・ID・区分を、開いている帯と同じ形（.flag・f-title・f-id・f-turn）で出す。押す先は TODO の画面", () => {
    const head = build(() => foldedEl(run(p, "t1"), { id: "t1", title: "請求書の確認", turn: "waiting" }));
    expect(head.className).toBe("band-folded");
    const flag = head.kids[0];
    expect(flag.className).toBe("flag folded");
    const [open, fold] = flag.kids;
    expect(open.className).toBe("f-open");
    expect(open.attrs.href).toBe("#/todo/t1");
    expect(open.kids.map((s: any) => [s.className, s.textContent])).toEqual([["f-title", "請求書の確認"], ["f-id", "t1"], ["f-turn", "待ち"]]);
    expect(fold.className).toBe("f-fold");
    expect(fold.attrs["aria-expanded"]).toBe("false");
    expect(fold.attrs.title).toBe("この帯を開く（2 件を隠しています：請求書の確認）");
  });
  test("矢印を押すと開く（onToggle に ID と true）。済み・机にないものは、開いている帯と同じ見分け（done・gone）", () => {
    const got: any[] = [];
    const head = build(() => foldedEl(run(p, "t1"), { id: "t1", doneAt: 1 }, { onToggle: (id: string, open: boolean) => got.push([id, open]) }));
    const flag = head.kids[0];
    expect(flag.className).toBe("flag folded done gone"); // 題名がない（机にない）→ gone、済み → done
    expect(flag.kids[0].kids.map((s: any) => s.className)).toEqual(["f-id"]); // 題名・区分は出さない（開いている帯と同じ）
    flag.kids[1].on.click();
    expect(got).toEqual([["t1", true]]);
  });
});

// 既読は、隠れている（畳んだ帯の中の）メッセージを飛び越えない：見ていないものを読んだことにしない
describe("既読を隠れたメッセージで止める（readLimit）", () => {
  test("いまの位置より新しく隠れているもののうち、いちばん古い番号。隠れが古い・隠れがないときは上限なし（Infinity）", () => {
    expect(readLimit("m3", ["m7", "m5"])).toBe(5);
    expect(readLimit("m3", ["m2"])).toBe(Infinity);
    expect(readLimit("", ["m4"])).toBe(4);
    expect(readLimit("m3", [])).toBe(Infinity);
  });
});

// まとめて開け閉めするキー：store の band.key（{ code, alt, ctrl, meta, shift }）。控えがなければ既定 ⌥B
describe("まとめて開け閉めのキー（bandKey・bandKeyMatches）", () => {
  const ev = (code: string, mods: Record<string, unknown> = {}) => ({ code, altKey: false, ctrlKey: false, metaKey: false, shiftKey: false, ...mods });
  test("控えがなければ既定（⌥B）。修飾キーは 4 つとも一致を見る", () => {
    expect(DEFAULT_BAND_KEY).toEqual({ code: "KeyB", alt: true, ctrl: false, meta: false, shift: false });
    expect(bandKeyMatches(undefined, ev("KeyB", { altKey: true }))).toBe(true);
    expect(bandKeyMatches(undefined, ev("KeyB"))).toBe(false); // ⌥ なしの B では効かない
    expect(bandKeyMatches(undefined, ev("KeyB", { altKey: true, metaKey: true }))).toBe(false); // ⌥⌘B は別
    expect(bandKeyMatches(undefined, ev("KeyJ", { altKey: true }))).toBe(false);
  });
  test("e.key ではなく e.code で見る（Mac の Option は文字を入れるので、押された文字は当てにならない）", () => {
    const e = ev("KeyB", { altKey: true, key: "∫" });
    expect(bandKeyMatches(undefined, e)).toBe(true);
  });
  test("控えの形（{ code, alt, ctrl, meta, shift }）をそのまま使う。形の違う控えは既定に戻す", () => {
    expect(bandKey(undefined)).toEqual(DEFAULT_BAND_KEY);
    expect(bandKey({ code: "" })).toEqual(DEFAULT_BAND_KEY);
    expect(bandKey("KeyB")).toEqual(DEFAULT_BAND_KEY);
    const own = { code: "KeyM", alt: false, ctrl: true, meta: false, shift: true };
    expect(bandKey(own)).toEqual(own);
    expect(bandKeyMatches(own, ev("KeyM", { ctrlKey: true, shiftKey: true }))).toBe(true);
    expect(bandKeyMatches(own, ev("KeyM", { ctrlKey: true, shiftKey: true, altKey: true }))).toBe(false);
  });
});

// 自動で開く：新着は新しいメッセージ、飛び先は flashAt の対象。どちらも「そのメッセージに付いている帯」を開く
describe("自動で開く帯（bandsAt）と、まとめて開け閉めの判断（anyOpen）", () => {
  test("そのメッセージに付いている帯。新着では始まった帯も、畳んである帯に付いた新着も拾う", () => {
    const p = plan([["t1"], ["t1", "t2"], ["t2"], []]);
    expect([0, 1, 2, 3].map((i) => bandsAt(p, i))).toEqual([["t1"], ["t1", "t2"], ["t2"], []]);
    expect(bandsAt(p, -1)).toEqual([]); // まだ読み込んでいない・見つからない
  });
  test("畳んであるかに関わらず返す（呼ぶ側が、畳んだものを開く）", () => {
    const items = [m(1, ["t1"]), m(2, ["t1"])];
    const p = bandRuns(items, bandLayout(items).cols, undefined, () => true);
    expect(bandsAt(p, 1)).toEqual(["t1"]);
  });
  test("開いている帯が 1 本でもあれば畳む、なければ開く", () => {
    const items = [m(1, ["t1"]), m(2, ["t2"])];
    const cols = bandLayout(items).cols;
    expect(anyOpen(bandRuns(items, cols))).toBe(true);
    expect(anyOpen(bandRuns(items, cols, undefined, () => true))).toBe(false);
    expect(anyOpen(bandRuns(items, cols, undefined, (id: string) => id === "t1"))).toBe(true); // t2 が開いている
  });
});
