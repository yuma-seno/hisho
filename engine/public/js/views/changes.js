// 変化：秘書が TODO をどう変えたか。ページ（#/changes）。TODO×日で 1 行（前 → 今。押すと経過）。日ごとにまとめ、いちばん新しい日だけ開いて出す。
// #/changes/<TODO の ID> は、その TODO の行だけに絞る（上の × で外す）。絞り込みでは、日もカードも開き、題名の代わりにその日の最後の記録の要約を出す（履歴として読める）。絞り込みは、机が渡した直近の変化（snapshot.changes）の中から選ぶ。
// 行は机（lib/core/desk-changes.ts の changeRows）が作って渡す。ここは並べて見せるだけ。既読の管理はない。
// 行の経過（steps）の中身は、机が `desk.steps`（記録の ID → 記録）に載せて渡す（lib/core/desk-changes.ts の stepRecords）。
import { diffCount, lineDiff } from "../diff.js";
import { mdDiv } from "../md.js";
import { del, ins, pen, penBody } from "../redpen.js";
import { linkRefs } from "../refs.js";
import { S } from "../state.js";
import { btn, dayLabel, div, dueText, h, hhmm, iconBtn, listBox } from "../util.js";
import { groupByDay } from "./changes-logic.js";
import { WEIGHT_LABELS, turnName } from "./turns.js";

// 種類の札（TODO の行の札と同じ形・言葉・色）
const ACT = { add: ["新しい", "k-new"], update: ["変更", "k-upd"], done: ["済んだ", "k-done"], remove: ["消した", "k-del"] };
const FIELD = { turn: "区分", title: "題名", priority: "優先度", weight: "重さ", due: "期限", body: "本文", quote: "元の言葉", link: "元の場所" };
const opened = new Map(); // 開け閉めしたもの（キー → 開閉。既定と同じに戻したら消す）
let box = null;
let active = false;
let focus = null; // 絞り込む TODO の ID

// 開閉を覚える <details>。既定と違うときだけ覚える。中身（build）は、はじめて開いたときに作る
function remembered(key, dflt, cls, summary, build) {
  const d = h("details", { class: cls, data: { key } }, summary);
  let built = false;
  const fill = () => d.open && !built && ((built = true), d.append(...[build()].flat().filter(Boolean)));
  d.open = opened.has(key) ? opened.get(key) : dflt;
  fill();
  d.ontoggle = () => {
    fill();
    d.open === dflt ? opened.delete(key) : opened.set(key, d.open);
  };
  return d;
}

export function show(route, ui) {
  active = true;
  focus = route.focus ?? null;
  ui.setHead({ title: "変化", back: "#/todo" });
  box = ui.scroll("changes");
  render(ui);
}
export function refresh(what, route, ui) {
  if (what === "desk" && active) render(ui);
}
export function leave() {
  active = false;
  box = null;
}

function render(ui) {
  if (!S.desk || !box) return;
  const page = div("page");
  if (focus) {
    const t = S.desk.todos.find((x) => x.id === focus) ?? (S.desk.changes ?? []).find((r) => r.todo === focus); // 7 日より前に済んで一覧にない TODO でも、題名は変化の行にある
    page.append(h("div", { class: "filter-bar" }, h("span", { class: "filter-name", text: t?.title ?? focus }), iconBtn("close", "絞り込みを外す", () => ui.go("#/changes", true))));
  }
  const days = groupByDay(S.desk.changes ?? [], focus);
  if (!days.size) page.append(div("empty big", "更新はまだありません"));
  let first = true;
  for (const [day, rs] of days) {
    const summary = h("summary", { class: "day-h" }, h("span", { text: dayLabel(day) }), h("span", { class: "count", text: `${rs.length} 件` }));
    page.append(remembered(`day:${day}`, !!focus || first, "day-sec", summary, () => listBox(rs.map((r) => card(r, ui)))));
    first = false;
  }
  const top = box.scrollTop;
  box.replaceChildren(page);
  box.scrollTop = top;
}

const recordOf = (id) => S.desk?.steps?.[id];
// 経過の 1 件の要約（札と同じ言葉は出さない）
const stripSum = (c) => (c.summary ?? "").replace(/^(追加|変更|済んだ|消した)[：:]\s*/, "");

