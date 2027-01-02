---
name: diagram
description: 関係の図（循環する手順・変化の前後・担当の受け渡し・条件分岐・時系列のやりとり・全体の分解・大きな数字）を PNG にするときの手順。形を図で説明したいとき、問いのカードやチャットに図解の画像を付けたいときに使う。JSON の指定を書けば配置は道具が決める。コマンドは diagram。画面の見本・カード・比較表の画像は render を使う。修正の前後の挙動・処理の流れ・状態の移り変わりは、この図 1 枚で済ませず video を使う。
---

# 関係の図を JSON の指定から作る

図の指定（JSON）を書くと、`diagram` が PNG にする。座標は書かない。配置は図の種類が決める。

## render との使い分け

| 見せたいもの | 使うもの |
|---|---|
| 下の表の 7 種類に当てはまる関係の図 | `diagram`（このスキル） |
| 画面・設定の見た目、書き方の見本、カード、比較表、7 種類に当てはまらない図 | `render`（自分で HTML を書く。`render:render` のスキル） |

## 種類は「関係」で選ぶ

| 説明したい関係 | `kind` |
|---|---|
| 最後の手順が最初に戻る | `cycle` |
| 変化の前と後 | `before_after` |
| 誰が誰に何を渡すか（担当ごとの行） | `swimlane` |
| はい・いいえで先が変わる | `decision` |
| 参加者どうしのやりとりが、時間の順に並ぶ | `sequence` |
| 全体を部分に分ける | `tree` |
| 数字が主役（率・倍率・件数） | `metrics` |

迷ったら、図で言いたいことを 1 文で書き、その文が載る行を選ぶ。

文章を枠に並べただけの画像（文字を画像にしただけのもの）は作らない。図にできる関係（循環・前後・受け渡し・分岐・順番・分解・量）が無いときは、画像にせず、比較表か文で出す。

## 作り方

```
diagram <指定JSON> <出力PNG> [--scale <倍>]
```

- `diagram` は、この道具を選んだエージェントの Bash ツールの PATH に入る。
- 指定と PNG は、自分の作業の置き場所に図ごとに 1 つずつ書く。秘書は `agents/secretary/work/figs/`：

```
diagram agents/secretary/work/figs/flow.json agents/secretary/work/figs/flow.png
```

- 倍の既定は `render` と同じ 1.5。幅は図の種類と要素の数が決めるので指定できない。

## 渡し方

- チャット：`![説明](agents/secretary/work/figs/flow.png)`（画面に出るのは、パスが `agents/secretary/` で始まるときだけ）。
- 問いのカード：`html` に `<img data-shows="mockup" src="PNG のパス" alt="説明">` と書く。

## 出す前に

- 画像を開ける道具があれば、開いて目で確かめる（文字のはみ出し・重なり・矢印の向き）。開けなければ、確かめていないことを相手に伝える。
- 枠の文言は短くする。長いと折り返して枠からはみ出す。1 つの図に入りきらなければ、要素を減らすか図を分ける。

## 指定の書き方

どの種類も `kind` が要る。`title` は上に出る見出し（無くてもよい）。

### cycle

`steps` は 2〜10 個。最後から最初へ矢印が戻る。

```json
{ "kind": "cycle", "title": "公開までの繰り返し", "steps": ["計画", "作る", "確かめる", "出す"] }
```

### before_after

左に `before`、右に `after`。

```json
{ "kind": "before_after", "title": "作り直しの効果", "before": ["手で集める", "抜けが出る"], "after": ["自動で届く", "一覧で分かる"] }
```

### swimlane

`lanes` が担当、`steps` の並びが順番。`lane` は `lanes` にある名前。

```json
{ "kind": "swimlane", "title": "申請の流れ", "lanes": ["依頼者", "承認者"],
  "steps": [{ "lane": "依頼者", "text": "申請を送る" }, { "lane": "承認者", "text": "承認する" }] }
```

### decision

`nodes`（`shape` は `box` か `diamond`。書かなければ `box`）と `edges`（`label` は無くてもよい）。上から下へ 1 段ずつ進む。段を飛び越す線と、前に戻る線は描けない（間の node を経由させる。戻る手順は `cycle`）。

```json
{ "kind": "decision", "title": "出すかどうか",
  "nodes": [{ "id": "a", "text": "試験は通る?", "shape": "diamond" }, { "id": "y", "text": "出す" }, { "id": "n", "text": "直す" }],
  "edges": [{ "from": "a", "to": "y", "label": "はい" }, { "from": "a", "to": "n", "label": "いいえ" }] }
```

### sequence

`actors`（2 つ以上）と `messages`。上から下が時間の順。

```json
{ "kind": "sequence", "title": "一覧の取得", "actors": ["画面", "サーバー"],
  "messages": [{ "from": "画面", "to": "サーバー", "text": "一覧を頼む" }, { "from": "サーバー", "to": "画面", "text": "結果を返す" }] }
```

### tree

`root`（文字）と `children`。`children` はいくつでも入れ子にできる。

```json
{ "kind": "tree", "title": "仕事の分け方", "root": "新しい画面",
  "children": [{ "text": "見た目" }, { "text": "データ", "children": [{ "text": "保存" }, { "text": "取得" }] }] }
```

### metrics

`items` は 5 つまで。`value` も文字で書く。

```json
{ "kind": "metrics", "title": "今月の結果", "items": [{ "value": "42%", "label": "手戻りの削減" }, { "value": "3 件", "label": "未回答" }] }
```

## 撮れなかったとき

終了コードが 0 でなければ撮れていない。標準エラーに理由が出る（指定の誤りは、どの欄か）。指定は直して撮り直す。ブラウザが無いなど直せないときは、黙って省かず、理由を添えて mermaid か文で伝える。

## もと

図の考え方と描き方の設計は Paldom/diagram-skills（MIT License, Copyright (c) 2026 Paldom）が元。許諾の全文は、このスキルの `LICENSE.txt`。
