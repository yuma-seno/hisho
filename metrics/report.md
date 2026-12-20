# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-20.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 604 | 1.7% | 27 | 6,191 | 4 | 5.8 |
| Last 30 days | 1,324 | 1.4% | 62 | 6,191 | 7 | 8.1 |
| Last year | 1,324 | 1.4% | 62 | 6,191 | 7 | 8.1 |
| All time | 1,324 | 1.4% | 62 | 6,191 | 7 | 8.1 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,305 |
| `failed` | 16 |
| `stopped` | 2 |
| `context_limit` | 1 |

## Last 7 days

197 sessions.

**Ran to an end without a report:** 41 of 193 sessions whose last run the core recorded as `completed` — 21.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**249,436,690 tokens** over 370 runs that reported them, **99.3% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.4% of that prompt was served from cache**, over the 369 of 370 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 124,867 | 1,303,730 | 10,056,901 | 27,016,300 | 249,436,690 |
| messages per session | 53 | 199 | 496 | 1,458 | 17,010 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 68 | 34.5% |
| `engineer` | 64 | 32.5% |
| `atomaton` | 52 | 26.4% |
| `architect` | 11 | 5.6% |
| `designer` | 2 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,791 | 105 | 83 | 2.8% |
| `read` | 1,121 | 17 | 3 | 1.5% |
| `grep` | 699 | 14 | 0 | 2% |
| `edit` | 487 | 16 | 0 | 3.3% |
| `fetch` | 177 | 9 | 0 | 5.1% |
| `check_merge_readiness` | 127 | 1 | 0 | 0.8% |
| `commit_and_push` | 127 | 12 | 0 | 9.4% |
| `create_pr` | 118 | 24 | 0 | 20.3% |
| `get_issue` | 104 | 0 | 0 | 0% |
| `get_pr` | 94 | 0 | 0 | 0% |
| `get_check_runs` | 90 | 1 | 0 | 1.1% |
| `get_issue_comments` | 89 | 0 | 1 | 0% |
| `merge_pr` | 78 | 0 | 0 | 0% |
| `load_skill` | 72 | 0 | 0 | 0% |
| `request_close_issue` | 67 | 2 | 0 | 3% |
| `get_branch` | 62 | 1 | 0 | 1.6% |
| `create_sub_issue` | 56 | 5 | 0 | 8.9% |
| `write` | 56 | 1 | 0 | 1.8% |
| `glob` | 50 | 0 | 0 | 0% |
| `get_pr_diff` | 42 | 0 | 0 | 0% |
| `get_pr_reviews` | 37 | 0 | 0 | 0% |
| `list` | 35 | 0 | 0 | 0% |
| `list_pr_review_comments` | 31 | 0 | 0 | 0% |
| `search_issues` | 29 | 0 | 0 | 0% |
| `launch_sub_agent` | 28 | 1 | 0 | 3.6% |
| `merge_base_into_branch` | 22 | 4 | 0 | 18.2% |
| `update_pr` | 22 | 0 | 0 | 0% |
| `list_prs` | 20 | 0 | 0 | 0% |
| `search_code` | 16 | 0 | 0 | 0% |
| `get_job_log` | 9 | 0 | 0 | 0% |
| `delegate_readonly` | 8 | 0 | 0 | 0% |
| `publish_draft` | 8 | 0 | 0 | 0% |
| `sync_branch` | 8 | 4 | 0 | 50% |
| `delegate` | 6 | 0 | 0 | 0% |
| `delegate_readonly_large` | 6 | 0 | 0 | 0% |
| `get_workflow_run` | 6 | 0 | 0 | 0% |
| `create_root_issue` | 4 | 0 | 0 | 0% |
| `list_issues` | 4 | 0 | 0 | 0% |
| `list_workflow_runs` | 4 | 0 | 0 | 0% |
| `search_remote_code` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `mark_ready_for_review` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,098 | 55.3% |
| `verify` | 849 | 22.4% |
| `edit` | 370 | 9.8% |
| `search` | 321 | 8.5% |
| `open` | 153 | 4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 55 | 76.4% |
| `web-search` | 8 | 11.1% |
| `vector-design` | 2 | 2.8% |
| `visual-design` | 2 | 2.8% |
| `agent-prompt-surface` | 1 | 1.4% |
| `environment` | 1 | 1.4% |
| `invariant-shape` | 1 | 1.4% |
| `reference-repos` | 1 | 1.4% |
| `testing` | 1 | 1.4% |

