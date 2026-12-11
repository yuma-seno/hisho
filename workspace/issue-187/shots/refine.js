// 選ばれた C（リング・重さ・印・題名の順）を絞る改良案を撮る。本体は変えず、見た目だけを CSS の上書きで作る。
// 各案で、リング・重さ・印・題名の位置と題名の幅を測る（列の枠ではなく、中身の位置）。
import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const dir = "/tmp/atomaton-workspace/shots";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });

// 細い輪：帯の太さを 1/3 ほどに（穴を 62% → 78%）。数字はそのまま
const thinRing = (size, font) => `
  .tag.pri, .sel-pri { width: ${size}px; height: ${size}px; font-size: ${font}px;
    background:
      radial-gradient(circle closest-side, var(--surface) 0 78%, transparent 79%),
      conic-gradient(from -90deg, hsl(var(--pri-h) var(--pri-s) var(--pri-l)) calc(var(--pri-p) * 1%), var(--line-2) 0); }
`;

// 横棒：数字の下に細いゲージ（輪の代わり）。右へ伸びるほど大きい
const barGauge = `
  .tag.pri, .sel-pri { width: 32px; height: 22px; border-radius: 6px; font-size: 10.5px;
    background: linear-gradient(to right, hsl(var(--pri-h) var(--pri-s) var(--pri-l)) calc(var(--pri-p) * 1%), var(--line-2) 0) bottom left / 100% 3px no-repeat; }
`;

// 印を題名の先頭にぶら下げる（印の列を無くす）
const hangMark = (indent) => `
  .todo-row.with-badges > .mark-badge, .todo-row.with-badges > .turn-badge { grid-area: title; justify-self: start; align-self: start; width: auto; margin-top: 5px; }
  .todo-row.with-badges > .todo-row-title { padding-left: ${indent}px; }
`;

// 重さの札を題名の先頭へ（重さの有る行だけ字下がり。重さの無い行は下がらない）
const hangWeight = (left, indent) => `
  .has-wt > .c-wt { grid-area: title; justify-self: start; align-self: start; margin: 6px 0 0 ${left}px; }
  .todo-row.with-badges.has-wt > .todo-row-title { padding-left: ${indent}px; }
`;

const BASE_C = `
  .todo-row.with-badges { grid-template-columns: 28px 24px 72px minmax(0, 1fr) 120px 122px 36px; grid-template-areas: "pri wt mark title pj due id"; }
  .c-wt { grid-area: wt; display: flex; align-items: center; justify-content: center; }
  @media (max-width: 860px) { .todo-row.with-badges { grid-template-columns: 28px 24px 64px minmax(0, 1fr) 36px; grid-template-areas: "pri wt mark title id" "pj pj due due due"; } }
`;

const REFINES = [
  { id: "c", note: "選ばれた C（土台）", css: BASE_C, markHang: false, weight: "col" },
  {
    id: "c1",
    note: "リングを細く（24px）。重さの札を左から外して題名の先頭へ（重さの有る行だけ 26px 下がる）。左はリングと印",
    css: `
      .todo-row.with-badges { grid-template-columns: 26px 72px minmax(0, 1fr) 120px 122px 36px; grid-template-areas: "pri mark title pj due id"; }
      ${thinRing(24, 9.5)}
      ${hangWeight(0, 26)}
      @media (max-width: 860px) { .todo-row.with-badges { grid-template-columns: 26px 60px minmax(0, 1fr) 36px; grid-template-areas: "pri mark title id" "pj pj due due"; } }
    `,
    markHang: false, weight: "title",
  },
  {
    id: "c2",
    note: "輪をやめて、数字の下に細い横棒のゲージ。重さの札は題名の先頭へ。左はゲージと印",
    css: `
      .todo-row.with-badges { grid-template-columns: 32px 72px minmax(0, 1fr) 120px 122px 36px; grid-template-areas: "pri mark title pj due id"; }
      ${barGauge}
      ${hangWeight(0, 26)}
      @media (max-width: 860px) { .todo-row.with-badges { grid-template-columns: 32px 60px minmax(0, 1fr) 36px; grid-template-areas: "pri mark title id" "pj pj due due"; } }
    `,
    markHang: false, weight: "title",
  },
  {
    id: "c3",
    note: "リングを細く（24px）。印と重さを題名の先頭へ（左はリングだけ）",
    css: `
      .todo-row.with-badges { grid-template-columns: 26px minmax(0, 1fr) 120px 122px 36px; grid-template-areas: "pri title pj due id"; }
      ${thinRing(24, 9.5)}
      ${hangMark(66)}
      ${hangWeight(66, 92)}
      @media (max-width: 860px) { .todo-row.with-badges { grid-template-columns: 26px minmax(0, 1fr) 122px 36px; grid-template-areas: "pri title title id" "pj pj due due"; } }
    `,
    markHang: true, weight: "title",
  },
  {
    id: "c4",
    note: "リングを細く（24px）。重さの札は右の列（期限の隣）へ。左はリングと印",
    css: `
      .todo-row.with-badges { grid-template-columns: 26px 72px minmax(0, 1fr) 120px 122px 26px 36px; grid-template-areas: "pri mark title pj due wt id"; }
      .c-wt { grid-area: wt; display: flex; align-items: center; justify-content: center; }
      ${thinRing(24, 9.5)}
      @media (max-width: 860px) { .todo-row.with-badges { grid-template-columns: 26px 60px minmax(0, 1fr) 36px; grid-template-areas: "pri mark title id" "pj pj due wt"; } }
    `,
    markHang: false, weight: "col",
  },
];

