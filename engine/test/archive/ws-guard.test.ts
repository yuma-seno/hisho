import "./preload.ts";
// WebSocket の遮断を、ネットなしで確かめる（shared/browser/ws-guard.ts と、shared/browser/browser.ts の名前解決の拒否）。
// 127.0.0.1 の小さなサーバーに、本物の Edge（headless。置き場所は preload の一時フォルダなので、収集役の本物のプロファイル・鍵・pid には触らない）が、
// ページ・Dedicated Worker・SharedWorker・Service Worker（動き出しの 1 行目・あとからの呼び出し）・同じ出どころの iframe・別の出どころの iframe（別プロセス）から WebSocket をつなごうとする。
// 遮断あり → サーバーが受けた upgrade は 0。仕掛けを外した対照 → 全部届く。一部を外す → すり抜けを見つけて Edge を閉じ、その回は失敗（理由に「WebSocket」）。
import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { socketHostsOf } from "../../lib/archive/shared/browser/contract.ts";
import { EdgeHeld, heldNow, newPage, openBrowser, leakDetail, resolverRules, type Session } from "../../lib/archive/shared/browser/browser.ts";
import { clearHold, markHeld } from "../../lib/archive/shared/browser/ws-hold.ts";
import { holder } from "../../lib/archive/lib/lock.ts";
import { EDGE_LOCK, EDGE_PID } from "../../lib/archive/lib/paths.ts";
import { bad, Cdp, denyPatterns, gone, hostDenied, wsHost, wsStubJs, type Armed, type GuardTest } from "../../lib/archive/shared/browser/ws-guard.ts";

// 止める印は、すり抜けた試験のあとに残る（次の openBrowser が断られる）。試験ごとに消す
beforeEach(() => void clearHold());
afterEach(() => void clearHold());

const SRCS = ["page", "worker", "shared", "sw", "sw0", "iframe", "oopif"] as const;
const WSNAME = "ws-a.test"; // 名前解決の拒否を試すときの宛先（試験では 127.0.0.1 に向ける）

function startServer(wsName?: string) {
  const upgrades: string[] = [];
  const reports: Record<string, string[]> = {};
  const js = (s: string) => new Response(s, { headers: { "content-type": "text/javascript" } });
  const html = (s: string) => new Response(s, { headers: { "content-type": "text/html" } });
  // どの経路でも同じ試みをする JS。つないだ直後に「tried」を GET で知らせる（試みが実際に走った証拠。走っていなければ試験は通さない）
  let srv!: Bun.Server<undefined>;
  const target = (): string => (wsName ? `'${wsName}:${srv.port}'` : "location.host");
  const attempt = (src: string): string => `
const rep = (st) => fetch('/report?src=${src}&st=' + st).catch(() => {});
async function attempt() {
  let w, result = null;
  const fin = new Promise((done) => {
    try {
      w = new WebSocket('ws://' + ${target()} + '/ws?src=${src}&token=SECRET');
      w.onopen = () => { result = 'open'; done(); };
      w.onerror = () => { result = 'error'; done(); };
      w.onclose = () => { result = result || 'close'; done(); };
      setTimeout(done, 4000);
    } catch (e) { result = 'throw'; done(); }
  });
  await rep('tried');
  await fin;
  await rep(result || 'timeout');
}`;
  srv = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(req, server): Response | undefined {
      const u = new URL(req.url);
      if (u.pathname === "/ws") {
        if (server.upgrade(req)) {
          upgrades.push(u.searchParams.get("src") ?? "?");
          return;
        }
        return new Response("no", { status: 400 });
      }
      if (u.pathname === "/report") {
        (reports[u.searchParams.get("src")!] ??= []).push(u.searchParams.get("st")!);
        return new Response("ok", { headers: { "access-control-allow-origin": "*" } });
      }
      if (u.pathname === "/")
        return html(`<!doctype html><body><script>
${attempt("page")}
attempt();
new Worker('/w.js');
// SharedWorker は、差し替えで使えなくなる（window.SharedWorker を消す）。使えれば試み、なければ「absent」と知らせる（typeof も別の名前で知らせる）
fetch('/report?src=swtype&st=page_' + typeof SharedWorker);
try { new SharedWorker('/shared.js'); } catch (e) { fetch('/report?src=shared&st=tried'); fetch('/report?src=shared&st=absent'); }
const f = document.createElement('iframe'); f.src = '/frame.html'; document.body.appendChild(f);
const g = document.createElement('iframe'); g.src = 'http://localhost:${srv.port}/oopif.html'; document.body.appendChild(g);
navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready).then((r) => r.active.postMessage('go'));
navigator.serviceWorker.register('/sw0.js', { scope: '/s0/' });
</script>`);
      if (u.pathname === "/frame.html") return html(`<!doctype html><script>fetch('/report?src=swtype&st=iframe_' + typeof SharedWorker);${attempt("iframe")}\nattempt();</script>`);
      if (u.pathname === "/oopif.html") return html(`<!doctype html><script>${attempt("oopif").replace("fetch('/report", `fetch('http://127.0.0.1:${srv.port}/report`)}\nattempt();</script>`);
      if (u.pathname === "/w.js") return js(`${attempt("worker")}\nattempt();`);
      if (u.pathname === "/shared.js") return js(`${attempt("shared")}\nattempt();`);
      if (u.pathname === "/sw.js") return js(`${attempt("sw")}\nself.addEventListener('message', (e) => e.waitUntil(attempt()));`);
      if (u.pathname === "/sw0.js") return js(`${attempt("sw0")}\nattempt();`); // 動き出しの 1 行目で試みる（install より前）
      return new Response("404", { status: 404 });
    },
    websocket: { message() {}, open() {} },
  });
  return { srv, upgrades, reports, url: `http://127.0.0.1:${srv.port}/` };
}

