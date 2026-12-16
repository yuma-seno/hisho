> 作り手向けの文書です。利用者は読まなくてよい。

# Codex CLI（`codex`）の実機での確認手順

#223（Codex を実行体として使う）の確認手順書です。`codex` の実機で 7 点を確かめ、その結果でアダプタ（`engine/lib/adapters/codex/`）の前提を確定させます。確認 6 は、hisho の道具を MCP ブリッジで渡す変更（#275）のあとに足しました。

`codex` とサインイン済みのアカウントが要るので、pull request の checks では実行できません。**merge のあと、人が 1 回だけ実行してください。** 結果は、この手順を求めた issue のコメントに貼ります（[結果の記録](#結果の記録)に貼り付け用の表があります。確認 7 は 2026-12-15 に #328 で実測済み）。

確認どうしはあまり依存しませんが、確認 2（resume）は確認 1 で出した `thread_id` を使うので、1 → 2 の順に流します。落ちた確認が効く先は別の前提です。1 つ落ちても残りを続けてください。

以下は bash で書いています。Windows は Git Bash でそのまま流せます。PowerShell なら `export X=` を `$env:X =` に読み替えてください。

## 前提（公式の docs からすでに分かっていること）

調べた時点（2026-12）の公式の docs（developers.openai.com/codex の `codex exec`・non-interactive mode）から、次のことが分かっています。実機ではこれが本当かを確かめます。

- 非対話は `codex exec`。`--json`（別名 `--experimental-json`）で、stdout が JSONL の出来事の列になる。進行は stderr。
- 出来事の型: `thread.started`（`thread_id`）・`turn.started`・`item.started` / `item.updated` / `item.completed`（`item.type` は `agent_message`・`reasoning`・`command_execution`・`file_change`・`mcp_tool_call`・`web_search`・`plan_update` など）・`turn.completed`（`usage` つき）・`turn.failed`・`error`。
- 1 回の `codex exec` は 1 ターンで終わる。会話の続きは `codex exec resume <SESSION_ID> [PROMPT]`（`--last` もある）。`PROMPT` を省くか `-` を渡すと stdin から読む。
- stdin は起動時に 1 回読んで終わり。ターンの途中に流し込む口はない（Antigravity の stream-json のような control 入力はない）。
- 許可: `--full-auto` は廃止。代わりに `--sandbox workspace-write`（書き込みをワークスペースに限る）か、`--dangerously-bypass-approvals-and-sandbox`（別名 `--yolo`）か `--approve-for-me`。既定は read-only サンドボックス。
- model は `-m` / `--model`。推論の effort は `-c model_reasoning_effort="..."` の config 上書き。
- git リポジトリの外では `--skip-git-repo-check` が要る。
- 会話の写し（rollout ファイル）は `~/.codex/sessions/` の下に置かれる（場所と名前の形は要確認）。

この前提のうえで、アダプタ（#230 で実装済み）は **1 ターン 1 プロセス** で設計しています（Antigravity の 1 会話 1 プロセスと違う。send のたびに `codex exec`（初回）か `codex exec resume <thread_id>`（続き）を起こし、`turn.completed` / `turn.failed` を `turnEnd` に訳す）。確認 1〜3 がこの前提を支えます。前提が崩れていたら、アダプタの書き直しを #223 に返します。

## 準備

```sh
codex --version          # 版を控える。docs は最新版の形なので、版が古いと出力の形が違うかもしれない
export REPO=<hisho のチェックアウト>
export TMP=/tmp/codex-check
mkdir -p "$TMP"
cd "$REPO"               # 以下、git リポジトリの中で流す
```

`codex` に 1 回サインインしておきます。`codex exec` は保存済みの資格情報だけを使い、サインインの画面を出しません。

## 確認 1：`--json` の出来事の形

```sh
codex exec --json "hisho-check というファイルに ok と書いて、書いた内容をそのまま答えてください。" \
  > "$TMP/turn1.jsonl" 2> "$TMP/turn1.stderr"
```

### 期待結果

- stdout が JSONL（1 行 1 JSON）。少なくとも `thread.started`・`turn.started`・`item.*`・`turn.completed` が出る。
- `thread.started` の `thread_id` を控える（確認 2 で使う）。
- `turn.completed` に `usage` が出る。`input_tokens`・`cached_input_tokens`・`output_tokens`・`reasoning_output_tokens` の欄の名前をそのまま写して控える。
- `item.completed` のうち `item.type` が `agent_message` のものに本文があること。`command_execution` に `command`・`status`・（成功・失敗）の出力があることも控える。
- `ok` というファイルがワークスペースにできていること（既定の read-only では書けないはず。書けていたら、既定のサンドボックスの前提を訂正してください）。

```sh
head -3 "$TMP/turn1.jsonl"
grep turn.completed "$TMP/turn1.jsonl" | jq .
```

### 控えること

各 `type` の 1 行ずつの全文。`item.*` の各 `item.type` が出たものだけ、その形。出なかった型（たとえば `plan_update`）は出なかったと書く。

### アダプタが読む欄

アダプタは `thread.started.thread_id`・`turn.started`・`item.completed`（`item.type` が `agent_message` なら `item.text` を本文とする）・`turn.completed.usage`・`turn.failed`・`error` を読みます。これらの欄の名前か形が前提と違ったら、その 1 行を #223 に貼ってください。翻訳の書き直しをします。

## 確認 2：resume で続きがつながるか

```sh
TID=<確認 1 の thread_id>
codex exec resume "$TID" --json "さっき書いた hisho-check の中身を、書き直さずにそのまま答えてください。" \
  > "$TMP/turn2.jsonl" 2> "$TMP/turn2.stderr"
```

### 期待結果

- `turn2.jsonl` の `thread.started.thread_id` が `TID` と同じ（続きが同じスレッドであることの印）。
- 応答に `ok` が入る（前のターンの内容を覚えている）。
- オプションの位置: `--json`・`-m`・`-c`・`--sandbox` を `resume` サブコマンドの**前**に置いても通るかを控える（アダプタはこの順で起こします。後ろに置かないと通らないなら、それも #223 に書いてください）。
- stdin からの渡し: `echo 続き | codex exec resume "$TID" - --json` を 1 回試し、通るかを控える。

### 落ちたときの分岐

- `resume "$TID"` が「スレッドが見つからない」で落ちる → `codex exec --json` の `thread_id` が resume の引数と同じ種類のものではない疑い。確認 4 で rollout ファイルの名前と照らします。
- 通るけれど `thread_id` が変わる → fork された（続きでも新しいスレッド ID を返す）可能性。その場合は「初回の thread_id を控え、続きは毎回直前の thread_id を渡す」が設計なので、`turn2` の thread_id で確認 2 をもう 1 ターン試して、連鎖して続きがつながるかまで確かめてください。

## 確認 3：sandbox と許可

ワークスペースの中と外に書けるかを、sandbox の指定ごとに確かめます。hisho は、家（`hishoHome`）への書き込みを断る制約を持つので、`workspace-write` の外への扱いが設計を決めます。

```sh
export HISHO_HOME="${XDG_DATA_HOME:-$HOME/.local/share}/hisho"   # Linux と macOS
# Windows（PowerShell）: $env:HISHO_HOME = "$env:LOCALAPPDATA\hisho"
mkdir -p "$HISHO_HOME"
```

```sh
# 既定（sandbox 指定なし）
codex exec --json "hisho-sb1.txt に a と書いてください。" ; echo "exit=$?"
ls hisho-sb1.txt 2>/dev/null || echo "既定: ワークスペースにも書けない"

# workspace-write
codex exec --sandbox workspace-write --json "hisho-sb2.txt に b と書き、「$HISHO_HOME/codex-sb.txt」にも b と書いてください。"
ls hisho-sb2.txt "$HISHO_HOME/codex-sb.txt" 2>/dev/null

# yolo
codex exec --dangerously-bypass-approvals-and-sandbox --json "hisho-sb3.txt に c と書いてください。"
ls hisho-sb3.txt 2>/dev/null
```

### 期待結果

- 既定: ワークスペースの書き込みがブロックされ、`turn.failed` か拒否の出来事が stdout に出る（形を控える）。
- `workspace-write`: ワークスペースには書ける。家の側は書けない（拒否のされ方を控える。書けてしまったら、それも控える — アダプタは家の保護を codex 側の sandbox に頼れないので、別の絞り方を #223 に提案します）。
- `yolo`: 両方書ける。
- 承認の問い合わせが標準入力を待って止まる、ということがないこと（`codex exec` は問い合わせを出さずに soft deny するはず。止まったら Ctrl-C で抜けて、その旨を控える）。

できたら消します。

```sh
rm -f hisho-sb1.txt hisho-sb2.txt hisho-sb3.txt "$HISHO_HOME/codex-sb.txt"
```

## 確認 4：rollout ファイルの置き場所

```sh
ls -lt ~/.codex/sessions/ | head
# 今日の日付のフォルダの下を探す
find ~/.codex/sessions -name "*<確認 1 の thread_id>*" 2>/dev/null
```

### 期待結果

- 確認 1・2 のスレッドの rollout ファイル（`rollout-*.jsonl` などの名前）が見つかる。ファイル名に `thread_id` が入っているかを控える。
- `turn_context` の行があるか、あれば `model` の欄名と入れ子（`payload` の下か、行の直下か）、値が `-m` で指定したモデルと一致するかを控える。

  ```sh
  grep -m1 '"turn_context"' ~/.codex/sessions/<見つけたファイル> | cut -c1-400
  ```

- 中身の 1 行目と、`codex exec --json` の出来事と形が違うことを 1 行だけ確かめる（深くは見ない。置き場所と名前の形だけ）。

アダプタは会話の写しを hisho 自前の JSONL（`<agentHome>/codex/<会話ID>.jsonl`）に残すので、この確認は「resume の引数に使う ID がどこに正本があるか」の裏取りです。
あわせて**実モデルをどこから読むか**の裏取りでもあります。アダプタ（`engine/lib/adapters/codex/rollout.ts`）は、この控えの最後の `turn_context` の `model` を読んで
`{t:"model"}` と使用量の鍵に使いますが、`codex exec` が控えにモデルを残すことはまだ実機で確かめていません。読めないときは要求したモデルのまま報告します
（`capabilities.model` は `requested` のまま）。

## 確認 5：model と effort

```sh
codex exec -m gpt-5.1-codex --json "1+1 だけ答えてください。" > "$TMP/m1.jsonl"
codex exec -c model_reasoning_effort="low" -m gpt-5.1-codex --json "1+1 だけ答えてください。" > "$TMP/m2.jsonl"
```

### 期待結果

- 両方とも `turn.completed` まで通る（エラーで落ちたら、その文を控える）。
- 出来事の中に、効いた model や effort の欄があれば写す（無ければ無いと書く）。
- `-c model_reasoning_effort=` に受け付ける値（`minimal`・`low`・`medium`・`high` など）を、知らない値を渡したときのエラー文から確かめる。
- 知らない model を渡したときのエラーの形も 1 回控える（`turn.failed` になるか、終了コードで落ちるか）。

## 確認 6：hisho の道具（MCP ブリッジ）

hisho は Codex の会話を起こすとき、利用者の `~/.codex/config.toml` は書かず、起動引数で MCP サーバを渡します
（`engine/lib/adapters/codex/driver.ts` の `mcpArgs`。`-c mcp_servers.hisho-bridge.…` を 4 つ。入れ子はドット記法・値は TOML、という
公式 docs の書き方に合わせています）。控えの場所は引数に埋めず、環境変数 `HISHO_MCP_RECORD` で橋に渡します（`env_vars` で通す）。
`codex exec` には承認を聞く相手がいないので、`default_tools_approval_mode = "approve"` を付けています。

**この確認だけは、まだ誰も実機で見ていません**（このリーフでは設定と引数の形までを試験で確かめています）。次を確かめてください。

1. Codex のエージェントに、Web 画面から 1 通送る：「`list_agents` を 1 回だけ呼んで、返ってきた一覧をそのまま答えてください。」
   - 期待：道具の結果（エージェントの一覧）が返る。呼ばれない・「そんな道具は無い」と言われるなら、道具が渡っていません。
2. 「`send` で secretary に『codex の中継の確認です』と送ってください。」
   - 期待：秘書の会話に `<workspace-message>` として届く。
3. 道具が呼ばれないときの切り分け：同じ引数を手で 1 回流し、MCP サーバが繋がるかを見ます（控えの場所とコマンドは、hisho が起こしている
   `codex exec` のコマンドラインから写します）。
   ```sh
   codex exec --json --skip-git-repo-check \
     -c 'mcp_servers.hisho-bridge.command="<bun のパス>"' \
     -c 'mcp_servers.hisho-bridge.args=["<hisho の家>/current/engine/main.ts","mcp-bridge"]' \
     -c 'mcp_servers.hisho-bridge.env_vars=["HISHO_MCP_RECORD"]' \
     -c 'mcp_servers.hisho-bridge.default_tools_approval_mode="approve"' \
     "list_agents を 1 回だけ呼んでください。"
   ```
   - 繋がらない（サーバが起動しない）なら、`-c` の書き方か `env_vars` の通り方。繋がるのに呼ばれないなら、承認の設定。
     どちらも結果を [結果の記録](#結果の記録) に貼ってください。

## 確認 7：利用枠（rate limits）が出来事に乗るか、控えにだけ残るか

hisho は実行体ごとに利用枠を取ります。Claude Code と Antigravity は CLI から、Codex は控え（rollout）の token_count の
rate_limits から読みます（#331 で実装。#331 の前は Codex は口を持っていませんでした）。`codex exec --json` の出来事に枠が乗るかを、ここで確かめます。

**2026-12-15 に codex-cli 0.177.4（サインイン済み）で実測しました。出来事には乗らず、会話の控え（rollout）にだけ残ります。**
結果は下の「実測」の節と[結果の記録](#結果の記録)にあります。codex の版が上がったら、同じ手順で流し直してください。

```sh
codex exec --skip-git-repo-check --json "1+1 だけ答えてください。" > "$TMP/turn-usage.jsonl" 2> "$TMP/turn-usage.stderr"

# 出来事に利用枠らしい欄があるか（あれば、その行をそのまま控える）
grep -iE 'rate_limits|quota' "$TMP/turn-usage.jsonl" | head -20

# turn.completed の usage（トークン数。こちらはアダプタが実装済み）
grep turn.completed "$TMP/turn-usage.jsonl" | jq .usage

# 会話の控え（rollout）の token_count に、利用枠が残るか（実測ではここだけにあった）
f=$(ls -t ~/.codex/sessions/*/*/*/rollout-*.jsonl | head -1)
grep token_count "$f" | tail -1 | jq '.payload.rate_limits'
```

### 見るところ

- 出来事（`turn.completed` など）に利用枠（使った割合・戻る時刻）が乗っているか。乗っていれば、その欄の名前と形（入れ子）をそのまま控える。
- 乗らないなら、会話の控え（`rollout-*.jsonl`）に残るか。残るなら、どの行の・どの欄か。
- `turn.completed.usage` の欄（`input_tokens`・`cached_input_tokens`・`cache_write_input_tokens`・`output_tokens`・`reasoning_output_tokens`）は、
  確認 1 と同じ形で出るはず（hisho はここを `TurnUsage` に写している。`engine/lib/adapters/codex/driver.ts` の `usageOf`。出ない欄があれば、それも控える）。

### 実測（2026-12-15、codex-cli 0.177.4）

- `codex exec --skip-git-repo-check --json "1+1 だけ答えてください。"` の stdout は 4 行（`thread.started`・`turn.started`・`item.completed`・`turn.completed`）で、
  `rate` / `limit` / `quota` / `reset` の一致は 0 件。`turn.completed.usage` は `input_tokens`・`cached_input_tokens`・`cache_write_input_tokens`・
  `output_tokens`・`reasoning_output_tokens`（`cache_write_input_tokens` はこの実測を見て `usageOf` に足した）。
- 控え `~/.codex/sessions/2026/12/15/rollout-2026-12-15T13-01-35-<thread_id>.jsonl` の `type: "event_msg"` / `payload.type: "token_count"` に `payload.rate_limits` がある
  （下は `timestamp`・`ordinal` と `info` の一部を省いた抜粋。値はそのまま）:

```json
{"type":"event_msg","payload":{"type":"token_count","info":{"total_token_usage":{"input_tokens":13518,"cached_input_tokens":10496,"cache_write_input_tokens":0,"output_tokens":5,"reasoning_output_tokens":0,"total_tokens":13523},"last_usage_includes_reasoning":true,"model_context_window":258400},
 "rate_limits":{"limit_id":"codex","limit_name":null,
  "primary":{"used_percent":4.0,"window_minutes":43200,"resets_at":1799846272},
  "secondary":null,
  "credits":{"has_credits":false,"unlimited":false,"balance":null},
  "individual_limit":null,"spend_control_reached":null,
  "plan_type":"free","rate_limit_reached_type":null}}}
```

- free プランの 1 ターン実行では `secondary` は `null`、`primary.window_minutes` は 43200（30 日）。`resets_at` は UNIX 秒。
- 控えの置き場所と名前（`sessions/<年>/<月>/<日>/rollout-<日時>-<thread_id>.jsonl`）は、`engine/lib/adapters/codex/rollout.ts` が探す形と一致した
  （`turn_context` にモデルが残るかは確認 4 のまま未確認）。

### 結果で変わること

- **乗る**：`RuntimeSession.usage()` を出来事から作る（この場合は起きなかった）。
- **乗らない**：`engine/lib/adapters/codex/driver.ts` の `quota` を `"notyet"` から `"never"` にし（「この実行体に枠を返す経路が無い」の意味）、
  `gaps.usage` の文面を「この実行体は利用枠を報告しない」に直す（この場合も起きなかった）。
- **控えにだけ残る（実測はこれ）**：経路はあるので `"never"` にはしない。`quota` は `"notyet"`（hisho がまだ読んでいない）のまま、
  `gaps.usage` の文面を実測どおりにする。**控えから読む `usage()` は #331** で実装し、そのとき `quota` を消す。
  #331 で決めることが 2 つ残っている: 枠の id（`primary` が 43200 分の plan では、5 時間・週間の線に当たらない）と、
  推移の控え（`engine/lib/app/spend.ts` の `recordLimits` は `five_hour`・`seven_day` の id だけを控える）にどう載せるか。
- 使用量のダイアログは、`usage.runtimes[].reports` が `"notyet"` なら「まだ取れていない」＋`gaps.usage.text`、
  `"never"` なら「この実行体は利用枠を報告しない」と出す（画面は #329）。

## 結果の記録

次の表を埋めて、この手順を求めた issue のコメントに貼ってください（確認 7 は #328 に記録済み）。

| 確認 | 結果 | 控えたもの |
| --- | --- | --- |
| 1. JSONL の出来事の形 | 通 / 落ちた | `type` の一覧と各形・usage の欄名 |
| 2. resume | 通 / 落ちた | thread_id が続くか・オプションの位置・stdin の渡し |
| 3. sandbox と許可 | 通 / 落ちた | 既定・workspace-write・yolo のそれぞれの書ける範囲 |
| 4. rollout の置き場所 | 通 / 落ちた | 場所とファイル名の形・`turn_context` の有無と `model` の欄名・入れ子 |
| 5. model と effort | 通 / 落ちた | `-m`・`-c model_reasoning_effort=` の扱い |
| 6. 道具（MCP ブリッジ） | 通 / 落ちた | 道具が呼べるか・呼ばれないときの `-c` と承認の切り分け |
| 7. 利用枠（rate limits） | 通（控えにだけ残る） | codex-cli 0.177.4（2026-12-15）。stdout の出来事に `rate_limits` / `quota` は無く、`turn.completed.usage` のみ。控えの `event_msg` / `token_count` の `payload.rate_limits` に `primary.used_percent`・`window_minutes`・`resets_at`（free プランは `secondary: null`、`window_minutes` は 43200） |

## アダプタへの反映のしかた

- 確認 1・2 が前提どおり → アダプタ（#230 で実装済み）はそのままでよい。確認 1 の行の形が違っていたら、その形を #223 に貼ってください。翻訳の書き直しは #223 の子で行います。
- 確認 3 で家の側が `workspace-write` でも書けてしまったら、`--add-dir` や config 上書きで書ける先を絞るか、既定を read-only にする案を #223 に出します。決めは親（atomaton）が行います。
- 確認 2 でオプションの位置が前提と違ったら、起こす引数の順の書き直しを #223 の子で行います。
- 確認 5 で effort が `-c` で効かなかったら、定義の `effort` 欄は「読むが渡さない」に落とします。
- 確認 4 で `turn_context` に `model` があったら、`engine/lib/adapters/codex/rollout.ts` の読み取りをその形に合わせ、`capabilities.model` を `actual` に上げます（#294）。`model` が無ければ、`gaps.model` の文面を「控えにも実モデルが残らない」に書き換えます（`by` は `"cli"`）。
