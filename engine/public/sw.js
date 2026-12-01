// Service Worker。ホーム画面に置いたとき（PWA）に、PC のサーバーにつながらなければ、その旨の画面を出す。プッシュ通知もここで受ける。
// 画面のファイル（style.css・boot.js・js/・vendor/）は、いつもサーバーから取る。取れたら控えを置き、取れなかったとき（通信が一瞬切れたなど）だけ、
// 1 回やり直してから控えを出す。画面の JS は 1 つでも取れないと全部動かず、下のタブも入力欄も出なくなるため（チケット #6）
const CACHE = "offline-v2";
const APP = "app-v1"; // 画面のファイルの控え（最後に取れたもの）
// mermaid（図。大きい）は除く：サーバーが「ずっと控えてよい」で返すので、ブラウザの控えに任せる（ここで取り直すと毎回落とし直す）
const isApp = (url) => url.origin === self.location.origin && (url.pathname === "/style.css" || url.pathname === "/boot.js" || url.pathname === "/theme-boot.js" || (/^\/(js|vendor)\//.test(url.pathname) && !url.pathname.startsWith("/vendor/mermaid-")));
const WAIT_MS = 6000; // 返事が来ないまま止まったときに、見切るまでの時間（返事の頭が届くまで）
const OFFLINE = ["/offline.html", "/offline.css", "/icon.svg"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(OFFLINE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== APP).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

// 画面を開くときだけ見る。つながらない・「相手がいない」（502・503・504）と返ってきたら、控えておいた画面を出す
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((r) => (r.status === 502 || r.status === 503 || r.status === 504 ? caches.match("/offline.html").then((o) => o ?? r) : r))
        .catch(() => caches.match("/offline.html")),
    );
  } else if (OFFLINE.includes(new URL(req.url).pathname)) {
    e.respondWith(caches.match(req).then((r) => r ?? fetch(req)));
  } else if (req.method === "GET" && isApp(new URL(req.url))) {
    e.respondWith(appFile(req));
  }
});

async function appFile(req) {
  const cache = await caches.open(APP);
  for (let i = 0; i < 2; i++) {
    try {
      const ac = new AbortController();
      const timer = setTimeout(() => ac.abort(), WAIT_MS);
      const r = await fetch(req, { cache: "no-store", signal: ac.signal }).finally(() => clearTimeout(timer));
      // ログイン画面などへ飛ばされたもの（redirected）は、画面のファイルではないので控えない
      if (r.ok && !r.redirected) {
        cache.put(req, r.clone()).catch(() => {});
        return r;
      }
      if (r.status > 0 && r.status < 500 && !r.redirected) return r; // ない（404）などは、そのまま返す
    } catch {}
    if (i === 0) await new Promise((res) => setTimeout(res, 500));
  }
  return (await cache.match(req, { ignoreSearch: true })) ?? Response.error();
}

// プッシュ通知（サーバーが端末の鍵で暗号化して送る。中身は { title, body, url, tag }）
self.addEventListener("push", (e) => {
  let d = {};
  try {
    d = e.data ? e.data.json() : {};
  } catch {
    d = { body: e.data ? e.data.text() : "" };
  }
  e.waitUntil(
    self.registration.showNotification(d.title || "ワークスペース", {
      body: d.body || "",
      tag: d.tag || undefined,
      renotify: !!d.tag,
      data: { url: d.url || "/" },
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      lang: "ja",
    }),
  );
});

// 通知を押したら、開いている画面をその会話へ移す（なければ開く）
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || "/", self.location.origin).href;
  e.waitUntil(
    (async () => {
      const list = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const c of list) {
        if (new URL(c.url).origin !== self.location.origin) continue;
        c.postMessage({ type: "open", url });
        return c.focus();
      }
      return self.clients.openWindow(url);
    })(),
  );
});
