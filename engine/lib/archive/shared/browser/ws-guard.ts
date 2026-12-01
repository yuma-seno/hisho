// WebSocket を止める（ページが開く常時接続の WebSocket を出さない）。層は 2 つ。
// 【主】名前解決を止める（shared/browser/browser.ts の denyHosts → Edge の --host-resolver-rules）。Edge の起動の時点から効くので、時間の競り合いがない。
//   宛先の一覧（取り込み口が持つ。Adapter.socketHosts）に載っているホストだけ。プロキシ経由では、この規則は効かない。
// 【補助】このファイル。ページ・iframe・Dedicated/Shared/Service Worker のどこからも、WebSocket を「つながらない偽物」に差し替える。
//   Playwright の routeWebSocket はページの本体にしか効かず、CDP の Network.setBlockedURLs はこの Edge では WebSocket を止めない。
//   そこで、ブラウザのデバッグ用 WebSocket に Playwright とは別の生の CDP でつなぎ、新しい対象が動き出す前に止めて、差し替えてから動かす。
//     ページ・iframe：Page.enable のあと Page.addScriptToEvaluateOnNewDocument（全フレームの、どのスクリプトより前）
//     Worker 系：waitForDebuggerOnStart で動き出しを止め、Runtime.evaluate で差し替えてから Runtime.runIfWaitingForDebugger で動かす
//     子の対象（ページが起こす Worker など）にも、同じ autoAttach を再帰でかける
//     SharedWorker は、ページ・iframe の差し替えで使えなくする（window.SharedWorker を消す）。Playwright が付いた瞬間に動かして切り離すので、守り側の差し替えは競り負けうる。
//       消せば、SharedWorker が作られず、競り合い自体がなくなる（見張りにもかからない通り道がなくなる）。この項を戻すことになったら、SharedWorker は主の層（名前解決）だけが頼りになる。
//       about:blank の iframe は、差し替えが入る前に SharedWorker を作れる抜け道が残る（受け入れる。主の層が止める）。
//   競り合いが残る所：Service Worker は、止まって動き直しても attachedToTarget が来ない（差し替えが消える）。主の層（名前解決）が止める。
// 見張り：作られた WebSocket は Network.webSocketCreated で数える（偽物はこのイベントを出さない）。対象を動かす前に、Network.enable の返事を待つ。
//   守りが働かなかったとき（差し替えの失敗・守り側の CDP が切れた）も、作られたときと同じく Edge を閉じて、その回を失敗にする（onLeak）。ただし、止める印（onEscape）は書かない。
//   作られた WebSocket が止めた宛先（denyHosts。判定は hostDenied）なら、名前解決で断たれるので、すり抜けにせず refused に数えるだけ（ページは止めた宛先にも必ずつなぎに行くことがある）。
//   止めない宛先なら、すり抜け。Network.webSocketHandshakeResponseReceived（実際に応答が来た）は、宛先を問わずすり抜け（止めた宛先で来たら、断つ規則が効いていない＝ruleFailed）。
//   すり抜けを見つけたその場で、onEscape（止める印を書く呼び口。shared/browser/browser.ts）を呼ぶ。守りを張っている途中のすり抜けも同じ（イベントの受け口は、最初の仕掛けより前に付く）。
// 取り込み口には依らない（どの取り込み口にも同じに効く）。

