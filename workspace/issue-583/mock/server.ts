// 見た目確認用の小さなサーバー（本物の engine/public を配り、机は本物の Desk クラスで作る）。
// 本物の hisho（engine/main.ts）は動かさない：エージェントや実行体を起こすため。
// 配るもの：engine/public の全部。/ws：接続したら sessions（空のエージェント一覧）、desk（机の全体）、changesOpen（変化の一覧）、refLookup に答える。書くもの（todoDone など）は黙って捨てる。
// 机は頼まれるたびに sample/desk（または HISHO_MOCK_DESK）から読み直すので、make-sample.ts を直したら画面の再読み込みで反映する。
// 起動: /tmp/atomaton-workspace/mock/server.sh restart
import { join, normalize, resolve } from "node:path";
import { Desk } from "/home/runner/work/hisho/hisho/engine/lib/core/desk.ts";
import { fileDeskStore } from "/home/runner/work/hisho/hisho/engine/lib/adapters/files/desk-store.ts";

const PUBLIC = "/home/runner/work/hisho/hisho/engine/public";
const DESK_DIR = process.env.HISHO_MOCK_DESK ?? join(import.meta.dir, "sample", "desk");
const PORT = Number(process.env.PORT ?? 8765);

const readDesk = () => new Desk(fileDeskStore(DESK_DIR), () => {});

const sessions = {
  type: "sessions",
  ver: "mock",
  agents: [],
  retired: [],
  runtimes: [],
  saveError: "",
  push: { key: "", devices: 0 },
  usage: null,
  work: { on: true, since: "2027-01-01T00:00:00.000Z" },
  pause: { on: false },
  autoApprove: true,
};

type Msg = { type: string; [k: string]: unknown };
function answer(ws: { send(s: string): void }, raw: string) {
  let msg: Msg;
  try {
    msg = JSON.parse(raw);
  } catch {
    return;
  }
  const reply = (v: unknown) => ws.send(JSON.stringify(v));
  switch (msg.type) {
    case "desk":
      reply({ type: "desk", ...readDesk().snapshot() });
      break;
    case "changesOpen": {
      const node = typeof msg.node === "string" ? msg.node : undefined;
      const before = typeof msg.before === "string" ? msg.before : undefined;
      reply({ type: "changes", ...readDesk().changesPage(node, before), node, before });
      break;
    }
    case "todoOpen":
      reply({ type: "todoDetail", ...readDesk().todoDetailMsg(String(msg.id)) });
      break;
    case "refLookup":
      reply({ type: "refs", ...readDesk().lookupRefs(msg.ids as never, 50) });
      break;
    default:
      break; // 見るだけの画面なので、ほかの頼みは何もしない
  }
}

const server = Bun.serve({
  port: PORT,
  hostname: "127.0.0.1",
  async fetch(req, srv) {
    const url = new URL(req.url);
    if (url.pathname === "/ws") return srv.upgrade(req) ? undefined : new Response("upgrade failed", { status: 400 });
    let rel = decodeURIComponent(url.pathname);
    if (rel === "/" || rel === "") rel = "/index.html";
    const file = resolve(PUBLIC, "." + normalize(rel));
    if (!file.startsWith(PUBLIC + "/")) return new Response("forbidden", { status: 403 });
    const f = Bun.file(file);
    if (!(await f.exists())) return new Response("not found", { status: 404 });
    return new Response(f, { headers: { "cache-control": "no-store" } });
  },
  websocket: {
    open(ws) {
      ws.send(JSON.stringify(sessions));
    },
    message(ws, raw) {
      try {
        answer(ws, String(raw));
      } catch (e) {
        ws.send(JSON.stringify({ type: "toast", text: `mock: ${(e as Error).message}` }));
      }
    },
  },
});
console.log(`mock hisho UI: http://127.0.0.1:${server.port}/  （机: ${DESK_DIR}）`);
