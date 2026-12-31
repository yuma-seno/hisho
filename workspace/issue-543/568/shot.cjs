const { chromium } = require("/home/runner/work/hisho/hisho/node_modules/playwright-core");
const fs = require("fs");
const F = "/tmp/fdes/node_modules/@fontsource/noto-sans-jp";
const css = [400, 700].map((w) => fs.readFileSync(`${F}/${w}.css`, "utf8").replace(/url\(\.\/files\//g, "url(/__font/")).join("") + ':root{--font:"Noto Sans JP",sans-serif!important}';
(async () => {
  const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push("page " + e.message));
  p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  p.on("response", (r) => r.status() >= 400 && errs.push(r.status() + " " + r.url()));
  await p.route("**/__font/*", (r) => r.fulfill({ body: fs.readFileSync(`${F}/files/${r.request().url().split("/").pop()}`), contentType: "font/woff2" }));
  const go = async (h) => { await p.goto("http://127.0.0.1:8791/" + h); await p.addStyleTag({ content: css }); await p.waitForTimeout(1800); };
  const shot = async (n) => { await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500); await p.screenshot({ path: `/tmp/atomaton-workspace/568/shots/${n}.png` }); console.log("shot", n, p.url().split("8791")[1]); };
  const steps = require(process.argv[2]);
  try { await steps({ p, go, shot }); } catch (e) { console.log("ERR", e.message.slice(0, 600)); await shot("err"); }
  console.log(errs);
  await b.close();
})();
