// 起動の見張り（モジュールではない、ふつうのスクリプト。app.js より先に読む）。
// 画面の JS は 1 つでも取れないと全部動かず、下のタブも入力欄も出ない（通信が一瞬切れたときなど。チケット #6）。
// app.js が起きなかったら、1 回だけ自動で読み込み直し（起きたら app.js が数を消す）、それでもだめなら「もう一度読み込む」を出す
(() => {
  const KEY = "ws.bootRetry";
  let shown = false;
  const fail = () => {
    if (shown || window.__appReady) return;
    shown = true;
    let tried = true;
    try {
      tried = !!sessionStorage.getItem(KEY);
      if (!tried) sessionStorage.setItem(KEY, "1");
    } catch {}
    // まだ自動でやり直していなければ、もう一度だけ読み込む（何度も繰り返さない）
    if (!tried) return location.reload();
    const bar = document.createElement("div");
    bar.id = "bootFail";
    bar.setAttribute("role", "alert");
    bar.style.cssText = "position:fixed;left:12px;right:12px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:1000;padding:14px 16px;border-radius:12px;background:#27272a;color:#fafafa;font:15px/1.6 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.3);display:flex;gap:12px;align-items:center;justify-content:space-between";
    const msg = document.createElement("span");
    msg.textContent = "画面を読み込めませんでした（通信が一瞬切れたかもしれません）。";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "もう一度読み込む";
    btn.style.cssText = "flex:none;padding:8px 14px;border-radius:9px;border:0;background:#a78bfa;color:#18181b;font:inherit;font-weight:600";
    btn.onclick = () => location.reload();
    bar.append(msg, btn);
    document.body.append(bar);
  };
  // 画面の JS（モジュール）が取れなかった：script の error（要素の error は伝わらないので、取り込みの段階で拾う）
  addEventListener("error", (e) => e.target instanceof HTMLScriptElement && (document.readyState === "loading" ? addEventListener("DOMContentLoaded", fail) : fail()), true);
  // 起きない・遅すぎる（返事が来ないまま止まると、load も来ないので、ここから数える）
  setTimeout(() => (document.body ? fail() : addEventListener("DOMContentLoaded", fail)), 20000);
})();
