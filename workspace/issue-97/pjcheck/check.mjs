// 一時の検証用（リポジトリの外）。TODO の一覧の切り替えと詳細の PJ を、本物の DOM で見る
import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.mjs";

const port = Number(process.argv[2]);
const out = {};
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const page = await browser.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => m.type() === "error" && errors.push("console: " + m.text()));
await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "networkidle" });
await page.waitForSelector(".group-sw button", { timeout: 5000 });

const read = () =>
  page.evaluate(() => ({
    switch: [...document.querySelectorAll(".group-sw button")].map((b) => [b.textContent, b.className, b.getAttribute("aria-pressed")]),
    sections: [...document.querySelectorAll(".todo-sec")].map((d) => ({
      head: d.querySelector("summary").textContent,
      open: d.open,
      rows: [...d.querySelectorAll(".todo-row-title")].map((x) => x.textContent),
    })),
    stored: localStorage.getItem("ws.todo.group"),
  }));

out.turnView = await read();

// 「PJ ごと」を押す
await page.click(".group-sw button:nth-child(2)");
out.afterClick = await read();

// 開け閉めを覚えるか（PJ の見出しを閉じる）
await page.click(".todo-sec:nth-of-type(1) > summary");
out.foldStored = await page.evaluate(() => localStorage.getItem("ws.fold"));

// 詳細に PJ が出るか
out.dialog = await page.evaluate(() => {
  window.__open("t1");
  return document.querySelector("#todoDlg .dlg-meta")?.textContent ?? "(なし)";
});
out.dialogNoPj = await page.evaluate(() => {
  window.__open("t3");
  return document.querySelector("#todoDlg .dlg-meta")?.textContent ?? "(なし)";
});

// 再読み込みしても PJ ごとのまま（この端末に覚える）
await page.reload({ waitUntil: "networkidle" });
await page.waitForSelector(".group-sw button", { timeout: 5000 });
out.afterReload = await read();
out.errors = errors;
console.log(JSON.stringify(out, null, 2));
await browser.close();
