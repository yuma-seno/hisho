// 一時の検証用（リポジトリの外）。engine/public を配り、/_h.html と /_h.js だけ差し替える
import { join } from "node:path";
const PUB = "/home/runner/work/hisho/hisho/engine/public";
const real = await Bun.file(join(PUB, "index.html")).text();
const html = real.replace('<script type="module" src="/js/app.js"></script>', '<script type="module" src="/_h.js"></script>');
const js = `
import { S } from "/js/state.js";
import { show } from "/js/views/todo.js";
import { open as openDlg } from "/js/views/todo-dialog.js";
const T = (id, turn, title, priority, pj) => ({ id, turn, title, priority, ...(pj ? { pj } : {}), createdAt: "2026-12-01T00:00:00.000Z", updatedAt: "2026-12-01T00:00:00.000Z" });
S.desk = {
  todos: [T("t1","you","経費の確認",50,"経費精算"), T("t2","waiting","採用の面接",40,"採用"), T("t3","you","ふつうの題",30), T("t4","working","経費の2件目",20,"経費精算")],
  works: [], todoChat: {}, changes: [], next: null, badDue: [], chatLast: "", chatRead: "",
  turns: [["you","あなたの番"],["waiting","人待ち"],["working","秘書が対応中"]],
  turnNames: { you: "あなたの番", waiting: "人待ち", working: "秘書が対応中" }, turnNow: {},
};
const ui = { setHead() {}, scroll() { return document.getElementById("todoList"); }, go() {} };
const host = document.createElement("div"); host.id = "todoList"; host.className = "scroll"; document.getElementById("main").append(host);
window.__ui = ui;
window.__open = (id) => openDlg(id, ui);
show({}, ui);
`;
Bun.serve({
  port: 38123,
  async fetch(req) {
    const p = new URL(req.url).pathname;
    if (p === "/" || p === "/_h.html") return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
    if (p === "/_h.js") return new Response(js, { headers: { "content-type": "text/javascript; charset=utf-8" } });
    const f = Bun.file(join(PUB, p));
    if (!(await f.exists())) return new Response("not found", { status: 404 });
    const type = p.endsWith(".js") ? "text/javascript; charset=utf-8" : p.endsWith(".css") ? "text/css; charset=utf-8" : undefined;
    return new Response(f, type ? { headers: { "content-type": type } } : undefined);
  },
}).port;