## Last 30 days

489 sessions.

**Ran to an end without a report:** 127 of 483 sessions whose last run the core recorded as `completed` — 26.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**790,694,603 tokens** over 703 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the 702 of 703 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 430,584 | 2,812,145 | 10,378,917 | 27,016,300 | 790,694,603 |
| messages per session | 79 | 211 | 353 | 1,458 | 51,144 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 174 | 35.6% |
| `engineer` | 151 | 30.9% |
| `atomaton` | 146 | 29.9% |
| `architect` | 14 | 2.9% |
| `designer` | 4 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,572 | 324 | 196 | 3.1% |
| `read` | 4,627 | 45 | 4 | 1% |
| `grep` | 2,723 | 31 | 1 | 1.1% |
| `edit` | 1,830 | 43 | 0 | 2.3% |
| `fetch` | 452 | 35 | 0 | 7.7% |
| `get_issue_comments` | 391 | 1 | 1 | 0.3% |
| `get_check_runs` | 353 | 7 | 0 | 2% |
| `get_pr` | 351 | 2 | 0 | 0.6% |
| `check_merge_readiness` | 343 | 1 | 0 | 0.3% |
| `commit_and_push` | 341 | 27 | 0 | 7.9% |
| `get_issue` | 306 | 0 | 0 | 0% |
| `list` | 281 | 1 | 0 | 0.4% |
| `write` | 271 | 13 | 0 | 4.8% |
| `create_pr` | 255 | 31 | 0 | 12.2% |
| `load_skill` | 254 | 0 | 0 | 0% |
| `get_branch` | 195 | 1 | 0 | 0.5% |
| `get_pr_diff` | 183 | 1 | 0 | 0.5% |
| `merge_pr` | 178 | 1 | 0 | 0.6% |
| `glob` | 175 | 0 | 0 | 0% |
| `request_close_issue` | 170 | 6 | 0 | 3.5% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 96 | 9 | 0 | 9.4% |
| `search_code` | 94 | 0 | 0 | 0% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `search_issues` | 57 | 0 | 0 | 0% |
| `launch_sub_agent` | 53 | 1 | 0 | 1.9% |
| `list_prs` | 48 | 0 | 0 | 0% |
| `merge_base_into_branch` | 46 | 6 | 0 | 13% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `delegate` | 20 | 1 | 0 | 5% |
| `sync_branch` | 20 | 7 | 0 | 35% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `get_job_log` | 9 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_large` | 8 | 0 | 0 | 0% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_workflow_run` | 6 | 0 | 0 | 0% |
| `list_workflow_runs` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `mark_ready_for_review` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,092 | 67.1% |
| `edit` | 1,231 | 11.6% |
| `verify` | 962 | 9.1% |
| `search` | 860 | 8.1% |
| `open` | 427 | 4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 218 | 85.8% |
| `web-search` | 18 | 7.1% |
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

489 sessions.

