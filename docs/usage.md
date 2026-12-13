# 使い方と運用

コマンド、更新と戻し、データの置き場所、外す、カスタマイズの詳細です。入れる手順と、できることの概要は [README](../README.md) にあります。

## コマンド

| コマンド | 働き |
|---|---|
| `hisho init [dir]` | ワークスペースを作る（`--port`・`--no-autostart`・`--runtime <実行体>`・`--no-ask`）。秘書に使う実行体を聞いて `secretary/agent.md` の `runtime:` に書く。打ち直すと、新しいひな形との違いを知らせる |
| `hisho start` | サーバーを起こす（見守り役が起き、サーバーを子として動かす。タスクトレイにアイコンが出る） |
| `hisho stop` | 止める |
| `hisho restart` | 起こし直す。作業の途中だった会話には「続きをやる」が届く |
| `hisho status` | 動いているか・一時停止中か・落ちて止まっているかと、実行体ごとの有無（Claude Code・Antigravity・Codex の「使える／見つからない」）を出す（動いていれば終了コード 0） |
| `hisho run` | サーバーを前面で動かす（見守りなし。内部用） |
| `hisho send <宛先> [本文…]` | ほかの道具・スクリプトから、エージェントに依頼を送る（本文を省くか `-` にすると標準入力から読む） |
| `hisho audit` | 動かない TODO・待ちの食い違い・付け先のないメッセージなどの点検 |
| `hisho update [--to 版]` | 更新・戻し（下） |
| `hisho uninstall` | 外す（下） |

`gh-watch` は、エージェントの会話の Bash の PATH にだけ入ります（自分のシェルの PATH には入りません）。

`hisho send` で送った依頼は、届け先の会話に `<workspace-message from="外" agent="">` の囲みで届きます（ユーザー本人の言葉ではないので、承認としては扱われません）。サーバーが止まっている間に送ったものはためておき、`hisho start` のあとに届けます（見回りは 1.5 秒ごと）。送れるのはこの PC の中だけです（ワークスペースの `data/` に書けるものは誰でも送れます）。画面と同じく、外に公開しないでください。

## 全エージェントを止める（Web 画面から）

画面の「設定」→「全エージェントを止める」で、秘書を含む全員の会話のプロセスを止めます。サーバーは止めません（止めると画面が届かず、ブラウザから再開できなくなるため）。

- 止めている間は、あなたの書き込み・ほかのエージェントからの連絡・リマインド・保存庫の新着のどれも届かず、待ちになります。会話のプロセスも起きません（あなたの書き込みは「送信中」のまま待ちます）。
- 止めている間は、どの画面でも見出しに「全エージェント停止中」と出ます。押すと再開します（設定の画面からも再開できます）。
- 再開すると、作業の途中だった会話には「続きをやる」が届き、待っていたもの（止めている間に届いたものを含む）が届きます。秘書には、見張りを張り直す知らせが届きます。
- 止めている間にサーバーが落ちても、見守り役が起こし直したあと止まったままです。控えは `data/agents.paused` で、消しても動いているサーバーの状態は変わりません（再開は画面から）。
- `hisho stop`・トレイの一時停止とは別です。あちらはサーバーごと止まります。

## Claude Code が見つからないとき

hisho は Claude Code を同梱しないので、この PC の `claude`（PATH にあるもの）を使います。見つからなければ、画面の通知と `hisho status` に [異常] を出します。届いたものは持っていて、見つかったら（毎分確かめます）届けます。PATH にない場所のものを使うときは、環境変数 `HISHO_CLAUDE` に `claude.exe` か `cli.js` の場所を渡します。Claude Code が Agent SDK の組より古いときも、起動のときに知らせます（動きは止めません）。

`hisho status` は、実行体（Claude Code・Antigravity・Codex）それぞれについて `使える：<名前> <場所>` か `見つからない：<名前> <入れ方>` を 1 行ずつ出します。使える実行体が 1 つも無ければ、これまでどおり [異常] も出ます（どれかを入れて `hisho restart`）。Codex は `HISHO_CODEX`、Antigravity は `HISHO_AGY` で場所を渡せます。

