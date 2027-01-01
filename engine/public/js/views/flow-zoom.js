// 図を手で拡大縮小する操作（タッチのピンチ・Ctrl+wheel・トラックパッドのピンチ）を、
// zoomBy(倍率の比, 前の位置, 今の位置) にして渡す。位置は画面の座標。倍率そのものは呼ぶ側が持つ
export function watchZoom(el, zoomBy) {
  let pinch = null; // 2 本指の、直前の間隔と中点
  const read = ([a, b]) => ({ gap: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 });
  const touches = (e) => (pinch = e.touches.length === 2 ? read(e.touches) : null);
  for (const type of ["touchstart", "touchend", "touchcancel"]) el.addEventListener(type, touches, { passive: true });
  el.addEventListener(
    "touchmove",
    (e) => {
      if (!pinch || e.touches.length !== 2) return;
      e.preventDefault();
      const now = read(e.touches);
      if (pinch.gap && now.gap) zoomBy(now.gap / pinch.gap, pinch, now);
      pinch = now;
    },
    { passive: false },
  );

  // Ctrl のないホイールは、いつものスクロール。トラックパッドのピンチも ctrlKey の付いた wheel で届く
  el.addEventListener(
    "wheel",
    (e) => {
      if (!e.ctrlKey) return;
      e.preventDefault(); // ページ全体を拡大させない
      // マウスの 1 目盛り（100 前後）で飛びすぎないように、1 回の差分を抑える。deltaMode 1 は行の数
      const dy = Math.max(-20, Math.min(20, e.deltaY * (e.deltaMode === 1 ? 16 : 1)));
      zoomBy(Math.exp(-dy / 100), { x: e.clientX, y: e.clientY });
    },
    { passive: false },
  );

  // Mac の Safari は、トラックパッドのピンチを wheel ではなく gesture の出来事で知らせる。
  // iOS の Safari は指のピンチでもこれを出すので、指で操作している間は使わない
  let scale = 1;
  el.addEventListener("gesturestart", (e) => {
    e.preventDefault();
    scale = 1;
  });
  el.addEventListener("gesturechange", (e) => {
    e.preventDefault();
    if (pinch) return;
    zoomBy(e.scale / scale, { x: e.clientX, y: e.clientY });
    scale = e.scale;
  });
}