type Opt = { wsName?: string; deny?: string[]; after?: (s: Session, page: import("playwright-core").Page, srv: ReturnType<typeof startServer>) => Promise<void> };
// 実際の経路（openBrowser → newPage）でページを開き、全部の経路が試みるのを待つ
async function scenario(guard: GuardTest = {}, o: Opt = {}) {
  const s = startServer(o.wsName);
  let sess: Session | undefined;
  try {
    const g = o.wsName ? { ...guard, extraResolverRules: "MAP *.test 127.0.0.1" } : guard;
    sess = await openBrowser({ headless: true, lockWaitMs: 30_000, wsGuardTest: g, denyHosts: o.deny });
    const page = await newPage(sess);
    await page.goto(s.url, { waitUntil: "load" }).catch(() => {});
    // 全部「試みた」かつ結果が出るまで（Edge を閉じたときは、閉じるまで）待つ。最大 15 秒
    const done = () => SRCS.every((k) => (s.reports[k] ?? []).includes("tried") && (s.reports[k] ?? []).some((x) => x !== "tried"));
    for (const end = Date.now() + 15_000; Date.now() < end && !done() && !sess.leakSignal.aborted;) await Bun.sleep(100);
    if (o.after) await o.after(sess, page, s);
    await Bun.sleep(300);
    const snap = { upgrades: [...s.upgrades].sort(), reports: s.reports, leaks: new Map(sess.leaks), refused: new Map(sess.refused), ruleFailed: new Set(sess.ruleFailed), broken: [...sess.broken], detail: leakDetail(sess), closedByLeak: sess.leakSignal.aborted };
    await sess.close();
    return { ...snap, brokenAfterClose: [...sess.broken], leaksAfterClose: new Map(sess.leaks) };
  } finally {
    await sess?.close();
    s.srv.stop(true);
  }
}
const total = (m: Map<string, number>) => [...m.values()].reduce((a, n) => a + n, 0);
const alive = (pid: number) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};
const noneLeft = () => {
  expect(existsSync(EDGE_PID)).toBe(false);
  expect(holder(EDGE_LOCK)).toBe(0);
};
// Edge の本体の pid が終わるまで待つ（閉じた直後は、少しかかることがある）
async function ended(pid: number) {
  for (const end = Date.now() + 10_000; Date.now() < end && alive(pid); ) await Bun.sleep(100);
  return !alive(pid);
}
const spawnedPid = (set: (n: number) => void) => (e: string) => {
  if (e.startsWith("spawned:")) set(Number(e.slice(8)));
};

