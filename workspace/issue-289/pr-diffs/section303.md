## 確認 7：サブエージェントにも事前設定が効くか

#296（permission 軸）の確認です。#289 で「サブエージェント側のツール許可が通っていないらしく、コマンド拒否の通知が来る」と
報告されています。hisho が事前設定として書くのは、`settings.json` の `permissions.allow` の `mcp(hisho-bridge/*)` 1 本と
`trustedWorkspaces` の親フォルダ、そして定義に `skipPermissions: true` があるときの `--dangerously-skip-permissions` です。
この 3 つが子にも効くかを見ます。

### 分かっていること・いないこと

- agy の docs は、子が親の**許可の範囲**（端末コマンドの前置き、`read_file`・`write_file` のパス）と **sandbox の設定**を
  継承すると書いています。どの規則にも当たらない道具の承認は、画面（メインの UI かサブエージェントのパネル）へ上げる
  （bubble）とも書いています。出典は [Subagents の Permissions and configuration inheritance](https://antigravity.google/docs/subagents?tab=cli)
  と [`/agents` の Inline tool approvals](https://antigravity.google/docs/cli/commands/agents) です。
- したがって継承そのものは、docs の上では起きる前提です。headless（`--input-format stream-json`）には上げる先の画面が
  無いので、規則に当たらない道具は子でも断られるはずです。「継承の穴」と「headless の制約」のどちらと読むかが分かれ目です。
- 分かっていないのは、`mcp(hisho-bridge/*)` のような **MCP の許可規則が子に効くか**です。上の継承の説明は MCP を挙げておらず、
  別のページには「メインのエージェントが、子が MCP の道具を使えるかを含めて決める」とあります。ここだけは実機で見るしかありません。

### 手順

```sh
# --- 準備（1 回だけ） -------------------------------------------------
WS=~/hisho                      # hisho init に渡したワークスペース。違えば自分のに
# チェックアウトから動かしていて hisho が PATH に無いときだけ、先に:
# hisho() { bun /path/to/hisho/engine/main.ts "$@"; }

# 1) Antigravity のエージェントを選ぶ（runtime が antigravity のもの）
AGENT=$(grep -l '^runtime: *antigravity' "$WS"/secretary/agent.md "$WS"/agents/*/agent.md 2>/dev/null | head -1 | xargs -n1 dirname | xargs -n1 basename); echo "AGENT=$AGENT"

# 2) サーバーを起こす（動いていれば「既に動いている」と出るだけ）
hisho start --workspace "$WS"

# 3) 子にコマンドを 1 つ実行させる依頼を送る
hisho send --workspace "$WS" "$AGENT" 'サブエージェントを 1 つ使い、その子に `git status` を実行させて、出力をそのまま答えてください。そのあと、あなた自身でも `git status` を実行してください。'

# 4) 子が答え終わってから、断られた道具を拾う（依頼は data/send/ の待ち行列に置かれ、サーバーが順に届ける）
grep -n -i 'denied' "$WS"/data/server.log | tail -20

# 5) hisho が書いた事前設定（許可と trust）が入っているか
grep -n 'mcp(hisho-bridge/\*)\|trustedWorkspaces' ~/.gemini/antigravity-cli/settings.json
```

### 見るもの（4 の結果で決まる）

- `user denied permission for command(...)`（run_command など）だけ → 規則に当たらない端末コマンドは headless では承認できない（CLI の制約）。`gaps.permission` は `by:"cli"` のままでよい。
- `mcp(hisho-bridge/...)` も出る → MCP の許可規則が子に届いていない（継承の穴）。#296 に戻す。
- 4 が空 → 子も親も断られていない（事前設定は子に効いている）。

### 分岐

| 見えたもの | 読み方 | 次にすること |
| --- | --- | --- |
| `command(…)` が断られる | 規則に当たらない端末コマンドは、headless では誰も承認できない（CLI の制約） | `gaps.permission` は `by:"cli"` のまま。通したいときは、定義に `skipPermissions: true`（hishoHome の保護は失う）か、利用者が `command(…)` の規則を足す |
| `mcp(hisho-bridge/…)` が断られる | MCP の許可が子に届いていない（継承の穴） | #296 に書き、hisho 側で追う（`--settings` で同じ規則をセッションに渡すなど） |
| どちらも断られない | 事前設定は子に効いている | #296 にそう書き、`gaps.permission` は `by:"cli"` のまま（断られるのは規則の外の道具だけ） |

### この run で確かめたこと

`hisho init` で作った使い捨てのワークスペース（`/tmp/ws-check`）で、1・2 の `grep`、3 の `hisho send`、待ち行列への着地までを実行して確かめた。`AGENT=probe` が取れ、`送った: probe（サーバーの見回りが届ける…）` が返り、`data/send/` にファイルが 1 つ置かれた。agy を起こす 4・5 は実機でしか流せない（このコンテナには agy を起こす口も `~/.gemini` も無い）。

