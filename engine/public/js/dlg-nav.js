// native の dialog の閉じ方の決まり。DOM を持たない（試験が直接呼べるように）。app.js と views/flow-changes.js が使う。

// native の dialog（会話の検索・チャットの検索・日時・使用量・ファイル）を、外側（背景）の押下で閉じるようにする。
// 背景の押下は行き先が dialog 要素そのものになる（::backdrop は要素でない）が、枠の内側の余白（dialog 自身の padding・
// 見出しの下の余白）も同じ行き先になる。行き先だけでは区別できないので、座標が枠（getBoundingClientRect）の外かも見る。
// 押した所・離した所の両方で、行き先が dialog そのもので座標が枠の外（背景）のときだけ閉じる
export function backdropCloses(d) {
  const outside = (e) => {
    const r = d.getBoundingClientRect();
    return e.clientX < r.left || r.right < e.clientX || e.clientY < r.top || r.bottom < e.clientY;
  };
  let down = false; // 押した所が背景だったか（離した所を見たら忘れる）
  d.addEventListener("pointerdown", (e) => (down = e.target === d && outside(e)));
  d.addEventListener("click", (e) => {
    if (down && e.target === d && outside(e)) d.close();
    down = false;
  });
}
