# D4 実行体の選択

置く先：`docs/runtimes.md`。根拠：`engine/lib/boot/init.ts`（`decideRuntime`）。

```mermaid
flowchart TD
  I["hisho init"] --> Q{"--runtime を渡したか"}
  Q -- 渡した --> W["その実行体をそのまま書く"]
  Q -- 渡さない --> N{"使える実行体の数"}
  N -- 0 --> Z["決めずに進み、見つからない旨を出す"]
  N -- 1 --> ONE["それを選ぶ"]
  N -- 複数 --> T{"聞けるか<br/>（端末で、--no-ask でない）"}
  T -- はい --> ASK["番号で聞く"]
  T -- いいえ --> DEF["claude-code が使えればそれ"]
  W --> R["secretary/agent.md の runtime:"]
  ONE --> R
  ASK --> R
  DEF --> R
```

文章版：`--runtime` で指定すればそれを `secretary/agent.md` の `runtime:` に書きます。指定が無ければ、使える実行体が 1 つならそれ、複数なら端末で番号で聞きます（聞けないときは `claude-code` が使えればそれ）。1 つも使えないときは決めずに進み、見つからない旨を出します。

alt：`hisho init` が秘書の実行体を決める流れ。指定、使える数、聞けるかどうかで分かれ、`runtime:` に書かれる。