## Microsoft 365 をつなぐ

メール・Teams・予定表・会議・共有ファイルを秘書に読ませるには、Claude の設定のコネクタで Microsoft 365 をつなぎます。使っていなければ要りません。

- つなぎ方は公式のヘルプを見てください：https://support.claude.com/en/articles/15183774-connect-to-microsoft-365
- Team・Enterprise の契約では、先に管理者（組織のオーナーと Microsoft Entra の全体管理者）が許す必要があります。つなげないときは、管理者に頼んでください。管理者向けの手順は https://support.claude.com/en/articles/12542951-set-up-the-microsoft-365-connector です。
- つないだら `hisho restart` します（動いている会話には、つないだ道具がまだ出ないことがあります）。
- つながったかは、秘書に確かめさせます（`mcp__claude_ai_Microsoft_365__` で始まる道具が使えるかを見ます）。

## 更新と戻し

エンジンが 1 日 1 回 Release を確かめます。新しい版があれば、変わったこと（Release の本文）を秘書に渡し、秘書が言い換えて、版を上げる（更新する）かを聞きます。「はい」なら秘書が `hisho update --to <版>` を打ちます（聞かずには更新しません）。自分で打つなら 1 行です。

```
hisho update
```

- 最新の Release を落とし、今の版より新しければ版の写しを作って `current` を向け直します。新しくなければ「最新」で終わります。繋がらないときは、理由を出して止まります。
- 動いているものには触りません。そのあと、動いているエンジンが新しい版に自分で気づきます（30 秒ごとに見ます）。全員の会話が手すき（作業中・許可の確認待ちなし）のまま 1 分続くと、起こし直して新しい版に移ります。手すきにならなくても、気づいてから 30 分たてば移ります。作業中の会話はこのとき一度切れ、起動後に「続きをやる」が届きます。裏で張っていた待ち受け（時計・見張りなど）は消えるので、各エージェントが張り直します。画面の操作は要りません。
- この自動の切り替えは、`hisho start`（見守り役つき）で動かしているときだけです。`hisho run` で動かしているときは、自分で `hisho restart` か止めて起こし直します。
- 保存庫の収集役も、新しい版に気づいて終わり、サーバー（新しい版）が親を起こし直します（1 分おきの見回り）。
- 新しい版が起きなかったとき（落ちた・約 60 秒たっても動き出さない）は、古い版でそのまま動き続け、秘書に知らせます。その版は「悪い版」として `%LOCALAPPDATA%\hisho\bad-versions.json` に控え、自動では移りません。理由は `<ワークスペース>/data/server.log` の引き継ぎの行。直したものに移したいときは、`hisho update --to <版>` で明示すると、控えが外れて移ります。
- 定義の本文・書き足し・メモリに書いた `clock wait`・`chat-archive search` などの呼び方は、更新のあと動かなくなります（`remind_*`・`archive_search` に書き換えてください。エンジンは本文を直しません）。
- ひな形のファイルは更新で上書きしません。違いは `hisho init <フォルダ>` を打ち直すと知らせます（置いたときのひな形の写しは `<ワークスペース>/data/template-base/<版>-<ハッシュ>/`）。`.hisho/` は更新のたびに自動で新しくなります。

### 古い版に戻す

```
hisho update --to <版>
```

- 版は `数字.数字.数字` で指します（例：`0.1.17`）。写しが手元に残っていれば、落とさずにすぐ切り替わります。無ければ、その版の Release から落とします。切り替わりは更新と同じ（手すきを待って、最長 30 分）。
- 新しい版でデータの形が変わっていると、前の版では読めないことがあります（TODO・チャット・作業の形など）。戻す前に、ワークスペースの `secretary/desk/` を控えておくと安全です。
- 入口ごと動かないときは、入れ役を前の版の Release で動かし直します。環境変数 `HISHO_SOURCE` に `https://github.com/yuma-seno/hisho/releases/download/v<前の版>/hisho.tar.gz` を入れて、入れ役（README の「入れる」の 1 行）を動かします。

