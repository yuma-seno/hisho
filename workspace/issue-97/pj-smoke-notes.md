# headless での確認用のメモ（#97 の集約）

## やり方
- /tmp/pj-smoke.ts：bun で engine/public を静的に配り、/ws で偽の sessions を送る。chromium（/usr/bin/chromium）を playwright-core で動かして画面を見る。
- agents 1 人は pj「経費精算」、1 人は pj なし。秘書は上に固定。
- 確かめること：
  1. 一覧が「経費精算」「PJ なし」の畳みに分かれる。
  2. 会話の画面（#/agents/a1）の「その他」→「PJ を付け替える」→ 入力 → 送ると、サーバーに {type:"pjSet", agent:"a1", pj:"採用"} が届く。
  3. 空で送ると pj:"" が届く。
- bun run /tmp/pj-smoke.ts で動く。終わったら掃除。
