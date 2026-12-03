// 画像（#file）の拡大縮小の決まり：倍率の範囲・幅・ボタン／ホイール／ダブルクリックの倍率と、
// 拡大縮小したときにポインタの下の絵を動かさないスクロール位置。DOM は持たない（試験が直接呼ぶ）
export const MIN = 0.15; // これより縮めない（画面に収まる幅の 15%）
export const MAX = 6; // これより拡げない（同じ幅の 6 倍）

export const clampZoom = (z) => Math.min(MAX, Math.max(MIN, z));

// 100%（画面に収まる幅）＝ 画像の実寸か入れ物の幅の小さいほう。小さい画像を画面いっぱいに引き伸ばさない。
// 入れ物の幅がまだ 0 でも 0 にしない（幅 0 の画像は開けないため）
export const fitWidth = (natural, container) => Math.max(1, Math.min(natural, container));

// 倍率を、img に書く幅（px）にする
export const widthFor = (base, zoom) => Math.round(base * zoom);

// ＋／− のボタン：1 回で 1.25 倍、1/1.25 倍。上限・下限に当たったら動かない（ボタンを disabled にする根拠）
export const stepZoom = (z, up) => clampZoom(z * (up ? 1.25 : 1 / 1.25));

// ホイール（Ctrl＋ホイール＝トラックパッドのピンチ）：1 目盛りで 1.1 倍、1/1.1 倍
export const wheelZoom = (z, deltaY) => clampZoom(z * (deltaY < 0 ? 1.1 : 1 / 1.1));

// 倍率を変えたあとのスクロール位置。point はポインタの入れ物の左上からの位置、scroll は今のスクロール。
// point + scroll が「スクロールする前の、入れ物の中での絵の点」で、絵は倍率と同じだけ拡がる。
// その点を point の位置に留めるので、新しいスクロールは (point + scroll) * factor - point（先頭より前へは戻さない）
export const anchorScroll = ({ factor, point, scroll }) => Math.max(0, (point + scroll) * factor - point);

// ダブルクリック：100% でなければ 100% へ、100% なら前に見ていた倍率へ（100% 未満に縮めていたときも、その倍率に戻る）。
// まだ見ていないことは null で表す（値で代用しない：2.5 を入れると「戻る先が無い」と「2.5 に見ていた」が区別できない）
export const toggleZoom = (current, stored) => (current !== 1 ? 1 : stored ?? 2.5);

export const zoomLabel = (z) => `${Math.round(z * 100)}%`;
