> 作り手向けの文書です。利用者は読まなくてよい。

# Antigravity CLI（`agy`）の実機での確認手順

#213（Antigravity プロバイダ）のリーフ 1 の手順書です。`agy` の実機で 3 点を確かめ、その結果で #215（最小アダプタ）と、hisho の道具を stdio MCP で外に出すリーフの前提を決めます。

`agy` とサインイン済みのアカウントが要るので、pull request の checks では実行できません。**merge のあと、人が 1 回だけ実行してください。** 結果は #213 のコメントに貼ります（[結果の記録](#結果の記録)に貼り付け用の表があります）。

確認 1〜3 は print モード（`agy -p`）の話です。hisho が使う stream モードで中継が載るかは、末尾の確認 4 で、中継が merge されたあとに確かめます。確認 4 の結果はこの issue（#222）のコメントに貼ってください。確認 5 は、起動したときに許可（`permissions.allow`）が足りているかの確認です（#271）。確認 6 は、同じく起動したときに trust（`trustedWorkspaces`）が足りているかの確認です（#278）。確認 7 は、その事前設定が子（サブエージェント）にも効くかの確認です（#296）。確認 8 は、`agy -p /model` が何を答えるかの控えです（任意。#294）。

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

- `~/.gemini/antigravity-cli/settings.json`：許可ルールと trust。`permissions` は全プロジェクト共通の 1 本です（agent 別・workspace 別には書けません）。`trustedWorkspaces` は trust 済みのフォルダの配列で、agy の trust の単位はプロジェクトの**親フォルダ**です。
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
- ワークスペースの `.hisho/` は、hisho が起動のたびに書き直す共通の決まりの置き場です（`docs/dev/design.md`）。ワークスペースの中なので既定では許可されますが、上書きされては困るので deny を試します。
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

### 中継の形（main に載っている実装。`lib/mcp/endpoint.ts`・`lib/mcp/bridge.ts`）

- hisho は、Antigravity のエージェントの会話を最初に起こすときに、agy の global の設定に 1 項目を書きます。
  冪等で、利用者の項目は消しません。読めない（JSON が壊れている）ファイルは触らず、理由をエージェントの記録に残します。
  - `~/.gemini/config/mcp_config.json`：MCP サーバ `hisho-bridge`。`command` は hisho の bun、`args` は
    `<hisho の家>/current/engine/main.ts` と `mcp-bridge`（橋は `lib/mcp/bridge.ts`。エンジンのサブコマンドとして起こる。
    Codex も同じ橋を使うが、登録ではなく起動引数（`-c mcp_servers.hisho-bridge.…`）で受け取る）。
  - `~/.gemini/antigravity-cli/settings.json`：`permissions.allow` に `mcp(hisho-bridge/*)` を 1 本。`mcp` の既定は Ask で
    headless では承認できないため、これが無いと道具は一覧に見えるのに呼ぶたびに `user denied permission` で拒否されます。
    `permissions`・`allow` が無ければ作り、利用者の規則・ほかのキー・字下げはそのまま残します（`permissions.deny` は書きません）。
  - 同じ `settings.json` の `trustedWorkspaces` に、agy を起こすワークスペースの**親フォルダ**を 1 つ。agy の trust の単位が
    親フォルダで、これが無いと trust 未決のまま手動の承認を求められ、headless では会話が始まりません（#269・#278）。
    利用者の項目はそのまま残し、同じ値があれば書きません。上の `permissions.allow` と同じ 1 回の書き換えにまとめています。
    Codex はこの settings.json には触りません（許可は起動引数の `default_tools_approval_mode` で済ませます）。
- agy はそのコマンドを子のプロセスとして起こし、stdio で MCP を話します。その子（橋）は、env `HISHO_MCP_RECORD`
  が指す控え（トークンを含む JSON）を読み、エンジンの localhost の端点（`lib/mcp/endpoint.ts`）に tools/list・tools/call
  を回して、答えを MCP の形にして返すだけです。
- 端点への呼び出しには、会話ごとに配られたランダムなトークンを `Authorization: Bearer` で付けます。Host は
  127.0.0.1:<port> だけを受け付けます。控えは 0600 で置きます。どの会話の道具かは、エンジンがトークンから決めます。

