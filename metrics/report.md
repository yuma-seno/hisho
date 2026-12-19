# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-19.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 468 | 2.1% | 58 | 6,191 | 7 | 9.0 |
| Last 30 days | 1,111 | 1.7% | 89 | 6,191 | 9 | 9.0 |
| Last year | 1,111 | 1.7% | 89 | 6,191 | 9 | 9.0 |
| All time | 1,111 | 1.7% | 89 | 6,191 | 9 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,092 |
| `failed` | 16 |
| `stopped` | 2 |
| `context_limit` | 1 |

## Last 7 days

198 sessions.

**Ran to an end without a report:** 40 of 194 sessions whose last run the core recorded as `completed` — 20.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**274,428,663 tokens** over 208 runs that reported them, **99.3% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.5% of that prompt was served from cache**, over the 207 of 208 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 510,063 | 2,623,423 | 14,086,999 | 27,016,300 | 274,428,663 |
| messages per session | 56 | 206 | 496 | 1,458 | 18,624 |

| agent | sessions | share |
| --- | ---: | ---: |
| `engineer` | 68 | 34.3% |
| `reviewer` | 67 | 33.8% |
| `atomaton` | 51 | 25.8% |
| `architect` | 10 | 5.1% |
| `designer` | 2 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,186 | 125 | 86 | 3% |
| `read` | 1,277 | 17 | 1 | 1.3% |
| `grep` | 771 | 12 | 0 | 1.6% |
| `edit` | 577 | 19 | 0 | 3.3% |
| `fetch` | 206 | 13 | 0 | 6.3% |
| `commit_and_push` | 143 | 18 | 0 | 12.6% |
| `get_issue_comments` | 132 | 0 | 1 | 0% |
| `check_merge_readiness` | 130 | 1 | 0 | 0.8% |
| `create_pr` | 126 | 24 | 0 | 19% |
| `get_check_runs` | 117 | 1 | 0 | 0.9% |
| `get_issue` | 111 | 0 | 0 | 0% |
| `get_pr` | 100 | 0 | 0 | 0% |
| `merge_pr` | 82 | 0 | 0 | 0% |
| `load_skill` | 76 | 0 | 0 | 0% |
| `write` | 71 | 1 | 0 | 1.4% |
| `get_branch` | 67 | 1 | 0 | 1.5% |
| `create_sub_issue` | 66 | 7 | 0 | 10.6% |
| `request_close_issue` | 63 | 2 | 0 | 3.2% |
| `get_pr_diff` | 49 | 0 | 0 | 0% |
| `glob` | 48 | 0 | 0 | 0% |
| `get_pr_reviews` | 42 | 0 | 0 | 0% |
| `list` | 41 | 0 | 0 | 0% |
| `launch_sub_agent` | 35 | 1 | 0 | 2.9% |
| `list_pr_review_comments` | 33 | 0 | 0 | 0% |
| `update_pr` | 30 | 1 | 0 | 3.3% |
| `search_issues` | 29 | 0 | 0 | 0% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `merge_base_into_branch` | 20 | 4 | 0 | 20% |
| `search_code` | 19 | 0 | 0 | 0% |
| `delegate_readonly` | 8 | 0 | 0 | 0% |
| `publish_draft` | 8 | 0 | 0 | 0% |
| `delegate` | 7 | 0 | 0 | 0% |
| `sync_branch` | 7 | 4 | 0 | 57.1% |
| `delegate_readonly_large` | 6 | 0 | 0 | 0% |
| `delegate_large` | 4 | 0 | 0 | 0% |
| `get_job_log` | 4 | 0 | 0 | 0% |
| `list_issues` | 4 | 0 | 0 | 0% |
| `search_remote_code` | 4 | 0 | 0 | 0% |
| `create_root_issue` | 3 | 0 | 0 | 0% |
| `get_workflow_run` | 3 | 0 | 0 | 0% |
| `list_workflow_runs` | 1 | 0 | 0 | 0% |
| `mark_ready_for_review` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,383 | 56.9% |
| `verify` | 855 | 20.4% |
| `edit` | 391 | 9.3% |
| `search` | 375 | 9% |
| `open` | 182 | 4.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 55 | 72.4% |
| `web-search` | 10 | 13.2% |
| `invariant-shape` | 3 | 3.9% |
| `vector-design` | 2 | 2.6% |
| `visual-design` | 2 | 2.6% |
| `agent-prompt-surface` | 1 | 1.3% |
| `environment` | 1 | 1.3% |
| `reference-repos` | 1 | 1.3% |
| `testing` | 1 | 1.3% |

## Last 30 days

478 sessions.

