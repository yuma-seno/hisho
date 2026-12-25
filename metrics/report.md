# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-25.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 485 | 0% | 21 | 3,705 | 3 | 5.0 |
| Last 30 days | 1,565 | 1.2% | 63 | 6,191 | 7 | 8.0 |
| Last year | 1,565 | 1.2% | 63 | 6,191 | 7 | 8.0 |
| All time | 1,565 | 1.2% | 63 | 6,191 | 7 | 8.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,546 |
| `failed` | 16 |
| `stopped` | 2 |
| `context_limit` | 1 |

## Last 7 days

129 sessions.

**Ran to an end without a report:** 33 of 129 sessions whose last run the core recorded as `completed` — 25.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**140,964,223 tokens** over 322 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**90.4% of that prompt was served from cache**, over the 319 of 322 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 120,787 | 919,681 | 3,814,774 | 20,816,851 | 140,964,223 |
| messages per session | 64 | 147 | 353 | 361 | 9,674 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 58 | 45% |
| `atomaton` | 36 | 27.9% |
| `engineer` | 29 | 22.5% |
| `architect` | 5 | 3.9% |
| `designer` | 1 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `read` | 978 | 22 | 4 | 2.2% |
| `bash` | 585 | 25 | 31 | 4.3% |
| `grep` | 509 | 25 | 0 | 4.9% |
| `edit` | 191 | 5 | 1 | 2.6% |
| `check_merge_readiness` | 140 | 0 | 1 | 0% |
| `get_job_log` | 139 | 1 | 0 | 0.7% |
| `load_skill` | 134 | 2 | 0 | 1.5% |
| `get_pr` | 78 | 0 | 0 | 0% |
| `get_issue_comments` | 69 | 0 | 0 | 0% |
| `commit_and_push` | 66 | 0 | 0 | 0% |
| `get_issue` | 65 | 1 | 0 | 1.5% |
| `get_pr_diff` | 60 | 0 | 0 | 0% |
| `create_pr` | 54 | 13 | 0 | 24.1% |
| `get_workflow_run` | 42 | 11 | 0 | 26.2% |
| `read_public_thread` | 39 | 0 | 0 | 0% |
| `glob` | 38 | 1 | 0 | 2.6% |
| `fetch` | 36 | 2 | 0 | 5.6% |
| `get_check_runs` | 34 | 0 | 0 | 0% |
| `list_workflow_runs` | 34 | 0 | 0 | 0% |
| `merge_pr` | 33 | 0 | 0 | 0% |
| `request_close_issue` | 32 | 2 | 0 | 6.3% |
| `search_public_issues` | 26 | 0 | 0 | 0% |
| `get_branch` | 25 | 0 | 0 | 0% |
| `get_pr_reviews` | 24 | 0 | 0 | 0% |
| `list` | 24 | 1 | 0 | 4.2% |
| `merge_base_into_branch` | 22 | 0 | 3 | 0% |
| `create_sub_issue` | 21 | 1 | 0 | 4.8% |
| `write` | 21 | 1 | 0 | 4.8% |
| `list_pr_review_comments` | 19 | 0 | 0 | 0% |
| `search_code` | 18 | 0 | 0 | 0% |
| `list_prs` | 17 | 0 | 0 | 0% |
| `update_pr` | 16 | 1 | 0 | 6.3% |
| `delegate_readonly` | 14 | 2 | 0 | 14.3% |
| `launch_sub_agent` | 14 | 2 | 0 | 14.3% |
| `search_issues` | 14 | 0 | 0 | 0% |
| `delegate` | 9 | 0 | 0 | 0% |
| `get_issue_family` | 6 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `search_remote_code` | 3 | 0 | 0 | 0% |
| `sync_branch` | 3 | 1 | 0 | 33.3% |
| `list_issues` | 2 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `create_root_issue` | 1 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |
| `publish_draft` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 441 | 75.4% |
| `edit` | 98 | 16.8% |
| `open` | 21 | 3.6% |
| `search` | 14 | 2.4% |
| `verify` | 11 | 1.9% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 61 | 45.5% |
| `testing` | 37 | 27.6% |
| `object-design` | 31 | 23.1% |
| `invariant-shape` | 3 | 2.2% |
| `reference-repos` | 1 | 0.7% |
| `screenshot` | 1 | 0.7% |

## Last 30 days

584 sessions.

