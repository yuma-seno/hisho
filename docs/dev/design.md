# 設計：秘書とエージェントのワークスペース

秘書 1 人と、秘書が増やすエージェントが、それぞれ 1 本の会話を持って動く。動かすのはエンジン `hisho`（Bun で書いた TypeScript。GitHub の Release から 1 行で入れる。npm には出さない）で、会話は Agent SDK（`@anthropic-ai/claude-agent-sdk`）の `query()` で Claude Code を 1 エージェント 1 プロセスで動かす。ユーザーは PWA の画面から、秘書とのチャットと仕事の図、各エージェントの会話を見る。

エンジンは、会話・机・画面・リマインド（待つ・間隔の合図）・チャットの保存庫を持つ。道具（`tools/`）は GitHub の見張りだけで、版のフォルダに同梱し、エージェントごとに選んで渡す（1 章）。

## 1. 置き場所と配り方

### ワークスペース（動かす場所。例 `C:\claude-workspace`）

```
<ワークスペース>\
├─ .hisho\                 エンジンが起動のたびに上書きする共通の決まり（base/ の写し）：AGENTS.md（道具に依らない本文）・claude-code.md（中立の語と道具の対応表）
├─ CLAUDE.md               Claude Code の入口（秘書が `claude-code` のときだけ。`@.hisho/AGENTS.md` と `@.hisho/claude-code.md` の 2 行＋書き足し。利用者のもの）
├─ .claude\                全員共通の設定・スキル（Claude Code 用。Claude Code がプロジェクトとして読む）
├─ .mcp.json               全員共通の MCP（任意）
├─ todos\                  仕事の説明（秘書が書く HTML：todos\<ノードの ID>.html。道具はここを読んで写しを保存する。フォルダ名は今も todos）
├─ agents\
│  ├─ secretary\           秘書
│  │  ├─ agent.md          定義
│  │  ├─ settings.json     秘書だけの設定（許可）
│  │  ├─ skills\           秘書だけのスキル（任意）
│  │  ├─ session.json      今の会話 ID と、落ちたときの立て直しの控え（エンジンが書く）
│  │  ├─ desk\             チャット・仕事の図（エンジンが書く。過去のチケットは読むだけ）
│  │  ├─ uploads\          画面から添えた画像
│  │  └─ work\             作業場所
│  ├─ <名前>\
│  └─ _retired\            しまったエージェント（エンジンは動かさない。画面の「しまったもの」で読むだけ）
├─ receivers\              受信の部品（adapters\<名前>\）と、サーバーが張る .core（今の版の archive へのジャンクション）
└─ data\                   エンジンの記録：config.json・push.json・server.log・server.pid・supervisor.pid・template-base\・release.json（新しい版の確かめの控え）・tray\ など
```

