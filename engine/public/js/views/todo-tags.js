// メッセージに付いた TODO の見せ方（部品）。talk.js はこの render だけを呼ぶ。見せ方は setTagStyle で 1 か所から替えられる。
//   render(msg, ctx) → { head, foot, cls }
//     head：メッセージの見出しの行の右端に置くもの（なければ null）
//     foot：本文の下に置くもの（なければ null）
//     cls ：メッセージの枠に付ける class
//   ctx：{ todos: Todo[]（付いた TODO。机にないものは { id } だけ）, prev?: Message, next?: Message }
// 案 B（既定）：1 件は札、2 件以上は区分の色の点と件数に畳み、押すと foot に開く。案 A：本文の下に札を並べる。案 C：左の色の帯。
import { TURN_LABELS } from "./turns.js";
import { dayKey, store, h } from "../util.js";

let style = store.get("tagStyle", "B");
export const setTagStyle = (s) => {
  style = ["A", "B", "C"].includes(s) ? s : "B";
  store.set("tagStyle", style);
};
export const getTagStyle = () => style;

// 畳んだ点を開いているメッセージ（描き直しても開いたままにする）
const opened = new Set();

const turnOf = (t) => (TURN_LABELS[t.turn] ? t.turn : "odd");
const hrefOf = (t) => `#/todo/${encodeURIComponent(t.id)}`;
const label = (t) => TURN_LABELS[t.turn] ?? (t.turn ? `区分がおかしい（${t.turn}）` : "");

// 札 1 枚：題名・ID・区分。済み・机にないものは薄くする
export function tag(t) {
  const known = !!t.title;
  const cls = `tag-todo t-${turnOf(t)}${t.doneAt ? " done" : ""}${known ? "" : " gone"}`;
  return h(
    "a",
    { class: cls, href: hrefOf(t), title: known ? `${t.title}（押すと TODO を開く）` : "TODO を開く" },
    known ? h("span", { class: "tag-title", text: t.title }) : null,
    h("span", { class: "tag-id", text: t.id }),
    known && label(t) ? h("span", { class: "tag-turn", text: t.doneAt ? "済み" : label(t) }) : null,
  );
}
// 吹き出しの上の枠：TODO の詳細の欄から送ったメッセージの、送り元の TODO（チェックの印・題名・ID。区分の色。机にない TODO は区分が分からないので、赤にせず中立の色。押すと TODO の画面へ）。付け先の札とは別で、付け先が変わっても変わらない
const FROM_ICON = '<svg class="ft-ic" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/></svg>';
export function fromBox(t) {
  const known = !!t.title;
  return h(
    "a",
    { class: `from-todo${known ? ` t-${turnOf(t)}` : ""}${t.doneAt ? " done" : ""}${known ? "" : " gone"}`, href: hrefOf(t), title: known ? `${t.title}（押すと開く）` : "開く" },
    h("span", { html: FROM_ICON }),
    known ? h("span", { class: "ft-title", text: t.title }) : null,
    h("span", { class: "tag-id", text: t.id }),
  );
}
// 開いたときの 1 行
function row(t) {
  return h(
    "a",
    { class: `tag-row t-${turnOf(t)}${t.doneAt ? " done" : ""}`, href: hrefOf(t) },
    h("span", { class: "tag-dot" }),
    h("span", { class: "tag-title", text: t.title ?? "（机にない TODO）" }),
    h("span", { class: "tag-id", text: t.id }),
    t.title && label(t) ? h("span", { class: "tag-turn", text: t.doneAt ? "済み" : label(t) }) : null,
  );
}

