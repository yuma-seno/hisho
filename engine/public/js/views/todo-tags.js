// メッセージに付いた TODO の見せ方（部品）。組み立てるのは talk.js（チャットの帯と見出し・送り元の枠）と todo-dialog.js（詳細の欄の札）。
// 出す・省くの判断もこのファイルの関数に置き（fromBoxOf など）、呼び出し側は引数を渡すだけにする（呼び出し側の使い方は試験が守る）。
import { TURN_LABELS } from "./turns.js";
import { dayGroups } from "./talk-logic.js";
import { dayKey, h, icon } from "../util.js";

const turnOf = (t) => (t.turn ? (TURN_LABELS[t.turn] ? t.turn : "odd") : "none"); // 無印（turn なし）は中立の色
const hrefOf = (t) => `#/todo/${encodeURIComponent(t.id)}`;
const label = (t) => (t.turn ? (TURN_LABELS[t.turn] ?? `区分がおかしい（${t.turn}）`) : ""); // 印は一覧と詳細だけ（帯の見出しには区分だけ）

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
// 吹き出しの中の上の枠：TODO の詳細の欄から送ったメッセージの、送り元の TODO（チェックの印・題名・ID。区分の色。机にない TODO は区分が分からないので、赤にせず中立の色。押すと TODO の画面へ）。付け先の札とは別で、付け先が変わっても変わらない。出す・省くは下の fromBoxOf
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
// 帯の並び：付け先ごとに、その TODO が付いたメッセージが続く間（同じ日の中）を 1 本（run）にする。day は時刻から日の文字列を返す関数（既定は dayKey）。{ id, s, e（メッセージの番号。s〜e）, col, rank, endRank, folded }
//   同じメッセージで始まる帯は、外側（左の列）ほど上の段（rank 0 が最上段）。同じメッセージで終わる帯は、外側ほど上で終わる（endRank 0 が最も上。見出しが同じ所に重ならない）
//   lead[i]：メッセージ i で始まる帯の数（上に見出しの段を空ける数）。ends[i]：メッセージ i で終わる帯の数（下に延ばす数）。どちらも開いている帯だけを数える（畳んだ帯の見出しは出さない）
//   folded は TODO の ID から畳んであるかを返す述語（既定はどれも開いている）
export function bandRuns(items, cols, day = dayKey, folded = () => false) {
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
        const r = { id, s: i, e: i, col: cols[i]?.get(id) ?? 0, rank: 0, endRank: 0, folded: !!folded(id) };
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
      if (r.folded) continue; // 畳んだ帯は見出しの段を取らない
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
// 見出しの段は始まるメッセージの上の余白の中（上から rank 段目）。終わるときは、メッセージの下の余白の分（ends 段ぶん）のうち、外側ほど上で止める。
// 畳んだ帯は見出しを出さないので段を取らず、帯の上端からメッセージの下端まで
export function railBox(run, boxes, row, { lead, ends }) {
  const top = boxes[run.s].top + (run.folded ? 0 : run.rank * row);
  const bottom = boxes[run.e].bottom - (run.folded ? 0 : (ends[run.e] - 1 - run.endRank) * row);
  return { top, height: bottom - top };
}
// メッセージ at で、TODO id の帯が始まるか（始まるなら、そのメッセージに見出しが出る。畳んだ帯は帯を引かず、見出しは隠した範囲の前に出すので false）。送り元の枠に同じ TODO の札を重ねて出さないための判断
export const startsBand = (plan, at, id) => !!id && plan.runs.some((r) => r.id === id && r.s === at && !r.folded);
// 送り元の枠を出す・省く（talk.js の from が呼ぶ）：送り元の TODO（src。なければ null）の帯が、そのメッセージで始まるなら省く（そのメッセージには見出しに同じ TODO の札が出るので、重ねない）。始まらないなら、札の材料（t。talk.js の tagTodo）で fromBox を作って返す
export const fromBoxOf = (plan, at, src, t) => (!src || startsBand(plan, at, src) ? null : fromBox(t));
// メッセージの左の余白と、上下の見出しの段（lead・ends は bandRuns）。帯そのものは railEl が、別に引く
export function bandOf(msg, { todos, cols, lead = 0, ends = 0 }) {
  if (!todos.length) return { cls: "", style: "" };
  const W = 4, G = 3;
  const n = Math.max(todos.length, ...todos.map((t) => (cols?.get(t.id) ?? 0) + 1)); // 列の数（空き列があっても右端まで）
  return { cls: `band${ends ? " end" : ""}`, style: `--band-w:${n * W + (n - 1) * G}px;--lead:${lead};--ends:${ends}` };
}
// 見出し 1 枚：題名・ID・区分（押すと TODO の画面へ）。済み・机にないものは見出しの文字で分かる。
// 右端の矢印（f-fold）は帯の開け閉めだけで、TODO の詳細は開かない（詳細は見出し本体の f-open の押下）。
// open＝開いている帯の見出し（railEl。上端に留まる）／false＝畳んだ帯の見出し（foldedEl。流れの中）。畳んだときは矢印が開く向きになり、隠した件数と題名を title に添える
const FOLD_ICON = icon("chevron");
function flagEl(run, t, open, onToggle) {
  const known = !!t.title;
  const hidden = `${run.e - run.s + 1} 件を隠しています${known ? `：${t.title}` : ""}`;
  return h(
    "div",
    { class: `flag${open ? "" : " folded"}${t.doneAt ? " done" : ""}${known ? "" : " gone"}` },
    h(
      "a",
      { class: "f-open", href: hrefOf(t), title: known ? `${t.title}（押すと TODO を開く）` : "TODO を開く" },
      known ? h("span", { class: "f-title", text: t.title }) : null,
      h("span", { class: "f-id", text: t.id }),
      known && label(t) ? h("span", { class: "f-turn", text: t.doneAt ? "済み" : label(t) }) : null,
    ),
    h("button", {
      type: "button",
      class: "f-fold",
      title: open ? "この帯を畳む（この間のメッセージを隠す）" : `この帯を開く（${hidden}）`,
      "aria-label": open ? "この帯を畳む" : `${t.id} の帯を開く`,
      "aria-expanded": String(open),
      html: FOLD_ICON,
      onclick: () => onToggle(run.id, !open),
    }),
  );
}
// 帯 1 本：見出し（題名・ID・区分。押すと TODO の画面へ）が帯の先頭に付く。置き場所（top・height）は talk.js が railBox で決める。
// onToggle(id, open) は開け閉めを控える側（talk.js）
export function railEl(run, t, { onToggle = () => {} } = {}) {
  return h("div", { class: "rail", style: `--c:${colorOf(t.id, !!t.doneAt)};--col:${run.col}` }, flagEl(run, t, true, onToggle));
}
// 畳んだ帯の見出し：隠した範囲のあった所（メッセージの流れの中。talk.js が置く）に、開いている帯と同じ見出しを残す。
// 押す先は TODO の画面のまま、右端の矢印が開く（隠れていたメッセージが戻る）。隠した範囲のメッセージは描かない
export function foldedEl(run, t, { onToggle = () => {} } = {}) {
  return h("div", { class: "band-folded", style: `--c:${colorOf(t.id, !!t.doneAt)};--col:${run.col}` }, flagEl(run, t, false, onToggle));
}

// ---------------- 帯の畳み ----------------
// 畳みの控えのキー（fold.js。既定は開く）。同じ TODO が別の日の帯として現れても同じ控えを見る
export const bandFoldKey = (id) => `band:${id}`;
// 畳んだ帯が隠すメッセージの番号（Set。items の番号）。plan は bandRuns の帯で、folded の立っているものの範囲（s〜e）を全部隠す。
// 同じ TODO の帯が 2 本あれば、どちらも隠す（畳みは TODO の ID ごと）。畳んだ帯は描かない：範囲のメッセージを隠し、見えている並びだけで帯を立て直す（talk.js）。
// bandRuns の folded は、この隠す範囲と、まとめて開け閉めの判断（anyOpen）に使う
export function hiddenBy(plan) {
  const out = new Set();
  for (const r of plan.runs) if (r.folded) for (let i = r.s; i <= r.e; i++) out.add(i);
  return out;
}
// 見えているメッセージだけで帯を立て直す（隠した範囲にまたがる帯は、そのメッセージの所で切れる：同じ TODO でも 2 本に分かれることがある）。
// vis＝見えているメッセージの items での番号、shown＝その並び、layout・plan＝その並びを基準にした列と段（bandRuns の s〜e は vis の番号）
export function visibleBands(items, hidden, day = dayKey) {
  const vis = [];
  const shown = [];
  items.forEach((m, i) => {
    if (hidden.has(i)) return;
    vis.push(i);
    shown.push(m);
  });
  const layout = bandLayout(shown, day);
  return { vis, shown, layout, plan: bandRuns(shown, layout.cols, day) };
}
// 畳んだ帯の見出しを置く所：隠した範囲のあった所（見えている並びで、隠した範囲の直前のスロット）の vis での番号。同じ日に後ろがなければ null（その日の終わり）
export function foldSpot(items, vis, run, day = dayKey) {
  const d = day(items[run.s].ts);
  for (let k = 0; k < vis.length; k++) {
    if (vis[k] < run.s) continue;
    return day(items[vis[k]].ts) === d ? k : null;
  }
  return null;
}
// 画面の並び：見えているメッセージ（vis。items の番号）と、畳んだ帯の見出し（folds。bandRuns の run）を、日ごとにまとめる。
// 返すのは [{ key, head, parts }]：head は日の見出しを出すか（その日に見えるメッセージがあるか）、parts は上から順に
// { at }（見えている並びの番号。msgEls と同じ）と { folded }（その前に置く見出し）。メッセージが全部隠れた日も見出しだけ残す（head は false）
export function dayRows(items, vis, folds, day = dayKey) {
  const spots = folds.map((r) => ({ r, k: foldSpot(items, vis, r, day) }));
  const out = [];
  let k = 0;
  for (const g of dayGroups(items, day)) {
    const parts = [];
    for (; k < vis.length && vis[k] < g.to; k++) {
      for (const s of spots) if (s.k === k) parts.push({ folded: s.r });
      parts.push({ at: k });
    }
    for (const s of spots) if (s.k === null && day(items[s.r.s].ts) === g.key) parts.push({ folded: s.r });
    if (parts.length) out.push({ key: g.key, head: parts.some((p) => p.at !== undefined), parts });
  }
  return out;
}
// まとめて開け閉めするキーの控え（store の band.key）の形と既定。{ code, alt, ctrl, meta, shift } は設定（兄弟の Issue）と共有するので、この形から替えない
export const DEFAULT_BAND_KEY = { code: "KeyB", alt: true, ctrl: false, meta: false, shift: false };
// 控えを既定の形にそろえる（控えがない・code がない・形が違うものは既定）
export function bandKey(spec) {
  const s = spec && typeof spec === "object" ? spec : null;
  if (!s || typeof s.code !== "string" || !s.code) return { ...DEFAULT_BAND_KEY };
  return { code: s.code, alt: !!s.alt, ctrl: !!s.ctrl, meta: !!s.meta, shift: !!s.shift };
}
// 押されたキーが控えの組合せと一致するか。修飾キーは 4 つとも一致を見る。e.code で見る（Mac の Option は文字を入れるので e.key は当てにならない）
export function bandKeyMatches(spec, e) {
  const k = bandKey(spec);
  return e?.code === k.code && !!e.altKey === k.alt && !!e.ctrlKey === k.ctrl && !!e.metaKey === k.meta && !!e.shiftKey === k.shift;
}
// そのメッセージに付いている帯の ID（自動で開く判断）：新着は新しいメッセージ、飛び先は flashAt の対象のメッセージで呼ぶ
export const bandsAt = (plan, at) => plan.runs.filter((r) => r.s <= at && at <= r.e).map((r) => r.id);
// 開いている帯が 1 本でもあるか（まとめて開け閉め：あれば全部畳み、なければ全部開く）
export const anyOpen = (plan) => plan.runs.some((r) => !r.folded);
