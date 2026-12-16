# docs 全面刷新 作業計画（#347 / #348）

後続の執筆（子 issue）の土台にする作業用の 1 ファイルです。**最後の子で削除します。** この段では README・既存 docs の本文は変えていません。

照合した版：`package.json` の `version` 0.11.1（`5f6e4f7`）。根拠は各行のパスで、コマンド名・フラグ・既定値は `engine/` のコードで確かめたものだけを載せています。実機でしか分からないものは「未確認」と書きます。

---

## 1. 事実表

### 1.1 実行体（秘書・エージェントの会話を動かすもの）

| 事実 | 根拠 |
|---|---|
| 実行体は 3 つ：`claude-code`（`claude`）・`antigravity`（`agy`）・`codex`（`codex`）。Claude Code は唯一の必須ではない | `engine/lib/boot/executables.ts`（`ExecutableId`・`findExecutables`） |
| 既定の実行体（`runtime:` を書かないとき）は `claude-code` | `engine/lib/boot/executables.ts`（`DEFAULT_RUNTIME`） |
| 実行体は、エージェントごとに `agent.md` の `runtime:` で選ぶ。秘書は `hisho init` が書く | `engine/lib/boot/init.ts`（頭のコメント）、`engine/template/common/secretary/agent.md.tmpl` |
| `hisho init --runtime <実行体>` で指定。`--no-ask` で聞かない。指定が無いとき、使える実行体が 1 つならそれ、複数なら端末で番号で聞く。端末でなければ聞かず既定で進む | `engine/lib/boot/init.ts`（2〜3 行目・275 行付近・292 行の使い方文） |
| `--runtime` を渡すと「使える実行体」の判定を通さずそのまま書く | `engine/lib/boot/init.ts:43` |
| Claude Code 以外を選ぶと、ひな形の `model:`（Claude の名前）を消す（codex は `-m`、agy は `--model` にそのまま渡すため） | `engine/lib/boot/init.ts:121` 付近 |
| 場所を探す環境変数：`HISHO_CLAUDE`（`claude.exe` か `cli.js`）・`HISHO_CODEX`（`codex.exe` か `codex.js`）・`HISHO_AGY`（`agy`）。無ければ PATH | `engine/lib/adapters/claude-code/claude-path.ts:12`、`codex/codex-path.ts:9`、`antigravity/agy-path.ts:8` |
| 入れ方（コードが出す案内文）：Claude Code は `npm i -g @anthropic-ai/claude-code`、Codex は `npm install -g @openai/codex`、Antigravity は https://antigravity.google/docs/cli/ | 同上の `hint` |
| ログイン：3 つとも、各 CLI で 1 回サインインしておく（headless は保存済みの資格情報だけを使い、サインイン画面を出さない）。Claude Code は README が「`claude` を 1 回動かしてログイン」。Codex・agy は確認手順書が前提にしている。**3 つとも hisho のコードにはログイン処理が無い**（各 CLI の仕事） | `README.md:28`、`docs/codex-verification.md:36`、`docs/antigravity-verification.md:15`。agy 未ログイン時の画面表示：`docs/antigravity-verification.md:532` |
| `hisho status` は実行体ごとに `使える：<名前> <場所>` か `見つからない：<名前> <入れ方>` を 1 行ずつ出す。1 つも使えなければ `[異常]`。動いていれば終了コード 0 | `engine/lib/boot/executables.ts`（`executableLines`）、`engine/lib/boot/service.ts:278` |
| claude が無くても、ほかに使える実行体があり、claude を使うエージェントがいなければ `[異常]` は上げない | `engine/lib/boot/executables.ts`（`claudeNeeded`） |
| 道具・スキルの渡し方：Claude Code はプラグイン、antigravity・codex は ACP/MCP の口（`additionalDirectories`＋PATH、道具は MCP ブリッジ） | `engine/lib/app/tool-kits.ts:51-57`、`engine/lib/mcp/` |
| 自動メモリの置き場所を実行体に教える口があるのは Claude Code だけ（`.claude/settings.local.json` の `autoMemoryDirectory`）。codex・agy は何もしない | `engine/lib/boot/runtime-setup.ts` |
| ワークスペース入口の `CLAUDE.md` を置くのは、秘書が `claude-code` のときだけ。codex・agy には入口のファイルは無い。`engine/template/claude-code-win32/` は Windows の Claude Code のときだけ | `engine/template/`、`docs/design.md:58`、`docs/usage.md:80` |
| 共通の決まり：`.hisho/AGENTS.md`（`base/common/AGENTS.md`）と `.hisho/claude-code.md`（Claude Code 用の読み替え）を、起動のたびに書き直す | `engine/lib/boot/base.ts:16-17` |
| 画面の使用量欄：Claude Code は 5 時間と週間。ほかは、実行体が出す枠があればそれ | `docs/design.md:269` |
| Anthropic の規約への言及は Claude Code・Agent SDK だけ。Codex・agy の規約・料金は hisho は何も言っていない（書くなら各社の案内へのリンクだけ） | `README.md:67` |

### 1.2 コマンドとフラグ