## カスタマイズ

決まりは 2 層です。

- `.hisho/`（`AGENTS.md`・`claude-code.md`）は、hisho が起動のたびに書く共通の決まりです。直しても戻ります。
- 自分の書き足しは、`init` が置く `CLAUDE.md`（先頭の 2 行の取り込みの下）と、`secretary/agent.md`（先頭の設定の下）に書きます（`CLAUDE.md` は、秘書の実行体が `claude-code` のときだけ置きます。ほかの実行体の入口のファイルは今はありません）。秘書の本文は、hisho の共通の本文のあとに、`secretary/agent.md` の本文がつながります。
- 秘書の共通の本文が新しい版で変わると、定義の変更として秘書に知らせます。

版のフォルダ（`%LOCALAPPDATA%\hisho\versions`）の中は、更新のたびに入れ替わるので、エージェントが書き換えても残りません。動きを変えたいときは、ワークスペースの `CLAUDE.md`・`secretary/agent.md` への書き足しか、組み込みのスキルへの書き足し（下）で足してください。

### 組み込みのスキルに書き足す

組み込みのスキル（`hisho:writing` など）に文を足すときは、ワークスペースの `skills-add/` に、前後に付けたい文を置きます。別の名前でスキルを丸ごと写す必要はありません。スキルの一覧と役割は README の「できること」にあります。

```text
<ワークスペース>/skills-add/<プラグイン名>/<スキル名>/
  before.md   … 本文の前に付く（任意）
  after.md    … 本文の後ろに付く（任意）
```

- プラグイン名とスキル名は、スキルの呼び方（`hisho:writing`・`hisho-secretary:onboarding`）の `:` の前後です。例：`skills-add/hisho/writing/after.md` は `hisho:writing` の本文の後ろに付きます。
- 起動のたびに、組み込みのスキルと合成して `<ワークスペース>/.hisho/plugins/` に書き出され、その根が会話に渡ります。組み込みのスキルの見出しと説明（`name`・`description`）はそのままです。
- 直したときに効くのは、次に起こし直した会話からです（`hisho restart`）。
- 書き足しを消すと、次の起動からは組み込みのスキルそのものが渡ります。
- 知らないプラグイン名・スキル名は、起動のときに `data/server.log` に [警告] として出ます（そのときは組み込みのスキルのまま動きます）。

### 決まりの本文を出し分ける

決まりの本文（`.hisho/AGENTS.md`・秘書の共通の本文・合成したスキル）は、OS と使っている機能に合わせて、要らない段を外して書きます。外したい段を、次のマーカーで囲みます（入れ子はできません）。

```markdown
<!-- if:win32 -->
Windows のときだけ要る段
<!-- /if:win32 -->
```

- 条件：`win32`・`darwin`・`linux`（OS）、`archive`（保存庫の設定がある）、`receivers`（`receivers/adapters/` に受信の部品がある）。先頭に `!` を付けると否定です（例：`if:!archive`）。
- 組み込みの本文では、Windows だけの段（子プロセスの Shift_JIS・保存庫・受信の部品）に付いています。
- 効くのは組み込みの本文（`base/`。`.hisho/AGENTS.md`・秘書の共通の本文）と、合成したスキルだけです。利用者の書き足し（`CLAUDE.md`・`skills-add/`）は、書いたとおりに読まれます。
- 知らない条件名・閉じ忘れ・入れ子は誤りとして扱い、起動のときに `data/server.log` に [警告] を出します。

## 道具の選び方

道具（`tools/<名前>/` の「コマンド＋SKILL.md」）は、hisho と一緒に入ります（Release の中身）。別に入れる手順はありません。エージェントごとに、`agent.md` の先頭の `tools:` で選びます。

```
---
label: 秘書
tools: [github-watch, render]
---
```

