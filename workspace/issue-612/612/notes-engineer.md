# #612 / PR #620 再開時のメモ
- 実装は完成・検証済み（bun test 2528 pass 0 fail、触ったファイルの tsc --strict クリーン）。写しは /tmp/atomaton-workspace/impl-final/。
- レビューの指摘で、担当の箱と図の配置の 3 件はテストだけの段階から外した。3 件を含む版は 612/tests-full/。
- レビューで「implement」が来たら：
  1. impl-final の engine/test/ 以外を同じ場所に写し戻す。flow-layout.js は impl-final/flow-layout.moved → engine/public/js/views/flow-layout.js。
  2. 612/tests-full/ の 2 ファイルを engine/test/ に写す（3 件が戻る。画面が使う owners と graph を呼ぶ）。impl-final のテストは写さない。
  写しの元は ad825f6。base が進んでいたら、丸写しせず差分として当てる。
- その後 update_pr（"Tests only" の行を外し、全体を書く）→ commit_and_push → hand_off_after_ci(on_green=reviewer, on_red=engineer)。
- PR 本文に載せる画面画像：https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/612/flow-after-move.png
  （move で並び替えた順が画面に出て、担当が札になり、親の箱にも出ることを、headless Chrome で実際の画面を描いて確かめた）
