# #585 実装メモ（案B）。テストだけの PR → レビュー後に実装
- 新規 public/js/views/flow-sheet-logic.js: panelId / firstPick / shutOnRoute（test/flow-sheet.test.ts）
- flow.js: 変数 sheetShut。show(): shutOnRoute(sheetShut, from, tab, route.focus)（inHistory 中は変えない）
  行・箱のタップ=false、流れで見る(d.go)と‹›ジャンプ=true。side() は panelId、draw() の自動選択は firstPick
  narrow = matchMedia("(max-width: 860px)").matches（関数で呼ぶ）
- 暗幕: main に div.fl-scrim data-act="close"（side の前）。hidden は side に合わせる。PC は display:none
- CSS(860px内): .fl-side fixed top:64px, z 100, 暗幕 99, ::before つまみ44x5, safe-area-inset-bottom
  #toast は z 50 なので 110 に上げる（dialog は top layer なので問題なし）。ファイル表示・画像拡大は showModal
- 確認: 360/390/PC のスクショ、高さ 400px 程度で回答欄・会話入力。desk.ts / proto.mjs は 585/ にある（PNG は消した）
