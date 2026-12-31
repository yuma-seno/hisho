// 画面の移り方と、native の dialog の閉じ方の決まり。DOM を持たない（試験が直接呼べるように）。app.js が使う。

// 履歴が動いたとき、描き直すか。popstate は必ず（戻った先が今と同じ # だと hashchange が来ない：詳細 A→B→A と開いて × で 2 件戻るとき）。
// hashchange は、すでに描いた # と違うときだけ（同じ移動で popstate と hashchange の両方が来ても、2 回描かない）
export const shouldRender = (type, renderedHash, nowHash) => type === "popstate" || nowHash !== renderedHash;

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

// 画面の出し方。r＝行き先（parse の結果）、want＝その行き先の URL（canonical）、cur＝いま { sameView（出している画面が同じ受け持ちか）, shownHash（出したときの URL）}。
// チャットの `#/chat/<ID>` は、飛ぶための一度きりの印：飛んだら URL は `#/chat` に戻す（古い ID が残ると、読み直すたびにそのメッセージへ飛ぶ）。
// 返り値：act＝"show"（画面を出す）・"jump"（もう出ているので、飛ぶだけ）・"keep"（描き直さない。読んでいた位置を保つ）／hash＝出したあとの URL（shownHash に入れる）／replace＝URL を置き換えるなら、その行き先
export function basePlan(r, want, cur) {
  if (r.view === "talk" && r.focus) return { act: cur.sameView ? "jump" : "show", hash: "#/chat", replace: "#/chat" };
  if (cur.sameView && cur.shownHash === want) return { act: "keep", hash: want, replace: null };
  return { act: "show", hash: want, replace: null };
}
