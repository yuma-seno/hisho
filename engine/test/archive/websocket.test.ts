import "./preload.ts";
// WebSocket の見本の部品（adapters/websocket）。設定・絞り込み・extract の差し替え・ワークスペースの部品の読み込みは関数を直接呼ぶ。
// 本物の Edge（headless。置き場所は preload の一時フォルダ）を起こすのは最後の 1 本だけ。127.0.0.1 の小さなサーバーにつなぎ、外のサイトには繋がない。
import { afterEach, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync, copyFileSync, rmdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadAdapterDir, mergeAdapters } from "../../lib/archive/adapters/registry.ts";
import { createWebsocketSource, parseWebsocketConfig, type WebsocketDeps } from "../../lib/archive/adapters/websocket/source.ts";
import type { Frame } from "../../lib/archive/adapters/websocket/extract.ts";
import { makeEdge, openBrowser, heldNow } from "../../lib/archive/shared/browser/browser.ts";
import { ensureCoreLink } from "../../lib/archive/lib/core-link.ts";
import { partsAdaptersDir, partsCoreLink } from "../../lib/archive/lib/parts-dirs.ts";
import { holder } from "../../lib/archive/lib/lock.ts";
import { EDGE_LOCK, EDGE_PID } from "../../lib/archive/lib/paths.ts";
import { ReadError } from "../../lib/archive/lib/source.ts";
import { buildSources, readerDeps, realClock } from "../../lib/archive/lib/sources.ts";
import { WS_STUB_JS, wsStubJs } from "../../lib/archive/shared/browser/ws-guard.ts";
import { clearHold } from "../../lib/archive/shared/browser/ws-hold.ts";
import { fakeDeps, MemStore } from "./fake-source.ts";
import { ADAPTERS, tempDb } from "./fake.ts";

afterEach(() => void clearHold());

const URL0 = "https://chat.example.test/app?token=SECRET";
const frame = (payload: unknown, url = "wss://chat.example.test/socket?token=SECRET"): Frame => {
  const text = typeof payload === "string" ? payload : JSON.stringify(payload);
  let json: unknown = null;
  try { json = JSON.parse(text); } catch {}
  return { url, payload: text, json, atMs: Date.UTC(2026, 10, 20, 3, 0, 0) };
};
function make(cfg: Record<string, unknown> = {}, extract?: Parameters<typeof createWebsocketSource>[3]) {
  const d = fakeDeps();
  const logs: string[] = [];
  const src = createWebsocketSource("w", { label: "W", url: URL0, ...cfg }, { ...(d as unknown as WebsocketDeps), log: (s) => logs.push(s) }, extract);
  return { src, store: d.store as MemStore, logs };
}
const texts = (store: MemStore) => [...store.rows.values()].map((r) => `${r.item.id}:${r.item.text}`).sort();

describe("設定の形", () => {
  test("url だけで作れ、既定が入る（間隔 300 秒・受け取り 60 秒・通すホストはページのホスト）", () => {
    const c = parseWebsocketConfig({ url: "https://chat.example.test/app" });
    expect(c).toMatchObject({ label: "WebSocket", intervalMs: 300_000, listenMs: 60_000, socketHosts: ["chat.example.test"], place: "chat.example.test", urlIncludes: null, payloadIncludes: null });
  });
  test.each([
    [{}, /url/],
    [{ url: "ftp://x.test/" }, /http か https/],
    [{ url: "not a url" }, /アドレスでない/],
    [{ url: "https://x.test/", intervalSec: 5 }, /intervalSec/],
    [{ url: "https://x.test/", intervalSec: 60, listenSec: 120 }, /listenSec は intervalSec 以下/],
    [{ url: "https://x.test/", socketHosts: [] }, /socketHosts/],
    [{ url: "https://x.test/", socketHosts: ["a?.test"] }, /socketHosts/],
    [{ url: "https://x.test/", urlIncludes: 3 }, /urlIncludes/],
  ])("形の違いは直す所が分かる文で断る：%j", (cfg, re) => {
    expect(() => parseWebsocketConfig(cfg)).toThrow(re);
  });
});

