# hisho

秘書 1 人と、秘書が増やすエージェントが、それぞれ 1 本の会話を持って動くワークスペース。2 つでできています。

- **エンジン `hisho`**：会話を動かすサーバーと、ユーザーが使う画面（チャット・TODO・各エージェントの会話）。Claude Code を 1 エージェント 1 プロセスで動かします。GitHub の Release（`hisho.tar.gz`）を、1 行の入れ役で入れます（npm には出していません）。実行ファイル（exe）はありません。
- **道具**（`tools/`）：GitHub の見張り（`github-watch`）。Release に同梱され、エージェントごとに選んで渡します。リマインドと休みの日の登録（`remind_*`・`offday_*`）、チャットの保存庫は、エンジンが持ちます。

設計は [docs/design.md](docs/design.md)。

**Windows で確認済み。Linux は入れて動くところまで容器で確認、Mac は未確認**です。保存庫は Windows 専用です。

## 前提

- Windows 10 / 11、Mac、Linux。hisho を入れるのに node・npm・git は要りません（入れ役が bun を取ります）。
- Claude Code を入れて（`npm i -g @anthropic-ai/claude-code`）、`claude` を 1 回動かしてログインしておくこと。動かすときの Claude Code は、この PC の `claude`（PATH にあるもの）を使います。hisho は Claude Code を同梱しません。見つからなければ、画面の通知と `hisho status` に [異常] を出します。届いたものは持っていて、見つかったら（毎分確かめます）届けます。PATH にない場所のものを使うときは、環境変数 `HISHO_CLAUDE` に `claude.exe` か `cli.js` の場所を渡します。Claude Code が Agent SDK の組より古いときも、起動のときに知らせます（動きは止めません）。
- Claude Code・Agent SDK は、Anthropic の規約（https://code.claude.com/docs/en/legal-and-compliance）に従って、各自の責任で使います。
- 入れるときと更新のときは、ネットワークで bun と依存を取るので数分かかります。プロキシの下では、Windows の入れ役（`install.ps1`）は OS のプロキシ設定をそのまま使います。Mac・Linux の入れ役と、bun が依存を取るところ・`hisho update` は、環境変数 `HTTPS_PROXY` を設定してから動かします（見るのはこれだけ。認証付きプロキシ・PAC は未確認）。
- ディスク：版の写しが 1 つ約 175MB（bun を含む）。動いている版と 1 つ前の 2 つまで残し、古いものは消すので、合計で 350MB ほどです（動いている古い版があると、そのぶん一時的に増えます）。

## 入れる

Windows（PowerShell）：

```
irm https://github.com/yuma-seno/hisho/releases/latest/download/install.ps1 | iex
```

Mac・Linux：

```
curl -fsSL https://github.com/yuma-seno/hisho/releases/latest/download/install.sh | sh
```

そのあと、新しい端末で：

```
hisho init <ワークスペースにするフォルダ>
hisho start
```

- `irm | iex` を禁じる会社では、Release から `install.ps1` を落とし、中を見てから `powershell -ExecutionPolicy Bypass -File install.ps1` で動かします。
- 入れ役は `~/.local/bin` に入口（`hisho`）を置きます。Windows は PATH に足します（新しい端末から引けます）。Mac・Linux は、PATH に無いときに足す 1 行を出すので、自分のシェルの設定に書いてください。
- 最初の `hisho init` は、ログオン時の自動起動を登録します（要らなければ `--no-autostart`）。あわせて、ひな形（`CLAUDE.md`・秘書の定義など。Windows でだけ置くものもあります）のうち、まだ無いものだけを置き、自動メモリの置き場所を決めます（ポートは `--port` で変えられます）。今あるファイルは上書きしません（違いは知らせます）。
- `hisho start` のあと、`hisho status` が「動いている」を返すのを確かめて、`http://127.0.0.1:8790/` をブラウザで開くと画面が出ます。画面は、この PC の中だけで使う前提です。画面を通じて PC のファイルが読めるため、外に公開するのはセキュリティのリスクが非常に大きいです。
- ワークスペースの場所は、`--workspace <dir>` → 環境変数 `HISHO_WORKSPACE` → `hisho init` が覚えた場所、の順で決まります。エンジンの記録は `<ワークスペース>/data/` にあります。

## Microsoft 365 をつなぐ

メール・Teams・予定表・会議・共有ファイルを秘書に読ませるには、Claude の設定のコネクタで Microsoft 365 をつなぎます。使っていなければ要りません。

- つなぎ方は、公式のヘルプを見てください。
  - https://support.claude.com/en/articles/15183774-connect-to-microsoft-365
- Team・Enterprise の契約では、先に管理者（組織のオーナーと Microsoft Entra の全体管理者）が許す必要があります。つなげないときは、管理者に頼んでください。管理者向けの手順は次です。
  - https://support.claude.com/en/articles/12542951-set-up-the-microsoft-365-connector