- 書かなければ、既定の `github-watch`・`render` が使えます（一覧は `package.json` の `hisho.tools`。`default: true` が既定）。`tools: []` なら道具なしです。
- 知らない名前は定義の誤りです（読めない定義として知らせ、前の定義のまま動かします）。エンジンに組み込まれて無くなった `clock`・`chat-archive` は、古い定義に書いてあっても黙って外れます。
- 選んだ道具は、動いている版の `tools/<名前>/` が、その会話にだけ渡ります。コマンドはその会話の Bash の PATH に入り、スキルは `<名前>:<スキル>` で見えます。`tools:` を書き換えると、手すきのときに起こし直します。
- ひな形の秘書は `tools: [github-watch, render]` です。

## データの置き場所

ワークスペースの外の `%LOCALAPPDATA%\hisho`（Windows 以外は `$XDG_DATA_HOME/hisho` か `~/.local/share/hisho`）にまとめます。

- `config.json`：`hisho init` が覚えたワークスペースの場所。
- `versions\<版>\`：版の写し（Release の中身と依存）と、動かす bun。`current` は、使う版への junction（Windows 以外は symlink）。
- `update.lock`：更新が動いている間だけある（動いていないのに残ったら消してよい）。
- `bad-versions.json`：移れなかった版の控え。
- `clock\`：リマインドと休みの日の表（環境変数 `CLOCK_HOME` で変えられます。書くのはサーバーだけ）。
- `chat-archive\`：保存庫の DB・設定・記録・自分の部品（環境変数 `CHAT_ARCHIVE_HOME` で変えられます。Mac・Linux の実機では未確認です）。
- 以前の置き場所（`%LOCALAPPDATA%\clock`・`%LOCALAPPDATA%\chat-archive`）のデータは、自動では移しません。
- 家の外：`~/.local/bin/hisho`（Windows は `hisho.cmd` も）が入口です。更新の確かめの控えは、ワークスペースの `data/release.json` にあります。

保存庫の場所を変えたときは、ひな形の `engine/template/claude-code-win32/secretary/settings.json.tmpl` の `Read(~/AppData/Local/hisho/chat-archive/images/**)` が既定の家に固定なので、新しい場所に直してください。

### 保存庫

- 読む先ごとの部品は、ワークスペースの `receivers/adapters/<名前>/index.ts` に自分で置けます（置き場所は `hisho init` で覚えたワークスペースだけ）。同じ名前の同梱の部品があれば、ワークスペースの部品が勝ちます。`receivers/.core`（今の版へのつなぎ）はサーバーが張ります。作り方は、スキル `hisho:receivers`。
- 見本は 2 つ：`engine/lib/archive/adapters/github/`（GitHub の通知）と `engine/lib/archive/adapters/websocket/`（WebSocket。詳しくは見本の README）。見るサイトの利用規約は、使う人が確かめてください。
- 使い方・最初にやること（暗号化・サインイン・常駐）・異常の手順は、[engine/lib/archive/README.md](../engine/lib/archive/README.md)。使うときは `hisho archive <名前>`（検索は道具 `archive_search`）。

## 外す

```
hisho uninstall
```

- サーバーと保存庫の収集役を止め、ログオン時の自動起動を外し、版の写し（`%LOCALAPPDATA%\hisho\versions`・`current`）と入口（`~/.local/bin/hisho`）を消します。外せなかったもの（使用中など）は名前を出して、終了コード 1 で終わります。Windows では、動いている版のフォルダは自分では消せないので、hisho が止まった後に手で消してください。
- 消さずに残すもの：ワークスペース（中の `memory\` も）・`%LOCALAPPDATA%\hisho` の `config.json`・リマインドと休みの日の表（`clock\`）・保存庫の家と DB（`chat-archive\`）・PATH の `~/.local/bin`（ほかの道具も使うため）・ワークスペースの `receivers\.core`（先が無くなるだけ）。終わりに、実際のパスを一覧で出します。消したいときは手で消してください。
- 以前のワークスペースで登録した自動起動は、一覧にできないので、最後に覚えていた 1 つだけを外します。タスク スケジューラの `\hisho\` フォルダを見て、残りがあれば手で消します。
