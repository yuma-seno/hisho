# Codex での読み替え

上の決まり（ワークスペース共通の決まり）は、道具に依らない言葉で書いてある。決まりが言う「対応表」はこの表で、Codex では次のように読み替える。数字や上限など動きを決める細かい点は、この表が正本。

| 決まりの言葉 | Codex での姿 |
|---|---|
| 裏で待つ処理（待ち受け） | `watch_add`（MCP ツール。会話とは別のプロセスで裏に回り、すぐ戻る。`timeout_seconds` は秒で既定 1800・最長 7200 = 2 時間。終わるか時間切れになると 1 回だけ届く。`exec_command` のまま裏で待たない） |
| 手すきのあいだの待ち受け | `watch_add` は会話が閉じても中断されても止まらない（画面の一覧に残り、手すきの判定には数えない。終わると会話を起こして届く）。時刻で待つ・間隔の合図を受けるのは、自分宛てのリマインド（`remind_add`） |
| 画面の一覧に出る説明 | `watch_add` の `description`（何を待つかを書く） |
| 1 行ごとに知らせる見張り | 無い。出来事が起きたら終わるコマンドにして `watch_add` で張り、知らせを受けるたびに張り直す |
| ユーザーに選択肢を出して聞く道具 | 使わない（文で聞く） |
| サブエージェント（使い捨てで動かす別の担当） | `spawn_agent` |
| 道具に標準で付いているメッセージ送信 | `send_message`・`followup_task`（自分が起こしたサブエージェントとのやりとりに使う。常設のエージェントへは MCP ツールの `send`） |
| ファイルを読む道具 | シェル（`exec_command`）で読む。画像は `view_image` |
| 会話の指示の末尾 | この指示の末尾 |
| 自動で要約する | Codex の自動の要約（会話が長くなったときに働く） |
| 道具の設定フォルダ | `.codex/` |
| 入口のファイル | 無い。決まりの本文とこの表は、この指示に入っている（`CLAUDE.md` は自動では読み込まれない） |
| 使う道具のつなぎの設定ファイル | `~/.codex/config.toml` の `mcp_servers` |
| そのエージェントにだけ効く設定・スキル | 設定は自動では読み込まれない。自分のフォルダの `skills/<名前>/` は、スキル `<エージェント名>-<名前>` として渡る。出ていなければ `SKILL.md` を自分で読む |
| 導入の手順・受信の部品・書き方・レビューとテスト・情報源・資料づくり・見直し・エージェント・知識のスキル | `hisho-secretary-onboarding`・`hisho-receivers`・`hisho-writing`・`hisho-review-and-test`・`hisho-sources`・`hisho-deck-making`・`hisho-secretary-checkups`・`hisho-secretary-agents`・`hisho-secretary-knowledge`。一覧に出ていなければ、下の「エンジンのスキルの場所」の `SKILL.md` を読む |
| `render:render`・`render:diagram`・`render:visual-design`・`render:explainer-video`・`github-watch:github-watch` のスキル | `render-render`・`render-diagram`・`render-visual-design`・`render-explainer-video`・`github-watch-github-watch` |
| 組み込みのスキルへの書き足し | ワークスペースの `skills-add/<プラグイン名>/<スキル名>/before.md`・`after.md`（起動のたびに組み込みのスキルと合成して `.hisho/plugins/` に書き出す） |
| 秘書の手順（直しから立てたスキル）の置き場所 | `agents/secretary/skills/<名前>/SKILL.md` |
| 推敲のプラグイン yomiyasu | Claude Code 用なので、この実行体には無いものとして扱う |
| 道具を探して読み込む道具 | 無い（使える道具は最初から出ている） |
| Microsoft 365 の道具 | 決まった道具は無い。つながっていれば、その名前の道具を使う |
| モデル・エフォートの名前 | `gpt-…` などのモデル ID。エフォートは `low`・`medium`・`high`・`xhigh`・`max` |