function styleB(msg, { todos }) {
  if (!todos.length) return { head: null, foot: null, cls: "" };
  if (todos.length === 1) return { head: tag(todos[0]), foot: null, cls: "" };
  const foot = h("div", { class: "tag-foot", hidden: !opened.has(msg.id) }, ...todos.map(row));
  const pill = h(
    "button",
    { type: "button", class: "tag-dots", "aria-expanded": String(opened.has(msg.id)), title: `付いた TODO ${todos.length} 件（押すと開く）` },
    ...todos.slice(0, 4).map((t) => h("span", { class: `tag-dot t-${turnOf(t)}` })),
    h("span", { class: "tag-n", text: String(todos.length) }),
    h("span", { class: "tag-caret", text: "▾" }),
  );
  pill.onclick = () => {
    const open = foot.hidden;
    foot.hidden = !open;
    open ? opened.add(msg.id) : opened.delete(msg.id);
    pill.setAttribute("aria-expanded", String(open));
  };
  return { head: pill, foot, cls: "" };
}
// 案 A：本文の下に札を全部並べる
function styleA(msg, { todos }) {
  if (!todos.length) return { head: null, foot: null, cls: "" };
  return { head: null, foot: h("div", { class: "tag-line" }, ...todos.map(tag)), cls: "" };
}
// 案 C：左の色の帯（先頭の TODO の区分の色。2 件以上は件数だけ右に）
function styleC(msg, { todos }) {
  if (!todos.length) return { head: null, foot: null, cls: "" };
  const head = todos.length > 1 ? h("span", { class: "tag-n only", text: `${todos.length} 件` }) : null;
  return { head, foot: null, cls: `band t-${turnOf(todos[0])}` };
}

export const render = (msg, ctx) => ({ A: styleA, B: styleB, C: styleC })[style](msg, ctx);