**Ran to an end without a report:** 148 of 578 sessions whose last run the core recorded as `completed` — 25.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**904,170,598 tokens** over 823 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the 819 of 823 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 449,361 | 2,570,490 | 10,830,366 | 27,016,300 | 904,170,598 |
| messages per session | 78 | 207 | 353 | 1,458 | 59,149 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 222 | 38% |
| `engineer` | 175 | 30% |
| `atomaton` | 166 | 28.4% |
| `architect` | 16 | 2.7% |
| `designer` | 5 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,021 | 345 | 215 | 3.1% |
| `read` | 5,542 | 65 | 6 | 1.2% |
| `grep` | 3,162 | 46 | 1 | 1.5% |
| `edit` | 1,999 | 48 | 1 | 2.4% |
| `fetch` | 488 | 37 | 0 | 7.6% |
| `check_merge_readiness` | 463 | 1 | 1 | 0.2% |
| `get_issue_comments` | 456 | 1 | 1 | 0.2% |
| `get_pr` | 419 | 2 | 0 | 0.5% |
| `commit_and_push` | 393 | 27 | 0 | 6.9% |
| `get_check_runs` | 383 | 7 | 0 | 1.8% |
| `load_skill` | 380 | 2 | 0 | 0.5% |
| `get_issue` | 358 | 1 | 0 | 0.3% |
| `list` | 301 | 2 | 0 | 0.7% |
| `write` | 291 | 14 | 0 | 4.8% |
| `create_pr` | 290 | 37 | 0 | 12.8% |
| `get_pr_diff` | 240 | 1 | 0 | 0.4% |
| `get_branch` | 213 | 1 | 0 | 0.5% |
| `glob` | 208 | 1 | 0 | 0.5% |
| `merge_pr` | 201 | 1 | 0 | 0.5% |
| `request_close_issue` | 193 | 8 | 0 | 4.1% |
| `get_pr_reviews` | 175 | 0 | 0 | 0% |
| `get_job_log` | 140 | 1 | 0 | 0.7% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `update_pr` | 110 | 6 | 0 | 5.5% |
| `search_code` | 109 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_issues` | 68 | 0 | 0 | 0% |
| `merge_base_into_branch` | 65 | 6 | 3 | 9.2% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `list_prs` | 59 | 0 | 0 | 0% |
| `get_workflow_run` | 43 | 11 | 0 | 25.6% |
| `read_public_thread` | 39 | 0 | 0 | 0% |
| `list_workflow_runs` | 34 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 26 | 1 | 0 | 3.8% |
| `search_public_issues` | 26 | 0 | 0 | 0% |
| `delegate_readonly` | 24 | 2 | 0 | 8.3% |
| `sync_branch` | 22 | 8 | 0 | 36.4% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `delegate_large` | 12 | 0 | 0 | 0% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_issue_family` | 6 | 0 | 0 | 0% |
| `open_base_edit_pr` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,416 | 67.3% |
| `edit` | 1,310 | 11.9% |
| `verify` | 973 | 8.8% |
| `search` | 874 | 7.9% |
| `open` | 448 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 272 | 71.6% |
| `testing` | 37 | 9.7% |
| `object-design` | 31 | 8.2% |
| `web-search` | 18 | 4.7% |
| `invariant-shape` | 7 | 1.8% |
| `environment` | 4 | 1.1% |
| `visual-design` | 3 | 0.8% |
| `reference-repos` | 2 | 0.5% |
| `vector-design` | 2 | 0.5% |
| `agent-prompt-surface` | 1 | 0.3% |
| `pipeline-setup` | 1 | 0.3% |
| `screenshot` | 1 | 0.3% |
| `secrets-in-a-check` | 1 | 0.3% |

## Last year

584 sessions.

**Ran to an end without a report:** 148 of 578 sessions whose last run the core recorded as `completed` — 25.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**904,170,598 tokens** over 823 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the 819 of 823 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 449,361 | 2,570,490 | 10,830,366 | 27,016,300 | 904,170,598 |
| messages per session | 78 | 207 | 353 | 1,458 | 59,149 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 222 | 38% |
| `engineer` | 175 | 30% |
| `atomaton` | 166 | 28.4% |
| `architect` | 16 | 2.7% |
| `designer` | 5 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,021 | 345 | 215 | 3.1% |
| `read` | 5,542 | 65 | 6 | 1.2% |
| `grep` | 3,162 | 46 | 1 | 1.5% |
| `edit` | 1,999 | 48 | 1 | 2.4% |
| `fetch` | 488 | 37 | 0 | 7.6% |
| `check_merge_readiness` | 463 | 1 | 1 | 0.2% |
| `get_issue_comments` | 456 | 1 | 1 | 0.2% |
| `get_pr` | 419 | 2 | 0 | 0.5% |
| `commit_and_push` | 393 | 27 | 0 | 6.9% |
| `get_check_runs` | 383 | 7 | 0 | 1.8% |
| `load_skill` | 380 | 2 | 0 | 0.5% |
| `get_issue` | 358 | 1 | 0 | 0.3% |
| `list` | 301 | 2 | 0 | 0.7% |
| `write` | 291 | 14 | 0 | 4.8% |
| `create_pr` | 290 | 37 | 0 | 12.8% |
| `get_pr_diff` | 240 | 1 | 0 | 0.4% |
| `get_branch` | 213 | 1 | 0 | 0.5% |
| `glob` | 208 | 1 | 0 | 0.5% |
| `merge_pr` | 201 | 1 | 0 | 0.5% |
| `request_close_issue` | 193 | 8 | 0 | 4.1% |
| `get_pr_reviews` | 175 | 0 | 0 | 0% |
| `get_job_log` | 140 | 1 | 0 | 0.7% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `update_pr` | 110 | 6 | 0 | 5.5% |
| `search_code` | 109 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_issues` | 68 | 0 | 0 | 0% |
| `merge_base_into_branch` | 65 | 6 | 3 | 9.2% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `list_prs` | 59 | 0 | 0 | 0% |
| `get_workflow_run` | 43 | 11 | 0 | 25.6% |
| `read_public_thread` | 39 | 0 | 0 | 0% |
| `list_workflow_runs` | 34 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 26 | 1 | 0 | 3.8% |
| `search_public_issues` | 26 | 0 | 0 | 0% |
| `delegate_readonly` | 24 | 2 | 0 | 8.3% |
| `sync_branch` | 22 | 8 | 0 | 36.4% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `delegate_large` | 12 | 0 | 0 | 0% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_issue_family` | 6 | 0 | 0 | 0% |
| `open_base_edit_pr` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,416 | 67.3% |
| `edit` | 1,310 | 11.9% |
| `verify` | 973 | 8.8% |
| `search` | 874 | 7.9% |
| `open` | 448 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 272 | 71.6% |
| `testing` | 37 | 9.7% |
| `object-design` | 31 | 8.2% |
| `web-search` | 18 | 4.7% |
| `invariant-shape` | 7 | 1.8% |
| `environment` | 4 | 1.1% |
| `visual-design` | 3 | 0.8% |
| `reference-repos` | 2 | 0.5% |
| `vector-design` | 2 | 0.5% |
| `agent-prompt-surface` | 1 | 0.3% |
| `pipeline-setup` | 1 | 0.3% |
| `screenshot` | 1 | 0.3% |
| `secrets-in-a-check` | 1 | 0.3% |

