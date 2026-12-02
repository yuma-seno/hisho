# issue #22 follow-up state — for the next run on PR #23 / #22 / #25

## Settled

- PR #23 holds ONE change only: the pushBranch() warnings in
  `.github/atomaton-runtime/tools/mcp/github.ts` (function at :21657;
  `gh pr list`-failure warning ~:21686, dispatch-false warning ~:21680).
  Reviewer confirmed this logic correct ("正しく、そのまま使えます").
- The gh-config/ACL dir shim was REVERTED from both bundles
  (`.github/atomaton-runtime/tools/mcp/github.ts` and `atomaton.ts`) per the
  reviewer: edits to generated files are lost on the next template upgrade, and
  machine must stay byte-identical with the distribution. `atomaton.ts` is
  byte-identical with v0.32.1 again; `github.ts` carries only the pushBranch hunk.
- go-gh verified from source (trunk pkg/config/config.go): the READ path
  (Read -> load -> mapFromFile -> readFile) creates NO directory; ConfigDir()
  only assembles paths. So the withdrawn attribution "gh creates config/gh
  0700" is dead. WRITE side (writeFile body) unread — fetch got truncated.
- Measured on this runner: mode-restricted mkdir under a default-ACL parent
  keeps entries but zeroes mask (`mkdir -m 0700` -> `mask::---`, named users
  effective ---); a later-created 0644 file inside is effective r-- for others.
- Machinery note: the machinery copy that runs each session is checked out from
  the DEFAULT branch of hisho ("Checkout the delivery machinery from the default
  branch" in atomaton-runner.yml), so if PR #23 merges, the warning takes effect
  on the next run — as a bridge until upstream adopts it; the upgrade replaces
  it wholesale.

## Open / for @yuma-seno

- Permanent fix belongs in yuma-seno/atomaton: (1) runner-workflow setup line
  `sudo install -d -o atomaton-tools -m 0700 "${RUNNER_TEMP}/atomaton-tool-cache/config/gh"`
  before the recursive ACL pass (needs `workflows:` permission hisho runs lack —
  push was remote-rejected once), (2) adopt the pushBranch warning upstream.
- Governance: merge of PR #23 is a person's call (governance-change blocker only).
- Handoff issue #25 (root) carries this; its body has stray garbled words
  ("creative", "terser", "新しいう") that I had no tool to edit — a person may tidy.
- Still unattributed: WHICH process created `config` 0700-owned-by-untrusted in
  the recorded run. setup pre-creation makes it moot.
