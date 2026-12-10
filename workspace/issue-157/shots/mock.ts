// 画面の色の確認用の見本。実物の style.css を読ませ、todo.js の listRow と同じ組み方の行を並べる。
// before は今の main の色（灰・橙）を上書きして、変えた色と見比べるため
export function mock(theme: string, before: boolean): string {
  const old = before
    ? `<style>${theme === "dark" ? "" : ""}:root{--turn-none:#8b8b94;--turn-waiting:#d97706}:root[data-theme="dark"]{--turn-none:#7c7c86;--turn-waiting:#fbbf24}</style>`
    : "";
  const row = (cls: string, title: string, id: string, due: string, last: string, lastCls: string, pri: string) => `
    <div class="todo-row ${cls}">
      <span class="todo-row-title">${title}</span>
      <span class="tag-id">${id}</span>
      <span class="c-due">${due}</span>
      <span class="c-last todo-last ${lastCls}">${last}</span>
      <span class="c-pri"><span class="tag pri">${pri}</span></span>
    </div>`;
  return `<!doctype html>
<html lang="ja" data-theme="${theme}">
<head><meta charset="utf-8"><title>mock ${theme}</title>
<link rel="stylesheet" href="file:///home/runner/work/hisho/hisho/engine/public/style.css">${old}</head>
<body>
<div class="page todo-page" style="padding:18px;max-width:760px">
  <div class="list-tabs"><a class="list-tab on" href="#">TODO</a><a class="list-tab" href="#">作業</a>
    <div class="group-sw" style="margin-left:8px"><button class="on" type="button">区分ごと</button><button type="button">PJ ごと</button></div>
  </div>
  <details class="todo-sec" open>
    <summary class="lane-h"><span class="tag-turn t-none">あなたのTODO</span><span class="count">3 件</span></summary>
    <div class="todo-rows">
      ${row("t-none", "見積書の確認をお願いします", "t12", '<span class="due due-now">期限 2026/1/5</span>', "秘書の番", "mark owed", "優先度 70")}
      ${row("t-none", "経費精算の下書きを直す", "t13", '<span class="due due-soon">期限 2026/1/8</span>', "返信あり", "mark answered", "優先度 40")}
      ${row("t-none", "部内の打ち合わせの日程を出す", "t14", "", "新規", "mark new", "優先度 20")}
    </div>
  </details>
  <details class="todo-sec" open>
    <summary class="lane-h"><span class="tag-turn t-waiting">人待ち</span><span class="count">2 件</span></summary>
    <div class="todo-rows">
      ${row("t-waiting", "A 社からの見積の回答を待つ", "t15", "", "人待ち", "mark waiting", "優先度 90")}
      ${row("t-waiting", "採用の面接の可否を待つ", "t16", "", "人待ち", "mark waiting", "優先度 60")}
    </div>
  </details>
  <details class="todo-sec" open>
    <summary class="lane-h"><span class="tag-turn t-odd">区分がおかしいもの</span><span class="count">1 件</span></summary>
    <div class="todo-rows">
      ${row("t-odd", "区分の値が読めない TODO", "t17", "", "区分がおかしい（your）", "mark", "優先度 10")}
    </div>
  </details>
</div>
</body></html>`;
}