## All time

613 sessions.

**Ran to an end without a report:** 148 of 578 sessions whose last run the core recorded as `completed` — 25.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 29 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**904,170,598 tokens** over 823 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the 819 of 823 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 449,361 | 2,570,490 | 10,830,366 | 27,016,300 | 904,170,598 |
| messages per session | 75 | 205 | 350 | 1,458 | 59,324 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 231 | 37.7% |
| `engineer` | 191 | 31.2% |
| `atomaton` | 167 | 27.2% |
| `architect` | 16 | 2.6% |
| `designer` | 6 | 1% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,021 | 345 | 215 | 3.1% |
| `read` | 5,542 | 65 | 6 | 1.2% |
| `grep` | 3,162 | 46 | 1 | 1.5% |
| `edit` | 1,999 | 48 | 1 | 2.4% |
| `fetch` | 488 | 37 | 0 | 7.6% |
| `check_merge_readiness` | 463 | 1 | 1 | 0.2% |
| `get_issue_comments` | 456 | 1 | 1 | 0.2% |
| `get_pr` | 419 | 2 | 0 | 0.5% |
| `commit_and_push` | 393 | 27 | 0 | 6.9% |
| `get_check_runs` | 383 | 7 | 0 | 1.8% |
| `load_skill` | 380 | 2 | 0 | 0.5% |
| `get_issue` | 358 | 1 | 0 | 0.3% |
| `list` | 301 | 2 | 0 | 0.7% |
| `write` | 291 | 14 | 0 | 4.8% |
| `create_pr` | 290 | 37 | 0 | 12.8% |
| `get_pr_diff` | 240 | 1 | 0 | 0.4% |
| `get_branch` | 213 | 1 | 0 | 0.5% |
| `glob` | 208 | 1 | 0 | 0.5% |
| `merge_pr` | 201 | 1 | 0 | 0.5% |
| `request_close_issue` | 193 | 8 | 0 | 4.1% |
| `get_pr_reviews` | 175 | 0 | 0 | 0% |
| `get_job_log` | 140 | 1 | 0 | 0.7% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `update_pr` | 110 | 6 | 0 | 5.5% |
| `search_code` | 109 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_issues` | 68 | 0 | 0 | 0% |
| `merge_base_into_branch` | 65 | 6 | 3 | 9.2% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `list_prs` | 59 | 0 | 0 | 0% |
| `get_workflow_run` | 43 | 11 | 0 | 25.6% |
| `read_public_thread` | 39 | 0 | 0 | 0% |
| `list_workflow_runs` | 34 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 26 | 1 | 0 | 3.8% |
| `search_public_issues` | 26 | 0 | 0 | 0% |
| `delegate_readonly` | 24 | 2 | 0 | 8.3% |
| `sync_branch` | 22 | 8 | 0 | 36.4% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `delegate_large` | 12 | 0 | 0 | 0% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_issue_family` | 6 | 0 | 0 | 0% |
| `open_base_edit_pr` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,416 | 67.3% |
| `edit` | 1,310 | 11.9% |
| `verify` | 973 | 8.8% |
| `search` | 874 | 7.9% |
| `open` | 448 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 272 | 71.6% |
| `testing` | 37 | 9.7% |
| `object-design` | 31 | 8.2% |
| `web-search` | 18 | 4.7% |
| `invariant-shape` | 7 | 1.8% |
| `environment` | 4 | 1.1% |
| `visual-design` | 3 | 0.8% |
| `reference-repos` | 2 | 0.5% |
| `vector-design` | 2 | 0.5% |
| `agent-prompt-surface` | 1 | 0.3% |
| `pipeline-setup` | 1 | 0.3% |
| `screenshot` | 1 | 0.3% |
| `secrets-in-a-check` | 1 | 0.3% |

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
- `on-demand-audit`
- `post-send-review`
- `project-bootstrap`

## GitHub API calls

### By MCP tool, all records

A `@untrusted` row is counted from a file the run's shell commands can write.

