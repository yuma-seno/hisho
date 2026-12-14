# #304 の run が止まった理由と、解除後にやること

## 状態（2026-12-14 の run で確認）

- run の checkout は `main` = `2c79834`（`git status` / `git log --oneline -1`）。
- `atomaton/issue-294` は origin に無い（`get_branch("atomaton/issue-294")` → `{"exists":false}`、
  `git ls-remote --heads origin` の一覧にも出ない）。
- #304 が変えるはずのコードは `atomaton/issue-290`（`394ba3a`）にだけある:
  `engine/lib/adapters/codex/driver.ts:345-355` に
  `capabilities: { model: "requested", ... gaps: { model: { by: "hisho", text: ... } } }`。
  `main` の同じファイルに `capabilities` は無く、`engine/lib/core/ports.ts` にも `capabilities` 型が無い。
- `commit_and_push` → `branchForCommit` → `stackedBaseFor`
  （`.github/atomaton-runtime/tools/mcp/github.ts:22554-22592`）は、親ブランチが無いとき
  `baseTipOnOrigin()`（origin/main の先端）で親ブランチを作り（22572-22583）、そこから子を切る。
  つまりこのまま commit すると、#304 のブランチは `main` の木になる。

## 解除（人が 1 コマンド）

```sh
git push origin 394ba3a:refs/heads/atomaton/issue-294
```

これで次の #304 の run は `stackedBaseFor` が `atomaton/issue-294` を fetch して切り、
`create_pr` の base も `atomaton/issue-294` になる。#294 の PR は `atomaton/issue-290` に
マージ済みなので、#304 の成果は `atomaton/issue-294` → `atomaton/issue-290` の順に上がる。

代替: #304 の親を #290 に付け替える（base が `atomaton/issue-290` になる）。ただし #294 は
子を失い、#294 自身の完了条件（model 軸の確定）は #304 の成果を待てなくなる。

## 解除後にやること（この Issue のスコープ）

基準ブランチ: `atomaton/issue-294`（= `atomaton/issue-290` の先端の木）。

1. `engine/lib/adapters/antigravity/driver.ts` の `capabilities.gaps.model` を `by:"cli"` にし、
   文面を「agy が `init` に実モデルを載せるのを待つ。会話ごとの `agy -p /model` は会話のモデルを
   答える保証がなく書式も未文書なので使わない」に差し替える（実装はしない）。
2. `engine/lib/adapters/codex/driver.ts`:
   - `~/.codex/sessions/` を `deps` で受け取る（`CodexDeps` に足す。既定は `homedir()` から）。
   - `thread_id` で控えを探し、最後の `turn_context` の `model` を読む。
   - `turnEnd` の直前に `{t:"model", model}` を出し、`usageOf`（`driver.ts:34`）の `byModel` の鍵を
     実モデルに置き換える。
   - 控えが無い・読めない・欄が無いときは何も出さず要求値のまま（無言縮退、ログは会話ごとに 1 行まで）。
   - 既存の `usageOf(u, model)` は `this.spec.model ?? "codex"` を渡している（`driver.ts:320`）。
3. `capabilities.gaps.model` は `by:"hisho"` のまま、文面を「読み取り実装は入れたが `codex exec` が
   控えにモデルを残すことを実機で確かめていない（`docs/codex-verification.md` の確認 4）。
   確かめられれば `actual` に上げる」に直す。
4. docs: `docs/codex-verification.md` の 確認 4（main では 123 行目 "## 確認 4：rollout ファイルの置き場所"）に
   モデル欄の有無・欄名・行の形を控える項目を足す。`docs/antigravity-verification.md` に
   `agy -p /model` の出力を控える確認を 1 つ足す（実施は任意）。

拘束: claude-code は触らない / `model:"actual"` に上げない / `gaps.model` を消さない。
テスト: `engine/test/codex.test.ts`・`engine/test/antigravity.test.ts`・`engine/test/capabilities.test.ts`・
`engine/test/caps-ui.test.ts` に期待を足す。#298 の時点で `bun test --isolate` は 2365 pass / 0 fail。