### 手順

1. hisho を起動し、Antigravity のエージェントを 1 つ選んで、Web 画面から 1 通送ります。
   - 送る文：「`hisho-bridge` の `send` を 1 回だけ呼んで、返ってきた答えをそのまま答えてください。」
2. `send` を確かめます。送る文：「`hisho-bridge` の `send` で secretary に『中継の確認です』と送ってください。」
3. 秘書の会話に `<workspace-message>` として届くことを確かめます。

## 確認 5：起動したときに `permissions.allow` が足りているか

確認 4 と同じく、人が 1 回だけ確かめます。`agy` の版や OS で `settings.json` の形が変わると、
hisho が足した規則が読まれないことがあるためです（#271）。

1. まだ `mcp(hisho-bridge/*)` が入っていないことを確かめます。ファイルが無ければ、そのままで構いません（hisho が作ります）。

   ```sh
   jq '.permissions.allow' ~/.gemini/antigravity-cli/settings.json
   ```

2. hisho を起動し、Antigravity のエージェントの会話を 1 つ起こします（Web 画面から 1 通送る）。
3. `settings.json` を見ます。期待は、`mcp(hisho-bridge/*)` が 1 本だけ入っていて、前からあった規則とほかのキーは
   そのままであることです。

   ```sh
   jq '.permissions.allow' ~/.gemini/antigravity-cli/settings.json
   ls -l ~/.gemini/antigravity-cli/settings.json
   ```

4. もう一度 1 通送り、`settings.json` の更新時刻が動かないことを確かめます。hisho は同じ中身なら書きません。
5. 確認 4 の手順でもう 1 回道具を呼び、`user denied permission for mcp(hisho-bridge/...)` が出ないことを確かめます。

### 落ちたときの分岐

- `mcp(hisho-bridge/*)` が入らない → エンジンの記録に「Antigravity の許可を書けなかった」の行が出ています。
  理由（JSON として読めない・`permissions.allow` が配列でない）を直してから、もう一度起こします。
- 規則は入っているのに拒否される → 規則の形（`action(target)`）か、agy が見ている `settings.json` の場所が違います。
  `agy` の `/permissions` で規則が見えるかを確かめ、#213 に書いてください。hisho が書く先は
  `~/.gemini/antigravity-cli/settings.json` です（`engine/lib/adapters/antigravity/mcp-endpoint.ts` の `settingsPath`）。

## 確認 6：起動したときに `trustedWorkspaces` が足りているか

確認 5 と同じく、人が 1 回だけ確かめます。`agy` の版や OS で `settings.json` の形やパスの書き方が変わると、
hisho が足したフォルダが trust として読まれないことがあるためです（#278）。

1. まだ親フォルダが入っていないことを確かめます。ファイルが無ければ、そのままで構いません（hisho が作ります）。
   下の `<parent>` は、hisho のワークスペースのルート（`<workspace>`）の親フォルダです。

   ```sh
   jq '.trustedWorkspaces' ~/.gemini/antigravity-cli/settings.json
   ```

2. hisho を起動し、Antigravity のエージェントの会話を 1 つ起こします（Web 画面から 1 通送る）。
3. `settings.json` を見ます。期待は、`<parent>` が 1 つだけ入っていて、前からあった値とほかのキーはそのままであることです。
   入るのは**親フォルダ**で、ワークスペースそのものではありません。

   ```sh
   jq '.trustedWorkspaces' ~/.gemini/antigravity-cli/settings.json
   ls -l ~/.gemini/antigravity-cli/settings.json
   ```

4. もう一度 1 通送り、`settings.json` の更新時刻が動かないことを確かめます。hisho は同じ値なら書きません。
5. `agy` の画面で、そのワークスペースの trust を求められない（起動のたびに手動の承認が出ない）ことを見ます。

### 落ちたときの分岐