function card(r, ui) {
  const t = S.desk.todos.find((x) => x.id === r.todo);
  const live = t && !t.doneAt;
  const key = `${r.todo}:${r.day}`;
  const last = recordOf(r.steps[r.steps.length - 1]);
  const summary = h(
    "summary",
    { class: "chg-head" },
    h("span", { class: "row-lead", text: last ? hhmm(last.ts) : "", title: r.todo }),
    h("span", { class: "chg-title", text: focus ? stripSum(last ?? {}) || r.title : live ? t.title : r.title }), // 絞り込みでは題名がどの行も同じなので、その日の最後の記録の要約を出す（その TODO の履歴として読める）
    // 札は 1 つの枠にまとめる（.chg-kind は 1 つのマスに置く決まりのため）
    h("span", { class: "chg-kind", style: "display:flex;gap:4px" }, ...r.kinds.map((k) => h("span", { class: `k-tag ${ACT[k]?.[1] ?? ""}`, text: ACT[k]?.[0] ?? k }))),
  );
  const inner = () =>
    h(
      "div",
      { class: "chg-body" },
      diffList(r.diff, r.kinds.includes("add"), key),
      steps(r, key),
      live ? h("div", { class: "chg-actions" }, btn("TODO を開く", () => ui.go(`#/todo/${encodeURIComponent(r.todo)}`), "sm")) : null,
    );
  const d = remembered(`card:${key}`, !!focus, "chg", summary, inner);
  d.dataset.todo = r.todo;
  return d;
}

// 経過（途中の記録）。時刻・要約。理由があれば畳んで付ける
function steps(r, key) {
  const cs = r.steps.map(recordOf).filter(Boolean);
  if (!cs.length || (cs.length === 1 && !cs[0].detail)) return null;
  return remembered(`steps:${key}`, false, "chg-why", h("summary", { text: `経過 ${cs.length} 件` }), () =>
    cs.map((c) => {
      const line = h("span", { class: "pend-line" }, h("span", { class: "pend-when", text: hhmm(c.ts) }), linkRefs(h("span", { class: "pend-sum", text: stripSum(c) || ACT[c.action]?.[0] || c.action })));
      return c.detail ? h("details", { class: "pend-item" }, h("summary", {}, line), h("div", { class: "pend-detail" }, linkRefs(mdDiv(c.detail)))) : h("div", { class: "pend-item" }, line);
    }),
  );
}

// 値を赤ペンで（前 → 今）。区分・重さは名前で、期限は曜日つきで比べる
const shown = (field, v) =>
  v === undefined || v === null || v === "" ? undefined : field === "turn" ? String(turnName(S.desk, v)) : field === "weight" ? (WEIGHT_LABELS[v] ?? String(v)) : field === "due" ? dueText(v) : String(v);
function val(field, before, after) {
  const [b, a] = [shown(field, before), shown(field, after)];
  // 区分は言葉の一部が同じでも別のもの、優先度は数（5 → 50 の「5」だけ残すと読み違える）、重さも 1 字（軽と重）なので、丸ごと消して足す
  if (field === "turn" || field === "priority" || field === "weight") return [b ? del(b) : h("span", { class: "none", text: "なし" }), h("span", { class: "arrow", text: "→" }), a ? ins(a) : h("span", { class: "none", text: "なし" })];
  if (!a && b) return [del(b), h("span", { class: "none", text: "（なしに）" })];
  return pen(b, a);
}

// 項目ごとの差分（diff は前 → 今の並び）。足したときは、新しい値をそのまま出す（全部が新しいので印は付けない）
function diffList(diff, adding, key) {
  if (!diff?.length) return null;
  const rows = diff
    .filter((d) => d.field !== "body" && !(adding && d.field === "title")) // 足したときの題名は、見出しに出ている
    .map((d) => h("div", { class: "diff-row" }, h("span", { class: "diff-k", text: FIELD[d.field] ?? d.field }), h("span", { class: "diff-v" }, ...(adding ? [shown(d.field, d.after) ?? "なし"] : val(d.field, d.before, d.after)))));
  const b = diff.find((d) => d.field === "body");
  if (!rows.length && !b) return null;
  return h("div", { class: "diff" }, ...rows, b ? bodyDiff(b, adding, key) : null);
}

function bodyDiff(d, adding, key) {
  if (adding) return h("div", { class: "diff-row" }, h("span", { class: "diff-k", text: "本文" }), h("span", { class: "diff-v" }, linkRefs(mdDiv(d.after))));
  const { add, del: gone } = diffCount(lineDiff(d.before, d.after)); // 何行変わったか（見出しに出す数）
  if (!add && !gone) return h("div", { class: "diff-row" }, h("span", { class: "diff-k", text: "本文" }), h("span", { class: "diff-v muted", text: "改行などの見た目に出ない違いだけ" }));
  // 大きな差分（40 行より多い）は畳んでおく
  return remembered(`body:${key}`, add + gone <= 40, "diff-body", h("summary", {}, h("span", { text: "本文" }), h("span", { class: "n-add", text: `+${add} 行` }), h("span", { class: "n-del", text: `−${gone} 行` })), () => penBody(d.before, d.after));
}