**Ran to an end without a report:** 124 of 472 sessions whose last run the core recorded as `completed` — 26.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**769,734,512 tokens** over 518 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the 517 of 518 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 736,198 | 3,219,574 | 12,266,063 | 27,016,300 | 769,734,512 |
| messages per session | 80 | 211 | 350 | 1,458 | 50,199 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 169 | 35.4% |
| `engineer` | 150 | 31.4% |
| `atomaton` | 142 | 29.7% |
| `architect` | 13 | 2.7% |
| `designer` | 4 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,505 | 322 | 193 | 3.1% |
| `read` | 4,610 | 43 | 2 | 0.9% |
| `grep` | 2,695 | 29 | 1 | 1.1% |
| `edit` | 1,824 | 43 | 0 | 2.4% |
| `fetch` | 452 | 35 | 0 | 7.7% |
| `get_issue_comments` | 390 | 1 | 1 | 0.3% |
| `get_check_runs` | 350 | 7 | 0 | 2% |
| `get_pr` | 345 | 2 | 0 | 0.6% |
| `commit_and_push` | 336 | 27 | 0 | 8% |
| `check_merge_readiness` | 330 | 1 | 0 | 0.3% |
| `get_issue` | 301 | 0 | 0 | 0% |
| `list` | 280 | 1 | 0 | 0.4% |
| `write` | 270 | 13 | 0 | 4.8% |
| `load_skill` | 251 | 0 | 0 | 0% |
| `create_pr` | 249 | 29 | 0 | 11.6% |
| `get_branch` | 192 | 1 | 0 | 0.5% |
| `get_pr_diff` | 181 | 1 | 0 | 0.6% |
| `glob` | 171 | 0 | 0 | 0% |
| `merge_pr` | 171 | 1 | 0 | 0.6% |
| `request_close_issue` | 163 | 6 | 0 | 3.7% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 96 | 10 | 0 | 10.4% |
| `search_code` | 94 | 0 | 0 | 0% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `search_issues` | 55 | 0 | 0 | 0% |
| `launch_sub_agent` | 53 | 1 | 0 | 1.9% |
| `list_prs` | 46 | 0 | 0 | 0% |
| `merge_base_into_branch` | 44 | 6 | 0 | 13.6% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 20 | 2 | 0 | 10% |
| `delegate` | 19 | 1 | 0 | 5.3% |
| `sync_branch` | 19 | 7 | 0 | 36.8% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_large` | 8 | 0 | 0 | 0% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_job_log` | 4 | 0 | 0 | 0% |
| `get_workflow_run` | 3 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `list_workflow_runs` | 1 | 0 | 0 | 0% |
| `mark_ready_for_review` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,032 | 66.9% |
| `edit` | 1,224 | 11.7% |
| `verify` | 962 | 9.2% |
| `search` | 860 | 8.2% |
| `open` | 427 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 215 | 85.7% |
| `web-search` | 18 | 7.2% |
| `environment` | 4 | 1.6% |
| `invariant-shape` | 4 | 1.6% |
| `visual-design` | 3 | 1.2% |
| `vector-design` | 2 | 0.8% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |
| `testing` | 1 | 0.4% |

## Last year

478 sessions.

**Ran to an end without a report:** 124 of 472 sessions whose last run the core recorded as `completed` — 26.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**769,734,512 tokens** over 518 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the 517 of 518 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 736,198 | 3,219,574 | 12,266,063 | 27,016,300 | 769,734,512 |
| messages per session | 80 | 211 | 350 | 1,458 | 50,199 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 169 | 35.4% |
| `engineer` | 150 | 31.4% |
| `atomaton` | 142 | 29.7% |
| `architect` | 13 | 2.7% |
| `designer` | 4 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,505 | 322 | 193 | 3.1% |
| `read` | 4,610 | 43 | 2 | 0.9% |
| `grep` | 2,695 | 29 | 1 | 1.1% |
| `edit` | 1,824 | 43 | 0 | 2.4% |
| `fetch` | 452 | 35 | 0 | 7.7% |
| `get_issue_comments` | 390 | 1 | 1 | 0.3% |
| `get_check_runs` | 350 | 7 | 0 | 2% |
| `get_pr` | 345 | 2 | 0 | 0.6% |
| `commit_and_push` | 336 | 27 | 0 | 8% |
| `check_merge_readiness` | 330 | 1 | 0 | 0.3% |
| `get_issue` | 301 | 0 | 0 | 0% |
| `list` | 280 | 1 | 0 | 0.4% |
| `write` | 270 | 13 | 0 | 4.8% |
| `load_skill` | 251 | 0 | 0 | 0% |
| `create_pr` | 249 | 29 | 0 | 11.6% |
| `get_branch` | 192 | 1 | 0 | 0.5% |
| `get_pr_diff` | 181 | 1 | 0 | 0.6% |
| `glob` | 171 | 0 | 0 | 0% |
| `merge_pr` | 171 | 1 | 0 | 0.6% |
| `request_close_issue` | 163 | 6 | 0 | 3.7% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 96 | 10 | 0 | 10.4% |
| `search_code` | 94 | 0 | 0 | 0% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `search_issues` | 55 | 0 | 0 | 0% |
| `launch_sub_agent` | 53 | 1 | 0 | 1.9% |
| `list_prs` | 46 | 0 | 0 | 0% |
| `merge_base_into_branch` | 44 | 6 | 0 | 13.6% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 20 | 2 | 0 | 10% |
| `delegate` | 19 | 1 | 0 | 5.3% |
| `sync_branch` | 19 | 7 | 0 | 36.8% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_large` | 8 | 0 | 0 | 0% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_job_log` | 4 | 0 | 0 | 0% |
| `get_workflow_run` | 3 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `list_workflow_runs` | 1 | 0 | 0 | 0% |
| `mark_ready_for_review` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,032 | 66.9% |
| `edit` | 1,224 | 11.7% |
| `verify` | 962 | 9.2% |
| `search` | 860 | 8.2% |
| `open` | 427 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 215 | 85.7% |
| `web-search` | 18 | 7.2% |
| `environment` | 4 | 1.6% |
| `invariant-shape` | 4 | 1.6% |
| `visual-design` | 3 | 1.2% |
| `vector-design` | 2 | 0.8% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |
| `testing` | 1 | 0.4% |

