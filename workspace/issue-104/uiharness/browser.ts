import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";

const BASE = "http://127.0.0.1:8799";
const out: string[] = [];
const ok = (name: string, cond: boolean, extra = "") => {
  out.push(`${cond ? "PASS" : "FAIL"} ${name}${extra ? ` :: ${extra}` : ""}`);
  if (!cond) process.exitCode = 1;
};

const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const ctx = await browser.newContext({ viewport: { width: 1100, height: 800 } });
const page = await ctx.newPage();
page.on("pageerror", (e) => out.push(`PAGEERROR ${e.message}`));
page.on("console", (m) => {
  if (m.type() === "error") out.push(`CONSOLE ${m.text()}`);
});

const state = () =>
  page.evaluate(() => {
    const nums = (x: string) => parseFloat(x) || 0;
    const cs = (el: Element) => getComputedStyle(el);
    const rails = [...document.querySelectorAll(".talk .rail")].map((r) => {
      const id = r.querySelector(".f-id")?.textContent ?? "";
      const mini = !!r.classList.contains("folded");
      const chip = r.querySelector(".flag");
      const flag = r.querySelector(".f-open");
      return {
        id,
        mini,
        col: cs(r as Element).getPropertyValue("--col").trim(),
        top: nums((r as HTMLElement).style.top),
        height: nums((r as HTMLElement).style.height),
        chipText: mini ? (chip?.textContent ?? "") : "",
        chipTop: chip ? Math.round((chip as HTMLElement).getBoundingClientRect().top) : null,
        chipIsButton: chip ? chip.tagName : "",
        flagHref: flag ? flag.getAttribute("href") : null,
        arrow: r.querySelector(".f-fold")?.tagName ?? "",
      };
    });
    const msgs = [...document.querySelectorAll(".talk .msg[data-id]")].map((el) => ({
      id: (el as HTMLElement).dataset.id,
      lead: cs(el).getPropertyValue("--lead").trim(),
      ends: cs(el).getPropertyValue("--ends").trim(),
      padTop: Math.round(nums(cs(el).paddingTop)),
      padBottom: Math.round(nums(cs(el).paddingBottom)),
      top: Math.round(el.getBoundingClientRect().top),
      offTop: (el as HTMLElement).offsetTop,
      offH: Math.round((el as HTMLElement).offsetHeight),
    }));
    return { rails, msgs, scrollTop: document.querySelector(".talk .log")!.scrollTop };
  });

await fetch(`${BASE}/reset`);
await page.goto(`${BASE}/#/chat`);
await page.waitForSelector(".talk .rail .flag", { timeout: 15000 });
await page.waitForTimeout(600);

let s = await state();
const runs = s.rails.length;
ok("帯が描かれている（t1×2・t2×2 の 4 本）", runs === 4, JSON.stringify(s.rails.map((r) => [r.id, r.mini])));
ok("開いている見出しに矢印のボタンがある", s.rails.every((r) => r.arrow === "BUTTON"));
ok("見出し本体は TODO へのリンク", s.rails.every((r) => r.flagHref === `#/todo/${r.id}`), JSON.stringify(s.rails.map((r) => r.flagHref)));
const m1 = s.msgs.find((m) => m.id === "m1")!;
const m3 = s.msgs.find((m) => m.id === "m3")!;
ok("m1 は見出しの段（lead 1 = 24px）を空けている", m1.lead === "1" && m1.padTop === 24, JSON.stringify(m1));
ok("m3 は t2 が始まる 1 段（lead 1 = 24px）", m3.lead === "1" && m3.padTop === 24, JSON.stringify(m3));

// 1 本ずつ畳む：t1 の最初の帯（m1 で始まる）の矢印を押す
const firstT1 = page.locator(".talk .rail", { has: page.locator(".f-id", { hasText: "t1" }) }).first();
await firstT1.locator(".f-fold").click();
await page.waitForTimeout(300);
s = await state();
ok("矢印を押しても TODO の詳細は開かない（URL は #/chat のまま）", page.url().endsWith("#/chat"), page.url());
const foldedRails = s.rails.filter((r) => r.mini);
ok("畳んだ帯は ID だけの札になる（同じ TODO の 2 本とも。控えは TODO ごと）", foldedRails.length === 2 && foldedRails.every((r) => r.id === "t1" && r.chipText === "t1" && r.chipIsButton === "BUTTON"), JSON.stringify(foldedRails));
const m1b = s.msgs.find((m) => m.id === "m1")!;
ok("畳んだ分、m1 の見出しの段を空けない（lead 0・padding 0）", m1b.lead === "0" && m1b.padTop === 0, JSON.stringify(m1b));
ok("畳んだ帯の札は、帯の上端（m1 の上端）に在る", Math.abs(foldedRails[0].chipTop! - m1b.top) <= 2, `chip=${foldedRails[0].chipTop} m1=${m1b.top}`);
const m3b = s.msgs.find((m) => m.id === "m3")!;
ok("畳んだ帯の箱は帯の上端から下端まで（見出しの段を取らない）", foldedRails[0].top === m1b.offTop && foldedRails[0].top + foldedRails[0].height === m3b.offTop + m3b.offH, `${JSON.stringify(foldedRails[0])} m1=${JSON.stringify(m1b)} m3=${JSON.stringify(m3b)}`);

