// 画面の動きを見るための、偽のサーバー（engine/public を配り、WebSocket で机とチャットの窓を返す）。
// 本物のサーバー（engine/lib）には触らない。押し込みは /push?todo=t1 で。
import { existsSync } from "node:fs";
import { extname, join } from "node:path";

const PUB = "/home/runner/work/hisho/hisho/engine/public";
const TYPES: Record<string, string> = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png" };

const at = (n: number) => new Date(2026, 11, 9, 10, n, 0).getTime();
const mk = (n: number, todos: string[], text: string, by = "secretary") => ({ id: `m${n}`, by, text, ts: at(n), todos });
let items: any[] = [
  mk(1, ["t1"], "t1 の話を始めます"),
  mk(2, ["t1"], "t1 の続き"),
  mk(3, ["t1", "t2"], "t1 と t2"),
  mk(4, ["t2"], "t2 の続き"),
  mk(5, [], "付け先なし"),
  mk(6, ["t1"], "t1 の別の帯"),
  mk(7, ["t1"], "t1 の続き"),
  mk(8, ["t2"], "t2 の別の帯"),
  mk(9, [], "終わり"),
];
let next = 10;
const todos = [
  { id: "t1", turn: "you", priority: 50, title: "帯の畳み", ok: { turn: true, priority: true } },
  { id: "t2", turn: "working", priority: 40, title: "設定の画面", ok: { turn: true, priority: true } },
];
const desk = () => ({
  type: "desk",
  turns: [["you", "あなたの番"], ["waiting", "人待ち"], ["working", "秘書が対応中"]],
  turnNames: { you: "あなたの番", waiting: "人待ち", working: "秘書が対応中" },
  turnNow: {},
  badDue: [],
  todos,
  next: null,
  changes: [],
  steps: {},
  works: [],
  todoChat: {},
  chatLast: items.at(-1)?.id ?? "",
  chatRead: "",
});
const chat = (before?: string, limit = 50) => {
  const list = before ? items.filter((m) => Number(m.id.slice(1)) < Number(before.slice(1))) : items;
  return { type: "chat", items: list.slice(-limit), hasMore: list.length > limit, ...(before ? { before } : {}) };
};

const clients = new Set<any>();
const send = (ws: any, m: unknown) => ws.send(JSON.stringify(m));
const broadcast = (m: unknown) => {
  for (const ws of clients) ws.send(JSON.stringify(m));
};

const server = Bun.serve({
  port: 8799,
  fetch(req, srv) {
    const url = new URL(req.url);
    if (url.pathname === "/ws") return srv.upgrade(req) ? undefined : new Response("no", { status: 400 });
    if (url.pathname === "/push") {
      const todo = url.searchParams.get("todo");
      const item = mk(next++, todo ? [todo] : [], `押し込み ${next - 1}`);
      items = [...items, item];
      broadcast({ type: "chatItem", item });
      return new Response("ok");
    }
    if (url.pathname === "/reset") {
      items = items.slice(0, 9);
      next = 10;
      return new Response("ok");
    }
    const rel = url.pathname === "/" ? "/index.html" : url.pathname;
    const file = join(PUB, rel);
    if (!existsSync(file)) return new Response("not found", { status: 404 });
    return new Response(Bun.file(file), { headers: { "content-type": TYPES[extname(file)] ?? "application/octet-stream" } });
  },
  websocket: {
    open(ws) {
      clients.add(ws);
      send(ws, { type: "sessions", ver: "0.4.0", agents: [], retired: [], saveError: "", push: { key: "", devices: 0 }, usage: null, work: { on: true, since: "" }, pause: { on: false, since: "" } });
    },
    close(ws) {
      clients.delete(ws);
    },
    message(ws, raw) {
      let m: any;
      try {
        m = JSON.parse(String(raw));
      } catch {
        return;
      }
      if (m.type === "desk") send(ws, desk());
      else if (m.type === "chatRange") send(ws, chat(m.before, m.limit));
      else if (m.type === "refs") send(ws, { type: "refs", works: {}, todos: {} });
    },
  },
});
console.log(`listening ${server.port}`);
