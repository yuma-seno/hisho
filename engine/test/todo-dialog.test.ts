// TODO の詳細（ダイアログ）の決まり：履歴の印と閉じ方（dlg-nav）・畳む開くの控え（fold）・優先度の判断（turns）。
// ほかの native のダイアログ（会話の検索・ファイル・日時・使用量）も、× を右上に置き、外側の押下で閉じる（同じ dlg-nav の決まり。DOM を立てず、関数を直接呼ぶ）
import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { backdropCloses, closePlan, escTarget, isBackdropTap, nextMark, shouldRender } from "../public/js/dlg-nav.js";
import { makeFold, migrateFold } from "../public/js/fold.js";
import { pjBad, priorityBad } from "../public/js/views/turns.js";

// 履歴の動きを写す小さな模型：entries が履歴、i が今の位置。push は「進めて新しい件を積む」、go(n) は動く、replace は今の件を置き換える
// events：履歴が動いたとき届く知らせ（実際のブラウザーは popstate と、# が変われば hashchange）。app.js と同じく shouldRender で描き直すか決める
function nav(events: ("popstate" | "hashchange")[] = ["popstate", "hashchange"]) {
  const entries: { hash: string; mark: unknown }[] = [{ hash: "#/chat", mark: null }];
  let i = 0;
  let prev: { dialog: boolean; mark: unknown } | null = null;
  let rendered = ""; // 最後に描いた # 
  let pending: string | null = null; // 閉じたあと、戻った先を置き換える行き先（app.js の pendingReplace）
  const isDlg = (h: string) => /^#\/todo\/.+/.test(h);
  const arrive = () => {
    const e = entries[i];
    if (isDlg(e.hash)) {
      const m = nextMark({ cur: e.mark as any, prev: prev as any });
      if (m) e.mark = { dlg: m };
    }
    prev = { dialog: isDlg(e.hash), mark: (e.mark as any)?.dlg ?? null };
    rendered = e.hash;
  };
  const render = () => {
    if (pending) (entries[i] = { hash: pending, mark: null }), (pending = null);
    arrive();
  };
  return {
    entries,
    get at() {
      return entries[i].hash;
    },
    get i() {
      return i;
    },
    start(hash: string) {
      entries[0] = { hash, mark: null };
      arrive();
    },
    push(hash: string) {
      entries.splice(i + 1);
      entries.push({ hash, mark: null });
      i++;
      arrive();
    },
    go(n: number) {
      const before = entries[i].hash;
      i += n;
      const now = entries[i].hash;
      const fired: ("popstate" | "hashchange")[] = events.filter((t) => t === "popstate" || now !== before); // 戻った先が今と同じ # なら hashchange は来ない
      for (const t of fired) if (shouldRender(t, rendered, now)) render();
    },
    replace(hash: string) {
      entries[i] = { hash, mark: null };
      arrive();
    },
    // × を押す
    close() {
      const plan = closePlan((entries[i].mark as any)?.dlg);
      if ("replace" in plan && plan.replace) return this.replace(plan.replace);
      if ((plan as any).thenReplace) pending = (plan as any).thenReplace;
      this.go(plan.go as number);
    },
  };
}

describe("詳細の履歴の印（nextMark）", () => {
  test("最初の表示（直接開いた）は、列の始まりが入口（root）。すでに印があれば付け直さない", () => {
    expect(nextMark({ cur: null, prev: null })).toEqual({ n: 1, root: true });
    expect(nextMark({ cur: { n: 2, root: false }, prev: null })).toBeNull();
  });
  test("ほかの画面から開けば root でなく 1 件目。詳細の中で移れば、列が 1 つ伸びて root は引き継ぐ", () => {
    expect(nextMark({ cur: undefined, prev: { dialog: false, mark: null } })).toEqual({ n: 1, root: false });
    expect(nextMark({ cur: undefined, prev: { dialog: true, mark: { n: 1, root: false } } })).toEqual({ n: 2, root: false });
    expect(nextMark({ cur: undefined, prev: { dialog: true, mark: { n: 2, root: true } } })).toEqual({ n: 3, root: true });
  });
});

