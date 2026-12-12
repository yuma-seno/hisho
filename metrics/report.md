# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-12.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 467 | 1.1% | 109 | 2,104 | 14 | 8.8 |
| Last 30 days | 584 | 1.4% | 122 | 4,313 | 14 | 9.0 |
| Last year | 584 | 1.4% | 122 | 4,313 | 14 | 9.0 |
| All time | 584 | 1.4% | 122 | 4,313 | 14 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 576 |
| `failed` | 7 |
| `stopped` | 1 |

## Last 7 days

216 sessions.

**Ran to an end without a report:** 74 of 215 sessions whose last run the core recorded as `completed` — 34.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**368,126,841 tokens** over 223 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.5% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,050,877 | 3,260,695 | 12,266,063 | 17,885,547 | 368,126,841 |
| messages per session | 93 | 211 | 307 | 355 | 24,000 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 74 | 34.3% |
| `atomaton` | 71 | 32.9% |
| `engineer` | 66 | 30.6% |
| `architect` | 3 | 1.4% |
| `designer` | 2 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,853 | 144 | 68 | 3% |
| `read` | 2,553 | 17 | 0 | 0.7% |
| `grep` | 1,441 | 12 | 0 | 0.8% |
| `edit` | 935 | 17 | 0 | 1.8% |
| `get_issue_comments` | 216 | 1 | 0 | 0.5% |
| `get_check_runs` | 174 | 3 | 0 | 1.7% |
| `get_pr` | 169 | 0 | 0 | 0% |
| `get_issue` | 160 | 0 | 0 | 0% |
| `fetch` | 155 | 14 | 0 | 9% |
| `check_merge_readiness` | 153 | 0 | 0 | 0% |
| `commit_and_push` | 140 | 4 | 0 | 2.9% |
| `write` | 133 | 7 | 0 | 5.3% |
| `load_skill` | 130 | 0 | 0 | 0% |
| `list` | 122 | 0 | 0 | 0% |
| `get_pr_diff` | 103 | 0 | 0 | 0% |
| `get_branch` | 95 | 0 | 0 | 0% |
| `create_pr` | 94 | 4 | 0 | 4.3% |
| `request_close_issue` | 78 | 3 | 0 | 3.8% |
| `get_pr_reviews` | 77 | 0 | 0 | 0% |
| `merge_pr` | 71 | 0 | 0 | 0% |
| `search_code` | 69 | 0 | 0 | 0% |
| `glob` | 68 | 0 | 0 | 0% |
| `update_pr` | 42 | 0 | 0 | 0% |
| `list_pr_review_comments` | 40 | 0 | 0 | 0% |
| `create_sub_issue` | 38 | 2 | 0 | 5.3% |
| `merge_base_into_branch` | 22 | 2 | 0 | 9.1% |
| `launch_sub_agent` | 21 | 0 | 0 | 0% |
| `search_issues` | 21 | 0 | 0 | 0% |
| `publish_draft` | 18 | 0 | 0 | 0% |
| `list_prs` | 17 | 0 | 0 | 0% |
| `delegate` | 11 | 1 | 0 | 9.1% |
| `sync_branch` | 7 | 2 | 0 | 28.6% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `create_root_issue` | 6 | 0 | 0 | 0% |
| `list_issues` | 5 | 0 | 0 | 0% |
| `search_remote_code` | 5 | 4 | 0 | 80% |
| `delegate_large` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,518 | 72.5% |
| `edit` | 649 | 13.4% |
| `search` | 410 | 8.4% |
| `open` | 204 | 4.2% |
| `verify` | 72 | 1.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 118 | 90.8% |
| `web-search` | 7 | 5.4% |
| `invariant-shape` | 2 | 1.5% |
| `agent-prompt-surface` | 1 | 0.8% |
| `secrets-in-a-check` | 1 | 0.8% |
| `visual-design` | 1 | 0.8% |

## Last 30 days

274 sessions.