export class Cdp {
  ws!: WebSocket;
  onClose?: () => void;
  private id = 0;
  private dead = false;
  private pend = new Map<number, (r: any) => void>();
  private listeners: ((m: any) => void)[] = [];
  // つなぐ。ms たっても開かない・signal が立ったら、閉じて投げる
  async open(url: string, o: { ms?: number; signal?: AbortSignal } = {}) {
    const ws = (this.ws = new WebSocket(url));
    let timer: ReturnType<typeof setTimeout> | undefined;
    let onAbort: (() => void) | undefined;
    try {
      await new Promise<void>((res, rej) => {
        timer = setTimeout(() => rej(new Error("CDP のデバッグ用 WebSocket が開かない（時間切れ）")), o.ms ?? 10_000);
        onAbort = () => rej(new Error("打ち切られた（CDP のデバッグ用 WebSocket につなぐ間）"));
        if (o.signal?.aborted) return onAbort();
        o.signal?.addEventListener("abort", onAbort, { once: true });
        ws.onopen = () => res();
        ws.onerror = () => rej(new Error("CDP のデバッグ用 WebSocket につながらない"));
      });
    } catch (e) {
      try { ws.close(); } catch {}
      throw e;
    } finally {
      clearTimeout(timer);
      if (onAbort) o.signal?.removeEventListener("abort", onAbort);
    }
    ws.onmessage = (e) => {
      const m = JSON.parse(String(e.data));
      if (m.id && this.pend.has(m.id)) {
        this.pend.get(m.id)!(m);
        this.pend.delete(m.id);
      } else for (const l of this.listeners) l(m);
    };
    ws.onclose = () => {
      this.dead = true;
      for (const r of this.pend.values()) r({ error: { message: "CDP が切れた" } });
      this.pend.clear();
      this.onClose?.();
    };
  }
  on(fn: (m: any) => void) {
    this.listeners.push(fn);
  }
  // 返事が 10 秒来なければ { timeout: true }。失敗は { error }
  send(method: string, params: any = {}, sessionId?: string) {
    const id = ++this.id;
    return new Promise<any>((r) => {
      if (this.dead) return r({ error: { message: "CDP が切れた" } });
      const timer = setTimeout(() => {
        if (this.pend.delete(id)) r({ timeout: true });
      }, 10_000);
      this.pend.set(id, (x) => { clearTimeout(timer); r(x); });
      try {
        this.ws.send(JSON.stringify({ id, method, params, sessionId }));
      } catch (e: any) {
        clearTimeout(timer);
        this.pend.delete(id);
        r({ error: { message: String(e?.message ?? e) } });
      }
    });
  }
  close() {
    try {
      this.ws.close();
    } catch {}
  }
}

export const WS_TARGET_TYPES = ["page", "iframe", "worker", "shared_worker", "service_worker"];
// 差し替えは入れないが、通信は見張る対象（Network.enable だけ）
const WATCH_ONLY_TYPES = ["background_page", "other"];
export const WS_STUB_JS = `(() => {
  const mk = () => class WebSocket extends EventTarget {
    static CONNECTING = 0; static OPEN = 1; static CLOSING = 2; static CLOSED = 3;
    constructor(u) { super(); this.url = String(u); this.readyState = 0; this.binaryType = 'blob'; this.bufferedAmount = 0; this.extensions = ''; this.protocol = '';
      setTimeout(() => { this.readyState = 3; for (const [t, ev] of [['error', new Event('error')], ['close', new CloseEvent('close', { code: 1006, wasClean: false })]]) { const h = this['on' + t]; if (typeof h === 'function') { try { h.call(this, ev); } catch {} } this.dispatchEvent(ev); } }, 0); }
    send() { throw new DOMException('blocked', 'InvalidStateError'); } close() {}
  };
  globalThis.WebSocket = mk();
  try { delete globalThis.SharedWorker; } catch {}
  globalThis.WebSocketStream = class WebSocketStream { constructor() { throw new DOMException('blocked', 'SecurityError'); } };
})();`;

// 取り込み口が自分で開く先（Adapter が open の allowSockets に渡したホスト。denyPatterns と同じ書き方）だけ、本物の WebSocket を通す差し替え。空なら WS_STUB_JS と同じ。
// 通した先は、見張り（すり抜けの数え方。armWebSocketGuard の allow）でも数えない。ほかの宛先は今までどおり偽物
export function wsStubJs(allow: string[] = []): string {
  const pats = denyPatterns(allow);
  if (!pats.length) return WS_STUB_JS;
  const sources = pats.map((p) => "^" + [...p].map((c) => (c === "*" ? ".*" : ".+^${}()|[]\\".includes(c) ? "\\" + c : c)).join("") + "$");
  return WS_STUB_JS.replace(
    "globalThis.WebSocket = mk();",
    `const Fake = mk(), Real = globalThis.WebSocket, ALLOW = ${JSON.stringify(sources)}.map((s) => new RegExp(s));
  globalThis.WebSocket = new Proxy(Real, { construct(t, a, nt) {
    let ok = false;
    try { ok = ALLOW.some((r) => r.test(new URL(String(a[0]), globalThis.location && globalThis.location.href).hostname.toLowerCase())); } catch {}
    return ok ? Reflect.construct(t, a, nt) : new Fake(a[0]);
  } });
  // 本物のクラスは、作られたものの prototype.constructor（new WebSocket(...).constructor・WebSocket.prototype.constructor）からも取れる。そこも Proxy にして、素通りの道をなくす
  try { Object.defineProperty(Real.prototype, 'constructor', { value: globalThis.WebSocket, writable: true, configurable: true }); } catch {}`,
  );
}

