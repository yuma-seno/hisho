// 専用プロファイルの Edge を起こし、CDP でつなぐ。
// Playwright の launchPersistentContext（パイプ接続）は、この PC では Edge がすぐ落ちる（Bun でも Node でも）。
// そのため Edge を自分で起こし、127.0.0.1 のデバッグ用ポートにつなぐ。ポートは Edge が動いている間だけ開く。
//
// 取り込み口の画面（ブラウザで開くチャットなど）を開いている間は、読むだけを守るため、書き込みを全部止める（送信・リアクションなどを誤って出さない）。
// 通すのは、GET・HEAD・OPTIONS と、取り込み口が許した宛先（サインイン・トークンの取得など。Adapter.allowWrite）への書き込みだけ。
// 常時接続（WebSocket）も止める。主は名前解決の拒否（denyHosts → --host-resolver-rules。時間の競り合いがない）、補助はページ・Worker 系への差し替えと見張り（ws-guard.ts）。
// すり抜けて作られてしまったら、その場で止める印（ws-hold.ts）を書き、Edge を即座に落とし（子ごと落とす。閉じるのを待たない）、その回は失敗にする。
// 印がある間は、openBrowser が Edge を起こさずに断る（EdgeHeld）。止めるのは Edge を開くことだけで、取り込み口の読み取りは続く。
// 守りが崩れただけ（差し替えの失敗・守り側の CDP の切断）のときは、その回の失敗だけで、印は書かない。
import type { Subprocess } from "bun";
import { chromium, type Browser, type BrowserContext, type CDPSession, type Page, type Route } from "playwright-core";
// ワークスペースの部品（node_modules を持たない）は playwright-core をここから受け取る（直接 import しない）
export { chromium };
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { acquireWait, release } from "../../lib/lock.ts";
import { os } from "../../lib/os/index.ts";
import { edgeExe, EDGE_LOCK, EDGE_PID, PROFILE_DIR } from "../../lib/paths.ts";
import type { EdgeBrowser } from "./contract.ts";
import { armWebSocketGuard, denyPatterns, type Armed, type GuardState, type GuardTest } from "./ws-guard.ts";
import { EdgeHeld, heldNow, markHeld } from "./ws-hold.ts";

export { EdgeHeld, heldNow };

// 読み取り（GET・HEAD・OPTIONS）は通す。書き込みは、取り込み口が許したもの（extra）だけ（許す宛先の決まりは取り込み口が持つ）
export type AllowWrite = (req: { method: string; url: string }) => boolean;
export function writeAllowed(method: string, url: string, extra?: AllowWrite): boolean {
  const m = method.toUpperCase();
  if (m === "GET" || m === "HEAD" || m === "OPTIONS") return true;
  return extra ? extra({ method: m, url }) : false;
}

// 記録用に URL の ID らしい部分を伏せる（チャットの ID・メール・数字の並び）
export function maskPath(url: string): string {
  try {
    const u = new URL(url);
    const p = u.pathname
      .split("/")
      .map((s) => (/[0-9]{4,}|@|:|%40|%3A|^[0-9a-f-]{20,}$/i.test(s) || s.length > 40 ? "*" : s))
      .join("/");
    return `${u.hostname}${p}`;
  } catch {
    return "(URL でない)";
  }
}

export type Session = {
  browser: Browser;
  ctx: BrowserContext;
  blocked: Map<string, number>; // 止めた書き込み（伏せた URL → 回数）
  leaks: Map<string, number>; // すり抜けた WebSocket（止めない宛先に作られた・止めた宛先で応答が来た。ホスト名だけ → 回数）。1 件でもあれば Edge は閉じ済みで、その回は失敗（leakDetail）
  refused: Map<string, number>; // 止めた宛先への試み（名前解決で断たれた。ホスト名だけ → 回数）。すり抜けではないので失敗にしない（ログに件数を出す）
  ruleFailed: Set<string>; // 止めた宛先で応答が来たホスト（名前解決を断つ規則が効いていない。プロキシ経由など）
  broken: string[]; // 守りが働かなかった印（差し替えの失敗・守り側の CDP の切断）。あれば同じく Edge は閉じ済みで、その回は失敗
  keptOpen?: boolean; // 試験用：すり抜けても閉じない設定
  leakSignal: AbortSignal; // すり抜け・守りの崩れを見つけたら立つ（待っている処理がすぐ終われるように）
  ready: (p: Page) => Promise<void>; // そのページの準備（Service Worker を通さない設定）が済んだら解ける
  close: () => Promise<void>;
};