- ワークスペースの中にエンジンのコードは置かない（`receivers\.core` はエンジンへのジャンクションで、中身は版のフォルダ）。作り直しても `data\` は消えない。
- 作業フォルダは全員ワークスペースのルート。共通の `CLAUDE.md`（`@.hisho/AGENTS.md` で本文を、`@.hisho/claude-code.md` で対応表を取り込む）・`.claude\`・`.mcp.json` はプロジェクトとして読まれる。以上は Claude Code を使うときの読まれ方で、codex・agy の読み方は 3 章の「Antigravity・Codex の道具と `skipPermissions`」にある。ワークスペースは、Claude Code で一度「信頼」しておく（しないと `.claude\settings.json` の許可が無視される）。 Antigravity・Codex は `CLAUDE.md` を読まないので、決まりの本文（`base/common/AGENTS.md`）と実行体ごとの読み替えの表（`base/antigravity/`・`base/codex/`）は、エンジンが会話の指示に入れる。
- エージェントのフォルダには `.claude`・`CLAUDE.md`・`AGENTS.md`（決まりの本文）を置かない。Claude Code は、触ったファイルのあるフォルダの `.claude`（スキル）と `CLAUDE.md` を自動で拾うため、秘書がエージェントのフォルダを触ると、そのエージェントのスキル・きまりが秘書に混ざる。エージェントごとの設定・スキルは、エンジンがそのエージェントにだけ渡す（3 章）。
- エージェント名は `^[a-z][a-z0-9-]*$`。`_` で始まるフォルダは読まない。

### 「家」（ワークスペースの外。更新でも外しても消えない）

家は 1 つ、`%LOCALAPPDATA%\hisho`（環境変数で変えられるのは下の表の 2 つの子だけ）。リマインドと保存庫の家は、その下に置く。

| 家 | 場所（環境変数で変えられる） | 中身 |
|---|---|---|
| hisho（エンジン） | `%LOCALAPPDATA%\hisho` | `config.json`（`hisho init` が覚えたワークスペースの場所）・`versions\<版>\`（版の写しと動かす bun）・`current`（使う版への junction。Windows 以外は symlink）・`bad-versions.json`（移れなかった版の控え）・`update.lock`（更新が動いている間だけある）。入口は家の外の `~/.local/bin` の `hisho`（Windows は `hisho.cmd` も）。更新・戻しは下の「版の写し・更新・戻し」 |
| 時計 | `%LOCALAPPDATA%\hisho\clock`（`CLOCK_HOME`） | `reminders.json`・`offdays.json`（**書くのはサーバーだけ**）・`work.json`（業務中かどうか。エンジンが書き、エンジンが読む） |
| 保存庫 | `%LOCALAPPDATA%\hisho\chat-archive`（`CHAT_ARCHIVE_HOME`） | DB・設定・記録・鍵・核へのジャンクション `.core`（`<hisho の家>\current\engine\lib\archive` への固定の先。版の写しから動くときだけ） |

`work.json` は時計の家に 1 つだけ置く（ワークスペースごとには持たない）。業務中・業務外の札は、同じ PC のすべてのワークスペースで共通になる。

Windows 以外は `$XDG_DATA_HOME`（なければ `~/.local/share`）の下の `hisho/`（その下に `clock/`・`chat-archive/`）。時計の家は `lib/os/app-home.ts` が引く。以前は時計と保存庫が `%LOCALAPPDATA%\clock`・`%LOCALAPPDATA%\chat-archive` に独立して置かれていたが、hisho の家の下にまとめた（古い置き場所のデータは自動では移さない）。`.claude` のプラグインデータ置き場（`${CLAUDE_PLUGIN_DATA}`）は、外すと消えるので使わない。

### 配り方：hisho は GitHub の Release、道具は tools/

どちらも「本体は触れず、版で入れ替わる。写したもの・設定はあなたのもの」の形。入れ方は根の `README.md`、更新・戻し方は `docs/usage.md`。

- **hisho**：GitHub の Release の資産で配る（`hisho.tar.gz`＝入れた後に使うものだけを固めたもの（一覧は `dev/release/pack.ts` の 1 か所）・入れ役 `install.ps1`・`install.sh`。ビルドはしない。npm には出さない）。根の `package.json` が 1 つで、`engine\`・`tools\`・`base\`・`install\` を載せる。版は `package.json` の `version` だけで、作り手が PR で上げると、Atomaton の deploy（`.github/atomaton/config.yaml`）がタグ `v<版>` と Release を作る（作り手の手順は `docs/dev/release.md`）。利用者の手元では、入れ役が `hisho.tar.gz` を落とし、`bun.lock` の版の bun を取って（sha512 を確かめる）、`install\setup.ts` で版のフォルダを作る（下の「版の写し・更新・戻し」）。node・npm・git は要らない。入口 `~/.local/bin/hisho`（Windows は `hisho.cmd` も）は、`<家>\current\bin\bun(.exe)` で `<家>\current\install\hisho.cjs` を動かし、それが `engine\main.ts` を動かす。exe は作らない。Claude Code は抱えず、利用者の `claude` を使う（`driver.ts` はいつも `findClaude()`。環境変数 `HISHO_CLAUDE` があればその場所の `claude.exe`・`cli.js`、なければ PATH の `claude`。SDK 同梱の exe には落ちない。依存は `--omit=optional --ignore-scripts` で入れるので、SDK が抱える exe は入らない）。見つからなければ、`preflight` が配達の前で止め、届け物は捨てずに持つ（`Sess.blocked`。見つかったら `reopenBlocked` が起こす）。[異常]（`alerts` の `claude:missing`）を、起動時と毎分の見回りで上げ下げする（`lib/adapters/claude-code/startup-check.ts` の `watchClaude`。入れ方は `claude-path.ts` の HINT）。あわせて起動時に `claude --version` を 1 回だけ確かめ、SDK の組（SDK の `package.json` の `claudeCodeVersion`）より古ければ知らせる（止めない）。道具（`gh-watch`）の bin は、版の写しの `bin\bun(.exe)` があればそれ、なければ PATH の `bun`（リポジトリから動かすとき）で動く。
- **ひな形**（`engine\template\`）：`hisho init [dir]` が、ワークスペースにないファイルだけを置く（今あるものは上書きしない。ひな形と違えば知らせる）。ひな形は層に分けて持つ：`common\`（道具に依らない：`agents\secretary\agent.md`＝設定と書き足しの所だけ）、`claude-code\`（Claude Code 用：入口の `CLAUDE.md`）、`claude-code-<OS>\`（その OS でだけ置くもの。今は `claude-code-win32\agents\secretary\{settings.json,.mcp.json}`）。実行体の層は、秘書の `runtime:` がその実行体のときだけ選ぶ（`claude-code\` の層を置くのは、秘書が claude-code のときだけ。層を持たない実行体＝今の `codex`・`antigravity` は `common\` だけ）。層は重ならない（置き先の名前が重なれば、init は何も置かずに止まる）。組み込みのスキルはひな形に置かず、版のフォルダの `base\claude-code\plugins\hisho\skills\`（全員：`hisho:deck-making`・`hisho:receivers`・`hisho:writing`・`hisho:review-and-test`・`hisho:sources`）と `plugins\hisho-secretary\skills\`（秘書だけ：`hisho-secretary:onboarding`・`hisho-secretary:scheduling`・`hisho-secretary:checkups`・`hisho-secretary:agents`・`hisho-secretary:knowledge`）から、会話ごとにプラグインとして渡す（`lib/app/tool-kits.ts`）。版の写しの中なので更新のたびに入れ替わり、ワークスペースには置かない。直したいときは、ワークスペースの `skills-add\<プラグイン名>\<スキル名>\` に `before.md`・`after.md` を置く（起動のたびに、組み込みのスキルを写して前後に差し込み、`.hisho\plugins\<プラグイン名>\` をプラグインとして渡す。`lib/boot/skill-adds.ts`。フォルダ名がプラグイン名になるので、名前は変えない）。決まりの本文と合成したスキルは、`<!-- if:条件 -->`〜`<!-- /if:条件 -->` で囲んだ段を、OS（`win32`・`darwin`・`linux`）と使っている機能（`archive`＝保存庫の設定がある・`receivers`＝受信の部品がある）で外して書く（`lib/core/sections.ts`。入れ子はできず、知らない条件名は誤り）。OS は init を動かしたときに選ぶ（引数で差し替えられる）。リポジトリの中のファイルは全部 `.tmpl` で終わる名前にし（リポジトリで Claude Code を使う人にきまりとして読まれないため）、置くときに `.tmpl` を外す。決まりの本文は、ひな形ではなくエンジンの `base\`（`common\AGENTS.md`・`common\secretary.md`・`claude-code\claude-code.md`）に持ち、起動のたびと init のとき、ワークスペースの `.hisho\AGENTS.md`・`.hisho\claude-code.md` へ、中身が違うときだけ（tmp に書いて rename）書く（1 行目に「上書きされる。書き足しは CLAUDE.md へ」）。秘書の本文は `base\common\secretary.md` ＋ `agents\secretary\agent.md` の本文（利用者の書き足しが後ろ。先頭の設定は `agents\secretary\agent.md`）で、base が変われば定義の変更として本人に知らせる。`CLAUDE.md` に `@.hisho/AGENTS.md` の行が無い（古い全文のもの）・あるのに本文が無い状態は、init とサーバーの起動で確かめ（claude-code を使うワークスペースでだけ。ほかの実行体は `CLAUDE.md` を読まない）、server.log と秘書への知らせに出す。置いたときの写しは `data\template-base\<版>-<中身の短いハッシュ>\`（層の名前を外し、`.tmpl` の名前のまま。版を上げなくても、ひな形の中身が変われば別の場所になる）。
- **`hisho init`** の流れ：ひな形を置く（置いたばかりの `agents\secretary\agent.md` に、秘書の実行体を `runtime:` として書く。使える実行体が 1 つならそれ、複数なら聞く。Claude Code 以外を選んだときは、ひな形の `model:`（Claude Code の名前）は消す（codex は `-m`、agy は `--model` にそのまま渡すので、残すと起動しない）。`--runtime <実行体>` で指定・`--no-ask` で聞かない。既にある `agent.md` は触らない）→ `data\config.json` に port（既定 8790。許可するホスト名 `allowHosts` も）→ 場所を覚える → 自動起動（8 章。`--no-autostart` で省く）。ワークスペースの場所は `--workspace <dir>` → `HISHO_WORKSPACE` → 覚えた場所の順で決まる。
- **道具**（`tools\<名前>\`＝「コマンド＋SKILL.md」。一覧は根の `package.json` の `hisho.tools`）：`github-watch`（`gh-watch`）・`render`（`render`：この PC の HTML を PNG に撮る。`diagram`：JSON の指定から関係の図を PNG にする。撮る所は `render` と同じコード。`video`：Canvas の HTML を説明動画にする。ブラウザの探し方は `render` と同じで、ffmpeg は配布物に入れず、PATH に使えるものが無ければ使う PC が版と sha256 を固定した配布元から取って `<家>\ffmpeg` に置く（`install/ffmpeg.ts`。`setup.ts` と `video` が使う）。声（`--narrate`・`--voice`）は、文章を外へ出さないように、この PC の中で sherpa-onnx の Node アドオンと Supertonic 3 で作る。どちらも配布物にも依存にも入れず（OS ごとの本体が optionalDependencies で、入れ役は `--omit=optional` を指定するため）、最初の `--narrate` が版と sha256 を固定した npm と Hugging Face から `<家>\tts` に取得する（`install/tts.ts`）。モデルのライセンスは OpenRAIL-M なので、声を付けた動画には「音声は合成です」を画面に入れる）。hisho と一緒に入る（別に入れる手順はない）。リマインド・休みの日・保存庫は、道具ではなくエンジンが持つ（ツール `remind_*`・`offday_*`・`archive_search`・`archive_read`）。
  - 道具は名前で呼ぶ。選んだ道具の `bin\` が、その会話の Bash の PATH に載るので、版ごとにパスが変わっても定義には名前だけを書く。bun が要る（hisho を入れると同梱の bun が入る）。
  - 道具はエージェントごとに選ぶ：`agent.md` の先頭の `tools: [github-watch, render]`。書かなければ `hisho.tools` の `default: true`。知らない名前は定義の誤り（読めない定義と同じ扱い）。OS に合わないもの（`os` に入っていない）と、エンジンに組み込まれて無くなった `clock`・`chat-archive`（古い定義に残っている）は黙って外す。
  - 選んだ道具の根は、動いているエンジンの版の `tools\<名前>\`（`current` ではない。起こし直しを待つ間に古いエンジンと新しい道具が混ざらない）。Claude Code には SDK の `plugins`（local）で渡す。`plugin.json` は要らない：フォルダ名がプラグイン名になり、スキルは `<名前>:<スキル>`、`bin\` は Bash の PATH に入る（本物の Claude Code で確かめ済み）。`tools` が変われば、手すきのときに起こし直す。
  - エンジンは道具に頼らずに動く。道具もエンジンなしで動く（コマンドは bun だけ。起動口の bun は、版の写しの `bin\bun(.exe)` があればそれ、なければ PATH の `bun`）。
- **保存庫の部品**：核（DB・検索・知らせ・常駐・生存確認）は読む先を知らず、部品（Adapter）だけを通して動く。部品は `engine\lib\archive\adapters\<名前>\` の同梱の見本（GitHub・WebSocket）と、ワークスペースの `receivers/adapters/<名前>/index.ts`（`hisho init` の記録のワークスペースだけ。`--workspace`・環境変数は見ない）から、起動のときにフォルダを見て読み込む（同じ名前ならワークスペースが勝つ）。ワークスペースの部品は、`receivers/.core/…` で核を読む（`.core` は `<hisho の家>\current\engine\lib\archive` への固定のジャンクションで、サーバーの見回りが張る。版の写しの外＝リポジトリから動かすときは、今の道具の根を指す。Bun は、ジャンクション越しでも同じ 1 つの部品として扱う）。公開物に入れない部品は、利用者が自分でワークスペースに置く（作り方はスキル `hisho:receivers`。`receivers/.core` を張るのは受信機の見回り `app/parts-patrol.ts` だけで、普通のフォルダなら触らず [異常]）。
- **保存庫の DB の移行**：共通の表（`CORE_SCHEMA`）と取り込み口の表（`Adapter.migrate`）を作る・移す SQL は、`execEach`（`lib/archive/lib/db.ts`。部品には `adapters/api.ts` から出す）で 1 文ずつ流す。`db.exec`・`db.run` に複数の文を渡すと、最後の文以外の実行の段の誤り（UNIQUE・NOT NULL・ディスクの空き不足など）が捨てられ、版の印だけが進むため。`execEach` は、文が落ちたとき・引数（`?`）があるとき・切り出しがずれたとき・トランザクションの中で始めたのに途中で閉じたとき（COMMIT・ROLLBACK）に投げる。移行は 1 つのトランザクションなので、投げれば全部巻き戻る（控えを取った回は読み取り専用で開く）。
- **保存庫の新着の位置**：新着は `messages` の rowid（初めて入れたときに振られ、上書きでは変わらない）で数える。rowid が位置より後の行だけが新着で、古い発言の編集・リアクションは出ない。注意：入れたあとで知らせの条件を満たす行（例：取り込み口が後から知らせの対象にした場所の古い発言）は、位置より前の rowid のままなので、拾えないことがある。
- **点検**（`hisho audit`）：開いているノードと直近のメッセージから、放置・付け忘れの疑いを出す（回答が届いたまま閉じていない・問いの準備中・48 時間動かない AI の作業・期限のない待ち・期限切れ・「未整理」に残っている・書き込みに返していない・箱の中が多すぎる・付け先のないメッセージ）。最後に開いているノードの件数を出す（`engine\tools\review\audit.ts`）。
- **外す**（`hisho uninstall`。`lib/boot/uninstall.ts` と `install\uninstall.cjs`）：サーバーと保存庫の親・収集役を止める → ログオン時の自動起動（`autostartOff`）を外す → 入口（`~/.local/bin/hisho`・`hisho.cmd`）・`update.lock`・`<家>\current`・`versions`・`ffmpeg`・`tts`（取得分）を消す、の順。エンジンを動かす bun は `process.execPath`。Windows では動いている bun.exe が自分の版のフォルダを消せないので、消せなかったものとして名前を出し、「hisho が止まった後に手で消す」と添える。エンジンの手順が 1 つでも失敗したら写しは消さず、外せなかった名前を出して非 0 で終わる（使用中の版も同じ）。ワークスペース・`config.json`・時計の記録・保存庫の家と DB・PATH の `~/.local/bin`（ほかの道具と共有）・ワークスペースの `receivers\.core`（先が無くなるだけ）は消さず、最後に実際のパスの一覧と「消したいときは手で消してください」を出す。手順は `docs/usage.md` の「外す」。

### 版の写し・更新・戻し

版ごとの写しを `<家>\versions\<版>\` に置く（同じ版で中身が違えば `<版>-<ハッシュ 8 字>`）。入れ替えは `current` を向け直すだけなので、入れ直しても動いているものに当たらない。1 版の写しは約 175MB（ソース 8MB・`node_modules` 81MB・bun 86MB）。動いている版と 1 つ前の 2 版を残すので約 350MB。

- **版と Release**（`install\release.cjs`。node の標準だけで書き、入れる側・`hisho update`・エンジンの確かめが同じものを使う）：版を決めるのは `engineVersion(dir)`（`package.json` の `version`。`数字.数字.数字` でなければ投げる）だけ。比べるのは `compareVersion`・`isNewer`（悪い版は名前でなく版で見る）。リポジトリの名前は `package.json` の `repository` から引き、Release の資産の URL（`releases/latest/download/<名前>`・`releases/download/v<版>/<名前>`）もここで作る。
- **出し方**（`.github/atomaton/config.yaml` の `deploy`・コマンドは `dev/release/release.ts`）：2 段。1 段目 `on_merge`（main へのマージ）の `tag` が、`package.json` の版の形（数字.数字.数字）と、最新の Release より小さくないかを見て、タグ `v<版>` を打つ（あれば何もしない）。GITHUB_TOKEN で打ったタグは次の workflow を起こさないので、Atomaton の deploy が、自分の run が打ったタグを見つけて `atomaton-deploy.yml` を `trigger=tag` で動かし直す。2 段目 `on_tag`（`v*`・main の中にあるタグだけ）の `release` が、`hisho.tar.gz` を固め（`dev/release/pack.ts`）、展開して入れ役と同じ引数で `bun install`・`bun build` が通ることを確かめ、`install.ps1`・`install.sh` と一緒に `v<版>` の Release を作る（本文は `--generate-notes`＝前の版からの PR の題名。同じ版が出ていれば何もしない・下書きが残っていれば止める）。bun の版は `package.json` の `dependencies.bun`。`hisho.tar.gz` に入れるのは、`package.json`・`bun.lock`・`LICENSE`・`install/`・`engine/`（試験・`bunfig.toml`・試験の偽物を除く）・`base/`・`tools/`（道具は、利用者が選んで入れるものとして実行時に読まれる）。`.github`・`docs`・`dev`・`README.md` は入れない。資産の名前・tar.gz が `hisho/` の 1 段の下であること・`install/setup.ts` の位置は、古い `hisho update` が新しい Release を読む約束なので変えない。
- **入れる**（`install\setup.ts`。入れ役と `hisho update` が同じものを使う。node の標準の API と OS の tar だけで書く）：`<家>\update.lock` で 1 本だけ動かす → `versions\.tmp-<乱数>` に展開する（リンク・要るファイルの欠けを見る）→ 版とハッシュで置き場所を決める → bun を置く（`bun.lock` の版・sha512 を確かめる）→ `bun install --production --frozen-lockfile --omit=optional --ignore-scripts --backend=copyfile`（取った依存の置き場 `BUN_INSTALL_CACHE_DIR` は tmp の中の `.cache` にして、終わったら消す。写しにリンクを残さない）→ `.complete`（版・ハッシュ・時刻）を最後に書き、`versions\<版>` へ rename → `current` を向け直す・入口を置く。どの段で失敗しても tmp を消し、`current` は触らない。`--only-newer` は、新しくない版と、引き継ぎに失敗した版（悪い版）を入れない。`.complete` が版とハッシュに合わない写しは使わず、`.trash-*` へ退けて作り直す。
- **手元で試す**：`version` を上げずに、`git -c core.autocrlf=false archive --format=tar.gz --prefix=hisho/ -o hisho.tar.gz HEAD` で固め、`hisho update --source hisho.tar.gz` で入れる（初めてなら、入れ役を環境変数 `HISHO_SOURCE` にその tar.gz を渡して動かす）。
- **current**：`setup.ts` が写しを作るとき、と `hisho update --to` が、`current` を新しい版へ向け直す（`hisho` を動かして `current` か `.complete` が無いときは、入れ役をもう一度動かす旨を出す）。Windows は junction の上への rename が EPERM になるので、`current` を `current.old` へ横に退ける → `current.tmp` を `current` へ → `current.old` を外す（一瞬も無くならない）。Windows 以外は `current.tmp` に symlink を張って rename。揃っていない版には向けない。
- **片づけ**（`cleanupVersions`）：残すのは、`current` の版・`current.prev`（1 つ前に使っていた版。`flipCurrent` が、向け直すときに前の版の名前を `<家>\current.prev` に 1 行で書く）・`protect` の版（自分の版）・使用中の版。「1 つ前」は写した時刻でなく、使った順で決める（古い版へ戻したあと、戻る前の版が消えない）。`current.prev` が無い・先が無いときだけ、写した時刻が新しい順に、全部で 2 つになるまで残す。使用中の版は、数に関係なく残す（3 つ以上になりうる）。使用中の決め方：生きている pid の印 `<版>\.inuse\<pid>`（OS の起動より前の印は捨てる）の版。Windows は、加えて動いているプロセスの一覧に出る版（`Get-CimInstance Win32_Process` の実行ファイルかコマンドラインに `versions\<版>\` が入っている。大文字小文字と `/`・`\` は区別しない。一覧は片づけの前に 1 回だけ取り、取れなければ（失敗・15 秒）何も消さない）。junction（`current\`・`.core`）経由で動くプロセスは、一覧では版に一致しないが、印は realpath で付くので拾える。印が古く残っても、消えずに残るだけで済む（試し直しは無い）。何も消さないとき（`skipped`）：`current` が読めない・揃っていない、`current.old-*`（1 時間以内）が残っている、Windows でプロセスの一覧が取れない。`.complete` の `at` が `current` の版より新しい版は消さない（写し終えて `current` の向け直しを待つ版を、古い見守り役が消す競合を防ぐ）。`.trash-*` は 1 時間より古いものを消す。`.tmp-*` は、生きた pid の `update.lock` があってそれが自分でないときは残し（作業中のものを消さない）、それ以外は消す。消すときは先に `.complete` を消す。残る弱み：印を付けず、`current` 経由で起こされたプロセス（あれば）は、どの版か決められない（`current` と `current.prev` は常に残るので、実害は小さい）。
  - 片づける機会は 2 つ：写して `current` を向け直したあと（`setup.ts`。同期）と、新しい版のサーバーが使える状態（`ready`）になったとき、見守り役から 1 回だけ（`superviseLoop` の `sweepVersions`。試し直しはしない。消し残し（引き継ぎで終わる前の古い見守り役が使用中など）は、次の入れ替え・起こし直しで消える）。後者は、自分の版が `current` の版と同じときだけ走り（違えば、引き継ぎの途中か張り替え前）、プロセスの一覧を非同期で取り、中身は `fs.promises.rm` で消す（見守り役のイベントループを止めない。`deferRemove` で `.trash-*` へ退けるところまでを `cleanupVersions` がやり、中身の削除は見守り役）。待たず、投げても起動は止めない。版の写しの外（リポジトリから動かしている）では片づけない。この片づけは、新しい版のサーバーごとに Windows で約 1 秒かかる（プロセスの一覧）。トレイの補助プロセスは、見守り役が終わるとき 2 秒で止まらなければ、見守り役が起こした pid だけを止める。
- **知らせる**（`lib/boot/release-watch.ts`。`wiring.ts` が 30 秒ごとに呼び、中で前の確かめから 24 時間たったかを見る。版の写しから動いているときだけ）：`GET https://api.github.com/repos/<repository>/releases` で、下書き・プレリリース・`v数字.数字.数字` でないタグを除いた新しい Release を読む。今の版（`current` の `.complete` の版）より新しく、悪い版でもない一番新しい版があれば、秘書に 1 回だけ知らせる（同じ版は二度知らせない）。知らせには、今の版から新しい版までの Release の本文を「外の文章」として囲んで入れ（3,000 字まで）、終わりにいつも Release の一覧の URL を付ける（main へ直接入れた変更は本文に出ないため）。秘書は言い換えて、版を上げる（更新する）かをユーザーに聞き、「はい」なら `hisho update --to <知らせた版>` を打つ（聞かずに更新しない）。何もしない：Release が 1 つも無い・リポジトリが 404（公開前）。繋がらない・回数の制限は、翌日また確かめ、最後に成功してから 7 日たったら秘書に 1 回だけ知らせる。控えは `<ワークスペース>\data\release.json`（`{checkedAt, okAt, notified, warned}`）。
- **気づく**：`hisho update` と `setup.ts` は `current` を向け直すだけで、サーバーは古い版のまま動き続ける。エンジン（`hisho start` の見守りつきで、版の写しから動いているときだけ。`hisho run` は見ない）は、30 秒ごとに `drifted()`（`current` の実の先が自分の版のフォルダと違う。読めない・版の写しの外・先が悪い版＝ずれていない）を見る（`lib/boot/update-watch.ts`）。ずれに気づいたら、全会話が手すき（作業中・許可のカード・起動待ちなし）のまま 1 分続いたとき、または気づいてから 30 分たったときに、`restart` と同じ `shutdown(exitRestart)` で起こし直す（`lib/core/update.ts` の `updateDue`）。作業の途中だった会話には「続きをやる」が届く。裏の処理は消えるので、「裏で動かしていた処理は止まった」の知らせで各自が張り直す。
- **引き継ぎと戻り**（`lib/boot/handoff.ts`・`service.ts`）：見守り役は、`EXIT_RESTART` のあとに `drifted()` なら、`<家>\current\bin\bun(.exe) <家>\current\engine\main.ts supervise --handoff <自分の pid>` を detached で起こす（新しい側は、その pid をほかの見守り役とみなさない）。新しい `SERVER_PID` が生きるまで最長 60 秒待ち、来れば古い見守り役は終わる。来なければ（落ちた・時間切れ・起こせない）、新しい側の残りを止め、自分の版で続け、server.log に残し、秘書に知らせ（見守り役はサーバーの外なので `data\secretary-notice.txt` に書き、サーバーが届けて消す）、その版を `bad-versions.json` に控える（その版へは `drifted()` が起こし直さない）。戻すのは、`current` がまだ試していた版を指しているときだけ（試している間に人が `--to` で切り替えたものを、黙って戻さない）。
- **保存庫**：収集役の親は、回るたびに `.core` の先が自分の版と違わないか見て（`coreDrifted`）、違えば子を止めて終わる。サーバーの見回り（`boot/archive-patrol.ts`。1 分おき）が、`.core` 越しに新しい版の親を起こし直す。
- **自動起動**：`\hisho\<名前>` のタスクも、`<家>\current\bin\bun.exe <家>\current\engine\main.ts start …` の版で変わらないパスで登録する（更新で `current` が向き直ると、次のログオンから新しい版で起きる）。版の写しの外から動かしているときは、自分の `bun` と `main.ts`。
- **更新・戻し**（`hisho update`。`install\update.cjs`）：`hisho update` は最新の `hisho.tar.gz` を落として展開し、`setup.ts --only-newer` を動かす（新しくなければ「最新」で終わる）。`hisho update --to <版>`（`数字.数字.数字`、または `-<16 進 8 字>` を付けた名前）は、手元に名前の完全一致で揃った版があれば、落とさずに `current` を向け直して悪い版の控えを外すだけ（向け直す前に `update.lock` を取る。入れ役・`hisho update` と同時に向け直さない）。無ければ `v<版>` の Release を落として、古くても入れる。`--source <.tar.gz>` は公開前に手元で試す口。新しい版がデータの形を変えたあと（机の読み替え `desk-migrate` など）は、前の版で読めないことがある。入口ごと動かないときは、入れ役を `HISHO_SOURCE` で前の版の Release に向けて動かし直す（`docs/usage.md` の「古い版に戻す」）。
- **この版の道具の根**：`LaunchSpec.toolKits` の根は、動いているエンジンの版の `tools\<名前>\`（上の「道具」）。`current` ではないので、起こし直しを待つ間も、古いエンジンと新しい道具が混ざらない。

## 2. 会話

- 会話の中身は、Claude Code が普段どおり `~/.claude\projects\<ワークスペースのパスの記号を - にしたもの>\<ID>.jsonl` に書く。エンジンは書かない。
- エンジンが持つのは会話 ID だけ。エージェントのフォルダの `session.json` に置く。
  - 新しく始める：ID をエンジンが決めて `session.json` に書いてから、`sessionId: <ID>` で起こす。
  - 再開：`resume: <ID>`。会話ファイルが無ければ（消された・移された）、新しく始めて、画面とログに出す。
  - 会話全体の知らせ（init・result）の `session_id` が控えと違えば（`/clear` など）、控えを書き換える。
- 会話を作り直す（画面のボタン）：新しい ID で始める。前の会話ファイルはホームに残る。
- 要約（compact）のあとも、同じ ID・同じファイルに続く。
- 要約は手動でもできる（エージェントの会話の「要約」ボタン）。長くなって挙動がおかしくなったときの復帰に使う。Claude Code には `/compact` を渡す（ターンの途中に渡すと、そのターンに折り込まれてコマンドとして動かないので、ターンが終わってから）。動いている会話にだけ渡す（休止中は、話しかけて起こしてから）。秘書の会話には出さない。
- Claude Code は、古い会話ファイルを最後の書き込みから 30 日（`cleanupPeriodDays`）で消す。30 日話しかけないエージェントは、新しい会話から始まる（上の「会話ファイルが無ければ」）。
- sessionStore（会話を自前の場所に置く SDK の仕組み）は採らない。理由：再開するとホームの設定・スキル・プラグイン・MCP が読まれない（回避策が多く要る）。再開のたびに会話を丸ごと読み一時フォルダへ写す（今の会話は 14〜57MB）。一時フォルダのもの（大きなツール出力など）は閉じるたびに消える。書き込みの失敗は約 1 秒で諦めて抜ける。

## 3. 設定・スキル・プラグイン・MCP・メモリ

次の表は Claude Code の読み方。codex・agy の道具・許可の渡し方は、表のあとの「Antigravity（`agy`）・Codex（`codex`）の道具と `skipPermissions`」にある。

| 段 | 置き場所 | 読ませ方 |
|---|---|---|
| ホーム | `~/.claude\settings.json`・`skills\`・`CLAUDE.md`・プラグイン・`~/.claude.json` の MCP | 普段どおり読まれる（`settingSources: ["user", "project", "local"]`） |
| 共通 | `<ワークスペース>\CLAUDE.md`（本文は `@.hisho/AGENTS.md`）・`.claude\`・`.mcp.json` | プロジェクトとして読まれる。重なる項目はホームに勝つ |
| エージェント | `<エージェント>\settings.json` | SDK の `settings` で渡す。起動時に渡す設定は共通より強い。許可の一覧は足し合わせで、禁止が勝つ |
| エージェント | `<エージェント>\skills\`・`commands\`・`hooks\`・`agents\`・`.mcp.json` | どれかがあれば、エージェントのフォルダを SDK の `plugins` でそのエージェントにだけ渡す（スキル名は `<名前>:<スキル>`） |
| メモリ | `shared\memory\user.md`（人の正本）・`agents\<名前>\memory\MEMORY.md`（エージェントの覚え書き。下） | 入口のファイルが、起動時と要約のあとに 2 つだけ読ませる。自動メモリは止めてある（下） |

- 道具（GitHub の見張り）は、ホームには入れない。エージェントの `tools` 欄で選んだものが、その会話にだけ SDK の `plugins`（local）で渡る（1 章）。
- 自動メモリ：エンジンが Claude Code に渡す設定（`engine\lib\adapters\claude-code\driver.ts` の `settings`）で `autoMemoryEnabled: false` にして止める。`hisho init` は `autoMemoryDirectory` も `data/memory-dir.json` も書かない。メモリは入口のファイルが、起動時と要約のあとに `shared\memory\user.md` と `agents\<名前>\memory\MEMORY.md` の 2 つだけ読ませる（ほかは要るときに読む）。
- `settings.json` と `skills\` などが変わったら、動いている会話は手すきになったときに閉じ、次は新しい設定で起こす。
- 要約が起きる長さ（`autoCompactWindow`。トークン）は、エンジンが全員に既定の 20 万を渡す（エージェントの `settings.json` で上書きできる）。会話は呼び出しのたびに全部を読み直すので、長いまま続くと使用量の大半がその読み直しになる。

### Antigravity（`agy`）・Codex（`codex`）の道具と `skipPermissions`

Antigravity と Codex は SDK を使えないので、hisho の道具（`ToolDef`）はプロセスを越えて渡す（`lib/mcp/endpoint.ts`）。
どちらの実行体にどの口で渡すかは `lib/app/tool-kits.ts` の `toolRouteOf` が決める（Claude Code は plugin、この 2 つは ACP の `mcpServers`。hisho の道具は http、エージェントの `.mcp.json` の道具は stdio）。

- 会話を起こすたびに、エンジンが `127.0.0.1` の端点に、その会話だけの経路（URL の鍵 `/mcp/<鍵>` とランダムな Bearer トークン）を開く（`McpEndpoint.open`）。経路はメモリ上にだけあり、ファイルには書かない。会話を閉じると経路も閉じる。
- 経路の情報は、ACP の `session/new`・`session/resume` の `mcpServers`（`type: "http"`、`Authorization: Bearer …` 付き）としてそのまま相手に渡す。道具の一覧は、その会話に渡した `ToolDef`（`toolsFor(ctx, withDesk)`。机の道具を持つのは秘書だけ）そのもの。
- 相手もエージェント名を名乗らない。エンジンは鍵とトークンから会話を引くので、名前を書けば別の会話の道具に届く形にはなっていない。
- `agy` も `codex` も、相手の設定ファイル（`~/.gemini/` や `~/.codex/config.toml` など）には触らない。道具の渡し方は `mcpServers` だけ。
- `<エージェント>\.mcp.json` に書いた stdio の道具（`command`・`args`・`env`）は、同じ `mcpServers` に stdio の形で足し、そのエージェントの会話にだけ渡す（`lib/acp/agent-mcp.ts`）。会話を起こすたびに読む。http などの道具、`${...}` を含むもの、名前が `hisho` のものは渡さず、`cwd` などのほかの項目は外して、どちらもサーバーのログに名前を書く。ワークスペース直下の `.mcp.json`（全員共通）はここでは読まない。
- agy は `mcpServers` の準備を 10 秒で打ち切り、間に合わないと hisho の道具を含む全部が落ちるという報告がある（[antigravity-cli#1746](https://github.com/google-antigravity/antigravity-cli/issues/1746)。agy 1.5.14）。`npx`・`uvx` の初回のダウンロードは、先に一度コマンドを流して済ませておく。
- 道具の使い方（`toolInstructions`）は、端点が MCP の `instructions` として返す。
- スキルは、会話を起こすときに `<ワークスペース>/.hisho/agent-skills/<エージェント名>/.agents/skills/` へ写し、その根（`LaunchSpec.agentSkills`）だけを `additionalDirectories` に渡す（`lib/app/agent-skills.ts`。どちらも `.agents/skills/` だけをスキルとして読むという前提。agy がこの根を読むかは実機で未確認）。写すのは、渡す根（`toolKits`）とエージェントのフォルダの `skills/`。名前は `<渡す元>-<スキル名>`（`hisho-writing`、秘書自身のものは `secretary-<スキル名>`）。`skills/` が変わると定義の印が変わり、起こし直す。道具のコマンドは、根ではなく PATH で届く。
- エージェントの役目（定義の本文）は、`session/new` の system prompt の追記として渡す（agy は `_meta.antigravity.systemPrompt.append`、codex は `systemPrompt`（`mode: "append"`））。
- 定義（`agent.md`）に `skipPermissions: true` を書くと、agy に `--dangerously-skip-permissions` を渡す（既定では渡さない）。

## 4. session.json（サーバーが書く）

```json
{
  "id": "今の会話 ID",
  "lastTs": "…", "last": { "kind": "…", "text": "…" },
  "defHash": "この会話が知っている定義の要約値",
  "def": { "label": "…", "body": "…" },
  "pending": [ { "from": "…", "text": "…" } ],
  "busy": true,
  "tasks": [ "裏の処理の説明" ],
  "pid": 12345
}
```

- `id`：上の 2 章。
- `lastTs`・`last`：一覧に出す最後の発言（会話ファイルを開かずに一覧を出すため）。
- `defHash`・`def`：定義が変わったら、手すきになったときに閉じて起こし直し、「定義が変わった。読み直して従う」を先に届ける。`agent.md`・`settings.json` が壊れて読めないときは `def`（最後に読めた定義と settings.json の中身）で動かす。
- `pending`：届け途中のもの。サーバーが落ちたら、次の起動で届け直す（会話ファイルに出ているものは「続きをやる」にまとめる）。
- `busy`：作業中だったか。次の起動で「続きをやる」を届ける。
- `tasks`：裏の処理。サーバーが落ちたら消えたと知らせる。
- サーバーが起動したら、秘書に「会話が閉じて見張りも消えていることがある。list_agents で閉じているものを確かめ、見張りが要るものには send で見張りを張り直すよう頼む」を届ける（`lib/boot/server.ts`）。閉じていた会話は、話しかけられるまで起きないため。どれが見張り役かはサーバーは持たない（定義に「常駐」を持たせない）。
- `pid`：実行体（Claude Code・Antigravity・Codex）のプロセス番号。次の起動で、前のサーバーが残したものを止める（コマンドラインに会話 ID があるものだけ）。
- しまわれた（フォルダごと移された）エージェントの `session.json` は書かない（フォルダを作り直さない）。移った先（`agents\_retired\<名前>\session.json`）からは、届け途中・作業中の控えを外す（送り主には知らせ済み。戻したあとに届け直さない）。サーバーが止まっている間にしまわれたものは、次の起動で送り主に知らせてから外す。
- `retiredAt`：しまわれた時刻。しまわれたのをサーバーが見つけたときに、移った先の控えに書く（画面の「しまったもの」に出す）。移った先の控えが別の会話のもの（前にしまった同じ名前のフォルダが残っている）なら書かない。戻したら外す（サーバーが止まっている間に戻したものは、起動時に外す）。ないもの（サーバーが止まっている間にしまった・この版より前）は、控えかフォルダの更新時刻で代える（起動時の片付けで控えを書き直すときは、その更新時刻を先に書いておく）。
- しまわれたエージェントの名前を出すときは、控えを手元に持たずに読む（持つと、戻したときに空の控えで上書きして、会話 ID が消える）。

なくしたもの：`state.json`、エージェント同士のやりとりの記録（タイムライン）、通知の履歴、日ごとの費用、ポートの扱い、前の版の `TODO.md` の写し、前の会話の一覧。

## 5. プロセス

会話 1 本の実行体と、それが起こしたもの（裏の処理・MCP など）を、まとめて止める。止めないと、親が先に終わった裏の処理が残り続ける。

| | 会話を閉じる | サーバーが落ちる |
|---|---|---|
| Windows | 会話ごとのジョブを止める（`TerminateJobObject`） | サーバーは自分を `KILL_ON_JOB_CLOSE` のジョブに入れている。持ち主がいなくなり、Windows が中を全部止める |
| Mac・Linux | プロセスグループと、印（環境変数 `CLAUDE_WORKSPACE_PROC`）を持つものを止める | 見守り役が、このワークスペースの印を持つものを止める。見守り役ごと落ちたら、次の起動で止める |

- ジョブに入ったプロセスが起こしたものは、親が先に終わっても同じジョブに残る。
- 印は子孫に引き継がれる。Linux は `/proc/<pid>/environ`、Mac は `ps -Eww` で探す（Mac・Linux は試していない）。
- 見守り役（`hisho supervise`）：`hisho start` で起き、サーバー（`hisho run`）を子として起こす。サーバーの終わり方で動く：0 は止める、75 は起こし直す（`restart`）、ほかは落ちた（止めて起こし直す）。起こし直しのあとに新しい版が入っていれば、起こす前に新しい版の見守り役へ引き継ぐ（1 章「版の写し・更新・戻し」）。
- 一時停止：`pause.request` があると、サーバーは止まり（会話も止まる）、見守り役は残ってそれが消えるのを待つ（トレイのアイコンも残る）。消す（再開）と起こし、作業の途中だった会話には「続きをやる」が届く。1 分に 3 回落ちたら、中身を `crashed` にして同じく待つ（「落ちて止まっている」）。一時停止中の `start`・`restart` は再開、`stop` は終わる。`status` は「一時停止中」「落ちて止まっている」を出す。
- 全エージェント停止（Web 画面の「設定」→「全エージェントを止める」）：`data\agents.paused` があると、秘書を含む全員の会話のプロセスを閉じ、以後の届けは待ちに置いて起こさない。サーバーは止めない（止めると画面が届かず、ブラウザから再開できなくなる）。控えを `data\` に置くので、止めている間にサーバーが落ちて見守り役が起こし直しても止まったままで、起動時の立て直しは届けを待ちに入れるだけになる。閉じたあとの後始末（届け途中の控え・「続きをやる」）は落ちたあとと同じ道を使い、異常としては数えない（`failures` を上げず、文面も「全エージェント停止で作業が止まった」にする）。見回り（リマインド・保存庫の新着）は、止めている間は届けの試行ごと飛ばす（決着の上限で ng にしない）。届けを止める門は配達の層（`core/delivery.ts` の `deliver`・`open`）の 1 か所だけ。再開は控えを消し、待っているもののある会話を起こして、秘書に見張りの張り直しを頼む（起動時の知らせと同じ趣旨）。
- `hisho stop`・`hisho restart`・一時停止は `data\` の頼みのファイル（`stop.request`・`restart.request`・`pause.request`）で伝える。会話の中から `hisho restart` しても、頼むだけですぐ戻る。止める頼みは頼んだ側（`stop`）が消す。見守り役は、それがあればサーバーを起こさない（起動の間に頼まれた `stop` を落とさない）。
- `hisho send <宛先> [本文…]` は、外の道具・端末のスクリプトからエージェントに依頼を送る（`lib/boot/send-cmd.ts`・`lib/app/send-queue.ts`）。サーバーへは HTTP を挟まず、`data\send\` に 1 通 1 ファイル（`{ id, to, body, at }`。名前順が届ける順、書き込みは一時ファイル + rename）を置くだけ。届けるのはサーバーの見回り（`poll`。1.5 秒ごと）で、名前順に読んで消してから `<workspace-message from="外" agent="">` の囲みで渡す（消す前に届けると、途中で落ちたときに二重になる）。止まっている間に置かれたものは、次の起動の見回りで届く。宛先の定義がないもの・読めないファイルは、秘書に知らせて消す。送り主は「外」で、画面からの書き込み（ユーザー本人の言葉）としては届けない（承認にならない）。
- pid ファイルの番号は、コマンドラインが `hisho run`・`hisho supervise`（実体は `<bun> main.ts run`・`<bun> main.ts supervise`）のときだけ信じる（PC の再起動などで番号が使い回されていても、ほかのプロセスを止めない）。
- 見守り役は、会話の印・実行体が引き継がせる変数を外した環境で起こす（会話の中から `start` しても、会話のプロセスとして止められないように）。
- 見守り役は、タスクトレイにアイコンを出す（`lib/os/tray/tray.ts`。メニューの中身は `lib/os/tray/menu.ts`、systray2 に出す部分は `lib/os/tray/systray.ts`）。アイコンの右下の印で状態を出す：動作中（緑の ✓）・一時停止（灰の ‖）・起動中と起こし直し中（黄の …）・落ちた（赤の !）。絵は `lib/os/tray/icon.ts` が描いて `data\tray\` に置く（16〜32 の実寸で読めることを確かめた）。
  - メニュー（npm の `systray2`。トレイ用の実行ファイルを同梱。Windows・Mac・Linux とも同じ）：状態の行（押せない。稼働時間も）／エージェントごとの行（押せない。「● 秘書（作業中）」「◎ 裏で処理中」「◆ 返事待ち」「○ 待機中」「－ 休止」。裏の処理（待ち受け）があれば「（裏で処理中・1 件）」「（作業中・裏 2 件）」と件数を添える（説明は画面で見る）。並びは画面と同じで、秘書を名前で上に固定し、区切りのあとに残りを最後に会話が動いた時刻の新しい順。10 秒ごとに `/api/sessions` から読み直す。止まっている間は全員「休止」）／画面を開く・ログを開く（文字のファイルとして：Windows はメモ帳、Mac は `open -t`、Linux は `xdg-open`）・ワークスペースのフォルダを開く／一時停止・再開・起こし直す・終了。一時停止・起こし直す・終了は、`stop`・`restart` と同じく頼みのファイルを置くだけ。止まっている間は、画面を開くものは押せない。
  - systray2 は作ったあとに項目を足せないので、エージェントの行は固定の 2 つと残りの 40 の枠を作っておき、使わない枠は隠す。アイコンは状態が変わったら差し替える（Windows は .ico、Mac・Linux は PNG）。
  - Mac・Linux は試していない。10 秒で起きない（画面やトレイの部品がないなど）ときは諦める。
  - どこでも、トレイを出せない・落ちたときも、サーバーの見守りは続ける。
- 入口は `engine\main.ts`（`hisho`）。`start`・`stop`・`status` では、サーバー本体（`lib\boot\server.ts`）を読み込まない。
- 定義・設定が変わったら、手すきになったときに、裏の処理（常駐の見張りなど）があっても閉じて起こし直し、「裏で動かしていた処理は止まった。要るなら張り直す」を届ける（届けないと、常駐するエージェントがいつまでも前の設定のまま動く）。

## 6. 秘書の机（チャット・仕事の図）

置き場所は `agents\secretary\desk\`。机は 2 つ：**チャット**（秘書とユーザーの 1 本の会話）と、**仕事の図**（ノードの木。ユーザーの番と秘書の作業を 1 つの図に置く）。規則は `engine/lib/core/desk.ts`、型と検査は `desk-types.ts`・`node-types.ts`、ノードの変更は `node-edit.ts`、道具と画面に出す形は `desk-view.ts`・`tools.ts`、回答は `answer.ts`。書くのはサーバーだけ（秘書は道具で、ユーザーは画面から）。

### 外への送信

送信はエンジンの機能ではなく、文面の決まりで動く。承認と道具の決まりは `base/common/AGENTS.md` の「承認と外向きの操作」、秘書の手順は `base/common/secretary.md` の「外へ送るもの」にある。承認は `decide` のカードで取り（`html` の `<blockquote>` に文面の全文を載せ、送り先を添える。改行は `<br>`）、送るのは秘書の側で、道具が無ければ作ってつなぐ。保存庫（受信機）は読むだけで、送信には使わない。

### 仕事の図（`todo.json`、`version: 4`）

- ノードは 1 種類。`in`（親）と `after`（何の後か。親にも書ける）で木と順番を持つ。いちばん上が PJ に当たり、PJ のないものは「未整理」にまとまる。子を持つものが親（箱）。
- 葉の `kind`：`decide`（決める）・`check`（確かめる）・`hand`（手を動かす）・`teach`（教える）はユーザーの番、`ai` は AI の作業、`wait` は返事待ちと、外の人や別の仕組みが進めている作業（`who` に相手・担当の名前が必須。`due` は次に様子を確かめる日）。葉には `priority`（0〜100 の整数）が必須。兄弟の順は `todo.json` のノードの配列の順で、一覧と図はこの順に並ぶ（図の同じ列の上下は、ELK の `semiInteractive` に順を渡して保つ。`public/js/views/flow-layout.js`）。担当（`who`）は図の箱に札で出し、親の箱には済んでいない葉の担当を並べる。ユーザーの葉は、自分か祖先に `quote`（元の言葉）か `link`（元の場所）が要る。
- 状態は保存せず、ノードと回答から毎回計算する（`public/js/flow-logic.js` の `model`。検査の `checkNodes` も同じ）。
- `decide` の葉は、問いのカード（`card`）がそろうまでユーザーの番にならない。カードは `{ html, options: [{value,label,desc}], recommend, fields }`（`node-types.ts`）。`html` は説明（自由な HTML。問いの要素 `desc-action` を 1 つ持つ）、`recommend` はおすすめの案の `value`。`decide` は `html`・`options`・`recommend` が必須。
- 問いのカードは、確認メモではなく、経緯を知らないユーザーが 1 枚で全体像・前後の違い・影響をつかめる説明ページにする。構成・流れ・前後の比較・違い・影響が関わる判断は図解か動画で見せ、比較表で代えない。これは指示（`base/common/secretary.md` の「問いのカード」）で求め、機械の検査にはしない（分かりやすいかは HTML の形から判定できない）。書き手は指示の見本の水準を真似るので、見本はスタイル・前提・図・比較表を揃える。
- 前の形のカード（固定の欄と `materials`）は、机を読むときに中身を失わず `html` に移す（`lib/core/card-upgrade.ts`）。前の形の入力は、今の形を案内して断る。
- 変更は `node_edit`（道具）と画面の操作だけ。操作 `add`（`ref` で同じ呼び出しの中の仮の名前を付けられる）・`set`（渡した欄だけ変える。空文字で消す）・`done`・`drop`・`reopen`・`reask`（もう一度聞く）・`move`（並び替えと親の移動。`in` は移す先の親、`before` はその直前に置く兄弟）を順に全部当ててから、1 回だけ検査する。`set`・`done`・`drop`・`move` は `ids` でまとめて指せる。通るか、何も保存しないか（`node-edit.ts` の `editNodes`）。
- ID は新しいものが `n1`…。前の版から移したものは `t12`・`s3` のまま。変化の記録は `changes.jsonl`（追記のみ。`audience`：`human`＝ユーザー向け、`agent`＝秘書の作業）。

### チャット（`chat.jsonl`、追記のみ）

- 1 行 1 件：メッセージ（`msg`）と付け先の置き直し（`tag`）。ユーザーの送信は `nonce` で重複を捨てる。
- メッセージの付け先 `todos`（ノードの ID。多対多）は、秘書が付ける（`chat_post` の `todos`・`chat_tag`）ほか、`node_edit` の `add`・`set` で `link` にメッセージ（`m12`・`#/chat/m12`）を書くとサーバーがそのノードを足す（`desk.ts` の `edit`。今の付け先は残し、重ねず、ないメッセージは飛ばす）。`chat_tag` は 1 通の置き換え、または `to` までの範囲への追加。範囲に外のメッセージがあれば 1 通も書かず断る。
- ユーザーの送信が持つもの：付け先 `todo`（ノード。ないものは断る）、送り元の欄 `quoteTodo`（画面の札。秘書の道具からは付かない）、引用 `replyTo`（元のメッセージ。ないときは断り、何も保存しない）。
- 秘書の返事の案 `suggestions`（0〜3 件）は、画面でボタンになり、押すとその文がそのメッセージへの引用として送られる。使うのは選択を求めない返信の案だけで、選んでもらうときはノードの問いのカードで出す。
- 秘書へ届く形（`core/chat-notice.ts`）：本文、空行、`ID:m156`、あるときだけ `Quote: m111`・`To-dos: n12`。カードの回答では、ノードを AI 作業中に変えたことと、チャットで返事が要らないことを書く。返事の書き方のような毎回同じ説明は添えない（`base/common/` の指示にある）。
- `chat_read`・`node_list`・`node_read` は 1 回 8,000 字まで。続きは `before`／`after`／`from`／`offset` で読む（返り値は会話に残るので、大きくしない）。
- 既読は `chat-read.json` の位置 1 つ（全端末で共通。進むだけ）。

