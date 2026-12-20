# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-20.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 620 | 1.6% | 27 | 6,191 | 4 | 5.7 |
| Last 30 days | 1,382 | 1.4% | 59 | 6,191 | 6 | 8.0 |
| Last year | 1,382 | 1.4% | 59 | 6,191 | 6 | 8.0 |
| All time | 1,382 | 1.4% | 59 | 6,191 | 6 | 8.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,363 |
| `failed` | 16 |
| `stopped` | 2 |
| `context_limit` | 1 |

## Last 7 days

211 sessions.

**Ran to an end without a report:** 48 of 207 sessions whose last run the core recorded as `completed` — 23.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**207,915,365 tokens** over 371 runs that reported them, **99.2% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.2% of that prompt was served from cache**, over the 369 of 371 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 124,279 | 1,077,041 | 8,467,050 | 22,361,402 | 207,915,365 |
| messages per session | 50 | 182 | 353 | 1,458 | 16,638 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 74 | 35.1% |
| `engineer` | 68 | 32.2% |
| `atomaton` | 55 | 26.1% |
| `architect` | 11 | 5.2% |
| `designer` | 3 | 1.4% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 3,507 | 105 | 80 | 3% |
| `read` | 1,060 | 18 | 4 | 1.7% |
| `grep` | 678 | 17 | 0 | 2.5% |
| `edit` | 514 | 20 | 0 | 3.9% |
| `fetch` | 139 | 5 | 0 | 3.6% |
| `check_merge_readiness` | 129 | 1 | 1 | 0.8% |
| `commit_and_push` | 125 | 9 | 0 | 7.2% |
| `create_pr` | 124 | 28 | 0 | 22.6% |
| `get_issue` | 120 | 1 | 0 | 0.8% |
| `get_issue_comments` | 90 | 0 | 1 | 0% |
| `get_pr` | 88 | 0 | 0 | 0% |
| `merge_pr` | 79 | 0 | 0 | 0% |
| `request_close_issue` | 77 | 4 | 0 | 5.2% |
| `load_skill` | 68 | 0 | 0 | 0% |
| `get_check_runs` | 66 | 0 | 0 | 0% |
| `create_sub_issue` | 58 | 5 | 0 | 8.6% |
| `write` | 56 | 1 | 0 | 1.8% |
| `get_branch` | 55 | 1 | 0 | 1.8% |
| `get_pr_diff` | 41 | 0 | 0 | 0% |
| `glob` | 41 | 0 | 0 | 0% |
| `list` | 38 | 0 | 0 | 0% |
| `launch_sub_agent` | 33 | 3 | 0 | 9.1% |
| `get_pr_reviews` | 32 | 0 | 0 | 0% |
| `search_issues` | 28 | 0 | 0 | 0% |
| `list_pr_review_comments` | 27 | 0 | 0 | 0% |
| `merge_base_into_branch` | 25 | 4 | 1 | 16% |
| `list_prs` | 20 | 0 | 0 | 0% |
| `search_code` | 20 | 0 | 0 | 0% |
| `update_pr` | 20 | 0 | 0 | 0% |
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
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `mark_ready_for_review` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |
| `search_remote_code` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,036 | 58.1% |
| `verify` | 801 | 22.8% |
| `edit` | 354 | 10.1% |
| `search` | 219 | 6.2% |
| `open` | 97 | 2.8% |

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

516 sessions.

**Ran to an end without a report:** 137 of 510 sessions whose last run the core recorded as `completed` — 26.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**802,026,323 tokens** over 729 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the 727 of 729 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 420,242 | 2,766,764 | 10,378,917 | 27,016,300 | 802,026,323 |
| messages per session | 77 | 210 | 350 | 1,458 | 52,823 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 185 | 35.9% |
| `engineer` | 159 | 30.8% |
| `atomaton` | 153 | 29.7% |
| `architect` | 14 | 2.7% |
| `designer` | 5 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,762 | 335 | 206 | 3.1% |
| `read` | 4,671 | 46 | 5 | 1% |
| `grep` | 2,769 | 34 | 1 | 1.2% |
| `edit` | 1,910 | 48 | 0 | 2.5% |
| `fetch` | 453 | 35 | 0 | 7.7% |
| `get_issue_comments` | 397 | 1 | 1 | 0.3% |
| `check_merge_readiness` | 359 | 1 | 1 | 0.3% |
| `commit_and_push` | 357 | 27 | 0 | 7.6% |
| `get_pr` | 357 | 2 | 0 | 0.6% |
| `get_check_runs` | 354 | 7 | 0 | 2% |
| `get_issue` | 328 | 1 | 0 | 0.3% |
| `list` | 284 | 1 | 0 | 0.4% |
| `write` | 276 | 13 | 0 | 4.7% |
| `create_pr` | 272 | 35 | 0 | 12.9% |
| `load_skill` | 257 | 0 | 0 | 0% |
| `get_branch` | 196 | 1 | 0 | 0.5% |
| `merge_pr` | 189 | 1 | 0 | 0.5% |
| `get_pr_diff` | 187 | 1 | 0 | 0.5% |
| `request_close_issue` | 184 | 8 | 0 | 4.3% |
| `glob` | 177 | 0 | 0 | 0% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 104 | 9 | 0 | 8.7% |
| `search_code` | 98 | 0 | 0 | 0% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `launch_sub_agent` | 60 | 3 | 0 | 5% |
| `search_issues` | 57 | 0 | 0 | 0% |
| `merge_base_into_branch` | 50 | 6 | 1 | 12% |
| `list_prs` | 49 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 22 | 1 | 0 | 4.5% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `sync_branch` | 21 | 8 | 0 | 38.1% |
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
| `other` | 7,238 | 67.3% |
| `edit` | 1,273 | 11.8% |
| `verify` | 962 | 8.9% |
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

