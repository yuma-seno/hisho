const root = process.cwd();
const { setup, node } = await import(root + "/test/node-helpers.ts");
const { chromium } = await import(root + "/../node_modules/playwright-core/index.js");
const Q = { quote: "お願い" };
const leaf = (id: string, title: string, o = {}) => node(id, { title, in: "t1", ...o });
const { desk } = setup({
  nodes: [
    node("t1", { title: "新料金プランを公開する", priority: undefined }),
    leaf("a", "料金表の案を決める", { kind: "hand", ...Q }),
    leaf("b", "法務の確認を待つ", { kind: "wait", who: "佐藤さん（法務）", due: "2027-01-08" }),
    leaf("c", "告知文の下書きを作る", { kind: "ai", who: "資料係" }),
    node("box", { title: "決済の切り替えを終える", in: "t1", priority: undefined }),
    node("d", { title: "決済会社の審査を待つ", in: "box", kind: "wait", who: "決済会社" }),
    node("e", { title: "請求の仕組みを直す", in: "box", kind: "wait", who: "開発チーム" }),
  ],
});
const server = Bun.serve({
  port: 0,
  fetch(req, s) {
    const p = new URL(req.url).pathname;
    if (p === "/ws") return s.upgrade(req) ? undefined : new Response("", { status: 400 });
    return new Response(Bun.file(root + "/public" + (p === "/" ? "/index.html" : p)));
  },
  websocket: {
    open(ws) {
      ws.send(JSON.stringify({ type: "sessions", agents: [], retired: [], runtimes: [] }));
      ws.send(JSON.stringify({ type: "desk", ...desk.snapshot() }));
    },
    message() {},
  },
});
const browser = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
const page = await browser.newPage({ viewport: { width: 1280, height: 780 }, serviceWorkers: "block" });
page.on("pageerror", (e: Error) => console.log("pageerror", e.message));
const order = () => page.$$eval(".fl-box", (els: any[]) => els.map((e) => ({ t: e.getAttribute("aria-label"), y: parseFloat(e.style.top), x: parseFloat(e.style.left) })).sort((a, b) => a.y - b.y).map((e) => e.t));
const shot = async (name: string) => {
  await page.goto("about:blank");
  await page.goto(`http://localhost:${server.port}/#/flow`);
  await page.waitForSelector(".fl-tag");
  await page.waitForTimeout(800);
  console.log(name, JSON.stringify(await order()));
  await page.screenshot({ path: `/tmp/atomaton-workspace/shot/${name}.png` });
};
await shot("before");
desk.edit("secretary", { ops: [{ op: "move", ids: ["box", "c", "b", "a"], in: "t1" }], summary: "s", detail: "d" });
await shot("after");
await browser.close();
server.stop();
process.exit(0);
