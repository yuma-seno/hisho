# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-26.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 494 | 0% | 22 | 3,705 | 3 | 5.0 |
| Last 30 days | 1,574 | 1.2% | 63 | 6,191 | 7 | 8.0 |
| Last year | 1,574 | 1.2% | 63 | 6,191 | 7 | 8.0 |
| All time | 1,574 | 1.2% | 63 | 6,191 | 7 | 8.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,555 |
| `failed` | 16 |
| `stopped` | 2 |
| `context_limit` | 1 |

## Last 7 days

133 sessions.

**Ran to an end without a report:** 34 of 133 sessions whose last run the core recorded as `completed` — 25.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**143,726,364 tokens** over 327 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**90.1% of that prompt was served from cache**, over the 324 of 327 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 121,375 | 919,681 | 3,814,774 | 20,816,851 | 143,726,364 |
| messages per session | 64 | 146 | 353 | 361 | 9,950 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 60 | 45.1% |
| `atomaton` | 37 | 27.8% |
| `engineer` | 30 | 22.6% |
| `architect` | 5 | 3.8% |
| `designer` | 1 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `read` | 1,009 | 22 | 4 | 2.2% |
| `bash` | 616 | 31 | 31 | 5% |
| `grep` | 519 | 25 | 0 | 4.8% |
| `edit` | 192 | 5 | 1 | 2.6% |
| `check_merge_readiness` | 143 | 0 | 1 | 0% |
| `get_job_log` | 142 | 1 | 0 | 0.7% |
| `load_skill` | 140 | 2 | 0 | 1.4% |
| `get_pr` | 84 | 0 | 0 | 0% |
| `commit_and_push` | 70 | 0 | 0 | 0% |
| `get_issue_comments` | 70 | 0 | 0 | 0% |
| `get_issue` | 65 | 1 | 0 | 1.5% |
| `get_pr_diff` | 61 | 0 | 0 | 0% |
| `create_pr` | 56 | 13 | 0 | 23.2% |
| `get_workflow_run` | 44 | 11 | 0 | 25% |
| `read_public_thread` | 39 | 0 | 0 | 0% |
| `glob` | 38 | 1 | 0 | 2.6% |
| `fetch` | 36 | 2 | 0 | 5.6% |
| `list_workflow_runs` | 35 | 0 | 0 | 0% |
| `get_check_runs` | 34 | 0 | 0 | 0% |
| `merge_pr` | 34 | 0 | 0 | 0% |
| `request_close_issue` | 33 | 2 | 0 | 6.1% |
| `get_branch` | 27 | 0 | 0 | 0% |
| `get_pr_reviews` | 26 | 0 | 0 | 0% |
| `search_public_issues` | 26 | 0 | 0 | 0% |
| `list` | 24 | 1 | 0 | 4.2% |
| `merge_base_into_branch` | 23 | 0 | 3 | 0% |
| `write` | 22 | 1 | 0 | 4.5% |
| `create_sub_issue` | 21 | 1 | 0 | 4.8% |
| `list_pr_review_comments` | 19 | 0 | 0 | 0% |
| `search_code` | 18 | 0 | 0 | 0% |
| `update_pr` | 18 | 2 | 0 | 11.1% |
| `list_prs` | 17 | 0 | 0 | 0% |
| `delegate_readonly` | 14 | 2 | 0 | 14.3% |
| `launch_sub_agent` | 14 | 2 | 0 | 14.3% |
| `search_issues` | 14 | 0 | 0 | 0% |
| `delegate` | 10 | 0 | 0 | 0% |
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
| `other` | 464 | 75.3% |
| `edit` | 105 | 17% |
| `open` | 22 | 3.6% |
| `search` | 14 | 2.3% |
| `verify` | 11 | 1.8% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 65 | 46.4% |
| `testing` | 39 | 27.9% |
| `object-design` | 31 | 22.1% |
| `invariant-shape` | 3 | 2.1% |
| `reference-repos` | 1 | 0.7% |
| `screenshot` | 1 | 0.7% |

## Last 30 days

588 sessions.