describe("フレームの絞り込みと取り出し（関数を直接呼ぶ）", () => {
  test("既定の extract：形に合うフレームが入り、場所・時刻・送り主・リンクが付く。宛先のトークンは保存に残らない", () => {
    const { src, store } = make();
    const r = src.ingest(frame({ id: "m1", text: "こんにちは", sender: "u1", name: "Alice", room: "r1", at: "2026-11-20T05:00:00Z", url: "https://chat.example.test/m/1" }));
    expect(r).toMatchObject({ matched: true, saved: 1, failed: false });
    const row = store.rows.get(["w", "r1", "m1"].join("\u0000"))!.item;
    expect(row).toMatchObject({ type: "WebSocket", text: "こんにちは", sender: "u1", senderName: "Alice", arrivalMs: Date.UTC(2026, 10, 20, 5, 0, 0) });
    expect(JSON.stringify(row.raw)).not.toContain("SECRET");
    expect((row.raw as any).socket).toBe("wss://chat.example.test/socket");
  });
  test("既定の extract：配列・{ messages } も拾い、room がなければ設定の place（なければページのホスト）。id がなければ中身から作り、同じものは 1 件", () => {
    const { src, store } = make({ place: "lobby" });
    src.ingest(frame({ messages: [{ id: "a", text: "A" }, { id: "b", text: "B", room: "r2" }] }));
    src.ingest(frame([{ text: "ID なし", sender: "u" }]));
    src.ingest(frame([{ text: "ID なし", sender: "u" }]));
    expect([...store.rows.keys()].map((k) => k.split("\u0000").slice(1, 2)[0]).sort()).toEqual(["lobby", "lobby", "r2"]);
    expect(store.counts("w").messages).toBe(3);
  });
  test("条件に合わないフレームは入らない：urlIncludes（宛先）・payloadIncludes（中身）。合わないものは extract にも渡さない", () => {
    let called = 0;
    const { src, store } = make({ urlIncludes: "/room", payloadIncludes: '"kind":"chat"' }, { extract: (f) => { called++; return [{ id: String((f.json as any).id), text: "t" }]; } });
    expect(src.ingest(frame({ kind: "chat", id: "1" }, "wss://chat.example.test/other")).matched).toBe(false);
    expect(src.ingest(frame({ kind: "presence", id: "2" }, "wss://chat.example.test/room")).matched).toBe(false);
    expect(called).toBe(0);
    expect(src.ingest(frame({ kind: "chat", id: "3" }, "wss://chat.example.test/room?x=1")).saved).toBe(1);
    expect(texts(store)).toEqual(["3:t"]);
  });
  test("JSON でないフレーム・投稿でないフレームは、拾っても何も入れず、失敗にもしない", () => {
    const { src, store } = make();
    expect(src.ingest(frame("pong"))).toMatchObject({ matched: true, saved: 0, failed: false });
    expect(src.ingest(frame({ type: "presence", users: [1, 2] }))).toMatchObject({ saved: 0, failed: false });
    expect(store.counts("w").messages).toBe(0);
  });
  test("extract を差し替えると取り出し方が変わる（同じフレームが別の投稿になる）", () => {
    const f = frame({ ev: "msg", d: { k: "z9", body: "差し替え後", who: "bob" } });
    const dflt = make();
    expect(dflt.src.ingest(f).saved).toBe(0); // 既定の形ではない
    const mine = make({}, { extract: (fr) => { const d = (fr.json as any)?.d; return d ? [{ id: d.k, text: d.body, sender: d.who }] : null; } });
    expect(mine.src.ingest(f).saved).toBe(1);
    expect(texts(mine.store)).toEqual(["z9:差し替え後"]);
    expect([...mine.store.rows.values()][0]!.item.sender).toBe("bob");
  });
  test("extract が投げたフレームは飛ばして数え（failed）、ほかのフレームは入る。id・text のない投稿は入れない", () => {
    let n = 0;
    const { src, store, logs } = make({}, { extract: (f) => { if (n++ === 0) throw new Error("形が違う"); return [{ id: "ok", text: "t" }, { id: "", text: "x" } as never, { id: "no-text" } as never]; } });
    expect(src.ingest(frame({}))).toMatchObject({ matched: true, saved: 0, failed: true });
    expect(logs.join()).toContain("extract が落ちた");
    expect(src.ingest(frame({}))).toMatchObject({ saved: 1, skipped: 2, failed: false });
    expect(texts(store)).toEqual(["ok:t"]);
  });
  test("読む先の項目：知らせの条件・リンク・書き込みは通さない", () => {
    const { src } = make();
    expect(src.newsCondition()).toEqual({ sql: "m.type = ?", params: ["WebSocket"] });
    expect(src.allowWrite({ method: "POST", url: "https://chat.example.test/x" })).toBe(false);
    expect(src.link("p", "i")).toBe("https://chat.example.test/app"); // クエリ（トークン）は付けない
    expect(src.intervalMs).toBe(300_000);
    expect(src.staleMs).toBeGreaterThanOrEqual(src.intervalMs);
  });
});