describe("詳細を閉じる（closePlan）：積んだ履歴の分だけ戻り、アプリの外へは出ない", () => {
  test("チャットのタグから開いて × ：1 件戻る（チャットの位置はそのまま）", () => {
    const x = nav();
    x.start("#/chat");
    x.push("#/todo/t5");
    x.close();
    expect(x.at).toBe("#/chat");
    expect(x.i).toBe(0);
  });
  test("通知の直接リンクで開き、詳細の中で t5 → t7 と移って × を 2 回：アプリの外へ出ず、1 回目で一覧（#/todo）に閉じる", () => {
    const x = nav();
    x.start("#/todo/t5"); // 直接開いた（前の件がない）
    x.push("#/todo/t7");
    expect(x.i).toBe(1);
    x.close(); // t5 に戻って #/todo に置き換え
    expect(x.at).toBe("#/todo");
    expect(x.i).toBe(0); // 先頭より前へは戻っていない
    x.close(); // 詳細でないときの × は呼ばれない。念のため、直接開いた 1 件だけなら置き換え
    expect(x.at).toBe("#/todo");
  });
  test("直接開いて t5 → t7 → t5 と移り（同じ詳細に戻る）、× ：2 件戻った先が今と同じ # でも閉じる（popstate で描き直す）", () => {
    const x = nav();
    x.start("#/todo/t5");
    x.push("#/todo/t7");
    x.push("#/todo/t5");
    x.close();
    expect(x.at).toBe("#/todo");
    expect(x.i).toBe(0);
  });
  test("同じ A → B → A でも、hashchange だけを聞いていると閉じない（popstate を聞く理由）", () => {
    const x = nav(["hashchange"]);
    x.start("#/todo/t5");
    x.push("#/todo/t7");
    x.push("#/todo/t5");
    x.close();
    expect(x.at).toBe("#/todo/t5"); // 戻った先が同じ # で、描き直しが来ない
  });
  test("描き直すかの判断（shouldRender）：popstate は必ず。hashchange は、描いた # と違うときだけ（二重に描かない）", () => {
    expect(shouldRender("popstate", "#/todo/t5", "#/todo/t5")).toBe(true);
    expect(shouldRender("hashchange", "#/todo/t5", "#/todo/t5")).toBe(false);
    expect(shouldRender("hashchange", "#/todo/t5", "#/todo")).toBe(true);
  });
  test("直接開いて、詳細の中で移らず × ：その件を #/todo に置き換える（戻らない）", () => {
    const x = nav();
    x.start("#/todo/t5");
    x.close();
    expect(x.at).toBe("#/todo");
    expect(x.i).toBe(0);
  });
  test("一覧から開き、詳細の中で 2 回移っても、× 1 回で一覧に戻る（積んだ 3 件を戻る）", () => {
    const x = nav();
    x.start("#/todo");
    x.push("#/todo/t1");
    x.push("#/todo/t2");
    x.push("#/todo/t3");
    x.close();
    expect(x.at).toBe("#/todo");
    expect(x.i).toBe(0);
  });
  test("印がない（読み込み直しなど）ときは、直接の入口とみなして置き換える", () => {
    expect(closePlan(undefined)).toEqual({ replace: "#/todo" });
    expect(closePlan({ n: 1, root: true })).toEqual({ replace: "#/todo" });
    expect(closePlan({ n: 3, root: true })).toEqual({ go: -2, thenReplace: "#/todo" });
    expect(closePlan({ n: 3, root: false })).toEqual({ go: -3 });
  });
  test("作業の詳細は、作業の一覧（#/tasks）へ置き換える", () => {
    expect(closePlan(undefined, "#/tasks")).toEqual({ replace: "#/tasks" });
    expect(closePlan({ n: 2, root: true }, "#/tasks")).toEqual({ go: -1, thenReplace: "#/tasks" });
  });
});