// 試験用の差し替え口（本物の収集役では渡さない）。仕掛けの一部を外して、すり抜けを起こす・見張りだけにする・失敗させる
export type GuardTest = {
  skipPageStub?: boolean; // ページ・iframe への差し替えを入れない
  skipWorkerStub?: boolean; // Worker 系への差し替えを入れない
  keepOpenOnLeak?: boolean; // すり抜けても Edge を閉じない（何が通るかを見るため）
  slowMs?: number; // 差し替えを送るのを遅らせる（遅い PC の再現）。動き出しを止めていないと、先に走って通り抜ける
  slowTypes?: string[]; // slowMs を効かせる対象の種類（既定は worker・service_worker。SharedWorker は Playwright が先に動かすので、遅らせると通り抜ける）
  slowNetMs?: number; // Network.enable を送るのを遅らせる（返事を待たずに動かすと、その間に作られた WebSocket を見逃す）
  breakStub?: boolean; // 差し替えの命令を失敗させる（守りが働かなかった場合）
  breakArm?: boolean; // 最初の仕掛け（ブラウザ全体の autoAttach）を失敗させる
  skipDenyRules?: boolean; // 名前解決を断つ規則を渡さない（守りは「断っているはず」と思ったまま。応答が来たときの扱いを試す）
  extraResolverRules?: string; // --host-resolver-rules の末尾に足す規則（ローカルの試験サーバーへ名前を向ける）
  onArmed?: (a: Armed) => void; // 張れた守りを受け取る（試験が CDP を落とすため）
  trace?: (e: string) => void; // 閉じる順番などの記録
};
export type GuardState = {
  leaks: Map<string, number>; // すり抜けて作られた（止めない宛先）・断つはずの宛先で応答が来た WebSocket（ホスト → 回数）
  broken: string[];
  refused: Map<string, number>; // 止めた宛先への試み（作られたが、名前解決で断たれた。ホスト → 回数）。すり抜けではない
  ruleFailed: Set<string>; // 断つはずの宛先で応答が来た（名前解決を断つ規則が効いていない。プロキシ経由など）ホスト
};
export type Armed = GuardState & { sessions: number; byType: Record<string, number>; failures: number; expectClose: () => void; close: () => void; dropForTest: () => void; leakForTest: (host: string) => void };

// 名前解決を断つ宛先の規則。「*.x」は「x」そのものにも当てる。--host-resolver-rules の組み立て（shared/browser/browser.ts）と、作られた WebSocket が「止めた宛先」かの判定の両方がこれを使う
// 一覧は小文字にそろえる（ホスト名は大文字小文字を見ない）。「?」は使えない（--host-resolver-rules では 1 文字に当たるが、こちらの判定とは別の意味にならないよう、使わせない）
// 全部に当たる書き方（空・「*」「*.*」など「*」と「.」だけのもの）は、止める・通すの規則として受けない（全部止めるか全部通すかになり、宛先を決める意味がなくなる）
export function denyPatterns(denyHosts: string[] = []): string[] {
  for (const h of denyHosts) {
    if (h.includes("?")) throw new Error(`止める宛先に「?」は使えない（${h}）`);
    if (/^[*.\s]*$/.test(h)) throw new Error(`宛先が空か、全部に当たる書き方（${JSON.stringify(h)}）。ホスト名を指す`);
  }
  return denyHosts.map((h) => h.toLowerCase()).flatMap((h) => (h.startsWith("*.") ? [h, h.slice(2)] : [h]));
}
// ホストが止めた宛先に当たるか。規則の「*」は、どの文字列にも当たる（ドットも越える。--host-resolver-rules と同じ）。大文字小文字は見ない
export function hostDenied(host: string, denyHosts: string[] = []): boolean {
  const h = host.toLowerCase();
  const esc = (c: string) => (".+^${}()|[]\\".includes(c) ? "\\" + c : c);
  const re = (p: string) => new RegExp("^" + [...p].map((c) => (c === "*" ? ".*" : esc(c))).join("") + "$");
  return denyPatterns(denyHosts).some((p) => re(p).test(h));
}

// ホスト名だけ（クエリ・トークン・パスは残さない）
export function wsHost(url: string): string {
  try {
    return new URL(url).hostname || "(ホスト不明)";
  } catch {
    return "(ホスト不明)";
  }
}

// 対象が消えただけの失敗（閉じる途中など）。守りが働かなかったことにはしない
const VANISHED = /Session with given id not found|No target with given id|Target closed|Target not found|Inspected target navigated or closed|Cannot find context|Execution context was destroyed|Execution context is not available|Cannot find default execution context|not attached/i;
export const gone = (r: any) => !!r.error && VANISHED.test(String(r.error.message ?? ""));
export const bad = (r: any) => !!r.timeout || (!!r.error && !gone(r)) || !!r.result?.exceptionDetails;