describe("補助の層：差し替えと見張り（ページ・Worker・SharedWorker・Service Worker・iframe）", () => {
  test("遮断あり：全経路が試みたが、サーバーが受けた upgrade は 0・すり抜けも 0。閉じたあとも守りの崩れ・すり抜けは 0（通常の終了を、崩れと数えない）", async () => {
    const r = await scenario();
    for (const k of SRCS) expect(r.reports[k] ?? [], `${k} が試みていない`).toContain("tried");
    for (const k of SRCS) expect(r.reports[k] ?? [], `${k} がつながった`).not.toContain("open");
    expect(r.upgrades).toEqual([]);
    expect(r.leaks.size, "通信のログに出たすり抜け").toBe(0);
    expect(r.broken).toEqual([]);
    expect(r.detail).toBeNull();
    expect(r.brokenAfterClose, "通常の終了で、守りの CDP が切れたことを崩れと数えた").toEqual([]);
    expect(r.leaksAfterClose.size).toBe(0);
    expect(r.reports.swtype, "SharedWorker が page・iframe で使える").toEqual(expect.arrayContaining(["page_undefined", "iframe_undefined"]));
    expect(r.reports.swtype.some((x) => x.endsWith("function"))).toBe(false);
    expect(heldNow(), "遮断が効いたのに止める印が書かれた").toBeNull();
    noneLeft(); // 閉じたあとは、鍵・印が残らない
  }, 45_000);

  test("Worker・Service Worker への差し替えが 0.4 秒遅れても（遅い PC）、動き出しを止めているので、upgrade は 0・すり抜けも 0", async () => {
    const r = await scenario({ slowMs: 400 });
    for (const k of SRCS) expect(r.reports[k] ?? [], `${k} が試みていない`).toContain("tried");
    expect(r.upgrades).toEqual([]);
    expect(r.leaks.size).toBe(0);
  }, 45_000);

  test("仕掛けを全部外した対照：全経路が届き、見張りは全部を 1 回ずつ数える（付け直した経路から二重に数えない）", async () => {
    const r = await scenario({ skipPageStub: true, skipWorkerStub: true, keepOpenOnLeak: true });
    expect(r.upgrades).toEqual([...SRCS].sort());
    expect(total(r.leaks)).toBe(SRCS.length);
    expect([...r.leaks.keys()].sort()).toEqual(["127.0.0.1", "localhost"]);
    expect(r.detail).not.toContain("Edge を閉じた"); // 閉じない設定のときは、閉じたと書かない
    expect(heldNow(), "閉じない設定でも、すり抜けたら印は書く").not.toBeNull();
  }, 45_000);

  test("ページの差し替えだけを外す：ページ・同じ出どころの iframe・別プロセスの iframe が届く。Worker 系は止まる", async () => {
    const r = await scenario({ skipPageStub: true, keepOpenOnLeak: true });
    // 守る中身：ページ・iframe・別プロセスの iframe が届き、Worker・Service Worker は止まる。ページ側の差し替えを外すと SharedWorker は残り、その差し替えは競り負けることがある（補助の層）ので、届いても数えない
    const reached = r.upgrades.filter((u) => u !== "shared");
    expect(reached).toEqual(["iframe", "oopif", "page"]);
    expect(total(r.leaks), "届いた数 = 数えた数").toBe(r.upgrades.length);
  }, 45_000);

  test("Worker 系の差し替えだけを外す：Worker・Service Worker が届く。SharedWorker は、ページ側で消えているので作られない", async () => {
    const r = await scenario({ skipWorkerStub: true, keepOpenOnLeak: true });
    expect(r.upgrades).toEqual(["sw", "sw0", "worker"]);
    expect(total(r.leaks)).toBe(3);
    expect(r.reports.shared).toContain("absent");
  }, 45_000);

  test("見張りの有効化（Network.enable）が遅れても、返事を待ってから動かすので、作られた WebSocket を見逃さない（実際に届いた数 = 数えた数）", async () => {
    const r = await scenario({ skipWorkerStub: true, keepOpenOnLeak: true, slowNetMs: 500 });
    expect(r.upgrades.length).toBeGreaterThanOrEqual(3);
    expect(total(r.leaks)).toBe(r.upgrades.length);
  }, 45_000);
});