### 頼み（`request`）と元の言葉

- 秘書が人に仕事を頼む `request` は、`to`・`message`・`node`（その仕事のノード）・`quote`（元の言葉。言い換えずに引く）・`link`（元の場所。メッセージは `m12`、過去のチケットは `k27`、ほかは URL かファイルのパス）を取る。`quote`・`link` は空なら断る。`link` がメッセージかチケットなら、`quote` がそのユーザーの書き込みにそのまま入っていることを確かめる（空白・改行の違いは見ない。短い引用は全文のときだけ通す）。
- 届けるときは `<workspace-message>` の囲みに、サーバーが「元の言葉（サーバーが添えた）」の段を足す（`desk-view.ts` の `requestText`）。`send` は返事・知らせ用で、この検査はない。

### 業務中・業務外（`lib/app/work.ts`）

- 控えは時計の家の `work.json`（無い・読めないときは業務中）。業務外の間は、秘書の机からの通知を止める（チャットに `urgent: true` を付けたものは届く）。止めるのは通知だけで、書き込みは止めない。
- 切り替えは 2 通り：ユーザーが画面の札を押す（サーバーが秘書に知らせる）、または秘書の `work_set`（1 通の知らせを送る）。

### 前の版からの移し（version 1〜3 → 4）

- 起動時に 1 回だけ。控え（`todo.json.bak-v<前の版>-to-v4-<時刻>`）→ 済んだ TODO・作業を `done-v3.json` へ → version 4 で保存、の順。途中で落ちても次の起動でやり直せる。移せなければ読み取り専用で起動する。
- TODO と作業はノードになる（ID はそのまま）。移したものは、前の版の区分・段・期限・優先度の値を、読み替えて引き継ぐ（`desk-migrate.ts` の `nodesFromOld`・`normalizeTodos`）。
- `todo.json` が version 4 より新しいときは、移さず・書き換えず、読み取り専用で起動する（秘書へ知らせる）。
- 過去のチケット（`tickets\`）は読むだけ（`ticket_list`・`ticket_read`）。

### リマインド（`lib/remind/`）と、秘書の見直し

リマインドはエンジンが持つ。表は時計の家（1 章）の `reminders.json`・`offdays.json`（祝日は `lib/remind/holidays.json`）。書くのはサーバーだけで、鍵は無い。道具は `remind_add|list|rm`（全員。宛先 `to` を省くと自分。秘書以外は自分宛てだけ足せ・見られ・消せる）と `offday_add|list|rm`（秘書だけ）。書く前に全項目を確かめ、不正なら何も保存せず理由を返す。待つ・間隔の合図も、自分宛てのリマインドで受ける。

- **見回り**（`lib/remind/patrol.ts`）：サーバーが 1 分ごとに表を読み、時刻の来たものを宛先ごとに 1 通にまとめて会話へ届ける（1 行目「リマインド <時刻>」、次から「r3（11/17 8:05）：文」を 1 件 1 行。秘書宛てには最後に業務中・業務外の状態）。届けは控えに入れない配送（`volatile`）で、取り込まれたら（ok）表を読み直し、ID と `at` が渡したときと同じものにだけ「鳴った」を書く（ng・落ちたときは書かず、次の見回りで出し直す）。渡し中の ID は覚えて、次の分で重ねない。書けなかったときは覚えて書き直し、その間は出し直さない。鳴ったものは 7 日で掃除する。起こす（見回りを始める）のは、古いサーバーが止まったあと。
- **間隔の規則**（`平日 08:00-20:00 30 分ごと` など）は、時計の区切りでまとめて出す：日本時間の平日 9〜18 時は分が 15 の倍数のとき、それ以外は 0 分のとき。前回の時刻は持たない。
- **くり返し**（`every`。日本時間・24 時間表記）：`平日 09:00`・`休日 10:00`・`毎日 09:00`・`毎週 月水金 09:30`・`毎月 末 17:00`・`毎月 15 09:00`・時間帯の間隔 `平日 08:00-20:00 30 分ごと`・`休日 120 分ごと`。書き方から外れたものは理由を返して断る。休日は、土日・年末年始・祝日・ユーザーの休み。平日・休日は、鳴る時刻の日（日本時間）で決める。このため `平日 08:00-20:00 30 分ごと` と `平日 20:00-08:00 120 分ごと`・`休日 120 分ごと` の和は、祝日・休みを含む 3 週間で、1 分刻みに抜けも重なりもない（試験で全分を照らす）。
  - 次の回は、規則から今の休みで数え直す（休みを足した・取り消したにも追いつく）。鳴ったら ID はそのままで `at` を次の回へ進める。止まっていた間の回は 1 回だけ「（遅れて：…から 3 回分）」を添えて鳴らす。`remind_rm` で次の回からすべて止まる。
- **宛先がいない**：宛先のエージェントがいないリマインドは、秘書に知らせて消す。エージェントをしまうときも、その宛先の分を消す。
- **変化がなければ飛ばす**（`skipQuiet`。任意の欄で、あるときは `true` だけ＝既存欄の流儀と同じ）：新着（保存庫の、まだ秘書へ届けていない分＝`data/inbox.json` の位置の rowid と DB の最大 rowid の差）も、期限（机の開いているノードの、日本時間で今日までの期限）もない回は、その項目を届けずに「鳴った」にする（くり返しは次の回へ進む。書けなかったときは控えに置いて出直す）。同じ宛先に `skipQuiet` でない項目が混ざっていれば、そちらは届ける。1 回きりの項目には付けられない（`remind_add` が理由とともに断る。飛ばすと届かないまま消えるため）。保存庫を使っていない PC・DB が読めない・DB の印が違う（作り直された）ときは「分からない」ので飛ばさない（従来どおり鳴る）。秘書の見直しの表は A・F・B に付ける（C・D・E は時刻の決まった点検なので付けない）。
- **表が読めない**：知らない欄・形の違う項目が 1 件でもあれば、表全体を読めないものとして、何も鳴らさず・書かず、[異常]（`remind:table`。1 回だけ）を秘書へ届け、読めたら [直った]。道具は理由を返して何も書かない（黙って飛ばさない）。

秘書の見直しのリマインド（正本は見直しのスキル `hisho-secretary:checkups` の「リマインドの表」。秘書の定義の「見直しの時計」に従い、会話の始めに `remind_list` で規則と文の両方を表と照らし、無いものを `remind_add` の `every` で足す。突き合わせは規則と文だけを見るので、すでにある A・F・B に `skipQuiet` を付けるには、`remind_rm` して足し直す）。エンジンは既定のリマインドを置かず、文も書き換えない（新しく入れた人の秘書が、最初の会話で表から足す）。文は、鳴ったその場で効くよう 1 件ごとに手順を書く。ただし 30〜120 分ごとの A・F は鳴る回数が多く会話に積まれるので短く保ち、観点の中身は見直しのスキルに置く（スキルは 1 つの会話で 1 回読めばよい）。文は `remindAdd` が保存する形（空白を詰めた形。`normText`）のまま表に書き、試験で守る（ずれると突き合わせが毎回外れ、会話のたびに足し直す）。時刻・間隔は使用量に関わるので、利用者が `remind_rm` して足し直せる。止める・変えるときは `agents/secretary/agent.md` に「表の X は足さない」「X は〈規則〉にした」と書き、突き合わせは表より先にそれを見る：

| | 規則 | 文（見直しのスキルの表。中身の要点） |
|---|---|---|
| A | `平日 08:00-20:00 30 分ごと` | 見直しの時間：開いているノードから、秘書側で進められるものを 1 つ以上進めてから、`hisho audit` を動かし、ノードの全件を観点の順に 1 件ずつ見る（進められなかった回は、その理由を作業の memo に残す）。元の言葉と今の中身を照らす。この会話で見直しのスキルをまだ読んでいなければ、読んでから「見直しの時間」の節に沿って見る（観点の中身はスキル。業務の札は、時計の家の `work.json` の状態を、最後に画面を見た時刻・今の時刻・曜日・祝日と照らし、合わなければ `work_set` で切り替える） |
| F | `平日 20:00-08:00 120 分ごと` と `休日 120 分ごと`（2 件） | A と同じ文（夜と休日は間をあける） |
| C | `平日 12:00` と `平日 18:00`（2 件） | 昼と夕方の点検：エージェント・リマインドを 1 件ずつ点検し、作業フォルダを整理する（手順は文に全文） |
| D | `平日 07:00` | 仕組みとエージェントの動きの見直し（手順は文に全文） |
| E | `平日 09:00` | 朝の見直し（全体の流れと今の状況の照らしを含む。手順は文に全文） |
| B | `平日 08:00-20:00 60 分ごと` | 取りこぼしの確認（手順は文に全文。確かめ先はメモリ） |
A と F は時刻が重ならない（上の 3 週間の照らし）。同じ時刻に来たものは 1 通にまとまる。

リスク：**表の 1 件の誤りで、見直しが全部止まる**（厳しく読む代わりの弱さ。[異常] が秘書に届き、秘書は理由を仕組み係に送る。手で直すのは仕組み係）。サーバーが止まっていた間の分は、起動後の最初の見回りで 1 回だけ、遅れて鳴る。スリープ明けは、同じ文が 2 行並ぶことがある（見直しは 1 回でよい）。更新のあと、tools 欄の clock・chat-archive は黙って外れるが、利用者が定義の本文・書き足し・メモリに書いた `clock wait`・`chat-archive search` などの呼び方は動かなくなる（`remind_*`・`archive_search`・`archive_read` に書き換える。エンジンは本文を直さない）。

## 7. 画面

ユーザーが使うのはチャットと仕事（仕事の図）で、エージェントの会話は「様子を見る」もの。PWA の 1 枚の画面を、ハッシュ（`#/…`）で行き先を決めて描く（`public/js/app.js`・行き先の読み書きは `route.js`）。画面は `public/js/views/`（区分ごと）と、DOM を持たない計算（`*-logic.js`）に分かれ、サーバーは `public/` の中のファイルだけを配る。

