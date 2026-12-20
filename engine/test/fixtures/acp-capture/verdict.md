# 判定（hisho #386）

記録: a-claude-foreground.jsonl（会話が待つ子）、b-claude-background.jsonl（裏の子 sleep 30）。再現は capture.mjs。
アダプターは claude-agent-acp、initialize で `subagents:{native:{}}` を宣言（hisho と同じ）。

## 結論
(a)(b) どちらでもない。アダプターは両方で `subagent_update` を出している（`async_task_*` は出ていない）。
原因は hisho 側: 裏の子では `session/prompt` が先に終わり、`client.ts` の `tasks.clearAll()`（ターン終了時、525・542 行付近）が、まだ動いている子を表示から消す。

## 根拠（行は各ファイルの JSONL）
- 待つ子 a: 03:59:41.663 `subagent_update {sessionId:a9f41fc0…, state:running}` → 03:59:44.269 `state:idle` → 03:59:45.368 までに prompt 終了。子が終わってから prompt が終わるので表示は出る。
- 裏の子 b: 04:00:40.535 `subagent_update running` → 04:00:41.102 `promptResult end_turn`（prompt 終了。子はまだ実行中）→ 04:01:11.680 子の tool_call 完了 → 04:01:12.705 `subagent_update idle`。
  つまり running の間（約 31 秒）、prompt は終わっている。hisho は prompt 終了時に `clearAll()` で子を消す（tasks.ts の clearAll は subagents を全消去）ので「サブエージェント N 件」は一瞬で消える。
- 子の更新は子の sessionId（a1f68357…）宛て、親宛ての `subagent_update` は親 sessionId（59ed9f81…）宛て。`session_message` も親・子の両方に飛ぶ。

## 直す方向（提案）
ターン終了時の `clearAll()` で subagents を消さず、`subagent_update` の idle/終了（または session/cancel・切断）でだけ消す。

---
# 実行体ごとの判定（追加 m1290）
記録: 再現は `capture2.mjs <out> <prompt> <claude|codex|agy>`、表示は show.cjs。

## Claude Code
上の結論のとおり。`subagent_update` は出る。裏の子では prompt 終了（04:00:41）後も running が続き（idle は 04:01:12）、hisho のターン終了時 `clearAll()` が消す。

## Codex（c-codex-foreground.jsonl / d-codex-background.jsonl）
- アダプター側は問題なし。子ごとに `subagent_update`（sessionId は `<親>:subagent:<子>`）が出る。待つ子: 04:02:30.459 開始・running → 04:02:34.467 `idle` → 04:02:35.355 prompt 終了（その前に idle）。
- 裏の子（spawn_agent のあと待たない）: 04:04:06.262 開始・running → 04:04:06.940 prompt 終了 → 04:04:46.083 `idle`。Claude Code と同じ形で、約 40 秒の間 prompt は終わっているので、同じ `clearAll()` で消える。
- 子の tool_call・session_message は親の sessionId で届く（子宛てに別 sessionId では来ない）。
- 注: 最初に「裏で」と頼むと、モデルが子を作らず自分のシェルで PowerShell の Start-Process を起動しただけだった（d-codex-background-try1-no-subagent.jsonl、子の通知なし）。これはモデルの選択で、通信の問題ではない。

## Antigravity（e-antigravity-foreground.jsonl / f-antigravity-background.jsonl）
- `subagent_update` も `session_message` も一切出ない。子の開始は `tool_call name=invoke_subagent`（in_progress → 約 40ms 後に completed）だけで、子の進行・終了の通知は無い（待つ子 04:05:18.659→.699、裏の子 04:05:43.743→.787）。
- hisho は `detectToolSubagent`（antigravity/driver.ts）でこの tool_call から子を作るが、tool_call が即 completed になるので、表示はほぼ一瞬で消える／出ない可能性が高い（子の実行中を示す通知が無いため、プロトコル上は確定できない）。
- 裏の子では prompt 終了が 04:06:23（開始から約 40 秒後）で、agy が子の完了まで prompt を保持しているように見える。
