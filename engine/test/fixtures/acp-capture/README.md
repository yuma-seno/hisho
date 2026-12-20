# ACP 通信記録（子エージェントの表示）

hisho #386 / #439 の調査で取った、実機の ACP 通信記録。`session/update` などを 1 行 1 JSON（JSONL）で時刻付きに並べたもの。結論は `verdict.md`。

| ファイル | 実行体 | 場面 |
| --- | --- | --- |
| `a-claude-foreground.jsonl` | Claude Code | 会話が待つ子 |
| `b-claude-background.jsonl` | Claude Code | 裏の子（`sleep 30`） |
| `c-codex-foreground.jsonl` | Codex | 待つ子 |
| `d-codex-background.jsonl` | Codex | 裏の子 |
| `e-antigravity-foreground.jsonl` | Antigravity | 待つ子 |
| `f-antigravity-background.jsonl` | Antigravity | 裏の子 |

## どう取ったか
ACP アダプターを子プロセスで起動し、initialize で `subagents:{native:{}}` を宣言（hisho と同じ）、`session/new` のあと「子に `echo hello`」「裏の子に `sleep 30; echo done`」を頼み、届いた通知・stderr・`session/prompt` の結果を時刻付きで保存した。Codex で最初に取った「子を作らなかった回」は含めない。

## 伏せた箇所
- ホームのパス `C:\Users\<名前>` / `C:/Users/<名前>` は `<HOME>`、ユーザー名は `<USER>` に置換。
- `available_commands_update` のコマンド説明文（長い定型文）は `<omitted>` に置換。
- 認証情報・メールアドレスは元から含まれていない（確認済み）。会話本文は `echo hello` 等の短い依頼と応答のみで、そのまま残した。
- 形・時刻・種別・sessionId・tool_call の名前と状態は元のまま。`Tokens` や `usage_update` は利用量の数値で、秘密ではない。