// すり抜け・守りの崩れがあったときの失敗の理由（なければ null）。ログ・健康の知らせに出る。ホスト名だけで、URL のクエリ・トークンは含めない
export function leakDetail(s: Pick<Session, "leaks"> & { broken?: string[]; keptOpen?: boolean; ruleFailed?: Set<string> }): string | null {
  const parts: string[] = [];
  if (s.leaks.size) {
    const n = [...s.leaks.values()].reduce((a, c) => a + c, 0);
    parts.push(`WebSocket が作られた（${n} 件：${[...s.leaks.keys()].slice(0, 3).join("・")}）`);
  }
  if (s.ruleFailed?.size) parts.push(`止めた宛先で応答が来た＝名前解決を断つ規則が効いていない（プロキシ経由など。${[...s.ruleFailed].slice(0, 3).join("・")}）`);
  if (s.broken?.length) parts.push(`WebSocket を止める守りが働かなかった（${[...new Set(s.broken)].slice(0, 3).join("・")}）`);
  if (!parts.length) return null;
  return parts.join("。") + (s.keptOpen ? "" : "。Edge を閉じた");
}

// 名前解決を断つ規則（--host-resolver-rules）。宛先の当て方は shared/browser/ws-guard.ts の denyPatterns（判定と同じ）。プロキシ経由では効かない（Edge が名前を解決しないため）
export function resolverRules(denyHosts: string[] = [], extra?: string): string {
  return [...denyPatterns(denyHosts).map((h) => `MAP ${h} ~NOTFOUND`), ...(extra ? [extra] : [])].join(",");
}

// Edge がポートのファイルを書いている最中に読むと、Windows では EBUSY・EPERM でぶつかる。上限の中で待って読み直す。
// 上限までぶつかり続けたら、最後のぶつかりをそのまま投げる（試験のため、読み方と時計を差し替えられる）
export async function waitPort(
  dir: string,
  ms: number,
  io: { exists?: (f: string) => boolean; read?: (f: string) => string; now?: () => number; sleep?: (ms: number) => Promise<unknown> } = {},
): Promise<string> {
  const { exists = existsSync, read = (f: string) => readFileSync(f, "utf8"), now = Date.now, sleep = Bun.sleep } = io;
  const f = join(dir, "DevToolsActivePort");
  const end = now() + ms;
  let busy: unknown;
  while (now() < end) {
    if (exists(f)) {
      try {
        const port = read(f).split(/\r?\n/)[0]?.trim();
        if (port && /^\d+$/.test(port)) return port;
        busy = undefined;
      } catch (e: any) {
        if (e?.code !== "EBUSY" && e?.code !== "EPERM") throw e;
        busy = e;
      }
    }
    await sleep(100);
  }
  throw busy ?? new Error("Edge のデバッグ用ポートが開かなかった");
}

// コマンドラインの --user-data-dir が dir そのもの（パス全体）か。Windows は大文字小文字と区切り文字の違いを区別しない
function usesProfile(commandLine: string, dir: string, windows: boolean): boolean {
  const norm = (s: string) => (windows ? s.toLowerCase().replaceAll("/", "\\") : s);
  const value = `${norm(dir).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[\\\\/]?`;
  // 引用符で始まっていれば閉じ引用符まで。なければ、行の終わりか次の引数（-- か about:）まで（「edge-profile x」のような別のパスに当てない）
  return new RegExp(`(?:^|\\s)(?:"--user-data-dir=${value}"|--user-data-dir="${value}"|--user-data-dir=${value}(?=\\s+(?:--|about:)|\\s*$))`).test(norm(commandLine));
}

