# Issue #25 上流受け渡し — hisho 側 run の検証メモ (2026-12-02)

## 状態（検証済み）
- hisho main == origin/main = d72598e (release v0.32.1, `.github/atomaton-release.json`)。
- **PR #23 (橋: pushBranch 警告)** open・未マージ。main の `.github/atomaton-runtime/tools/mcp/github.ts` に警告文字列 0 件（grep 済）。
- **PR #24 (v0.33.0 取り込み)** open・未マージ。v0.33.0 の配布物に警告なし。
- この run の tool cache に `config/` 部分木は存在しない（#22 の状態は未発火）。
- 上流 yuma-seno/atomaton main = f0881b0 (Merge PR #816 release/v0.33.0)。**両直し未採用**。

## 上流での当て場所（新しい事実）
1. 配布 yml は生成物。源型は **`src/workflows/atomaton-runner.wac.ts:604`**（.wac.ts → yml 生成）。
`sudo install -d -o "${TOOL_USER}" -m 0700 "${TOOL_CACHE}"` の直後に
`sudo install -d -o "${TOOL_USER}" -m 0700 "${TOOL_CACHE}/config/gh"` を追加
（親のデフォルト ACL と mask 0 化の問題は直後の再帰 setfacl パスが実効権限を付け直すので置き場所は setfacl パスの前）。
2. **`src/entrypoints/tools/mcp/lib/github/git.ts:231` の `pushBranch`** に PR #23 の実装を移植（前提: `gh pr list` 失敗時の else がない点と `dispatchPrValidation` 戻り値未検証点）。
参照実装: hiso PR #23 の diff（文字列 `gh pr list failed after the push` / `was NOT dispatched after this push`）。
※ machinery の `src/entrypoints/machinery/update-atomaton.ts:352` の同名 pushBranch は `{ok}|{fail}` 返しで呼び出し元が扱う。対象外。

## 再生成の罠
上流は `bun run synth`（package.json）で `.github/atomaton-runtime/` と `.github/workflows/` を `src/build-dist.ts` が丸ごと生成。源型だけ直して配布物を再生成しない push は、取り込み時の配布一致（PR #5 前例）で上書き消される。yml と tool bundle の再生成を同じコミットに含むこと。
yml への push は `workflows:` 権限必須（hisho 側 run token にはない＝前の run で確認済み）。

## 順序の注意
#24 (v0.33.0) を先にマージすると橋 bundle が警告なしのまま置き換わる（#23 未マージなら警告なしのまま採用）。上流採用 → release → hisho 取り込みの順序を #25 本体どおり @yuma-seno に任せる。

## クローズ条件（#25）
上流の runner setup 先行作成が来る + pushBranch 警告が上流で採られる + hisho にそれを含む release が来る → #23 は取り込み済みとして閉じられる。確認は次の run（このメモと issue スレッドから再検証）。
