// WebSocket を横から読む取り込み口（見本）。専用の Edge で指定のページを開き、そのページが受け取った WebSocket のフレームを、
// ブラウザの側から（CDP の通信の記録として）受け取るだけ。こちらからは何も送らない（ページの通信に混ざらない・送信フレームは見ない）。
// 1 回の読み（readRound）＝ ページを開き、listenSec のあいだ受け取り、閉じる。次の回までの間のフレームは取れない（常時つなぎ続ける作りではない）。
// フレームのどれを拾うか：設定の urlIncludes・payloadIncludes（簡単な一致）。拾ったものから投稿を取り出すのは extract（extract.ts。差し替える所）。
// WebSocket を止める核の守り（shared/browser/ws-guard.ts）のうち、見る先のホスト（socketHosts。既定はページのホスト）だけを通す（open の allowSockets）。ほかの宛先に作られたら、核の決まりどおりすり抜けとして止まる。
import { leakDetail, ReadError, type Item, type ItemStore, type NewsItem, type Source, type SourceAlerts, type SourceStatus, type EdgeBrowser, type Clock } from "../api.ts";
import { extract as defaultExtract, type Extract, type Frame, type Post } from "./extract.ts";

export const TYPE = "WebSocket"; // messages.type
export const DEFAULT_INTERVAL_SEC = 300;
export const MIN_INTERVAL_SEC = 30;
export const DEFAULT_LISTEN_SEC = 60;
const MAX_LISTEN_SEC = 600;
const TEXT_MAX = 2000;

export type WebsocketCfg = {
  label: string;
  url: string; // 開くページ
  intervalMs: number;
  listenMs: number;
  socketHosts: string[]; // WebSocket を通すホスト（既定はページのホスト）
  urlIncludes: string | null; // WebSocket の宛先にこの文字があるものだけ拾う
  payloadIncludes: string | null; // フレームの中身にこの文字があるものだけ拾う
  place: string; // 場所の既定（Post.place がないとき）
};

const strOpt = (c: Record<string, unknown>, k: string): string | null => {
  const v = c[k];
  if (v === undefined || v === null) return null;
  if (typeof v !== "string" || !v) throw new Error(`websocket の設定 ${k} は空でない文字列にする`);
  return v;
};
const secOpt = (c: Record<string, unknown>, k: string, def: number, min: number, max: number): number => {
  const v = c[k] ?? def;
  if (typeof v !== "number" || !Number.isFinite(v) || v < min || v > max) throw new Error(`websocket の設定 ${k} は ${min}〜${max} の数にする`);
  return v;
};

// 設定の形を確かめる（違えば、直す所が分かる文で投げる）
export function parseWebsocketConfig(cfg: unknown): WebsocketCfg {
  if (typeof cfg !== "object" || !cfg || Array.isArray(cfg)) throw new Error("websocket の設定がオブジェクトでない");
  const c = cfg as Record<string, unknown>;
  const url = strOpt(c, "url");
  if (!url) throw new Error("websocket の設定 url（開くページ）がない");
  let u: URL;
  try { u = new URL(url); } catch { throw new Error(`websocket の設定 url がアドレスでない（${url.slice(0, 40)}）`); }
  if (u.protocol !== "http:" && u.protocol !== "https:") throw new Error("websocket の設定 url は http か https のページにする");
  const intervalSec = secOpt(c, "intervalSec", DEFAULT_INTERVAL_SEC, MIN_INTERVAL_SEC, 86_400);
  const listenSec = secOpt(c, "listenSec", DEFAULT_LISTEN_SEC, 1, MAX_LISTEN_SEC);
  if (listenSec > intervalSec) throw new Error("websocket の設定 listenSec は intervalSec 以下にする");
  const hosts = c.socketHosts ?? [u.hostname];
  if (!Array.isArray(hosts) || !hosts.length || hosts.some((h) => typeof h !== "string" || !h || h.includes("?")))
    throw new Error("websocket の設定 socketHosts はホスト名の配列にする（*.example.com のように書ける。「?」は使えない）");
  if (c.label !== undefined && typeof c.label !== "string") throw new Error("websocket の設定 label は文字列にする");
  return {
    label: (c.label as string | undefined) ?? "WebSocket", url, intervalMs: intervalSec * 1000, listenMs: listenSec * 1000,
    socketHosts: hosts as string[], urlIncludes: strOpt(c, "urlIncludes"), payloadIncludes: strOpt(c, "payloadIncludes"), place: strOpt(c, "place") ?? u.hostname,
  };
}

// クエリ・かけらを除く（トークンが付くことがある。保存・記録には出さない）
export const bare = (url: string): string => {
  try { const u = new URL(url); u.search = ""; u.hash = ""; u.username = ""; u.password = ""; return u.href; } catch { return "(アドレスでない)"; }
};

const isLink = (s: unknown): s is string => typeof s === "string" && /^https?:\/\//i.test(s);

// 投稿 1 件を共通の表の 1 行にする。形が違えば（id・text がない）null
export function toItem(p: Post, frame: Frame, pageUrl: string): Item | null {
  if (!p || typeof p !== "object" || typeof p.id !== "string" || !p.id || typeof p.text !== "string" || !p.text) return null;
  const at = typeof p.atMs === "number" && Number.isFinite(p.atMs) ? p.atMs : frame.atMs;
  return {
    id: p.id, version: 1, type: TYPE, sender: p.sender ?? null, senderName: p.senderName ?? p.sender ?? null, composeMs: at, arrivalMs: at, editedMs: null, deleted: false,
    text: p.text.slice(0, TEXT_MAX),
    raw: { socket: bare(frame.url), link: isLink(p.url) ? p.url : bare(pageUrl) },
  };
}