describe("すり抜け・守りの崩れを見つけたら、その場で Edge を閉じ、その回は失敗", () => {
  test("Worker 系の差し替えを外す：すり抜けを見つけ、Edge の本体が終わり、鍵と印が戻る。理由に WebSocket・ホスト名だけ", async () => {
    let pid = 0;
    const t0 = Date.now();
    const order: string[] = [];
    const r = await scenario({ skipWorkerStub: true, trace: (e) => { spawnedPid((n) => (pid = n))(e); order.push(e.replace(/:\d+$/, "")); } });
    expect(r.closedByLeak).toBe(true);
    expect(heldNow(), "すり抜けたのに印が書かれていない").not.toBeNull();
    expect(order, "すり抜けでは taskkill で即座に落とす").toContain("taskkill");
    expect(order, "すり抜けでは Browser.close を待たない").not.toContain("browser.close");
    await expect(openBrowser({ headless: true, lockWaitMs: 5_000 })).rejects.toBeInstanceOf(EdgeHeld);
    noneLeft();
    expect(r.leaks.has("127.0.0.1")).toBe(true);
    expect(r.detail).toContain("WebSocket が作られた");
    expect(r.detail).toContain("127.0.0.1");
    expect(r.detail).toContain("Edge を閉じた");
    expect(r.detail).not.toContain("SECRET");
    expect(r.detail).not.toMatch(/token|:\d{4,5}/);
    expect(Date.now() - t0).toBeLessThan(40_000); // 閉じたので、15 秒の待ちを使い切らない
    expect(pid).toBeGreaterThan(0);
    expect(await ended(pid), "Edge の本体が残っている").toBe(true);
    noneLeft();
  }, 45_000);

  test("差し替えの命令が失敗した（守りが働かない）：その対象を動かさずに Edge を閉じ、その回は失敗。理由に WebSocket と「守りが働かなかった」", async () => {
    let pid = 0;
    const sess = await openBrowser({ headless: true, lockWaitMs: 30_000, wsGuardTest: { breakStub: true, trace: spawnedPid((n) => (pid = n)) } });
    void newPage(sess).catch(() => {}); // 最初の画面の対象から失敗する（動かさないので、開き終えない。Edge を落としたあとは戻らないことがあるので、待たない）
    for (const end = Date.now() + 10_000; Date.now() < end && !sess.leakSignal.aborted; ) await Bun.sleep(50);
    expect(sess.leakSignal.aborted).toBe(true);
    expect(sess.broken.length).toBeGreaterThan(0);
    expect(leakDetail(sess)).toContain("WebSocket を止める守りが働かなかった");
    expect(heldNow(), "守りの崩れだけでは印を書かない（その回の失敗だけ）").toBeNull();
    await sess.close();
    expect(await ended(pid)).toBe(true);
    noneLeft();
  }, 90_000);

  test("守り側の CDP が切れた：守りが崩れたので Edge を閉じ、その回は失敗", async () => {
    let armed: Armed | undefined;
    const r = await scenario({ onArmed: (a) => (armed = a) }, { after: async () => armed!.dropForTest() });
    expect(r.closedByLeak).toBe(true);
    expect(r.broken.some((b) => b.includes("CDP"))).toBe(true);
    expect(r.detail).toContain("守りが働かなかった");
    expect(heldNow(), "CDP の切断だけでは印を書かない").toBeNull();
    noneLeft();
  }, 45_000);

  test("すり抜けを見つけたら、呼ぶ側が close しなくても、その場で Edge の本体が終わり、鍵と印が戻る", async () => {
    let pid = 0, armed: Armed | undefined;
    const sess = await openBrowser({ headless: true, lockWaitMs: 30_000, wsGuardTest: { onArmed: (a) => (armed = a), trace: spawnedPid((n) => (pid = n)) } });
    expect(alive(pid)).toBe(true);
    armed!.leakForTest("push.example"); // ここで閉じる。sess.close() は呼ばない
    expect(await ended(pid), "Edge の本体が残っている").toBe(true);
    for (const end = Date.now() + 10_000; Date.now() < end && (existsSync(EDGE_PID) || holder(EDGE_LOCK)); ) await Bun.sleep(50);
    noneLeft();
    expect(sess.leakSignal.aborted).toBe(true);
    expect(heldNow()?.detail, "印の理由にホスト名").toContain("push.example");
    await sess.close(); // 後始末（済んでいても安全）
  }, 45_000);

  test("仕掛けを張ったあとに呼ぶ側が打ち切った（signal）のと、すり抜けが重なったら、打ち切りでなくすり抜けの理由（ホスト名）を返す", async () => {
    const ac = new AbortController();
    const err = await openBrowser({
      headless: true,
      lockWaitMs: 30_000,
      signal: ac.signal,
      wsGuardTest: { onArmed: (a) => { a.leakForTest("push.example"); ac.abort(); } },
    }).then(() => null, (e) => e as Error);
    expect(err?.message).toContain("push.example");
    noneLeft();
  }, 45_000);

  test("印がある間は、Edge を起こさずに断る（EdgeHeld）。鍵は返す。印を消せば、また開ける", async () => {
    const order: string[] = [];
    markHeld({ hosts: ["push.example"], detail: "試験" });
    const err = await openBrowser({ headless: true, lockWaitMs: 5_000, wsGuardTest: { trace: (e) => order.push(e) } }).then((s) => { void s.close(); return null; }, (e) => e as Error); // 断られず開いたら閉じる
    expect(err).toBeInstanceOf(EdgeHeld);
    expect(err?.message).toContain("ユーザーが判断してから解く");
    expect(order, "断ったのに Edge を起こした").toEqual([]);
    noneLeft();
    clearHold();
    const s = await openBrowser({ headless: true, lockWaitMs: 30_000 });
    await s.close();
    noneLeft();
  }, 45_000);

  test("仕掛けを張っている間にすり抜けが見つかった：その理由（ホスト名）を投げて、Edge を閉じ、鍵と印を返す", async () => {
    let pid = 0;
    const err = await openBrowser({
      headless: true,
      lockWaitMs: 30_000,
      wsGuardTest: { onArmed: (a) => a.leakForTest("push.example"), trace: spawnedPid((n) => (pid = n)) },
    }).then(() => null, (e) => e as Error);
    expect(err?.message).toContain("WebSocket が作られた");
    expect(err?.message).toContain("push.example");
    expect(heldNow()?.detail, "開いている途中のすり抜けでも印を書く").toContain("push.example");
    expect(await ended(pid)).toBe(true);
    noneLeft();
  }, 45_000);

  test("最初の仕掛け（ブラウザ全体）が張れない：投げて、Edge を閉じ、鍵と印を返す（止める仕組みなしでは返さない）", async () => {
    let pid = 0;
    const err = await openBrowser({ headless: true, lockWaitMs: 30_000, wsGuardTest: { breakArm: true, trace: spawnedPid((n) => (pid = n)) } }).then(() => null, (e) => e as Error);
    expect(err?.message).toContain("WebSocket を止める仕掛けが張れない");
    expect(pid).toBeGreaterThan(0);
    expect(await ended(pid), "Edge の本体が残っている").toBe(true);
    noneLeft();
  }, 45_000);

  test("閉じる順番：Edge が終わってから、守りの CDP を閉じる（見張りは Edge が終わるまで続ける）", async () => {
    const order: string[] = [];
    const s = await openBrowser({ headless: true, lockWaitMs: 30_000, wsGuardTest: { trace: (e) => order.push(e.replace(/:\d+$/, "")) } });
    await s.close();
    // 守る順番：Edge が終わってから守りの CDP を閉じる（終わりが guard.close）。ふだんの close は Browser.close で、taskkill しない。
    // 守りの崩れ（負荷で Edge 自身の拡張機能の対象が遅れた等）が記録された回は、落とす動きが入るので、順番の骨だけを見る
    expect(order[0]).toBe("spawned");
    expect(order.indexOf("edge.exited")).toBeGreaterThan(0);
    expect(order.at(-1), "Edge が終わる前に守りの CDP を閉じた").toBe("guard.close");
    expect(order.indexOf("edge.exited")).toBe(order.length - 2);
    if (!s.broken.length) expect(order, "ふだんの close は Browser.close。taskkill しない").toEqual(["spawned", "browser.close", "edge.exited", "guard.close"]);
    noneLeft();
  }, 45_000);

  test("onPage：ページが開いた直後（移動の前）に、そのページと CDP 接続を渡して呼ぶ。newPage が返る前に済む", async () => {
    const calls: { page: unknown; url: string; cdp: boolean }[] = [];
    const sess = await openBrowser({
      headless: true,
      lockWaitMs: 30_000,
      onPage: async (page, cdp) => {
        calls.push({ page, url: page.url(), cdp: typeof cdp.send === "function" && (await cdp.send("Runtime.evaluate", { expression: "1+1" })).result.value === 2 });
      },
    });
    try {
      const page = await newPage(sess);
      const mine = calls.find((c) => c.page === page);
      expect(mine, "newPage が返る前に呼ばれていない").toBeDefined();
      expect(mine!.url, "移動の前に呼ぶ").toBe("about:blank");
      expect(mine!.cdp).toBe(true);
    } finally {
      await sess.close();
    }
    noneLeft();
  }, 45_000);
});