- つないだら、`hisho restart` します（動いている会話には、つないだ道具がまだ出ないことがあります）。
- つながったかは、秘書に確かめさせます（`mcp__claude_ai_Microsoft_365__` で始まる道具が使えるかを見ます）。

## コマンド

| コマンド | 働き |
|---|---|
| `hisho init [dir]` | ワークスペースを作る（`--port`・`--no-autostart`）。打ち直すと、新しいひな形との違いを知らせる |
| `hisho start` | サーバーを起こす（見守り役が起き、サーバーを子として動かす。タスクトレイにアイコンが出る） |
| `hisho stop` | 止める |
| `hisho restart` | 起こし直す。作業の途中だった会話には「続きをやる」が届く |
| `hisho status` | 動いているか・一時停止中か・落ちて止まっているかを出す（動いていれば終了コード 0） |
| `hisho run` | サーバーを前面で動かす（見守りなし。内部用） |
| `hisho audit` | あなたの番のまま動かない TODO・付け先のないメッセージなどの点検 |
| `hisho update [--to 版]` | 更新・戻し（下） |
| `hisho uninstall` | 外す（下） |

`gh-watch` は、エージェントの会話の Bash の PATH にだけ入ります（自分のシェルの PATH には入りません）。

## 更新と戻し

エンジンが 1 日 1 回、Release を確かめます。新しい版があれば、変わったこと（Release の本文）を秘書に渡し、秘書が言い換えて、版を上げる（更新する）かを聞きます。「はい」なら秘書が `hisho update --to <版>` を打ちます（聞かずには更新しません）。自分で打つなら 1 行です。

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
- 入口ごと動かないときは、入れ役を前の版の Release で動かし直します。環境変数 `HISHO_SOURCE` に `https://github.com/yuma-seno/hisho/releases/download/v<前の版>/hisho.tar.gz` を入れて、入れ役（上の 1 行）を動かします。

## カスタマイズ

決まりは 2 層です。

- `.hisho/`（`AGENTS.md`・`claude-code.md`）は、hisho が起動のたびに書く共通の決まりです。直しても戻ります。
- 自分の書き足しは、`init` が置く `CLAUDE.md`（先頭の 2 行の取り込みの下）と、`secretary/agent.md`（先頭の設定の下）に書きます。秘書の本文は、hisho の共通の本文のあとに、`secretary/agent.md` の本文がつながります。
- 秘書の共通の本文が新しい版で変わると、定義の変更として秘書に知らせます。

版のフォルダ（`%LOCALAPPDATA%\hisho\versions`）の中は、更新のたびに入れ替わるので、エージェントが書き換えても残りません。動きを変えたいときは、ワークスペースの `CLAUDE.md`・`secretary/agent.md` への書き足しか、別の名前のスキルで足してください。

組み込みのスキル（onboarding・scheduling・checkups・agents・deck-making・receivers・writing・review-and-test・sources）を変えたいときは、別の名前のスキルとして作ってください（組み込みのものは、更新のたびに hisho のものに置き換わります）。

## 道具の選び方

道具（`tools/<名前>/` の「コマンド＋SKILL.md」）は、hisho と一緒に入ります（Release の中身）。別に入れる手順はありません。エージェントごとに、`agent.md` の先頭の `tools:` で選びます。

```
---
label: 秘書
tools: [github-watch]
---
```

- 書かなければ、既定の `github-watch` が使えます（一覧は `package.json` の `hisho.tools`。`default: true` が既定）。`tools: []` なら道具なしです。
- 知らない名前は定義の誤りです（読めない定義として知らせ、前の定義のまま動かします）。エンジンに組み込まれて無くなった `clock`・`chat-archive` は、古い定義に書いてあっても黙って外れます。
- 選んだ道具は、動いている版の `tools/<名前>/` が、その会話にだけ渡ります。コマンドはその会話の Bash の PATH に入り、スキルは `<名前>:<スキル>` で見えます。`tools:` を書き換えると、手すきのときに起こし直します。
- ひな形の秘書は `tools: [github-watch]` です。

## データの置き場所

ワークスペースの外の `%LOCALAPPDATA%\hisho`（Windows 以外は `$XDG_DATA_HOME/hisho` か `~/.local/share/hisho`）にまとめます。