| tool | times called | API calls | per call | by endpoint |
| --- | --- | --- | --- | --- |
| `atomaton-github-mcp/check_merge_readiness` | 46 | 427 | 9.3 | `pr view` 53, `api graphql` 48, `api repos/:repo/actions/runs` 46, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 46, `api repos/:repo/issues/:n/comments` 46, `api repos/:repo/pulls/:n/files` 46, `api repos/:repo/rules/branches/main` 43, `api repos/:repo/collaborators/yuma-seno/permission` 4, `api repos/:repo/commits/4887b58a13c5179420b5738e453f0641e54a0c72/check-runs` 4, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 4, `api repos/:repo/compare/main...4887b58a13c5179420b5738e453f0641e54a0c72` 4, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 4, `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` 3, `api repos/:repo/commits/ab0a594aa02b2e384d7102a4be9c437ed6d6bd99/check-runs` 3, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 3, `api repos/:repo/compare/main...1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca` 3, `api repos/:repo/compare/main...ab0a594aa02b2e384d7102a4be9c437ed6d6bd99` 3, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 3, `api repos/:repo/rules/branches/atomaton/issue-509` 3, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 2, `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` 2, `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` 2, `api repos/:repo/commits/9bdb71727d40183157860bea35be5d1724b75f78/check-runs` 2, `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` 2, `api repos/:repo/commits/d34c0ec59c680ba32ed441d6a03ac596903002cc/check-runs` 2, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 2, `api repos/:repo/compare/main...225398385853670c2f0dc6552c91aa79de116fe3` 2, `api repos/:repo/compare/main...5ffe6f641cf2bd8fff6e10e347030be52c1777a5` 2, `api repos/:repo/compare/main...9bdb71727d40183157860bea35be5d1724b75f78` 2, `api repos/:repo/compare/main...b3907518917b4a0731544f2b7c6631958285dad9` 2, `api repos/:repo/compare/main...d34c0ec59c680ba32ed441d6a03ac596903002cc` 2, `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/1ed09469a9afb743bffdb682fd110d0082a2486b/check-runs` 1, `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` 1, `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` 1, `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` 1, `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` 1, `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` 1, `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` 1, `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` 1, `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` 1, `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...4af3941fafbebd5db62a23d919634ddda7455894` 1, `api repos/:repo/compare/main...040b8f560bb85a6b4f5f069e7677f404cea7250a` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...1ed09469a9afb743bffdb682fd110d0082a2486b` 1, `api repos/:repo/compare/main...487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6` 1, `api repos/:repo/compare/main...4a4b400cc9cede40a72a6b95993951930220c5ca` 1, `api repos/:repo/compare/main...50bf354e2f99b9ababa88659b6c747e2f6361513` 1, `api repos/:repo/compare/main...5629677218ce7531355b0ebf86d397a9e5e9be83` 1, `api repos/:repo/compare/main...5bd062dcd027895a2d772ca84c1d128289181355` 1, `api repos/:repo/compare/main...679af2eec6162df67e3151f3ae33f01fa1752286` 1, `api repos/:repo/compare/main...6a30a33a4eba67530b4d2c568b49961682c46928` 1, `api repos/:repo/compare/main...8969f116d1143a0a30576d462243b03fc9442647` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...bbca84cd72bce038a0be4955e3af5eac3fb5c50e` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c` 1 |
| `atomaton-github-mcp/get_issue_comments` | 73 | 249 | 3.4 | `api graphql` 176, `issue view` 73 |
| `atomaton-github-mcp/merge_pr` | 7 | 154 | 22.0 | `api repos/:repo/issues/:n/comments` 41, `api graphql` 23, `workflow run` 10, `api repos/:repo/issues/:n` 9, `pr view` 8, `api repos/:repo/actions/runs` 7, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 7, `api repos/:repo/pulls/:n/files` 7, `api repos/:repo/rules/branches/main` 6, `api repos/:repo/pulls` 4, `pr merge` 4, `api repos/:repo/collaborators/yuma-seno/permission` 3, `issue comment` 3, `workflow view` 3, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/git/refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/refs/heads/atomaton/issue-517` 1, `api repos/:repo/rules/branches/atomaton/issue-509` 1 |
| `atomaton-github-mcp/get_job_log` | 150 | 150 | 1.0 | `api repos/:repo/actions/jobs/:n/logs` 150 |
| `atomaton-github-mcp/get_issue` | 37 | 145 | 3.9 | `api graphql` 108, `issue view` 37 |
| `atomaton-github-mcp/create_pr` | 11 | 127 | 11.5 | `api repos/:repo/issues/:n/comments` 31, `api graphql` 11, `api repos/:repo/issues/:n` 11, `api repos/:repo/issues/comments/:n` 11, `api repos/:repo/collaborators` 10, `api repos/:repo/pulls/:n/files` 10, `issue comment` 10, `pr create` 10, `run list` 10, `workflow run` 10, `api repos/:repo/actions/runs/:n/jobs` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/pulls` 1 |
| `atomaton-search-mcp/search_issues` | 10 | 127 | 12.7 | `api repos/:repo/issues/:n/comments` 62, `api repos/:repo/issues/comments` 35, `api repos/:repo/issues` 27, `api rate_limit` 3 |
| `atomaton-github-mcp/commit_and_push` | 24 | 111 | 4.6 | `pr list` 24, `api repos/:repo/issues/:n/comments` 15, `api repos/:repo/pulls/:n/files` 15, `run list` 15, `workflow run` 15, `api graphql` 11, `api repos/:repo/actions/runs/:n/jobs` 4, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/refs` 1, `api repos/:repo/pulls` 1 |
| `atomaton-github-public-mcp/read_public_thread` | 34 | 72 | 2.1 | `api repos/:repo/issues/:n` 34, `api repos/:repo/issues/:n/comments` 34, `api repos/:repo/pulls/:n/reviews` 4 |
| `atomaton-github-mcp/update_pr` | 13 | 60 | 4.6 | `api repos/:repo/collaborators` 12, `api repos/:repo/issues/:n` 12, `api repos/:repo/issues/:n/comments` 12, `pr edit` 12, `pr view` 12 |
| `atomaton-github-mcp/merge_base_into_branch` | 12 | 57 | 4.8 | `pr view` 12, `api repos/:repo/issues/:n/comments` 8, `api repos/:repo/pulls/:n/files` 8, `pr list` 8, `run list` 8, `workflow run` 8, `api repos/:repo/actions/runs/:n/jobs` 5 |
| `atomaton-github-mcp/request_close_issue` | 4 | 53 | 13.3 | `api graphql` 20, `api repos/:repo/issues/:n` 9, `api repos/:repo/issues/:n/comments` 8, `issue comment` 5, `issue view` 4, `api repos/:repo/collaborators/yuma-seno/permission` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `issue close` 1, `workflow run` 1 |
| `atomaton-github-mcp/get_pr` | 48 | 48 | 1.0 | `pr view` 48 |
| `atomaton-github-public-mcp/search_public_issues` | 23 | 46 | 2.0 | `api rate_limit` 23, `api search/issues` 23 |
| `atomaton-github-mcp/get_workflow_run` | 19 | 38 | 2.0 | `api repos/:repo/actions/runs/:n` 19, `api repos/:repo/actions/runs/:n/jobs` 19 |
| `atomaton-github-mcp/get_pr_diff` | 37 | 37 | 1.0 | `api repos/:repo/pulls/:n` 37 |
| `atomaton-mcp-server/launch_sub_agent` | 2 | 27 | 13.5 | `api graphql` 9, `api repos/:repo/issues/:n/comments` 7, `api repos/:repo/issues/:n` 4, `api repos/:repo/git/ref/heads/atomaton/issue-509` 2, `api repos/:repo/collaborators/yuma-seno/permission` 1, `issue comment` 1, `issue edit` 1, `label create` 1, `workflow run` 1 |
| `atomaton-github-mcp/get_pr_reviews` | 25 | 25 | 1.0 | `pr view` 25 |
| `atomaton-github-mcp/list_pr_review_comments` | 17 | 17 | 1.0 | `api repos/:repo/pulls/:n/comments` 17 |
| `atomaton-github-mcp/open_base_edit_pr` | 1 | 11 | 11.0 | `api repos/:repo/issues/:n/comments` 3, `api repos/:repo/issues/:n` 2, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/comments/:n` 1, `api repos/:repo/pulls/:n/files` 1, `pr create` 1, `run list` 1, `workflow run` 1 |
| `atomaton-github-mcp/get_branch` | 10 | 10 | 1.0 | `api repos/:repo/branches/atomaton/issue-514` 5, `api repos/:repo/branches/main` 2, `api repos/:repo/branches/atomaton/issue-509` 1, `api repos/:repo/branches/atomaton/issue-511` 1, `api repos/:repo/branches/atomaton/issue-529` 1 |
| `atomaton-github-mcp/list_prs` | 7 | 10 | 1.4 | `pr list` 7, `api graphql` 3 |
| `atomaton-github-mcp/list_workflow_runs` | 9 | 9 | 1.0 | `api repos/:repo/actions/runs` 8, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 1 |
| `atomaton-github-mcp/create_sub_issue` | 1 | 9 | 9.0 | `api graphql` 3, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/:n` 1, `api repos/:repo/issues/:n/comments` 1, `issue create` 1, `issue list` 1, `label create` 1 |
| `atomaton-github-mcp/get_check_runs` | 7 | 7 | 1.0 | `api repos/:repo/commits/atomaton/issue-514/check-runs` 2, `api repos/:repo/commits/7fbbf76cb5c11efd514e83a6f17dca9d33a35ec6/check-runs` 1, `api repos/:repo/commits/atomaton/issue-509/check-runs` 1, `api repos/:repo/commits/atomaton/issue-510/check-runs` 1, `api repos/:repo/commits/atomaton/issue-511/check-runs` 1, `api repos/:repo/commits/fbdbcee89b790a3683a574d20505769d70099f4a/check-runs` 1 |
| `atomaton-github-mcp/search_remote_code` | 1 | 5 | 5.0 | `api rate_limit` 3, `search code` 2 |
| `atomaton-github-mcp/list_issues` | 1 | 1 | 1.0 | `issue list` 1 |
| `atomaton-files-mcp/read` | 830 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep` | 308 | 0 | 0.0 |  |
| `atomaton-shell-mcp/bash@untrusted` | 235 | 0 | 0.0 |  |
| `atomaton-files-mcp/read@untrusted` | 193 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep@untrusted` | 118 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit` | 71 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob` | 32 | 0 | 0.0 |  |
| `atomaton-web-mcp/fetch` | 30 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_readonly` | 15 | 0 | 0.0 |  |
| `atomaton-search-mcp/search_code` | 13 | 0 | 0.0 |  |
| `atomaton-files-mcp/list` | 8 | 0 | 0.0 |  |
| `atomaton-files-mcp/write` | 8 | 0 | 0.0 |  |
| `atomaton-files-mcp/list@untrusted` | 7 | 0 | 0.0 |  |
| `atomaton-github-mcp/get_issue_family` | 5 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob@untrusted` | 4 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate` | 3 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_large` | 2 | 0 | 0.0 |  |
| `atomaton-github-mcp/sync_branch` | 1 | 0 | 0.0 |  |

