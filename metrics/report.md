# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-20.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 583 | 1.7% | 25 | 6,191 | 4 | 5.4 |
| Last 30 days | 1,339 | 1.4% | 62 | 6,191 | 7 | 8.0 |
| Last year | 1,339 | 1.4% | 62 | 6,191 | 7 | 8.0 |
| All time | 1,339 | 1.4% | 62 | 6,191 | 7 | 8.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,320 |
| `failed` | 16 |
| `stopped` | 2 |
| `context_limit` | 1 |

## Last 7 days

198 sessions.

**Ran to an end without a report:** 44 of 194 sessions whose last run the core recorded as `completed` — 22.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**201,872,693 tokens** over 356 runs that reported them, **99.2% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.3% of that prompt was served from cache**, over the 354 of 356 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 122,257 | 1,122,050 | 8,467,050 | 22,361,402 | 201,872,693 |
| messages per session | 51 | 188 | 442 | 1,458 | 15,902 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 68 | 34.3% |
| `engineer` | 63 | 31.8% |
| `atomaton` | 53 | 26.8% |
| `architect` | 11 | 5.6% |
| `designer` | 3 | 1.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,496 | 101 | 76 | 2.9% |
| `read` | 1,066 | 18 | 3 | 1.7% |
| `grep` | 675 | 18 | 0 | 2.7% |
| `edit` | 477 | 18 | 0 | 3.8% |
| `fetch` | 150 | 6 | 0 | 4% |
| `check_merge_readiness` | 118 | 1 | 0 | 0.8% |
| `commit_and_push` | 117 | 9 | 0 | 7.7% |
| `create_pr` | 117 | 26 | 0 | 22.2% |
| `get_issue` | 107 | 0 | 0 | 0% |
| `get_issue_comments` | 88 | 0 | 1 | 0% |
| `get_pr` | 85 | 0 | 0 | 0% |
| `get_check_runs` | 73 | 1 | 0 | 1.4% |
| `merge_pr` | 72 | 0 | 0 | 0% |
| `load_skill` | 67 | 0 | 0 | 0% |
| `request_close_issue` | 64 | 2 | 0 | 3.1% |
| `create_sub_issue` | 59 | 5 | 0 | 8.5% |
| `get_branch` | 54 | 1 | 0 | 1.9% |
| `write` | 54 | 1 | 0 | 1.9% |
| `glob` | 42 | 0 | 0 | 0% |
| `get_pr_diff` | 38 | 0 | 0 | 0% |
| `list` | 38 | 0 | 0 | 0% |
| `get_pr_reviews` | 34 | 0 | 0 | 0% |
| `launch_sub_agent` | 31 | 2 | 0 | 6.5% |
| `list_pr_review_comments` | 29 | 0 | 0 | 0% |
| `search_issues` | 28 | 0 | 0 | 0% |
| `merge_base_into_branch` | 21 | 4 | 0 | 19% |
| `update_pr` | 20 | 0 | 0 | 0% |
| `list_prs` | 19 | 0 | 0 | 0% |
| `search_code` | 19 | 0 | 0 | 0% |
| `get_job_log` | 12 | 0 | 0 | 0% |
| `publish_draft` | 9 | 0 | 0 | 0% |
| `delegate_readonly` | 8 | 0 | 0 | 0% |
| `get_workflow_run` | 8 | 0 | 0 | 0% |
| `sync_branch` | 8 | 4 | 0 | 50% |
| `delegate` | 7 | 0 | 0 | 0% |
| `delegate_readonly_large` | 6 | 0 | 0 | 0% |
| `create_root_issue` | 4 | 0 | 0 | 0% |
| `delegate_large` | 4 | 0 | 0 | 0% |
| `list_workflow_runs` | 4 | 0 | 0 | 0% |
| `list_issues` | 3 | 0 | 0 | 0% |
| `search_remote_code` | 2 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `mark_ready_for_review` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 1,989 | 56.9% |
| `verify` | 816 | 23.3% |
| `edit` | 333 | 9.5% |
| `search` | 253 | 7.2% |
| `open` | 105 | 3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 51 | 76.1% |
| `web-search` | 8 | 11.9% |
| `vector-design` | 2 | 3% |
| `visual-design` | 2 | 3% |
| `environment` | 1 | 1.5% |
| `reference-repos` | 1 | 1.5% |
| `screenshot` | 1 | 1.5% |
| `testing` | 1 | 1.5% |

## Last 30 days

501 sessions.