- `config.json`：`hisho init` が覚えたワークスペースの場所。
- `versions\<版>\`：版の写し（Release の中身と依存）と、動かす bun。`current` は、使う版への junction（Windows 以外は symlink）。
- `update.lock`：更新が動いている間だけある（動いていないのに残ったら消してよい）。
- `bad-versions.json`：移れなかった版の控え。
- `clock\`：リマインドと休みの日の表（環境変数 `CLOCK_HOME` で変えられます。書くのはサーバーだけ）。
- `chat-archive\`：保存庫（Windows 専用）の DB・設定・記録・自分の部品（環境変数 `CHAT_ARCHIVE_HOME` で変えられます）。変えたときは、ひな形の `engine/template/claude-code-win32/secretary/settings.json.tmpl` の `Read(~/AppData/Local/hisho/chat-archive/images/**)` が既定の家に固定なので、新しい場所に直してください。
- 以前の置き場所（`%LOCALAPPDATA%\clock`・`%LOCALAPPDATA%\chat-archive`）のデータは、自動では移しません。
- 家の外：`~/.local/bin/hisho`（Windows は `hisho.cmd` も）が入口です。更新の確かめの控えは、ワークスペースの `data/release.json` にあります。

保存庫について：

- 読む先ごとの部品は、ワークスペースの `receivers/adapters/<名前>/index.ts` に自分で置けます（置き場所は `hisho init` で覚えたワークスペースだけ）。同じ名前の同梱の部品があれば、ワークスペースの部品が勝ちます。`receivers/.core`（今の版へのつなぎ）はサーバーが張ります。作り方は、スキル `hisho:receivers`。
- 見本は 2 つ：`engine/lib/archive/adapters/github/`（GitHub の通知）と `engine/lib/archive/adapters/websocket/`（WebSocket。詳しくは見本の README）。見るサイトの利用規約は、使う人が確かめてください。
- 使い方・最初にやること（暗号化・サインイン・常駐）・異常の手順は、`engine/lib/archive/README.md`。使うときは `hisho archive <名前>`（検索は道具 `archive_search`）。

## 外す

```
hisho uninstall
```

- サーバーと保存庫の収集役を止め、ログオン時の自動起動を外し、版の写し（`%LOCALAPPDATA%\hisho\versions`・`current`）と入口（`~/.local/bin/hisho`）を消します。外せなかったもの（使用中など）は名前を出して、終了コード 1 で終わります。Windows では、動いている版のフォルダは自分では消せないので、hisho が止まった後に手で消してください。
- 消さずに残すもの：ワークスペース（中の `memory\` も）・`%LOCALAPPDATA%\hisho` の `config.json`・リマインドと休みの日の表（`clock\`）・保存庫の家と DB（`chat-archive\`）・PATH の `~/.local/bin`（ほかの道具も使うため）・ワークスペースの `receivers\.core`（先が無くなるだけ）。終わりに、実際のパスを一覧で出します。消したいときは手で消してください。
- 以前のワークスペースで登録した自動起動は、一覧にできないので、最後に覚えていた 1 つだけを外します。タスク スケジューラの `\hisho\` フォルダを見て、残りがあれば手で消します。

## 作り手

- 版の上げ方：根の `package.json` の `version` を、ふつうの PR の中で上げてマージします。版はこれだけで決まり、上がるだけです。main にマージされると、Atomaton の deploy（`.github/atomaton/config.yaml`）が、まずタグ `v<版>` を打ち、そのタグで Release を作ります（2 段。タグは手で打ちません）。出した版は直さず消さず、直すときは次の版で出します。
- Release の本文は、前の版からマージした PR の題名です。使う人に分かる言い方で題名を書きます。PR を通さず main に直接入れた変更は、本文に載りません。
- ワークフローが途中で落ちて、下書きの Release やタグが残ったら、その下書きとタグを消して、Actions から再実行します。
- 古い版の `hisho update` が新しい Release を読むので、資産の名前（`hisho.tar.gz`・`install.ps1`・`install.sh`）と `install/setup.ts` の場所・引数は変えません（足すのはよい。決まりは `setup.ts` の頭）。
- 手元で試す手順は、[docs/design.md](docs/design.md) の「版の写し・更新・戻し」。
- 依存は根の `package.json` の 1 つです。リポジトリでは `bun install --ignore-scripts` で入れます。
- 試験は、エンジンは根で、保存庫以外（`bun test` に `engine/test` の `archive` 以外のファイルを渡す）と保存庫（`engine/test/archive` と、同梱の見本の試験 `engine/lib/archive/adapters`）を別々のプロセスで流します（保存庫の試験は自分の一時フォルダを使うため）。道具は `cd tools/github-watch && bun test`。落ちた試験の名前が出力の最後に残らないことがあるので、通しはログに取り、`(fail)` の行を見る（`bun test ... > ログ 2>&1` のあとで `grep "(fail)" ログ`）。
- 道具の版は、hisho の版（根の `package.json`）と同じです。道具の一覧は `package.json` の `hisho.tools`。起動口（`tools/*/bin`）の bun は、版の写しの `bin/bun` があればそれ、なければ PATH の `bun` です。

## ライセンス

LICENSE を見る。
