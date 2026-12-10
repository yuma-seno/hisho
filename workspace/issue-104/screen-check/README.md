# 画面の動きの確認セット（issue #114 の run で作った）

親の枝（atomaton/issue-104）の engine/public を静的サーバーで配り、本物の Chromium（/usr/bin/chromium）で
設定の 3 項目・⌘+,・Enter で送る・TODO の詳細の幅・帯のキーを確かめる。結果は 28/28 ok。

流し方（/tmp は run をまたぐと消えるので、必要なら取り出す）:

1. 親の枝の tar を落として展開する
   bun -e 'const r=await fetch("https://codeload.github.com/yuma-seno/hisho/tar.gz/refs/heads/atomaton/issue-104");await Bun.write("/tmp/check114/parent.tgz",Buffer.from(await r.arrayBuffer()))'
   mkdir -p /tmp/check114 && tar -xzf /tmp/check114/parent.tgz -C /tmp/check114
2. /tmp/check114/serve.ts の root をその展開先 engine/public に合わせ、`bun serve.ts` で port を出す
3. `bun check.ts <port>`（playwright-core はリポジトリの node_modules のものを使う。executablePath は /usr/bin/chromium）

分かっている穴:
- アプリはサーバーにつながないので、チャットの帯そのものは出ない（帯のデータが要る）。帯のキーは
  「設定で受け付けた控え → todo-tags.bandKeyMatches → talk.js の keydown が preventDefault する」までを確認している。
- 画面の字は、このコンテナに日本語フォントがなく豆腐（□）で写る。見た目の確認は人が実機で。
- このセットの静的サーバーは /ws と /api を 404 で返す。コンソールの WebSocket 404 はそのため。