describe("主の層：名前解決を断つ（--host-resolver-rules）。時間の競り合いがない", () => {
  test("規則の組み立て：*.x は x そのものも断つ・足す規則は最後・空なら空", () => {
    expect(resolverRules(["*.a.example"])).toBe("MAP *.a.example ~NOTFOUND,MAP a.example ~NOTFOUND");
    expect(resolverRules(["b.example"], "MAP *.test 127.0.0.1")).toBe("MAP b.example ~NOTFOUND,MAP *.test 127.0.0.1");
    expect(resolverRules()).toBe("");
  });

  test("宛先の当て方（1 か所の関数）：*.x は x の下のどのサブドメインにも・x そのものにも当たる。似た名前・別の末尾には当たらない。規則の組み立ても同じ一覧を使う", () => {
    const deny = ["*.push.example", "exact.example"];
    for (const h of ["a.push.example", "b.a.push.example", "push.example", "EXACT.example", "exact.example"]) expect(hostDenied(h, deny), h).toBe(true);
    for (const h of ["xpush.example", "push.example.evil.test", "a.push.example.evil.test", "sub.exact.example", "other.example", "(ホスト不明)"]) expect(hostDenied(h, deny), h).toBe(false);
    expect(hostDenied("a.example", [])).toBe(false);
    expect(denyPatterns(deny)).toEqual(["*.push.example", "push.example", "exact.example"]);
    expect(resolverRules(deny).split(",")).toEqual(denyPatterns(deny).map((p) => `MAP ${p} ~NOTFOUND`));
  });

  test("止めた宛先への試みは、差し替えを全部外していても、すり抜けにしない（Edge を閉じず、失敗にもしない）。ホスト名ごとに数えるだけ", async () => {
    const r = await scenario({ skipPageStub: true, skipWorkerStub: true }, { wsName: WSNAME, deny: ["*." + WSNAME] });
    for (const k of SRCS) expect(r.reports[k] ?? [], `${k} が試みていない`).toContain("tried");
    expect(r.upgrades).toEqual([]);
    expect(r.closedByLeak).toBe(false);
    expect(r.leaks.size).toBe(0);
    expect(r.detail).toBeNull();
    expect(r.refused.get(WSNAME) ?? 0, "止めた試みを数えていない").toBeGreaterThanOrEqual(SRCS.length);
    expect(heldNow(), "止めた宛先への試みで、止める印が書かれた（印はすり抜けだけ）").toBeNull();
  }, 45_000);

  test("止めない宛先への試みは、ほかの宛先を止めていても、これまでどおりすり抜け（その場で閉じる）", async () => {
    const r = await scenario({ skipPageStub: true, skipWorkerStub: true }, { wsName: WSNAME, deny: ["*.other.test"] });
    expect(r.closedByLeak).toBe(true);
    expect(r.leaks.has(WSNAME)).toBe(true);
    expect(r.refused.size).toBe(0);
    expect(r.detail).toContain("WebSocket が作られた");
    expect(r.detail).not.toContain("規則が効いていない");
  }, 45_000);

  test("止めた宛先でも、応答が来たら（向け先の規則だけ残して断つ規則を外す）すり抜け：閉じて失敗にし、理由に「断つ規則が効いていない」", async () => {
    const r = await scenario({ skipPageStub: true, skipWorkerStub: true, skipDenyRules: true }, { wsName: WSNAME, deny: ["*." + WSNAME] });
    expect(r.closedByLeak).toBe(true);
    expect(r.leaks.has(WSNAME)).toBe(true);
    expect(r.ruleFailed.has(WSNAME)).toBe(true);
    expect(r.detail).toContain("名前解決を断つ規則が効いていない");
    expect(r.detail).toContain(WSNAME);
    expect(r.detail).not.toMatch(/SECRET|:\d{4,5}/);
    expect(heldNow(), "応答が来たのに止める印が書かれていない").not.toBeNull();
  }, 45_000);

  test("対照：差し替えを全部外し、名前解決も断たない → 宛先（ws-a.test）に全経路が届く", async () => {
    const r = await scenario({ skipPageStub: true, skipWorkerStub: true, keepOpenOnLeak: true }, { wsName: WSNAME });
    expect(r.upgrades).toEqual([...SRCS].sort());
  }, 45_000);

  test("差し替えを全部外しても、宛先の名前解決を断てば、どの経路も届かない（Worker・Service Worker を含め、起動の時点から効く）", async () => {
    const r = await scenario({ skipPageStub: true, skipWorkerStub: true, keepOpenOnLeak: true }, { wsName: WSNAME, deny: [WSNAME] });
    for (const k of SRCS) expect(r.reports[k] ?? [], `${k} が試みていない`).toContain("tried");
    expect(r.upgrades).toEqual([]);
  }, 45_000);

  test("SharedWorker への差し替えが遅れて先に走っても（補助の層は競り負ける）、断った宛先には届かない。断らなければ届く", async () => {
    // ページ側の差し替えも外す（外さないと SharedWorker 自体が消えていて、遅れた差し替えの試験にならない）
    const slow: GuardTest = { slowMs: 400, slowTypes: ["shared_worker"], keepOpenOnLeak: true, skipPageStub: true };
    const denied = await scenario(slow, { wsName: WSNAME, deny: [WSNAME] });
    expect(denied.reports.shared ?? []).toContain("tried");
    expect(denied.upgrades).toEqual([]);
    const open = await scenario(slow, { wsName: WSNAME });
    expect(open.upgrades, "遅れた SharedWorker が通り抜けること（試験が落ちうることの確認）").toContain("shared");
  }, 60_000);

  test("Service Worker を止めて動かし直しても（差し替えが消える）、断った宛先には届かない", async () => {
    const restart: Opt["after"] = async (sess, page, srv) => {
      const c = await sess.ctx.newCDPSession(page);
      await c.send("ServiceWorker.enable");
      await c.send("ServiceWorker.stopAllWorkers");
      const tried = () => (srv.reports.sw ?? []).filter((x) => x === "tried").length;
      const before = tried();
      // 動かし直しの合図は、返事を待たずに（負荷が高いと Service Worker の準備が遅れ、返事が来ないことがある）、届くまで繰り返す
      const poke = () => Promise.race([page.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r?.active?.postMessage("go"))).catch(() => {}), Bun.sleep(3_000)]);
      for (const end = Date.now() + 25_000; Date.now() < end && tried() <= before; ) { await poke(); await Bun.sleep(300); }
      expect(tried(), "止めたあとの 2 回目が試みていない").toBeGreaterThan(before);
      await Bun.sleep(800);
    };
    const r = await scenario({ keepOpenOnLeak: true }, { wsName: WSNAME, deny: [WSNAME], after: restart });
    expect(r.upgrades).toEqual([]);
  }, 90_000);
});

