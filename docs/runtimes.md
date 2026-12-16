# 実行体の選び方

実行体は、秘書とエージェントの会話を動かす CLI です。hisho は 3 つに対応しています。どれか 1 つがこの PC にあれば動きます。Claude Code が必須ということはありません。

| 実行体 | コマンド | `runtime:` の値 |
|---|---|---|
| Claude Code | `claude` | `claude-code` |
| Codex | `codex` | `codex` |
| Antigravity | `agy` | `antigravity` |

`runtime:` を書かないエージェントは `claude-code` で動きます（既定）。実行体は、エージェントごとに `agent.md` の先頭の `runtime:` で選びます。秘書の分は `hisho init` が書きます。

## 1. 3 つの比較

| | Claude Code | Codex | Antigravity |
|---|---|---|---|
| 入れ方 | `npm i -g @anthropic-ai/claude-code`（node が要る） | `npm install -g @openai/codex`（node が要る） | [公式の案内](https://antigravity.google/docs/cli/)（npm ではなく別の入れ方。入れ方の細部は公式で確かめてください） |
| ログイン | `claude` を 1 回動かしてサインイン | `codex` を 1 回動かしてサインイン | `agy` を 1 回動かしてサインイン |
| 場所を教える環境変数 | `HISHO_CLAUDE`（`claude.exe` か `cli.js`） | `HISHO_CODEX`（`codex.exe` か `codex.js`） | `HISHO_AGY`（`agy`） |
| 使用量の表示（画面の左の列） | 5 時間と週間の枠 | 会話の控え（rollout）から読む。窓は 30 日（free プランで測定。5 時間・週間の線には載らない） | 5 時間と週間の枠（`agy` の `/usage`） |
| 自動メモリの置き場所の設定 | `hisho init` が `.claude/settings.local.json` に書く | 無い | 無い |
| ワークスペース入口の `CLAUDE.md` | 置く | 置かない | 置かない |
| フォルダの「信頼」 | 手作業で 1 回（[3 章](#3-claude-code)） | 未確認 | hisho が `trustedWorkspaces` を書くので手作業は不要 |
| `hisho init` の `model:` | ひな形の `model:` を残す | 消す（`-m` にそのまま渡すため） | 消す（`--model` にそのまま渡すため） |
| Microsoft 365 のコネクタ | 使える（[3 章](#3-claude-code)） | 使えない | 使えない |
| 利用規約・料金 | Anthropic の規約（[3 章](#3-claude-code)） | OpenAI の案内を各自で確認 | Google の案内を各自で確認 |

ログインの処理は、3 つとも hisho にはありません。各 CLI で先にサインインしておきます。hisho は保存済みの資格情報だけを使い、サインインの画面は出しません。

Codex・Antigravity の規約と料金について、hisho は何も言いません。使う前に各社の案内を確認してください。

### どこまで確かめたか

| 実行体 | 確かめたこと | 確かめていないこと |
|---|---|---|
| Claude Code | 既定の実行体です（`runtime:` を書かないときに使われます） | 実機の確認手順書と結果の記録は、この文書の出典には無く、未確認です |
| Codex | 手順書の確認 7（利用枠）を実測しました（2026-12-15、codex-cli 0.177.4）。利用枠は、出来事の流れには出ず、会話の控え（rollout）にだけ残ります | 確認 1〜6 の結果は、この文書を書いた時点では記録に無く、未確認です |
| Antigravity | 使用量（`result.usage` と `/usage` の枠）を実測しました（1.5.30・Linux）。権限の `deny` が `--dangerously-skip-permissions` に勝たないことも確かめています | サインイン済みの実機での通し運用の記録は、ここでは確かめていません |

出典は、作り手向けの確認手順書の「結果の記録」です：[Codex](dev/verification/codex.md)・[Antigravity](dev/verification/antigravity.md)。

## 2. どれを選ぶか

優劣は書きません。確かな差だけを並べます。

- **すでに契約・ログインしているものを使う。** 3 つとも、hisho は別のログインを求めません。
- **Microsoft 365 のコネクタを使いたいなら、Claude Code。** コネクタは claude.ai 側の仕組みで、Codex・Antigravity にはありません。
- **node を入れたくないなら、Claude Code と Codex は避ける。** この 2 つは npm で入れます。Antigravity は別の入れ方です。
- **フォルダの信頼を手作業にしたくないなら、Claude Code は避ける。** Claude Code だけ、最初に信頼の操作が要ります。
- **画面の使用量の見えかたが違う。** Claude Code と Antigravity は 5 時間と週間の枠を出します。Codex は会話の控えから読んだ枠を出します（free プランで測った窓は 30 日でした）。枠を持たない実行体では「利用枠の情報がありません」と出ます。
- **スキルが呼ばれるか。** 同梱スキル 10 本は、3 つの実行体に同じものが渡ります。Codex・Antigravity で実際に呼ばれるかは、実機では未確認です（コードは渡しています）。

エージェントごとに実行体を混ぜることもできます（[6 章](#6-実行体を後から変える混ぜる)）。

## 3. Claude Code

- **入れ方**：`npm i -g @anthropic-ai/claude-code`。node が要ります。
- **ログイン**：`claude` を 1 回動かしてサインインします。
- **フォルダの信頼**：このワークスペースを Claude Code で一度「信頼」しておきます。しないと `.claude` の許可が効きません。この手作業は Claude Code を選んだときだけの話です。
- **`HISHO_CLAUDE`**：PATH にない場所のものを使うときに、`claude.exe` か `cli.js` の場所を渡します。
- **古い版の注意**：Claude Code が hisho の使う Agent SDK の組より古いときは、起動のときに知らせます（動きは止めません）。
- **規約**：Claude Code と Agent SDK は、Anthropic の規約（https://code.claude.com/docs/en/legal-and-compliance）に従って、各自の責任で使います。
- **Microsoft 365 をつなぐ**：メール・Teams・予定表・会議・共有ファイルを秘書に読ませるには、Claude の設定のコネクタで Microsoft 365 をつなぎます。使っていなければ要りません。Claude Code のときだけ使えます。
  - つなぎ方：https://support.claude.com/en/articles/15183774-connect-to-microsoft-365
  - Team・Enterprise の契約では、先に管理者（組織のオーナーと Microsoft Entra の全体管理者）が許す必要があります。管理者向けの手順は https://support.claude.com/en/articles/12542951-set-up-the-microsoft-365-connector です。
  - つないだら `hisho restart` します（動いている会話には、つないだ道具がまだ出ないことがあります）。
  - つながったかは、秘書に確かめさせます（`mcp__claude_ai_Microsoft_365__` で始まる道具が使えるかを見ます）。

## 4. Codex

- **入れ方**：`npm install -g @openai/codex`。node が要ります。
- **ログイン**：`codex` を 1 回動かしてサインインします。
- **`HISHO_CODEX`**：PATH にない場所のものを使うときに、`codex.exe` か `codex.js` の場所を渡します。
- **Codex だけ入れた人の進め方**
  1. Codex を入れてログインします。
  2. hisho を入れます（[install.md](install.md) の 2 章。node・npm・git は hisho 自体には要りません）。
  3. `hisho init <フォルダ>` を打ちます。使える実行体が Codex だけなので、聞かれずに `runtime: codex` が書かれます。`--runtime codex` で指定することもできます。
  4. `hisho start` → `hisho status`。`使える：Codex CLI（codex） …` の行が出れば、http://127.0.0.1:8790/ を開けます。
- **Codex を選ぶと変わること**：`CLAUDE.md` は作られません。ひな形の `model:` は消えます。自動メモリの置き場所の設定はありません。
- **フォルダの信頼**：手作業が要るかは未確認です。
- **設定ファイル**：hisho は `~/.codex/config.toml` を触りません。道具の中継は、会話を起こすときの起動引数でそのプロセスにだけ渡します。
- **スキルと道具**：同梱スキルと道具は渡されます。スキルが実際に呼ばれるかは、実機では未確認です。

## 5. Antigravity

- **入れ方**：公式の案内（https://antigravity.google/docs/cli/）に従います。npm で入るかどうかは、この文書では確かめていません。
- **ログイン**：`agy` を 1 回動かしてサインインします。未ログインのときは、使用量の欄に取れなかった理由（`authentication failed or timed out` など）が出ます。
- **`HISHO_AGY`**：PATH にない場所のものを使うときに、`agy` の場所を渡します。
- **hisho が書く設定**：Antigravity の会話を最初に起こすときに、次の 2 か所へ書きます。あなたの項目とほかのキーは触りません。
  - `~/.gemini/config/mcp_config.json`：道具の中継（`hisho-bridge`）の登録。
  - `~/.gemini/antigravity-cli/settings.json`：`permissions.allow` に `mcp(hisho-bridge/*)` を 1 本と、`trustedWorkspaces` にワークスペースの親フォルダを 1 つ。`permissions.deny` は書きません。
- **Antigravity を選ぶと変わること**：`CLAUDE.md` は作られません。ひな形の `model:` は消えます。自動メモリの置き場所の設定はありません。
- **`skipPermissions: true` の注意**：Antigravity では、版のフォルダへの書き込みを止める手立てがなくなります。更新で上書きされる所なので、書き換えられると hisho が壊れます。既定（書かない）のままにしてください。

## 6. 実行体を後から変える・混ぜる

`hisho init` は、秘書の実行体を次の流れで決めます。

```mermaid
flowchart TD
  I["hisho init"] --> X{"secretary/agent.md が<br/>すでにあるか"}
  X -- ある --> K["書いてある runtime: をそのまま使う<br/>（聞かない）"]
  X -- ない --> Q{"--runtime を渡したか"}
  Q -- 渡した --> U{"その実行体は<br/>使えるか"}
  U -- 使えない --> STOP["エラーで止まる"]
  U -- 使える --> W["その実行体を書く"]
  Q -- 渡さない --> N{"使える実行体の数"}
  N -- 0 --> Z["決めずに進み、<br/>見つからない旨を出す"]
  N -- 1 --> ONE["それを書く（聞かない）"]
  N -- 複数 --> T{"--no-ask を付けたか"}
  T -- 付けていない --> ASK["番号で聞く<br/>（端末でなければ答えは空として扱い、<br/>使える先頭の実行体になる）"]
  T -- 付けた --> DEF{"claude-code が<br/>使えるか"}
  DEF -- 使える --> CC["claude-code を書く"]
  DEF -- 使えない --> Z
  W --> R["secretary/agent.md の runtime:"]
  ONE --> R
  ASK --> R
  CC --> R
  K --> R
```

*図の説明：`hisho init` が秘書の実行体を決める流れ。agent.md の有無、`--runtime` の指定、使える数、`--no-ask` の有無で分かれ、`runtime:` に書かれる。*

文章で書くと、次のとおりです。

1. `secretary/agent.md` がすでにあれば、書いてある `runtime:` を使います。聞きません。
2. `--runtime` を渡したときは、その実行体が使えれば書きます。使えなければエラーで止まります（入っていない名前を書くと秘書が動かないためです）。
3. 渡さないときは、使える実行体の数で決まります。1 つならそれです。複数で `--no-ask` を付けていなければ、端末では番号で聞きます（空のまま Enter なら、使える先頭のものです。順は Claude Code・Antigravity・Codex）。端末でない所（パイプや CI）では聞かずに答えが空として扱われ、同じく使える先頭の実行体が書かれます。`--no-ask` を付けたときだけ、聞かずに `claude-code` が使えればそれを書きます。
4. 1 つも使えないとき、複数あって `--no-ask` を付け、`claude-code` が使えないときは、`runtime:` を決めずに進みます。`runtime:` が無い秘書は `claude-code` で動くので、そのままでは動きません。見つからない旨の行が出るので、`--runtime` で選ぶか、`--no-ask` なしで `hisho init` を打ち直します。

**後から変える**：`secretary/agent.md`（またはエージェントの `agents/<名前>/agent.md`）の先頭の `runtime:` を書き換えます。`init` は既にある `agent.md` を書き換えないので、自分で直します。Claude Code から変えるときは、ひな形の `model:`（Claude の名前）も消してください。Codex は `-m`、Antigravity は `--model` に値をそのまま渡します。`CLAUDE.md` が既にあっても、Claude Code 以外の秘書は読みません。

**エージェントごとに混ぜる**：`runtime:` はエージェントごとに書けるので、秘書は Claude Code、あるエージェントは Codex、のように混ぜられます。書き方は [customize.md](customize.md) の 5 章です。

## 7. 見つからないとき

`hisho status` は、実行体ごとに 1 行を出します。

```
使える：Codex CLI（codex） /usr/local/bin/codex
見つからない：Claude Code（claude） Claude Code（claude）を入れる（npm i -g @anthropic-ai/claude-code）か、環境変数 HISHO_CLAUDE に claude.exe か cli.js の場所を渡す
```

（出力の形の例です。場所はこの PC のものです。）

- 使える実行体が 1 つも無いと `[異常]` が出ます。どれかを入れて `hisho restart` します。
- `claude` が無くても、ほかに使える実行体があり、`claude` を使うエージェント（`runtime:` を書いていないものを含む）がいなければ、`[異常]` は出ません。
- 見つからないあいだに届いたものは持っていて、見つかったら（毎分確かめます）届けます。
- PATH にない場所のものは、`HISHO_CLAUDE`・`HISHO_CODEX`・`HISHO_AGY` で場所を渡します。
- Windows で npm が作るバッチ（`.cmd`）から本体を引けないときや、JavaScript の本体なのに node が PATH に無いときも、同じ行に理由が出ます。