| コマンド | 事実 | 根拠 |
|---|---|---|
| `hisho init [dir]` | フラグ：`--port <n>`（既定 8790）・`--no-autostart`・`--runtime <実行体>`・`--no-ask`・`--workspace <dir>`。ひな形は無いものだけ置く。打ち直すと新しいひな形との違いを知らせる | `engine/lib/boot/init.ts:2,289-292` |
| `hisho start` / `stop` / `restart` / `status` / `run` | `run` は前面（見守りなし。内部用）。`supervise` は内部。ワークスペースが無いと終了コード 2 | `engine/main.ts`（`SERVER_CMDS`）、`engine/lib/boot/service.ts` |
| `hisho send <宛先> [本文…]` | 本文を省くか `-` で標準入力。`data/send/` の待ち行列に置き、サーバーが 1.5 秒ごとに届ける | `engine/main.ts`、`engine/lib/boot/send-cmd.ts`、`docs/usage.md:22` |
| `hisho audit [机]` | TODO・チケットの点検。ワークスペースが無くても机を渡せば動く | `engine/main.ts`、`engine/tools/review/audit.ts` |
| `hisho archive <login｜image｜health｜supervise restart｜supervise stop>` | 保存庫の操作。設定のある PC だけ。ワークスペース不要。**`docs/usage.md` のコマンド表に無い** | `engine/main.ts`、`engine/lib/archive/lib/dispatch.ts` |
| `hisho update [--to <版>｜--source <tar.gz>]` | 入口 `install/hisho.cjs` が受ける。`--source` も `docs/usage.md` に無い | `engine/main.ts`、`install/hisho.cjs`、`install/update.cjs` |
| `hisho uninstall` | ワークスペース・データは消さない | `engine/main.ts`、`engine/lib/boot/uninstall.ts` |
| ワークスペースの決まり方 | `--workspace <dir>` → `HISHO_WORKSPACE` → `hisho init` が覚えた場所 | `engine/main.ts` 頭のコメント |
| そのほかの環境変数（利用者向けに意味があるもの） | `HISHO_SOURCE`（入れ役の取り先。古い版に戻す）・`HTTPS_PROXY`・`HISHO_NO_TRAY`・`CLOCK_HOME`・`CHAT_ARCHIVE_HOME`・`XDG_DATA_HOME`。`HISHO_UPDATE_*`・`HISHO_HANDOFF_WAIT_MS`・`HISHO_INSTALL_NO_MAIN`・`HISHO_AUTOSTART_DIR` は試験・内部用で利用者向けには載せない | `engine/lib/boot/*.ts`、`install/*`（`grep HISHO_`）、`docs/usage.md:73,140-141` |

### 1.3 既定ポートと待ち受け

| 事実 | 根拠 |
|---|---|
| 既定 8790。`data/config.json` の `port`。`hisho init --port` で書き、`--port` を `start/run` に渡すと一時的に変えられる | `engine/lib/boot/init.ts:259`、`engine/lib/app/config.ts:2`、`engine/lib/boot/service.ts:8` |
| 待ち受けは `127.0.0.1`。画面から PC のファイルが読めるので外に公開しない（許可ホスト名は `allowHosts`） | `README.md:59`、`engine/lib/boot/init.ts:260`、`docs/design.md`（7 章） |
| 画面の URL は `http://127.0.0.1:8790/` | `README.md:57` |

### 1.4 同梱スキル（10 本）

`base/claude-code/plugins/` を数えた結果。README の「10 つ」は現状と一致します。

| プラグイン | スキル | 根拠 |
|---|---|---|
| `hisho`（全員） | `deck-making`・`receivers`・`review-and-test`・`sources`・`writing`（5 本） | `base/claude-code/plugins/hisho/skills/` |
| `hisho-secretary`（秘書だけ） | `agents`・`checkups`・`knowledge`・`onboarding`・`scheduling`（5 本） | `base/claude-code/plugins/hisho-secretary/skills/` |

- 追加は `<ワークスペース>/skills-add/<プラグイン>/<スキル>/{before,after}.md`。起動のたびに `.hisho/plugins/` に合成する。`engine/lib/boot/skill-adds.ts`
- ディレクトリ名が `base/claude-code/` なのでスキルが Claude Code 専用に読めるが、codex・agy にも同じものが渡る（上の `toolRouteOf`）。新ページでは「実行体共通」と書く。**Codex・agy で実際にスキルが呼ばれるかは実機で未確認**（コードは渡している）。

### 1.5 道具（`tools/`）

| 道具 | 事実 | 根拠 |
|---|---|---|
| `github-watch` | コマンド `gh-watch`。コメント・承認・マージを裏で待ち、変化をエージェントに返す。`gh` が要る | `tools/github-watch/bin/gh-watch`、`tools/github-watch/skills/github-watch` |
| `render` | コマンド `render`。この PC の HTML を指定幅で撮って PNG にする（playwright-core） | `tools/render/bin/render`、`tools/render/skills/render`、`package.json` |
| 既定 | どちらも `default: true`。`agent.md` の `tools:` で選ぶ。`tools: []` なら無し。コマンドは会話の Bash の PATH にだけ入る | `package.json`（`hisho.tools`）、`engine/lib/app/tool-kits.ts`、`docs/usage.md:20,127` |
| 廃止 | `clock`・`chat-archive` はエンジンに組み込まれ、道具 `remind_*`・`offday_*`・`archive_search` になった。古い定義に書いてあっても黙って外れる | `engine/lib/app/tool-kits.ts`（`RETIRED`） |