**Ran to an end without a report:** 133 of 495 sessions whose last run the core recorded as `completed` — 26.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**792,450,389 tokens** over 710 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the 708 of 710 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 426,593 | 2,812,145 | 10,378,917 | 27,016,300 | 792,450,389 |
| messages per session | 78 | 210 | 350 | 1,458 | 51,649 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 178 | 35.5% |
| `engineer` | 154 | 30.7% |
| `atomaton` | 150 | 29.9% |
| `architect` | 14 | 2.8% |
| `designer` | 5 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,644 | 327 | 198 | 3.1% |
| `read` | 4,653 | 46 | 4 | 1% |
| `grep` | 2,744 | 35 | 1 | 1.3% |
| `edit` | 1,869 | 46 | 0 | 2.5% |
| `fetch` | 453 | 35 | 0 | 7.7% |
| `get_issue_comments` | 394 | 1 | 1 | 0.3% |
| `get_check_runs` | 353 | 7 | 0 | 2% |
| `get_pr` | 351 | 2 | 0 | 0.6% |
| `check_merge_readiness` | 345 | 1 | 0 | 0.3% |
| `commit_and_push` | 345 | 27 | 0 | 7.8% |
| `get_issue` | 314 | 0 | 0 | 0% |
| `list` | 284 | 1 | 0 | 0.4% |
| `write` | 274 | 13 | 0 | 4.7% |
| `create_pr` | 261 | 33 | 0 | 12.6% |
| `load_skill` | 256 | 0 | 0 | 0% |
| `get_branch` | 195 | 1 | 0 | 0.5% |
| `get_pr_diff` | 184 | 1 | 0 | 0.5% |
| `merge_pr` | 179 | 1 | 0 | 0.6% |
| `glob` | 176 | 0 | 0 | 0% |
| `request_close_issue` | 171 | 6 | 0 | 3.5% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 103 | 9 | 0 | 8.7% |
| `search_code` | 97 | 0 | 0 | 0% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `launch_sub_agent` | 57 | 2 | 0 | 3.5% |
| `search_issues` | 57 | 0 | 0 | 0% |
| `list_prs` | 48 | 0 | 0 | 0% |
| `merge_base_into_branch` | 46 | 6 | 0 | 13% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 22 | 1 | 0 | 4.5% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `sync_branch` | 20 | 7 | 0 | 35% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 12 | 0 | 0 | 0% |
| `get_job_log` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `delegate_large` | 9 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_workflow_run` | 8 | 0 | 0 | 0% |
| `list_workflow_runs` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `mark_ready_for_review` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,149 | 67.2% |
| `edit` | 1,246 | 11.7% |
| `verify` | 962 | 9% |
| `search` | 860 | 8.1% |
| `open` | 427 | 4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 219 | 85.5% |
| `web-search` | 18 | 7% |
| `environment` | 4 | 1.6% |
| `invariant-shape` | 4 | 1.6% |
| `visual-design` | 3 | 1.2% |
| `vector-design` | 2 | 0.8% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `screenshot` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |
| `testing` | 1 | 0.4% |

## Last year

501 sessions.

**Ran to an end without a report:** 133 of 495 sessions whose last run the core recorded as `completed` — 26.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**792,450,389 tokens** over 710 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the 708 of 710 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 426,593 | 2,812,145 | 10,378,917 | 27,016,300 | 792,450,389 |
| messages per session | 78 | 210 | 350 | 1,458 | 51,649 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 178 | 35.5% |
| `engineer` | 154 | 30.7% |
| `atomaton` | 150 | 29.9% |
| `architect` | 14 | 2.8% |
| `designer` | 5 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,644 | 327 | 198 | 3.1% |
| `read` | 4,653 | 46 | 4 | 1% |
| `grep` | 2,744 | 35 | 1 | 1.3% |
| `edit` | 1,869 | 46 | 0 | 2.5% |
| `fetch` | 453 | 35 | 0 | 7.7% |
| `get_issue_comments` | 394 | 1 | 1 | 0.3% |
| `get_check_runs` | 353 | 7 | 0 | 2% |
| `get_pr` | 351 | 2 | 0 | 0.6% |
| `check_merge_readiness` | 345 | 1 | 0 | 0.3% |
| `commit_and_push` | 345 | 27 | 0 | 7.8% |
| `get_issue` | 314 | 0 | 0 | 0% |
| `list` | 284 | 1 | 0 | 0.4% |
| `write` | 274 | 13 | 0 | 4.7% |
| `create_pr` | 261 | 33 | 0 | 12.6% |
| `load_skill` | 256 | 0 | 0 | 0% |
| `get_branch` | 195 | 1 | 0 | 0.5% |
| `get_pr_diff` | 184 | 1 | 0 | 0.5% |
| `merge_pr` | 179 | 1 | 0 | 0.6% |
| `glob` | 176 | 0 | 0 | 0% |
| `request_close_issue` | 171 | 6 | 0 | 3.5% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 103 | 9 | 0 | 8.7% |
| `search_code` | 97 | 0 | 0 | 0% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `launch_sub_agent` | 57 | 2 | 0 | 3.5% |
| `search_issues` | 57 | 0 | 0 | 0% |
| `list_prs` | 48 | 0 | 0 | 0% |
| `merge_base_into_branch` | 46 | 6 | 0 | 13% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 22 | 1 | 0 | 4.5% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `sync_branch` | 20 | 7 | 0 | 35% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 12 | 0 | 0 | 0% |
| `get_job_log` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `delegate_large` | 9 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_workflow_run` | 8 | 0 | 0 | 0% |
| `list_workflow_runs` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `mark_ready_for_review` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,149 | 67.2% |
| `edit` | 1,246 | 11.7% |
| `verify` | 962 | 9% |
| `search` | 860 | 8.1% |
| `open` | 427 | 4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 219 | 85.5% |
| `web-search` | 18 | 7% |
| `environment` | 4 | 1.6% |
| `invariant-shape` | 4 | 1.6% |
| `visual-design` | 3 | 1.2% |
| `vector-design` | 2 | 0.8% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `screenshot` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |
| `testing` | 1 | 0.4% |