// ブラウザ全体に仕掛けを張る。張れなければ投げる（止める仕組みなしでは返さない）。
// すり抜けて作られた WebSocket は state.leaks（ホスト → 回数）に記録して onEscape（止める印を書く）→ onLeak（閉じる）の順に呼ぶ。
// 守りが働かなかったときは state.broken に記録して onLeak だけを呼ぶ（印は書かない。その回の失敗だけ）
export async function armWebSocketGuard(
  browserWsUrl: string,
  o: { onLeak: () => void; onEscape?: (host: string) => void; state?: GuardState; test?: GuardTest; signal?: AbortSignal; openMs?: number; deny?: string[]; allow?: string[] },
): Promise<Armed> {
  const cdp = new Cdp();
  await cdp.open(browserWsUrl, { ms: o.openMs, signal: o.signal });
  const t = o.test ?? {};
  const stubJs = wsStubJs(o.allow); // allow（取り込み口が自分で開く先）だけ本物を通す。空なら全部を偽物にする
  const st: GuardState = o.state ?? { leaks: new Map(), broken: [], refused: new Map(), ruleFailed: new Set() };
  let expected = false;
  const armed: Armed = {
    ...st,
    sessions: 0,
    byType: {},
    failures: 0,
    expectClose: () => { expected = true; },
    close: () => { expected = true; t.trace?.("guard.close"); cdp.close(); },
    dropForTest: () => cdp.close(),
    leakForTest: (host) => leak(host),
  };
  const leak = (host: string) => {
    st.leaks.set(host, (st.leaks.get(host) ?? 0) + 1);
    try { o.onEscape?.(host); } catch {} // 印が書けなくても、閉じる動きは止めない（書けないときは onEscape の側がメモリに持つ）
    o.onLeak();
  };
  const broke = (why: string) => {
    armed.failures++;
    st.broken.push(why);
    o.onLeak();
  };
  cdp.onClose = () => { if (!expected) broke("守り側の CDP が切れた"); };
  // requestId は対象（ページ・Worker）ごとの番号なので、別の対象のものを同じとみなさないよう、対象の ID と組にする。
  // 同じ対象を 2 つの経路（ブラウザ全体・親の対象）から付け直しても、sessionId は違うが targetId は同じなので、二重に数えない
  const targetOf = new Map<string, string>(); // sessionId → targetId
  const keyOf = (m: any) => {
    const rid = String(m.params?.requestId ?? "");
    return rid ? `${targetOf.get(m.sessionId) ?? m.sessionId ?? ""}:${rid}` : "";
  };
  const seen = new Set<string>(); // 同じ WebSocket を二重に数えない
  const hostOf = new Map<string, string>(); // 対象＋requestId → ホスト（応答が来たときに、どの宛先かを引く）
  const leakedRid = new Set<string>(); // 作られた時点で、すり抜けとして数えたもの（応答で二重に数えない）
  const answered = new Set<string>();
  const resume = (s: string) => cdp.send("Runtime.runIfWaitingForDebugger", {}, s);

  const attached = async (p: any) => {
    const s: string = p.sessionId;
    const ty: string = p.targetInfo?.type;
    if (p.targetInfo?.targetId) targetOf.set(s, String(p.targetInfo.targetId));
    const waiting = !!p.waitingForDebugger;
    if (WATCH_ONLY_TYPES.includes(ty)) {
      await cdp.send("Network.enable", { maxPostDataSize: 0 }, s); // 見張りだけ。失敗しても動かす（差し替えの対象ではない）
      if (waiting) void resume(s);
      return;
    }
    if (!WS_TARGET_TYPES.includes(ty)) {
      if (waiting) void resume(s);
      return;
    }
    if (t.slowMs && (t.slowTypes ?? ["worker", "service_worker"]).includes(ty)) await new Promise((r) => setTimeout(r, t.slowMs));
    // Service Worker は、動き出すまで命令に返事をしない（待つと、止まったまま 10 秒たつ）。SharedWorker は、Playwright が先に動かすので、返事を待つ間に走り出す。
    // この 2 つは、同じセッションの命令が順に処理されることを使い、見張り → 差し替え → autoAttach → 動かす、の順に返事を待たずに送り、あとで結果を見る
    // （失敗しても、この対象は動き出している。名前解決の拒否が止める）。
    // それ以外は、見張り（Network.enable）の返事を待ってから残りを送り、全部成功してから動かす（失敗した対象は動かさない）
    const pipelined = ty === "service_worker" || ty === "shared_worker";
    const stub: Promise<any>[] = [];
    const rest = () => {
      if (ty === "page" || ty === "iframe") {
        // Page.enable が先に要る（なくても命令は成功するが、次の画面の読み込みで、差し替えの JS が走らない。試して分かった）
        stub.push(cdp.send("Page.enable", {}, s));
        if (!t.skipPageStub) stub.push(cdp.send(t.breakStub ? "Page.noSuchMethod" : "Page.addScriptToEvaluateOnNewDocument", { source: stubJs, runImmediately: true }, s));
      } else if (!t.skipWorkerStub) {
        stub.push(cdp.send(t.breakStub ? "Runtime.noSuchMethod" : "Runtime.evaluate", { expression: stubJs }, s));
      }
      stub.push(cdp.send("Target.setAutoAttach", { autoAttach: true, waitForDebuggerOnStart: true, flatten: true }, s));
    };
    const nep = (async () => {
      if (t.slowNetMs && !pipelined) await new Promise((r) => setTimeout(r, t.slowNetMs));
      return cdp.send("Network.enable", { maxPostDataSize: 0 }, s);
    })();
    let ne: any;
    if (pipelined) {
      rest();
      if (waiting) void resume(s);
      ne = await nep;
    } else {
      ne = await nep;
      if (gone(ne)) return;
      if (bad(ne)) return broke(`${ty} の見張りが張れない`);
      rest();
    }
    const rs = [ne, ...(await Promise.all(stub))];
    if (rs.some(gone)) return;
    if (expected) return; // 閉じている途中の失敗（CDP が切れた等）は、守りが働かなかったことにしない
    // Edge 自身の拡張機能の Service Worker（起動のたびに動く。負荷が高いと命令に返事をしない）の失敗は、守りの崩れにしない（動き出しは止めない決まりで、止めた宛先は名前解決の拒否が断つ）
    const ownExtension = pipelined && /^(chrome|edge)-extension:\/\//i.test(String(p.targetInfo?.url ?? ""));
    if (rs.some(bad) && !ownExtension) return broke(`${ty} への差し替え・見張りが失敗した`);
    if (!pipelined && waiting) void resume(s);
    armed.sessions++;
    armed.byType[ty] = (armed.byType[ty] ?? 0) + 1;
  };

  cdp.on((m) => {
    if (m.method === "Network.webSocketCreated") {
      const rid = keyOf(m);
      if (rid) {
        if (seen.has(rid)) return;
        seen.add(rid);
      }
      const host = wsHost(String(m.params?.url ?? ""));
      if (rid) hostOf.set(rid, host);
      // 止めた宛先（名前解決で断たれる）への試みは、すり抜けではない。数えるだけ（ページは止めた宛先にも必ずつなぎに行くことがある）
      if (hostDenied(host, o.deny)) { st.refused.set(host, (st.refused.get(host) ?? 0) + 1); return; }
      // 取り込み口が自分で開くと決めた先（allow）は、すり抜けではない（応答が来ても数えない）
      if (hostDenied(host, o.allow)) return;
      if (rid) leakedRid.add(rid);
      leak(host);
    } else if (m.method === "Network.webSocketHandshakeResponseReceived") {
      // 実際に応答が来た＝つながった。ホストを問わずすり抜け。止めた宛先なら、断つ規則が効いていない（プロキシなど）ことも記録する
      const rid = keyOf(m);
      if (rid) {
        if (answered.has(rid)) return;
        answered.add(rid);
        if (leakedRid.has(rid)) return;
      }
      const host = hostOf.get(rid) ?? "(ホスト不明)";
      if (hostDenied(host, o.deny)) st.ruleFailed.add(host);
      else if (hostDenied(host, o.allow)) return;
      leak(host);
    } else if (m.method === "Target.attachedToTarget") void attached(m.params ?? {}).catch(() => broke("守りの処理が落ちた"));
  });
  // ブラウザ全体に掛ける。起動直後の対象も、掛け終わるまで止める
  const r = await cdp.send(t.breakArm ? "Target.noSuchMethod" : "Target.setAutoAttach", { autoAttach: true, waitForDebuggerOnStart: true, flatten: true });
  if (r.error || r.timeout) {
    expected = true;
    cdp.close();
    throw new Error(`WebSocket を止める仕掛けが張れない（${String(r.error?.message ?? "返事なし").slice(0, 80)}）`);
  }
  t.onArmed?.(armed);
  return armed;
}