### 1.6 保存庫（チャットの保存庫）と時計

| 事実 | 根拠 |
|---|---|
| 読む先の新着を PC の DB に貯め、サーバーが 1 分ごとに見て秘書に知らせる。読むだけ（送信・リアクション・既読は付けない）。本文は外に送らない | `README.md:96-97`、`engine/lib/archive/README.md` |
| 同梱の部品の見本は `github`（`gh` の通知）と `websocket`。Teams・Slack などは `receivers/adapters/<名前>/index.ts` に自分で置く。同名ならワークスペースが勝つ | `engine/lib/archive/adapters/`、`docs/usage.md:149-150` |
| 場所：`<家>/chat-archive/`（`CHAT_ARCHIVE_HOME` で変更）。Mac・Linux は実機未確認 | `docs/usage.md:141` |
| 操作は `hisho archive <名前>`、検索はツール `archive_search`。詳細・異常の手順は `engine/lib/archive/README.md`（保存庫の自前の README。移動しない） | `engine/lib/archive/README.md` |
| リマインド（`remind_*`）・休みの日（`offday_*`）はエンジンが持つ。表は `<家>/clock/`（`CLOCK_HOME`） | `docs/usage.md:140`、`engine/lib/remind/` |
| 「家」：Windows `%LOCALAPPDATA%\hisho`、ほか `$XDG_DATA_HOME/hisho` か `~/.local/share/hisho`。中身：`config.json`・`versions/`・`current`・`update.lock`・`bad-versions.json`・`clock/`・`chat-archive/`。入口は `~/.local/bin/hisho` | `docs/usage.md:134-143`、`docs/design.md:39-51` |
| ワークスペースの `data/`：エンジンの記録（`config.json`・`server.log`・`agents.paused`・`release.json`・`template-base/`・`send/`） | `docs/usage.md`、`engine/lib/app/paths.ts` |

### 1.7 導入・更新・外す

| 事実 | 根拠 |
|---|---|
| 入れ役：Windows `irm https://github.com/yuma-seno/hisho/releases/latest/download/install.ps1 \| iex`、Mac・Linux `curl -fsSL …/install.sh \| sh`。exe は無い | `install/install.ps1`、`install/install.sh`、`README.md:36-46` |
| 入れ役が bun を取る。hisho の導入に node・npm・git は要らない。ただし Claude Code・Codex を npm で入れるには node が要る（agy は別の入れ方） | `README.md:48`、実行体の `hint` |
| ディスク：版の写し 1 つ約 175MB、2 つまで残して約 350MB | `README.md:66`（この数字は今回、実測していない。執筆時にもう一度確かめるか、「数百 MB」に落とす） |
| 1 日 1 回 Release を確かめ、新版は秘書が聞いてから `hisho update --to <版>`。聞かずには更新しない。切り替えは手すきを待って最長 30 分。悪い版は `bad-versions.json` に控える | `docs/usage.md:51-63`、`engine/lib/boot/update-watch.ts` |
| 自動起動：ログオン時（PC の起動時ではない）。Windows はタスク スケジューラ、Mac は LaunchAgent、Linux は systemd user。Mac・Linux は「試していない」 | `docs/design.md:317-327`、`engine/lib/os/autostart/` |
| タスクトレイ：Windows・Mac（設計では Linux も）。`HISHO_NO_TRAY` で止められる | `engine/lib/os/tray/`、`engine/lib/boot/service.ts:11` |
| OS：確認済みは Windows。Linux は入れて動くところまで容器で、Mac は未確認 | `README.md:34` |

### 1.8 現行画面 3 枚（`docs/images/`）

| ファイル | 内容（README の alt） | 大きさ |
|---|---|---|
| `screen-chat.png` | 秘書とのチャット（中央）。左の列に TODO・エージェント・使用量・業務中の札 | 2560×1800 |
| `screen-todo.png` | TODO の一覧 | 2560×1800 |
| `screen-agents.png` | エージェントの一覧 | 2560×1800 |

見本のワークスペース（経費精算・採用・契約更新）で撮ったもの。最新の画面と一致するかは**未確認**（画像の中身をこの段では見比べていない。執筆の子で `engine/public/` の現行画面と見比べ、ずれていれば撮り直す）。README の `width` 指定（760／49%）で表示している。

---

## 2. 「Claude Code 前提」と現状が矛盾する箇所（一覧）

コードは 3 実行体を選べる（上 1.1）。次は、断定・片寄りが残っている箇所です。