## All time

499 sessions.

**Ran to an end without a report:** 124 of 472 sessions whose last run the core recorded as `completed` — 26.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 21 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**769,734,512 tokens** over 518 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the 517 of 518 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 736,198 | 3,219,574 | 12,266,063 | 27,016,300 | 769,734,512 |
| messages per session | 77 | 210 | 350 | 1,458 | 50,320 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 170 | 34.1% |
| `engineer` | 166 | 33.3% |
| `atomaton` | 143 | 28.7% |
| `architect` | 13 | 2.6% |
| `designer` | 5 | 1% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,505 | 322 | 193 | 3.1% |
| `read` | 4,610 | 43 | 2 | 0.9% |
| `grep` | 2,695 | 29 | 1 | 1.1% |
| `edit` | 1,824 | 43 | 0 | 2.4% |
| `fetch` | 452 | 35 | 0 | 7.7% |
| `get_issue_comments` | 390 | 1 | 1 | 0.3% |
| `get_check_runs` | 350 | 7 | 0 | 2% |
| `get_pr` | 345 | 2 | 0 | 0.6% |
| `commit_and_push` | 336 | 27 | 0 | 8% |
| `check_merge_readiness` | 330 | 1 | 0 | 0.3% |
| `get_issue` | 301 | 0 | 0 | 0% |
| `list` | 280 | 1 | 0 | 0.4% |
| `write` | 270 | 13 | 0 | 4.8% |
| `load_skill` | 251 | 0 | 0 | 0% |
| `create_pr` | 249 | 29 | 0 | 11.6% |
| `get_branch` | 192 | 1 | 0 | 0.5% |
| `get_pr_diff` | 181 | 1 | 0 | 0.6% |
| `glob` | 171 | 0 | 0 | 0% |
| `merge_pr` | 171 | 1 | 0 | 0.6% |
| `request_close_issue` | 163 | 6 | 0 | 3.7% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 96 | 10 | 0 | 10.4% |
| `search_code` | 94 | 0 | 0 | 0% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `search_issues` | 55 | 0 | 0 | 0% |
| `launch_sub_agent` | 53 | 1 | 0 | 1.9% |
| `list_prs` | 46 | 0 | 0 | 0% |
| `merge_base_into_branch` | 44 | 6 | 0 | 13.6% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 20 | 2 | 0 | 10% |
| `delegate` | 19 | 1 | 0 | 5.3% |
| `sync_branch` | 19 | 7 | 0 | 36.8% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_large` | 8 | 0 | 0 | 0% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_job_log` | 4 | 0 | 0 | 0% |
| `get_workflow_run` | 3 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `list_workflow_runs` | 1 | 0 | 0 | 0% |
| `mark_ready_for_review` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,032 | 66.9% |
| `edit` | 1,224 | 11.7% |
| `verify` | 962 | 9.2% |
| `search` | 860 | 8.2% |
| `open` | 427 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 215 | 85.7% |
| `web-search` | 18 | 7.2% |
| `environment` | 4 | 1.6% |
| `invariant-shape` | 4 | 1.6% |
| `visual-design` | 3 | 1.2% |
| `vector-design` | 2 | 0.8% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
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
- `screenshot`
