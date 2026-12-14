# #294 に残すコメント（マージ後に #294 上で走る run がこれを貼る）

model 軸（#294）の調査結果です。**実モデルは agy にも codex にも CLI 側の経路があり、まだ実装していないのは hisho 側**なので、`capabilities.model` は `"requested"`、`gaps.model` は `by:"hisho"`（未実装）で確定させました。`actual` に上げるかは #290 の architect の判断です（PR #298）。

## 会話の出力に実モデルがあるか

| | 会話の出力 | 実モデルが読める場所 | 根拠 |
| --- | --- | --- | --- |
| antigravity | 無い。`init.model` は `--model` を指定したときだけ現れ、値は指定のエコー | `agy -p /model` の別呼び出し（CLI 自身が答える） | https://antigravity.google/docs/cli/headless |
| codex | 無い。`thread.started` は `thread_id` だけ、`turn.completed` は `usage` だけ | ロールアウトの `TurnContextItem.model`（`~/.codex/sessions/`） | `openai/codex` main の `codex-rs/exec/src/exec_events.rs`・`codex-rs/protocol/src/protocol.rs` |
| claude-code | ある（`adapters/claude-code/driver.ts:197`） | — | 変更しない |

## 根拠の原文

agy の docs（Headless mode）:

- 「The `init` payload records the run configuration. `model` and `agent` appear only when set with `--model` or `--agent`」
- 「`model` | string | Model in use, when overridden」
- スラッシュコマンド:「Slash commands that the CLI can respond to directly (such as `/model` and `/usage`) produce a text report rather than a standard event stream.」
- エラー文の案内:「`/model` is answered by the CLI itself and is unavailable with `--input-format stream-json; run it as its own --print /model invocation」
- よくある間違いの欄:「Run `agy -p /model` as an entirely separate, standalone command.」

codex の main のソース:

- `codex-rs/exec/src/exec_events.rs`: `ThreadEvent` は `thread.started`（`thread_id` のみ）・`turn.started`・`turn.completed`（`usage` のみ）・`turn.failed`・`item.*`・`error`。モデルの欄を持つ型は無い。
- `codex-rs/exec/src/event_processor_with_jsonl_output.rs`: 内部の `SessionConfiguredEvent` を `thread.started` に写すとき、モデルは捨てる。
- `codex-rs/protocol/src/protocol.rs`: `SessionMeta` に `model` は無い（`model_provider` だけ）。`TurnContextItem` は `pub model: String` を持ち、「Persist once per real user turn…」と書かれている。

## 実機で確かめたこと・確かめなかったこと

- agy: この環境にバイナリはある（`agy --help`・`agy changelog` が動く＝1.5.30）。ただし未サインインで、`agy -p "say hi" --output-format stream-json` は認証で止まる:
  `{"event":"result","result":{"conversation_id":"","status":"ERROR","response":"","error":"authentication failed or timed out",…}}`
  `init` は出ないので、**init の実物は見ていない**（判断は docs に拠る）。
- codex: この環境に codex は無い（`command -v codex` が空）。判断はソースに拠る。
- `agy -p /model` の出力の書式と、それが個々の会話のモデルを答えるのか既定のモデルを答えるのかは未確認（未サインインで実行できず、docs に書式の記載が無い）。
- codex が `codex exec --json` の起動でロールアウトを書くかは未確認（`docs/codex-verification.md` の確認 4 が未実施）。

## hisho 側で確定させたこと

- `engine/lib/adapters/antigravity/driver.ts`: `gaps.model = { by: "hisho", … }`（実モデルは `agy -p /model` でしか分からず、まだ実装していない）
- `engine/lib/adapters/codex/driver.ts`: `gaps.model = { by: "hisho", … }`（実モデルはロールアウトの `TurnContextItem` に残るが、アダプタは読んでいない）
- `engine/test/capabilities.test.ts`: 2 つの実行体の `未達 model（hisho:` を確かめる
- 検証: `bun test --isolate`（config.yaml と同じ除外）で 2349 pass / 30 skip / 0 fail（2379 tests・131 files）
