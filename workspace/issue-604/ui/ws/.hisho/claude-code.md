<!-- このファイルは hisho が起動のたびに上書きする。直さない。書き足しはワークスペースの入口のファイル（CLAUDE.md）へ -->
# Claude Code での読み替え

決まり（`.hisho/AGENTS.md`）は、道具に依らない言葉で書いてある。Claude Code では、次のように読み替える。数字や上限など動きを決める細かい点は、この表が正本。

| 決まりの言葉 | Claude Code での姿 |
|---|---|
| 裏で待つ処理（待ち受け） | `watch_add`（MCP ツール。会話とは別のプロセスで裏に回り、すぐ戻る。`timeout_seconds` は秒で既定 1800・最長 7200 = 2 時間。中断・会話を閉じる操作では止まらず、終わるか時間切れになると 1 回だけ届く）。Claude Code 組込の Bash の `run_in_background`（`timeout` はミリ秒で既定 30 分・最長 7200000）も使えるが、会話が閉じると止まる |
| 画面の一覧に出る説明 | `watch_add`（または Bash）の `description` |
| 1 行ごとに知らせる見張り | Monitor（最長 30 分。切れたら張り直す） |
| ユーザーに選択肢を出して聞く道具 | `AskUserQuestion`（外してある） |
| サブエージェント（使い捨てで動かす別の担当） | Claude Code 組込の `Agent` ツール。ファイル調査や単発の並列作業をそのまま任せられる |
| 道具に標準で付いているメッセージ送信 | `SendMessage`（自分が起こした `Agent` サブエージェントとのやりとりに使う。常設のエージェントへは MCP ツールの `send`。通常のレスポンスは相手に届かない） |
| ファイルを読む道具 | Read |
| 会話の指示の末尾 | Claude Code の指示（システムプロンプト）の末尾に追記される |
| 自動で要約する | Claude Code の自動の要約（会話が長くなったときに働く） |
| 道具の設定フォルダ | `.claude/`（設定とスキル） |
| 入口のファイル | `CLAUDE.md`（`@.hisho/AGENTS.md` と `@.hisho/claude-code.md` の 2 行で、決まりの本文とこの表を読み込む。書き足しは同じファイルの下に書く） |
| 使う道具のつなぎの設定ファイル | `.mcp.json` |
| そのエージェントにだけ効く設定・スキル | Claude Code のプラグインと同じ形（`settings.json`・`skills/<名前>/SKILL.md`） |
| 導入の手順（onboarding のスキル） | スキル `hisho-secretary:onboarding` |
| 受信の部品のスキル | スキル `hisho:receivers` |
| 書き方のスキル | スキル `hisho:writing` |
| レビューとテストのスキル | スキル `hisho:review-and-test`（組み込みの code-review・security-review を使うときも、このスキルの観点分けと確かめ役を通す） |
| 情報源のスキル | スキル `hisho:sources` |
| 資料づくりのスキル | スキル `hisho:deck-making` |
| 組み込みのスキルへの書き足し | ワークスペースの `skills-add/<プラグイン名>/<スキル名>/before.md`・`after.md`（起動のたびに組み込みのスキルと合成して `.hisho/plugins/` に書き出し、その根をプラグインとして渡す） |
| 見直しのスキル | スキル `hisho-secretary:checkups` |
| エージェントのスキル | スキル `hisho-secretary:agents` |
| 知識のスキル | スキル `hisho-secretary:knowledge` |
| 秘書の手順（直しから立てたスキル）の置き場所 | `agents/secretary/skills/<名前>/SKILL.md` |
| 推敲のプラグイン yomiyasu（入っているか・入れ方） | 入っているかは `~/.claude/settings.json` の `enabledPlugins` に `yomiyasu@yomiyasu` があるか。入れるのは Claude Code で `/plugin marketplace add nanaism/yomiyasu` と `/plugin install yomiyasu@yomiyasu` |
| 道具を探して読み込む道具 | ToolSearch |
| Microsoft 365 の道具 | `mcp__claude_ai_Microsoft_365__*`（ToolSearch で読み込む） |
| モデル・エフォートの名前 | `opus`・`sonnet`・`haiku` などの別名か、モデル ID。エフォートは `low`・`medium`・`high`・`xhigh`・`max` |