describe("外側の押下・Esc（isBackdropTap・escTarget）", () => {
  const back = {};
  const box = {};
  test("押した所も離した所も背景のときだけ閉じる。中で押して外で離す（文字を選ぶドラッグ）では閉じない", () => {
    expect(isBackdropTap(back, back, back)).toBe(true);
    expect(isBackdropTap(box, back, back)).toBe(false);
    expect(isBackdropTap(back, box, back)).toBe(false);
    expect(isBackdropTap(null, back, back)).toBe(false);
    expect(isBackdropTap(back, back, null)).toBe(false);
  });
  test("Esc は、いちばん上のものだけ：画像・図の拡大（native の dialog）→ メニュー → 詳細。重なっていても 1 つ", () => {
    expect(escTarget({ modal: true, menu: true, dlg: true })).toBe("modal");
    expect(escTarget({ modal: false, menu: true, dlg: true })).toBe("menu");
    expect(escTarget({ modal: false, menu: false, dlg: true })).toBe("dlg");
    expect(escTarget({ modal: false, menu: false, dlg: false })).toBeNull();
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
  test("TODO の詳細の見出しは dialog の中ではないので、縦積み（題名の下に札）のまま。横に並べるのは native の dialog だけ", () => {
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

// 待ちになった日時（todo-dialog-logic.js の waitingSince）：詳細に「いつから待っているか」を出すための、変化の記録の読み方
describe("待ちになった日時（waitingSince）：変化の記録から、いまの待ちの始まりを出す", () => {
  const T = (n: number) => `2026-12-0${n}T00:00:00.000Z`;
  const rec = (id: string, ts: string, turn?: string, todo = "t1") => ({ id, ts, todo, turn });
  const steps = (...rs: Record<string, unknown>[]) => Object.fromEntries(rs.map((r, i) => [String(r.id ?? `c${i}`), r]));
  test("待ちが続く記録の先頭が、待ちの始まり（途中の記録では動かない）", async () => {
    const { waitingSince } = await import("../public/js/views/todo-dialog-logic.js");
    const s = steps(rec("c1", T(1), ""), rec("c2", T(2), "waiting"), rec("c3", T(3), "waiting"));
    expect(waitingSince({ id: "t1", updatedAt: T(4) }, s)).toBe(T(2));
  });
  test("いちど待ちを外して、また待ちになったら、あとの始まり（前の待ちは数えない）", async () => {
    const { waitingSince } = await import("../public/js/views/todo-dialog-logic.js");
    const s = steps(rec("c1", T(1), "waiting"), rec("c2", T(2), ""), rec("c3", T(3), "waiting"), rec("c4", T(4), "waiting"));
    expect(waitingSince({ id: "t1" }, s)).toBe(T(3));
  });
  test("前の版の記録（turn ではなく lane: wait）も、待ちとして読む", async () => {
    const { waitingSince } = await import("../public/js/views/todo-dialog-logic.js");
    const s = steps({ id: "c1", ts: T(1), todo: "t1", lane: "sec" }, { id: "c2", ts: T(2), todo: "t1", lane: "wait" });
    expect(waitingSince({ id: "t1" }, s)).toBe(T(2));
  });
  test("記録が届かない（一覧に出ない記録だけ）・読めないときは、TODO の updatedAt を使う", async () => {
    const { waitingSince } = await import("../public/js/views/todo-dialog-logic.js");
    expect(waitingSince({ id: "t1", updatedAt: T(5) }, {})).toBe(T(5));
    expect(waitingSince({ id: "t1", updatedAt: T(5) }, steps(rec("c1", "読めない日時", "waiting")))).toBe(T(5));
    expect(waitingSince({ id: "t1" }, {})).toBeNull(); // どちらも無ければ出さない
  });
  test("ほかの TODO の記録は混ぜない", async () => {
    const { waitingSince } = await import("../public/js/views/todo-dialog-logic.js");
    const s = steps(rec("c1", T(1), "waiting", "t2"), rec("c2", T(2), "waiting", "t1"));
    expect(waitingSince({ id: "t1" }, s)).toBe(T(2));
  });
});

describe("詳細の待ちの見せ方（style.css）", () => {
  const css = readFileSync("engine/public/style.css", "utf8");
  test("待ちの札の横に、いつから待っているかを小さく出す", () => {
    expect(css).toContain(".dlg-state {");
    expect(css).toContain(".dlg-since {");
  });
  test("状態の札の色は、一覧の行の札とそろえる（返信あり＝赤・新規＝黄・実施中＝灰）", () => {
    for (const sel of [".tag-turn.mark.m-answered", ".tag-turn.mark.m-new", ".tag-turn.mark.m-owed"]) expect(css).toContain(sel);
  });
});
