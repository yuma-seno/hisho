# 作り手向けの文書

hisho 本体を作る・出す人向けです。使うだけなら [README](../../README.md) で足ります。

## リポジトリの地図

- `engine/`：本体（サーバー・画面・試験）。
- `install/`：入れ役と版の写し・更新・戻し（`setup.ts`）。
- `base/`：秘書・エージェントに配る共通の決まりと見本。
- `tools/`：同梱の道具（版は hisho と同じ）。
- `dev/`：作り手用のスクリプト（`release/`・`e2e/`・`mutate/`）。

## 文書

- [design.md](design.md)：設計。
- [release.md](release.md)：版を上げて Release を出す。
- [testing.md](testing.md)：手元で試す・試験。
- 確認手順書（実機が要るので checks では流せない。作り手が merge のあと 1 回流す）：[codex](verification/codex.md)・[antigravity](verification/antigravity.md)。
