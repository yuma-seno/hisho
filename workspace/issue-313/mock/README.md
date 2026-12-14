# 使用量ダイアログの図案（#313 の続き）

`mk.py` が `engine/public/js/usage.js` を HEAD から作り直して、案ごとの画面にする（コミットしない）。
`shot.ts` が Chrome（playwright-core、/usr/bin/google-chrome）でエンジンに繋いで撮る。

## 手順

1. ワークスペースを作って起こす（`?mock` を付けると見本の利用枠が出る）
   ```sh
   bun engine/main.ts init /tmp/ws4 --port 8795 --no-autostart --runtime claude-code --no-ask
   python3 seed.py /tmp/ws4          # 4 エージェント・3 実行体・7 日＋24 時間の控え
   HISHO_WORKSPACE=/tmp/ws4 bun engine/main.ts run &
   ```
2. 案を作って撮る
   ```sh
   cp shot.ts ./.tmp-shot.ts && python3 mk.py a
   bun ./.tmp-shot.ts a                        # いま（エージェント）
   bun ./.tmp-shot.ts a --lens=実行体          # いま（実行体）
   bun ./.tmp-shot.ts a --tab=推移 --lens=実行体
   bun ./.tmp-shot.ts a --w=900                # PC 幅
   python3 mk.py b && bun ./.tmp-shot.ts b --tab=内訳 --lens=実行体
   python3 mk.py c && bun ./.tmp-shot.ts c
   python3 mk.py base                          # 元に戻す
   ```
3. 撮り終えたら `git show HEAD:engine/public/js/usage.js > engine/public/js/usage.js` で戻す（`git checkout` は使えない）。`.tmp-shot.ts` と `engine/public/mock-jp-*.woff2` を消す。

## 日本語のフォント

この機械には日本語のフォントが無いので、豆腐になる。Noto Sans JP を取ってきて、`shot.ts` が
`/mock-jp-400.woff2` の要求を横取りして渡している（`public/` は .woff2 を配らない・CSP が data: を断るため）。
```sh
bun -e 'for (const w of [400,700]) { const r = await fetch(`https://cdn.jsdelivr.net/npm/@fontsource/noto-sans-jp@5.2.5/files/noto-sans-jp-japanese-${w}-normal.woff2`); await Bun.write(`/tmp/noto-jp-${w}.woff2`, await r.arrayBuffer()); }'
```

## 案

- `a`: タブ列の右に「エージェント｜実行体」。両方のタブで同じ軸を見る。
- `b`: タブを 3 つ（いま＝利用枠／内訳／推移）。内訳が 1 画面を使う。
- `c`: 切り替えなし。色＝実行体。全体の棒＋エージェントごとの積み上げ棒（エージェント×実行体の内訳は見本の値）。