**Ran to an end without a report:** 149 of 582 sessions whose last run the core recorded as `completed` — 25.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**906,932,739 tokens** over 828 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the 824 of 828 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 449,361 | 2,570,490 | 10,830,366 | 27,016,300 | 906,932,739 |
| messages per session | 78 | 207 | 353 | 1,458 | 59,425 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 224 | 38.1% |
| `engineer` | 176 | 29.9% |
| `atomaton` | 167 | 28.4% |
| `architect` | 16 | 2.7% |
| `designer` | 5 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,052 | 351 | 215 | 3.2% |
| `read` | 5,573 | 65 | 6 | 1.2% |
| `grep` | 3,172 | 46 | 1 | 1.5% |
| `edit` | 2,000 | 48 | 1 | 2.4% |
| `fetch` | 488 | 37 | 0 | 7.6% |
| `check_merge_readiness` | 466 | 1 | 1 | 0.2% |
| `get_issue_comments` | 457 | 1 | 1 | 0.2% |
| `get_pr` | 425 | 2 | 0 | 0.5% |
| `commit_and_push` | 397 | 27 | 0 | 6.8% |
| `load_skill` | 386 | 2 | 0 | 0.5% |
| `get_check_runs` | 383 | 7 | 0 | 1.8% |
| `get_issue` | 358 | 1 | 0 | 0.3% |
| `list` | 301 | 2 | 0 | 0.7% |
| `create_pr` | 292 | 37 | 0 | 12.7% |
| `write` | 292 | 14 | 0 | 4.8% |
| `get_pr_diff` | 241 | 1 | 0 | 0.4% |
| `get_branch` | 215 | 1 | 0 | 0.5% |
| `glob` | 208 | 1 | 0 | 0.5% |
| `merge_pr` | 202 | 1 | 0 | 0.5% |
| `request_close_issue` | 194 | 8 | 0 | 4.1% |
| `get_pr_reviews` | 177 | 0 | 0 | 0% |
| `get_job_log` | 143 | 1 | 0 | 0.7% |
| `update_pr` | 112 | 7 | 0 | 6.3% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_issues` | 68 | 0 | 0 | 0% |
| `merge_base_into_branch` | 66 | 6 | 3 | 9.1% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `list_prs` | 59 | 0 | 0 | 0% |
| `get_workflow_run` | 45 | 11 | 0 | 24.4% |
| `read_public_thread` | 39 | 0 | 0 | 0% |
| `list_workflow_runs` | 35 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 27 | 1 | 0 | 3.7% |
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
| `other` | 7,439 | 67.3% |
| `edit` | 1,317 | 11.9% |
| `verify` | 973 | 8.8% |
| `search` | 874 | 7.9% |
| `open` | 449 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 276 | 71.5% |
| `testing` | 39 | 10.1% |
| `object-design` | 31 | 8% |
| `web-search` | 18 | 4.7% |
| `invariant-shape` | 7 | 1.8% |
| `environment` | 4 | 1% |
| `visual-design` | 3 | 0.8% |
| `reference-repos` | 2 | 0.5% |
| `vector-design` | 2 | 0.5% |
| `agent-prompt-surface` | 1 | 0.3% |
| `pipeline-setup` | 1 | 0.3% |
| `screenshot` | 1 | 0.3% |
| `secrets-in-a-check` | 1 | 0.3% |

## Last year

588 sessions.

**Ran to an end without a report:** 149 of 582 sessions whose last run the core recorded as `completed` — 25.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**906,932,739 tokens** over 828 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the 824 of 828 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 449,361 | 2,570,490 | 10,830,366 | 27,016,300 | 906,932,739 |
| messages per session | 78 | 207 | 353 | 1,458 | 59,425 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 224 | 38.1% |
| `engineer` | 176 | 29.9% |
| `atomaton` | 167 | 28.4% |
| `architect` | 16 | 2.7% |
| `designer` | 5 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,052 | 351 | 215 | 3.2% |
| `read` | 5,573 | 65 | 6 | 1.2% |
| `grep` | 3,172 | 46 | 1 | 1.5% |
| `edit` | 2,000 | 48 | 1 | 2.4% |
| `fetch` | 488 | 37 | 0 | 7.6% |
| `check_merge_readiness` | 466 | 1 | 1 | 0.2% |
| `get_issue_comments` | 457 | 1 | 1 | 0.2% |
| `get_pr` | 425 | 2 | 0 | 0.5% |
| `commit_and_push` | 397 | 27 | 0 | 6.8% |
| `load_skill` | 386 | 2 | 0 | 0.5% |
| `get_check_runs` | 383 | 7 | 0 | 1.8% |
| `get_issue` | 358 | 1 | 0 | 0.3% |
| `list` | 301 | 2 | 0 | 0.7% |
| `create_pr` | 292 | 37 | 0 | 12.7% |
| `write` | 292 | 14 | 0 | 4.8% |
| `get_pr_diff` | 241 | 1 | 0 | 0.4% |
| `get_branch` | 215 | 1 | 0 | 0.5% |
| `glob` | 208 | 1 | 0 | 0.5% |
| `merge_pr` | 202 | 1 | 0 | 0.5% |
| `request_close_issue` | 194 | 8 | 0 | 4.1% |
| `get_pr_reviews` | 177 | 0 | 0 | 0% |
| `get_job_log` | 143 | 1 | 0 | 0.7% |
| `update_pr` | 112 | 7 | 0 | 6.3% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_issues` | 68 | 0 | 0 | 0% |
| `merge_base_into_branch` | 66 | 6 | 3 | 9.1% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `list_prs` | 59 | 0 | 0 | 0% |
| `get_workflow_run` | 45 | 11 | 0 | 24.4% |
| `read_public_thread` | 39 | 0 | 0 | 0% |
| `list_workflow_runs` | 35 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 27 | 1 | 0 | 3.7% |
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
| `other` | 7,439 | 67.3% |
| `edit` | 1,317 | 11.9% |
| `verify` | 973 | 8.8% |
| `search` | 874 | 7.9% |
| `open` | 449 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 276 | 71.5% |
| `testing` | 39 | 10.1% |
| `object-design` | 31 | 8% |
| `web-search` | 18 | 4.7% |
| `invariant-shape` | 7 | 1.8% |
| `environment` | 4 | 1% |
| `visual-design` | 3 | 0.8% |
| `reference-repos` | 2 | 0.5% |
| `vector-design` | 2 | 0.5% |
| `agent-prompt-surface` | 1 | 0.3% |
| `pipeline-setup` | 1 | 0.3% |
| `screenshot` | 1 | 0.3% |
| `secrets-in-a-check` | 1 | 0.3% |