### Last hour, all runs

| workflow | endpoint | calls |
| --- | --- | --- |
| **Atomaton Patrol** | (all) | 143 |
| Atomaton Patrol | `api graphql` | 51 |
| Atomaton Patrol | `api repos/:repo/issues/:n/comments` | 51 |
| Atomaton Patrol | `api rate_limit` | 9 |
| Atomaton Patrol | `api repos/:repo/actions/runs/:n` | 6 |
| Atomaton Patrol | `api repos/:repo/issues/:n` | 5 |
| Atomaton Patrol | `api repos/:repo/issues` | 4 |
| Atomaton Patrol | `run list` | 4 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 2 |
| Atomaton Patrol | `issue list` | 2 |
| Atomaton Patrol | `pr view` | 2 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 1 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 1 |
| Atomaton Patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 1 |
| **Atomaton Validate PR** | (all) | 134 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/comments` | 24 |
| Atomaton Validate PR | `pr view` | 14 |
| Atomaton Validate PR | `api repos/:repo/issues/:n` | 13 |
| Atomaton Validate PR | `run list` | 12 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/main` | 9 |
| Atomaton Validate PR | `api repos/:repo/collaborators/yuma-seno/permission` | 7 |
| Atomaton Validate PR | `workflow run` | 7 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n` | 6 |
| Atomaton Validate PR | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/check-runs/:n` | 5 |
| Atomaton Validate PR | `api repos/:repo/commits/069d2f3bf43b3c78c1104f59129dcddf606d81e8/check-runs` | 4 |
| Atomaton Validate PR | `workflow view` | 4 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n/jobs` | 3 |
| Atomaton Validate PR | `api graphql` | 2 |
| Atomaton Validate PR | `api repos/:repo/check-runs` | 2 |
| Atomaton Validate PR | `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` | 2 |
| Atomaton Validate PR | `api repos/:repo/issues/comments/:n` | 1 |
| Atomaton Validate PR | `issue comment` | 1 |
| **Atomaton Sub-Issue Closed** | (all) | 76 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n/comments` | 60 |
| Atomaton Sub-Issue Closed | `api graphql` | 7 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n` | 4 |
| Atomaton Sub-Issue Closed | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |
| Atomaton Sub-Issue Closed | `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` | 1 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |
| Atomaton Sub-Issue Closed | `pr list` | 1 |
| **Atomaton Merge Queue** | (all) | 51 |
| Atomaton Merge Queue | `api repos/:repo/issues/:n/comments` | 10 |
| Atomaton Merge Queue | `pr view` | 6 |
| Atomaton Merge Queue | `api graphql` | 5 |
| Atomaton Merge Queue | `api repos/:repo/pulls` | 3 |
| Atomaton Merge Queue | `api repos/:repo/pulls/:n/files` | 3 |
| Atomaton Merge Queue | `workflow run` | 3 |
| Atomaton Merge Queue | `api repos/:repo/actions/runs` | 2 |
| Atomaton Merge Queue | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 2 |
| Atomaton Merge Queue | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |
| Atomaton Merge Queue | `api repos/:repo/issues/:n` | 2 |
| Atomaton Merge Queue | `api repos/:repo/rules/branches/main` | 2 |
| Atomaton Merge Queue | `issue comment` | 2 |
| Atomaton Merge Queue | `api repos/:repo/commits/069d2f3bf43b3c78c1104f59129dcddf606d81e8/check-runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...069d2f3bf43b3c78c1104f59129dcddf606d81e8` | 1 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` | 1 |
| Atomaton Merge Queue | `api repos/:repo/git/refs/heads/atomaton/issue-514` | 1 |
| Atomaton Merge Queue | `api repos/:repo/merges` | 1 |
| Atomaton Merge Queue | `pr merge` | 1 |
| Atomaton Merge Queue | `run list` | 1 |
| Atomaton Merge Queue | `workflow view` | 1 |
| **Atomaton Manual Comment** | (all) | 31 |
| Atomaton Manual Comment | `run list` | 10 |
| Atomaton Manual Comment | `api repos/:repo/collaborators/yuma-seno/permission` | 5 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/comments` | 5 |
| Atomaton Manual Comment | `api repos/:repo/issues/comments/:n` | 3 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n` | 2 |
| Atomaton Manual Comment | `api repos/:repo/pulls/:n/files` | 2 |
| Atomaton Manual Comment | `pr view` | 2 |
| Atomaton Manual Comment | `workflow run` | 2 |

