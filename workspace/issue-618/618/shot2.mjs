const { chromium } = await import("/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs");
const D = process.argv[2], U = "http://127.0.0.1:8799/";
const b = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const ctx = { locale: "ja-JP", serviceWorkers: "block" };
const p = await b.newPage({ ...ctx, viewport: { width: 1100, height: 800 } });
await p.goto(U + "#/flow/n1");
await p.locator("input[value=a]").first().check();
await p.locator("textarea[name=fl-note]").fill("周知は私がします");
await p.getByRole("button", { name: "この内容で進める" }).click();
await p.waitForTimeout(1000);
for (const [name, vp] of [["pc", { width: 1100, height: 800 }], ["sp", { width: 390, height: 780 }]]) {
  const q = await b.newPage({ ...ctx, viewport: vp, deviceScaleFactor: name === "sp" ? 2 : 1, isMobile: name === "sp", hasTouch: name === "sp" });
  await q.goto(U + "#/chat");
  const a = q.getByRole("link", { name: "締め日を決める n1 ›" });
  await a.waitFor();
  await q.waitForTimeout(800);
  await q.screenshot({ path: `${D}/after-${name}.png` });
  await a.click();
  await q.waitForURL(/#\/flow\/n1$/);
  await q.getByRole("button", { name: /この内容|回答/ }).first().waitFor({ timeout: 2000 }).catch(() => {});
  await q.waitForTimeout(800);
  await q.screenshot({ path: `${D}/opened-${name}.png` });
  console.log(name, "clicked ->", q.url());
}
await b.close();