// 畳んだ札を押すと開く
await page.locator(".talk .flag.mini").first().click();
await page.waitForTimeout(300);
s = await state();
ok("畳んだ札を押すと開く（開いた帯だけ）", s.rails.filter((r) => r.mini).length === 0, JSON.stringify(s.rails.map((r) => [r.id, r.mini])));
ok("開いたら見出しの段が戻る", s.msgs.find((m) => m.id === "m1")!.padTop === 24);

// まとめて：⌥B で全部畳む → もう一度で全部開く
const before = s.rails.length;
await page.keyboard.press("Alt+b");
await page.waitForTimeout(300);
s = await state();
ok("⌥B で全部畳む（全 4 本が札）", s.rails.filter((r) => r.mini).length === before, JSON.stringify(s.rails.map((r) => [r.id, r.mini])));
ok("畳むと見出しの段がどこも 0", s.msgs.every((m) => (m.lead === "" || m.lead === "0") && m.padTop === 0), JSON.stringify(s.msgs.map((m) => [m.id, m.lead, m.padTop])));
await page.keyboard.press("Alt+b");
await page.waitForTimeout(300);
s = await state();
ok("もう一度の ⌥B で全部開く", s.rails.filter((r) => r.mini).length === 0);

// 入力欄に字を打っている間は効かない
await page.locator(".talk .composer textarea").click();
await page.keyboard.press("Alt+b");
await page.waitForTimeout(300);
s = await state();
ok("入力欄に居る間の ⌥B は効かない", s.rails.filter((r) => r.mini).length === 0);
await page.locator(".talk .composer textarea").fill("");
await page.locator(".talk .log").click({ position: { x: 500, y: 200 } });

// 再読み込みしても畳みは残る（この端末）
await firstT1.locator(".f-fold").click();
await page.waitForTimeout(300);
const foldedBeforeReload = (await state()).rails.filter((r) => r.mini).length;
await page.reload();
await page.waitForSelector(".talk .rail .flag", { timeout: 15000 });
await page.waitForTimeout(800);
s = await state();
ok("再読み込みしても畳みが残る（同じ端末）", foldedBeforeReload === 2 && s.rails.filter((r) => r.mini).length === 2, `${foldedBeforeReload} -> ${JSON.stringify(s.rails.map((r) => [r.id, r.mini]))}`);

// 新着（新しい帯が始まる）：畳んであった t1 の帯は開く
const res = await fetch(`${BASE}/push?todo=t1`);
await page.waitForTimeout(800);
s = await state();
ok("新着で始まった帯は開く（畳んだ控えが残っていても）", s.rails.filter((r) => r.mini).length === 0, JSON.stringify(s.rails.map((r) => [r.id, r.mini])));

// 新着（畳んだ帯に付いた）：t1 を畳んでから続けて押し込む
const t1Last = page.locator(".talk .rail", { has: page.locator(".f-id", { hasText: "t1" }) }).last();
await t1Last.locator(".f-fold").click();
await page.waitForTimeout(300);
ok("押し込む前に t1 の帯は畳んである", (await state()).rails.filter((r) => r.mini).some((r) => r.id === "t1"));
await fetch(`${BASE}/push?todo=t1`);
await page.waitForTimeout(800);
s = await state();
ok("畳んだ帯に新着が付いたら開く", s.rails.filter((r) => r.mini).length === 0, JSON.stringify(s.rails.map((r) => [r.id, r.mini])));

// スマホの幅でも、畳んだ帯をその場で開き直せる
{
  const t = page.locator(".talk .rail", { has: page.locator(".f-id", { hasText: "t2" }) }).first();
  await t.locator(".f-fold").click();
  await page.waitForTimeout(300);
}
await page.setViewportSize({ width: 390, height: 844 });
await page.waitForTimeout(500);
s = await state();
const mini = s.rails.find((r) => r.mini && r.id === "t2");
ok("スマホの幅でも畳んだ帯の札が出る", !!mini, JSON.stringify(s.rails.map((r) => [r.id, r.mini])));
await page.locator(".talk .flag.mini").first().click();
await page.waitForTimeout(400);
s = await state();
ok("スマホの幅でも、札を押してその場で開き直せる", s.rails.filter((r) => r.mini).every((r) => r.id !== "t2"));
await page.setViewportSize({ width: 1100, height: 800 });
await page.waitForTimeout(400);

// 飛び先：t2 を畳んでから、m4 へのリンク（#/chat/m4）で飛ぶ
const t2First = page.locator(".talk .rail", { has: page.locator(".f-id", { hasText: "t2" }) }).first();
await t2First.locator(".f-fold").click();
await page.waitForTimeout(300);
ok("飛ぶ前に t2 の帯は畳んである", (await state()).rails.filter((r) => r.mini).some((r) => r.id === "t2"));
await page.evaluate(() => (location.hash = "#/chat/m4"));
await page.waitForTimeout(1200);
s = await state();
ok("飛んだ先（m4）の帯は開く", s.rails.filter((r) => r.mini).length === 0, JSON.stringify(s.rails.map((r) => [r.id, r.mini])));
ok("飛んだ先が画面の中に来ている", (await page.locator("#msg-m4").boundingBox())!.y > 0);

// 帯の見出し本体は TODO の詳細を開く（押すと #/todo/t1）
await page.locator(".talk .f-open").first().click();
await page.waitForTimeout(600);
ok("見出し本体の押下は TODO の詳細へ", page.url().includes("#/todo/t1"), page.url());

await page.screenshot({ path: "/tmp/atomaton-workspace/uiharness/shot.png", fullPage: false });
await browser.close();
console.log(out.join("\n"));
console.log(process.exitCode ? "SOME FAILED" : "ALL PASSED");