Total: 435 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2026-12-25 17:00 | 127 | 4407 | 904 | Atomaton Validate PR: 650, Atomaton Check: 123, Atomaton Runner: 2109, Atomaton Patrol: 763, Atomaton PR Closed: 58, Atomaton Merge Queue: 114, Atomaton Entry: 2, Atomaton Sub-Issue Closed: 169, Atomaton Manual Comment: 359, Atomaton Deploy: 23, Atomaton Deploy Entry: 5, Atomaton Update: 19, Atomaton PR Entry: 9, Atomaton New Release: 4 |
| 2026-12-25 18:00 | 42 | 2666 | 518 | Atomaton Check: 52, Atomaton Patrol: 492, Atomaton Validate PR: 212, Atomaton Sub-Issue Closed: 36, Atomaton Manual Comment: 17, Atomaton Deploy: 3, Atomaton Runner: 1852, Atomaton New Release: 2 |
| 2026-12-25 19:00 | 9 | 486 | 140 | Atomaton Validate PR: 43, Atomaton Patrol: 325, Atomaton Check: 7, Atomaton Runner: 109, Atomaton New Release: 2 |
| 2026-12-25 20:00 | 3 | 262 | 100 | Atomaton Patrol: 260, Atomaton New Release: 2 |
| 2026-12-25 21:00 | 3 | 262 | 100 | Atomaton Patrol: 260, Atomaton New Release: 2 |
| 2026-12-25 22:00 | 16 | 324 | 88 | Atomaton Patrol: 32, Atomaton Manual Comment: 31, Atomaton Validate PR: 134, Atomaton Merge Queue: 51, Atomaton Sub-Issue Closed: 76 |