const shots = [
  { tag: "light", w: 1200, h: 520, dark: false },
  { tag: "dark", w: 1200, h: 520, dark: true },
  { tag: "mobile", w: 390, h: 760, dark: false },
];

// 選んだ置き方に合わせて、重さの札を動かす（題名の先頭／右の列）
const moveWeight = (mode) => {
  for (const row of document.querySelectorAll(".todo-row.with-badges")) {
    const wt = row.querySelector(".tag.weight");
    if (!wt) continue;
    row.classList.add("has-wt");
    const box = document.createElement("span");
    box.className = "c-wt";
    box.append(wt);
    if (mode === "col") row.querySelector(".c-pj").before(box);
    else row.append(box); // 題名の先頭に置く（grid-area: title）
  }
};

const measure = () => {
  const rows = [...document.querySelectorAll(".todo-row.with-badges")];
  const box = (e) => (e ? { l: Math.round(e.getBoundingClientRect().left), r: Math.round(e.getBoundingClientRect().right) } : null);
  return rows.map((row) => {
    const ring = row.querySelector(".c-pri > .sel-pri, .c-pri > .tag.pri");
    const wt = row.querySelector(".c-wt > .tag.weight, .c-pri > .tag.weight");
    const mark = row.querySelector(".mark-badge, .turn-badge");
    const title = row.querySelector(".todo-row-title");
    const padL = Math.round(parseFloat(getComputedStyle(title).paddingLeft) || 0);
    const t = box(title);
    return {
      hasWt: row.classList.contains("has-wt"),
      ring: box(ring) && `${box(ring).l}..${box(ring).r}`,
      wt: wt && `${box(wt).l}..${box(wt).r}`,
      mark: mark && `${box(mark).l}..${box(mark).r}`,
      text: t.l + padL,
      width: t.r - t.l - padL,
    };
  });
};

for (const p of REFINES) {
  for (const s of shots) {
    const page = await browser.newPage({ viewport: { width: s.w, height: s.h }, deviceScaleFactor: 2 });
    await page.goto(`file://${dir}/pat.html`);
    await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), s.dark ? "dark" : "light");
    await page.addStyleTag({ content: p.css });
    if (p.weight !== "none") await page.evaluate(moveWeight, p.weight);
    await page.waitForTimeout(80);
    await page.screenshot({ path: `${dir}/ref-${p.id}-${s.tag}.png` });
    if (s.tag === "light") {
      const m = await page.evaluate(measure);
      const uniq = (k) => [...new Set(m.map((x) => String(x[k])))].join(" / ");
      console.log(`${p.id}  ring=${uniq("ring")} wt=${uniq("wt")} mark=${uniq("mark")} text=${uniq("text")} width=${uniq("width")}`);
    }
    await page.close();
  }
}
await browser.close();
