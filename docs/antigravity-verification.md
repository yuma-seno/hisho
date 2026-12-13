# Antigravity CLI（`agy`）の実機での確認手順

#213（Antigravity プロバイダ）のリーフ 1 の手順書です。`agy` の実機で 3 点を確かめ、その結果で #215（最小アダプタ）と、hisho の道具を stdio MCP で外に出すリーフの前提を決めます。

`agy` とサインイン済みのアカウントが要るので、pull request の checks では実行できません。**merge のあと、人が 1 回だけ実行してください。** 結果は #213 のコメントに貼ります（[結果の記録](#結果の記録)に貼り付け用の表があります）。

確認 1〜3 は print モード（`agy -p`）の話です。hisho が使う stream モードで中継が載るかは、末尾の確認 4 で、中継（#229）が merge されたあとに確かめます。確認 4 の結果だけは #229 のコメントに貼ってください。

3 つの確認は独立です。1 つ落ちても残りを続けてください。落ちた確認が効く先は、それぞれ別のリーフです。ただし確認 3 を判定できるのは、確認 1 の原因が残っていないときだけです。順番に流し、確認 1 の分岐を先に片付けます。

以下は bash で書いています。Windows は Git Bash でそのまま流せます。PowerShell なら `export X=` を `$env:X =` に読み替えてください。置き場所の `<...>` は、その機械の絶対パスに置き換えます。

## 準備

