// 直す前（9b74d76）と直した後で、行の中の札（印・PJ・期限・重さ・リング・番号）の上端・下端・中心を測る。
// 行ごとに高さが違う（題名が 2 行に折れる行がある）ので、行の上端からの差で見る。撮るのは after だけ（before は数だけ）。
import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const dir = "/tmp/atomaton-workspace/shots";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });

// 行の中の札を、行の上端からの上端・下端・中心（px）で返す
const measure = () =>
  [...document.querySelectorAll(".todo-row.with-badges")].map((row) => {
    const rt = row.getBoundingClientRect();
    const pick = (sel) => row.querySelector(sel);
    const chips = {
      ring: pick(".c-pri > .sel-pri, .c-pri > .tag.pri"),
      mark: pick(".mark-badge, .turn-badge"),
      pj: pick(".c-pj > .tag"),
      due: pick(".c-due > .due"),
      wt: pick(".c-wt > .tag.weight, .c-pri > .tag.weight"),
      id: pick(".tag-id"),
    };
    const out = { id: row.querySelector(".tag-id").textContent, h: Math.round(rt.height), chips: {} };
    for (const [k, e] of Object.entries(chips)) {
      if (!e) continue;
      const b = e.getBoundingClientRect();
      const top = b.top - rt.top;
      out.chips[k] = { top: +top.toFixed(1), bottom: +(top + b.height).toFixed(1), mid: +(top + b.height / 2).toFixed(1), h: +b.height.toFixed(1) };
    }
    const title = row.querySelector(".todo-row-title");
    const tb = title.getBoundingClientRect();
    out.title = { lines: Math.round(tb.height / parseFloat(getComputedStyle(title).lineHeight)), lineH: +parseFloat(getComputedStyle(title).lineHeight).toFixed(1), top: +(tb.top - rt.top).toFixed(1), x: Math.round(tb.left), w: Math.round(tb.width) };
    return out;
  });

const report = (label, rows) => {
  console.log(`\n=== ${label} ===`);
  for (const r of rows) {
    const parts = Object.entries(r.chips).map(([k, v]) => `${k} ${v.top}..${v.bottom}`).join("  ");
    console.log(`${r.id} h=${r.h} (title ${r.title.lines}行, line ${r.title.lineH})  ${parts}  title x=${r.title.x} w=${r.title.w}`);
  }
  // 札の種類ごとに、行をまたいだ上端のばらつき
  const kinds = [...new Set(rows.flatMap((r) => Object.keys(r.chips)))];
  console.log("-- 行をまたいだ上端のばらつき（最小..最大）--");
  for (const k of kinds) {
    const tops = rows.map((r) => r.chips[k]?.top).filter((v) => v !== undefined);
    console.log(`${k}: ${Math.min(...tops)}..${Math.max(...tops)}  (差 ${+(Math.max(...tops) - Math.min(...tops)).toFixed(1)}px)`);
  }
  console.log("-- 同じ行の中の中心のばらつき（最大−最小）--");
  for (const r of rows) {
    const mids = Object.values(r.chips).map((c) => c.mid);
    console.log(`${r.id}: ${+(Math.max(...mids) - Math.min(...mids)).toFixed(1)}px  (中心 ${Math.min(...mids)}..${Math.max(...mids)})`);
  }
};

for (const [label, url] of [["before（9b74d76）", "file:///tmp/before/before.html"], ["after（C4）", `file://${dir}/pat.html`]]) {
  for (const [tag, w] of [["1200px", 1200], ["390px", 390]]) {
    const page = await browser.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2 });
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(150);
    report(`${label} / ${tag}`, await page.evaluate(measure));
    await page.close();
  }
}

// 撮る：ライト・ダーク・モバイル（390px）
for (const s of [
  { tag: "light", w: 1200, h: 520, dark: false },
  { tag: "dark", w: 1200, h: 520, dark: true },
  { tag: "mobile-light", w: 390, h: 760, dark: false },
  { tag: "mobile-dark", w: 390, h: 760, dark: true },
]) {
  const page = await browser.newPage({ viewport: { width: s.w, height: s.h }, deviceScaleFactor: 2 });
  await page.goto(`file://${dir}/pat.html`);
  await page.evaluate((t) => document.documentElement.setAttribute("data-theme", t), s.dark ? "dark" : "light");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(120);
  await page.screenshot({ path: `${dir}/final-${s.tag}.png` });
  await page.close();
}
await browser.close();
console.log("\nshots: final-{light,dark,mobile-light,mobile-dark}.png");
