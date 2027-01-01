import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";
const b = await chromium.launch({ executablePath: "/usr/bin/chromium" });
for (const [name, vp] of [["pc", { width: 1280, height: 800 }], ["sp", { width: 390, height: 780 }]]) {
  const p = await b.newPage({ viewport: vp });
  const errs = [];
  p.on("pageerror", (e) => errs.push(e.message));
  p.on("console", (m) => m.type() === "error" && errs.push(m.text()));
  await p.goto("http://127.0.0.1:4599/#/flow/n1");
  await p.locator(".fl-desc").waitFor();
  await p.waitForTimeout(1200);
  await p.screenshot({ path: `${name}-closed.png` });
  const probe = () => p.evaluate(() => {
    const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; };
    const root = document.querySelector(".fl-desc > div").shadowRoot;
    
    return { bodyBg: getComputedStyle(document.body).backgroundColor, head: getComputedStyle(document.querySelector(".fl-side-h")).display, answer: r(".fl-answer"), decide: r(".fl-decide"), desc: r(".fl-desc"), on: [...root.querySelectorAll("[data-option].on")].map((e) => e.dataset.option), hscroll: [document.querySelector(".fl-decide").scrollWidth, document.querySelector(".fl-decide").clientWidth, root.querySelector(".card-desc").scrollWidth, root.querySelector(".card-desc").clientWidth] };
  });
  console.log(name, "closed", JSON.stringify(await probe()));
  await p.locator('[data-act="fold"]').click();
  await p.waitForTimeout(400);
  await p.getByText("120 万円で出す", { exact: true }).last().click();
  await p.locator(".fl-form textarea").last().fill("打ちかけの補足").catch((e) => console.log("no textarea", e.message.split("\n")[0]));
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${name}-open.png` });
  console.log(name, "open", JSON.stringify(await probe()));
  await p.locator(".fl-decide").evaluate((e) => (e.scrollTop = e.scrollHeight));
  await p.waitForTimeout(300);
  await p.screenshot({ path: `${name}-open-end.png` });
  await p.locator('[data-act="fold"]').click();
  await p.locator('[data-act="fold"]').click();
  console.log(name, "kept", await p.locator(".fl-form textarea").last().inputValue().catch(() => "-"));
  if (name === "pc") {
    await p.goto("http://127.0.0.1:4599/#/flow/n2"); await p.waitForTimeout(1200); await p.screenshot({ path: "pc-old.png" });
    await p.goto("http://127.0.0.1:4599/#/flow/n3"); await p.waitForTimeout(800); await p.screenshot({ path: "pc-check.png" });
  }
  await p.goto("http://127.0.0.1:4599/#/flow/n4"); await p.waitForTimeout(1000); await p.screenshot({ path: `${name}-host.png` });
  console.log(name, "errors", errs);
  await p.close();
}
await b.close();