describe("WebSocket を通す差し替え（ブラウザは起こさない）", () => {
  test("allow が空なら、今までの差し替えと同じ文字列（既定の守りは変わらない）", () => {
    expect(wsStubJs()).toBe(WS_STUB_JS);
    expect(wsStubJs([])).toBe(WS_STUB_JS);
  });
  test("allow があれば、そのホストだけを本物に通す規則（ワイルドカードは x 自身にも当たる）が入る。書き方の誤りは断る", () => {
    const js = wsStubJs(["*.Example.test", "127.0.0.1"]);
    expect(js).toContain("new Proxy(Real");
    expect(js).toContain("\\\\.example\\\\.test");
    expect(js).toContain("^example\\\\.test$");
    expect(js).toContain("^127\\\\.0\\\\.0\\\\.1$");
    expect(() => wsStubJs(["a?.test"])).toThrow(/\?/);
  });
});

describe("登録とワークスペースの部品", () => {
  test("プラグインに入っている部品に websocket がある。設定に書いた読む先が作られ、形が違えば理由つきの設定の誤りの読む先になる", async () => {
    expect(ADAPTERS.map((a) => a.name)).toContain("websocket");
    const base = { userName: "山田", nameRe: "山田" };
    const build = (cfg: Record<string, unknown>) => {
      const sources = { ws: { label: "ws", adapter: "websocket", ...cfg } };
      return buildSources({ ...base, sources }, ADAPTERS, readerDeps(tempDb(), { ...base, sources }));
    };
    expect(build({ url: "https://chat.example.test/" }).map((s) => s.key)).toEqual(["ws"]);
    const err = await build({})[0]!.readRound(new AbortController().signal).then(() => null, (e) => e);
    expect([err.kind, err.detail]).toEqual(["config", expect.stringMatching(/url/)]);
  });
  test("README の index.ts をワークスペースの receivers/adapters/ に置き、extract.ts を写して書き換えると、その部品が使われる（receivers/.core は今のプラグインの根へのジャンクション）", async () => {
    const ws = mkdtempSync(join(tmpdir(), "chat-archive-wsparts-"));
    const dir = join(partsAdaptersDir(ws), "my-chat");
    mkdirSync(dir, { recursive: true });
    const readme = readFileSync(join(import.meta.dir, "../../lib/archive/adapters/websocket/README.md"), "utf8");
    const snippet = /```ts\n([\s\S]*?)```/.exec(readme)![1]!;
    writeFileSync(join(dir, "index.ts"), snippet);
    copyFileSync(join(import.meta.dir, "../../lib/archive/adapters/websocket/extract.ts"), join(dir, "extract.ts"));
    // 写した extract.ts を、自分のサイトの形に書き換える
    writeFileSync(join(dir, "extract.ts"), readFileSync(join(dir, "extract.ts"), "utf8").replace("export const extract: Extract = (frame) => {", "export const extract: Extract = (frame) => {\n  const m = /^say:(\\w+):(.*)$/.exec(frame.payload);\n  if (m) return [{ id: m[1]!, text: m[2]! }];"));
    const link = partsCoreLink(ws);
    try {
      expect(ensureCoreLink({ create: false, link })).toBe("linked");
      const mine = await loadAdapterDir(partsAdaptersDir(ws));
      expect(mine.map((a) => a.name)).toEqual(["my-chat"]);
      const merged = mergeAdapters(ADAPTERS, mine);
      expect(merged.map((a) => a.name)).toEqual([...ADAPTERS.map((a) => a.name), "my-chat"]);
      const d = fakeDeps();
      const src = mine[0]!.create("w", { label: "W", url: URL0 }, d) as ReturnType<typeof createWebsocketSource>;
      expect(src.ingest(frame("say:x1:家の取り出し")).saved).toBe(1);
      expect(src.ingest(frame({ id: "j1", text: "もとの形も読める" })).saved).toBe(1);
      expect(texts(d.store as MemStore)).toEqual(["j1:もとの形も読める", "x1:家の取り出し"]);
    } finally {
      try { rmdirSync(link); } catch {} // ジャンクションだけを外す（中身には触れない）
    }
  });
});

// ---- 本物の Edge（1 本だけ） ----
const alive = (pid: number) => { try { process.kill(pid, 0); return true; } catch { return false; } };
const CHAT = (id: string, text: string, extra: object = {}) => JSON.stringify({ kind: "chat", id, text, ...extra });

