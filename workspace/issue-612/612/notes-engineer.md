# #612 再開時のメモ（テストだけの PR を開いたあと）
- 実装は完成・検証済み（bun test 2528 pass 0 fail、触ったファイルの tsc --strict クリーン）。写しは /tmp/atomaton-workspace/impl-final/。
- レビューで「implement」が来たら：impl-final の engine/test/ 以外を同じ場所に写し戻す。flow-layout.js は
  impl-final/flow-layout.moved → engine/public/js/views/flow-layout.js。
  テストは PR 側（テスト内で dynamic import にした版）を使い、impl-final のテストは写さない。
- 写しの元は ad825f6。base が進んでいたら、丸写しせず差分として当てる。
- その後 update_pr（"Tests only" の行を外し、下の内容を書く）→ commit_and_push →
  hand_off_after_ci(on_green=reviewer, on_red=engineer)。
- PR 本文に載せる画面画像：https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/612/flow-after-move.png
  （move で並び替えた順が画面に出て、担当が札になり、親の箱にも出ることを、headless Chrome で実際の画面を描いて確かめた）
