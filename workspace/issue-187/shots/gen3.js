// レイアウトの候補を見比べるための下見のページ（コミットしない）。本物の todo.js・turns.js・style.css を使う。
const el = (tag) => ({ tag, className: "", textContent: "", attrs: {}, kids: [], dataset: {}, setAttribute(k, v) { this.attrs[k] = v; }, append(...c) { this.kids.push(...c); }, addEventListener() {} });
globalThis.document = { createElement: el, getElementById: () => null, querySelectorAll: () => [], querySelector: () => null, addEventListener() {} };
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };

const { todoRow, dueClass } = await import("/home/runner/work/hisho/hisho/engine/public/js/views/todo.js");
const { priorityTag, prioritySelect } = await import("/home/runner/work/hisho/hisho/engine/public/js/views/turns.js");
const { S } = await import("/home/runner/work/hisho/hisho/engine/public/js/state.js");
const { dueText } = await import("/home/runner/work/hisho/hisho/engine/public/js/util.js");

const esc = (s) => String(s ?? "").replace(/[&<>\"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
function ser(e) {
  if (e == null) return "";
  if (typeof e === "string") return esc(e);
  if (e.tag === "select") for (const k of e.kids) if (k.attrs?.value === e.value) k.attrs.selected = "";
  const attrs = Object.entries(e.attrs ?? {}).map(([k, v]) => ` ${k}="${esc(v)}"`).join("");
  const cls = e.className ? ` class="${esc(e.className)}"` : "";
  const inner = (e.kids.length ? e.kids.map(ser).join("") : esc(e.textContent)) || "";
  return `<${e.tag}${cls}${attrs}>${inner}</${e.tag}>`;
}

const day = (n) => {
  const d = new Date(2026, 11, 11 + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
S.desk = { mark: { t218: "answered", t219: "new", t220: "owed", t223: "answered" } };

const TODOS = [
  { id: "t218", title: "見積書の金額と納期を確かめて、A 社に返事をする", priority: 90, weight: "heavy", pj: "経費精算", due: day(0) },
  { id: "t221", title: "A 社からの見積書の返事を待っている", turn: "waiting", priority: 70 },
  { id: "t219", title: "採用の面接日程を決める", priority: 50, pj: "採用" },
  { id: "t223", title: "四半期の報告資料を作って、関係者に確認を取ってから送る必要があるので、今週中に着手する", priority: 50 },
  { id: "t222", title: "先週の議事録を送る", priority: 30, weight: "mid", pj: "経費精算", doneAt: "2026-12-10T00:00:00Z" },
  { id: "t220", title: "契約書のドラフトを直す", priority: 0, pj: "基幹システムの入れ替え対応", due: day(2) },
];

const row = (t) =>
  todoRow(t, {
    href: `#/todo/${t.id}`,
    cls: `t-${t.turn ? "waiting" : "none"}`,
    dueCls: t.turn ? "" : dueClass(t.due),
    pri: !t.doneAt && Number.isInteger(t.priority) ? prioritySelect(t, () => {}) : null,
  });

const legend = `<div class="dlg-meta" style="padding:10px 0 12px">
  <span class="mark-badge new">新規</span><span class="mark-badge answered">返信あり</span><span class="mark-badge owed">実施中</span><span class="turn-badge waiting">待ち</span>
  <span class="due ${dueClass(day(-1))}">期限 ${dueText(day(-1))}</span><span class="due ${dueClass(day(2))}">期限 ${dueText(day(2))}</span>
  ${ser(priorityTag({ priority: 0 }))}${ser(priorityTag({ priority: 50 }))}${ser(priorityTag({ priority: 90 }))}${ser(priorityTag({ priority: 100 }))}
</div>`;

const html = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="file:///home/runner/work/hisho/hisho/engine/public/style.css">
<style>
@font-face { font-family: "NotoJP"; src: url("file:///tmp/fonts/NotoSansJP-Regular.woff2") format("woff2"); font-weight: 400; }
@font-face { font-family: "NotoJP"; src: url("file:///tmp/fonts/NotoSansJP-Bold.woff2") format("woff2"); font-weight: 600 900; }
:root { --font: "NotoJP", system-ui, sans-serif; --mono: "NotoJP", ui-monospace, monospace; }
</style>
</head><body><div class="page todo-page" style="padding:6px 18px">
${legend}
<div class="todo-rows">${TODOS.map((t) => ser(row(t))).join("")}</div>
</div></body></html>`;
await Bun.write("/tmp/atomaton-workspace/shots/pat.html", html);
console.log("ok");
