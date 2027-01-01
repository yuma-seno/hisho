---
name: explainer-video
description: 仕組み・流れ・前後の違いを、15〜90 秒の説明動画（mp4 か webm。video）にするときの手順。問いのカードの video に付ける動画を作るとき、止まった図では動きや順番が伝わらないときに使う。コマンドは video。1 枚の図で足りるなら diagram、画面の見本は render。
---

# 説明動画を作る

1 つの HTML が Canvas に全部のコマを描き、`video` が mp4 か webm にする。画像や映像の素材は使わない。コードで描けないものは見せない。
ナレーションの行は、画面の下に字幕として出る。指定しなければ無音の動画になる。

## 手順

作業の場所は `agents/secretary/work/videos/<名前>/`（秘書以外は自分の `agents/<名前>/work/videos/<名前>/`）。

```
video doctor
video init  agents/secretary/work/videos/名前/page.html
video check agents/secretary/work/videos/名前/page.html
video make  agents/secretary/work/videos/名前/page.html agents/secretary/work/videos/名前/名前.mp4
```

1. `video doctor`：ブラウザ・ffmpeg・日本語の書体・edge-tts の有無と入れ方が出る。足りないものは勝手に入れず、出た 1 行を人に伝える。
2. 「見終わった人が何に答えられるか」を 1 文で決める。それに効かない区切りは削る。
3. ナレーション（字幕）の行を、絵より先に書く。1 行に 1 つのこと。
4. `video init` でひな形を書き出し、CONTENT の部分を書き換える。あるファイルは上書きしない。
5. `video check` が通るまで直す。
6. **絵を見る。** ページの隣の `preview/sheet.png`（全体）と、直した所の `preview/seg-*.png` を読む。文字の重なり・はみ出し・字幕と絵のぶつかりは、`check` には分からない。見ていない動画は出さない。
7. `video make` で書き出す。

## 構成

| 区切り | 30 秒 | 60 秒 | 役目 |
| --- | --- | --- | --- |
| つかみ | 0–5 | 0–9 | 意外な事実か問い |
| つまずき | 5–11 | 9–17 | 素直な答えではなぜ駄目か |
| しくみ | 11–20 | 17–38 | どう動くか、なぜそうなるか |
| 限り | 20–25 | 38–48 | 当てはまらない場合 |
| 持ち帰り | 25–30 | 48–60 | 次にどうするか |

画面に出す数字・版・値段は、実際に動かした結果か公式の資料から取る。測っていないものには「例」と書く。`check` は事実を確かめない。

## ページの決まり

ひな形の見た目は変えてよい。図の形は話に合わせる。次だけは守る。

- `<canvas id="stage">` に描く。幅と高さは偶数。
- `window.renderFrame(n)` の絵は、コマ番号 `n` だけで決める（`Date.now()`・`Math.random()` を使わない）。
- `window.VIDEO_META` に `fps`・`width`・`height`・`scale`・`duration`・`frames`・`narration`（実際の秒）・`segs` を持つ。
- `?capture=1` なら、コマ 0 を描いて止まる。
- `SEG` は隙間なく並べ、`NARRATION` の各行は説明する区切りの中で始める。字幕はひな形の `subtitle` が描くので、消さない。絵は y=600 より上に置く（その下は字幕の場所）。

長さ：日本語は毎秒約 5.2 字で、行ごとに約 1 秒の余白が要る。5 秒の区切りなら約 20 字。長い行は `check` が落とす。

## ナレーション（任意）

声が要ると言われたときだけ `--narrate` を付ける。声を選ぶなら `--voice ja-JP-KeitaNeural`（既定は日本語が `ja-JP-NanamiNeural`、英語が `en-US-AriaNeural`）。

**edge-tts は、ナレーションの文章を外部（Microsoft の音声サービス）へ送る。秘密の内容（鍵・個人の情報・社外に出せない資料の中身）を読ませない。** その場合は無音（字幕だけ）で作る。

edge-tts が無いのに `--narrate` を付けると、入れ方を出して止まる。黙って無音にしたものは出さない。

## 渡し方

出力は mp4 か webm、50MB 以下。問いのカードの `html` に `<video data-shows="mockup" src="そのパス" controls></video>` と書く。

```json
{ "type": "video", "src": "agents/secretary/work/videos/名前/名前.mp4" }
```

伝えるときは、長さ・ナレーションの有無・プレビューで見て直した点を添える。

## 失敗したとき

終了コードが 0 でなければ書き出せていない。標準エラーに理由が出る。黙って省かず、動画なしで出すときは理由を書く。