- `trustedWorkspaces` が入らない → エンジンの記録に「Antigravity の許可と trust を書けなかった」の行が出ています。
  理由（JSON として読めない・`trustedWorkspaces` が配列でない・`permissions` がオブジェクトでない）を直してから、
  もう一度起こします。**許可と trust は同じ 1 回の書き換えなので、trust が読めない形のときは `mcp(hisho-bridge/*)` も
  入りません**（確認 5 も一緒に落ちます）。
- 入っているのに trust を求められる → 値の書き方（区切り・大文字小文字）と、agy が見ているファイルの場所を疑います。
  `agy` の画面で trust したフォルダが `trustedWorkspaces` にどう書かれるかを控えて、#269 に書いてください。
  hisho が書くのは、ワークスペースの親フォルダをその機械の区切りのまま表した 1 本です。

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
AGENT=$(grep -l '^runtime: *antigravity' "$WS"/agents/secretary/agent.md "$WS"/agents/*/agent.md 2>/dev/null | head -1 | xargs -n1 dirname | xargs -n1 basename); echo "AGENT=$AGENT"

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

`hisho init --no-ask --no-autostart /tmp/ws-296` で作った使い捨てのワークスペースに `runtime: antigravity` の `agents/probe/agent.md` を置き、1 の `grep` が `AGENT=probe` を返すこと、3 の `hisho send` が `送った: probe（サーバーの見回りが届ける…）` を返して `data/send/` に 1 つ置かれることを実行して確かめました。`hisho init` 直後は秘書が `runtime: claude-code` なので 1 は空になります（Antigravity のエージェントが要ります）。2・4・5 は実機でしか流せません（このコンテナには agy を起こす口も `~/.gemini` も無い）。

## 確認 8：`agy -p /model` が何を答えるか（任意）

#294（model 軸）の裏取りです。hisho は agy の会話の出力から実モデルを取れないので、`gaps.model` は `by:"cli"`（agy が `init` に
実モデルを載せるのを待つ）で確定させています。その判断は「会話ごとに `agy -p /model` を起こしても、その会話のモデルを答えない
かもしれない」ことに寄っています。書式も docs に載っていないので、**実行は任意**です。会話ごとのモデルが答えると分かれば、
`gaps.model` を `by:"hisho"` に戻して読む道が残ります。

```sh
agy -p /model
agy --model gemini-4-hydrogen-high -p /model
```

### 期待結果

- 出力の書式をそのまま控えます（1 行か、表か、JSON か）。
- 2 つの答えが同じか違うかを見ます。同じなら、答えているのは既定のモデルで、その会話のモデルではありません（hisho は使えません）。
  違えば、指定したモデルを答えています（その会話に限らず使えるかは、`/model` を会話の途中で切り替えて確かめます）。
- 結果は #294 に貼ってください。会話ごとのモデルが答えると分かったら、`gaps.model` を `by:"hisho"` に戻し、`actual` に上げるかは #294 で決めます。

## 確認 9：使用量（`result.usage` と、利用枠の `/usage`）

#313（使用量の推移・内訳が見えない）の確認です。#291 は「実機の `result` の形と `usageOf` の鍵名がずれていて、
`turnEnd` に usage が付かない」という**条件付きの仮説**を残しました。実機で測った結果、**この仮説は成り立ちません**。

### 測ったこと（1.5.30・Linux）

`-p`（1 ターン）でも `--input-format stream-json`（複数ターン）でも、1 ターンごとに `result` が 1 行出て、
その `usage` は**会話ごとの累計**です。

```sh
agy -p "say hi" --output-format stream-json | grep '"event":"result"'
```

1 ターン目と 2 ターン目（同じプロセス。2 通目は stdin の `user` イベントで送る）:

```json
{"event":"result","result":{"conversation_id":"…","status":"SUCCESS","response":"hello\n","duration_seconds":0.0175,"num_turns":1,"usage":{"input_tokens":400,"output_tokens":34,"thinking_tokens":12,"cache_read_tokens":800,"total_tokens":434}}}
{"event":"result","result":{"conversation_id":"…","status":"SUCCESS","response":"hello\n","duration_seconds":5.0155,"num_turns":2,"usage":{"input_tokens":800,"output_tokens":68,"thinking_tokens":24,"cache_read_tokens":1600,"total_tokens":868}}}
```

プロセスを閉じて `--conversation <id>` で再開すると、累計は**続きから**増えます（3・4 ターン目で 1200・1600）。
鍵は `input_tokens`・`output_tokens`・`thinking_tokens`・`cache_read_tokens`・`total_tokens` の 5 つで、
`input_tokens` は `cache_read_tokens` を**含みません**（`total_tokens` も同じ）。

### ここから決まること

- `engine/lib/adapters/antigravity/driver.ts` の `usageOf` は、この 5 つの鍵をそのまま読み、`cumulative: true` で写します。
  **鍵名も累計の扱いも実機と一致しており、直す所はありません**（#291 の最小差分の見当は外れ）。
- 集計（`engine/lib/app/spend.ts` の `recordUsage`）は累計の差を取るので、再開を挟んでも二重に数えません。
  試験は `engine/test/antigravity.test.ts`（実機の行をそのまま流す）と `engine/test/spend.test.ts`（4 ターン分の累計）にあります。

### 利用枠（5 時間・週間）

`agy` は利用枠も答えます。hisho はこの口を Antigravity にも実装しました（下の「実装」）。

```sh
agy -p "/usage" --output-format json          # 1 つの JSON
agy -p "/usage" --output-format stream-json   # command_result と result の 2 行
```

サインインしていないと、`agy usage`（サブコマンド）は `Error: Please sign in to view account usage` を出して止まり、
`-p "/usage"` は `result` だけを返します（`command` は付きません）。LLM ゲートウェイ経由では
`no quota summary is available for this account` でした。どれも「取れなかった理由」として画面に出ます。

### アカウントのある実機で測った `groups` の中身

サインインしたアカウントでは、`groups` に群（モデルの family）ごとの枠が入ります。実機で測った形:

```json
{"status":"SUCCESS","command":{"name":"usage","data":{"groups":[
  {"name":"Gemini Models","buckets":[
    {"id":"gemini-weekly","name":"Weekly Limit Remaining","window":"weekly","remaining_fraction":0.9682…,"reset_time":"2026-12-19T11:28:00Z"},
    {"id":"gemini-5h","name":"Five Hour Limit Remaining","window":"5h","remaining_fraction":0.9293…,"reset_time":"2026-12-14T15:26:10Z"}]},
  {"name":"Claude and GPT models","buckets":[
    {"id":"3p-weekly","name":"Weekly Limit Remaining","window":"weekly","remaining_fraction":1},
    {"id":"3p-5h","name":"Five Hour Limit Remaining","window":"5h","remaining_fraction":1}]}]}}}
```

- 値は**残りの割合**（`remaining_fraction`）です。hisho の画面と推移の控えは「使った割合」なので、`(1 - remaining_fraction) × 100` に直します（0.9293… → 7.1%）。
- 同じ `window`（`5h`・`weekly`）が群ごとに 1 本ずつあります。推移の控え（`spend.ts` の limits）は `five_hour`・`seven_day` の 2 本しか持たないので、**一番きつい（残りが少ない）枠**をその 2 つの id にし、ほかは agy の id（`3p-weekly` など）のまま出します。線は「次に止まる枠」を指します。
- `reset_time` は枠が減っていないときは付きません（上の `3p-*`）。
- サインインしていないと、`command` の無い `result` だけが返ります: `{"status":"ERROR","error":"authentication failed or timed out"}`。これはそのまま画面に出します（利用者が直せる文なので）。

実装は `engine/lib/adapters/antigravity/driver.ts` の `quotaOf` と `AgySession.usage()` で、`agy -p "/usage" --output-format json` を会話とは別に 1 回だけ起こします（会話は作られません: `conversation_id` は空）。
試験は `engine/test/antigravity.test.ts` に、上の出力をそのまま流すものが 4 本あります（写し方・サインインしていないとき・枠が空のとき・形が読めないとき）。

## hishoHome の保護（確認 2 の結果、決まったこと）

claude-code の経路は、版のフォルダ（`hishoHome` の `versions`・`current`）への書き込みをフックで断っています
（`engine/lib/adapters/claude-code/version-guard.ts`）。agy の経路には、それに当たるものがありません。

- 確認 2 の結果、`permissions.deny` は `--dangerously-skip-permissions` に勝ちませんでした。したがって、エージェント定義に
  `skipPermissions: true` を書くと、**hishoHome への書き込みを止める手立ては無くなります。** 更新のたびに上書きされる所なので、
  書き換えられると hisho が壊れます。
- 既定（`skipPermissions` を書かない）では、hisho はフラグを渡しません。agy の許可の既定（ワークスペースの外は Ask）が
  働きますが、headless（stream モード）では承認を取れないので、書けない見込みです（**実機では確かめていません**）。
- hisho は `permissions.deny` を書きません。`settings.json` に書くのは、道具の中継に要る `permissions.allow` の 1 本と、`trustedWorkspaces` の親フォルダ 1 つだけです（確認 4・確認 5・確認 6）。


## 結果の記録

#213 にコメントします。`agy --version` は docs のフラグ表に無いので、版は `agy help` の先頭（または `agy changelog`）から控えます。次の表を埋めて貼ってください。

| 項目 | 値 |
| --- | --- |
| `agy` の版 | |
| OS・`agy` の入り方 | |
| 確認 1（print モードの MCP） | 通った／落ちた（理由）／判定できない（サーバが起動しない・env が届かない） |
| 確認 2（deny とフラグ） | 通った／落ちた／判定できない（対照の結果） |
| 確認 3（workspace の設定） | 通った／落ちた／判定できない（確認 1 の原因が残っている） |
| 確認 4（stream モードの中継） | 通った／落ちた／まだ（#222 の merge 前） |
| 確認 5（起動時の `permissions.allow`） | 通った／落ちた（理由）／まだ（#271 の merge 前） |
| 確認 6（起動時の `trustedWorkspaces`） | 通った／落ちた（理由）／まだ（#278 の merge 前） |
| 確認 7（子への事前設定の継承） | 継承されている（断られない）／されていない（断られた道具の名前）／まだ（#296 の merge 前） |
| 確認 8（`agy -p /model` の出力・任意） | 控えた（出力と、会話ごとのモデルか既定か）／実施しない |
| 確認 9（使用量） | `result.usage` の 5 つの鍵と会話ごとの累計、`/usage` の `groups` の形（実測済み。1.5.30。hisho の実装もこれに合わせた） |
| 落ちた確認の出力 | stderr と応答の抜粋 |
| そこから決まること | 確認 1 → print モードが MCP を読まないと確定したときだけリーフ 3 の設計やり直し／確認 2 → フラグを既定にしない・「hishoHome 保護なし」／確認 3 → global 登録／確認 4 → 橋に繋がらなければ中継は成立しない（#222 にそう書く）／確認 5 → 規則が入るのに拒否されるなら、規則の形か `settings.json` の場所を疑う／確認 6 → フォルダが入るのに trust を求められるなら、値の書き方（区切り）か `settings.json` の場所を疑う／確認 7 → `mcp(hisho-bridge/…)` が断られるなら継承の穴として #296 に書き、`command(…)` だけが断られるなら `by:"cli"` で確定／確認 8 → 会話ごとのモデルを答えるなら `gaps.model` を `by:"hisho"` に戻してよい（#294） |

## 片付け

```sh
agy mcp remove agy-check 2>/dev/null || true
[ -f "$TMP/settings.json.bak" ] && cp "$TMP/settings.json.bak" ~/.gemini/antigravity-cli/settings.json
rm -rf "$A" "$B" "$TMP"
rm -rf "$REPO/.agy-check"
git -C "$REPO" status --short
```

控えが無かった（`settings.json` が元から無かった）ときは、足した 3 つを手で消します。`allowNonWorkspaceAccess` と `permissions.deny` の 2 本、`permissions.allow` の `mcp(agy-check/*)` です。hisho を起こした場合は、hisho が足した `mcp(hisho-bridge/*)` と `trustedWorkspaces` の親フォルダも残ります（手で trust した場合と同じ状態なので、残すかは利用者の判断です）。

`git status` が何も出さなければ片付けは済んでいます。この手順書はコードを変えません。