## All time

617 sessions.

**Ran to an end without a report:** 149 of 582 sessions whose last run the core recorded as `completed` — 25.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 29 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**906,932,739 tokens** over 828 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the 824 of 828 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 449,361 | 2,570,490 | 10,830,366 | 27,016,300 | 906,932,739 |
| messages per session | 75 | 205 | 350 | 1,458 | 59,600 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 233 | 37.8% |
| `engineer` | 192 | 31.1% |
| `atomaton` | 168 | 27.2% |
| `architect` | 16 | 2.6% |
| `designer` | 6 | 1% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,052 | 351 | 215 | 3.2% |
| `read` | 5,573 | 65 | 6 | 1.2% |
| `grep` | 3,172 | 46 | 1 | 1.5% |
| `edit` | 2,000 | 48 | 1 | 2.4% |
| `fetch` | 488 | 37 | 0 | 7.6% |
| `check_merge_readiness` | 466 | 1 | 1 | 0.2% |
| `get_issue_comments` | 457 | 1 | 1 | 0.2% |
| `get_pr` | 425 | 2 | 0 | 0.5% |
| `commit_and_push` | 397 | 27 | 0 | 6.8% |
| `load_skill` | 386 | 2 | 0 | 0.5% |
| `get_check_runs` | 383 | 7 | 0 | 1.8% |
| `get_issue` | 358 | 1 | 0 | 0.3% |
| `list` | 301 | 2 | 0 | 0.7% |
| `create_pr` | 292 | 37 | 0 | 12.7% |
| `write` | 292 | 14 | 0 | 4.8% |
| `get_pr_diff` | 241 | 1 | 0 | 0.4% |
| `get_branch` | 215 | 1 | 0 | 0.5% |
| `glob` | 208 | 1 | 0 | 0.5% |
| `merge_pr` | 202 | 1 | 0 | 0.5% |
| `request_close_issue` | 194 | 8 | 0 | 4.1% |
| `get_pr_reviews` | 177 | 0 | 0 | 0% |
| `get_job_log` | 143 | 1 | 0 | 0.7% |
| `update_pr` | 112 | 7 | 0 | 6.3% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_issues` | 68 | 0 | 0 | 0% |
| `merge_base_into_branch` | 66 | 6 | 3 | 9.1% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `list_prs` | 59 | 0 | 0 | 0% |
| `get_workflow_run` | 45 | 11 | 0 | 24.4% |
| `read_public_thread` | 39 | 0 | 0 | 0% |
| `list_workflow_runs` | 35 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 27 | 1 | 0 | 3.7% |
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
| `other` | 7,439 | 67.3% |
| `edit` | 1,317 | 11.9% |
| `verify` | 973 | 8.8% |
| `search` | 874 | 7.9% |
| `open` | 449 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 276 | 71.5% |
| `testing` | 39 | 10.1% |
| `object-design` | 31 | 8% |
| `web-search` | 18 | 4.7% |
| `invariant-shape` | 7 | 1.8% |
| `environment` | 4 | 1% |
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
| `atomaton-github-mcp/check_merge_readiness` | 49 | 456 | 9.3 | `pr view` 56, `api graphql` 51, `api repos/:repo/actions/runs` 49, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 49, `api repos/:repo/issues/:n/comments` 49, `api repos/:repo/pulls/:n/files` 49, `api repos/:repo/rules/branches/main` 46, `api repos/:repo/collaborators/yuma-seno/permission` 6, `api repos/:repo/commits/4887b58a13c5179420b5738e453f0641e54a0c72/check-runs` 4, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 4, `api repos/:repo/compare/main...4887b58a13c5179420b5738e453f0641e54a0c72` 4, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 4, `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` 3, `api repos/:repo/commits/ab0a594aa02b2e384d7102a4be9c437ed6d6bd99/check-runs` 3, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 3, `api repos/:repo/compare/main...1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca` 3, `api repos/:repo/compare/main...ab0a594aa02b2e384d7102a4be9c437ed6d6bd99` 3, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 3, `api repos/:repo/rules/branches/atomaton/issue-509` 3, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 2, `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` 2, `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` 2, `api repos/:repo/commits/9bdb71727d40183157860bea35be5d1724b75f78/check-runs` 2, `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` 2, `api repos/:repo/commits/d34c0ec59c680ba32ed441d6a03ac596903002cc/check-runs` 2, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 2, `api repos/:repo/compare/main...225398385853670c2f0dc6552c91aa79de116fe3` 2, `api repos/:repo/compare/main...5ffe6f641cf2bd8fff6e10e347030be52c1777a5` 2, `api repos/:repo/compare/main...9bdb71727d40183157860bea35be5d1724b75f78` 2, `api repos/:repo/compare/main...b3907518917b4a0731544f2b7c6631958285dad9` 2, `api repos/:repo/compare/main...d34c0ec59c680ba32ed441d6a03ac596903002cc` 2, `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/1ed09469a9afb743bffdb682fd110d0082a2486b/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` 1, `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` 1, `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` 1, `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` 1, `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` 1, `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` 1, `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` 1, `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...4af3941fafbebd5db62a23d919634ddda7455894` 1, `api repos/:repo/compare/main...040b8f560bb85a6b4f5f069e7677f404cea7250a` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...1ed09469a9afb743bffdb682fd110d0082a2486b` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6` 1, `api repos/:repo/compare/main...4a4b400cc9cede40a72a6b95993951930220c5ca` 1, `api repos/:repo/compare/main...50bf354e2f99b9ababa88659b6c747e2f6361513` 1, `api repos/:repo/compare/main...5629677218ce7531355b0ebf86d397a9e5e9be83` 1, `api repos/:repo/compare/main...5bd062dcd027895a2d772ca84c1d128289181355` 1, `api repos/:repo/compare/main...679af2eec6162df67e3151f3ae33f01fa1752286` 1, `api repos/:repo/compare/main...6a30a33a4eba67530b4d2c568b49961682c46928` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8969f116d1143a0a30576d462243b03fc9442647` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...bbca84cd72bce038a0be4955e3af5eac3fb5c50e` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1 |
| `atomaton-github-mcp/get_issue_comments` | 83 | 279 | 3.4 | `api graphql` 196, `issue view` 83 |
| `atomaton-github-mcp/merge_pr` | 10 | 219 | 21.9 | `api repos/:repo/issues/:n/comments` 56, `api graphql` 32, `workflow run` 15, `api repos/:repo/issues/:n` 13, `pr view` 12, `api repos/:repo/actions/runs` 10, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 10, `api repos/:repo/pulls/:n/files` 10, `api repos/:repo/rules/branches/main` 9, `api repos/:repo/pulls` 6, `pr merge` 6, `workflow view` 5, `api repos/:repo/collaborators/yuma-seno/permission` 4, `issue comment` 4, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/refs/heads/atomaton/issue-530` 1, `api repos/:repo/rules/branches/atomaton/issue-509` 1 |
| `atomaton-github-mcp/get_issue` | 40 | 157 | 3.9 | `api graphql` 117, `issue view` 40 |
| `atomaton-github-mcp/create_pr` | 13 | 151 | 11.6 | `api repos/:repo/issues/:n/comments` 37, `api graphql` 13, `api repos/:repo/issues/:n` 13, `api repos/:repo/issues/comments/:n` 13, `api repos/:repo/collaborators` 12, `api repos/:repo/pulls/:n/files` 12, `issue comment` 12, `pr create` 12, `run list` 12, `workflow run` 12, `api repos/:repo/actions/runs/:n/jobs` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/pulls` 1 |
| `atomaton-github-mcp/get_job_log` | 150 | 150 | 1.0 | `api repos/:repo/actions/jobs/:n/logs` 150 |
| `atomaton-search-mcp/search_issues` | 10 | 127 | 12.7 | `api repos/:repo/issues/:n/comments` 62, `api repos/:repo/issues/comments` 35, `api repos/:repo/issues` 27, `api rate_limit` 3 |
| `atomaton-github-mcp/commit_and_push` | 27 | 122 | 4.5 | `pr list` 27, `api repos/:repo/issues/:n/comments` 16, `api repos/:repo/pulls/:n/files` 16, `run list` 16, `workflow run` 16, `api graphql` 13, `api repos/:repo/actions/runs/:n/jobs` 4, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/refs` 1, `api repos/:repo/pulls` 1 |
| `atomaton-github-mcp/request_close_issue` | 7 | 74 | 10.6 | `api graphql` 26, `api repos/:repo/issues/:n` 15, `api repos/:repo/issues/:n/comments` 8, `issue comment` 8, `issue view` 7, `api repos/:repo/collaborators/yuma-seno/permission` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `issue close` 1, `workflow run` 1 |
| `atomaton-github-public-mcp/read_public_thread` | 34 | 72 | 2.1 | `api repos/:repo/issues/:n` 34, `api repos/:repo/issues/:n/comments` 34, `api repos/:repo/pulls/:n/reviews` 4 |
| `atomaton-github-mcp/update_pr` | 14 | 65 | 4.6 | `api repos/:repo/collaborators` 13, `api repos/:repo/issues/:n` 13, `api repos/:repo/issues/:n/comments` 13, `pr edit` 13, `pr view` 13 |
| `atomaton-github-mcp/get_pr` | 59 | 59 | 1.0 | `pr view` 59 |
| `atomaton-github-mcp/merge_base_into_branch` | 13 | 59 | 4.5 | `pr view` 12, `api repos/:repo/issues/:n/comments` 8, `api repos/:repo/pulls/:n/files` 8, `pr list` 8, `run list` 8, `workflow run` 8, `api repos/:repo/actions/runs/:n/jobs` 5, `api graphql` 2 |
| `atomaton-github-public-mcp/search_public_issues` | 23 | 46 | 2.0 | `api rate_limit` 23, `api search/issues` 23 |
| `atomaton-github-mcp/get_pr_diff` | 41 | 41 | 1.0 | `api repos/:repo/pulls/:n` 41 |
| `atomaton-github-mcp/get_workflow_run` | 19 | 38 | 2.0 | `api repos/:repo/actions/runs/:n` 19, `api repos/:repo/actions/runs/:n/jobs` 19 |
| `atomaton-github-mcp/get_pr_reviews` | 30 | 30 | 1.0 | `pr view` 30 |
| `atomaton-mcp-server/launch_sub_agent` | 2 | 27 | 13.5 | `api graphql` 9, `api repos/:repo/issues/:n/comments` 7, `api repos/:repo/issues/:n` 4, `api repos/:repo/git/ref/heads/atomaton/issue-509` 2, `api repos/:repo/collaborators/yuma-seno/permission` 1, `issue comment` 1, `issue edit` 1, `label create` 1, `workflow run` 1 |
| `atomaton-github-mcp/list_pr_review_comments` | 20 | 20 | 1.0 | `api repos/:repo/pulls/:n/comments` 20 |
| `atomaton-github-mcp/get_branch` | 13 | 13 | 1.0 | `api repos/:repo/branches/atomaton/issue-514` 5, `api repos/:repo/branches/main` 4, `api repos/:repo/branches/atomaton/issue-509` 1, `api repos/:repo/branches/atomaton/issue-511` 1, `api repos/:repo/branches/atomaton/issue-529` 1, `api repos/:repo/branches/atomaton/issue-530` 1 |
| `atomaton-github-mcp/open_base_edit_pr` | 1 | 11 | 11.0 | `api repos/:repo/issues/:n/comments` 3, `api repos/:repo/issues/:n` 2, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/comments/:n` 1, `api repos/:repo/pulls/:n/files` 1, `pr create` 1, `run list` 1, `workflow run` 1 |
| `atomaton-github-mcp/list_prs` | 7 | 10 | 1.4 | `pr list` 7, `api graphql` 3 |
| `atomaton-github-mcp/list_workflow_runs` | 9 | 9 | 1.0 | `api repos/:repo/actions/runs` 8, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 1 |
| `atomaton-github-mcp/create_sub_issue` | 1 | 9 | 9.0 | `api graphql` 3, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/:n` 1, `api repos/:repo/issues/:n/comments` 1, `issue create` 1, `issue list` 1, `label create` 1 |
| `atomaton-github-mcp/get_check_runs` | 7 | 7 | 1.0 | `api repos/:repo/commits/atomaton/issue-514/check-runs` 2, `api repos/:repo/commits/7fbbf76cb5c11efd514e83a6f17dca9d33a35ec6/check-runs` 1, `api repos/:repo/commits/atomaton/issue-509/check-runs` 1, `api repos/:repo/commits/atomaton/issue-510/check-runs` 1, `api repos/:repo/commits/atomaton/issue-511/check-runs` 1, `api repos/:repo/commits/fbdbcee89b790a3683a574d20505769d70099f4a/check-runs` 1 |
| `atomaton-github-mcp/search_remote_code` | 1 | 5 | 5.0 | `api rate_limit` 3, `search code` 2 |
| `atomaton-github-mcp/list_issues` | 1 | 1 | 1.0 | `issue list` 1 |
| `atomaton-files-mcp/read` | 924 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep` | 332 | 0 | 0.0 |  |
| `atomaton-shell-mcp/bash@untrusted` | 262 | 0 | 0.0 |  |
| `atomaton-files-mcp/read@untrusted` | 204 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep@untrusted` | 128 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit` | 76 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob` | 33 | 0 | 0.0 |  |
| `atomaton-web-mcp/fetch` | 30 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_readonly` | 15 | 0 | 0.0 |  |
| `atomaton-search-mcp/search_code` | 15 | 0 | 0.0 |  |
| `atomaton-files-mcp/write` | 9 | 0 | 0.0 |  |
| `atomaton-files-mcp/list` | 8 | 0 | 0.0 |  |
| `atomaton-files-mcp/list@untrusted` | 7 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob@untrusted` | 6 | 0 | 0.0 |  |
| `atomaton-github-mcp/get_issue_family` | 5 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate` | 4 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_large` | 2 | 0 | 0.0 |  |
| `atomaton-github-mcp/sync_branch` | 1 | 0 | 0.0 |  |

