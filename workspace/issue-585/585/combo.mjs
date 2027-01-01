import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
import { readFileSync, writeFileSync } from "node:fs";
const b = await chromium.launch({ channel: "chrome", args: ["--no-sandbox"] });
const uri = (f) => `data:image/png;base64,${readFileSync(f).toString("base64")}`;
const sets = {
  now: "現状：詳細は画面の下半分。あなたの番",
  a: "案A 全面表示：あなたの番",
  b: "案B 下から大きく開くシート：あなたの番",
  c: "案C 図と詳細をタブで切り替え：あなたの番",
};
const R = "yours";
for (const [k, title] of Object.entries(sets)) {
  const p = await b.newPage({ viewport: { width: 820, height: 880 }, deviceScaleFactor: 1.5 });
  await p.setContent(`<html lang="ja"><body style="margin:0;padding:16px;background:#e9e9ee;font-family:'Noto Sans CJK JP',sans-serif"><div style="font-size:20px;font-weight:700;margin-bottom:10px">${title}</div><div style="display:flex;gap:16px">${[["開いた直後", 1], ["下へスクロールした回答欄", 2]].map(([l, i]) => `<div><div style="font-size:14px;margin-bottom:4px">${l}</div><img src="${uri(`${k}-${R}-${i}.png`)}" style="width:386px;border:1px solid #888;border-radius:14px;display:block"></div>`).join("")}</div></body></html>`);
  await p.screenshot({ path: `${k}-yours.png`, fullPage: true });
  await p.close();
}
await b.close();
