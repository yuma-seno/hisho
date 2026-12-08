// ダイアログの見出し（題名＋右端の操作）が 1 行に収まるかを、実際のブラウザーで測る。
// index.html・style.css・js/app.js をそのまま配る（チャットの検索の見出しはアプリが作る本物を使う）。
// TODO の詳細の中身だけは、データ無しでは描かれないので todo-dialog.js と同じ形を流し込む。
import { chromium } from "/home/runner/work/hisho/hisho/node_modules/playwright-core/index.js";
import { readFileSync, existsSync } from "node:fs";
import { extname, join } from "node:path";

const ROOT = "/home/runner/work/hisho/hisho/engine/public";
const TYPES: Record<string, string> = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json" };

const server = Bun.serve({
  port: 0,
  hostname: "127.0.0.1",
  fetch(req) {
    const p = new URL(req.url).pathname;
    const f = join(ROOT, p === "/" ? "index.html" : p);
    if (!existsSync(f)) return new Response("no", { status: 404 });
    return new Response(readFileSync(f), { headers: { "content-type": TYPES[extname(f)] ?? "application/octet-stream" } });
  },
});

const LONG = "/home/runner/workspace/hisho/engine/lib/web/very-long-directory-name/another-deep-directory/an-even-longer-file-name-here.ts";
const LONG_TITLE = "とても長い題名がここに入って、右端の × が次の行に落ちないかを見るための文字列";

const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", args: ["--no-sandbox"] });
const widths = [1280, 900, 640, 480, 375, 320];
const rows: any[] = [];

