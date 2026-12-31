// ダイアログと画面の決まり：描き直すかの判断（dlg-nav）・畳む開くの控え（fold）・優先度の判断（turns）。
// native のダイアログ（会話の検索・ファイル・日時・使用量）は、× を右上に置き、外側の押下で閉じる（DOM を立てず、関数を直接呼ぶ）
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { backdropCloses, shouldRender } from "../public/js/dlg-nav.js";
import { makeFold, migrateFold } from "../public/js/fold.js";
import { pjBad, priorityBad } from "../public/js/views/turns.js";

describe("描き直すかの判断（shouldRender）", () => {
  test("描き直すかの判断（shouldRender）：popstate は必ず。hashchange は、描いた # と違うときだけ（二重に描かない）", () => {
    expect(shouldRender("popstate", "#/todo/t5", "#/todo/t5")).toBe(true);
    expect(shouldRender("hashchange", "#/todo/t5", "#/todo/t5")).toBe(false);
    expect(shouldRender("hashchange", "#/todo/t5", "#/todo")).toBe(true);
  });
});

// 本物の dialog は立てず、addEventListener と close と枠（getBoundingClientRect）だけを持つ偽物を配線して、
// 行き先と座標を届ける。枠は left・top 100 〜 right・bottom 300
const fakeDlg = (rect = { left: 100, top: 100, right: 300, bottom: 300 }) => {
  type F = (e: { target: unknown; clientX: number; clientY: number }) => void;
  const ls = new Map<string, F[]>();
  const d = {
    closed: 0,
    getBoundingClientRect: () => rect,
    addEventListener: (k: string, f: F) => void ls.set(k, [...(ls.get(k) ?? []), f]),
    close: () => void d.closed++,
    fire: (k: string, target: unknown, clientX = 0, clientY = 0) => ls.get(k)?.forEach((f) => f({ target, clientX, clientY })),
  };
  return d;
};

describe("native のダイアログも、外側（背景）の押下で閉じる（backdropCloses）", () => {
  const box = {};
  const BG = [50, 50] as const; // 枠の外（背景。座標）
  test("押した所も離した所も背景（dialog そのもの・枠の外）のときだけ閉じる。中で押して外で離す（文字を選ぶドラッグ）では閉じない", () => {
    const d = fakeDlg();
    backdropCloses(d);
    d.fire("pointerdown", d, BG[0], BG[1]);
    d.fire("click", d, BG[0], BG[1]);
    expect(d.closed).toBe(1);
    d.fire("pointerdown", box, BG[0], BG[1]);
    d.fire("click", d, BG[0], BG[1]);
    expect(d.closed).toBe(1);
    d.fire("pointerdown", d, BG[0], BG[1]);
    d.fire("click", box, BG[0], BG[1]);
    expect(d.closed).toBe(1);
  });
  test("枠の内側では閉じない。余白（padding・見出しの下の余白）は dialog 要素そのものが受けるので、座標で背景と区別する", () => {
    const d = fakeDlg();
    backdropCloses(d);
    // 左の余白（padding 16px）の内側
    d.fire("pointerdown", d, 110, 200);
    d.fire("click", d, 110, 200);
    // 見出しの下の余白（中身と中身の間）の内側
    d.fire("pointerdown", d, 200, 105);
    d.fire("click", d, 200, 105);
    expect(d.closed).toBe(0);
  });
  test("押した所は、離した所を見たら忘れる（背景を押したあと、押し直さずに中を押しても閉じない）", () => {
    const d = fakeDlg();
    backdropCloses(d);
    d.fire("pointerdown", d, BG[0], BG[1]);
    d.fire("click", box, 150, 150);
    d.fire("click", d, BG[0], BG[1]);
    expect(d.closed).toBe(0);
  });
  test("押した所が枠の内側なら、外で離しても閉じない（ドラッグで枠の外にはみ出す）", () => {
    const d = fakeDlg();
    backdropCloses(d);
    d.fire("pointerdown", d, 150, 150);
    d.fire("click", d, BG[0], BG[1]);
    expect(d.closed).toBe(0);
  });
});

