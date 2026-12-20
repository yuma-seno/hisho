# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-20.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 594 | 1.7% | 26 | 6,191 | 4 | 5.4 |
| Last 30 days | 1,350 | 1.4% | 62 | 6,191 | 7 | 8.0 |
| Last year | 1,350 | 1.4% | 62 | 6,191 | 7 | 8.0 |
| All time | 1,350 | 1.4% | 62 | 6,191 | 7 | 8.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,331 |
| `failed` | 16 |
| `stopped` | 2 |
| `context_limit` | 1 |

## Last 7 days

202 sessions.

**Ran to an end without a report:** 43 of 198 sessions whose last run the core recorded as `completed` — 21.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**207,965,665 tokens** over 363 runs that reported them, **99.2% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.3% of that prompt was served from cache**, over the 361 of 363 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 123,415 | 1,190,469 | 8,467,050 | 22,361,402 | 207,965,665 |
| messages per session | 52 | 188 | 353 | 1,458 | 16,589 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 69 | 34.2% |
| `engineer` | 64 | 31.7% |
| `atomaton` | 55 | 27.2% |
| `architect` | 11 | 5.4% |
| `designer` | 3 | 1.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,560 | 105 | 77 | 2.9% |
| `read` | 1,075 | 17 | 4 | 1.6% |
| `grep` | 685 | 17 | 0 | 2.5% |
| `edit` | 515 | 19 | 0 | 3.7% |
| `fetch` | 150 | 6 | 0 | 4% |
| `commit_and_push` | 124 | 9 | 0 | 7.3% |
| `check_merge_readiness` | 122 | 1 | 0 | 0.8% |
| `create_pr` | 119 | 26 | 0 | 21.8% |
| `get_issue` | 108 | 0 | 0 | 0% |
| `get_issue_comments` | 90 | 0 | 1 | 0% |
| `get_pr` | 85 | 0 | 0 | 0% |
| `merge_pr` | 74 | 0 | 0 | 0% |
| `get_check_runs` | 73 | 1 | 0 | 1.4% |
| `load_skill` | 68 | 0 | 0 | 0% |
| `request_close_issue` | 65 | 2 | 0 | 3.1% |
| `create_sub_issue` | 59 | 5 | 0 | 8.5% |
| `write` | 56 | 1 | 0 | 1.8% |
| `get_branch` | 54 | 1 | 0 | 1.9% |
| `glob` | 43 | 0 | 0 | 0% |
| `get_pr_diff` | 38 | 0 | 0 | 0% |
| `list` | 38 | 0 | 0 | 0% |
| `get_pr_reviews` | 34 | 0 | 0 | 0% |
| `launch_sub_agent` | 31 | 2 | 0 | 6.5% |
| `list_pr_review_comments` | 29 | 0 | 0 | 0% |
| `search_issues` | 28 | 0 | 0 | 0% |
| `merge_base_into_branch` | 23 | 4 | 0 | 17.4% |
| `search_code` | 20 | 0 | 0 | 0% |
| `update_pr` | 20 | 0 | 0 | 0% |
| `list_prs` | 19 | 0 | 0 | 0% |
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
| `other` | 2,035 | 57.2% |
| `verify` | 816 | 22.9% |
| `edit` | 349 | 9.8% |
| `search` | 254 | 7.1% |
| `open` | 106 | 3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 52 | 76.5% |
| `web-search` | 8 | 11.8% |
| `vector-design` | 2 | 2.9% |
| `visual-design` | 2 | 2.9% |
| `environment` | 1 | 1.5% |
| `reference-repos` | 1 | 1.5% |
| `screenshot` | 1 | 1.5% |
| `testing` | 1 | 1.5% |

## Last 30 days

505 sessions.

**Ran to an end without a report:** 132 of 499 sessions whose last run the core recorded as `completed` — 26.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**798,543,361 tokens** over 717 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the 715 of 717 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 426,593 | 2,784,914 | 10,378,917 | 27,016,300 | 798,543,361 |
| messages per session | 79 | 210 | 350 | 1,458 | 52,336 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 179 | 35.4% |
| `engineer` | 155 | 30.7% |
| `atomaton` | 152 | 30.1% |
| `architect` | 14 | 2.8% |
| `designer` | 5 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,708 | 331 | 199 | 3.1% |
| `read` | 4,662 | 45 | 5 | 1% |
| `grep` | 2,754 | 34 | 1 | 1.2% |
| `edit` | 1,907 | 47 | 0 | 2.5% |
| `fetch` | 453 | 35 | 0 | 7.7% |
| `get_issue_comments` | 396 | 1 | 1 | 0.3% |
| `get_check_runs` | 353 | 7 | 0 | 2% |
| `commit_and_push` | 352 | 27 | 0 | 7.7% |
| `get_pr` | 351 | 2 | 0 | 0.6% |
| `check_merge_readiness` | 349 | 1 | 0 | 0.3% |
| `get_issue` | 315 | 0 | 0 | 0% |
| `list` | 284 | 1 | 0 | 0.4% |
| `write` | 276 | 13 | 0 | 4.7% |
| `create_pr` | 263 | 33 | 0 | 12.5% |
| `load_skill` | 257 | 0 | 0 | 0% |
| `get_branch` | 195 | 1 | 0 | 0.5% |
| `get_pr_diff` | 184 | 1 | 0 | 0.5% |
| `merge_pr` | 181 | 1 | 0 | 0.6% |
| `glob` | 177 | 0 | 0 | 0% |
| `request_close_issue` | 172 | 6 | 0 | 3.5% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 103 | 9 | 0 | 8.7% |
| `search_code` | 98 | 0 | 0 | 0% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `launch_sub_agent` | 57 | 2 | 0 | 3.5% |
| `search_issues` | 57 | 0 | 0 | 0% |
| `list_prs` | 48 | 0 | 0 | 0% |
| `merge_base_into_branch` | 48 | 6 | 0 | 12.5% |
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
| `other` | 7,195 | 67.2% |
| `edit` | 1,262 | 11.8% |
| `verify` | 962 | 9% |
| `search` | 861 | 8% |
| `open` | 428 | 4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 220 | 85.6% |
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