for (const width of widths) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  await page.goto(`http://127.0.0.1:${server.port}/`, { waitUntil: "load" });
  await page.evaluate((v) => ((globalThis as any).__noApp = v), process.env.NO_APP === "1");
  if (process.env.EMULATE_JP === "1") await page.addStyleTag({ content: "* { letter-spacing: 2.89px !important; }" }); // 豆腐の字幅 0.78em を、日本語の字幅 1em に寄せる
  const setup = await page.evaluate(
    ({ LONG, LONG_TITLE }) => {
      const d = document as any;
      const el = (id: string) => d.getElementById(id) as HTMLElement;
      // --- #file: 長いパス＋画像の拡大縮小＋「アプリで開く」（兄弟 issue が足すボタン）を出した状態 ---
      el("fileTitle").textContent = LONG;
      el("imgZoom").hidden = false;
      el("imgZoomOut").textContent = "−";
      el("imgZoomIn").textContent = "+";
      const app = d.createElement("button");
      app.type = "button";
      app.className = "btn sm";
      app.textContent = "アプリで開く";
      if (!(globalThis as any).__noApp) el("fileCopy").before(app);
      // --- #usage: 題名の横に「取得 ○分前」 ---
      el("usageAt").textContent = "取得 5 分前";
      // --- 題名の長さで × が動かないこと（#search・#jump は題名が短いので、長い題名にして同じ仕組みを見る） ---
      for (const id of ["search", "jump"]) (d.querySelector(`#${id} .dlg-head > strong`) as HTMLElement).textContent = LONG_TITLE;
      // --- TODO の詳細（todo-dialog.js と同じ形。データ無しでは描かれないので流し込む） ---
      const host = el("todoDlg");
      host.hidden = false;
      const box = d.createElement("div");
      box.className = "todo-dlg-box";
      const top = d.createElement("div");
      top.className = "dlg-top";
      const id = d.createElement("span");
      id.className = "dlg-id";
      id.textContent = "t1423";
      const act = d.createElement("span");
      act.className = "dlg-top-act";
      for (const t of ["変化", "済んだにする"]) {
        const b = d.createElement("button");
        b.type = "button";
        b.className = "btn sm";
        b.textContent = t;
        act.append(b);
      }
      const close = d.createElement("button");
      close.type = "button";
      close.className = "icon-btn dlg-close";
      close.textContent = "×";
      top.append(id, act, close);
      const scroll = d.createElement("div");
      scroll.className = "dlg-scroll";
      const hd = d.createElement("div");
      hd.className = "dlg-head";
      const t = d.createElement("h2");
      t.className = "dlg-title";
      t.textContent = LONG_TITLE;
      const meta = d.createElement("div");
      meta.className = "dlg-meta";
      for (const s of ["あなた", "優先 高", "期限 12/25"]) {
        const sp = d.createElement("span");
        sp.className = "tag";
        sp.textContent = s;
        meta.append(sp);
      }
      hd.append(t, meta);
      scroll.append(hd);
      box.append(top, scroll);
      host.replaceChildren(box);
      const cs = d.querySelector("dialog.chat-search") as any;
      for (const id of ["search", "jump", "usage", "file"]) el(id).showModal();
      if (cs && !cs.open) cs.showModal();
      return { cs: !!cs, csOpen: cs?.open };
    },
    { LONG, LONG_TITLE },
  );
  rows.push({ width, setup });

  const out = await page.evaluate(() => {
    const rect = (el: Element) => el.getBoundingClientRect();
    const res: any[] = [];
    const heads: [string, string][] = [
      ["#file（画像）", "#file .dlg-head"],
      ["#search", "#search .dlg-head"],
      ["#jump", "#jump .dlg-head"],
      ["#usage", "#usage .dlg-head"],
      ["chat-search", "dialog.chat-search .cs-head"],
    ];
    for (const [name, q] of heads) {
      const head = document.querySelector(q) as HTMLElement | null;
      if (!head) { res.push({ name, error: "見つからない" }); continue; }
      const dlgEl = head.closest("dialog")!;
      const dr = rect(dlgEl);
      const cs = getComputedStyle(dlgEl);
      const innerRight = dr.right - parseFloat(cs.paddingRight);
      const kids = ([...head.children] as HTMLElement[]).filter((k) => !k.hidden && rect(k).width > 0);
      const boxes = kids.map((k) => ({ t: k.className || k.tagName, r: rect(k), scroll: k.scrollWidth, client: k.clientWidth }));
      const title = boxes[0];
      const rowOf = (r: DOMRect) => Math.round(r.top + r.height / 2);
      const rowsSet = new Set(boxes.map((b) => rowOf(b.r)));
      const split = rowsSet.size > 1;
      const past = boxes.filter((b) => b.r.right > innerRight + 1).map((b) => `${b.t} 右端 ${Math.round(b.r.right)} > 内側 ${Math.round(innerRight)}`);
      res.push({
        name,
        dlgOpen: (dlgEl as any).open,
        kids: boxes.map((b) => `${b.t}[${Math.round(b.r.left)},${rowOf(b.r)} ${Math.round(b.r.width)}x${Math.round(b.r.height)}]`).join(" | "),
        titleW: Math.round(title?.r.width ?? 0),
        elided: !!title && title.scroll > title.client + 1,
        sameRow: !split,
        past,
        headOverflow: head.scrollWidth > head.clientWidth + 1 || past.length > 0,
        dlgInner: [Math.round(dr.left + parseFloat(cs.paddingLeft)), Math.round(innerRight)],
      });
    }
    const box = document.querySelector("#todoDlg .todo-dlg-box") as HTMLElement;
    const top = document.querySelector("#todoDlg .dlg-top") as HTMLElement;
    const act = document.querySelector("#todoDlg .dlg-top-act") as HTMLElement;
    const cl = document.querySelector("#todoDlg .dlg-close") as HTMLElement;
    const ttl = document.querySelector("#todoDlg .dlg-title") as HTMLElement;
    const meta = document.querySelector("#todoDlg .dlg-meta") as HTMLElement;
    if (box && top && act && cl && ttl && meta) {
      const mid = (e: Element) => { const r = rect(e); return Math.round(r.top + r.height / 2); };
      const br = rect(box);
      res.push({
        name: "#todoDlg",
        topRowMid: [mid(top), mid(act), mid(cl)],
        actInside: rect(act).right <= br.right + 1 && rect(cl).right <= br.right + 1,
        topOneRow: mid(top) === mid(act) && mid(act) === mid(cl),
        titleOwnRow: rect(ttl).bottom <= rect(meta).top + 1, // 題名と札は縦積み（仕様）
        metaOneRow: rect(meta).height < rect(ttl).height / 2 + 20,
        overflowX: box.scrollWidth > box.clientWidth + 1,
      });
    }
    return res;
  });
  for (const r of out) rows.push({ width, ...r });
  await page.close();
}

for (const r of rows) console.log(JSON.stringify(r));
await browser.close();
server.stop(true);