### Quotas by hour

Lowest `remaining` / `limit` GitHub returned in the hour. Jobs read it now and then, not after every call, so the real low can be lower. `unknown`: not read in that hour. A quota is shared by everything that uses its token, so figures of two repositories are not to be added.

| hour (UTC) | github.token core | github.token graphql | github.token search | github.token code_search | ATOMATON_UPDATE_TOKEN core | ATOMATON_UPDATE_TOKEN graphql |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-25 17:00 | 3204 / 5000 | 4608 / 5000 | 24 / 30 | 10 / 10 | 4784 / 5000 | 4868 / 5000 |
| 2026-12-25 18:00 | 4096 / 5000 | 4811 / 5000 | 30 / 30 | 9 / 10 | unknown | unknown |
| 2026-12-25 19:00 | 4602 / 5000 | 4958 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-25 20:00 | 4984 / 5000 | 4972 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-25 21:00 | 4981 / 5000 | 4972 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-25 22:00 | 4996 / 5000 | 4978 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
| **51844067552#1** |  |  | 119 | 50 | -6 | 7 |
| 51844067552 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 51844067552 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 51844067552 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 51844067552 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 2 |  |  |  |
| 51844067552 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 51844067552 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 51 |  |  |  |
| 51844067552 | Atomaton Patrol / patrol | `api graphql` | 28 |  |  |  |
| 51844067552 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs/:n` | 6 |  |  |  |
| 51844067552 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 5 |  |  |  |
| 51844067552 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 51844067552 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 51844067552 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 51844067552 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 51844067552 | Atomaton Patrol / patrol | `pr view` | 2 |  |  |  |
| 51844067552 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51844067552 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51844067552 | Atomaton Patrol / patrol | `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` | 1 |  |  |  |
| 51844067552 | Atomaton Patrol / patrol | `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` | 1 |  |  |  |
| 51844067552 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **51847616074#1** |  |  | 141 | 50 | 4 | -17 |
| 51847616074 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 51847616074 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 51847616074 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 51847616074 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 1 |  |  |  |
| 51847616074 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 51847616074 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 51 |  |  |  |
| 51847616074 | Atomaton Patrol / patrol | `api graphql` | 28 |  |  |  |
| 51847616074 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs/:n` | 6 |  |  |  |
| 51847616074 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 5 |  |  |  |
| 51847616074 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 51847616074 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 51847616074 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 51847616074 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 51847616074 | Atomaton Patrol / patrol | `pr view` | 2 |  |  |  |
| 51847616074 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51847616074 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51847616074 | Atomaton Patrol / patrol | `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` | 1 |  |  |  |
| 51847616074 | Atomaton Patrol / patrol | `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` | 1 |  |  |  |
| 51847616074 | Atomaton Patrol / dashboard | `api graphql` | 23 |  |  |  |
| 51847616074 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **51848348481#1** |  |  | 2 | 0 |  |  |
| 51848348481 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 51848348481 | Atomaton New Release / notify | `issue list` | 1 |  |  |  |
| **51851029136#1** |  |  | 119 | 50 | -9 | 12 |
| 51851029136 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 51851029136 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 51851029136 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 51851029136 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 2 |  |  |  |
| 51851029136 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 51851029136 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 51 |  |  |  |
| 51851029136 | Atomaton Patrol / patrol | `api graphql` | 28 |  |  |  |
| 51851029136 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs/:n` | 6 |  |  |  |
| 51851029136 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 5 |  |  |  |
| 51851029136 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 51851029136 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 51851029136 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 51851029136 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 51851029136 | Atomaton Patrol / patrol | `pr view` | 2 |  |  |  |
| 51851029136 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51851029136 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51851029136 | Atomaton Patrol / patrol | `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` | 1 |  |  |  |
| 51851029136 | Atomaton Patrol / patrol | `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` | 1 |  |  |  |
| 51851029136 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **51854594540#1** |  |  | 32 | 0 | 3 | 5 |
| 51854594540 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 51854594540 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 51854594540 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 51854594540 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 1 |  |  |  |
| 51854594540 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 51854594540 | Atomaton Patrol / dashboard | `api graphql` | 23 |  |  |  |
| 51854594540 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **51855429309#1** |  |  | 14 | 2 |  |  |
| 51855429309 | Atomaton Manual Comment / parse | `run list` | 5 |  |  |  |
| 51855429309 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 51855429309 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 51855429309 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51855429309 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 51855429309 | Atomaton Manual Comment / parse | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51855429309 | Atomaton Manual Comment / parse | `pr view` | 1 |  |  |  |
| 51855429309 | Atomaton Manual Comment / parse | `workflow run` | 1 |  |  |  |
| **51855424904#1** |  |  | 14 | 2 |  |  |
| 51855424904 | Atomaton Manual Comment / parse | `run list` | 5 |  |  |  |
| 51855424904 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 51855424904 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 51855424904 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51855424904 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 51855424904 | Atomaton Manual Comment / parse | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51855424904 | Atomaton Manual Comment / parse | `pr view` | 1 |  |  |  |
| 51855424904 | Atomaton Manual Comment / parse | `workflow run` | 1 |  |  |  |
| **51855466692#1** |  |  | 9 | 1 |  |  |
| 51855466692 | Atomaton Validate PR / validate | `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` | 2 |  |  |  |
| 51855466692 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51855466692 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51855466692 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51855466692 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| 51855466692 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51855466692 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51855466692 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51855498979#1** |  |  | 20 | 7 |  |  |
| 51855498979 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 6 |  |  |  |
| 51855498979 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 51855498979 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 51855498979 | Atomaton Validate PR / validate | `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` | 2 |  |  |  |
| 51855498979 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51855498979 | Atomaton Validate PR / validate | `api graphql` | 1 |  |  |  |
| 51855498979 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51855498979 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51855498979 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **51855823063#1** |  |  | 24 | 6 |  |  |
| 51855823063 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 7 |  |  |  |
| 51855823063 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 51855823063 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 51855823063 | Atomaton Validate PR / validate | `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` | 2 |  |  |  |
| 51855823063 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51855823063 | Atomaton Validate PR / validate | `api graphql` | 1 |  |  |  |
| 51855823063 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51855823063 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51855823063 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51855823063 | Atomaton Validate PR / validate | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 51855823063 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51855823063 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **51856107089#1** |  |  | 8 | 1 |  |  |
| 51856107089 | Atomaton Validate PR / validate | `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` | 2 |  |  |  |
| 51856107089 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51856107089 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51856107089 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51856107089 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51856107089 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51856107089 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51856344623#1** |  |  | 8 | 1 |  |  |
| 51856344623 | Atomaton Validate PR / validate | `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` | 2 |  |  |  |
| 51856344623 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51856344623 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51856344623 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51856344623 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51856344623 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51856344623 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51856664753#1** |  |  | 19 | 4 |  |  |
| 51856664753 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 4 |  |  |  |
| 51856664753 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 51856664753 | Atomaton Validate PR / validate | `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` | 2 |  |  |  |
| 51856664753 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51856664753 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51856664753 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51856664753 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51856664753 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51856664753 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51856664753 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| **51856711969#1** |  |  | 19 | 4 |  |  |
| 51856711969 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 4 |  |  |  |
| 51856711969 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 51856711969 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 51856711969 | Atomaton Validate PR / validate | `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` | 2 |  |  |  |
| 51856711969 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51856711969 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51856711969 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51856711969 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51856711969 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| **51857094759#1** |  |  | 19 | 1 |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `api repos/:repo/pulls/:n/files` | 2 |  |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `issue comment` | 2 |  |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `pr view` | 2 |  |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `api graphql` | 1 |  |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` | 1 |  |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` | 1 |  |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `api repos/:repo/merges` | 1 |  |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `api repos/:repo/pulls` | 1 |  |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `run list` | 1 |  |  |  |
| 51857094759 | Atomaton Merge Queue / advance | `workflow run` | 1 |  |  |  |
| **51857154405#1** |  |  | 8 | 1 |  |  |
| 51857154405 | Atomaton Validate PR / validate | `api repos/:repo/commits/069d2f3bf43b3c78c1104f59129dcddf606d81e8/check-runs` | 2 |  |  |  |
| 51857154405 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51857154405 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51857154405 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51857154405 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51857154405 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51857154405 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51857322839#1** |  |  | 76 | 51 |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / branch-guard | `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` | 1 |  |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / stop-run | `api graphql` | 3 |  |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / stop-run | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / stop-run | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / stop-run | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / stop-run | `pr list` | 1 |  |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / resume-waiting | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / resume-waiting | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / strip-turn-labels | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / strip-turn-labels | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |  |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / dashboard | `api graphql` | 2 |  |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / check | `api graphql` | 1 |  |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / prune | `api repos/:repo/issues/:n/comments` | 57 |  |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / prune | `api graphql` | 1 |  |  |  |
| 51857322839 | Atomaton Sub-Issue Closed / prune | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| **51857321472#1** |  |  | 3 | 0 |  |  |
| 51857321472 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51857321472 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51857321472 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| **51857486403#1** |  |  | 19 | 3 |  |  |
| 51857486403 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 51857486403 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 3 |  |  |  |
| 51857486403 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 51857486403 | Atomaton Validate PR / validate | `api repos/:repo/commits/069d2f3bf43b3c78c1104f59129dcddf606d81e8/check-runs` | 2 |  |  |  |
| 51857486403 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51857486403 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51857486403 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51857486403 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51857486403 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51857486403 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51857486403 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **51857582987#1** |  |  | 32 | 4 |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `api repos/:repo/issues/:n/comments` | 8 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `api graphql` | 4 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `pr view` | 4 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `api repos/:repo/pulls` | 2 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `workflow run` | 2 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `api repos/:repo/commits/069d2f3bf43b3c78c1104f59129dcddf606d81e8/check-runs` | 1 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `api repos/:repo/compare/main...069d2f3bf43b3c78c1104f59129dcddf606d81e8` | 1 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `api repos/:repo/git/refs/heads/atomaton/issue-514` | 1 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `pr merge` | 1 |  |  |  |
| 51857582987 | Atomaton Merge Queue / advance | `workflow view` | 1 |  |  |  |
