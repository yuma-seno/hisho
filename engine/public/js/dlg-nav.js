// TODO の詳細（ダイアログ）の、履歴・閉じ方・Esc・外側の押下の決まりと、下の画面の出し方（basePlan）。DOM を持たない（試験が直接呼べるように）。app.js と todo-dialog.js が使う。
// ダイアログは URL（#/todo/<ID>）を持つ履歴の 1 件として開く。閉じる（×）は、ダイアログが積んだ履歴の分だけ戻る
// （通知などから直接開いたときに、アプリの外へ戻らないように）。

// 履歴の 1 件に付ける印 { n, root }。n：この列（ダイアログの中で移った分）の長さ（この件を含む）。root：列の始まりが、アプリの中の戻り先を持たない直接の入口か
// cur：いまの履歴の印（すでにあればそのまま。再描画・正規化で積み直さない）。prev：直前に表示していた行き先 { dialog, mark }（最初の表示は null）
// 返り値：付ける印。付けなくてよければ null
export function nextMark({ cur, prev }) {
  if (cur && Number.isInteger(cur.n)) return null;
  if (!prev) return { n: 1, root: true };
  if (prev.dialog) return { n: (prev.mark?.n ?? 1) + 1, root: prev.mark?.root ?? true };
  return { n: 1, root: false };
}

// 閉じる（×・Esc・外側の押下）の動き。{ go: -n }＝履歴を n 件戻る／{ replace }＝この件を fallback に置き換える／root で 2 件以上積んだときは、戻ってから fallback に置き換える
export function closePlan(mark, fallback = "#/todo") {
  const n = Math.max(1, Number(mark?.n) || 1);
  const root = mark ? mark.root !== false : true; // 印がない（直接の入口とみなす）
  if (!root) return { go: -n };
  if (n > 1) return { go: -(n - 1), thenReplace: fallback };
  return { replace: fallback };
}

// 履歴が動いたとき、描き直すか。popstate は必ず（戻った先が今と同じ # だと hashchange が来ない：詳細 A→B→A と開いて × で 2 件戻るとき）。
// hashchange は、すでに描いた # と違うときだけ（同じ移動で popstate と hashchange の両方が来ても、2 回描かない）
export const shouldRender = (type, renderedHash, nowHash) => type === "popstate" || nowHash !== renderedHash;

// 外側の押下：押した所と離した所の両方が、背景そのもののときだけ（文字を選ぶドラッグが外へはみ出して閉じないように）
export const isBackdropTap = (downTarget, clickTarget, backdrop) => !!backdrop && downTarget === backdrop && clickTarget === backdrop;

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

// Esc で閉じるもの：いちばん上にあるものだけ。native の dialog（画像・図の拡大・検索）が開いていればそれ、次にメニュー、最後に詳細
export function escTarget({ modal, menu, dlg }) {
  if (modal) return "modal";
  if (menu) return "menu";
  if (dlg) return "dlg";
  return null;
}

// 下の画面（詳細でない行き先）の出し方。r＝行き先（parse の結果）、want＝その行き先の URL（canonical）、cur＝いま { sameView（出している画面が同じ受け持ちか）, shownHash（出したときの URL）}。
// チャットの `#/chat/<ID>` は、飛ぶための一度きりの印：飛んだら URL は `#/chat` に戻す（古い ID が残ると、読み直すたびにそのメッセージへ飛ぶ）。
// 返り値：act＝"show"（画面を出す）・"jump"（もう出ているので、飛ぶだけ）・"keep"（描き直さない。詳細を閉じたとき、読んでいた位置を保つ）／hash＝出したあとの URL（shownHash に入れる）／replace＝URL を置き換えるなら、その行き先
export function basePlan(r, want, cur) {
  if (r.view === "talk" && r.focus) return { act: cur.sameView ? "jump" : "show", hash: "#/chat", replace: "#/chat" };
  if (cur.sameView && cur.shownHash === want) return { act: "keep", hash: want, replace: null };
  return { act: "show", hash: want, replace: null };
}