**Ran to an end without a report:** 84 of 273 sessions whose last run the core recorded as `completed` — 30.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**459,750,658 tokens** over 289 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,008,374 | 3,260,695 | 12,266,063 | 17,885,547 | 459,750,658 |
| messages per session | 93 | 211 | 307 | 355 | 30,210 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 99 | 36.1% |
| `atomaton` | 93 | 33.9% |
| `engineer` | 77 | 28.1% |
| `architect` | 3 | 1.1% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 6,022 | 191 | 101 | 3.2% |
| `read` | 3,229 | 26 | 1 | 0.8% |
| `grep` | 1,878 | 17 | 1 | 0.9% |
| `edit` | 1,135 | 21 | 0 | 1.9% |
| `get_issue_comments` | 263 | 1 | 0 | 0.4% |
| `list` | 242 | 1 | 0 | 0.4% |
| `fetch` | 231 | 22 | 0 | 9.5% |
| `get_pr` | 231 | 2 | 0 | 0.9% |
| `get_check_runs` | 220 | 6 | 0 | 2.7% |
| `check_merge_readiness` | 190 | 0 | 0 | 0% |
| `get_issue` | 188 | 0 | 0 | 0% |
| `commit_and_push` | 184 | 9 | 0 | 4.9% |
| `write` | 184 | 12 | 0 | 6.5% |
| `load_skill` | 177 | 0 | 0 | 0% |
| `get_pr_diff` | 125 | 1 | 0 | 0.8% |
| `glob` | 119 | 0 | 0 | 0% |
| `create_pr` | 118 | 5 | 0 | 4.2% |
| `get_branch` | 118 | 0 | 0 | 0% |
| `get_pr_reviews` | 105 | 0 | 0 | 0% |
| `request_close_issue` | 96 | 4 | 0 | 4.2% |
| `merge_pr` | 84 | 1 | 0 | 1.2% |
| `search_code` | 77 | 0 | 0 | 0% |
| `update_pr` | 62 | 4 | 0 | 6.5% |
| `list_pr_review_comments` | 54 | 0 | 0 | 0% |
| `create_sub_issue` | 42 | 3 | 0 | 7.1% |
| `search_issues` | 26 | 0 | 0 | 0% |
| `list_prs` | 25 | 0 | 0 | 0% |
| `launch_sub_agent` | 24 | 0 | 0 | 0% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 13 | 1 | 0 | 7.7% |
| `search_remote_code` | 10 | 6 | 0 | 60% |
| `sync_branch` | 10 | 2 | 0 | 20% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 7 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 4,405 | 73.1% |
| `edit` | 803 | 13.3% |
| `search` | 477 | 7.9% |
| `open` | 238 | 4% |
| `verify` | 99 | 1.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 159 | 89.8% |
| `web-search` | 9 | 5.1% |
| `environment` | 3 | 1.7% |
| `invariant-shape` | 2 | 1.1% |
| `agent-prompt-surface` | 1 | 0.6% |
| `pipeline-setup` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## Last year

274 sessions.

**Ran to an end without a report:** 84 of 273 sessions whose last run the core recorded as `completed` — 30.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**459,750,658 tokens** over 289 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,008,374 | 3,260,695 | 12,266,063 | 17,885,547 | 459,750,658 |
| messages per session | 93 | 211 | 307 | 355 | 30,210 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 99 | 36.1% |
| `atomaton` | 93 | 33.9% |
| `engineer` | 77 | 28.1% |
| `architect` | 3 | 1.1% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 6,022 | 191 | 101 | 3.2% |
| `read` | 3,229 | 26 | 1 | 0.8% |
| `grep` | 1,878 | 17 | 1 | 0.9% |
| `edit` | 1,135 | 21 | 0 | 1.9% |
| `get_issue_comments` | 263 | 1 | 0 | 0.4% |
| `list` | 242 | 1 | 0 | 0.4% |
| `fetch` | 231 | 22 | 0 | 9.5% |
| `get_pr` | 231 | 2 | 0 | 0.9% |
| `get_check_runs` | 220 | 6 | 0 | 2.7% |
| `check_merge_readiness` | 190 | 0 | 0 | 0% |
| `get_issue` | 188 | 0 | 0 | 0% |
| `commit_and_push` | 184 | 9 | 0 | 4.9% |
| `write` | 184 | 12 | 0 | 6.5% |
| `load_skill` | 177 | 0 | 0 | 0% |
| `get_pr_diff` | 125 | 1 | 0 | 0.8% |
| `glob` | 119 | 0 | 0 | 0% |
| `create_pr` | 118 | 5 | 0 | 4.2% |
| `get_branch` | 118 | 0 | 0 | 0% |
| `get_pr_reviews` | 105 | 0 | 0 | 0% |
| `request_close_issue` | 96 | 4 | 0 | 4.2% |
| `merge_pr` | 84 | 1 | 0 | 1.2% |
| `search_code` | 77 | 0 | 0 | 0% |
| `update_pr` | 62 | 4 | 0 | 6.5% |
| `list_pr_review_comments` | 54 | 0 | 0 | 0% |
| `create_sub_issue` | 42 | 3 | 0 | 7.1% |
| `search_issues` | 26 | 0 | 0 | 0% |
| `list_prs` | 25 | 0 | 0 | 0% |
| `launch_sub_agent` | 24 | 0 | 0 | 0% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 13 | 1 | 0 | 7.7% |
| `search_remote_code` | 10 | 6 | 0 | 60% |
| `sync_branch` | 10 | 2 | 0 | 20% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 7 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 4,405 | 73.1% |
| `edit` | 803 | 13.3% |
| `search` | 477 | 7.9% |
| `open` | 238 | 4% |
| `verify` | 99 | 1.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 159 | 89.8% |
| `web-search` | 9 | 5.1% |
| `environment` | 3 | 1.7% |
| `invariant-shape` | 2 | 1.1% |
| `agent-prompt-surface` | 1 | 0.6% |
| `pipeline-setup` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## All time