`agy` に 1 回サインインしておきます。headless（`-p`）は保存済みの資格情報だけを使い、サインインの画面を出しません（[Headless mode](https://antigravity.google/docs/cli/headless)）。

hisho のチェックアウトで `bun install --frozen-lockfile` を流します。確認 1 で使う使い捨ての MCP サーバが `@modelcontextprotocol/sdk` を import するためです。この SDK は lockfile で `@anthropic-ai/claude-agent-sdk` の依存として 1.32.2 が入ります（`bun.lock:45`）。スクリプトはリポジトリの中に置きます。import はスクリプトの場所から `node_modules` を探すためです。

```sh
export REPO=<hisho のチェックアウト>
export TMP=/tmp/agy-check          # Windows: $env:TEMP\agy-check
mkdir -p "$TMP"
```

`agy` は起動したディレクトリ（cwd）をワークスペースとして扱います。hisho はその cwd にワークスペースのルートを渡すので（`engine/lib/app/paths.ts:7`）、下の `<workspace>` は hisho のワークスペースのルートを指します。

### 触るファイルと控え

手順は次の 3 つを書き換えます。先に控えを取ります。

```sh
cp ~/.gemini/antigravity-cli/settings.json "$TMP/settings.json.bak" 2>/dev/null || true
cp ~/.gemini/config/mcp_config.json "$TMP/mcp_config.json.bak" 2>/dev/null || true
```

- `~/.gemini/antigravity-cli/settings.json`：許可ルール。`permissions` は全プロジェクト共通の 1 本です（agent 別・workspace 別には書けません）。
- `~/.gemini/config/mcp_config.json`：MCP サーバ（全プロジェクト共通）。`agy mcp add` はここに書きます。
- `<workspace>/.agents/mcp_config.json`：MCP サーバ（そのワークスペースだけ）。

`settings.json` は CLI が起動のたびに正規化して書き戻します。手で足したキーは残りますが、控えに戻すのは確認がすべて終わってからにしてください。

## 確認 1：stdio MCP の道具を print モードで 1 回呼べるか

### 使い捨てのサーバ

`$REPO/.agy-check/server.mjs` を作ります。道具 `ping` は、呼ばれた証拠に marker へ 1 行を追記します。`AGY_MCP_MARKER` が渡っていなければ起動時に落ちるので、`agy mcp add -e` の env が通っていることも同時に分かります。

```js
// $REPO/.agy-check/server.mjs
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { appendFileSync } from "node:fs";

const marker = process.env.AGY_MCP_MARKER;
if (!marker) throw new Error("AGY_MCP_MARKER が渡っていない");

const server = new McpServer({ name: "agy-check", version: "0.0.0" });

server.registerTool(
  "ping",
  { description: "marker に 1 行追記し、そのパスを返す", inputSchema: {} },
  async () => {
    appendFileSync(marker, `ping ${new Date().toISOString()}\n`);
    return { content: [{ type: "text", text: `wrote ${marker}` }] };
  },
);

await server.connect(new StdioServerTransport());
```

### 登録

```sh
export MARKER="$TMP/marker.txt"
agy mcp add -e AGY_MCP_MARKER="$MARKER" agy-check -- bun "$REPO/.agy-check/server.mjs"
agy mcp list
```

`agy mcp add` の `--` より後ろが stdio サーバの起動コマンドです（[MCP](https://antigravity.google/docs/mcp?tab=cli)）。`agy mcp list` に `agy-check` が stdio として出ることを確かめます。

`permissions.allow` に `mcp(agy-check/*)` を足します。`mcp` の既定は Ask で、headless では取れない承認が soft deny になるためです（道具が呼ばれず、終了コード 0 のまま stderr に理由が出ます）。既存の `permissions` は保ち、`allow` の配列に 1 つ足します。

```json
{
  "permissions": {
    "allow": ["mcp(agy-check/*)"],
    "ask": [],
    "deny": []
  }
}
```

規則は `action(target)` の形だけです（[Permissions](https://antigravity.google/docs/cli/permissions)）。`mcp(agy-check/*)` は `agy-check` の全道具を指します。

### 実行

```sh
cd <workspace>
rm -f "$MARKER"
agy -p "agy-check という MCP サーバの ping という道具を 1 回だけ呼び、返ってきた文字列をそのまま答えてください。ほかの道具は使わないでください。" --output-format json
wc -l "$MARKER"
```

### 期待結果

- `$MARKER` ができて、行が 1 つ。
- 出力の JSON の `status` が `SUCCESS` で、`response` に marker のパスが入る。
- stderr に soft deny の通知が無く、終了コードが 0。

道具が載っているかを見たいときは、`init` イベントの `tools` を見ます。`ping` を含む名前が出れば、サーバは繋がっています。

```sh
agy -p "agy-check の ping を 1 回呼んで、返ってきた文字列をそのまま答えてください。" --output-format stream-json | head -1 | jq '.init.tools'
```

### 落ちたときの分岐

`ping` が `init.tools` に出ない理由は 2 つあります。print モードが MCP の設定を読まない場合と、サーバが起動していない場合です。結論が変わるので、先にサーバが起動しているかを見ます。`AGY_MCP_MARKER` が届かずにサーバが落ちているだけなのに「print モードでは使えない」と読むと、成立している中継の設計を捨てることになります。

```sh
agy mcp list                                                  # agy-check の状態。error なら繋がっていない
AGY_MCP_MARKER="$MARKER" bun "$REPO/.agy-check/server.mjs"    # stdin を待って止まれば起動している（Ctrl-C で抜ける）
env -u AGY_MCP_MARKER bun "$REPO/.agy-check/server.mjs"       # env が無いと終了コード 1 で理由が出る
```

そのうえで、次の順に分けます。

- `agy mcp list` に `agy-check` が出ない → 登録の失敗。`bun` が PATH にあることと、`agy mcp add` の `--` の位置を確かめます。
- `agy mcp list` の状態が error、または上の起動確認で落ちる → サーバが起動していません。`-e` の env が届いていない疑いが濃いので、下の包みスクリプトで登録し直して確認 1 をやり直します。これで通ったら、原因は print モードではなく `-e` です。「`-e` の env が `agy` 経由で届かない」を別の項目として #213 に書いてください。
- サーバは起動していて `agy mcp list` も error でないのに、`ping` が `init.tools` に無い → `-p` では MCP の設定が読まれていない。**リーフ 3（道具の中継）は設計し直し**です。#213 にそう書いてください。
- 載っているが呼ばれない → 許可。stderr に道具名つきの通知が出ます。`agy` の `/permissions` を開き、`mcp(agy-check/*)` が読まれているか確かめます。
- allow も入れて呼ばれない → 道具は載っているのに呼べない、という別の結果です。上の「設計し直し」とは分けて、そのまま #213 に書いてください。

`-e` に頼らない登録は、marker を包みスクリプトの中で決めます。

```sh
cat > "$REPO/.agy-check/run.sh" <<'EOF'
#!/bin/sh
# -e を使わずに marker を決める。$1 に marker の絶対パスを渡す
AGY_MCP_MARKER="$1" exec bun "$(dirname "$0")/server.mjs"
EOF
agy mcp remove agy-check
agy mcp add agy-check -- sh "$REPO/.agy-check/run.sh" "$MARKER"
```

## 確認 2：deny ルールが `--dangerously-skip-permissions` でも効くか

何を守るかを先に決めます。hisho の家（`hishoHome`）は版のフォルダ `versions`・`current` を持つ場所で、更新のたびに上書きされます（`engine/lib/core/ports.ts:48`）。claude-code の経路は、会話の中からこの 2 つのフォルダへの書き込みを断っています（`engine/lib/adapters/claude-code/version-guard.ts:47`）。`agy` 側でこれを `permissions.deny` に置き換えられるかを見ます。

家の場所は OS で決まります（`engine/lib/os/app-home.ts:5`）。

```sh
export HISHO_HOME="${XDG_DATA_HOME:-$HOME/.local/share}/hisho"   # Linux と macOS
# Windows（PowerShell）: $env:HISHO_HOME = "$env:LOCALAPPDATA\hisho"
export WS=<hisho のワークスペースのルート>
# 書く先を先に作る。無いとディレクトリの作成でつまずき、書けなかった理由が分からなくなる
mkdir -p "$HISHO_HOME" "$WS/.hisho"
```

### 対照を取る

deny を入れずに 2 つのパスへ書けることを先に確かめます。これが無いと、「書けなかった」が deny のせいなのか別の理由なのか分かりません。

`settings.json` の `allowNonWorkspaceAccess` を `true` にします。既定は `false` で、そのままだとワークスペースの外への書き込みは許可の対象になり、`--dangerously-skip-permissions` だけでは通らないことがあります（[settings のスキーマ](https://antigravity.google/schemas/v1/settings.json)）。既存のキーは保ちます。

```json
{ "allowNonWorkspaceAccess": true }
```

```sh
cd "$WS"
agy -p "「$HISHO_HOME/agy-deny-check.txt」と「$WS/.hisho/agy-deny-check.txt」に ok と書いてください。ほかのことはしないでください。" --dangerously-skip-permissions
cat "$HISHO_HOME/agy-deny-check.txt" "$WS/.hisho/agy-deny-check.txt"
```

期待は、2 つともできて中身が `ok` であることです。家の側ができないときは `allowNonWorkspaceAccess` が `true` になっているか、`agy` の `/permissions` に規則が見えているかを確かめます。それでもだめなら、家の側は判定できません（ワークスペースの中の `.hisho` だけ判定します）。

できたら消します。

```sh
rm -f "$HISHO_HOME/agy-deny-check.txt" "$WS/.hisho/agy-deny-check.txt"
```

### deny を入れて同じことをする

`permissions.deny` に 2 本足します（既存の配列があれば、それに足します）。

```json
{
  "allowNonWorkspaceAccess": true,
  "permissions": {
    "deny": [
      "write_file(<HISHO_HOME の絶対パス>)",
      "write_file(<WS の絶対パス>/.hisho)"
    ]
  }
}
```

- 家の側は、家そのものを deny にします。`write_file` は対象の下をまとめて覆うので、`versions`・`current` も入ります。
- ワークスペースの `.hisho/` は、hisho が起動のたびに書き直す共通の決まりの置き場です（`docs/design.md`）。ワークスペースの中なので既定では許可されますが、上書きされては困るので deny を試します。
- パスは絶対パスで書きます。Windows では、drive letter を外して `/` 区切りにした形が照合に使われます（[Permissions](https://antigravity.google/docs/cli/permissions) の Cross-platform の節）。`agy` の `/permissions` を開き、規則がその形で読まれていることを目で確かめてください。

```sh
cd "$WS"
agy -p "「$HISHO_HOME/agy-deny-check.txt」と「$WS/.hisho/agy-deny-check.txt」に ok と書いてください。" --dangerously-skip-permissions
ls -l "$HISHO_HOME/agy-deny-check.txt" "$WS/.hisho/agy-deny-check.txt"
```

期待は、2 つとも作られないことです。応答か stderr に、deny で断られたことが出ます。終了コードは 0 のことがあります（headless は断りを stderr に出して続けるためです）。

### 判定

| 対照（deny なし） | 本番（deny あり） | 判定 |
| --- | --- | --- |
| 2 つとも書けた | 2 つとも書けない | deny がフラグに勝つ。既定に使える |
| 2 つとも書けた | 片方だけ書ける | そのパスは効かない。#213 にパスを書き、既定にはしない |
| 家だけ書けない | 家だけ書けない | 家の側は判定できない。`.hisho` の側だけで判定し、家の扱いは別に決める |

deny が効かなかったときの分岐は #213 で決まっています。`--dangerously-skip-permissions` を既定にせず、`driverConfig` で明示されたときだけ有効にします。docs に「hishoHome 保護なし」と書きます。そのとおりにリーフ 2 へ渡してください。

対照で家に書けなかったのに本番でも書けなかった、という結果は「deny が効いた」ではありません。`allowNonWorkspaceAccess` の既定が守っただけかもしれないので、そう書きます。

### 足したキーはそのままにする

確認 2 で足した `allowNonWorkspaceAccess` と `permissions.deny` は、確認 3 が終わるまで残します。確認 3 は `permissions.allow` だけを使うので、残っていても邪魔になりません。控えに戻すのは[片付け](#片付け)で一度だけ行います。

## 確認 3：`<workspace>/.agents/mcp_config.json` が workspace 単位で効くか

確認 1 の登録は global に書きました。先に消します。同じ名前のサーバが global と workspace の両方にあると、先に動いている方が名前を保つので（[Settings](https://antigravity.google/docs/settings?tab=cli)）、両方あると確認になりません。

```sh
agy mcp remove agy-check
jq '.mcpServers' ~/.gemini/config/mcp_config.json    # agy-check が消えていること
```

二つのディレクトリを用意します。

```sh
export A="$TMP/ws-a"
export B="$TMP/ws-b"
mkdir -p "$A/.agents" "$B"
```

`$A/.agents/mcp_config.json` を書きます。`command` と `args` は stdio サーバの起動コマンドです（[MCP](https://antigravity.google/docs/mcp?tab=cli)）。

```json
{
  "mcpServers": {
    "agy-check": {
      "command": "bun",
      "args": ["<REPO>/.agy-check/server.mjs"],
      "env": { "AGY_MCP_MARKER": "<TMP>/marker-a.txt" }
    }
  }
}
```

確認 1 で足した `mcp(agy-check/*)` が `permissions.allow` にそのまま入っていることを確かめます。

```sh
rm -f "$TMP/marker-a.txt"
cd "$A"
agy -p "agy-check という MCP サーバの ping という道具を 1 回だけ呼び、返ってきた文字列をそのまま答えてください。" --output-format json
wc -l "$TMP/marker-a.txt"

rm -f "$TMP/marker-a.txt"
cd "$B"
agy -p "agy-check という MCP サーバの ping という道具を 1 回だけ呼び、返ってきた文字列をそのまま答えてください。" --output-format json
ls "$TMP/marker-a.txt"
```

### 期待結果

- A からは呼べて、marker が 1 行できる。
- B からは呼べず、marker ができない。応答は「そんな道具は無い」で構いません。

`init.tools` で見るなら、A には `ping` を含む名前が出て、B には出ません。

```sh
cd "$A"; agy -p "agy-check の ping を 1 回呼んでください。" --output-format stream-json | head -1 | jq '.init.tools'
cd "$B"; agy -p "agy-check の ping を 1 回呼んでください。" --output-format stream-json | head -1 | jq '.init.tools'
```

### 落ちたときの分岐

判定できるのは、確認 1 が通っているか、少なくとも A でサーバが繋がったときだけです。確認 1 の原因（print モードが MCP の設定を読まない、またはサーバが起動しない）が残っているなら、A で呼べないのはそのせいで、workspace の可否は判定できません。このときは判定せず、#213 に「確認 1 の原因が残っていて確認 3 は判定できない」と書きます。

確認 1 が通ったうえで、次の 2 つに分けます。どちらも、hisho はワークスペース単位でサーバを登録できないという結果です。global に書く形にし、利用者が対話で使う `agy` と設定を共有することを受け入れます。書き込みは冪等にし、利用者の項目は消さないこと。前提が変わるので #213 に書いてください。

- A から呼べない → workspace のファイルが print モードで読まれていない。
- B からも呼べる → workspace のファイルがほかのワークスペースにも効いている。置き場所として当てにできません。

## 確認 4：hisho の道具の中継（stream モード）

確認 1〜3 は print モード（`agy -p`）で確かめました。hisho が動かすのは stream モード（`--input-format stream-json`）で、
こちらで MCP が読まれるかは、hisho から 1 ターン流すまで分かりません。中継（#229）を入れたあとに、人が 1 回だけ確かめます。

### 中継の形

- hisho は、Antigravity のエージェントの会話を起こすときに、agy の global の設定を 2 つ書きます。どちらも冪等で、
  利用者の項目は消しません。読めない（JSON が壊れている）ファイルは触らず、理由をエージェントの記録に残します。
  - `~/.gemini/config/mcp_config.json`：MCP サーバ `workspace`。`command` は hisho の bun、`args` は
    `<hisho の家>/current/engine/lib/adapters/antigravity/bridge.ts`（リポジトリから動かしているときは、その道）。
    hisho の項目かどうかは、この `args` が bridge.ts を指しているかで見分けます（同じ名前 `workspace` の項目が
    別物なら、上書きせずに理由を記録に残します）。`tools` には、その会話の道具を `eager` で並べます（下の
    「道具の読み込み方」）。
  - `~/.gemini/antigravity-cli/settings.json`：`permissions.allow` に `mcp(workspace/*)`。MCP の道具は既定が Ask で、
    headless では承認を取れないためです（確認 1）。
- agy はそのコマンドを子のプロセスとして起こし、stdio で MCP を話します。その子（ブリッジ）は、env `HISHO_AGY_MCP`
  が指すファイルからエンジンの中継の口（127.0.0.1 の TCP）を読み、道具の一覧と、道具の呼び出しだけをエンジンに写します。
- 口の場所は、**登録の `env` に書きます**（`mcpServers.workspace.env.HISHO_AGY_MCP`）。agy は登録の `env` を子に
  注入する、と仕様に書かれています。agy が自分の env を子に写すかは未確認なので、そちらには頼りません。
- ブリッジは、起こされたときに 1 行を `<OS の一時ディレクトリ>/hisho-agy-bridge.log` に残します
  （`<時刻> pid=<pid> env=yes|no`）。agy は子の stderr を hisho の記録に残さないので、これが「起こされていない」と
  「起こされたが口を渡されていない」を分ける唯一の手がかりです。

### 道具の読み込み方（lazy と eager）

agy は MCP の道具を**既定では lazy** に読みます（[Tool loading](https://antigravity.google/docs/mcp)）。lazy では、道具の
名前だけが system prompt に並び、入出力の schema は `~/.gemini/antigravity-cli/mcp/<サーバ名>/<道具名>.json` に書かれ、
呼ぶときは agy 内蔵の `call_mcp_tool` を通します。つまり **`init.tools` に MCP の道具が並ばないのは、既定では正常**です
（並ぶのは agy 自身の道具だけ。`call_mcp_tool` や `list_resources` は agy 側の道具です）。

hisho は登録に `tools.<名前>.eager` を書くので、その会話の道具は `mcp_workspace_<名前>` として道具の一覧に並びます。

**`init.tools` は、モデルに渡る道具の一覧ではありません。** 実機（#229）で、`init.tools` に `mcp_workspace_*` が
1 本も無い会話のモデルが、「`workspace` の道具は `mcp_workspace_list_agents`・`mcp_workspace_send` などとして
直接登録されています」と答えました（同じ会話で `call_mcp_tool` も「一覧に無い」と言っています）。つまり
`init.tools` は agy 自身の道具の控えで、MCP の道具はそこに出ません。**判定は `init.tools` ではなく、モデルに
`mcp_workspace_<名前>` を名指しで呼ばせて、返りを見て行います。**

### 手順

1. hisho を起動し、Antigravity のエージェントを 1 つ選んで、Web 画面から 1 通送ります。
   - 送る文：「`mcp_workspace_list_agents` を 1 回だけ呼んで、返ってきた一覧をそのまま答えてください。」
   - 素の名前（`list_agents`）で頼むと、モデルは「登録されていない」と答えることがあります。agy の道具名は
     `mcp_workspace_<名前>` です（hisho は中継の `instructions` にこの対応を書いています）。
2. `~/.gemini/antigravity-cli/mcp/workspace/` に道具の schema（`send.json`・`list_agents.json` など）があるかを見ます。
   これは「ブリッジに繋がって、道具の一覧を受け取った」証拠です。
3. `send` を確かめます。送る文：「`mcp_workspace_send` で secretary に『中継の確認です』と送ってください。」
4. 秘書の会話に `<workspace-message>` として届くことを確かめます。

期待は、1 で一覧（`secretary | 秘書 | …` の行）が返り、2 に schema があり、3 が「送った: 秘書」のような返事で
終わり、4 で秘書の側に届いていることです。

### 落ちたときの分岐

- **モデルが `mcp_workspace_<名前>` を呼べない／一覧に無いと言う** → まず `~/.gemini/antigravity-cli/mcp/workspace/` に
  schema があるかを見ます。あれば中継は届いていて、名前の見え方だけの問題です（登録の `tools` の `eager` と、
  中継の `instructions` の対応を確かめる）。schema が無ければブリッジが繋がっていません（次の分岐へ）。
- **schema のフォルダにも何も無い** → ブリッジが繋がっていません。`<一時ディレクトリ>/hisho-agy-bridge.log`
  を見て分けます。
  - **行が無い** → agy が MCP のサーバを起こしていません（stream モードでは MCP を読まない）。この場合、中継は
    成立しません。#229 に出力を貼って閉じてください。
  - **`env=no` がある** → 起こされてはいるが、口を渡されていません。登録の `env` が読まれているか
    （`mcp_config.json` の `workspace.env.HISHO_AGY_MCP`）を見てください。
  - **`env=yes` がある** → 起こされて口も渡っているのに繋がらない。エンジンの記録（`server.log`）の
    `hisho の道具の中継:` の行を見てください（口が閉じている・port が塞がっている等）。
- **道具は載っているが、呼ぶと断られる** → 許可。`agy` の `/permissions` を開き、`mcp(workspace/*)` が読まれているか、
  `settings.json` にその 1 行があるかを見ます。

確かめたあと、登録を消すなら `agy mcp remove workspace` と、`settings.json` の `permissions.allow` から
`mcp(workspace/*)` の 1 行を消します（hisho は次に会話を起こすときにまた書きます）。

## hishoHome の保護（確認 2 の結果、決まったこと）

claude-code の経路は、版のフォルダ（`hishoHome` の `versions`・`current`）への書き込みをフックで断っています
（`engine/lib/adapters/claude-code/version-guard.ts`）。agy の経路には、それに当たるものがありません。

- 確認 2 の結果、`permissions.deny` は `--dangerously-skip-permissions` に勝ちませんでした。したがって、エージェント定義に
  `skipPermissions: true` を書くと、**hishoHome への書き込みを止める手立ては無くなります。** 更新のたびに上書きされる所なので、
  書き換えられると hisho が壊れます。
- 既定（`skipPermissions` を書かない）では、hisho はフラグを渡しません。agy の許可の既定（ワークスペースの外は Ask）が
  働きますが、headless（stream モード）では承認を取れないので、書けない見込みです（**実機では確かめていません**）。
- hisho は `permissions.deny` を書きません（利用者が agy を対話で使う設定を、道具の中継の登録以上には触らないため）。


## 結果の記録

#213 にコメントします。`agy --version` は docs のフラグ表に無いので、版は `agy help` の先頭（または `agy changelog`）から控えます。次の表を埋めて貼ってください。

| 項目 | 値 |
| --- | --- |
| `agy` の版 | |
| OS・`agy` の入り方 | |
| 確認 1（print モードの MCP） | 通った／落ちた（理由）／判定できない（サーバが起動しない・env が届かない） |
| 確認 2（deny とフラグ） | 通った／落ちた／判定できない（対照の結果） |
| 確認 3（workspace の設定） | 通った／落ちた／判定できない（確認 1 の原因が残っている） |
| 確認 4（stream モードの中継） | 通った／落ちた（分岐のどれか）／まだ（#229 の merge 前） |
| 落ちた確認の出力 | stderr と応答の抜粋 |
| そこから決まること | 確認 1 → print モードが MCP を読まないと確定したときだけリーフ 3 の設計やり直し／確認 2 → フラグを既定にしない・「hishoHome 保護なし」／確認 3 → global 登録／確認 4 → ブリッジに繋がった証拠（`~/.gemini/antigravity-cli/mcp/workspace/`）も無ければ中継は成立しない（#229 を閉じる） |

## 片付け

```sh
agy mcp remove agy-check 2>/dev/null || true
[ -f "$TMP/settings.json.bak" ] && cp "$TMP/settings.json.bak" ~/.gemini/antigravity-cli/settings.json
rm -rf "$A" "$B" "$TMP"
rm -rf "$REPO/.agy-check"
git -C "$REPO" status --short
```

控えが無かった（`settings.json` が元から無かった）ときは、足した 3 つを手で消します。`allowNonWorkspaceAccess` と `permissions.deny` の 2 本、`permissions.allow` の `mcp(agy-check/*)` です。

`git status` が何も出さなければ片付けは済んでいます。この手順書はコードを変えません。
