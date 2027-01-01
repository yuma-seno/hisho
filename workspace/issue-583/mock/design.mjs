// デザイン案（Issue #583）を撮る。実画面に DOM・CSS を差し込むだけで、リポジトリは変えない。
// 先に server.sh start。実行: node design.mjs
import { createRequire } from "node:module";
import { mkdirSync, readFileSync } from "node:fs";
const require = createRequire(new URL("./package.json", import.meta.url));
const { chromium } = require("playwright-core");
const OUT = new URL("./shots/design/", import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });
const desk = JSON.parse(readFileSync(new URL("./sample/desk/todo.json", import.meta.url)));

const css = `
.m-row { display: grid !important; grid-template-columns: 40px 1fr; column-gap: 10px; }
.m-side { grid-column: 1; grid-row: 1 / span 6; display: flex; flex-direction: column; align-items: center; gap: 4px; padding-top: 1px; }
.m-row > :not(.m-side) { grid-column: 2; min-width: 0; }
.m-side small { font-size: 10px; color: var(--muted); line-height: 1.2; }
.m-side .tag.pri { width: 34px; height: 34px; font-size: 12px; }
.m-side .tag.weight { min-width: 30px; text-align: center; font-size: 12.5px; margin-top: 2px; }
.m-side .tag.w-none { background: none; color: var(--muted); }
#headActions { margin-left: auto; }
.m-hist { width: 38px; height: 38px; border: 1px solid var(--line); border-radius: 10px; }
.m-hist.on { background: var(--accent-soft); color: var(--accent); border-color: var(--accent); }
.m-hist svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.9; stroke-linecap: round; stroke-linejoin: round; }
.m-scrim { position: fixed; inset: 0; background: rgba(24,24,27,.28); z-index: 50; }
.m-drawer { position: fixed; top: 0; right: 0; bottom: 0; width: min(480px,100%); background: var(--surface); z-index: 51; box-shadow: -8px 0 32px rgba(0,0,0,.14); display: flex; flex-direction: column; }
.m-dh { display: flex; align-items: center; padding: 14px 18px; border-bottom: 1px solid var(--line); font-weight: 700; font-size: 16px; }
.m-dh span { margin-left: auto; font-size: 22px; color: var(--text-2); font-weight: 400; line-height: 1; }
.m-body { overflow: hidden; padding: 0 18px 18px; }
.m-day { font-size: 12px; font-weight: 700; color: var(--muted); margin: 16px 0 4px; }
.m-ev { display: grid; grid-template-columns: 62px 1fr 40px; gap: 10px; padding: 10px 0; border-bottom: 1px solid var(--line-2); align-items: start; }
.m-act { font-size: 11.5px; font-weight: 700; text-align: center; border-radius: 6px; line-height: 22px; white-space: nowrap; }
.a-add { background: var(--accent-soft); color: var(--accent); }
.a-update { background: var(--side); color: var(--text-2); }
.a-done { background: #e7f6ec; color: #15803d; }
.a-drop { background: var(--warn-soft); color: var(--warn); }
.m-t { font-size: 14px; font-weight: 650; line-height: 1.5; }
.m-diff { display: flex; align-items: center; gap: 6px; font-size: 13px; margin-top: 3px; }
.m-diff i { font-style: normal; color: var(--muted); font-size: 12px; width: 44px; }
.m-diff s { text-decoration: none; color: var(--muted); }
.m-diff b { background: var(--accent-soft); color: var(--accent); border-radius: 5px; padding: 0 7px; }
.m-why { font-size: 12.5px; color: var(--text-2); margin-top: 2px; }
.m-more { color: var(--accent); white-space: nowrap; }
.m-when { text-align: right; font-size: 12px; color: var(--muted); line-height: 1.5; font-variant-numeric: tabular-nums; }
`;