| 行き先 | 画面 | 受け持ち |
|---|---|---|
| `#/chat`・`#/chat/m12` | チャット（`views/talk.js`） | 秘書とユーザーの 1 本。新しい 50 件を送り、上へ読み足す（`chatRange`）。付いたノードは左の帯と見出しに出し、押すと仕事の詳細へ。既読の位置は `chatRead` で送る。書く欄は下に固定（画像も添えられる）。読み取り専用のときは書く欄を止める |
| `#/flow` | 仕事の全体の流れ（`views/flow.js`） | 左から右へ流れる図。いちばん上の箱が PJ。箱は開け閉めでき、配置は ELK（`public/vendor`）に任せる。ノードを選ぶと詳細を開く。「済んだ流れを隠す」（既定オン。この端末に覚える）は、済みで `after` の鎖の前後にも未完了がないノードを図から外す（`flow-logic.js` の `settled`）。拡大縮小はボタン・ピンチ・Ctrl+スクロール |
| `#/yours` | あなたの番（同 `flow.js`） | ユーザーの番のノードの一覧。開いた直後は何も選ばない |
| `#/agents`・`#/agents/<名前>` | エージェント（`views/agents.js`・`views/chat.js`） | 一覧は PJ ごとに畳む。会話は長いと区切って読む。秘書の会話には入力欄を出さず、チャットへ案内する |
| `#/retired/<名前>` | しまったもの（`views/retired.js`） | 読むだけ。戻すのは秘書 |
| `#/settings` | 設定（`views/settings.js`） | 画面の明るさ・Enter で送るか・帯をまとめて開け閉めするキー。端末ごとの項目は `localStorage`（`ws.*`）にだけ置き、サーバーには送らない |
| `…?node=<ID>` | ノードの詳細（`views/node-pane.js`。中身は `views/flow-side.js`） | どの行き先の URL にも足せて、その画面の上に開く。仕事では右の欄として画面を寄せ、ほかの画面では上に重ねる（860px 以下は下からのシート） |
| `#/flow?changes`・`…?changes=<ID>` | 履歴のパネル（`views/flow-changes.js`） | 右に開く（860px 以下は全面）。変化の記録を日ごとに、題名・優先度・重さ・期限の前後と一緒に出す。`changes=<ID>` はそのノードだけに絞る。`agent` 向けの記録と、前の版のユーザーの発言の写しは出さない |
| `#/flow/<ID>`・`#/yours/<ID>`・`#/todo/<ID>`・`#/tasks/<ID>`・`#/changes` | 前の書き方 | 本文・通知・ブックマークに残るもので、`route.js` が今の形に読み替える |