// 左の帯と見出し（案 B2）：付け先の TODO ごとに色（番号で決まる）の帯が 1 本。帯の先頭から、同じ色の見出し（題名・ID・区分）が横へ伸びて L 字になる。
// 付け先が同じで続くメッセージの間、帯は 1 本のまま続く。ただし日（その土地の暦の日）が変わるところでは切れて、次の日の最初のメッセージで見出しが付き直る（日は帯より 1 段強いまとまり。日の見出しは talk.js の .day-head）。見出しは上端に留まり、帯の終わりで押し上げられる。
// 色は 12 色（style.css の --tag-0〜11。淡く、見出しは淡い地に本文色の文字。ライト・ダークの値はそこ）。TODO の番号を TAG_ORDER で並べ替えた順に割り当てる：番号が続く TODO（同じ頃に付く）が、色相の離れた色になる。
// 色は TODO の番号だけで決まる（並び・読み込んだ範囲に依らない）ので、塗り直さない。済んだ TODO は灰（--tag-done）
export const TAG_COLORS = 12;
export const TAG_ORDER = [0, 5, 10, 3, 8, 1, 6, 11, 4, 9, 2, 7];
export const colorOf = (id, done = false) => (done ? "var(--tag-done)" : `var(--tag-${TAG_ORDER[Number(String(id).replace(/\D/g, "")) % TAG_COLORS]})`);
// 帯の列を、メッセージの並びから 1 度に決める（色は並びに関わらず、TODO の番号だけで決まる：colorOf。古いメッセージを読み足しても、TODO を付けても、塗り直さない）。前のメッセージだけを見て決めるので、後ろに足しても前の列は変わらない
//   列：続いている TODO（同じ日の中）は前のメッセージと同じ列。新しく始まるものは、空いている列に左から詰める
export function bandLayout(items, day = dayKey) {
  const cols = []; // メッセージごとの Map（TODO の ID → 列）
  items.forEach((m, i) => {
    const ids = m.todos ?? [];
    const before = i > 0 && day(items[i - 1].ts) === day(m.ts) ? cols[i - 1] : new Map(); // 日が変わると帯は新しく始まる（bandRuns）ので、列も詰め直す
    const at = new Map();
    for (const id of ids) if (before.has(id)) at.set(id, before.get(id));
    for (const id of ids) {
      if (at.has(id)) continue;
      let c = 0;
      while ([...at.values()].includes(c)) c++;
      at.set(id, c);
    }
    cols.push(at);
  });
  return { cols };
}
// 帯の並び：付け先ごとに、その TODO が付いたメッセージが続く間（同じ日の中）を 1 本（run）にする。day は時刻から日の文字列を返す関数（既定は dayKey）。{ id, s, e（メッセージの番号。s〜e）, col, rank, endRank }
//   同じメッセージで始まる帯は、外側（左の列）ほど上の段（rank 0 が最上段）。同じメッセージで終わる帯は、外側ほど上で終わる（endRank 0 が最も上。見出しが同じ所に重ならない）
//   lead[i]：メッセージ i で始まる帯の数（上に見出しの段を空ける数）。ends[i]：メッセージ i で終わる帯の数（下に延ばす数）
export function bandRuns(items, cols, day = dayKey) {
  const runs = [];
  const open = new Map();
  let today = null;
  items.forEach((m, i) => {
    const ids = m.todos ?? [];
    const d = day(m.ts);
    if (d !== today) open.clear(); // 日が変わった：続いていた帯はここで切る（同じ TODO でも、新しい帯として始まる）
    today = d;
    for (const id of [...open.keys()]) if (!ids.includes(id)) open.delete(id);
    for (const id of ids) {
      if (open.has(id)) open.get(id).e = i;
      else {
        const r = { id, s: i, e: i, col: cols[i]?.get(id) ?? 0, rank: 0, endRank: 0 };
        open.set(id, r);
        runs.push(r);
      }
    }
  });
  const lead = items.map(() => 0);
  const ends = items.map(() => 0);
  for (const key of ["s", "e"]) {
    const group = new Map();
    for (const r of runs) {
      if (!group.has(r[key])) group.set(r[key], []);
      group.get(r[key]).push(r);
    }
    for (const [i, rs] of group) {
      rs.sort((a, b) => a.col - b.col);
      rs.forEach((r, k) => (r[key === "s" ? "rank" : "endRank"] = k));
      (key === "s" ? lead : ends)[i] = rs.length;
    }
  }
  return { runs, lead, ends };
}
// 帯の箱（itemsEl の中の上端と高さ）：boxes は帯を引く相手のメッセージの箱 { top, bottom }（番号は items と同じ）、row は見出し 1 段の高さ。
// 見出しの段は始まるメッセージの上の余白の中（上から rank 段目）。終わるときは、メッセージの下の余白の分（ends 段ぶん）のうち、外側ほど上で止める
export function railBox(run, boxes, row, { lead, ends }) {
  const top = boxes[run.s].top + run.rank * row;
  const bottom = boxes[run.e].bottom - (ends[run.e] - 1 - run.endRank) * row;
  return { top, height: bottom - top };
}
// メッセージ at で、TODO id の帯が始まるか（始まるなら、そのメッセージに見出しが出る）。送り元の枠に同じ TODO の札を重ねて出さないための判断
export const startsBand = (plan, at, id) => !!id && plan.runs.some((r) => r.id === id && r.s === at);
// メッセージの左の余白と、上下の見出しの段（lead・ends は bandRuns）。帯そのものは railEl が、別に引く
export function bandOf(msg, { todos, cols, lead = 0, ends = 0 }) {
  if (!todos.length) return { cls: "", style: "" };
  const W = 4, G = 3;
  const n = Math.max(todos.length, ...todos.map((t) => (cols?.get(t.id) ?? 0) + 1)); // 列の数（空き列があっても右端まで）
  return { cls: `band${ends ? " end" : ""}`, style: `--band-w:${n * W + (n - 1) * G}px;--lead:${lead};--ends:${ends}` };
}
// 帯 1 本：見出し（題名・ID・区分。押すと TODO の画面へ）が帯の先頭に付く。置き場所（top・height）は talk.js が railBox で決める。済み・机にないものは見出しの文字で分かる
export function railEl(run, t) {
  const known = !!t.title;
  const flag = h(
    "a",
    { class: `flag${t.doneAt ? " done" : ""}${known ? "" : " gone"}`, href: hrefOf(t), title: known ? `${t.title}（押すと TODO を開く）` : "TODO を開く" },
    known ? h("span", { class: "f-title", text: t.title }) : null,
    h("span", { class: "f-id", text: t.id }),
    known && label(t) ? h("span", { class: "f-turn", text: t.doneAt ? "済み" : label(t) }) : null,
  );
  return h("div", { class: "rail", style: `--c:${colorOf(t.id, !!t.doneAt)};--col:${run.col}` }, flag);
}
