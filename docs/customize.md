# カスタマイズ

hisho の決まり・スキル・道具・エージェントの定義を、自分向けに変える方法です。

## 1. 決まりの 2 層

- `.hisho/`（`AGENTS.md`・`claude-code.md`）は、hisho が起動のたびに書く共通の決まりです。直しても戻ります。
- 自分の書き足しは、`agents/secretary/agent.md`（先頭の設定の下）に書きます。秘書の本文は、hisho の共通の本文のあとに、`agents/secretary/agent.md` の本文がつながります。秘書が Claude Code のときは、`init` が置く `CLAUDE.md`（先頭の 2 行の取り込みの下）にも書けます。
- `CLAUDE.md` は、秘書の実行体が `claude-code` のときだけ置かれます。Codex・Antigravity には、ワークスペース入口のファイルは今はありません。
- 秘書の共通の本文が新しい版で変わると、定義の変更として秘書に知らせます。

版のフォルダ（家の `versions/`）の中は、更新のたびに入れ替わるので、エージェントが書き換えても残りません。動きを変えたいときは、`agents/secretary/agent.md`（Claude Code なら `CLAUDE.md` も）への書き足しか、スキルへの書き足し（次章）で足してください。何が入れ替わり、何があなたのものかは [how-it-works.md](how-it-works.md) の 4 章に図があります。

## 2. 組み込みスキルに書き足す

スキルは実行体共通です。Claude Code・Codex・Antigravity のどれにも同じものが渡ります（Codex・Antigravity で実際に呼ばれるかは、実機では未確認です）。

同梱は 10 本です。

| プラグイン | スキル | 役割 |
|---|---|---|
| `hisho`（全員） | `hisho:deck-making` | 資料づくり |
| | `hisho:receivers` | 保存庫の受信の部品を作る |
| | `hisho:review-and-test` | レビューと試験 |
| | `hisho:sources` | メール・チャット・文字起こしを読む |
| | `hisho:writing` | 人に送る文を書く |
| `hisho-secretary`（秘書だけ） | `hisho-secretary:agents` | エージェントを立てる・しまう |
| | `hisho-secretary:checkups` | 秘書の見直し |
| | `hisho-secretary:knowledge` | 人と場の知識 |
| | `hisho-secretary:onboarding` | 導入の聞き取り |
| | `hisho-secretary:scheduling` | 予定の調整 |

スキルに文を足すときは、ワークスペースの `skills-add/` に、前後に付けたい文を置きます。別の名前でスキルを丸ごと写す必要はありません。

```text
<ワークスペース>/skills-add/<プラグイン名>/<スキル名>/
  before.md   … 本文の前に付く（任意）
  after.md    … 本文の後ろに付く（任意）
```

- プラグイン名とスキル名は、スキルの呼び方（`hisho:writing`・`hisho-secretary:onboarding`）の `:` の前後です。例：`skills-add/hisho/writing/after.md` は `hisho:writing` の本文の後ろに付きます。
- 起動のたびに、組み込みのスキルと合成して `<ワークスペース>/.hisho/plugins/` に書き出され、その根が会話に渡ります。スキルの見出しと説明（`name`・`description`）はそのままです。
- 効くのは、次に起こし直した会話からです（`hisho restart`）。
- 書き足しを消すと、次の起動からは組み込みのスキルそのものが渡ります。
- 知らないプラグイン名・スキル名は、起動のときに `data/server.log` に [警告] として出ます。そのときは組み込みのスキルのまま動きます。

## 3. 決まりの本文を出し分ける

決まりの本文（`.hisho/AGENTS.md`・秘書の共通の本文・合成したスキル）は、OS と使っている機能に合わせて、要らない段を外して書きます。外したい段を、次のマーカーで囲みます（入れ子はできません）。

```markdown
<!-- if:win32 -->
Windows のときだけ要る段
<!-- /if:win32 -->
```

- 条件：`win32`・`darwin`・`linux`（OS）、`archive`（保存庫の設定がある）、`receivers`（`receivers/adapters/` に受信の部品がある）。先頭に `!` を付けると否定です（例：`if:!archive`）。
- 効くのは組み込みの本文（`base/`。`.hisho/AGENTS.md`・秘書の共通の本文）と、合成したスキルだけです。あなたの書き足し（`CLAUDE.md`・`skills-add/`）は、書いたとおりに読まれます。
- 知らない条件名・閉じ忘れ・入れ子は誤りとして扱い、起動のときに `data/server.log` に [警告] を出します。

## 4. 道具の選び方

道具（`tools/<名前>/` の「コマンド＋SKILL.md」）は、hisho と一緒に入ります。別に入れる手順はありません。エージェントごとに、`agent.md` の先頭の `tools:` で選びます。

```
---
label: 秘書
tools: [github-watch, render]
---
```

| 道具 | コマンド | 働き |
|---|---|---|
| `github-watch` | `gh-watch` | コメント・承認・マージを裏で待ち、変化をエージェントに返す（`gh` が要る） |
| `render` | `render`・`diagram`・`video` | `render`：この PC の HTML（画面の見本・カード・比較表）を指定幅で撮って PNG にする。`diagram`：JSON の指定から関係の図（循環・前後・受け渡し・分岐・時系列・分解・数字）を PNG にする。`video`：HTML の Canvas の絵を説明動画（mp4・webm）にする（ffmpeg は無ければ取得する。音声解説はこの PC の中で作り、付けるのが既定。部品は初回に取得し、モデルのライセンスは OpenRAIL-M で用途の制限がある（[使い方](usage.md)）） |

