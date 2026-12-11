// 下見のページを作る（コミットしない。撮るためだけ）。本物の todo.js・turns.js を、試験と同じ軽い document で呼んで、
// 出てきた要素を HTML に書き出す。だから、写るのは本物の class・文字・style 属性で、style.css も本物を読む。
const el = (tag) => ({ tag, className: "", textContent: "", attrs: {}, kids: [], dataset: {}, setAttribute(k, v) { this.attrs[k] = v; }, append(...c) { this.kids.push(...c); }, addEventListener() {} });
globalThis.document = { createElement: el, getElementById: () => null, querySelectorAll: () => [], querySelector: () => null, addEventListener() {} };
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };

const { todoRow, dueClass } = await import("/home/runner/work/hisho/hisho/engine/public/js/views/todo.js");
const { priorityTag, pjTag, weightTag, prioritySelect, markLabel } = await import("/home/runner/work/hisho/hisho/engine/public/js/views/turns.js");
const { S } = await import("/home/runner/work/hisho/hisho/engine/public/js/state.js");
const { dueText, when } = await import("/home/runner/work/hisho/hisho/engine/public/js/util.js");

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
function ser(e) {
  if (e == null) return "";
  if (typeof e === "string") return esc(e);
  const attrs = Object.entries(e.attrs ?? {}).map(([k, v]) => ` ${k}="${esc(v)}"`).join("");
  const cls = e.className ? ` class="${esc(e.className)}"` : "";
  // 見本を HTML の文字列にして読み直すので、select の今の値は option の selected に写しておく
  // （写さないと、読み直したときに先頭（0）が選ばれたことになる）
  if (e.tag === "select") for (const k of e.kids) if (k.attrs?.value === e.value) k.attrs.selected = "";
  const inner = (e.kids.length ? e.kids.map(ser).join("") : esc(e.textContent)) || "";
  return `<${e.tag}${cls}${attrs}>${inner}</${e.tag}>`;
}