export type IngestResult = { matched: boolean; saved: number; skipped: number; failed: boolean };
export type WebsocketDeps = {
  store: Pick<ItemStore, "putMany" | "query">;
  edge: EdgeBrowser;
  alerts: SourceAlerts;
  status: SourceStatus;
  clock: Clock;
  progress(): void;
  log(s: string): void;
};
export type WebsocketSource = Source & { ingest(frame: Frame): IngestResult };

const oneLine = (e: unknown) => String((e as any)?.message ?? e).split("\n")[0]!.slice(0, 200);

export function createWebsocketSource(key: string, cfgRaw: unknown, deps: WebsocketDeps, hooks: { extract?: Extract } = {}): WebsocketSource {
  const cfg = parseWebsocketConfig(cfgRaw);
  const extract = hooks.extract ?? defaultExtract;

  // フレーム 1 つを、条件に合えば取り出して入れる。合わなければ何もしない（matched=false）。取り出しが投げたら failed
  function ingest(frame: Frame): IngestResult {
    if (cfg.urlIncludes && !frame.url.includes(cfg.urlIncludes)) return { matched: false, saved: 0, skipped: 0, failed: false };
    if (cfg.payloadIncludes && !frame.payload.includes(cfg.payloadIncludes)) return { matched: false, saved: 0, skipped: 0, failed: false };
    let posts: Post[] | null | undefined;
    try {
      posts = extract(frame);
    } catch (e) {
      deps.log(`${key}：extract が落ちた（${oneLine(e)}）。そのフレームは飛ばす`);
      return { matched: true, saved: 0, skipped: 0, failed: true };
    }
    if (!posts?.length) return { matched: true, saved: 0, skipped: 0, failed: false };
    const byPlace = new Map<string, Item[]>();
    let skipped = 0;
    for (const p of posts) {
      const it = toItem(p, frame, cfg.url);
      if (!it) { skipped++; continue; }
      const place = (typeof p.place === "string" && p.place) || cfg.place;
      byPlace.set(place, [...(byPlace.get(place) ?? []), it]);
    }
    let saved = 0;
    for (const [place, items] of byPlace) {
      const r = deps.store.putMany(key, place, items, deps.clock.now());
      saved += r.new + r.updated;
    }
    if (skipped) deps.log(`${key}：id か text のない投稿を飛ばした（${skipped} 件）`);
    return { matched: true, saved, skipped, failed: false };
  }

  async function readRound(signal: AbortSignal): Promise<void> {
    let sess;
    try {
      sess = await deps.edge.open({ headless: true, signal, allowSockets: cfg.socketHosts });
    } catch (e) {
      if (signal.aborted) return;
      throw new ReadError("network", `Edge を開けない（${oneLine(e)}）`);
    }
    let matched = 0, failed = 0;
    let failure: unknown; // ここでは投げない。すり抜けで Edge を落とすと goto なども失敗するので、理由は下で選ぶ
    try {
      const page = await deps.edge.newPage(sess);
      page.on("websocket", (ws) => {
        ws.on("framereceived", ({ payload }) => {
          const text = typeof payload === "string" ? payload : Buffer.from(payload).toString("utf8");
          let json: unknown = null;
          try { json = JSON.parse(text); } catch {}
          const r = ingest({ url: ws.url(), payload: text, json, atMs: deps.clock.now() });
          if (r.matched) matched++;
          if (r.failed) failed++;
        });
      });
      try {
        await page.goto(cfg.url, { waitUntil: "load", timeout: 30_000 });
      } catch (e) {
        throw new ReadError("network", `ページを開けない（${bare(cfg.url)}：${oneLine(e)}）`);
      }
      // 受け取る。10 秒ごとに「進んでいる」と知らせる（固まりの見張り）。Edge が落とされたら（すり抜け）すぐ終わる
      const stop = AbortSignal.any([signal, sess.leakSignal]);
      for (let left = cfg.listenMs; left > 0 && !stop.aborted; ) {
        const step = Math.min(left, 10_000);
        await deps.clock.sleep(step, stop);
        left -= step;
        deps.progress();
      }
    } catch (e) {
      failure = e;
    } finally {
      await sess.close().catch(() => {});
    }
    const leak = leakDetail(sess);
    if (leak) throw new ReadError("network", leak);
    if (failure) {
      if (signal.aborted) return;
      throw failure instanceof ReadError ? failure : new ReadError("network", oneLine(failure));
    }
    // 拾ったフレームがあるのに、取り出しが全部落ちた＝サイトの形が変わったか、extract が合っていない
    if (matched > 0 && failed === matched) throw new ReadError("shape", `拾ったフレーム ${matched} 件の extract が全部落ちた`);
  }

  return {
    key, label: cfg.label, intervalMs: cfg.intervalMs, staleMs: Math.max(15 * 60_000, 5 * cfg.intervalMs),
    quietWorkHours: null, clearOnOk: ["shape"],
    readRound,
    ingest,
    newsCondition: () => ({ sql: "m.type = ?", params: [TYPE] }),
    urgentWhy: (_it: NewsItem) => null,
    mentionsMe: () => false,
    placeName: (place: string) => place,
    link(place: string, id: string): string {
      try {
        const r = deps.store.query("SELECT json_extract(raw, '$.link') AS u FROM messages WHERE source=? AND place=? AND id=?", [key, place, id])[0] as { u: unknown } | undefined;
        if (isLink(r?.u)) return r.u;
      } catch {}
      return bare(cfg.url);
    },
    ref: (place: string, id: string) => `${cfg.label} ${place}・${id}`,
    summary: (st: SourceStatus) => `${cfg.label} ${st.messages} 件`,
    allowWrite: () => false, // ページの書き込み（POST など）は通さない
  };
}