- 書かなければ、既定の `github-watch`・`render` が使えます。`tools: []` なら道具なしです。
- 知らない名前は定義の誤りです（読めない定義として知らせ、前の定義のまま動かします）。エンジンに組み込まれて無くなった `clock`・`chat-archive` は、古い定義に書いてあっても黙って外れます。
- 選んだ道具は、動いている版の `tools/<名前>/` が、その会話にだけ渡ります。コマンドはその会話の Bash の PATH に入り、スキルは `<名前>:<スキル>` で見えます。`tools:` を書き換えると、手すきのときに起こし直します。
- ひな形の秘書は `tools: [github-watch, render]` です。

## 5. エージェントの定義

エージェントは `agents/<名前>/agent.md` の 1 つが 1 人です（秘書は `agents/secretary/agent.md`）。先頭の設定（`---` で囲んだ所）の主なものは次のとおりです。

| 設定 | 働き |
|---|---|
| `label` | 画面に出る名前 |
| `purpose` | 役目のひと言 |
| `runtime` | 実行体（`claude-code`・`codex`・`antigravity`）。書かなければ `claude-code`。選び方は [runtimes.md](runtimes.md) |
| `model`・`effort` | モデルと推論の強さ。`model` は選んだ実行体の名前で書く。Claude Code 以外では、書かなければ実行体の既定になる |
| `tools` | 使う道具（4 章） |
| `pj` | 仕事の束の札。エージェントの一覧が、この札ごとにまとまる |
| `skipPermissions` | Antigravity だけの設定。`true` で許可の確認を飛ばす。版のフォルダへの書き込みも止められなくなるので、既定のまま書かないことを勧める |

ここに載せたのは主なものです。ほかの設定の有無は、各エージェントの定義を実行体ごとの読み方（`engine/lib/adapters/`）で確かめてください。Microsoft 365 のコネクタは Claude Code のときだけ使えます（[runtimes.md](runtimes.md) の 3 章）。

## 6. 保存庫に読む先を足す

チャットの保存庫は、読む先の新着をこの PC の DB に貯め、秘書に知らせます。

- 読む先ごとの部品は、ワークスペースの `receivers/adapters/<名前>/index.ts` に自分で置けます。置き場所は `hisho init` で覚えたワークスペースだけです。同じ名前の同梱の部品があれば、ワークスペースの部品が勝ちます。`receivers/.core`（今の版へのつなぎ）はサーバーが張ります。作り方は、スキル `hisho:receivers` です。
- 見本は 2 つです。`engine/lib/archive/adapters/github/`（GitHub の通知）と `engine/lib/archive/adapters/websocket/`（WebSocket。詳しくは見本の README）。Teams・Slack などは、自分で置きます。見るサイトの利用規約は、使う人が確かめてください。
- 使い方・最初にやること（暗号化・サインイン・常駐）・異常の手順は、[engine/lib/archive/README.md](../engine/lib/archive/README.md) です。操作は `hisho archive <名前>`、探すのは道具 `archive_search`、読むのは `archive_read` です。
- 保存庫の場所を変えたときは、Claude Code の秘書のひな形（`engine/template/claude-code-win32/agents/secretary/settings.json.tmpl`）の `Read(~/AppData/Local/hisho/chat-archive/images/**)` が既定の家に固定なので、新しい場所に直してください。これは Windows の Claude Code のひな形だけの話です。

## 7. Microsoft 365

Claude Code のときだけ、Claude の設定のコネクタでつなげます。手順は [runtimes.md](runtimes.md) の 3 章です。

## 8. データの置き場所

ワークスペースの外の「家」にまとめます。場所は Windows が `%LOCALAPPDATA%\hisho`、それ以外が `$XDG_DATA_HOME/hisho` か `~/.local/share/hisho` です。ワークスペースの中身との位置づけは、[how-it-works.md](how-it-works.md) の 4 章の図にあります。

**家**

- `config.json`：`hisho init` が覚えたワークスペースの場所。
- `versions/<版>/`：版の写し（Release の中身と依存）と、動かす bun。`current` は、使う版への junction（Windows 以外は symlink）。
- `update.lock`：更新が動いている間だけある（動いていないのに残ったら消してよい）。
- `bad-versions.json`：移れなかった版の控え。
- `clock/`：リマインドと休みの日の表。環境変数 `CLOCK_HOME` で変えられます。書くのはサーバーだけです。
- `chat-archive/`：保存庫の DB・設定・記録・自分の部品。環境変数 `CHAT_ARCHIVE_HOME` で変えられます。Mac・Linux の実機では未確認です。
- 以前の置き場所（`%LOCALAPPDATA%\clock`・`%LOCALAPPDATA%\chat-archive`）のデータは、自動では移しません。
- 家の外：`~/.local/bin/hisho`（Windows は `hisho.cmd` も）が入口です。

**ワークスペースの `data/`**（エンジンの記録）

- `config.json`（ポートなど）・`server.log`・`agents.paused`・`release.json`（更新の確かめの控え）・`template-base/`（置いたときのひな形の写し）・`send/`（`hisho send` の待ち行列）。
