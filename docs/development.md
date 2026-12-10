# 作り手向けの手引き

hisho 本体を作る・出すときの決まりです。使うだけなら [README](../README.md) で足ります。

## 版を上げて Release を出す

- 版の上げ方：根の `package.json` の `version` を、ふつうの PR の中で上げてマージします。版はこれだけで決まり、上がるだけです。main にマージされると、Atomaton の deploy（`.github/atomaton/config.yaml`）が、まずタグ `v<版>` を打ち、そのタグで Release を作ります（2 段。タグは手で打ちません）。出した版は直さず消さず、直すときは次の版で出します。
- Release の本文は、前の版からマージした PR の題名です。使う人に分かる言い方で題名を書きます。PR を通さず main に直接入れた変更は、本文に載りません。
- ワークフローが途中で落ちて、下書きの Release やタグが残ったら、その下書きとタグを消して、Actions から再実行します。
- 古い版の `hisho update` が新しい Release を読むので、資産の名前（`hisho.tar.gz`・`install.ps1`・`install.sh`）と `install/setup.ts` の場所・引数は変えません（足すのはよい。決まりは `setup.ts` の頭）。

## 手元で試す

- 手元で試す手順は、[docs/design.md](design.md) の「版の写し・更新・戻し」。
- 依存は根の `package.json` の 1 つです。リポジトリでは `bun install --ignore-scripts` で入れます。

## 試験

- 試験は根で 1 本で流します：`.github/atomaton/config.yaml` の `test` と同じ、`--isolate` 付きの `bun test` です。エンジンの試験・保存庫の試験（`engine/test/archive`）・同梱の見本の試験（`engine/lib/archive/adapters`）・道具の試験（`tools/github-watch/test`）がぜんぶこの 1 本に入ります。外す試験とその理由は、config.yaml の `test` の直上のコメントに一箇所で書いてあるので、ここには写しません。
- `--isolate` を外した流し方は、この環境では当てにできません。旧来の通し（`bun test` に `engine/test` の `archive` 以外のファイルを渡して同一プロセスで流す）では、既知の 16 件が fail・1 error になります（bun 1.4.2・Linux の容器で測定。試験どうしが同じプロセスの状態を共有するせいで、1 本ずつ流せば通るものが落ちます）。引数なしの `bun test` は、その上に保存庫の試験が preload 段で落ちます（理由は config.yaml の `test` の直上のコメント）。`(fail)` が出たら、まず流し方を疑い、上の 1 本で確かめます。
- 落ちた試験の名前が出力の最後に残らないことがあるので、通しはログに取り、`(fail)` の行を見る（`bun test --isolate ... > ログ 2>&1` のあとで `grep "(fail)" ログ`）。
- 道具の版は、hisho の版（根の `package.json`）と同じです。道具の一覧は `package.json` の `hisho.tools`。起動口（`tools/*/bin`）の bun は、版の写しの `bin/bun` があればそれ、なければ PATH の `bun` です。
