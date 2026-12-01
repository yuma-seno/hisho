// プッシュ通知（この端末で受けるか）。iPhone はホーム画面に置いた PWA でだけ使える
import { on, send } from "./conn.js";
import { S } from "./state.js";
import { toast } from "./util.js";

on("push", (m) => {
  if (!m.ok) toast(`通知を登録できませんでした：${m.note}`);
  else if (m.test) toast("この端末で通知を受け取ります（試しに 1 通送りました）");
});

export const pushSupported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const b64uBytes = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));

// Service Worker の用意を待つ（登録に失敗すると終わらないので、5 秒で諦める）
async function sub() {
  const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((_, rej) => setTimeout(() => rej(new Error("Service Worker が用意できない")), 5000))]);
  return reg.pushManager.getSubscription();
}

// この端末の通知がオンか
export async function pushOn() {
  if (!pushSupported()) return false;
  const s = await sub().catch(() => null);
  return !!s && Notification.permission === "granted";
}

// 前に登録した端末は、つながるたびにサーバーへ登録し直す（サーバー側の控えが消えても戻るように）
export async function syncPush() {
  if (!pushSupported() || Notification.permission !== "granted") return;
  const s = await sub().catch(() => null);
  if (s) send({ type: "pushSubscribe", sub: s.toJSON(), ua: navigator.userAgent });
}

// オン・オフを切り替える。終わったら true（画面を描き直す）
export async function togglePush() {
  try {
    const s = await sub();
    if (s && Notification.permission === "granted") {
      if (!confirm("この端末の通知をオフにしますか？")) return false;
      send({ type: "pushUnsubscribe", endpoint: s.endpoint });
      await s.unsubscribe();
      toast("この端末の通知をオフにしました");
      return true;
    }
    if ((await Notification.requestPermission()) !== "granted") return toast("通知が許可されていません（ブラウザーの設定で許可してください）"), false;
    if (!S.pushKey) return toast("サーバーにつながってから、もう一度押してください"), false;
    const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((_, rej) => setTimeout(() => rej(new Error("Service Worker が用意できない")), 5000))]);
    const n = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64uBytes(S.pushKey) });
    send({ type: "pushSubscribe", sub: n.toJSON(), ua: navigator.userAgent, test: true });
    return true;
  } catch (e) {
    toast(`通知を切り替えられませんでした：${e?.message ?? e}`);
    return false;
  }
}