describe("本物のブラウザ", () => {
  test("手元の WebSocket サーバーのフレームが新着に入る・条件に合わないものは入らない・通していないホストには作られない・すり抜けたら失敗して印が書かれる。終わったら Edge が残らない", async () => {
    const upgrades: string[] = []; // 「Host ヘッダの値 パス」
    let srv!: Bun.Server<{ path: string }>;
    srv = Bun.serve<{ path: string }>({
      hostname: "127.0.0.1",
      port: 0,
      fetch(req, server) {
        const u = new URL(req.url);
        if (u.pathname === "/page")
          return new Response(`<!doctype html><script>
            for (const p of ['/chat?token=SECRET', '/other']) new WebSocket('ws://' + location.host + p);
            new WebSocket('ws://localhost:${srv.port}/chat'); // 通していないホスト。差し替えで止まり、サーバーには届かない
          </script>`, { headers: { "content-type": "text/html" } });
        if (u.pathname === "/leak")
          return new Response(`<!doctype html><script>new WebSocket('ws://localhost:${srv.port}/chat');</script>`, { headers: { "content-type": "text/html" } });
        if (server.upgrade(req, { data: { path: u.pathname } })) {
          upgrades.push(`${req.headers.get("host")!.split(":")[0]} ${u.pathname}`);
          return;
        }
        return new Response("no", { status: 400 });
      },
      websocket: {
        open(ws) {
          if (ws.data.path === "/chat") {
            ws.send(CHAT("m1", "こんにちは", { sender: "u1", name: "Alice", room: "r1" }));
            ws.send(JSON.stringify({ kind: "presence", id: "p1", text: "online" })); // 中身の条件に合わない
            ws.send("not json"); // 投稿ではない
            ws.send(CHAT("m2", "二つ目"));
          } else ws.send(CHAT("o1", "別の宛先")); // 宛先の条件に合わない
        },
        message() {},
      },
    });
    const pids: number[] = [];
    let wsGuardTest: Parameters<typeof openBrowser>[0]["wsGuardTest"];
    const open: typeof openBrowser = (o) => openBrowser({ ...o, wsGuardTest: { ...wsGuardTest, trace: (e) => { if (e.startsWith("spawned:")) pids.push(Number(e.slice(8))); } } });
    const edge = makeEdge(undefined, () => false, [], undefined, open);
    const db = tempDb();
    const deps = (): WebsocketDeps => ({ store: db, edge, alerts: fakeDeps().alerts, status: fakeDeps().status, clock: realClock, progress: () => {}, log: () => {} });
    const base = `http://127.0.0.1:${srv.port}`;
    try {
      // 1 回目：通常の守り。127.0.0.1 だけ通す
      const src = createWebsocketSource("w", { label: "W", url: `${base}/page`, listenSec: 3, urlIncludes: "/chat", payloadIncludes: '"kind":"chat"' }, deps());
      await src.readRound(new AbortController().signal);
      const rows = db.query("SELECT place, id, text, sender, json_extract(raw, '$.socket') AS socket FROM messages WHERE source='w' ORDER BY id") as any[];
      expect(rows.map((r) => `${r.place}|${r.id}|${r.text}`)).toEqual(["r1|m1|こんにちは", "127.0.0.1|m2|二つ目"]);
      expect(rows[0].socket).toBe(`ws://127.0.0.1:${srv.port}/chat`); // トークンは残らない
      expect(rows[0].sender).toBe("u1");
      expect(upgrades.filter((u) => u.startsWith("localhost"))).toEqual([]); // 通していないホストには、サーバーへ届いていない
      expect(upgrades.sort()).toEqual(["127.0.0.1 /chat", "127.0.0.1 /other"]);
      expect(heldNow()).toBeNull();
      expect(existsSync(EDGE_PID)).toBe(false);
      expect(holder(EDGE_LOCK)).toBe(0);

      // 2 回目：差し替えを外して、通していないホストに WebSocket が作られる状況にする。核の決まりどおり失敗になり、止める印が書かれる
      wsGuardTest = { skipPageStub: true };
      const src2 = createWebsocketSource("w2", { label: "W2", url: `${base}/leak`, listenSec: 3 }, deps());
      const e = await src2.readRound(new AbortController().signal).catch((x) => x);
      expect(e).toBeInstanceOf(ReadError);
      expect(e.kind).toBe("network");
      expect(e.detail).toContain("WebSocket が作られた");
      expect(e.detail).toContain("localhost");
      expect(heldNow()).not.toBeNull();
      expect(existsSync(EDGE_PID)).toBe(false);
      expect(holder(EDGE_LOCK)).toBe(0);
    } finally {
      srv.stop(true);
    }
    // 起こした Edge の本体が、残っていない
    expect(pids.length).toBe(2);
    for (const end = Date.now() + 10_000; Date.now() < end && pids.some(alive); ) await Bun.sleep(100);
    expect(pids.filter(alive)).toEqual([]);
  }, 90_000);
});
