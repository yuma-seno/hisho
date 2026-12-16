# 手元で試す・試験

## 手元で試す

- 手元で試す手順は、[設計](design.md) の「版の写し・更新・戻し」。
- 依存は根の `package.json` の 1 つです。リポジトリでは `bun install --ignore-scripts` で入れます。

## 試験

- 試験は根で 1 本で流します：`.github/atomaton/config.yaml` の `test` と同じ、`--isolate` 付きの `bun test` です。エンジンの試験・保存庫の試験（`engine/test/archive`）・同梱の見本の試験（`engine/lib/archive/adapters`）・道具の試験（`tools/<名前>/test`）がぜんぶこの 1 本に入ります。外す試験とその理由は、config.yaml の `test` の直上のコメントに一箇所で書いてあるので、ここには写しません。
- `--isolate` を外した流し方は、この環境では当てにできません。旧来の通し（`bun test` に `engine/test` の `archive` 以外のファイルを渡して同一プロセスで流す）では、既知の 16 件が fail・1 error になります（bun 1.4.2・Linux の容器で測定。試験どうしが同じプロセスの状態を共有するせいで、1 本ずつ流せば通るものが落ちます）。引数なしの `bun test` は、その上に保存庫の試験が preload 段で落ちます（理由は config.yaml の `test` の直上のコメント）。`(fail)` が出たら、まず流し方を疑い、上の 1 本で確かめます。
- 落ちた試験の名前が出力の最後に残らないことがあるので、通しはログに取り、`(fail)` の行を見る（`bun test --isolate ... > ログ 2>&1` のあとで `grep "(fail)" ログ`）。
- 道具の版は、hisho の版（根の `package.json`）と同じです。道具の一覧は `package.json` の `hisho.tools`。起動口（`tools/*/bin`）の bun は、版の写しの `bin/bun` があればそれ、なければ PATH の `bun` です。