- **ノードの詳細**（`views/flow-side.js`）：ノードの概要（説明と、下に固定した回答欄）と、そのノードの会話。一覧（`snapshot`）にカードはないので、開いたときに詳細を取る。回答欄の値と開け閉めはノードごとに持ち、机の更新では消さない。回答欄ははじめ閉じていて、おすすめと「回答する」だけを出す。開くと上に伸び（画面の 7 割まで。中で送る）、その分だけ説明の見える高さが減る（重ねないので末尾が隠れない）。仕事の「全体の流れ」の上のほかでは「流れで見る」を出し、図のそのノードへ移って強調する（図にないノードには出さない）。
- **回答**：あなたの番の葉に回答欄を出す。`decide` は問いのカードがそろってから。`check`・`hand`・`teach` は、カードがなくても種類ごとの欄を出す（`public/js/flow-form.js`）。送ると `answer.ts` の `readAnswer` が、どのノードの・どの版（`rev`）の問いへの回答かを確かめる。回答があると、その葉の状態は「回答済み」（`answered`）になり、画面では AI作業中になる。秘書に届く通知にも、人待ちから AI 作業中に変えたことを書く（`chat-notice.ts`）。回答の文はチャットに残るものと秘書に届くものが同じで、元のノードへのリンク（`#/flow/<ID>`）、問い、欄ごとの候補（`●`＝選んだ、`○`＝ほか）、自由記入を、空行で区切って並べる。本文の中の画面内リンクで押せるのは、この形だけ（`public/js/md-link-logic.js` の `isNodeHref`）。引用の頭と検索の抜粋は、リンクを文字だけにして出す（`unlink`）。
- **計算**：状態（今どの番か・進み具合）は、`flow-logic.js` の `model` が `snapshot` の `nodes` と `answers` から毎回出す。サーバーは状態を保存しない。
- **通知**：鳴らすのは、秘書がチャットに書いたときと、ノードが新しくユーザーの番になったとき・番の間に回答欄、問いや案の文、期限が変わったとき（「あなたの番」。机の保存 1 回で 1 通）。どちらも業務外は `urgent` のものだけ。
- **業務中・業務外**：スマホは見出しの右端の札（印だけ：業務中は太陽、業務外は月。title・aria-label は「業務中・通知オン（押すとオフ）」など）、PC は左の列の下の行（印＋文字＋スイッチ）で切り替える。押すとその場で変わり、「通知をオンにしました」と出す。サーバーの一覧が 5 秒以内に同じ状態にならなければ元に戻して知らせる。
- 書く欄の文字は 16px（iPhone で拡大されないように）。Enter は改行、Ctrl+Enter（Mac は ⌘+Enter）か送るボタンで送る（設定の「Enter で送る」をオンにすると逆）。
- **画面の移り方と「戻る」**（`js/nav.js`。ブラウザーの履歴を触るのはここだけ）：
  - 場所（チャット・仕事・エージェントなど）を移ると履歴に積む。「全体の流れ」と「あなたの番」の切り替えは置き換える。下のタブの「仕事」は最後に見ていたほうを開く。
  - 詳細・履歴のパネル・ダイアログを開くのも積むので、「戻る」は上に重ねたものから 1 つずつ閉じる。詳細の中の番号をたどったときも積み、図や一覧で別のノードを選び直したときは置き換える。× は詳細を全部閉じる。
  - 読んでいた位置は、場所を開いた回ごとに控え、「戻る」で帰ると戻す。
  - URL から直接開いたときは、下の画面を敷いてからその上に重ねる。見出しの「戻る」は、アプリの中で移ってきていなければ親の画面へ移る。
  - ブラウザーの戻るボタンは、画面を一度も押していないページが自分で積んだ履歴を飛ばす（Chromium の [history manipulation intervention](https://chromium.googlesource.com/chromium/src/+/main/docs/history_manipulation_intervention.md)）。直接開いて何も押さずに戻ると、下の画面ではなく前のサイトへ出る。アプリ側では変えられない。
- **左の列**（PC。幅が 860px より広いとき）：上に［仕事］［チャット］、その下にエージェントの段（秘書を上に固定し、返事を待つものを次に、残りは最後に動いた順。48 時間動かないものは「古いもの」、しまったものは「しまったもの」に畳む）、下に使用量・業務中の行・「つながっている・設定」。幅は 240〜480px（既定 288px。右端のドラッグか ←→ で変え、ダブルクリックで戻す。この端末に覚える）。
- **下のタブ**（860px 以下）：［仕事］［チャット］［エージェント］。戻るのある画面（エージェントの会話・しまったもの・設定）では隠す（`body.detail`）。
- **使用量**：PC は左の列の下、スマホはエージェントの画面の下。使用量の専用の画面は無い。
- **エージェントの画面**（`#/agents`・`#/agents/<名前>`）：一覧は PJ（`agent.md` の `pj`。空は「PJ なし」で最後）ごとに畳む（既定は開く。この端末に覚える）。会話のメニューから、日時へ移動・名前を変える・PJ の付け替え・要約（手動のコンパクション）・会話の作り直し（確かめが出る）・中断（動いている間だけ）。秘書の会話には入力欄を出さず、チャットへ案内する。許可のカードが出ていれば、どの画面の見出しにも出す。
- **設定の残り**（`#/settings`。上の表の項目のほか）：全エージェントの停止・再開（サーバーは止めない。止めている間は届けを待ちに置く）、実行体の操作の自動許可（既定オン。オフにすると、危険・編集のたびに許可のカードを出す）、この端末の通知（iPhone・iPad はホーム画面に追加してから）、実行体ごとの能力の差（`caps`）、サーバーのつながりと版。画面の明るさは自動・ライト・ダーク（`theme-boot.js`。`ws.theme`）。
- **書く欄**（`js/composer.js`。チャットとエージェントの会話で共通）：画像はボタン・貼り付け・ドラッグで添える（大きいものは縮める）。書きかけは行き先ごとに控える（`draft.<行き先>`）。
- **ダイアログ**（会話の検索・ファイル表示・画像の拡大）：背景を押すか Esc、「戻る」で閉じる（開くのは `nav.js` の `openModal`、背景の押下は `dlg-nav.js`）。Esc は、ダイアログが開いていなければ、出ているメニューを閉じる。変換中の Esc では閉じない。
- **キー**：⌘+,（Ctrl+,）で設定を開く（入力欄に打っている間は効かせない）。詳細が開いていれば Esc で閉じる（入力欄に打っている間は閉じない）。
- **チャットの帯**：仕事（TODO）ごとに、関係するメッセージを左の帯で束ね、日ごとに見出しを置く。帯は 1 本ずつ畳め（この端末の `fold` の `band:<ID>`、既定は開く）、畳んだ範囲のメッセージは画面から隠す。⌥B（設定で変えられる）で全部まとめて開け閉めする。既読の位置は全端末で 1 つ（`chatRead`）。
- **ID**：仕事のノードは `n12`（前の版から移ったものは `t12`・`s3` のまま）、メッセージは `m12`、リマインドは `r3`。本文の中の `t12`・`m12`・`s3`・`k27` は押すと開く（`ref-scan.js`・`refs.js`）。`#s3` のような `#` 付きは拾わない（GitHub の番号と紛れるため）。
- **日付**：期限は曜日を付けて出す（11/12（木）。今年でなければ年も。`util.js`）。
- 待ち受けは 127.0.0.1 だけ。受けるのは、Host が `127.0.0.1`・`localhost`（この PC）か、`data\config.json` の `allowHosts`（許可するホスト名）に書いたもので、Origin が Host と同じもの。合言葉は使わない。
- 文中のファイルのパス・リンク（`public/js/md.js`。本文のどこがパスかと、押した先の決め方は `public/js/md-link-logic.js` の `FILE_RE`・`shownInDialog`）：画像（png・jpg・webp・gif）と文字のファイル（md・txt・csv・json・ts・py など）は画面のファイル表示で開き、それ以外（Office・PDF・zip などと、知らない拡張子）は既定のアプリで開く（`lib/web/openfile.ts`。開けなかったときだけ toast で知らせる）。地の文に書かれた画像のパスは、その場に小さな絵として出す（押すと画面のファイル表示で大きく開く。`![…](パス)` は元から絵で、こちらは全幅のまま）。本文はチャットも 仕事の詳細（本文・メモ・関連メッセージ）も `mdDiv` を通り、カードの説明（HTML）は `views/card-desc.js` が描き、ファイルのパスとリンクの行き先は同じ `localPath`（`js/path.js`）と `openLink` で決める
- 画面でファイルを開く（`GET /api/file?p=<パス>`。実装は `lib/core/fileview.ts` と `lib/web/http.ts`、画面側は `public/js/path.js`・`md.js`）：開けるのは、この PC のどこのファイルでもよい（ワークスペースの外も。画面は、この PC の中（localhost）で使う前提）。文字のファイルは 2MB まで・NUL を含まないもの、画像は 10MB まで。相対パスはワークスペースから解き、`..` で外へ出てもよい。返す `rel` は、中なら相対、外なら実体のパスを `/` 区切りにした `C:/…`（画面は題名と、md の中の相対リンクの起点に使う。起点が `C:/…` のときは、ドライブの根を越える `..` を捨てる）。しまったエージェントへの読み替え（`moved`）は、ワークスペースの中のパスにだけ効く。
  - `.html`・`.htm` は、ダイアログの中で HTML として描く（コードとしては出さない）。サニタイズはせず、`GET /api/view/<パス>`（`lib/web/http.ts`。種類と範囲の判定は `lib/core/fileview.ts` の `viewAsset`）から元の形のまま配る。パスの形にするのは、HTML 内の相対パス（画像・CSS）を隣のファイルとして解決させるため。この受け口が返すのは `.html`・`.htm`・`.css`・画像・フォント（woff・woff2・ttf・otf）だけで、ほかと範囲外・秘密のパスは 404。画面（`md.js` の `htmlFrame`）は `sandbox="allow-same-origin"` の iframe（`allow-scripts` なし）で描く。HTML と CSS の応答にはこの受け口だけの CSP（`sandbox allow-same-origin; default-src 'none'; …; frame-ancestors 'self'`。`script-src` なし）を付ける。共通の `SECURITY_HEADERS` は `frame-ancestors 'none'` で iframe に入れられないので使わず、`nosniff`・`no-referrer`・`no-store` だけ引き継ぐ。`fromOwnPage` は緩めない。iframe の中のリンクは、読み込み後に `rewriteFrameLinks` で書き換える：http・https は別タブ（`target=_blank`・`rel="noopener noreferrer"`）、ファイルは `openLink`、ほかは中で移らせない。試験は `engine/test/file-view-frame.test.ts`。
  - 断る（実装した順）：fs に触る前に、NUL を含むパス・UNC・デバイスのパス（`\\h\s`・`//h/s`・`/\h\s`・`\\?\…`・`\\.\…`。ほかの PC へ SMB で取りにいき、資格情報が流れるのを防ぐ。返事は「ネットワーク上のファイルは画面では開けない」。デバイスのパスは今までの断り）・ドライブからの相対（`C:foo`）・ADS（ドライブの `:` より後ろに `:` があるもの。`x.pem::$DATA`）・Windows 以外の `/proc`・`/sys`・`/dev`（段の根にあるもの。環境変数や鍵が読め、読むと止まる）を断る。次に、秘密の置き場所の判定を、解いただけのパス（`moved` の後）にかける（fs の前）。次に、`realpath`（ネイティブ）で実体を求め、失敗したら読まない。実体が UNC（割り当てたネットワークドライブ）・`/proc` などなら断る。最後に、秘密の判定を実体のパスにかける（ジャンクション・シンボリックリンク越しの読み取りを防ぐ）。中か外かは `relative` で決める（前方一致にしない。`claude-workspace-archive` は `claude-workspace` の外）。外のパスの `rel` は実体のパス。stat・読み込みは非同期（遅いドライブでサーバー全体が止まらないように）。画像は、実体がワークスペースの外なら（外を指すジャンクションを含む）`Cache-Control: no-store`、中なら `private, no-cache`（`imageHeaders`）。
  - 秘密の判定：パスを `\` で段に分け、小文字にして比べる（部分文字列では比べない。環境変数で開いた絶対パスにもしない。どのプロファイル・写しの場所でも効くように、段の並びで比べる）。段の並び（`.ssh`・`.aws`・`.azure`・`.kube`・`.docker\config.json`・`.codex\auth.json`・`.codex\sessions`・`.gemini`・`github-copilot`・`filezilla`・`.cargo\credentials`・`nuget\nuget.config`・`.m2\settings.xml`・`GitHub CLI`・`DevTunnels`・`Microsoft\Credentials`・ブラウザのプロファイル（`User Data`）・`.claude\ide` など）、段の頭の一致（`Packages\Microsoft.AAD.BrokerPlugin_…`）、ファイル名（`.env`・`.env.*`（`.env.example`・`.env.sample`・`.env.template` は通す）・`.npmrc`・`.netrc`・`.vault-token`・`rclone.conf`・`.claude.json*`・実行体の家（`.claude`・`.codex`）の `history.jsonl`・`id_rsa*`・`.` で始まる `*_history*`・`ConsoleHost_history.txt` など）、拡張子（ファイル名の最後が `pem`・`key`・`pfx`・`p12`・`kdbx` など。最後が `bak`・`old`・`orig`・`backup`・`tmp`・`copy` で、その 1 つ前が鍵の拡張子のもの（`x.pem.old`）も断る。`notes.key.md` は通す）。一覧はコードの定数（`lib/core/fileview.ts` の `SEQS` ほか）で、設定ファイルにはしない（入れ直しで直る）。断りの返事は「秘密のファイルなので、画面では開けない」（404）。試験は `engine/test/fileview.test.ts`（Windows では実物のジャンクション・8.3 名も通す）。
  - 防がないもの：一覧は置き場所の断りで、写し・改名・ハードリンクは防がない（秘密を別の名前の場所へ写されたら読める）。realpath から読むまでの間に差し替えられる競合も防がない。ローカルのリンクが UNC を指すと、realpath がそこへつなぎにいく（リンクを作るには権限が要る）。Windows 以外の秘密の置き場所（Mac のキーチェーンなど）は、一覧に入れていない。
  - 注意（ループバック）：`Host`・`Origin` で絞れるのはブラウザだけで、同じ PC のほかのユーザーや、ほかの処理は、ループバック（127.0.0.1）越しに、この画面を通じて PC のファイルが読める（Origin のない GET は通る）。この画面は、この PC の中だけで使う前提で、外に公開するのは、PC のファイルが読めるため、セキュリティのリスクが非常に大きい。

### 説明の HTML（カードの `html`。安全の決まりと部品）

説明は自由な HTML と CSS（`style` 要素・属性、SVG、画像、動画、表）で書く。許可リストは使わず、危ないものだけを禁じる（`public/js/card-safe.js`。script・`on*`・`javascript:`・外の読み込み・`@import`・`@font-face`・`@property`・`iframe`・`object`・`embed`・`form`・`meta`・`link`・`base` など）。サーバー（`lib/core/card-media.ts`）は理由を付けて断り、画面（`views/card-desc.js`）は解析した DOM から取り除いてから置く。CSP は緩めない。

- 画面は Shadow DOM に描くので、説明の CSS は画面に効かない。外側の枠（`.fl-desc`）が `contain: layout paint` で、`:host`・`position: fixed`・はみ出しを中に留める。部品は枠の幅の container query で組み替え、表と `pre` は中で横に送る。
- `data-option="<value>"` の要素は、選んでいる案（選ぶ前はおすすめ）が強調される。`desc-gantt` は日付を書くと画面が棒にし、案ごとのまとまりは 1 つだけ出す。
- ノードのメモ（`.desc`）は、これまでどおりサーバーの許可リスト（`lib/core/desc-html.ts`）を通す。
- **部品**（`style.css`。使うかは書く側の自由。メモ（`.desc`）で使える class は `desc-html.ts` の一覧のものだけ）。カードの書き方は `base/common/secretary.md` の「説明の HTML」：

| class | 用途 | 形（HTML） |
|---|---|---|
| `desc-action` | 次にすること（題名の行動と違うときだけ）。アクセントの縦線を伴う 1 行 | `<p class="desc-action">…</p>` |
| `desc-em` | 強調（`--accent`）。流れの今の段階、状態の札にも使う | `<span class="desc-em">…</span>` |
| `desc-note` | 注意（`--warn`） | `<span class="desc-note">…</span>` |
| `desc-ok` | 済み（`--ok`） | `<span class="desc-ok">…</span>` |
| `desc-muted` | 薄字（`--muted`） | `<span class="desc-muted">…</span>` |
| `desc-flow`・`desc-step` | 流れ。`desc-step` を横に並べ、間の → は CSS が描く。今の段階に `desc-em`、済んだ段階に `desc-muted` を付ける | `<div class="desc-flow"><span class="desc-step">…</span><span class="desc-step">…</span></div>` |
| `desc-time` | 時系列。左に線、項目ごとに点。日付（`desc-muted`）は左の列にそろう | `<ol class="desc-time"><li><span class="desc-muted">11/25</span> …</li></ol>` |
| `desc-say`・`desc-say-who` | 人の発言。本文より静かな面。話した人と文 | `<div class="desc-say"><span class="desc-say-who">秘書</span><p>…</p></div>` |
| `desc-grid`・`desc-card` | 資料の4案の見比べ。1ページ目の画像を 2×2 に並べ、画像の下に案の名前と1行の解釈。狭い画面では1列 | `<div class="desc-grid"><div class="desc-card"><img src="agents/secretary/work/…/案A/1.png" alt="案A 結論先出し"><b>A 結論先出し</b><span class="desc-muted">…</span></div>…</div>` |
| `desc-tag`（色の class と組にする） | 状態の札。ヘッダーに出ないことだけ、1〜2 個 | `<span class="desc-tag desc-ok">済み</span>` |
| `desc-link` | リンクのボタン。外（http と https）はブラウザの別のタブ。この PC の画像と文字のファイル（`.html`・`.csv` など）はダイアログで開く（`.html` は HTML として描き、`.csv` などは中身の文字。そのあと「アプリで開く」で OS のアプリ）。それ以外のファイルは OS のアプリで開く | `<a class="desc-link" href="https://…">ラベル</a>` |
| `desc-fig`・`desc-fill`・`desc-strong` | 図（`<svg>`）。線は文字の色、塗る図形は `desc-fill`、太い線は `desc-strong` | `<svg class="desc-fig" viewBox="…"><path d="…" /></svg>` |
| `desc-num`・`desc-callout`（カードだけ） | 大きな数字と、囲み | `<div class="desc-callout"><span class="desc-num">12</span> 件</div>` |
| `desc-gantt`（カードだけ） | 日程。`data-from`・`data-to`・`data-mark`、行に `data-start`・`data-end` | `<div class="desc-gantt"><div data-start="2026-11-28" data-end="2026-12-03">先方の確認</div></div>` |

- **通すもの**：タグは `div`・`span`・`p`・`ul`・`ol`・`li`・`blockquote`（引用。コードブロックと同じく、右上に「コピー」のボタンが付く）・`b`・`strong`・`em`・`i`・`code`・`pre`・`br`・`hr`・表の系・`svg` と図形の系（`g`・`path`・`rect`・`circle`・`ellipse`・`line`・`polyline`・`polygon`・`text`・`tspan`・`defs`・`marker`）・`img`・`a`。属性は `class` と、svg の幾何（`d`・`points`・`x`・`y`・`width`・`height`・`viewBox`・`transform`・`marker-*`・`ref*` など）・線の太さ・破線・文字の寄せ（`text-anchor`）と、svg の中だけで通す marker の `id`、それに `img` の `src`・`alt` と `a` の `href`。`src` に書けるのはこの PC のファイルのパスだけで（ワークスペースからの相対 `agents/secretary/図.png` とドライブからの絶対 `C:/…`）、外を指すもの（`https:`・`//ホスト`・`\\ホスト`）は落とす。`href` は、それに加えて http と https の URL を通す（外への出口はこの 2 つだけ。`javascript:`・`data:`・`//ホスト`・`\\ホスト` は落とす）。判定は実体参照を解いた後の値で行い（`&#58;` は `:`、`&colon;` も同じ）、書き出すときに `&` を `&amp;` に直すので、判定した文字とブラウザが読む文字が一致する（`&colon;` で書いた `javascript:` も、解いた後のスキームで落ちる。URL のクエリの `&` は通る）。`src` は今までどおり `&` を含む値を丸ごと断る（名前に `&` を含むファイルは説明の画像に置けない）。`script`・`style`・`on` で始まる属性・`fill`・`stroke` は落とし、`script` と `style` は中身ごと落とす。知らないタグはタグだけ落として文字は残す。
- **説明の中の画像とリンク**：`img` の `src` は、この PC のファイルのパスを `/api/file?p=…` にする。`a`・`area` の `href` は、http と https の URL は別のタブ（`target="_blank"`・`rel="noopener noreferrer"`）で開き、この PC のファイルのパスは `href` を外して `.file-link` にして、押すと文中のパスと同じく開く（画像と文字のファイルは画面、Office・PDF などはアプリ）。メモは `js/md.js` の `md`（`localImages`・`linkAnchors`）、カードの説明は `js/views/card-desc.js`（行き先の判定は `js/card-view.js`）が行う。配信の口は増やさず、`/api/file` の断り（秘密の置き場所など）がそのまま効く。
- **移行**：タグを含む本文だけを HTML として描き、含まない古い本文（Markdown）は今までどおり Markdown として描く。サーバーが `bodyHtml`（サニタイズ済み）を添えたときだけ HTML になる。`snapshot` の `body` は、HTML のときは一覧の 1 行に出す文字（タグを落としたもの）になる。
- 変化の一覧は、本文の前後の差を出さない。本文の差はサーバーも画面に渡さない（記録 `changes.jsonl` には残る）。

### 判断カードの画像と動画（写しと配信）

- **写し**（`lib/core/card-media.ts`）：カードの `html` の `src`・`poster` にある画像と動画は、呼んだ時点の中身を `agents\secretary\desk\media\<sha256>.<拡張子>` に写し、参照を `/api/media/<名前>` にする。元のパスは残さないので、元を変えても消しても、判断のときに見たものが残る。写し済みの `/api/media/…` は、写しがあればそのまま通る。`img`・`video` には現物かイメージか（`data-shows`）が要る。
- 画像は png・jpg（jpeg）・webp・gif で 10MB まで、動画は mp4・webm で 50MB まで。SVG は PNG にして渡す。パスはワークスペースから解き（外も可）、読む前に「画面でファイルを開く」と同じ断り（秘密の置き場所・UNC・デバイス。リンクの実体も確かめる）を通す。1 つでも断れば、その呼び出しは何も保存しない。`report` の `decision` も同じ断りをかけるが、写さない（写すのは秘書の `node_edit`）。
- 写しは消さない。カードを直して指されなくなったものも残る。
- **配信**（`GET`・`HEAD /api/media/<名前>`。`lib/web/media.ts`）：ほかの `/api/` と同じ出どころの検査の内側。名前は 64 桁の 16 進と上の拡張子だけで、ほかは 404。`Range` は 1 つの範囲だけ読んで 206（中身に重ならなければ 416）、読めない指定と複数の範囲は全体を返す。

## 8. 自動起動

ログオンしたときに `hisho start --workspace <ワークスペース>` を動かす（PC の起動時ではない。サーバーはその人の実行体のログインで動くため）。`hisho init` が登録する（`--no-autostart` で省く）。実装は `engine/lib/os/autostart.ts`（OS を選ぶだけ）と `engine/lib/os/autostart/` の OS ごとのファイル（`win32.ts`・`darwin.ts`・`linux.ts`）。名前は `hisho-<ワークスペースのパスの要約値 8 桁>`（同じ PC に複数あっても重ならない）。

| OS | 登録先 | 備考 |
|---|---|---|
| Windows | タスク スケジューラの `\hisho\<名前>`。自分がログオンしたとき（20 秒待つ）に `conhost.exe --headless <家>\current\bin\bun.exe <家>\current\engine\main.ts start --workspace <ワークスペース>`（窓は出ない。版の写しの外から動かしているときは、動いている bun と `main.ts`）。自分の権限だけ・優先度は通常（4）・実行の上限なし・同時に 2 つは動かさない・電池でも動かす。前の版のショートカット（スタートアップフォルダの `.lnk`）は、登録・解除のときに消す | 管理者の権限は要らない。スタートアップのショートカットは、ログオンから起きるまで 60〜135 秒かかった（このタスクは 20 秒待つ）。`conhost --headless` は説明書にない引数（Windows 10 1809 以降） |
| Mac | `~/Library/LaunchAgents/com.<名前>.plist`（`RunAtLoad`・`AbandonProcessGroup`。PATH を控えて渡す） | 試していない |
| Linux | `~/.config/systemd/user/<名前>.service`（`oneshot`・`RemainAfterExit`。止めるときは `hisho stop`） | 試していない |

動かす命令は、版の写しから動いているときは `<家>\current` の下（版で変わらないパス。更新で `current` が向き直れば、登録し直さなくても次のログオンから新しい版で起きる。`self-cmd.ts` の `currentCommand`）。リポジトリから動かしているときは、今動いている bun と `engine\main.ts` の場所で、場所が変わったら `hisho init` を打ち直して登録し直す。`current` の先が見つからないとき（版のフォルダが消えた・壊れた）は、`hisho start` を 1 回打てば、写し直して直る。保存庫の収集役（受信機の親）は、サーバーの見回りが起こす（タスク スケジューラには登録しない）。