289 sessions.

**Ran to an end without a report:** 84 of 273 sessions whose last run the core recorded as `completed` — 30.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 15 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**459,750,658 tokens** over 289 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,008,374 | 3,260,695 | 12,266,063 | 17,885,547 | 459,750,658 |
| messages per session | 88 | 211 | 307 | 355 | 30,262 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 100 | 34.6% |
| `atomaton` | 93 | 32.2% |
| `engineer` | 89 | 30.8% |
| `architect` | 3 | 1% |
| `designer` | 3 | 1% |
| `automaton` | 1 | 0.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 6,022 | 191 | 101 | 3.2% |
| `read` | 3,229 | 26 | 1 | 0.8% |
| `grep` | 1,878 | 17 | 1 | 0.9% |
| `edit` | 1,135 | 21 | 0 | 1.9% |
| `get_issue_comments` | 263 | 1 | 0 | 0.4% |
| `list` | 242 | 1 | 0 | 0.4% |
| `fetch` | 231 | 22 | 0 | 9.5% |
| `get_pr` | 231 | 2 | 0 | 0.9% |
| `get_check_runs` | 220 | 6 | 0 | 2.7% |
| `check_merge_readiness` | 190 | 0 | 0 | 0% |
| `get_issue` | 188 | 0 | 0 | 0% |
| `commit_and_push` | 184 | 9 | 0 | 4.9% |
| `write` | 184 | 12 | 0 | 6.5% |
| `load_skill` | 177 | 0 | 0 | 0% |
| `get_pr_diff` | 125 | 1 | 0 | 0.8% |
| `glob` | 119 | 0 | 0 | 0% |
| `create_pr` | 118 | 5 | 0 | 4.2% |
| `get_branch` | 118 | 0 | 0 | 0% |
| `get_pr_reviews` | 105 | 0 | 0 | 0% |
| `request_close_issue` | 96 | 4 | 0 | 4.2% |
| `merge_pr` | 84 | 1 | 0 | 1.2% |
| `search_code` | 77 | 0 | 0 | 0% |
| `update_pr` | 62 | 4 | 0 | 6.5% |
| `list_pr_review_comments` | 54 | 0 | 0 | 0% |
| `create_sub_issue` | 42 | 3 | 0 | 7.1% |
| `search_issues` | 26 | 0 | 0 | 0% |
| `list_prs` | 25 | 0 | 0 | 0% |
| `launch_sub_agent` | 24 | 0 | 0 | 0% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 13 | 1 | 0 | 7.7% |
| `search_remote_code` | 10 | 6 | 0 | 60% |
| `sync_branch` | 10 | 2 | 0 | 20% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 7 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 4,405 | 73.1% |
| `edit` | 803 | 13.3% |
| `search` | 477 | 7.9% |
| `open` | 238 | 4% |
| `verify` | 99 | 1.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 159 | 89.8% |
| `web-search` | 9 | 5.1% |
| `environment` | 3 | 1.7% |
| `invariant-shape` | 2 | 1.1% |
| `agent-prompt-surface` | 1 | 0.6% |
| `pipeline-setup` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## Degraded answers

A tool can answer and report that it answered badly — a search that came back unranked, a log that went nowhere. The call succeeded, so it is neither a failure nor a refusal, and it is easy for one of these to run for months with nobody reading it. **Read `last seen` before `reports`**: an old count is a fixed fault. That date is when the session file was last written, which is the run that touched it last and not necessarily the run that reported the problem — so it errs recent.

Nothing reported a problem alongside an answer.

## Never used

Over all time, because something used once a year is still used. Each of these sits in the prompt of every run and returns nothing.

Every declared server has been called at least once.

Skills never loaded:

- `customer-doc`
- `gh-actions-surface`
- `on-demand-audit`
- `post-send-review`
- `vector-design`