505 sessions.

**Ran to an end without a report:** 132 of 499 sessions whose last run the core recorded as `completed` — 26.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**798,543,361 tokens** over 717 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the 715 of 717 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 426,593 | 2,784,914 | 10,378,917 | 27,016,300 | 798,543,361 |
| messages per session | 79 | 210 | 350 | 1,458 | 52,336 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 179 | 35.4% |
| `engineer` | 155 | 30.7% |
| `atomaton` | 152 | 30.1% |
| `architect` | 14 | 2.8% |
| `designer` | 5 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,708 | 331 | 199 | 3.1% |
| `read` | 4,662 | 45 | 5 | 1% |
| `grep` | 2,754 | 34 | 1 | 1.2% |
| `edit` | 1,907 | 47 | 0 | 2.5% |
| `fetch` | 453 | 35 | 0 | 7.7% |
| `get_issue_comments` | 396 | 1 | 1 | 0.3% |
| `get_check_runs` | 353 | 7 | 0 | 2% |
| `commit_and_push` | 352 | 27 | 0 | 7.7% |
| `get_pr` | 351 | 2 | 0 | 0.6% |
| `check_merge_readiness` | 349 | 1 | 0 | 0.3% |
| `get_issue` | 315 | 0 | 0 | 0% |
| `list` | 284 | 1 | 0 | 0.4% |
| `write` | 276 | 13 | 0 | 4.7% |
| `create_pr` | 263 | 33 | 0 | 12.5% |
| `load_skill` | 257 | 0 | 0 | 0% |
| `get_branch` | 195 | 1 | 0 | 0.5% |
| `get_pr_diff` | 184 | 1 | 0 | 0.5% |
| `merge_pr` | 181 | 1 | 0 | 0.6% |
| `glob` | 177 | 0 | 0 | 0% |
| `request_close_issue` | 172 | 6 | 0 | 3.5% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 103 | 9 | 0 | 8.7% |
| `search_code` | 98 | 0 | 0 | 0% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `launch_sub_agent` | 57 | 2 | 0 | 3.5% |
| `search_issues` | 57 | 0 | 0 | 0% |
| `list_prs` | 48 | 0 | 0 | 0% |
| `merge_base_into_branch` | 48 | 6 | 0 | 12.5% |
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
| `other` | 7,195 | 67.2% |
| `edit` | 1,262 | 11.8% |
| `verify` | 962 | 9% |
| `search` | 861 | 8% |
| `open` | 428 | 4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 220 | 85.6% |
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

526 sessions.

**Ran to an end without a report:** 132 of 499 sessions whose last run the core recorded as `completed` — 26.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 21 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**798,543,361 tokens** over 717 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the 715 of 717 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 426,593 | 2,784,914 | 10,378,917 | 27,016,300 | 798,543,361 |
| messages per session | 75 | 210 | 350 | 1,458 | 52,457 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 180 | 34.2% |
| `engineer` | 171 | 32.5% |
| `atomaton` | 153 | 29.1% |
| `architect` | 14 | 2.7% |
| `designer` | 6 | 1.1% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,708 | 331 | 199 | 3.1% |
| `read` | 4,662 | 45 | 5 | 1% |
| `grep` | 2,754 | 34 | 1 | 1.2% |
| `edit` | 1,907 | 47 | 0 | 2.5% |
| `fetch` | 453 | 35 | 0 | 7.7% |
| `get_issue_comments` | 396 | 1 | 1 | 0.3% |
| `get_check_runs` | 353 | 7 | 0 | 2% |
| `commit_and_push` | 352 | 27 | 0 | 7.7% |
| `get_pr` | 351 | 2 | 0 | 0.6% |
| `check_merge_readiness` | 349 | 1 | 0 | 0.3% |
| `get_issue` | 315 | 0 | 0 | 0% |
| `list` | 284 | 1 | 0 | 0.4% |
| `write` | 276 | 13 | 0 | 4.7% |
| `create_pr` | 263 | 33 | 0 | 12.5% |
| `load_skill` | 257 | 0 | 0 | 0% |
| `get_branch` | 195 | 1 | 0 | 0.5% |
| `get_pr_diff` | 184 | 1 | 0 | 0.5% |
| `merge_pr` | 181 | 1 | 0 | 0.6% |
| `glob` | 177 | 0 | 0 | 0% |
| `request_close_issue` | 172 | 6 | 0 | 3.5% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 103 | 9 | 0 | 8.7% |
| `search_code` | 98 | 0 | 0 | 0% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `launch_sub_agent` | 57 | 2 | 0 | 3.5% |
| `search_issues` | 57 | 0 | 0 | 0% |
| `list_prs` | 48 | 0 | 0 | 0% |
| `merge_base_into_branch` | 48 | 6 | 0 | 12.5% |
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
| `other` | 7,195 | 67.2% |
| `edit` | 1,262 | 11.8% |
| `verify` | 962 | 9% |
| `search` | 861 | 8% |
| `open` | 428 | 4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 220 | 85.6% |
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