describe("守りの部品", () => {
  test("通す宛先つきの差し替え：通す先だけ本物。作られたものの constructor・prototype.constructor から本物のクラスを取って素通りできない", () => {
    let real = 0;
    class RealWS extends EventTarget { constructor(public url: string) { super(); real++; } }
    const sb: any = { WebSocket: RealWS, EventTarget, Event, CloseEvent: Event, DOMException, URL, setTimeout: () => 0, location: { href: "https://page.test/" } };
    runInNewContext(wsStubJs(["ok.test"]), sb);
    const W = sb.WebSocket;
    const ok = new W("wss://ok.test/x");
    expect(real, "通す先が本物でない").toBe(1);
    new W("wss://bad.test/x");
    expect(real, "通さない先が本物になった").toBe(1);
    new (ok.constructor)("wss://bad.test/x");
    new (W.prototype.constructor)("wss://bad.test/x");
    new (Object.getPrototypeOf(ok).constructor)("wss://bad.test/x");
    expect(real, "constructor 経由で本物のクラスに届いた").toBe(1);
  });
  test("全部に当たる宛先（空・「*」・「*.*」）は、止める規則にも通す規則にも受けない。取り込み口の socketHosts にあれば、その部品を読み込まない", () => {
    for (const bad of ["", "*", "*.*", " "]) {
      expect(() => denyPatterns([bad]), JSON.stringify(bad)).toThrow("全部に当たる");
      expect(() => wsStubJs([bad]), JSON.stringify(bad)).toThrow();
    }
    expect(denyPatterns(["*.a.example"])).toEqual(["*.a.example", "a.example"]);
    expect(socketHostsOf([{ name: "x", socketHosts: ["*.a.example"] } as any])).toEqual(["*.a.example"]);
  });
  test("読み込み：socketHosts に「*」を持つ部品は、一覧に入れず理由を残す", async () => {
    const { mkdtempSync, mkdirSync, writeFileSync, rmSync } =await import("node:fs");
    const { join, basename } = await import("node:path");
    const { tmpdir } = await import("node:os");
    const { loadAdapterDir } = await import("../../lib/archive/adapters/registry.ts");
    const dir = mkdtempSync(join(tmpdir(), "ws-sock-"));
    for (const [n, hosts] of [["ok", '["*.a.example"]'], ["all", '["*"]'], ["empty", '[""]']] as const) {
      mkdirSync(join(dir, n));
      writeFileSync(join(dir, n, "index.ts"), `export default { name: "${n}", socketHosts: ${hosts}, create() { return []; } };`);
    }
    const errs: { dir: string; error: string }[] = [];
    const got = await loadAdapterDir(dir, errs);
    expect(got.map((a) => a.name)).toEqual(["ok"]);
    expect(errs.map((e) => basename(e.dir)).sort()).toEqual(["all", "empty"]);
    expect(errs[0]!.error).toContain("全部に当たる");
    rmSync(dir, { recursive: true, force: true });
  });
  test("ホスト名だけ（クエリ・トークン・パス・ポートを残さない）", () => {
    expect(wsHost("wss://pub.push.example.test:443/v4/c?auth=SECRET&tid=1")).toBe("pub.push.example.test");
    expect(wsHost("not a url")).toBe("(ホスト不明)");
  });
  test("leakDetail：なければ null。あれば件数・ホスト・「WebSocket が作られた」。守りの崩れは別の文。閉じない設定では「Edge を閉じた」を書かない", () => {
    expect(leakDetail({ leaks: new Map(), broken: [] })).toBeNull();
    const d = leakDetail({ leaks: new Map([["a.example", 2], ["b.example", 1]]), broken: [] })!;
    expect(d).toContain("WebSocket が作られた");
    expect(d).toContain("3 件");
    expect(d).toContain("a.example");
    expect(d).toContain("Edge を閉じた");
    expect(leakDetail({ leaks: new Map(), broken: ["worker への差し替えが失敗した"] })).toContain("守りが働かなかった");
    expect(leakDetail({ leaks: new Map([["a.example", 1]]), keptOpen: true })).not.toContain("Edge を閉じた");
  });
  test("対象が消えただけの失敗は崩れと数えない。それ以外の失敗・時間切れ・例外は崩れ", () => {
    expect(bad({ error: { message: "Session with given id not found." } })).toBe(false);
    for (const m of ["Execution context was destroyed, most likely because of a navigation.", "Cannot find default execution context", "Execution context is not available in detached frame"]) expect(bad({ error: { message: m } }), m).toBe(false);
    expect(gone({ error: { message: "Target closed" } })).toBe(true);
    expect(bad({ error: { message: "'Runtime.evaluate' wasn't found" } })).toBe(true);
    expect(bad({ timeout: true })).toBe(true);
    expect(bad({ result: { exceptionDetails: { text: "x" } } })).toBe(true);
    expect(bad({ result: {} })).toBe(false);
  });
  test("CDP につなぐのに時間を区切る：開かなければ時間切れで投げる・signal が立てばすぐ投げる", async () => {
    const sock = Bun.listen({ hostname: "127.0.0.1", port: 0, socket: { data() {}, open() {} } }); // 受けるだけで、WebSocket の返事をしない
    try {
      const url = `ws://127.0.0.1:${sock.port}/`;
      const t0 = Date.now();
      await expect(new Cdp().open(url, { ms: 300 })).rejects.toThrow("時間切れ");
      expect(Date.now() - t0).toBeLessThan(3_000);
      const ac = new AbortController();
      setTimeout(() => ac.abort(), 100);
      const t1 = Date.now();
      await expect(new Cdp().open(url, { ms: 20_000, signal: ac.signal })).rejects.toThrow("打ち切られた");
      expect(Date.now() - t1).toBeLessThan(3_000);
    } finally {
      sock.stop(true);
    }
  });
});