## All time

522 sessions.

**Ran to an end without a report:** 133 of 495 sessions whose last run the core recorded as `completed` — 26.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 21 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**792,450,389 tokens** over 710 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the 708 of 710 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 426,593 | 2,812,145 | 10,378,917 | 27,016,300 | 792,450,389 |
| messages per session | 75 | 209 | 350 | 1,458 | 51,770 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 179 | 34.3% |
| `engineer` | 170 | 32.6% |
| `atomaton` | 151 | 28.9% |
| `architect` | 14 | 2.7% |
| `designer` | 6 | 1.1% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,644 | 327 | 198 | 3.1% |
| `read` | 4,653 | 46 | 4 | 1% |
| `grep` | 2,744 | 35 | 1 | 1.3% |
| `edit` | 1,869 | 46 | 0 | 2.5% |
| `fetch` | 453 | 35 | 0 | 7.7% |
| `get_issue_comments` | 394 | 1 | 1 | 0.3% |
| `get_check_runs` | 353 | 7 | 0 | 2% |
| `get_pr` | 351 | 2 | 0 | 0.6% |
| `check_merge_readiness` | 345 | 1 | 0 | 0.3% |
| `commit_and_push` | 345 | 27 | 0 | 7.8% |
| `get_issue` | 314 | 0 | 0 | 0% |
| `list` | 284 | 1 | 0 | 0.4% |
| `write` | 274 | 13 | 0 | 4.7% |
| `create_pr` | 261 | 33 | 0 | 12.6% |
| `load_skill` | 256 | 0 | 0 | 0% |
| `get_branch` | 195 | 1 | 0 | 0.5% |
| `get_pr_diff` | 184 | 1 | 0 | 0.5% |
| `merge_pr` | 179 | 1 | 0 | 0.6% |
| `glob` | 176 | 0 | 0 | 0% |
| `request_close_issue` | 171 | 6 | 0 | 3.5% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 103 | 9 | 0 | 8.7% |
| `search_code` | 97 | 0 | 0 | 0% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `launch_sub_agent` | 57 | 2 | 0 | 3.5% |
| `search_issues` | 57 | 0 | 0 | 0% |
| `list_prs` | 48 | 0 | 0 | 0% |
| `merge_base_into_branch` | 46 | 6 | 0 | 13% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 22 | 1 | 0 | 4.5% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `sync_branch` | 20 | 7 | 0 | 35% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 12 | 0 | 0 | 0% |
| `get_job_log` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `delegate_large` | 9 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_workflow_run` | 8 | 0 | 0 | 0% |
| `list_workflow_runs` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `mark_ready_for_review` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,149 | 67.2% |
| `edit` | 1,246 | 11.7% |
| `verify` | 962 | 9% |
| `search` | 860 | 8.1% |
| `open` | 427 | 4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 219 | 85.5% |
| `web-search` | 18 | 7% |
| `environment` | 4 | 1.6% |
| `invariant-shape` | 4 | 1.6% |
| `visual-design` | 3 | 1.2% |
| `vector-design` | 2 | 0.8% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `screenshot` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |
| `testing` | 1 | 0.4% |

## Degraded answers

A tool can answer and report that it answered badly — a search that came back unranked, a log that went nowhere. The call succeeded, so it is neither a failure nor a refusal, and it is easy for one of these to run for months with nobody reading it. **Read `last seen` before `reports`**: an old count is a fixed fault. That date is when the session file was last written, which is the run that touched it last and not necessarily the run that reported the problem — so it errs recent.

Nothing reported a problem alongside an answer.

## Never used

Over all time, because something used once a year is still used. Each of these sits in the prompt of every run and returns nothing.

Every declared server has been called at least once.

Skills never loaded:

- `customer-doc`
- `diagram`
- `explainer-video`
- `gh-actions-surface`
- `object-design`
- `on-demand-audit`
- `post-send-review`
- `project-bootstrap`