// 前に起こした Edge が残っていたら子ごと止める（同じプロファイルの Edge が動いていると、新しく起こしても前のものに渡って終わる）。
// pid の印には頼らない（消える・書き換わると、残った Edge を辿れない）。EDGE_LOCK を持っている間だけ呼ぶ（ほかが使っている Edge を止めない）
function killStray() {
  for (const p of os.edgeProcesses()) if (usesProfile(p.commandLine, PROFILE_DIR, process.platform === "win32")) os.killTree(p.pid);
  rmSync(EDGE_PID, { force: true });
}

// 閉じたばかりの Edge の子プロセスが、しばらくファイルを掴んでいることがある（EBUSY）。空くまで待って消す
async function removeWhenFree(f: string, ms: number) {
  const end = Date.now() + ms;
  for (;;) {
    try {
      return rmSync(f, { force: true });
    } catch (e: any) {
      if ((e?.code !== "EBUSY" && e?.code !== "EPERM") || Date.now() > end) throw e;
    }
    await Bun.sleep(500);
  }
}

// onPage：ページが開いた直後（移動の前。newPage が返る前）に、そのページと CDP 接続を渡して呼ぶ（呼ぶ側が、ページごとの設定を足すための口）。投げれば、そのページは使えない
// allowSockets：この回だけ WebSocket を通すホスト（denyHosts と同じ書き方）。WebSocket を読む取り込み口が、自分が見る先を渡す。通した先は、偽物への差し替えもすり抜けの数え方も外す（ほかの宛先は今までどおり止め、作られたら失敗）
export async function openBrowser(opts: { headless: boolean; lockWaitMs?: number; signal?: AbortSignal; allow?: AllowWrite; edgePath?: string; denyHosts?: string[]; allowSockets?: string[]; onPage?: PageHook; wsGuardTest?: GuardTest }): Promise<Session> {
  // 規則の組み立ては鍵を取る前（組み立てで投げても、鍵を持ったままにならない）
  denyPatterns(opts.allowSockets); // 書き方の誤りは鍵を取る前に投げる
  const rules = resolverRules(opts.wsGuardTest?.skipDenyRules ? [] : opts.denyHosts, opts.wsGuardTest?.extraResolverRules);
  mkdirSync(PROFILE_DIR, { recursive: true });
  // 専用プロファイルの Edge は同時に 1 つだけ（収集役と login.ts が重ならないように）
  if (!(await acquireWait(EDGE_LOCK, opts.lockWaitMs ?? 180_000, opts.signal))) throw new Error(opts.signal?.aborted ? "打ち切られた（Edge の鍵を待っている間）" : "専用プロファイルの Edge をほかが使っている");
  // 止める印の確かめは、鍵を取ったあと・Edge を起こす直前（鍵を待っている間に、ほかが印を書くことがある）。断るときは鍵を返す
  const held = heldNow();
  if (held) {
    release(EDGE_LOCK);
    throw new EdgeHeld(held);
  }
  const args = [
    ...(opts.headless ? ["--headless"] : []),
    ...(rules ? [`--host-resolver-rules=${rules}`] : []),
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-sync",
    "--remote-debugging-address=127.0.0.1",
    "--remote-debugging-port=0",
    `--user-data-dir=${PROFILE_DIR}`,
    "about:blank",
  ];
  // 鍵を取ったあとの失敗は、どこで起きても Edge を閉じて鍵を返す（返さないと、収集役が次から Edge を開けない）
  let proc: Subprocess | undefined;
  let browser: Browser;
  let guard!: Armed;
  const state: GuardState = { leaks: new Map(), broken: [], refused: new Map(), ruleFailed: new Set() };
  const leaked = new AbortController();
  let onLeak: () => void = () => {};
  let marked = false;
  // すり抜け（止めない宛先に作られた・どの宛先でも応答が来た）を記録したその場で、止める印を書く。守りを張る前から有効（開いている途中のすり抜けも、呼ぶ側に依らず書かれる）。
  // 1 回の Edge で複数見つかっても、最初の 1 回だけ書く。試験で閉じない設定（keepOpenOnLeak）のときも書く
  const onEscape = (host: string) => {
    if (marked) return;
    marked = true;
    markHeld({ hosts: [host], detail: leakDetail({ leaks: state.leaks, ruleFailed: state.ruleFailed, keptOpen: true }) ?? host });
  };
  const trace = opts.wsGuardTest?.trace;
  try {
    killStray();
    await removeWhenFree(join(PROFILE_DIR, "DevToolsActivePort"), 15_000);
    // POSIX では新しいプロセスグループで起こす（止めるとき os.killTree が子ごと落とせる。engine/lib/os/proc.ts と同じ形。Windows は動きを変えない）
    proc = Bun.spawn([edgeExe(opts.edgePath), ...args], { stdout: "ignore", stderr: "ignore", detached: process.platform !== "win32" });
    // edge.pid は表示用（hisho status の「動いているもの」。lib/app/archive-status.ts の livePids が読む）。止める相手は、これで選ばない
    writeFileSync(EDGE_PID, String(proc.pid));
    trace?.(`spawned:${proc.pid}`);
    const port = await waitPort(PROFILE_DIR, 20_000);
    browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`, { timeout: 20_000 });
    // ページを開かせる前に、WebSocket を止める仕掛けを張る。張れなければ、ここで投げて Edge を閉じる（止める仕組みなしでは返さない）。
    // つなぐのも待つのも時間を区切る（呼ぶ側の signal でも終わる）
    const sig = (ms: number) => AbortSignal.any([AbortSignal.timeout(ms), ...(opts.signal ? [opts.signal] : [])]);
    const ver = (await (await fetch(`http://127.0.0.1:${port}/json/version`, { signal: sig(10_000) })).json()) as { webSocketDebuggerUrl?: string };
    if (!ver.webSocketDebuggerUrl) throw new Error("WebSocket を止める仕掛けが張れない（Edge のデバッグ用 WebSocket の場所が分からない）");
    guard = await armWebSocketGuard(ver.webSocketDebuggerUrl, { onLeak: () => onLeak(), onEscape, state, test: opts.wsGuardTest, signal: opts.signal, openMs: 10_000, deny: opts.denyHosts, allow: opts.allowSockets });
    opts.signal?.throwIfAborted(); // 開いている間に打ち切られたら、開き終えず閉じる（下の後始末へ）
    // 仕掛けを張っている間に、もう作られていた（または守りが崩れた）。その理由（ホスト名）を呼ぶ側に返して閉じる
    const early = opts.wsGuardTest?.keepOpenOnLeak ? null : leakDetail(state);
    if (early) throw new Error(early);
  } catch (e) {
    // 張っている途中で見つかったすり抜けは、ほかの失敗（つながらない・時間切れ）より先に理由として返す
    const early = opts.wsGuardTest?.keepOpenOnLeak ? null : leakDetail(state);
    try { guard?.close(); } catch {}
    if (proc && proc.exitCode === null) os.killTree(proc.pid);
    rmSync(EDGE_PID, { force: true });
    release(EDGE_LOCK);
    throw early ? new Error(early) : e;
  }
  const edge = proc;
  const ctx = browser.contexts()[0];
  const blocked = new Map<string, number>();
  let closing: Promise<void> | undefined;
  const close = () => (closing ??= doClose());
  let hard = false; // すり抜け・守りの崩れで閉じるとき：閉じるのを待たず、すぐ落とす
  // Edge の本体を、子ごと今すぐ落とす（taskkill /F）。起こした Edge がまだ動いているときだけ（pid の使い回しで、ほかのプロセスを落とさない）
  let killed = false;
  const killNow = () => {
    if (killed || edge.exitCode !== null) return;
    killed = true;
    trace?.("taskkill");
    os.killTree(edge.pid);
  };
  const doClose = async () => {
    guard.expectClose(); // Edge が終わって守りの CDP が切れても、すり抜けとは数えない
    if (hard) killNow();
    else {
      // 正しく閉じて、ログインの情報をディスクに書かせる
      try {
        trace?.("browser.close");
        const s = await browser.newBrowserCDPSession();
        await s.send("Browser.close");
      } catch {}
    }
    const done = await Promise.race([edge.exited.then(() => true), Bun.sleep(10_000).then(() => false)]);
    if (!done) killNow();
    rmSync(EDGE_PID, { force: true });
    trace?.("edge.exited");
    guard.close(); // 見張りは、Edge が終わるまで続ける（閉じる途中の作られ方も数える）
    release(EDGE_LOCK);
  };
  // すり抜けて作られた WebSocket（または守りの崩れ）が 1 件でもあれば、その場で Edge を落とす（その回の取り直しは、呼ぶ側が leakDetail で失敗にする）。
  // Browser.close を待たずに taskkill する（閉じるまでの間にも、つなぎ続けさせない）。すでに閉じている途中でも、落として早める
  onLeak = () => {
    if (opts.wsGuardTest?.keepOpenOnLeak) return;
    leaked.abort();
    hard = true;
    killNow();
    void close();
  };
  try {
    await ctx.route("**/*", (route: Route) => {
      const r = route.request();
      if (writeAllowed(r.method(), r.url(), opts.allow)) return route.continue();
      const k = `${r.method()} ${maskPath(r.url())}`;
      blocked.set(k, (blocked.get(k) ?? 0) + 1);
      return route.abort("blockedbyclient");
    });
    const prep = async (page: Page) => {
      const cdp = await ctx.newCDPSession(page);
      // Service Worker を通さない（通ると、上の止める仕組みを素通りする）。できなければ、そのページは使わない
      await cdp.send("Network.setBypassServiceWorker", { bypass: true });
      await opts.onPage?.(page, cdp);
    };
    const prepared = new WeakMap<Page, Promise<void>>();
    const ready = (p: Page) => {
      let r = prepared.get(p);
      if (!r) {
        r = prep(p);
        r.catch(() => {}); // 待つ側（ready を呼んだ側）で受け止める
        prepared.set(p, r);
      }
      return r;
    };
    // 最初からある空のページ（使わない）も準備だけはしておく。失敗しても使わないので待たない
    for (const p of ctx.pages()) void ready(p);
    ctx.on("page", (p) => void ready(p));
    return { browser, ctx, blocked, leaks: state.leaks, refused: state.refused, ruleFailed: state.ruleFailed, broken: state.broken, keptOpen: !!opts.wsGuardTest?.keepOpenOnLeak, leakSignal: leaked.signal, ready, close };
  } catch (e) {
    // 書き込みを止める仕組みが張れないまま返さない。Edge を閉じて印を返す
    await close();
    // すり抜けで Edge を落としたから失敗した場合は、そちらを理由にする
    const leak = opts.wsGuardTest?.keepOpenOnLeak ? null : leakDetail(state);
    throw leak ? new Error(leak) : e;
  }
}