const ev = (act, label, title, diffs, why, time, who) => ({ act, label, title, diffs, why, time, who });
const days = [
  ["今日 1月1日（金）", [
    ev("update", "変更", "締め日を何日にするか決める", [["優先度", "70", "90"], ["期限", "1/8", "1/4"]], "申請が集中する前に決めたい", "09:40", "秘書"),
    ev("add", "追加", "移行日を決める", [], "移行日の判断を追加した", "09:20", "秘書"),
  ]],
  ["昨日 12月31日（木）", [
    ev("drop", "取りやめ", "英語版の案内を作る", [], "今回は日本語だけにする", "15:00", "あなた"),
    ev("done", "完了", "旧サーバーの停止日を伝える", [], "停止日を伝え終えた", "13:15", "あなた"),
    ev("update", "変更", "周知メールの文面を直す", [["重さ", "軽", "中"]], "図の差し替えも必要になった", "11:30", "秘書"),
    ev("add", "追加", "面接日程の候補を選ぶ", [], "日程の候補を 3 つ出した", "10:00", "秘書"),
  ]],
  ["12月30日（水）", [
    ev("add", "追加", "候補者へ面接案内を送る", [], "送る作業を追加した", "17:20", "秘書"),
    ev("update", "変更", "申請フォームの項目を確かめる", [["期限", "なし", "1/2"]], "経理の締めに合わせた", "15:40", "秘書"),
  ]],
];
const drawer = `<div class="m-scrim"></div><aside class="m-drawer"><div class="m-dh">履歴<span>×</span></div><div class="m-body">${days
  .map(([d, list]) => `<div class="m-day">${d}</div>` + list.map((e) => `<div class="m-ev"><span class="m-act a-${e.act}">${e.label}</span><div><div class="m-t">${e.title}</div>${e.diffs.map(([f, a, b]) => `<div class="m-diff"><i>${f}</i><s>${a}</s>→<b>${b}</b></div>`).join("")}<div class="m-why">${e.why}　<span class="m-more">詳しく ▾</span></div></div><div class="m-when">${e.time}<br>${e.who}</div></div>`).join(""))
  .join("")}</div></aside>`;

const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
for (const [w, h] of [[1280, 800], [390, 844]]) {
  for (const name of ["list", "history"]) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: "light", locale: "ja-JP", timezoneId: "Asia/Tokyo", serviceWorkers: "block" });
    const page = await ctx.newPage();
    await page.goto("http://127.0.0.1:8765/#/yours");
    await page.waitForSelector(".fl-q", { timeout: 15000 });
    await page.addStyleTag({ content: css });
    await page.evaluate(({ nodes, drawer, name }) => {
      document.querySelector('[data-tab="changes"]').remove();
      const label = { light: "軽", mid: "中", heavy: "重" };
      for (const row of document.querySelectorAll(".fl-q")) {
        const n = nodes.find((x) => x.id === row.dataset.sel);
        const p = n.priority;
        const hue = Math.round(p <= 50 ? 140 - (p / 50) * 85 : 55 - ((p - 50) / 50) * 55);
        const weight = n.weight ? `<span class="tag weight w-${n.weight}">${label[n.weight]}</span>` : `<span class="tag weight w-none">—</span>`;
        row.classList.add("m-row");
        row.insertAdjacentHTML("afterbegin", `<span class="m-side"><small>優先度</small><span class="tag pri" style="--pri-p:${p};--pri-h:${hue}">${p}</span><small>重さ</small>${weight}</span>`);
      }
      document.querySelector("#headActions").innerHTML = `<button class="icon-btn m-hist${name === "history" ? " on" : ""}" title="履歴" aria-label="履歴"><svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5M12 7.5V12l3 2"/></svg></button>`;
      if (name === "history") document.body.insertAdjacentHTML("beforeend", drawer);
    }, { nodes: desk.nodes, drawer, name });
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${OUT}${name}-${w}.png` });
    if (name === "list" && w === 1280) await page.screenshot({ path: `${OUT}icon.png`, clip: { x: 720, y: 0, width: 560, height: 110 } });
    await ctx.close();
  }
}
await browser.close();