516 sessions.

**Ran to an end without a report:** 137 of 510 sessions whose last run the core recorded as `completed` — 26.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**802,026,323 tokens** over 729 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the 727 of 729 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 420,242 | 2,766,764 | 10,378,917 | 27,016,300 | 802,026,323 |
| messages per session | 77 | 210 | 350 | 1,458 | 52,823 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 185 | 35.9% |
| `engineer` | 159 | 30.8% |
| `atomaton` | 153 | 29.7% |
| `architect` | 14 | 2.7% |
| `designer` | 5 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,762 | 335 | 206 | 3.1% |
| `read` | 4,671 | 46 | 5 | 1% |
| `grep` | 2,769 | 34 | 1 | 1.2% |
| `edit` | 1,910 | 48 | 0 | 2.5% |
| `fetch` | 453 | 35 | 0 | 7.7% |
| `get_issue_comments` | 397 | 1 | 1 | 0.3% |
| `check_merge_readiness` | 359 | 1 | 1 | 0.3% |
| `commit_and_push` | 357 | 27 | 0 | 7.6% |
| `get_pr` | 357 | 2 | 0 | 0.6% |
| `get_check_runs` | 354 | 7 | 0 | 2% |
| `get_issue` | 328 | 1 | 0 | 0.3% |
| `list` | 284 | 1 | 0 | 0.4% |
| `write` | 276 | 13 | 0 | 4.7% |
| `create_pr` | 272 | 35 | 0 | 12.9% |
| `load_skill` | 257 | 0 | 0 | 0% |
| `get_branch` | 196 | 1 | 0 | 0.5% |
| `merge_pr` | 189 | 1 | 0 | 0.5% |
| `get_pr_diff` | 187 | 1 | 0 | 0.5% |
| `request_close_issue` | 184 | 8 | 0 | 4.3% |
| `glob` | 177 | 0 | 0 | 0% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 104 | 9 | 0 | 8.7% |
| `search_code` | 98 | 0 | 0 | 0% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `launch_sub_agent` | 60 | 3 | 0 | 5% |
| `search_issues` | 57 | 0 | 0 | 0% |
| `merge_base_into_branch` | 50 | 6 | 1 | 12% |
| `list_prs` | 49 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 22 | 1 | 0 | 4.5% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `sync_branch` | 21 | 8 | 0 | 38.1% |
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
| `other` | 7,238 | 67.3% |
| `edit` | 1,273 | 11.8% |
| `verify` | 962 | 8.9% |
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

537 sessions.

**Ran to an end without a report:** 137 of 510 sessions whose last run the core recorded as `completed` — 26.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 21 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**802,026,323 tokens** over 729 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the 727 of 729 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 420,242 | 2,766,764 | 10,378,917 | 27,016,300 | 802,026,323 |
| messages per session | 74 | 209 | 350 | 1,458 | 52,944 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 186 | 34.6% |
| `engineer` | 175 | 32.6% |
| `atomaton` | 154 | 28.7% |
| `architect` | 14 | 2.6% |
| `designer` | 6 | 1.1% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,762 | 335 | 206 | 3.1% |
| `read` | 4,671 | 46 | 5 | 1% |
| `grep` | 2,769 | 34 | 1 | 1.2% |
| `edit` | 1,910 | 48 | 0 | 2.5% |
| `fetch` | 453 | 35 | 0 | 7.7% |
| `get_issue_comments` | 397 | 1 | 1 | 0.3% |
| `check_merge_readiness` | 359 | 1 | 1 | 0.3% |
| `commit_and_push` | 357 | 27 | 0 | 7.6% |
| `get_pr` | 357 | 2 | 0 | 0.6% |
| `get_check_runs` | 354 | 7 | 0 | 2% |
| `get_issue` | 328 | 1 | 0 | 0.3% |
| `list` | 284 | 1 | 0 | 0.4% |
| `write` | 276 | 13 | 0 | 4.7% |
| `create_pr` | 272 | 35 | 0 | 12.9% |
| `load_skill` | 257 | 0 | 0 | 0% |
| `get_branch` | 196 | 1 | 0 | 0.5% |
| `merge_pr` | 189 | 1 | 0 | 0.5% |
| `get_pr_diff` | 187 | 1 | 0 | 0.5% |
| `request_close_issue` | 184 | 8 | 0 | 4.3% |
| `glob` | 177 | 0 | 0 | 0% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 104 | 9 | 0 | 8.7% |
| `search_code` | 98 | 0 | 0 | 0% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `launch_sub_agent` | 60 | 3 | 0 | 5% |
| `search_issues` | 57 | 0 | 0 | 0% |
| `merge_base_into_branch` | 50 | 6 | 1 | 12% |
| `list_prs` | 49 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 22 | 1 | 0 | 4.5% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `sync_branch` | 21 | 8 | 0 | 38.1% |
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
| `other` | 7,238 | 67.3% |
| `edit` | 1,273 | 11.8% |
| `verify` | 962 | 8.9% |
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
