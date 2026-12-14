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

`agy` とサインイン済みのアカウントが要ります（[準備](#準備)）。hisho を起こし、Antigravity のエージェントに 1 通送ります。

- 送る文：「サブエージェントを 1 つ使い、その子に `git status` を実行させて、出力をそのまま答えてください。そのあと、
  あなた自身でも `git status` を実行してください。」
- 見るのは 3 つです。
  1. エンジンの記録（agy の stderr が載る行）に `user denied permission` が出るか。出たら、その行の道具の名前を控えます
     （`mcp(hisho-bridge/…)` か `command(…)` か）。
  2. 子の道具が通ったか（子が実行できたと答えれば通っています）。
  3. `~/.gemini/antigravity-cli/settings.json` に、hisho が書いた 2 つ（`mcp(hisho-bridge/*)` と親フォルダ）が入っているか
     （確認 5・6 と同じ）。

### 分岐

| 見えたもの | 読み方 | 次にすること |
| --- | --- | --- |
| `command(…)` が断られる | 規則に当たらない端末コマンドは、headless では誰も承認できない（CLI の制約） | `gaps.permission` は `by:"cli"` のまま。通したいときは、定義に `skipPermissions: true`（hishoHome の保護は失う）か、利用者が `command(…)` の規則を足す |
| `mcp(hisho-bridge/…)` が断られる | MCP の許可が子に届いていない（継承の穴） | #296 に書き、hisho 側で追う（`--settings` で同じ規則をセッションに渡すなど） |
| どちらも断られない | 事前設定は子に効いている | #296 にそう書き、`gaps.permission` は `by:"cli"` のまま（断られるのは規則の外の道具だけ） |

