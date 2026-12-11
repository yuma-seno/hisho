// 4 つのレイアウト候補を、同じ行・同じ style.css で撮る（候補の差だけを CSS で与える）。
import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const dir = "/tmp/atomaton-workspace/shots";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });

const PATTERNS = [
  {
    id: "a",
    // 現行（リングの位置ずれを直したもの）。差は無し＝本物の style.css のまま
    css: "",
    dom: () => {},
  },
  {
    id: "b",
    // PJ を題名の下へ：右の列から PJ を外して題名に幅を回し、PJ は題名の下に小さく置く（PJ のある行だけ 2 段）
    css: `
      .todo-row.with-badges { grid-template-columns: 72px minmax(0, 1fr) 122px 60px 36px; grid-template-areas: "mark title due pri id" "mark pj pj pj pj"; row-gap: 1px; }
      .todo-row.with-badges > .c-pj { grid-area: pj; justify-self: start; }
      @media (max-width: 860px) { .todo-row.with-badges { grid-template-columns: 60px minmax(0, 1fr) 122px 60px; grid-template-areas: "mark title title id" "mark pj due pri"; row-gap: 3px; } }
    `,
    dom: () => {},
  },
  {
    id: "c",
    // リングを左端に：並び順（優先度の高い順）が左端で読める。重さはリングの隣の細い列へ
    css: `
      .todo-row.with-badges { grid-template-columns: 28px 24px 72px minmax(0, 1fr) 120px 122px 36px; grid-template-areas: "pri wt mark title pj due id"; }
      .c-wt { grid-area: wt; display: flex; align-items: center; justify-content: center; }
      @media (max-width: 860px) { .todo-row.with-badges { grid-template-columns: 28px 24px 64px minmax(0, 1fr) 36px; grid-template-areas: "pri wt mark title id" "pj pj due due due"; } }
    `,
    dom: () => {
      for (const row of document.querySelectorAll(".todo-row.with-badges")) {
        const wt = row.querySelector(".tag.weight");
        if (!wt) continue;
        const box = document.createElement("span");
        box.className = "c-wt";
        box.append(wt);
        row.querySelector(".c-pj").before(box);
      }
    },
  },
  {
    id: "d",
    // 印を題名の先頭へ（ぶら下げ）：印の列を無くして題名と PJ に幅を回す。折り返した 2 行目は印の下にそろえる
    css: `
      .todo-row.with-badges { grid-template-columns: minmax(0, 1fr) 150px 122px 60px 36px; grid-template-areas: "title pj due pri id"; }
      .todo-row.with-badges > .mark-badge, .todo-row.with-badges > .turn-badge { grid-area: title; justify-self: start; align-self: start; width: auto; margin-top: 5px; }
      .todo-row.with-badges > .todo-row-title { padding-left: 66px; }
      @media (max-width: 860px) { .todo-row.with-badges { grid-template-columns: minmax(0, 1fr) 122px 60px 36px; grid-template-areas: "title title title title" "pj due pri id"; } }
    `,
    dom: () => {},
  },
];

const shots = [
  { tag: "light", w: 1200, h: 520, dark: false },
  { tag: "dark", w: 1200, h: 520, dark: true },
  { tag: "mobile", w: 390, h: 760, dark: false },
];

const only = process.env.ONLY;
for (const p of PATTERNS) {
  if (only && p.id !== only) continue;
  for (const s of shots) {
    const page = await browser.newPage({ viewport: { width: s.w, height: s.h }, deviceScaleFactor: 2 });
    await page.goto(`file://${dir}/pat.html`);
    await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), s.dark ? "dark" : "light");
    if (p.css) await page.addStyleTag({ content: p.css });
    if (p.dom.toString() !== "() => {}") await page.evaluate(p.dom);
    await page.waitForTimeout(80);
    await page.screenshot({ path: `${dir}/pat-${p.id}-${s.tag}.png` });
    const m = await page.evaluate(() => {
      const r = (e) => (e ? `${Math.round(e.getBoundingClientRect().left)}..${Math.round(e.getBoundingClientRect().right)}` : "-");
      return [...document.querySelectorAll(".todo-row.with-badges")].map((row) => ({
        pri: r(row.querySelector(".sel-pri, .tag.pri")),
        id: r(row.querySelector(".tag-id")),
        h: Math.round(row.getBoundingClientRect().height),
      }));
    });
    console.log(p.id, s.tag, JSON.stringify(m));
    await page.close();
  }
}
await browser.close();
