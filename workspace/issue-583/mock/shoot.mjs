// 仕事の画面（あなたの番・変化）をヘッドレス Chrome で撮る。リポジトリには書かない。
// 使い方:
//   node /tmp/atomaton-workspace/mock/shoot.mjs --label before
//   node /tmp/atomaton-workspace/mock/shoot.mjs --label after --css my.css --js inject.js
//   options: --label <名前>（出力フォルダ名。既定 before）  --css <file>（撮る前に追加する CSS）  --js <file>（撮る前に実行する JS。DOM の差し込みに使う）
//            --url <http://127.0.0.1:8765/>  --routes yours,changes,flow  --full（ページ全体も撮る）
// 出力: /tmp/atomaton-workspace/mock/shots/<label>/<route>-<幅>x<高さ>.png ・ console.log（画面のエラーを含む）
import { chromium } from "/tmp/atomaton-workspace/mock/node_modules/playwright-core/index.mjs";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const opt = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : def;
};
const has = (name) => args.includes(`--${name}`);
const LABEL = opt("label", "before");
const URL_BASE = opt("url", "http://127.0.0.1:8765/");
const ROUTES = opt("routes", "yours,changes,flow").split(",");
const CSS = opt("css", null);
const JS = opt("js", null);
const FULL = has("full");
const OUT = join("/tmp/atomaton-workspace/mock/shots", LABEL);
mkdirSync(OUT, { recursive: true });

// 行き先（route.js の parse と同じ綴り）：あなたの番 = #/yours、変化 = #/changes、全体の流れ = #/flow
const HASH = { yours: "#/yours", changes: "#/changes", flow: "#/flow" };
const VIEWPORTS = [
  { w: 1280, h: 800, mobile: false },
  { w: 390, h: 844, mobile: true },
];

const browser = await chromium.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: true,
  args: ["--no-sandbox", "--disable-gpu"],
});
const log = [];
try {
  for (const vp of VIEWPORTS) {
    for (const route of ROUTES) {
      const ctx = await browser.newContext({
        viewport: { width: vp.w, height: vp.h },
        isMobile: vp.mobile,
        hasTouch: vp.mobile,
        deviceScaleFactor: 1,
        colorScheme: "light",
        serviceWorkers: "block",
      });
      // 明るさはライトに固定（theme-boot.js の localStorage の形 JSON 文字列）
      await ctx.addInitScript(() => localStorage.setItem("ws.theme", JSON.stringify("light")));
      const page = await ctx.newPage();
      page.on("console", (m) => log.push(`[${vp.w}x${vp.h} ${route}] console.${m.type()}: ${m.text()}`));
      page.on("pageerror", (e) => log.push(`[${vp.w}x${vp.h} ${route}] pageerror: ${e.message}`));
      await page.goto(URL_BASE + HASH[route], { waitUntil: "load" });
      // つながって、机の中身が描かれるまで待つ（接続表示が「つないでいます」でなくなり、#view に中身が入る）
      await page.waitForFunction(() => document.querySelector("#view")?.children.length > 0 && !/つないでいます/.test(document.querySelector("#connText")?.textContent ?? ""), null, { timeout: 15000 }).catch(() => log.push(`[${route}] 描画を待てなかった（タイムアウト）`));
      if (CSS) await page.addStyleTag({ content: readFileSync(CSS, "utf8") });
      if (JS) await page.addScriptTag({ content: readFileSync(JS, "utf8") });
      await page.waitForTimeout(600);
      const file = join(OUT, `${route}-${vp.w}x${vp.h}.png`);
      await page.screenshot({ path: file });
      console.log(file);
      if (FULL) {
        const full = join(OUT, `${route}-${vp.w}x${vp.h}-full.png`);
        await page.screenshot({ path: full, fullPage: true });
        console.log(full);
      }
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  writeFileSync(join(OUT, "console.log.txt"), log.join("\n") + "\n");
  console.log(`console: ${join(OUT, "console.log.txt")}（${log.length} 行）`);
}
