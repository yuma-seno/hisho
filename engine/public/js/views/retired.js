// しまったもの：しまったエージェント（agents/_retired/<名前>/）を見るだけの画面。
// 上に目的・しまった日・フォルダ、その下に引き継ぎメモ（work/handoff.md）を整形して出す。会話は見出しの「会話を見る」から（見るだけ）
import { mdDiv } from "../md.js";
import { S, agentOf, labelOf, retiredDay, retiredOf } from "../state.js";
import { btn, div, h, toast } from "../util.js";

let cur = null; // 見ているもの（エージェント名）
let shown = false;
let uiRef = null;
let sig = ""; // 出している中身（しまったものの一覧が変わったときだけ作り直す）
const memos = new Map(); // 名前 → 引き継ぎメモ（読めなければ null）。開くたびに読み直し、開いている間は控えを使う

export function show(route, ui) {
  uiRef = ui;
  shown = true;
  memos.clear();
  cur = route.name;
  sig = "";
  render();
}
export function leave() {
  shown = false;
}
export function refresh(what) {
  if (shown && what?.sessions) render();
}

const rel = (name) => `agents/_retired/${name}/`;

function render() {
  // 戻した（同じ名前のエージェントがいる）なら、その会話へ。どちらでもなければ一覧へ
  if (agentOf(cur)) return uiRef.go(`#/agents/${encodeURIComponent(cur)}`, true);
  const a = retiredOf(cur);
  if (!a) {
    if (!S.agents.length) return uiRef.setHead({ title: labelOf(cur), back: "#/agents" }), uiRef.scroll(`retired:${cur}`).replaceChildren(div("empty", "読み込み中…"));
    toast(`${labelOf(cur)} はいません`);
    return uiRef.go("#/agents", true);
  }
  const s = JSON.stringify(a);
  if (s === sig) return;
  sig = s;
  const enc = encodeURIComponent(cur);
  uiRef.setHead({
    title: a.label,
    sub: `しまった ${retiredDay(a.retiredAt)}`,
    back: "#/agents",
    actions: [a.sessionId ? btn("会話を見る", () => uiRef.go(`#/agents/${enc}`), "sm") : null],
  });
  const memo = h("div", { class: "ret-memo" }, div("empty", "読み込み中…"));
  const page = h(
    "div",
    { class: "ret-page" },
    h(
      "dl",
      { class: "ret-meta" },
      h("dt", { text: "目的" }),
      h("dd", { text: a.purpose || "（書かれていません）" }),
      h("dt", { text: "しまった日" }),
      h("dd", { text: retiredDayFull(a.retiredAt) }),
      h("dt", { text: "フォルダ" }),
      h("dd", { text: rel(cur) }),
      a.sessionId ? null : [h("dt", { text: "会話" }), h("dd", { text: "会話の記録なし" })],
    ),
    h("div", { class: "ret-h", text: "引き継ぎメモ" }),
    memo,
  );
  uiRef.scroll(`retired:${cur}`).replaceChildren(page);
  loadMemo(cur, memo);
}

async function loadMemo(name, box) {
  const path = `${rel(name)}work/handoff.md`;
  if (!memos.has(name)) {
    try {
      const r = await fetch(`/api/file?p=${encodeURIComponent(path)}`);
      memos.set(name, r.ok ? await r.text() : null);
    } catch {
      return box.replaceChildren(div("empty", "引き継ぎメモを読めませんでした（サーバーにつながっていないかもしれません）"));
    }
  }
  if (!box.isConnected) return;
  const text = memos.get(name);
  box.replaceChildren(text?.trim() ? mdDiv(text, "", `${rel(name)}work/`, true) : div("empty", "引き継ぎメモはありません"));
}

// 2026-11-11
function retiredDayFull(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
