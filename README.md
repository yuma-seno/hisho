<p align="center">
  <img src="docs/images/hero.svg" alt="hisho：秘書と、秘書が増やすエージェント" width="100%">
</p>

# hisho

このリポジトリの名前は hisho です（動作確認用の 1 行）。

秘書 1 人と、秘書が増やすエージェントが、それぞれ 1 本の会話を持って動くワークスペースです。会話を動かす実行体は、Claude Code・Codex・Antigravity のどれか 1 つあれば足ります。

[![最新版](https://img.shields.io/github/v/release/yuma-seno/hisho?sort=semver&label=%E6%9C%80%E6%96%B0%E7%89%88)](https://github.com/yuma-seno/hisho/releases)
[![ライセンス](https://img.shields.io/github/license/yuma-seno/hisho?label=%E3%83%A9%E3%82%A4%E3%82%BB%E3%83%B3%E3%82%B9)](LICENSE)
[![実行体](https://img.shields.io/badge/%E5%AE%9F%E8%A1%8C%E4%BD%93-Claude_Code%EF%BD%A5Codex%EF%BD%A5Antigravity-555555)](docs/runtimes.md)
[![OS](https://img.shields.io/badge/OS-Windows%E3%83%BBmacOS%E3%83%BBLinux-555555)](#3-ステップで始める)

## 何ができるか

- 秘書と話す。画面のチャットがあなたとの接点で、返事・報告・相談はそこに来ます。秘書は TODO（あなたのボール）と作業（秘書の手元）を常に最新に保ちます。
- 仕事を配る。秘書は自分では手を動かさず、仕事のエージェントか使い捨てのサブエージェントに渡します。エージェントは 1 人 1 本の会話を持ち、足りなければ秘書が自分で立てます。
- いろいろなアプリを見張らせる。チャット・メール・予定表・GitHub の通知などの新着を保存庫が PC の中に貯め、秘書に知らせます。読むだけで、送信・既読は付けません。
- GitHub の Issue・PR を見張らせる。あなたのコメント・承認・マージを裏で待ち、変化をエージェントに返します。
- 資料の案を画像で見比べる。この PC の HTML を指定した幅で撮って PNG にします。
- 思い出させる。「30 分後に」「平日 9 時に」のような合図で、リマインドを会話へ届けます。

## 画面

この PC の中だけで開く、仕事場の画面です。中央が秘書とのチャットで、左の列に TODO・エージェント・使用量・業務中の札が出ます。下の画像は、見本のワークスペース（経費精算・採用・契約更新）で写したものです。

<p align="center">
  <img src="docs/images/screen-chat.png" alt="秘書とのチャット" width="760">
</p>

<p align="center">
  <img src="docs/images/screen-todo.png" alt="TODO の一覧" width="49%">
  <img src="docs/images/screen-agents.png" alt="エージェントの一覧" width="49%">
</p>

## 3 ステップで始める

```mermaid
flowchart LR
  A["① 実行体を 1 つ入れてログイン<br/>Claude Code / Codex / Antigravity"] --> B["② 入れ役を動かす<br/>install.ps1 / install.sh"]
  B --> C["③ hisho init &lt;フォルダ&gt;"]
  C --> D["hisho start"]
  D --> E["ブラウザで<br/>127.0.0.1:8790"]
  D -.->|うまく動いたか確かめる| S["hisho status"]
```

実行体（Claude Code・Codex・Antigravity のどれか 1 つ）を入れてログインし、入れ役を動かして、`hisho init <フォルダ>`、`hisho start` の順に進むと、ブラウザの `127.0.0.1:8790` で開きます。動いているかは `hisho status` で確かめられます。

### ① 実行体を 1 つ入れてログインする

どれか 1 つで構いません（Claude Code が必須ではありません）。入れたら、その CLI を 1 回動かしてサインインしておきます（hisho にはログイン処理がありません）。

| 実行体 | コマンド | 入れ方 |
|---|---|---|
| Claude Code | `claude` | `npm i -g @anthropic-ai/claude-code`（node が要ります） |
| Codex | `codex` | `npm install -g @openai/codex`（node が要ります） |
| Antigravity | `agy` | [公式の案内](https://antigravity.google/docs/cli/)に従います |

各実行体の利用は、それぞれの提供元の規約に従い、各自の責任で行います。比べ方・見つからないとき・実行体ごとの注意は [docs/runtimes.md](docs/runtimes.md) にあります。

### ② hisho を入れる

Windows（PowerShell）：

```
irm https://github.com/yuma-seno/hisho/releases/latest/download/install.ps1 | iex
```

Mac・Linux：

```
curl -fsSL https://github.com/yuma-seno/hisho/releases/latest/download/install.sh | sh
```

hisho 自体の導入に node・npm・git は要りません（入れ役が bun を取ります）。実行ファイル（exe）はありません。ネットワークで bun と依存を取るので、数分かかります。会社で `irm | iex` を禁じられているとき、プロキシの下、PATH の通し方は [docs/install.md](docs/install.md) を見てください。

動作を確かめた OS は Windows です。Linux は入れて動くところまで容器で確かめ、Mac は未確認です。

### ③ 初期化して起動する

```
hisho init <ワークスペースにするフォルダ>
hisho start
hisho status
```

`hisho init` は、ワークスペースにひな形を置きます（今あるファイルは上書きしません）。秘書に使う実行体は、この PC で使えるものが 1 つだけなら聞かずにそれ、複数ならその場で番号で聞かれ、`agents/secretary/agent.md` の `runtime:` に書かれます。決め打ちするときは `hisho init <フォルダ> --runtime codex` のように指定します（`--no-ask` で聞きません）。ほかに、ログオン時の自動起動を登録し（要らなければ `--no-autostart`）、ポートは `--port` で変えられます（既定 8790）。

`hisho status` が「動いている」を返したら、ブラウザで http://127.0.0.1:8790/ を開きます。`hisho status` は、実行体ごとに `使える：…` か `見つからない：…`（入れ方つき）を 1 行ずつ出します。

**Codex だけ入れた場合：** 上の①で `codex` を入れてサインインし、②のあと `hisho init <フォルダ>` を打てば、使える実行体が Codex だけなので聞かれずに `runtime: codex` が書かれます。そのまま `hisho start`、`hisho status`、画面を開く、と進めます。Codex を選ぶと、次の点が Claude Code と変わります。

- ワークスペースの入口の `CLAUDE.md` は作られません。
- ひな形の `model:`（Claude のモデル名）は消えます。
- 自動メモリの置き場所を実行体に教える設定はありません（Claude Code だけです）。

Claude Code を選んだときは、このワークスペースを Claude Code で一度「信頼」しておいてください（しないと `.claude` の許可が効きません）。Codex・Antigravity でフォルダの信頼の手作業が要るかどうかは、確かめていません（未確認）。

## 最初に話しかけること・基本のコマンド

画面のチャットで、秘書に「何をしてほしいか」をそのまま書きます（例：「今週の経費精算の締め切りを TODO に入れて」）。最初は、導入の聞き取り（onboarding）が秘書から始まります。

| コマンド | 働き |
|---|---|
| `hisho init [フォルダ]` | ワークスペースにひな形を置く |
| `hisho start` | 起動する |
| `hisho stop` | 止める |
| `hisho status` | 動いているか・使える実行体を見る |
| `hisho update` | Release から入れ直す（新版は秘書が知らせ、聞いてから入れ替えます） |

そのほかのコマンド（`restart`・`send`・`audit`・`archive`・`uninstall` など）と環境変数は [docs/usage.md](docs/usage.md) にあります。

## 全体像

```mermaid
flowchart TB
  YOU(["あなた"]) <--> UI["画面（チャット・TODO）"]
  UI <--> SEC["秘書"]
  SEC --> AG1["エージェント A<br/>（1 人 1 会話）"]
  SEC --> AG2["エージェント B<br/>（1 人 1 会話）"]
  ARC[("保存庫<br/>読む先：GitHub・チャット・メール")] -->|新着を知らせる| SEC
  CLK["時計（リマインド）"] -->|時刻に会話へ届ける| SEC
  SEC --- RT["実行体<br/>Claude Code / Codex / Antigravity"]
  AG1 --- RT
  AG2 --- RT
```

あなたは画面で秘書と話し、秘書が必要に応じてエージェントを増やします。エージェントはそれぞれ 1 本の会話を持ちます。保存庫が読む先（GitHub・チャット・メール）の新着を秘書に知らせ、時計が時刻にリマインドを会話へ届けます。各会話は、Claude Code・Codex・Antigravity のどれで動かすかを選びます。

秘書の目的は、あなたの仕事を減らすことです。元の言葉を落とさず、できるところまで進めておすすめを付け、あなたには判断と承認だけを残します。

## 安全上の注意

画面は、この PC の中だけで使う前提です（待ち受けは `127.0.0.1`）。画面を通じて PC のファイルが読めるため、外に公開するのはセキュリティのリスクが非常に大きいです。

## もっと知りたいとき

| 知りたいこと | 行き先 |
|---|---|
| 導入の詳細（プロキシ・PATH・自動起動・外す） | [docs/install.md](docs/install.md) |
| 実行体の選び方・入れ方・見つからないとき | [docs/runtimes.md](docs/runtimes.md) |
| 日常の使い方（コマンド・画面・更新と戻し） | [docs/usage.md](docs/usage.md) |
| カスタマイズ（決まり・スキル・道具・保存庫に読む先を足す） | [docs/customize.md](docs/customize.md) |
| 仕組み（会話・机・版の入れ替わり） | [docs/how-it-works.md](docs/how-it-works.md) |
| 保存庫の最初にやること・異常の手順 | [engine/lib/archive/README.md](engine/lib/archive/README.md) |
| 作り手向け（版の上げ方・試験・設計） | [docs/dev/README.md](docs/dev/README.md) |

## ライセンス

MIT ライセンスです。[LICENSE](LICENSE) を見てください。