// 新しいページを、書き込みを止める仕組みと Service Worker を通さない設定を済ませてから返す。準備できなければ投げる
export async function newPage(s: Session): Promise<Page> {
  const page = await s.ctx.newPage();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, rej) => { timer = setTimeout(() => rej(new Error("15 秒で終わらない")), 15_000); });
  try {
    await Promise.race([s.ready(page), timeout]);
  } catch (e: any) {
    await page.close().catch(() => {});
    throw new Error(`ページの準備（Service Worker を通さない設定）ができない（${String(e?.message ?? e).slice(0, 80)}）`);
  } finally {
    clearTimeout(timer);
  }
  return page;
}

export type PageHook = (page: Page, cdp: CDPSession) => void | Promise<void>;

// 取り込み口に渡す Edge（書き込みの許可と Edge の場所を決めて渡す。BrowserDeps.edge）
// denyHosts：WebSocket の宛先（取り込み口が持つ。BrowserAdapter.socketHosts。shared/browser/contract.ts の socketHostsOf）。名前解決を断つ。
// onRefused：Edge を閉じるときに、止めた宛先への試みの件数（ホスト → 回数。なければ呼ばない）を受け取る（ログ用）。open：試験用（Edge を起こす本物の代わり）
export function makeEdge(edgePath: string | undefined, allow: AllowWrite, denyHosts: string[] = [], onRefused?: (r: Record<string, number>) => void, open: typeof openBrowser = openBrowser): EdgeBrowser & { denyHosts: string[] } {
  return {
    denyHosts,
    open: async (o) => {
      const s = await open({ ...o, allow, edgePath, denyHosts });
      if (onRefused) {
        const close = s.close;
        let told = false; // 閉じるのが 2 回呼ばれても、知らせは 1 回
        s.close = async () => { await close(); if (!told && s.refused.size) { told = true; onRefused(Object.fromEntries(s.refused)); } };
      }
      return s;
    },
    newPage,
  };
}