**Ran to an end without a report:** 127 of 483 sessions whose last run the core recorded as `completed` — 26.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**790,694,603 tokens** over 703 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the 702 of 703 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 430,584 | 2,812,145 | 10,378,917 | 27,016,300 | 790,694,603 |
| messages per session | 79 | 211 | 353 | 1,458 | 51,144 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 174 | 35.6% |
| `engineer` | 151 | 30.9% |
| `atomaton` | 146 | 29.9% |
| `architect` | 14 | 2.9% |
| `designer` | 4 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,572 | 324 | 196 | 3.1% |
| `read` | 4,627 | 45 | 4 | 1% |
| `grep` | 2,723 | 31 | 1 | 1.1% |
| `edit` | 1,830 | 43 | 0 | 2.3% |
| `fetch` | 452 | 35 | 0 | 7.7% |
| `get_issue_comments` | 391 | 1 | 1 | 0.3% |
| `get_check_runs` | 353 | 7 | 0 | 2% |
| `get_pr` | 351 | 2 | 0 | 0.6% |
| `check_merge_readiness` | 343 | 1 | 0 | 0.3% |
| `commit_and_push` | 341 | 27 | 0 | 7.9% |
| `get_issue` | 306 | 0 | 0 | 0% |
| `list` | 281 | 1 | 0 | 0.4% |
| `write` | 271 | 13 | 0 | 4.8% |
| `create_pr` | 255 | 31 | 0 | 12.2% |
| `load_skill` | 254 | 0 | 0 | 0% |
| `get_branch` | 195 | 1 | 0 | 0.5% |
| `get_pr_diff` | 183 | 1 | 0 | 0.5% |
| `merge_pr` | 178 | 1 | 0 | 0.6% |
| `glob` | 175 | 0 | 0 | 0% |
| `request_close_issue` | 170 | 6 | 0 | 3.5% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 96 | 9 | 0 | 9.4% |
| `search_code` | 94 | 0 | 0 | 0% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `search_issues` | 57 | 0 | 0 | 0% |
| `launch_sub_agent` | 53 | 1 | 0 | 1.9% |
| `list_prs` | 48 | 0 | 0 | 0% |
| `merge_base_into_branch` | 46 | 6 | 0 | 13% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `delegate` | 20 | 1 | 0 | 5% |
| `sync_branch` | 20 | 7 | 0 | 35% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `get_job_log` | 9 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_large` | 8 | 0 | 0 | 0% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_workflow_run` | 6 | 0 | 0 | 0% |
| `list_workflow_runs` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `mark_ready_for_review` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,092 | 67.1% |
| `edit` | 1,231 | 11.6% |
| `verify` | 962 | 9.1% |
| `search` | 860 | 8.1% |
| `open` | 427 | 4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 218 | 85.8% |
| `web-search` | 18 | 7.1% |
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

510 sessions.

**Ran to an end without a report:** 127 of 483 sessions whose last run the core recorded as `completed` — 26.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 21 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**790,694,603 tokens** over 703 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the 702 of 703 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 430,584 | 2,812,145 | 10,378,917 | 27,016,300 | 790,694,603 |
| messages per session | 76 | 210 | 350 | 1,458 | 51,265 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 175 | 34.3% |
| `engineer` | 167 | 32.7% |
| `atomaton` | 147 | 28.8% |
| `architect` | 14 | 2.7% |
| `designer` | 5 | 1% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,572 | 324 | 196 | 3.1% |
| `read` | 4,627 | 45 | 4 | 1% |
| `grep` | 2,723 | 31 | 1 | 1.1% |
| `edit` | 1,830 | 43 | 0 | 2.3% |
| `fetch` | 452 | 35 | 0 | 7.7% |
| `get_issue_comments` | 391 | 1 | 1 | 0.3% |
| `get_check_runs` | 353 | 7 | 0 | 2% |
| `get_pr` | 351 | 2 | 0 | 0.6% |
| `check_merge_readiness` | 343 | 1 | 0 | 0.3% |
| `commit_and_push` | 341 | 27 | 0 | 7.9% |
| `get_issue` | 306 | 0 | 0 | 0% |
| `list` | 281 | 1 | 0 | 0.4% |
| `write` | 271 | 13 | 0 | 4.8% |
| `create_pr` | 255 | 31 | 0 | 12.2% |
| `load_skill` | 254 | 0 | 0 | 0% |
| `get_branch` | 195 | 1 | 0 | 0.5% |
| `get_pr_diff` | 183 | 1 | 0 | 0.5% |
| `merge_pr` | 178 | 1 | 0 | 0.6% |
| `glob` | 175 | 0 | 0 | 0% |
| `request_close_issue` | 170 | 6 | 0 | 3.5% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 96 | 9 | 0 | 9.4% |
| `search_code` | 94 | 0 | 0 | 0% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `search_issues` | 57 | 0 | 0 | 0% |
| `launch_sub_agent` | 53 | 1 | 0 | 1.9% |
| `list_prs` | 48 | 0 | 0 | 0% |
| `merge_base_into_branch` | 46 | 6 | 0 | 13% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `delegate` | 20 | 1 | 0 | 5% |
| `sync_branch` | 20 | 7 | 0 | 35% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `get_job_log` | 9 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_large` | 8 | 0 | 0 | 0% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_workflow_run` | 6 | 0 | 0 | 0% |
| `list_workflow_runs` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `mark_ready_for_review` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,092 | 67.1% |
| `edit` | 1,231 | 11.6% |
| `verify` | 962 | 9.1% |
| `search` | 860 | 8.1% |
| `open` | 427 | 4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 218 | 85.8% |
| `web-search` | 18 | 7.1% |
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