| # | 場所 | 今の記述 | 現状 | 直し方（新体系） |
|---|---|---|---|---|
| 1 | `README.md:5` | バッジ「前提 Claude Code」 | 前提ではない | バッジを「実行体 Claude Code・Codex・Antigravity」に |
| 2 | `README.md:11` | 「Claude Code を前提にしたアプリです。…`claude` を使います」 | 3 つから選ぶ。`claude` だけでなく `codex`・`agy` を PATH から使う | 冒頭で 3 実行体を並べ、「どれか 1 つあれば動く」と書く |
| 3 | `README.md:28-32` | 「先に Claude Code を入れ、ログイン」 | Codex だけでも `hisho init` まで進める | 3 ステップ導入の 1 つ目を「実行体を 1 つ入れてログイン」にし、表で 3 つ並べる |
| 4 | `README.md:48` | 「Claude Code を npm で入れるには node が要る」 | Claude Code・Codex は npm（node が要る）。agy は npm ではない | 実行体ごとの入れ方の表へ移す |
| 5 | `README.md:57` | 「Claude Code でこのワークスペースを一度『信頼』」 | Claude Code を選んだときだけの話 | 実行体ごとの注意へ移す（Claude Code のみ）。agy の trust は hisho が `trustedWorkspaces` を書く（`docs/design.md:137` 付近）ので手作業は不要。codex は未確認 |
| 6 | `README.md:67` | 規約は Claude Code・Agent SDK だけ | Codex・agy を使う人には別の規約 | 3 つの規約リンクを実行体のページへ |
| 7 | `README.md:75,77` | ワークスペース図が `CLAUDE.md`・`.claude\` を常にあるように描く | `CLAUDE.md` は秘書が `claude-code` のときだけ。`.claude\` の共通設定も Claude Code 用 | 図に「Claude Code のとき」の注記を付ける |
| 8 | `docs/usage.md:34-36` | 節名「Claude Code が見つからないとき」、本文は `claude` の話から始まる | `hisho status` は 3 実行体を判定する。`HISHO_CODEX`・`HISHO_AGY` は 2 段落目に追記されているだけ | 「実行体が見つからないとき」として 1 節にまとめ、実行体の選び方のページへ |
| 9 | `docs/usage.md:40-47` | Microsoft 365 は「Claude の設定のコネクタ」 | Claude Code（claude.ai コネクタ）だけの手段 | 実行体のページ（Claude Code の節）かカスタマイズへ。ほかの実行体は使えない旨を明記（コード上、`mcp__claude_ai_Microsoft_365__` は Claude 側の名前） |
| 10 | `docs/usage.md:80` | 「`CLAUDE.md`…ほかの実行体の入口のファイルは今はありません」 | 正確（現状と合う）。ただし README 側にはこの注記が無い | カスタマイズのページに残し、README は触れない |
| 11 | `docs/design.md:14-15,35,36,107-111` | ワークスペース・設定の表が Claude Code の読み方だけ | codex・agy の読み方（`.hisho/AGENTS.md` を渡すか）は章が別（124 行〜） | 開発者向けの設計で実行体ごとに章を分ける。「仕組み」ページは実行体非依存で書く |
| 12 | `docs/design.md:127` | 道具は「Claude Code は plugin、この 2 つは MCP ブリッジ」 | `engine/lib/app/tool-kits.ts:51` のコメントは「antigravity・codex は additionalDirectories＋PATH」と書く。道具（`ToolDef`）は MCP ブリッジ、`tools/`（コマンド＋スキル）は additionalDirectories、と**別の口の話が混ざっている可能性**。**要確認**（執筆の子で `lib/mcp/`・`tool-kits.ts` を読んで確定） | |
| 13 | `docs/design.md:164,173,188,319` | 「Claude Code のプロセス番号」「その人の Claude Code のログインで動く」ほか | 実行体の名前を一般化できる | 「その人の実行体のログイン」に直す（自動起動の理由） |
| 14 | `README.md:73-84` の `\` 区切り・`%LOCALAPPDATA%` | Windows の書き方だけ | Mac・Linux は `/`・`~/.local/share/hisho` | 図は `/` で書き、Windows の場所は注記にする |
| 15 | `README.md:34` 付近 | 「確認済みは Windows」 | 正確。ただし実行体ごとの実機確認（codex は 2026-12-15 に #328 で一部実測、agy は確認手順書の結果）は README に出ていない | 実行体のページに「どこまで確かめたか」を 1 表で書く（出典は確認手順書の「結果の記録」） |
| 16 | `base/common/secretary.md:51` | `docs/design.md` の章名を名指し | 目次を変えるとリンク切れ | 下の 5.4 の注意 |

---

## 3. 新しい目次案

### 3.1 設計の考え方

- 入口は 2 つ：使う人は `README.md`、作る人は `docs/dev/README.md`。互いの棚に混ぜない。
- README は LP。導入と基本の使い方（起動・画面を開く・秘書に話す）は README だけで終わる。詳しい設定・リファレンス・仕組みだけを別ページへ。
- 利用者向けは `docs/` の直下、開発者向けは `docs/dev/`（確認手順書もここ）。
- 実行体は 1 ページにまとめる（「実行体ごとの入れ方・ログイン・選び方を 1 か所へ」）。

### 3.2 ファイルと各ページの節

```
README.md                         LP（利用者の入口）
docs/
  README.md                       目次（利用者向け。数行）
  install.md                      導入（詳細）
  runtimes.md                     実行体の選び方
  usage.md                        日常の使い方
  customize.md                    カスタマイズ
  how-it-works.md                 仕組み（利用者向けの概説）
  images/
    hero.svg                      フィーチャー画像（新規）
                                  （Mermaid の図は各ページに埋め込む。4 章）
    screen-chat.png / screen-todo.png / screen-agents.png   （既存）
  dev/
    README.md                     作り手の入口（目次）
    release.md                    版の上げ方・Release
    testing.md                    試験
    design.md                     設計（旧 docs/design.md）
    verification/
      codex.md                    Codex の実機確認手順
      antigravity.md              Antigravity の実機確認手順
  _plan.md                        （この文書。最後の子で削除）
