// 画面の動きの確認：親の枝（atomaton/issue-104）の engine/public を静的サーバーで配り、本物の Chromium で動かす。
// 1) ⌘+, で設定が開く 2) 設定に 3 項目が出る 3) Enter で送るの切り替えが書く欄にすぐ効く／再読み込みで残る
// 4) TODO の詳細の幅（標準 640・ワイド 860・狭い画面では 100%）5) 帯のキーを画面で受け付けて、帯の側の一致判定に通る
import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";

const port = process.argv[2];
const base = `http://127.0.0.1:${port}`;
const out = [];
const ok = (name, cond, detail) => out.push({ name, ok: !!cond, detail });

const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", headless: true, args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => m.type() === "error" && !/WebSocket|ws:\/\//.test(m.text()) && errors.push(m.text())); // /ws の 404 は、この検証用サーバーがつながないため

const sectionButton = (title, text) =>
  page.evaluate(
    ([title, text]) => {
      const sec = [...document.querySelectorAll("section.set-sec")].find((s) => s.querySelector("h2")?.textContent === title);
      if (!sec) return "no section: " + title;
      const b = [...sec.querySelectorAll("button")].find((x) => x.textContent.trim() === text);
      if (!b) return "no button: " + text;
      b.click();
      return "clicked";
    },
    [title, text],
  );

const state = () =>
  page.evaluate(() => {
    const ta = document.querySelector(".chat.talk .composer textarea") ?? document.querySelector(".composer textarea");
    const toastEl = document.getElementById("toast");
    return {
      hash: location.hash,
      placeholder: ta?.placeholder ?? null,
      value: ta?.value ?? null,
      toast: toastEl && toastEl.hidden === false ? toastEl.textContent : null,
      sections: [...document.querySelectorAll("section.set-sec h2")].map((h) => h.textContent),
      bandNow: [...document.querySelectorAll("section.set-sec")].find((s) => s.querySelector("h2")?.textContent === "帯を開け閉めするキー")?.querySelector(".set-row")?.textContent ?? null,
      stored: Object.fromEntries(Object.entries(localStorage).filter(([k]) => k.startsWith("ws."))),
    };
  });

const reqs = [];
page.on("request", (r) => reqs.push(new URL(r.url()).pathname));
await page.goto(base + "/", { waitUntil: "networkidle" });
await page.waitForTimeout(1500);
await page.evaluate(() => (location.hash = "#/chat")); // はじめの行き先は #/todo。書く欄のあるチャットへ移る
await page.waitForTimeout(1200);
const boot = await state();
ok("アプリが立ち上がる（書く欄が出て、例外がない）", boot.placeholder !== null, { placeholder: boot.placeholder, errors: errors.slice(0, 3) });
ok("既定の案内は Ctrl+Enter（Enter は改行）", boot.placeholder === "メッセージ（Ctrl+Enter で送る）", boot.placeholder);

// --- Enter の送り方（本物のキー操作）---
await page.click(".chat.talk .composer textarea");
await page.keyboard.type("abc");
await page.keyboard.press("Enter");
const afterEnter = await state();
ok("既定：Enter は改行（送らない）", afterEnter.value === "abc\n" && !afterEnter.toast, { value: afterEnter.value, toast: afterEnter.toast });

await page.keyboard.press("Control+Enter");
const afterCtrl = await state();
ok("既定：Ctrl+Enter で送る（つながっていないので知らせが出る）", /つながっていません/.test(afterCtrl.toast ?? ""), afterCtrl.toast);

// --- ⌘+, で設定 ---
await page.evaluate(() => document.activeElement?.blur());
await page.keyboard.press("Control+,");
await page.waitForTimeout(600);
const settings = await state();
ok("Ctrl+,（⌘+,）で設定が開く", settings.hash === "#/settings", settings.hash);
ok("設定に 3 つの項目が出る", ["Enter で送る", "TODO の詳細の幅", "帯を開け閉めするキー"].every((t) => settings.sections.includes(t)), settings.sections);

// 入力欄の中では ⌘+, を効かせない
await page.evaluate(() => (location.hash = "#/chat"));
await page.waitForTimeout(400);
await page.click(".chat.talk .composer textarea");
await page.keyboard.press("Control+,");
await page.waitForTimeout(400);
const typing = await state();
ok("入力欄に字を打っている間は ⌘+, が効かない", typing.hash === "#/chat", typing.hash);
await page.evaluate(() => (location.hash = "#/settings"));
await page.waitForTimeout(500);

// --- Enter で送るをオンにすると、その場で効く ---
ok("オンを押す", (await sectionButton("Enter で送る", "オン")) === "clicked");
await page.waitForTimeout(600);
const onState = await state();
ok("設定は ws.enterSend=true に控える", onState.stored["ws.enterSend"] === "true", onState.stored["ws.enterSend"]);
await page.evaluate(() => (location.hash = "#/chat"));
await page.waitForTimeout(600);
const onChat = await state();
ok("案内の文が Enter で送るに替わる", onChat.placeholder === "メッセージ（Enter で送る・Shift+Enter で改行）", onChat.placeholder);
await page.click(".chat.talk .composer textarea");
await page.evaluate(() => {
  const ta = document.querySelector(".chat.talk .composer textarea");
  ta.value = "";
  ta.dispatchEvent(new Event("input", { bubbles: true }));
});
await page.keyboard.type("abc");
await page.keyboard.press("Shift+Enter");
const shiftEnter = await state();
ok("オン：Shift+Enter は改行", shiftEnter.value === "abc\n", shiftEnter.value);
await page.keyboard.type("xyz");
await page.keyboard.press("Enter");
const enterOn = await state();
ok("オン：Enter で送る（つながっていないので知らせが出て、文は欄に残る）", /つながっていません/.test(enterOn.toast ?? ""), { value: enterOn.value, toast: enterOn.toast });