const day = (n) => {
  const d = new Date(2026, 11, 11 + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const MARKS = { t218: "answered", t219: "new", t220: "owed", t223: "answered" };
S.desk = { mark: MARKS };

const TODOS = [
  { id: "t218", title: "見積書の金額と納期を確かめて、A 社に返事をする", priority: 90, weight: "heavy", pj: "経費精算", due: day(0) },
  { id: "t219", title: "採用の面接日程を決める", priority: 50, pj: "採用" },
  { id: "t220", title: "契約書のドラフトを直す", priority: 0, pj: "基幹システムの入れ替え対応", due: day(2) },
  { id: "t221", title: "A 社からの見積書の返事を待っている", turn: "waiting", priority: 70 },
  { id: "t223", title: "四半期の報告資料を作って、関係者に確認を取ってから送る必要があるので、今週中に着手する", priority: 50 },
  { id: "t222", title: "先週の議事録を送る", priority: 30, weight: "mid", pj: "経費精算", doneAt: "2026-12-10T00:00:00Z" },
];

const row = (t) =>
  todoRow(t, {
    href: `#/todo/${t.id}`,
    cls: `t-${t.turn ? "waiting" : "none"}`,
    dueCls: t.turn ? "" : dueClass(t.due),
    pri: !t.doneAt && Number.isInteger(t.priority) ? prioritySelect(t, () => {}) : null,
  });

// 印ごとの見出し（todo.js の markHead と同じ部品）
const head = (m) => `<span class="mark-badge ${m}">${markLabel(m)}</span>`;

const rowsHtml = [
  `<details class="todo-sec" open><summary class="lane-h"><span class="tag-turn t-none">あなたのTODO</span><span class="count">5 件</span></summary>`,
  `<div class="todo-rows">`,
  `<details class="todo-sec todo-sub" open><summary class="lane-h">${head("answered")}<span class="count">2 件</span></summary><div class="todo-rows">${ser(row(TODOS[0]))}${ser(row(TODOS[4]))}</div></details>`,
  `<details class="todo-sec todo-sub" open><summary class="lane-h">${head("new")}<span class="count">1 件</span></summary><div class="todo-rows">${ser(row(TODOS[1]))}</div></details>`,
  `<details class="todo-sec todo-sub" open><summary class="lane-h">${head("owed")}<span class="count">1 件</span></summary><div class="todo-rows">${ser(row(TODOS[2]))}</div></details>`,
  `</div></details>`,
  `<details class="todo-sec" open><summary class="lane-h"><span class="tag-turn t-waiting">待ち</span><span class="count">1 件</span></summary><div class="todo-rows">${ser(row(TODOS[3]))}</div></details>`,
  `<details class="todo-sec todo-done" open><summary class="lane-h"><span>済んだ</span><span class="count">1</span> <small>直近 7 日</small></summary><div class="todo-rows">${ser(row(TODOS[5]))}</div></details>`,
].join("\n");

// 詳細（待ち）。枠と見出しは todo-dialog.js と同じ形（class）で、待ちの札と「いつから」は stateTag と同じ部品
const dialog = `<div class="todo-dlg"><div class="todo-dlg-box">
  <div class="dlg-top"><span class="dlg-id">t221</span><span class="dlg-top-act"></span><button class="icon-btn dlg-close" aria-label="閉じる"><svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
  <div class="dlg-scroll">
    <div class="dlg-head">
      <h2 class="dlg-title">A 社からの見積書の返事を待っている</h2>
      <div class="dlg-meta">
        <span class="dlg-state"><span class="tag-turn t-waiting">待ち</span><span class="dlg-since" title="待ちになった日時：12/3 14:00">12/3 14:00 から</span></span>
        <span class="tag weight w-heavy">重</span>
        ${ser(priorityTag({ priority: 70 }))}
        ${ser(pjTag({ pj: "経費精算" }))}
        <span class="due ${dueClass(day(2))}">期限 ${dueText(day(2))}</span>
      </div>
    </div>
    <div class="dlg-block"><h3>元のメッセージ</h3><div class="dlg-quote">A 社の見積書、まだ届いていませんか？</div></div>
    <div class="dlg-block"><h3>本文</h3><div class="dlg-body">先方の担当に確認中。返事が来たら金額と納期を見て、Go を出す。</div></div>
  </div>
</div></div>`;

// 比較用：印の色（新規・返信あり・実施中・待ち・期限）。同じ札を並べて、色と形の違いを見る
const legend = `<div class="page" style="padding:14px 16px"><div class="dlg-meta">
  <span class="mark-badge new">新規</span><span class="mark-badge answered">返信あり</span><span class="mark-badge owed">実施中</span><span class="turn-badge waiting">待ち</span>
  <span class="due ${dueClass(day(-1))}">期限 ${dueText(day(-1))}</span><span class="due ${dueClass(day(2))}">期限 ${dueText(day(2))}</span>
  ${ser(priorityTag({ priority: 0 }))}${ser(priorityTag({ priority: 50 }))}${ser(priorityTag({ priority: 90 }))}${ser(priorityTag({ priority: 100 }))}
  </div></div>`;

const page = `<body><div class="page todo-page" style="padding:8px 18px">
<div style="padding:10px 0 2px"><span class="tag-turn t-none">あなたのTODO</span> <span class="tag-turn t-waiting">待ち</span> <small class="muted">（区分の見出しの色）</small></div>
${legend}
${rowsHtml}
</div></body>`;

const html = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="file:///home/runner/work/hisho/hisho/engine/public/style.css">
<style>
@font-face { font-family: "NotoJP"; src: url("file:///tmp/fonts/NotoSansJP-Regular.woff2") format("woff2"); font-weight: 400; }
@font-face { font-family: "NotoJP"; src: url("file:///tmp/fonts/NotoSansJP-Bold.woff2") format("woff2"); font-weight: 600 900; }
/* 撮る環境には日本語の字が入っていないので、下見のページだけ Noto Sans JP を読む（本物の style.css はそのまま） */
:root { --font: "NotoJP", system-ui, sans-serif; --mono: "NotoJP", ui-monospace, monospace; }
</style>
</head>${page}</html>`;
await Bun.write("/tmp/atomaton-workspace/shots/list.html", html);

const dlg = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="file:///home/runner/work/hisho/hisho/engine/public/style.css">
<style>
@font-face { font-family: "NotoJP"; src: url("file:///tmp/fonts/NotoSansJP-Regular.woff2") format("woff2"); font-weight: 400; }
@font-face { font-family: "NotoJP"; src: url("file:///tmp/fonts/NotoSansJP-Bold.woff2") format("woff2"); font-weight: 600 900; }
/* 撮る環境には日本語の字が入っていないので、下見のページだけ Noto Sans JP を読む（本物の style.css はそのまま） */
:root { --font: "NotoJP", system-ui, sans-serif; --mono: "NotoJP", ui-monospace, monospace; }
</style>
</head><body style="background:var(--bg)">${dialog}</body></html>`;
await Bun.write("/tmp/atomaton-workspace/shots/dialog.html", dlg);
console.log("ok");
