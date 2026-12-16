# 版を上げて Release を出す

- 版の上げ方：根の `package.json` の `version` を、ふつうの PR の中で上げてマージします。版はこれだけで決まり、上がるだけです。main にマージされると、Atomaton の deploy（`.github/atomaton/config.yaml`）が、まずタグ `v<版>` を打ち、そのタグで Release を作ります（2 段。タグは手で打ちません）。出した版は直さず消さず、直すときは次の版で出します。
- Release の本文は、前の版からマージした PR の題名です。使う人に分かる言い方で題名を書きます。PR を通さず main に直接入れた変更は、本文に載りません。
- ワークフローが途中で落ちて、下書きの Release やタグが残ったら、その下書きとタグを消して、Actions から再実行します。
- 古い版の `hisho update` が新しい Release を読むので、資産の名前（`hisho.tar.gz`・`install.ps1`・`install.sh`）と `install/setup.ts` の場所・引数は変えません（足すのはよい。決まりは `setup.ts` の頭）。
