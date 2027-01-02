# 導入

[README](../README.md) の 3 ステップの詳細です。入れ方の流れは次のとおりです。

```mermaid
flowchart LR
  A["① 実行体を 1 つ入れてログイン<br/>Claude Code / Codex / Antigravity"] --> B["② 入れ役を動かす<br/>install.ps1 / install.sh"]
  B --> C["③ hisho init &lt;フォルダ&gt;"]
  C --> D["hisho start"]
  D --> E["ブラウザで<br/>127.0.0.1:8790"]
  D -.->|うまく動いたか確かめる| S["hisho status"]
```

*図の説明：hisho を入れて開くまでの流れ。実行体を 1 つ入れ、入れ役を動かし、`hisho init`、`hisho start` を経てブラウザで開く。*

文章で書くと、実行体（Claude Code・Codex・Antigravity のどれか 1 つ）を入れてログインし、入れ役を動かして、`hisho init <フォルダ>`、`hisho start` の順に進むと、ブラウザの `127.0.0.1:8790` で開きます。動いているかは `hisho status` で確かめられます。

## 1. 前提

- **実行体**：秘書とエージェントの会話を動かす CLI です。Claude Code・Codex・Antigravity のどれか 1 つがあれば動きます。どれが要るわけでもありません。入れ方・ログイン・選び方は [runtimes.md](runtimes.md) にあります。
- **OS**：確認済みは Windows です。Linux は、入れて動くところまで容器で確かめました。Mac は未確認です。保存庫も Mac・Linux 向けの実装はありますが、実機では未確認です。
- **node・npm・git**：hisho の導入には要りません（入れ役が bun を取ります）。ただし Claude Code と Codex を npm で入れるときは、node が要ります。Antigravity は別の入れ方です（[runtimes.md](runtimes.md)）。
- **ネットワーク**：入れ役が bun と依存を取るので、導入には数分かかります。実行ファイル（exe）はありません。
- **ディスク**：版の写し 1 つが約 175MB（bun を含む）です。動いている版と 1 つ前の 2 つまで残すので、合計は 350MB ほどです。この数字は旧 README のもので、今回は測り直していません。

## 2. 入れ役を動かす

Windows（PowerShell）：

```
irm https://github.com/yuma-seno/hisho/releases/latest/download/install.ps1 | iex
```

Mac・Linux：

```
curl -fsSL https://github.com/yuma-seno/hisho/releases/latest/download/install.sh | sh
```

`irm | iex` を禁じる会社では、Release から `install.ps1` を落とし、中を見てから `powershell -ExecutionPolicy Bypass -File install.ps1` で動かします。

古い版を入れたいときは、環境変数 `HISHO_SOURCE` に `https://github.com/yuma-seno/hisho/releases/download/v<版>/hisho.tar.gz` を入れてから、入れ役を動かします。

## 3. 入口と PATH

入口は `~/.local/bin/hisho` です（Windows は `hisho.cmd` も置きます）。Windows では PATH に足します。Mac・Linux では、PATH に無いときに足す 1 行が出るので、自分のシェルの設定に書いてください。

## 4. プロキシの下で

Windows の入れ役は OS のプロキシ設定を使います。Mac・Linux の入れ役、bun が依存を取るところ、`hisho update` は、環境変数 `HTTPS_PROXY` を設定してから動かします。

## 5. `hisho init` の詳細

```
hisho init <ワークスペースにするフォルダ> [--port 8790] [--no-autostart] [--runtime <実行体>] [--no-ask]
```