// --- 再読み込みしても残る ---
await page.reload({ waitUntil: "networkidle" });
await page.waitForTimeout(1500);
const reloaded = await state();
ok("再読み込みしても控えが残る", reloaded.stored["ws.enterSend"] === "true" && reloaded.placeholder === "メッセージ（Enter で送る・Shift+Enter で改行）", { stored: reloaded.stored["ws.enterSend"], placeholder: reloaded.placeholder });

// --- TODO の詳細の幅 ---
const width = async () => {
  await page.evaluate(() => (document.getElementById("todoDlg").hidden = false));
  await page.waitForTimeout(200);
  const w = await page.evaluate(() => Math.round(document.querySelector("#todoDlg .todo-dlg-box").getBoundingClientRect().width));
  await page.evaluate(() => (document.getElementById("todoDlg").hidden = true));
  return w;
};
await page.evaluate(() => (location.hash = "#/settings"));
await page.waitForTimeout(600);
const w0 = await width();
ok("既定の幅は 640px", w0 === 640, w0);
ok("ワイドを押す", (await sectionButton("TODO の詳細の幅", "ワイド（860px）")) === "clicked");
await page.waitForTimeout(600);
const wide = await width();
ok("ワイドは 860px", wide === 860, wide);
await page.setViewportSize({ width: 500, height: 800 });
await page.waitForTimeout(400);
const narrow = await width();
ok("狭い画面ではワイドでも画面いっぱい（500px 未満）", narrow < 500 && narrow > 400, narrow);
await page.setViewportSize({ width: 1200, height: 900 });
await page.waitForTimeout(400);
ok("標準に戻す", (await sectionButton("TODO の詳細の幅", "標準（640px）")) === "clicked");
await page.waitForTimeout(600);
const normal = await width();
ok("標準に戻すと 640px", normal === 640, normal);

// --- 帯のキーを画面で受け付ける ---
ok("キーを変えるを押す", (await sectionButton("帯を開け閉めするキー", "キーを変える")) === "clicked");
await page.waitForTimeout(300);
const listening = await state();
ok("押してくださいの案内が出る", /キーを押してください/.test(listening.bandNow ?? ""), listening.bandNow);
await page.keyboard.press("Escape");
await page.waitForTimeout(300);
const cancelled = await state();
ok("Esc でやめる（控えは変わらない・案内が戻る）", cancelled.bandNow === "いまは ⌥B です" && cancelled.stored["ws.band.key"] === undefined, { bandNow: cancelled.bandNow, stored: cancelled.stored["ws.band.key"] });

await sectionButton("帯を開け閉めするキー", "キーを変える");
await page.waitForTimeout(300);
await page.keyboard.press("Control+j");
await page.waitForTimeout(400);
const captured = await state();
ok("押した組合せ（⌃J）を控える", captured.stored["ws.band.key"] === '{"code":"KeyJ","alt":false,"ctrl":true,"meta":false,"shift":false}', captured.stored["ws.band.key"]);
ok("いまのキーとして ⌃J を出す", captured.bandNow === "いまは ⌃J です", captured.bandNow);
const match = await page.evaluate(async () => {
  const tags = await import("/js/views/todo-tags.js");
  const spec = JSON.parse(localStorage.getItem("ws.band.key"));
  return {
    newKey: tags.bandKeyMatches(spec, { code: "KeyJ", altKey: false, ctrlKey: true, metaKey: false, shiftKey: false }),
    oldKey: tags.bandKeyMatches(spec, { code: "KeyB", altKey: true, ctrlKey: false, metaKey: false, shiftKey: false }),
  };
});
ok("帯の側（#113 の todo-tags.js）の一致判定：新しいキーは一致し、既定の ⌥B は一致しない", match.newKey === true && match.oldKey === false, match);

// 変えたキーが、本物の talk.js の受け口に通るか（一致したときだけ preventDefault する。帯のデータは要らない）
await page.evaluate(() => (location.hash = "#/chat"));
await page.waitForTimeout(600);
const fired = await page.evaluate(() => {
  const send = (opts) => {
    const e = new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...opts });
    document.body.dispatchEvent(e);
    return e.defaultPrevented;
  };
  return { newKey: send({ code: "KeyJ", ctrlKey: true }), oldKey: send({ code: "KeyB", altKey: true }) };
});
ok("変えたキー（⌃J）は帯の受け口に通り、既定の ⌥B は通らない", fired.newKey === true && fired.oldKey === false, fired);

await page.evaluate(() => (location.hash = "#/settings"));
await page.waitForTimeout(600);
await page.screenshot({ path: "/tmp/check114/settings.png", fullPage: true });
await page.evaluate(() => (location.hash = "#/chat"));
await page.waitForTimeout(600);
await page.screenshot({ path: "/tmp/check114/chat.png" });

ok("設定の読み書きでサーバーに送っていない（/api への要求がない）", reqs.filter((p) => p.startsWith("/api")).length === 0, reqs.filter((p) => p.startsWith("/api")));
ok("例外・コンソールのエラーが出ていない", errors.length === 0, errors.slice(0, 5));

await browser.close();
for (const r of out) console.log(`${r.ok ? "OK  " : "NG  "} ${r.name} — ${JSON.stringify(r.detail)}`);
console.log(`\n${out.filter((r) => r.ok).length}/${out.length} ok`);