### Last hour, all runs

| workflow | endpoint | calls |
| --- | --- | --- |
| **Atomaton Validate PR** | (all) | 141 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/comments` | 22 |
| Atomaton Validate PR | `pr view` | 14 |
| Atomaton Validate PR | `run list` | 12 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/main` | 11 |
| Atomaton Validate PR | `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` | 10 |
| Atomaton Validate PR | `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` | 10 |
| Atomaton Validate PR | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 8 |
| Atomaton Validate PR | `api repos/:repo/check-runs/:n` | 8 |
| Atomaton Validate PR | `api repos/:repo/issues/:n` | 8 |
| Atomaton Validate PR | `api graphql` | 7 |
| Atomaton Validate PR | `workflow run` | 7 |
| Atomaton Validate PR | `workflow view` | 6 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n/jobs` | 5 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n` | 4 |
| Atomaton Validate PR | `api repos/:repo/check-runs` | 3 |
| Atomaton Validate PR | `api repos/:repo/commits/3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f/check-runs` | 2 |
| Atomaton Validate PR | `issue comment` | 2 |
| Atomaton Validate PR | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Validate PR | `api repos/:repo/issues/comments/:n` | 1 |
| **Atomaton Runner** | (all) | 104 |
| Atomaton Runner | `api repos/:repo/issues/:n/comments` | 34 |
| Atomaton Runner | `api graphql` | 18 |
| Atomaton Runner | `run list` | 13 |
| Atomaton Runner | `api repos/:repo/issues/:n` | 12 |
| Atomaton Runner | `api repos/:repo/collaborators/yuma-seno/permission` | 6 |
| Atomaton Runner | `api repos/:repo/issues/comments/:n` | 6 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n` | 3 |
| Atomaton Runner | `api rate_limit` | 2 |
| Atomaton Runner | `api repos/:repo/collaborators` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` | 2 |
| Atomaton Runner | `pr list` | 2 |
| Atomaton Runner | `api repos/:repo/pulls/:n/files` | 1 |
| Atomaton Runner | `issue comment` | 1 |
| Atomaton Runner | `pr create` | 1 |
| Atomaton Runner | `workflow run` | 1 |
| **Atomaton Manual Comment** | (all) | 103 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/comments` | 26 |
| Atomaton Manual Comment | `api graphql` | 22 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n` | 17 |
| Atomaton Manual Comment | `run list` | 16 |
| Atomaton Manual Comment | `api repos/:repo/collaborators/yuma-seno/permission` | 10 |
| Atomaton Manual Comment | `api repos/:repo/issues/comments/:n` | 3 |
| Atomaton Manual Comment | `api rate_limit` | 2 |
| Atomaton Manual Comment | `api repos/:repo/actions/runs/:n` | 1 |
| Atomaton Manual Comment | `api repos/:repo/collaborators` | 1 |
| Atomaton Manual Comment | `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` | 1 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/labels` | 1 |
| Atomaton Manual Comment | `label create` | 1 |
| Atomaton Manual Comment | `pr list` | 1 |
| Atomaton Manual Comment | `workflow run` | 1 |
| **Atomaton Patrol** | (all) | 66 |
| Atomaton Patrol | `api graphql` | 23 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 17 |
| Atomaton Patrol | `api rate_limit` | 11 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 4 |
| Atomaton Patrol | `api repos/:repo/issues` | 4 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 2 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 2 |
| Atomaton Patrol | `issue list` | 2 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 1 |
| **Atomaton Check** | (all) | 7 |
| Atomaton Check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |
| Atomaton Check | `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/issues/:n/comments` | 1 |
| Atomaton Check | `api repos/:repo/pulls/:n/files` | 1 |
| Atomaton Check | `pr view` | 1 |
| Atomaton Check | `run list` | 1 |
| Atomaton Check | `workflow run` | 1 |
| **Atomaton Entry** | (all) | 1 |
| Atomaton Entry | `api repos/:repo/issues/:n` | 1 |

Total: 422 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2026-12-26 08:00 | 3 | 64 | 0 | Atomaton Patrol: 62, Atomaton New Release: 2 |
| 2026-12-26 09:00 | 3 | 64 | 0 | Atomaton Patrol: 62, Atomaton New Release: 2 |
| 2026-12-26 10:00 | 3 | 65 | 0 | Atomaton Patrol: 63, Atomaton New Release: 2 |
| 2026-12-26 11:00 | 3 | 63 | 0 | Atomaton Patrol: 61, Atomaton New Release: 2 |
| 2026-12-26 12:00 | 9 | 327 | 66 | Atomaton Patrol: 62, Atomaton New Release: 2, Atomaton Entry: 1, Atomaton Manual Comment: 103, Atomaton Validate PR: 48, Atomaton Check: 7, Atomaton Runner: 104 |
| 2026-12-26 13:00 | 11 | 139 | 19 | Atomaton Validate PR: 93, Atomaton Check: 0, Atomaton Patrol: 46 |

### Quotas by hour

Lowest `remaining` / `limit` GitHub returned in the hour. Jobs read it now and then, not after every call, so the real low can be lower. `unknown`: not read in that hour. A quota is shared by everything that uses its token, so figures of two repositories are not to be added.

| hour (UTC) | github.token core | github.token graphql | github.token search | github.token code_search | ATOMATON_UPDATE_TOKEN core | ATOMATON_UPDATE_TOKEN graphql |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-26 08:00 | 4989 / 5000 | 4994 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-26 09:00 | 4987 / 5000 | 4991 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-26 10:00 | 4990 / 5000 | 4996 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-26 11:00 | 4984 / 5000 | 4992 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-26 12:00 | 4942 / 5000 | 4972 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-26 13:00 | 4871 / 5000 | 4949 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
| **51945092005#1** |  |  | 42 | 0 | 3 | 5 |
| 51945092005 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 51945092005 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 51945092005 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 51945092005 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 1 |  |  |  |
| 51945092005 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 51945092005 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 51945092005 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 51945092005 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 51945092005 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51945092005 | Atomaton Patrol / dashboard | `api graphql` | 23 |  |  |  |
| 51945092005 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **51946122586#1** |  |  | 2 | 0 |  |  |
| 51946122586 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 51946122586 | Atomaton New Release / notify | `issue list` | 1 |  |  |  |
| **51948219125#1** |  |  | 20 | 0 | 4 | 0 |
| 51948219125 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 51948219125 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 51948219125 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 51948219125 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 2 |  |  |  |
| 51948219125 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 51948219125 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 51948219125 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 51948219125 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 51948219125 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51948219125 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **51949254587#1** |  |  | 1 | 0 |  |  |
| 51949254587 | Atomaton Entry / route | `api repos/:repo/issues/:n` | 1 |  |  |  |
| **51949262056#1** |  |  | 103 | 34 | 20 | 9 |
| 51949262056 | Atomaton Manual Comment / parse | `run list` | 4 |  |  |  |
| 51949262056 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 51949262056 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 51949262056 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51949262056 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 51949262056 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/comments` | 24 |  |  |  |
| 51949262056 | Atomaton Manual Comment / run | `api graphql` | 22 |  |  |  |
| 51949262056 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n` | 16 |  |  |  |
| 51949262056 | Atomaton Manual Comment / run | `run list` | 12 |  |  |  |
| 51949262056 | Atomaton Manual Comment / run | `api repos/:repo/collaborators/yuma-seno/permission` | 8 |  |  |  |
| 51949262056 | Atomaton Manual Comment / run | `api rate_limit` | 2 |  |  |  |
| 51949262056 | Atomaton Manual Comment / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 51949262056 | Atomaton Manual Comment / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51949262056 | Atomaton Manual Comment / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 51949262056 | Atomaton Manual Comment / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` | 1 |  |  |  |
| 51949262056 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 51949262056 | Atomaton Manual Comment / run | `label create` | 1 |  |  |  |
| 51949262056 | Atomaton Manual Comment / run | `pr list` | 1 |  |  |  |
| 51949262056 | Atomaton Manual Comment / run | `workflow run` | 1 |  |  |  |
| **51950683674#1** |  |  | 8 | 1 |  |  |
| 51950683674 | Atomaton Validate PR / validate | `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` | 2 |  |  |  |
| 51950683674 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51950683674 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51950683674 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51950683674 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51950683674 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51950683674 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51949590943#1** |  |  | 104 | 23 | 22 | 14 |
| 51949590943 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 34 |  |  |  |
| 51949590943 | Atomaton Runner / run | `api graphql` | 18 |  |  |  |
| 51949590943 | Atomaton Runner / run | `run list` | 13 |  |  |  |
| 51949590943 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 12 |  |  |  |
| 51949590943 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 6 |  |  |  |
| 51949590943 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 6 |  |  |  |
| 51949590943 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 3 |  |  |  |
| 51949590943 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 51949590943 | Atomaton Runner / run | `api repos/:repo/collaborators` | 2 |  |  |  |
| 51949590943 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` | 2 |  |  |  |
| 51949590943 | Atomaton Runner / run | `pr list` | 2 |  |  |  |
| 51949590943 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51949590943 | Atomaton Runner / run | `issue comment` | 1 |  |  |  |
| 51949590943 | Atomaton Runner / run | `pr create` | 1 |  |  |  |
| 51949590943 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **51950773323#1** |  |  | 7 | 0 |  |  |
| 51950773323 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 51950773323 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51950773323 | Atomaton Check / signal-validation | `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` | 1 |  |  |  |
| 51950773323 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51950773323 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 51950773323 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 51950773323 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **51951032991#1** |  |  | 40 | 8 |  |  |
| 51951032991 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 10 |  |  |  |
| 51951032991 | Atomaton Validate PR / validate | `run list` | 8 |  |  |  |
| 51951032991 | Atomaton Validate PR / validate | `api graphql` | 7 |  |  |  |
| 51951032991 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 51951032991 | Atomaton Validate PR / validate | `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` | 2 |  |  |  |
| 51951032991 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51951032991 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51951032991 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51951032991 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51951032991 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51951032991 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51951032991 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| 51951032991 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **51951300787#1** |  |  | 8 | 1 |  |  |
| 51951300787 | Atomaton Validate PR / validate | `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` | 2 |  |  |  |
| 51951300787 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51951300787 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51951300787 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51951300787 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51951300787 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51951300787 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51951402519#1** |  |  | 0 | 0 |  |  |
| **51951577836#1** |  |  | 46 | 0 | 29 | 8 |
| 51951577836 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 51951577836 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 15 |  |  |  |
| 51951577836 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 51951577836 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 51951577836 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 51951577836 | Atomaton Patrol / dashboard | `api graphql` | 23 |  |  |  |
| 51951577836 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **51951567225#1** |  |  | 7 | 1 |  |  |
| 51951567225 | Atomaton Validate PR / validate | `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` | 2 |  |  |  |
| 51951567225 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51951567225 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51951567225 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51951567225 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51951567225 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| **51951750866#1** |  |  | 8 | 1 |  |  |
| 51951750866 | Atomaton Validate PR / validate | `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` | 2 |  |  |  |
| 51951750866 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51951750866 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51951750866 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51951750866 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51951750866 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51951750866 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51952084259#1** |  |  | 8 | 1 |  |  |
| 51952084259 | Atomaton Validate PR / validate | `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` | 2 |  |  |  |
| 51952084259 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51952084259 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51952084259 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51952084259 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51952084259 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51952084259 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51952335752#1** |  |  | 7 | 1 |  |  |
| 51952335752 | Atomaton Validate PR / validate | `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` | 2 |  |  |  |
| 51952335752 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51952335752 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51952335752 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51952335752 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51952335752 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| **51952523193#1** |  |  | 17 | 6 |  |  |
| 51952523193 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 6 |  |  |  |
| 51952523193 | Atomaton Validate PR / validate | `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` | 2 |  |  |  |
| 51952523193 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51952523193 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51952523193 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51952523193 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51952523193 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51952523193 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51952523193 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| **51952758890#1** |  |  | 8 | 1 |  |  |
| 51952758890 | Atomaton Validate PR / validate | `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` | 2 |  |  |  |
| 51952758890 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51952758890 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51952758890 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51952758890 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51952758890 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51952758890 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51953150987#1** |  |  | 22 | 6 |  |  |
| 51953150987 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 6 |  |  |  |
| 51953150987 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 51953150987 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 51953150987 | Atomaton Validate PR / validate | `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` | 2 |  |  |  |
| 51953150987 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51953150987 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51953150987 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51953150987 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51953150987 | Atomaton Validate PR / validate | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 51953150987 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| **51953319453#1** |  |  | 8 | 1 |  |  |
| 51953319453 | Atomaton Validate PR / validate | `api repos/:repo/commits/3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f/check-runs` | 2 |  |  |  |
| 51953319453 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51953319453 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51953319453 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51953319453 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51953319453 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51953319453 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