engine/lib/archive/README.md      保存庫の README（据え置き）
```

#### `README.md`（LP）

1. フィーチャー画像（`docs/images/hero.svg`）＋題名・ひと言＋バッジ（版・ライセンス・実行体・OS）
2. 何ができるか（5〜6 行の箇条書き：秘書・エージェント・見張る・画像で見せる・思い出させる）
3. 画面（スクリーンショット 3 枚）
4. 3 ステップで始める（導入の流れの図。①実行体を 1 つ入れてログイン ②hisho を入れる ③`hisho init` → `hisho start` → 画面を開く）
   - 実行体の最小表（3 行：入れ方・ログイン）。詳細は `docs/runtimes.md`
   - 秘書の実行体を選ぶ一文（`hisho init --runtime`）
5. 最初に話しかけること・基本のコマンド表（`init`・`start`・`stop`・`status`・`update`）
6. 全体像の図（秘書・エージェント・保存庫）と 3 行の説明
7. 安全上の注意（画面は PC の中だけ。外に出さない）を 1 か所に
8. もっと知りたいとき（行き先の表：導入／実行体の選び方／日常の使い方／カスタマイズ／仕組み／開発者向け）
9. ライセンス

#### `docs/install.md`（導入）

1. 前提（OS・ディスク・ネットワーク・node が要る場合／要らない場合）
2. 入れ役を動かす（Windows／Mac・Linux。会社で `irm | iex` を禁じられているとき）
3. 入口と PATH
4. プロキシの下で
5. `hisho init` の詳細（フラグ、置かれるもの、ワークスペースの決まり方）
6. 自動起動（OS ごと。`--no-autostart`）
7. うまくいかないとき（`hisho status` の読み方、`[異常]`、`data/server.log`）
8. 外す（旧 usage の「外す」）

#### `docs/runtimes.md`（実行体の選び方）

1. 3 つの比較表（入れ方・ログイン・`HISHO_*`・使用量表示・自動メモリ・入口のファイル・規約・確認の度合い）
2. どれを選ぶか（判断の軸。**確かな差だけ書く。優劣は書かない**）
3. Claude Code：入れ方・ログイン・フォルダの「信頼」・Microsoft 365 コネクタ・`HISHO_CLAUDE`・古い版の注意
4. Codex：入れ方・ログイン・`HISHO_CODEX`・Codex だけ入れた人の進め方（5.1）
5. Antigravity：入れ方・ログイン・`HISHO_AGY`・hisho が書く設定（`~/.gemini/…`）
6. 実行体を後から変える・エージェントごとに混ぜる（`runtime:`）
7. 見つからないとき（`hisho status` の見方）

#### `docs/usage.md`（日常の使い方）

1. 起動・停止・状態（コマンド表：`init`・`start`・`stop`・`restart`・`status`・`send`・`audit`・`archive`・`update`・`uninstall`、環境変数）
2. 画面の見かた（チャット・TODO・エージェント・使用量・業務中の札）
3. 秘書と話す・仕事を配る・TODO と作業
4. 見張らせる・思い出させる（github-watch・リマインド・保存庫の入口。保存庫の詳細は `engine/lib/archive/README.md`）
5. 全エージェントを止める
6. 更新と戻し
7. 外す（`docs/install.md` へのリンクに置き換えるか、ここに置くかは執筆の子で 1 か所に決める）

#### `docs/customize.md`（カスタマイズ）

1. 決まりの 2 層（`.hisho/` と書き足し）
2. 組み込みスキルへの書き足し（`skills-add/`）と、同梱スキル 10 本の表
3. 決まりの本文の出し分け（`<!-- if:… -->`）
4. 道具の選び方（`tools:`）
5. エージェントの定義（`agent.md` の `runtime:`・`tools:`・`pj:`・`skipPermissions` など）
6. 保存庫に読む先を足す（`receivers/adapters/`）
7. Microsoft 365（Claude Code のとき。実行体のページへのリンクでよい）
8. データの置き場所（家・ワークスペースの `data/`）

#### `docs/how-it-works.md`（仕組み・利用者向けの概説）

1. 全体像（秘書・エージェント・保存庫の関係図）
2. 1 エージェント 1 会話・手すき・起こし直し
3. 机（チャット・TODO・作業）と「元の言葉を落とさない」
4. 版で入れ替わるもの／あなたのもの（家とワークスペースの図）
5. 更新の切り替え
6. 考え方（旧 README の「考え方」4 点）
7. 詳しい設計は `dev/design.md`

#### `docs/dev/`（開発者向け）

- `README.md`：読み方の案内（リポジトリの地図：`engine/`・`install/`・`base/`・`tools/`・`dev/`、層の図へのリンク、確認手順書の位置づけ）
- `release.md`：旧 `development.md` の「版を上げて Release を出す」
- `testing.md`：旧 `development.md` の「手元で試す」「試験」
- `design.md`：旧 `design.md`（8 章構成を維持。分割は今回しない。本文の編集は 2 の #11〜#13 だけ）
- `verification/codex.md`・`verification/antigravity.md`：旧 `*-verification.md` をそのまま移す。冒頭に「作り手向け・利用者は読まなくてよい」の 1 行を付ける

### 3.3 本計画での選択と、見送ったもの

- **`docs/design.md` を分割しない**：327 行で章立てが固まっており、テスト（`engine/test/todo-body-html.test.ts`）と `base/common/secretary.md` が章を名指ししている。分割は壊す範囲が広く、利用者の導線にも効かない。利用者向けの概説は `how-it-works.md` に新しく書く。
- **確認手順書を書き換えない**：実測の記録が主なので、移動と冒頭 1 行の追記だけ。
- **保存庫の README は動かさない**：`engine/lib/archive/README.md` はコードの隣にある自前の README で、利用者の入口からリンクだけ張る。
- **ディレクトリ名**：`docs/dev/` は短さを取った（`docs/developers/` も可。執筆者が変えるなら全リンクが変わるので、この段で決め切る）。

---

## 4. 図の一覧

形式の方針：**関係・流れ・構成は Mermaid**（GitHub がそのまま描く・文字で差分が読める・直しやすい）。**フィーチャー画像だけは SVG**（`vector-design` の skill で手書き。画像として README の先頭に置く）。スクリーンショットは既存の PNG。

| # | 図 | 置く先 | 形式 | 中身 |
|---|---|---|---|---|
| F1 | フィーチャー画像 | `README.md` の先頭 | SVG（`docs/images/hero.svg`） | 題名「hisho」・ひと言・秘書とエージェントの抽象的な絵。幅 1280×400 程度。ダーク・ライト両方で読める地色を付ける |
| S1 | `screen-chat.png` | `README.md` の「画面」 | PNG（既存） | 秘書とのチャット |
| S2 | `screen-todo.png` | 同上 | PNG（既存） | TODO |
| S3 | `screen-agents.png` | 同上 | PNG（既存） | エージェント |
| D1 | 導入の流れ | `README.md`（3 ステップの直下）。詳細版を `docs/install.md` にも | Mermaid `flowchart LR` | ①実行体を 1 つ入れてログイン（Claude Code／Codex／Antigravity）→ ②入れ役を動かす → ③`hisho init <フォルダ>` → `hisho start` → ブラウザで 127.0.0.1:8790。`hisho status` で確かめる枝を付ける |
| D2 | ワークスペースの構成 | `docs/how-it-works.md`（`docs/install.md` の `hisho init` の節から参照） | Mermaid `flowchart LR`（家・ワークスペースの 2 つの箱） | ワークスペース（`secretary/`・`agents/`・`memory/`・`receivers/`・`data/`・`.hisho/`、`CLAUDE.md` は「Claude Code のとき」）と、家（`versions/`・`current`・`clock/`・`chat-archive/`・`config.json`）。更新で入れ替わる側（版・`.hisho/`）とあなたのもの（書き足し・`secretary/desk/`・`memory/`）を色分け |
| D3 | 秘書とエージェントと保存庫の関係 | `README.md`（全体像）と `docs/how-it-works.md` | Mermaid `flowchart TB` | あなた ⇄ 画面（チャット・TODO）⇄ 秘書 → エージェント（1 人 1 会話）。保存庫（読む先：GitHub・チャット・メール）→ 秘書。時計（リマインド）→ 会話。各会話が実行体（Claude Code／Codex／Antigravity）を選ぶ |
| D4 | 実行体の選択（任意） | `docs/runtimes.md` | Mermaid `flowchart TD` | `hisho init`：使えるものが 1 つ → それ／複数 → 聞く／`--runtime` で指定 → `secretary/agent.md` の `runtime:` |

Mermaid が描けない閲覧環境（一部のエディタ・RSS 等）に備え、D1・D3 は直下に同じ内容の 1〜2 行の文章を書く（図を読まなくても分かるように）。画像の alt は日本語で、何の図かを 1 文にする。

---

## 5. 旧 → 新の対応表

凡例：→ 行き先、✂ 削る、⏩ 開発者向けへ。節名は旧文書の見出し。

### 5.1 `README.md`

| 旧の節 | 新 |
|---|---|
| 題名・バッジ・冒頭 2 段落 | → `README.md` 冒頭（F1・バッジ書き直し。「Claude Code 前提」は削る。矛盾 #1〜#2） |
| 画面（3 枚と説明） | → `README.md`「画面」（S1〜S3）。説明文は短く |
| 入れる：Claude Code の入れ方 | → `README.md` 3 ステップの①＋表。詳細は `docs/runtimes.md` |
| 入れる：hisho を入れる（入れ役の 2 コマンド） | → `README.md` ② |
| 入れる：node・npm・git は要らない／数分 | → `docs/install.md` 1。README には 1 行 |
| 入れる：新しい端末で `init`・`start`・`status`・URL | → `README.md` ③ |
| 入れる：Claude Code でフォルダを信頼 | → `docs/runtimes.md`（Claude Code の節） |
| 入れる：画面は PC の中だけ（セキュリティ） | → `README.md`（1 か所）。`docs/usage.md` には書かない |
| 入れるときの注意（`irm\|iex` 禁止・入口の PATH・プロキシ・ディスク・規約） | → `docs/install.md` 2〜4・1。規約は `docs/runtimes.md` |
| 入ると何が入るか（`init` の説明・ツリー・場所・更新で入れ替わるもの） | → ツリーと説明は D2 と `docs/install.md` 5。「入れ替わる／あなたのもの」は `docs/how-it-works.md` 4 |
| できること（8 項目＋スキル 10 本） | → 概要は `README.md` の「何ができるか」。各項目の詳細は `docs/usage.md` 3〜4・`docs/customize.md`。スキル一覧は `docs/customize.md` 2 |
| 考え方（4 点） | → `docs/how-it-works.md` 6。README には 1 行の要約だけ |
| 詳しく（リンク集） | → `README.md` の行き先の表 |
| ライセンス | → `README.md` 末尾 |

### 5.2 `docs/usage.md`

| 旧の節 | 新 |
|---|---|
| コマンド（表） | → `docs/usage.md` 1。基本 5 つは README にも。`archive`・`update --source` を足す（1.2） |
| コマンド：`gh-watch` の PATH／`hisho send` の届き方 | → `docs/usage.md` 4（見張る）と 1（`send`） |
| 全エージェントを止める | → `docs/usage.md` 5 |
| Claude Code が見つからないとき | → `docs/runtimes.md` 7（「実行体が見つからないとき」に書き換え。矛盾 #8） |
| Microsoft 365 をつなぐ | → `docs/runtimes.md` 3（Claude Code の節）。`docs/customize.md` からリンク（矛盾 #9） |
| 更新と戻し（更新・古い版に戻す） | → `docs/usage.md` 6。「入れ役を前の版で動かし直す」は `docs/install.md` へのリンク付き |
| カスタマイズ（2 層・`skills-add`・出し分け） | → `docs/customize.md` 1〜3 |
| 道具の選び方 | → `docs/customize.md` 4 |
| データの置き場所 | → `docs/customize.md` 8（家の図 D2 を併記） |
| データの置き場所：保存庫を動かしたときの `settings.json.tmpl` の注意 | → `docs/customize.md` 6（保存庫の節。パスは現行のひな形で確かめ直す） |
| 保存庫（部品・見本・README の案内） | → `docs/customize.md` 6。操作・異常は `engine/lib/archive/README.md` を案内 |
| 外す | → `docs/install.md` 8 |

### 5.3 `docs/design.md`

| 旧の節 | 新 |
|---|---|
| 全体（1〜8 章） | ⏩ `docs/dev/design.md` に移す（本文は矛盾 #11〜#13 の修正以外は変えない） |
| 1. 置き場所と配り方の要点 | → 利用者向けの概説を `docs/how-it-works.md` 4〜5 に新しく書く（設計本文は残す） |
| 2. 会話・6. 秘書の机 | → 利用者向けの概説を `docs/how-it-works.md` 2〜3 に新しく書く（設計本文は残す） |
| 7. 画面（説明の HTML の部品と色） | ⏩ 据え置き（`engine/test/todo-body-html.test.ts` と `base/common/secretary.md` が参照） |
| 8. 自動起動 | ⏩ 据え置き。利用者向けの要点は `docs/install.md` 6 |

### 5.4 `docs/development.md`

| 旧の節 | 新 |
|---|---|
| 版を上げて Release を出す | ⏩ `docs/dev/release.md` |
| 手元で試す／試験 | ⏩ `docs/dev/testing.md` |

### 5.5 確認手順書

| 旧 | 新 |
|---|---|
| `docs/codex-verification.md`（全 270 行） | ⏩ `docs/dev/verification/codex.md`（移動のみ。冒頭 1 行を追記）。利用者の導線から外す |
| `docs/antigravity-verification.md`（全 582 行） | ⏩ `docs/dev/verification/antigravity.md`（同上） |
| 両手順書の中の実測値（版・フラグ・利用枠の形）の一部 | → `docs/runtimes.md` の「どこまで確かめたか」表に、結果だけ 1 行ずつ写す。出典リンクを付ける（`✂` 手順の本文は写さない） |

### 5.6 直す必要のある参照（移動で壊れるもの）

| 参照元 | 参照先 | 対処（担当：開発者向け docs） |
|---|---|---|
| `engine/test/todo-body-html.test.ts:188` | `../../docs/design.md` を読む | 新しい場所 `docs/dev/design.md` に直す（**これを忘れるとテストが落ちる**） |
| `base/common/secretary.md:51` | 「docs/design.md の画面の章」 | `docs/dev/design.md` に直す。`engine/lib/boot/base.ts` の転記先（`.hisho/AGENTS.md`）で同じ文が出る |
| `engine/test/boot.test.ts:70`・`engine/test/spend.test.ts:60` | コメントでの言及 | コメントのパスを直す（任意だが、ずれは残さない） |
| `engine/lib/**` のコメント（`service.ts:2`・`memory.ts:1`・`viewdeps.ts:18`・`core/tools.ts:165`・`os/tray/tray.ts:1`・`core/desk.ts` ほか） | `docs/design.md`・`design.md の 7 節` | `grep -rn 'docs/design\|design.md' engine base` で拾って直す |
| `docs/dev/design.md` 内（55・69・87 行ほか） | 根の README・`docs/usage.md` | 新しいパスへ |
| `docs/dev/verification/antigravity.md:201`・`engine/lib/archive/README.md` | `docs/design.md` | 新しいパスへ（保存庫の README は他の docs への参照が無いことも確認） |

---

## 6. 作る人・担当割り（後続の子 issue）

ファイルが重ならないように分ける。ファイル名は 3.2 のとおり。**書く前に必ずもう一度コードで確かめる（1 の表の根拠パスを辿る）。**

| 担当 | 触るファイル | 内容 | 前提 |
|---|---|---|---|
| A. 図 | `docs/images/hero.svg`、図の Mermaid ソース（D1〜D4。`docs/_diagrams/*.md` のような作業用の置き場に先に書き、各ページへ貼る） | F1 は `vector-design` に従い SVG を書いてレンダリングして確かめる。D1〜D4 は Mermaid（GitHub で描けることを確かめる） | この計画 |
| B. README | `README.md` | LP。5.1 の対応と 3.2 の節に従う。A の図を差し込む | A の D1・D3・F1 |
| C. 利用者向け docs | `docs/README.md`・`install.md`・`runtimes.md`・`usage.md`・`customize.md`・`how-it-works.md` | 旧 `usage.md` を解体して新しい 5 ページへ。`runtimes.md` は一番大きい（Claude Code 前提の解消が主な目的）。`how-it-works.md` は `design.md` から利用者に要る所だけ書き直す | A の D2・D3 |
| D. 開発者向け docs | `docs/dev/**`（`design.md`・`release.md`・`testing.md`・`verification/*`・`README.md`）、5.6 の参照 | `git mv` で移し、参照を直し、`bun test --isolate …`（`.github/atomaton/config.yaml` の `test`）で通ることを確かめる | なし（A〜C と並行できる） |
| E. 仕上げ | `docs/_plan.md`（削除）、リンク切れの検査 | すべての相対リンク・見出しの参照の検査。旧 `docs/usage.md` 等の古い記述の残りが無いことを確かめる | A〜D |

進め方：**D は最初から並行**。A → B・C の順。B と C は互いのリンク先（ファイル名）が確定しているので、この計画のファイル名のまま並行できる。ファイル名を変えるときは、この文書を先に直す。

---

## 7. 受け入れ条件との対応と、確かめきれていないこと

### 7.1 Codex だけ入れた人が README から `hisho init` まで着く手順の骨子

README の 3 ステップ（実行体の欄に Codex を選んだ場合）：

1. Codex を入れてログインする：`npm install -g @openai/codex`（node が要る）→ `codex` を 1 回動かしてサインイン（根拠 1.1）。
2. hisho を入れる：Windows は PowerShell で `irm …/install.ps1 | iex`、Mac・Linux は `curl -fsSL …/install.sh | sh`。node・npm・git は hisho 自体には要らない。
3. `hisho init <フォルダ>`：使える実行体が Codex だけなので、**聞かれずに `runtime: codex` が書かれる**（複数入れていれば番号で聞かれる。`hisho init <フォルダ> --runtime codex` で指定もできる）。→ `hisho start` → `hisho status` が「動いている」と `使える：Codex CLI（codex） …` を出す → http://127.0.0.1:8790/ を開く。

ここで README に書くべき注意（Codex を選ぶと変わること）：`CLAUDE.md` は作られない・ひな形の `model:` は消える・自動メモリの置き場所の設定は無い・フォルダの「信頼」の手作業は要らない（codex の場合は未確認）。

### 7.2 確かめきれていないこと（執筆の子が実機・実画面で確かめるか、「未確認」と書く）

- Codex・agy で、同梱スキル（`hisho:*`）が実際に呼ばれるか（コードは渡している。実機未確認）。
- agy が npm で入る／入らない（案内は URL だけ）。入れ方は agy の公式ページ（https://antigravity.google/docs/cli/）で執筆時に確かめる。
- `docs/design.md:127` と `tool-kits.ts:51` の食い違い（2 の #12）。
- 版の写し約 175MB・合計 350MB は今回測っていない（旧 README の数字）。
- 現行画面 3 枚が最新の画面と合っているか（1.8）。
- Mac・Linux の自動起動・保存庫は設計どおり動くか（設計書も「試していない」）。
- この段では `bun test` を再実行していない場合の扱い：docs のみの変更（新規 1 ファイル）で、既存ファイルは変えていない。