// 見た目と配線は、DOM を立てずに読める字で見る（md.js は /vendor の marked を読むので import できない）
describe("native のダイアログの閉じ方は、右上の ×・外タップでそろっている", () => {
  const src = (p: string) => readFileSync(new URL(`../public/${p}`, import.meta.url), "utf8");
  const buttonsOf = (html: string) => [...html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)];
  test("index.html の閉じるは ×（icon-btn dlg-close、中身は空）。文字の「閉じる」ボタンは残っていない", () => {
    const html = src("index.html");
    const buttons = buttonsOf(html);
    expect(buttons.filter(([, attrs, inner]) => !/icon-btn/.test(attrs) && inner.trim() === "閉じる")).toEqual([]);
    for (const id of ["searchClose", "fileClose", "jumpClose", "usageClose"]) {
      const b = buttons.find(([, attrs]) => attrs.includes(`id="${id}"`));
      expect(b, id).toBeDefined();
      expect(b![1], id).toContain("icon-btn dlg-close");
      expect(b![1], id).toContain('aria-label="閉じる"');
      expect(b![2].trim(), `${id} の中身は空（アイコンはモジュールが入れる）`).toBe("");
    }
    expect(html, "「パスをコピー」は文字のボタンのまま").toContain('<button id="fileCopy" type="button" class="btn sm">パスをコピー</button>');
    expect(html, "「アプリで開く」は「パスをコピー」の隣の文字のボタン").toMatch(/<button id="fileCopy" type="button" class="btn sm">パスをコピー<\/button>\s*<button id="fileOpen" type="button" class="btn sm">アプリで開く<\/button>/);
  });
  test("× のアイコンは、そのダイアログを受け持つモジュールが起動のときに入れる（usage.js と同じ形）", () => {
    expect(src("js/views/agents.js")).toContain('$("searchClose").innerHTML = icon("close");');
    expect(src("js/views/chat.js")).toContain('$("jumpClose").innerHTML = icon("close");');
    expect(src("js/md.js")).toContain('$("fileClose").innerHTML = icon("close");');
    expect(src("js/usage.js")).toContain('$("usageClose").innerHTML = icon("close");');
  });
  test("外側の押下は app.js の一括で配線する。チャットの検索は、自分だけの onclick を持たない", () => {
    expect(src("js/app.js")).toContain('for (const d of document.querySelectorAll("dialog")) backdropCloses(d);');
    expect(src("js/views/chat-search.js")).not.toContain("e.target === dlg");
  });
  test("図（mermaid）を開いている間は「パスをコピー」も「アプリで開く」も隠し、パスのあるファイルを開いたら戻す", () => {
    const js = src("js/md.js");
    const openSvg = js.slice(js.indexOf("function openSvg"), js.indexOf("export async function openFile"));
    const openFile = js.slice(js.indexOf("export async function openFile"));
    for (const id of ["fileCopy", "fileOpen"]) {
      expect(openSvg, `${id}（図にはパスがない）`).toContain(`$("${id}").hidden = true;`);
      expect(openFile, `${id}（ファイルなら戻す）`).toContain(`$("${id}").hidden = false;`);
    }
  });
  test("「パスをコピー」は実体の絶対パス（サーバーの X-Abs）を先に使う。届いていなければ、いま出しているパス", () => {
    const js = src("js/md.js");
    expect(js, "文字のファイルは X-Abs を dataset.abs に覚える").toContain('r.headers.get("X-Abs")');
    expect(js, "画像は img 要素で読むので、ヘッダーだけ別に頼む").toContain('fetch(src, { method: "HEAD" })');
    expect(js).toContain('copyForm($("file").dataset.abs || $("file").dataset.path');
    expect(js, "「アプリで開く」は、表示中のパスをサーバーに解かせる").toContain('send({ type: "fileOpen", p })');
  });
});

describe("native のダイアログの見出しは 1 段。題名が長くても、操作は右端の同じ段に残る", () => {
  const css = readFileSync(new URL("../public/style.css", import.meta.url), "utf8");
  const html = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
  // 規則をセレクターで引く（media の中も、1 行 1 規則なので ^ で拾える）
  const rule = (sel: string) => {
    const esc = sel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const m = css.match(new RegExp(`^${esc} \\{([^}]*)\\}`, "m"));
    expect(m, `${sel} の規則`).not.toBeNull();
    return m![1];
  };
  test("見出しは折り返さない。折り返すかは縮める前の幅で決まるので、長い題名があると × が次の段へ落ちる", () => {
    expect(rule("dialog .dlg-head")).toContain("flex-wrap: nowrap");
  });
  test("題名の仮の幅は 0。題名の長さが、ほかのものの位置を決めない", () => {
    expect(rule("dialog .dlg-head > strong")).toContain("flex: 1 1 0");
    expect(rule("dialog .dlg-head > strong")).toContain("min-width: 0");
  });
  test("操作（.dlg-actions）は縮まない。狭いとき縮むのは題名のほう", () => {
    expect(rule(".dlg-actions")).toContain("flex: none");
  });
  test("native のダイアログは、題名（strong）を .dlg-head の先頭に置く（この規則が当たる形）", () => {
    for (const id of ["search", "file", "jump", "usage"]) {
      const from = html.indexOf(`<dialog id="${id}"`);
      const dlg = html.slice(from, html.indexOf("</dialog>", from));
      expect(dlg, id).toMatch(/class="dlg-head">\s*<strong[\s>]/);
    }
  });
  test("スマホの幅では、ファイルの窓は題名が 1 段目いっぱい・操作は決めた 2 段目（題名の長さで段が動かない）", () => {
    const narrow = [...css.matchAll(/@media \(max-width: 480px\) \{([\s\S]*?)\n\}/g)].map(([, block]) => block);
    expect(narrow.some((b) => b.includes("#file .dlg-head { flex-wrap: wrap") && b.includes("#file .dlg-head > strong { flex: 1 1 100%; }")), "狭い幅の #file の見出し").toBe(true);
  });
  test("見出しを横に並べるのは native の dialog だけ", () => {
    const flexHeads = [...css.matchAll(/^([^{}\n]*\.dlg-head[^{}\n]*) \{([^}]*)\}/gm)]
      .filter(([, , body]) => /display:\s*flex/.test(body))
      .map(([, sel]) => sel.trim());
    expect(flexHeads).toEqual(["dialog .dlg-head"]);
  });
});