| フラグ | 働き |
|---|---|
| `--port <n>` | 画面のポート。既定は 8790。`data/config.json` の `port` に書く |
| `--no-autostart` | ログオン時の自動起動を登録しない（[6 章](#6-自動起動)） |
| `--runtime <実行体>` | 秘書の実行体を指定する（`claude-code`・`codex`・`antigravity`）。使えない実行体を指定するとエラーで止まる |
| `--no-ask` | 実行体を聞かない。使える実行体が複数あるときは `claude-code` が使えればそれを書き、使えなければ決めずに進む（付けなくても、端末でない所では聞かずに使える先頭の実行体になる） |
| `--workspace <dir>` | フォルダを引数でなくフラグで渡す |

- **ひな形**は、ワークスペースに無いものだけを置きます。今あるファイルは上書きしません。打ち直すと、新しいひな形との違いを知らせます（置いたときの写しは `data/template-base/` にあります）。
- **秘書の実行体**を決めて `agents/secretary/agent.md` の `runtime:` に書きます。決め方は [runtimes.md](runtimes.md) の 6 章です。すでに `agents/secretary/agent.md` があるワークスペースでは、書いてある `runtime:` をそのまま使い、聞きません。
- 実行体が Claude Code のときだけ、入口の `CLAUDE.md` が置かれます。Codex・Antigravity のときは置かれません。
- **ワークスペースの場所**は、`--workspace <dir>` → 環境変数 `HISHO_WORKSPACE` → `hisho init` が覚えた場所、の順で決まります。
- 置かれるものとその意味は、[how-it-works.md](how-it-works.md) の 4 章の図を見てください。エンジンの本体はワークスペースに入らず、外の「家」に版として入ります。

## 6. 自動起動

`hisho init` は、ログオンしたときに `hisho start` を動かす登録をします（PC の起動時ではありません。サーバーはその人の実行体のログインで動くためです）。要らなければ `--no-autostart` を付けます。

| OS | 登録先 |
|---|---|
| Windows | タスク スケジューラの `\hisho\` フォルダ |
| Mac | `~/Library/LaunchAgents/` の plist（試していません） |
| Linux | `~/.config/systemd/user/` のユニット（試していません） |

タスクトレイのアイコンは Windows と Mac で出ます。出したくないときは環境変数 `HISHO_NO_TRAY` を設定します。仕組みは [dev/design.md](dev/design.md) の 8 章にあります。

## 7. うまくいかないとき

`hisho status` を打ちます。動いているか・一時停止中か・落ちて止まっているかと、実行体ごとの `使える：…`／`見つからない：…` の行が出ます。動いていれば終了コードは 0 です。

- `[異常]` が出たときは、その行の理由を読みます。使える実行体が 1 つも無いときは、どれかを入れて `hisho restart` します（[runtimes.md](runtimes.md) の 7 章）。
- サーバーの記録は `<ワークスペース>/data/server.log` にあります。更新で新しい版が起きなかったときの理由も、ここの「引き継ぎ」の行です。
- ワークスペースが見つからないときは、終了コード 2 で止まります。`--workspace` か `HISHO_WORKSPACE` で場所を渡します。
- 入口ごと動かなくなったときは、2 章の `HISHO_SOURCE` で前の版の Release を指定して、入れ役を動かし直します。

## 8. 外す

```
hisho uninstall
```

- サーバーと保存庫の収集役を止め、ログオン時の自動起動を外し、版の写し（家の `versions/`・`current`）、取得した ffmpeg と読み上げの部品（家の `ffmpeg/`・`tts/`）と入口（`~/.local/bin/hisho`）を消します。外せなかったもの（使用中など）は名前を出して、終了コード 1 で終わります。Windows では、動いている版のフォルダは自分では消せないので、hisho が止まった後に手で消してください。
- 消さずに残すもの：ワークスペース（中の `memory/` も）、家の `config.json`、リマインドと休みの日の表（`clock/`）、保存庫の家と DB（`chat-archive/`）、PATH の `~/.local/bin`（ほかの道具も使うため）、ワークスペースの `receivers/.core`。終わりに、実際のパスを一覧で出します。消したいときは手で消してください。
- 以前のワークスペースで登録した自動起動は一覧にできないので、最後に覚えていた 1 つだけを外します。Windows ではタスク スケジューラの `\hisho\` フォルダを見て、残りがあれば手で消します。