describe("畳む・開くの控え（fold）", () => {
  const mem = () => {
    const mp = new Map<string, unknown>();
    return { get: (k: string, d?: unknown) => (mp.has(k) ? mp.get(k) : d), set: (k: string, v: unknown) => void mp.set(k, v), del: (k: string) => void mp.delete(k), mp };
  };
  test("控えがなければ既定。既定と違う開け閉めだけ控え、既定に戻せば控えが消える（何も残らない）", () => {
    const st = mem();
    const f = makeFold(st);
    expect(f.get("todo:you", true)).toBe(true);
    expect(f.get("todo:done", false)).toBe(false);
    f.set("todo:you", false, true);
    f.set("todo:done", true, false);
    expect(f.get("todo:you", true)).toBe(false);
    expect(f.get("todo:done", false)).toBe(true);
    expect(st.mp.get("fold")).toEqual({ "todo:you": false, "todo:done": true });
    f.set("todo:you", true, true);
    f.set("todo:done", false, false);
    expect(st.mp.has("fold")).toBe(false);
  });
  test("壊れた控え（配列・文字・真偽でない値）は既定として読む", () => {
    const st = mem();
    st.set("fold", ["x"]);
    expect(makeFold(st).get("a", true)).toBe(true);
    st.set("fold", { a: "yes" });
    expect(makeFold(st).get("a", false)).toBe(false);
  });
  test("前の版の「済んだ」を開いていた控え（todo.doneOpen）を引き継ぐ。閉じていた・なかったときは何も足さず、前のものは消す", () => {
    const a = mem();
    a.set("todo.doneOpen", true);
    migrateFold(a, makeFold(a));
    expect(makeFold(a).get("todo:done", false)).toBe(true);
    expect(a.mp.has("todo.doneOpen")).toBe(false);
    const b = mem();
    b.set("todo.doneOpen", false);
    migrateFold(b, makeFold(b));
    expect(b.mp.has("fold")).toBe(false);
    expect(b.mp.has("todo.doneOpen")).toBe(false);
    const c = mem();
    migrateFold(c, makeFold(c));
    expect(c.mp.size).toBe(0);
  });
});

describe("優先度の判断（priorityBad）：サーバーの判断（ok.priority）があればそれに、なければ同じ規則で", () => {
  test("0〜100 の整数が正しい。範囲外・小数・文字はおかしい", () => {
    for (const p of [0, 1, 50, 100]) expect(priorityBad({ priority: p })).toBe(false);
    for (const p of [-1, 101, 1.5, "5", NaN, null]) expect(priorityBad({ priority: p })).toBe(true);
  });
  test("値が無いのは、おかしくない（サーバーの ok.priority と同じ規則）", () => {
    expect(priorityBad({})).toBe(false);
    expect(priorityBad({ ok: { priority: true } })).toBe(false);
  });
  test("サーバーの判断があればそれに従う", () => {
    expect(priorityBad({ priority: 5, ok: { priority: false } })).toBe(true);
    expect(priorityBad({ priority: 500, ok: { priority: true } })).toBe(false);
  });
});

describe("PJ の判断（pjBad）：サーバーの判断（ok.pj）があればそれに、なければ同じ規則で", () => {
  test("短い文字が正しい（前後の空白は見ない。上限ちょうどは通る）。文字でない・空白だけ・長すぎるはおかしい", () => {
    for (const pj of ["採用", "経費精算", " 採用 ", "あ".repeat(20)]) expect(pjBad({ pj })).toBe(false);
    for (const pj of [5, "", "  ", "あ".repeat(21), null]) expect(pjBad({ pj })).toBe(true);
  });
  test("値が無いのは、おかしくない。サーバーの判断（ok.pj）があればそれに従う", () => {
    expect(pjBad({})).toBe(false);
    expect(pjBad({ pj: "採用", ok: { pj: false } })).toBe(true);
    expect(pjBad({ pj: 5, ok: { pj: true } })).toBe(false);
  });
});
