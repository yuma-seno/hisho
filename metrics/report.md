# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-24.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 389 | 0% | 10 | 449 | 2 | 3.6 |
| Last 30 days | 1,412 | 1.3% | 58 | 6,191 | 6 | 8.0 |
| Last year | 1,412 | 1.3% | 58 | 6,191 | 6 | 8.0 |
| All time | 1,412 | 1.3% | 58 | 6,191 | 6 | 8.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,393 |
| `failed` | 16 |
| `stopped` | 2 |
| `context_limit` | 1 |

## Last 7 days

105 sessions.

**Ran to an end without a report:** 24 of 105 sessions whose last run the core recorded as `completed` — 22.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**59,029,231 tokens** over 277 runs that reported them, **99.4% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**90.8% of that prompt was served from cache**, over the 274 of 277 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 111,889 | 453,459 | 1,862,393 | 2,172,922 | 59,029,231 |
| messages per session | 32 | 88 | 251 | 353 | 5,082 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 41 | 39% |
| `atomaton` | 31 | 29.5% |
| `engineer` | 25 | 23.8% |
| `architect` | 7 | 6.7% |
| `designer` | 1 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 483 | 25 | 32 | 5.2% |
| `read` | 221 | 3 | 4 | 1.4% |
| `grep` | 216 | 16 | 0 | 7.4% |
| `edit` | 140 | 13 | 0 | 9.3% |
| `create_pr` | 68 | 22 | 0 | 32.4% |
| `check_merge_readiness` | 65 | 0 | 1 | 0% |
| `commit_and_push` | 52 | 0 | 0 | 0% |
| `get_issue` | 41 | 1 | 0 | 2.4% |
| `request_close_issue` | 41 | 2 | 0 | 4.9% |
| `merge_pr` | 38 | 0 | 0 | 0% |
| `create_sub_issue` | 27 | 1 | 0 | 3.7% |
| `load_skill` | 27 | 0 | 0 | 0% |
| `get_pr` | 23 | 0 | 0 | 0% |
| `glob` | 18 | 0 | 0 | 0% |
| `get_job_log` | 17 | 0 | 0 | 0% |
| `launch_sub_agent` | 17 | 2 | 0 | 11.8% |
| `get_pr_diff` | 14 | 0 | 0 | 0% |
| `search_code` | 14 | 0 | 0 | 0% |
| `get_issue_comments` | 13 | 0 | 0 | 0% |
| `list` | 13 | 0 | 0 | 0% |
| `write` | 12 | 1 | 0 | 8.3% |
| `get_workflow_run` | 10 | 0 | 0 | 0% |
| `merge_base_into_branch` | 10 | 0 | 1 | 0% |
| `get_branch` | 8 | 0 | 0 | 0% |
| `get_check_runs` | 8 | 0 | 0 | 0% |
| `list_prs` | 8 | 0 | 0 | 0% |
| `list_workflow_runs` | 7 | 0 | 0 | 0% |
| `delegate_readonly_large` | 6 | 0 | 0 | 0% |
| `search_issues` | 6 | 0 | 0 | 0% |
| `delegate` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `fetch` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `sync_branch` | 2 | 1 | 0 | 50% |
| `update_pr` | 2 | 0 | 0 | 0% |
| `create_root_issue` | 1 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `list_issues` | 1 | 0 | 0 | 0% |
| `publish_draft` | 1 | 0 | 0 | 0% |
| `read_public_thread` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |
| `search_remote_code` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 388 | 80.3% |
| `edit` | 88 | 18.2% |
| `open` | 6 | 1.2% |
| `search` | 1 | 0.2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 18 | 66.7% |
| `testing` | 5 | 18.5% |
| `object-design` | 3 | 11.1% |
| `screenshot` | 1 | 3.7% |

## Last 30 days

527 sessions.

**Ran to an end without a report:** 137 of 521 sessions whose last run the core recorded as `completed` — 26.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**814,696,510 tokens** over 752 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the 749 of 752 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 424,993 | 2,602,771 | 10,378,917 | 27,016,300 | 814,696,510 |
| messages per session | 76 | 210 | 350 | 1,458 | 53,439 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 191 | 36.2% |
| `engineer` | 161 | 30.6% |
| `atomaton` | 156 | 29.6% |
| `architect` | 14 | 2.7% |
| `designer` | 5 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,788 | 335 | 207 | 3.1% |
| `read` | 4,723 | 46 | 5 | 1% |
| `grep` | 2,813 | 36 | 1 | 1.3% |
| `edit` | 1,924 | 48 | 0 | 2.5% |
| `fetch` | 456 | 35 | 0 | 7.7% |
| `get_issue_comments` | 398 | 1 | 1 | 0.3% |
| `check_merge_readiness` | 374 | 1 | 1 | 0.3% |
| `commit_and_push` | 366 | 27 | 0 | 7.4% |
| `get_pr` | 363 | 2 | 0 | 0.6% |
| `get_check_runs` | 356 | 7 | 0 | 2% |
| `get_issue` | 331 | 1 | 0 | 0.3% |
| `list` | 284 | 1 | 0 | 0.4% |
| `write` | 281 | 14 | 0 | 5% |
| `create_pr` | 277 | 37 | 0 | 13.4% |
| `load_skill` | 269 | 0 | 0 | 0% |
| `get_branch` | 196 | 1 | 0 | 0.5% |
| `get_pr_diff` | 193 | 1 | 0 | 0.5% |
| `merge_pr` | 192 | 1 | 0 | 0.5% |
| `request_close_issue` | 187 | 8 | 0 | 4.3% |
| `glob` | 180 | 0 | 0 | 0% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 104 | 9 | 0 | 8.7% |
| `search_code` | 100 | 0 | 0 | 0% |
| `update_pr` | 96 | 5 | 0 | 5.2% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `launch_sub_agent` | 60 | 3 | 0 | 5% |
| `search_issues` | 57 | 0 | 0 | 0% |
| `merge_base_into_branch` | 53 | 6 | 1 | 11.3% |
| `list_prs` | 50 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 22 | 1 | 0 | 4.5% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `sync_branch` | 21 | 8 | 0 | 38.1% |
| `get_job_log` | 17 | 0 | 0 | 0% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `delegate_large` | 10 | 0 | 0 | 0% |
| `get_workflow_run` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `list_workflow_runs` | 7 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `read_public_thread` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,258 | 67.3% |
| `edit` | 1,277 | 11.8% |
| `verify` | 962 | 8.9% |
| `search` | 861 | 8% |
| `open` | 430 | 4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 225 | 83.6% |
| `web-search` | 18 | 6.7% |
| `testing` | 5 | 1.9% |
| `environment` | 4 | 1.5% |
| `invariant-shape` | 4 | 1.5% |
| `object-design` | 3 | 1.1% |
| `visual-design` | 3 | 1.1% |
| `vector-design` | 2 | 0.7% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `screenshot` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |

## Last year

527 sessions.

**Ran to an end without a report:** 137 of 521 sessions whose last run the core recorded as `completed` — 26.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**814,696,510 tokens** over 752 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the 749 of 752 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 424,993 | 2,602,771 | 10,378,917 | 27,016,300 | 814,696,510 |
| messages per session | 76 | 210 | 350 | 1,458 | 53,439 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 191 | 36.2% |
| `engineer` | 161 | 30.6% |
| `atomaton` | 156 | 29.6% |
| `architect` | 14 | 2.7% |
| `designer` | 5 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,788 | 335 | 207 | 3.1% |
| `read` | 4,723 | 46 | 5 | 1% |
| `grep` | 2,813 | 36 | 1 | 1.3% |
| `edit` | 1,924 | 48 | 0 | 2.5% |
| `fetch` | 456 | 35 | 0 | 7.7% |
| `get_issue_comments` | 398 | 1 | 1 | 0.3% |
| `check_merge_readiness` | 374 | 1 | 1 | 0.3% |
| `commit_and_push` | 366 | 27 | 0 | 7.4% |
| `get_pr` | 363 | 2 | 0 | 0.6% |
| `get_check_runs` | 356 | 7 | 0 | 2% |
| `get_issue` | 331 | 1 | 0 | 0.3% |
| `list` | 284 | 1 | 0 | 0.4% |
| `write` | 281 | 14 | 0 | 5% |
| `create_pr` | 277 | 37 | 0 | 13.4% |
| `load_skill` | 269 | 0 | 0 | 0% |
| `get_branch` | 196 | 1 | 0 | 0.5% |
| `get_pr_diff` | 193 | 1 | 0 | 0.5% |
| `merge_pr` | 192 | 1 | 0 | 0.5% |
| `request_close_issue` | 187 | 8 | 0 | 4.3% |
| `glob` | 180 | 0 | 0 | 0% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 104 | 9 | 0 | 8.7% |
| `search_code` | 100 | 0 | 0 | 0% |
| `update_pr` | 96 | 5 | 0 | 5.2% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `launch_sub_agent` | 60 | 3 | 0 | 5% |
| `search_issues` | 57 | 0 | 0 | 0% |
| `merge_base_into_branch` | 53 | 6 | 1 | 11.3% |
| `list_prs` | 50 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 22 | 1 | 0 | 4.5% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `sync_branch` | 21 | 8 | 0 | 38.1% |
| `get_job_log` | 17 | 0 | 0 | 0% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `delegate_large` | 10 | 0 | 0 | 0% |
| `get_workflow_run` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `list_workflow_runs` | 7 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `read_public_thread` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,258 | 67.3% |
| `edit` | 1,277 | 11.8% |
| `verify` | 962 | 8.9% |
| `search` | 861 | 8% |
| `open` | 430 | 4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 225 | 83.6% |
| `web-search` | 18 | 6.7% |
| `testing` | 5 | 1.9% |
| `environment` | 4 | 1.5% |
| `invariant-shape` | 4 | 1.5% |
| `object-design` | 3 | 1.1% |
| `visual-design` | 3 | 1.1% |
| `vector-design` | 2 | 0.7% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `screenshot` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |

## All time

548 sessions.

**Ran to an end without a report:** 137 of 521 sessions whose last run the core recorded as `completed` — 26.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 21 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**814,696,510 tokens** over 752 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the 749 of 752 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 424,993 | 2,602,771 | 10,378,917 | 27,016,300 | 814,696,510 |
| messages per session | 74 | 207 | 350 | 1,458 | 53,560 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 192 | 35% |
| `engineer` | 177 | 32.3% |
| `atomaton` | 157 | 28.6% |
| `architect` | 14 | 2.6% |
| `designer` | 6 | 1.1% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,788 | 335 | 207 | 3.1% |
| `read` | 4,723 | 46 | 5 | 1% |
| `grep` | 2,813 | 36 | 1 | 1.3% |
| `edit` | 1,924 | 48 | 0 | 2.5% |
| `fetch` | 456 | 35 | 0 | 7.7% |
| `get_issue_comments` | 398 | 1 | 1 | 0.3% |
| `check_merge_readiness` | 374 | 1 | 1 | 0.3% |
| `commit_and_push` | 366 | 27 | 0 | 7.4% |
| `get_pr` | 363 | 2 | 0 | 0.6% |
| `get_check_runs` | 356 | 7 | 0 | 2% |
| `get_issue` | 331 | 1 | 0 | 0.3% |
| `list` | 284 | 1 | 0 | 0.4% |
| `write` | 281 | 14 | 0 | 5% |
| `create_pr` | 277 | 37 | 0 | 13.4% |
| `load_skill` | 269 | 0 | 0 | 0% |
| `get_branch` | 196 | 1 | 0 | 0.5% |
| `get_pr_diff` | 193 | 1 | 0 | 0.5% |
| `merge_pr` | 192 | 1 | 0 | 0.5% |
| `request_close_issue` | 187 | 8 | 0 | 4.3% |
| `glob` | 180 | 0 | 0 | 0% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 104 | 9 | 0 | 8.7% |
| `search_code` | 100 | 0 | 0 | 0% |
| `update_pr` | 96 | 5 | 0 | 5.2% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `launch_sub_agent` | 60 | 3 | 0 | 5% |
| `search_issues` | 57 | 0 | 0 | 0% |
| `merge_base_into_branch` | 53 | 6 | 1 | 11.3% |
| `list_prs` | 50 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 22 | 1 | 0 | 4.5% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `sync_branch` | 21 | 8 | 0 | 38.1% |
| `get_job_log` | 17 | 0 | 0 | 0% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `delegate_large` | 10 | 0 | 0 | 0% |
| `get_workflow_run` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `list_workflow_runs` | 7 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `read_public_thread` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,258 | 67.3% |
| `edit` | 1,277 | 11.8% |
| `verify` | 962 | 8.9% |
| `search` | 861 | 8% |
| `open` | 430 | 4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 225 | 83.6% |
| `web-search` | 18 | 6.7% |
| `testing` | 5 | 1.9% |
| `environment` | 4 | 1.5% |
| `invariant-shape` | 4 | 1.5% |
| `object-design` | 3 | 1.1% |
| `visual-design` | 3 | 1.1% |
| `vector-design` | 2 | 0.7% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `screenshot` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |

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

### Last hour, all runs

| workflow | endpoint | calls |
| --- | --- | --- |
| **Atomaton Validate PR** | (all) | 164 |
| Atomaton Validate PR | `pr view` | 31 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/comments` | 15 |
| Atomaton Validate PR | `release download` | 14 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/main` | 13 |
| Atomaton Validate PR | `api repos/:repo/issues/:n` | 12 |
| Atomaton Validate PR | `api repos/:repo/commits/d1c01e8e0d84d0c3a8e46e6a6efd4cff4b62f5d6/check-runs` | 7 |
| Atomaton Validate PR | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/a68c117d7a3baf9f196bd7405060819e59c850fe/check-runs` | 5 |
| Atomaton Validate PR | `api repos/:repo/commits/ac629945bedcb36b70f6f690dc52e07237abd2e8/check-runs` | 5 |
| Atomaton Validate PR | `api repos/:repo/commits/bf3cfc50be5911abdd4c5dc550e9fe8a5bc0c164/check-runs` | 5 |
| Atomaton Validate PR | `api repos/:repo/compare/51df9afd5e49c88e5dcf0fc80434aa9cefab47d0...d1c01e8e0d84d0c3a8e46e6a6efd4cff4b62f5d6` | 5 |
| Atomaton Validate PR | `workflow run` | 5 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n` | 4 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n/jobs` | 4 |
| Atomaton Validate PR | `api repos/:repo/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/check-runs/:n` | 4 |
| Atomaton Validate PR | `api repos/:repo/compare/51df9afd5e49c88e5dcf0fc80434aa9cefab47d0...bf3cfc50be5911abdd4c5dc550e9fe8a5bc0c164` | 4 |
| Atomaton Validate PR | `workflow view` | 4 |
| Atomaton Validate PR | `issue comment` | 3 |
| Atomaton Validate PR | `api repos/:repo/commits/bf3cfc50be5911abdd4c5dc550e9fe8a5bc0c164/statuses` | 2 |
| Atomaton Validate PR | `api repos/:repo/compare/51df9afd5e49c88e5dcf0fc80434aa9cefab47d0...ac629945bedcb36b70f6f690dc52e07237abd2e8` | 2 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/labels` | 2 |
| Atomaton Validate PR | `issue list` | 2 |
| Atomaton Validate PR | `label create` | 2 |
| Atomaton Validate PR | `api repos/:repo/actions/runs` | 1 |
| Atomaton Validate PR | `api repos/:repo/compare/main...bf3cfc50be5911abdd4c5dc550e9fe8a5bc0c164` | 1 |
| Atomaton Validate PR | `api repos/:repo/pulls/:n/files` | 1 |
| Atomaton Validate PR | `pr merge` | 1 |
| **Atomaton Patrol** | (all) | 144 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 49 |
| Atomaton Patrol | `api graphql` | 22 |
| Atomaton Patrol | `api rate_limit` | 14 |
| Atomaton Patrol | `run list` | 9 |
| Atomaton Patrol | `api repos/:repo/issues` | 8 |
| Atomaton Patrol | `api repos/:repo/issues/:n/comments` | 8 |
| Atomaton Patrol | `api repos/:repo/issues/:n` | 6 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 4 |
| Atomaton Patrol | `issue list` | 4 |
| Atomaton Patrol | `pr view` | 4 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 3 |
| Atomaton Patrol | `api repos/:repo/commits/d1c01e8e0d84d0c3a8e46e6a6efd4cff4b62f5d6/check-runs` | 2 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 2 |
| Atomaton Patrol | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 2 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 2 |
| Atomaton Patrol | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/a68c117d7a3baf9f196bd7405060819e59c850fe/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/compare/main...d1c01e8e0d84d0c3a8e46e6a6efd4cff4b62f5d6` | 1 |
| Atomaton Patrol | `api repos/:repo/pulls/:n/files` | 1 |
| Atomaton Patrol | `api repos/:repo/rules/branches/main` | 1 |
| **Atomaton Check** | (all) | 27 |
| Atomaton Check | `api repos/:repo/commits/:sha/branches-where-head` | 4 |
| Atomaton Check | `api repos/:repo/pulls/:n/files` | 4 |
| Atomaton Check | `pr view` | 4 |
| Atomaton Check | `run list` | 4 |
| Atomaton Check | `workflow run` | 4 |
| Atomaton Check | `api repos/:repo/actions/runs/:n/jobs` | 3 |
| Atomaton Check | `api repos/:repo/commits/a68c117d7a3baf9f196bd7405060819e59c850fe/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/ac629945bedcb36b70f6f690dc52e07237abd2e8/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/bf3cfc50be5911abdd4c5dc550e9fe8a5bc0c164/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/d1c01e8e0d84d0c3a8e46e6a6efd4cff4b62f5d6/check-runs` | 1 |
| **Atomaton Update** | (all) | 16 |
| Atomaton Update | `pr list` | 2 |
| Atomaton Update | `release download` | 2 |
| Atomaton Update | `api repos/:repo` | 1 |
| Atomaton Update | `api repos/:repo/actions/runs/:n/jobs` | 1 |
| Atomaton Update | `api repos/:repo/contents/.github/workflows/atomaton-pr-entry.yml` | 1 |
| Atomaton Update | `api repos/:repo/issues/:n/comments` | 1 |
| Atomaton Update | `api repos/:repo/pulls/:n/files` | 1 |
| Atomaton Update | `api repos/:repo/releases/latest` | 1 |
| Atomaton Update | `api repos/:repo/statuses/bf3cfc50be5911abdd4c5dc550e9fe8a5bc0c164` | 1 |
| Atomaton Update | `issue list` | 1 |
| Atomaton Update | `pr create` | 1 |
| Atomaton Update | `pr view` | 1 |
| Atomaton Update | `run list` | 1 |
| Atomaton Update | `workflow run` | 1 |
| **Atomaton PR Entry** | (all) | 14 |
| Atomaton PR Entry | `api repos/:repo/pulls/:n/files` | 3 |
| Atomaton PR Entry | `pr view` | 3 |
| Atomaton PR Entry | `run list` | 3 |
| Atomaton PR Entry | `workflow run` | 3 |
| Atomaton PR Entry | `api repos/:repo/actions/runs/:n/jobs` | 2 |
| **Atomaton Manual Comment** | (all) | 13 |
| Atomaton Manual Comment | `run list` | 5 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/comments` | 2 |
| Atomaton Manual Comment | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n` | 1 |
| Atomaton Manual Comment | `api repos/:repo/issues/comments/:n` | 1 |
| Atomaton Manual Comment | `api repos/:repo/pulls/:n/files` | 1 |
| Atomaton Manual Comment | `pr view` | 1 |
| Atomaton Manual Comment | `workflow run` | 1 |
| **Atomaton PR Closed** | (all) | 7 |
| Atomaton PR Closed | `api repos/:repo/issues/:n/comments` | 2 |
| Atomaton PR Closed | `pr view` | 2 |
| Atomaton PR Closed | `api repos/:repo/commits/bf3cfc50be5911abdd4c5dc550e9fe8a5bc0c164/check-runs` | 1 |
| Atomaton PR Closed | `api repos/:repo/issues/:n` | 1 |
| Atomaton PR Closed | `api repos/:repo/rules/branches/main` | 1 |
| **Atomaton Deploy** | (all) | 4 |
| Atomaton Deploy | `api repos/:repo/git/matching-refs/tags` | 2 |
| Atomaton Deploy | `api repos/:repo/compare/51df9afd5e49c88e5dcf0fc80434aa9cefab47d0...defe43be23067f59a95fe8a0b4ef34a7f58191d7` | 1 |
| Atomaton Deploy | `api repos/:repo/rules/branches/main` | 1 |
| **Atomaton New Release** | (all) | 3 |
| Atomaton New Release | `api repos/:repo/releases/latest` | 1 |
| Atomaton New Release | `pr list` | 1 |
| Atomaton New Release | `workflow run` | 1 |
| **Atomaton Deploy Entry** | (all) | 1 |
| Atomaton Deploy Entry | `workflow run` | 1 |

Total: 393 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2026-12-24 05:00 | 11 | 166 | 4 | Atomaton Patrol: 73, Atomaton Validate PR: 52, Atomaton PR Closed: 7, Atomaton Deploy: 4, Atomaton Check: 8, Atomaton Update: 18, Atomaton Deploy Entry: 1, Atomaton New Release: 3 |
| 2026-12-24 06:00 | 11 | 127 | 4 | Atomaton Validate PR: 20, Atomaton Check: 7, Atomaton PR Entry: 6, Atomaton Deploy Entry: 1, Atomaton Patrol: 80, Atomaton PR Closed: 7, Atomaton Deploy: 4, Atomaton New Release: 2 |
| 2026-12-24 07:00 | 3 | 59 | 0 | Atomaton Patrol: 57, Atomaton New Release: 2 |
| 2026-12-24 08:00 | 11 | 164 | 4 | Atomaton Patrol: 73, Atomaton Validate PR: 52, Atomaton PR Closed: 7, Atomaton Deploy: 4, Atomaton Check: 7, Atomaton Deploy Entry: 1, Atomaton Update: 17, Atomaton New Release: 3 |
| 2026-12-24 09:00 | 16 | 204 | 8 | Atomaton Patrol: 74, Atomaton Validate PR: 80, Atomaton PR Closed: 7, Atomaton Deploy: 4, Atomaton Update: 17, Atomaton Check: 14, Atomaton New Release: 3, Atomaton Deploy Entry: 1, Atomaton PR Entry: 4 |
| 2026-12-24 10:00 | 23 | 356 | 27 | Atomaton Patrol: 144, Atomaton Validate PR: 137, Atomaton PR Closed: 7, Atomaton Check: 21, Atomaton Deploy Entry: 1, Atomaton Deploy: 4, Atomaton Update: 16, Atomaton PR Entry: 10, Atomaton New Release: 3, Atomaton Manual Comment: 13 |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
| **51562796759#1** |  |  | 16 | 0 |  |  |
| 51562796759 | Atomaton Update / update | `pr list` | 2 |  |  |  |
| 51562796759 | Atomaton Update / update | `release download` | 2 |  |  |  |
| 51562796759 | Atomaton Update / update | `api repos/:repo` | 1 |  |  |  |
| 51562796759 | Atomaton Update / update | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51562796759 | Atomaton Update / update | `api repos/:repo/contents/.github/workflows/atomaton-pr-entry.yml` | 1 |  |  |  |
| 51562796759 | Atomaton Update / update | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51562796759 | Atomaton Update / update | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51562796759 | Atomaton Update / update | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 51562796759 | Atomaton Update / update | `api repos/:repo/statuses/bf3cfc50be5911abdd4c5dc550e9fe8a5bc0c164` | 1 |  |  |  |
| 51562796759 | Atomaton Update / update | `issue list` | 1 |  |  |  |
| 51562796759 | Atomaton Update / update | `pr create` | 1 |  |  |  |
| 51562796759 | Atomaton Update / update | `pr view` | 1 |  |  |  |
| 51562796759 | Atomaton Update / update | `run list` | 1 |  |  |  |
| 51562796759 | Atomaton Update / update | `workflow run` | 1 |  |  |  |
| **51562876489#1** |  |  | 18 | 1 |  |  |
| 51562876489 | Atomaton Validate PR / machinery | `release download` | 2 |  |  |  |
| 51562876489 | Atomaton Validate PR / machinery | `api repos/:repo/compare/51df9afd5e49c88e5dcf0fc80434aa9cefab47d0...bf3cfc50be5911abdd4c5dc550e9fe8a5bc0c164` | 1 |  |  |  |
| 51562876489 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 51562876489 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 51562876489 | Atomaton Validate PR / validate | `api repos/:repo/commits/bf3cfc50be5911abdd4c5dc550e9fe8a5bc0c164/check-runs` | 2 |  |  |  |
| 51562876489 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51562876489 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51562876489 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51562876489 | Atomaton Validate PR / validate | `api repos/:repo/compare/51df9afd5e49c88e5dcf0fc80434aa9cefab47d0...bf3cfc50be5911abdd4c5dc550e9fe8a5bc0c164` | 1 |  |  |  |
| 51562876489 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51562876489 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 51562876489 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51562876489 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51563195795#1** |  |  | 7 | 0 |  |  |
| 51563195795 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 51563195795 | Atomaton Check / signal-validation | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51563195795 | Atomaton Check / signal-validation | `api repos/:repo/commits/bf3cfc50be5911abdd4c5dc550e9fe8a5bc0c164/check-runs` | 1 |  |  |  |
| 51563195795 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51563195795 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 51563195795 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 51563195795 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **51563251422#1** |  |  | 0 | 0 |  |  |
| **51563255145#1** |  |  | 5 | 0 |  |  |
| 51563255145 | Atomaton PR Entry / hand-off | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51563255145 | Atomaton PR Entry / hand-off | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51563255145 | Atomaton PR Entry / hand-off | `pr view` | 1 |  |  |  |
| 51563255145 | Atomaton PR Entry / hand-off | `run list` | 1 |  |  |  |
| 51563255145 | Atomaton PR Entry / hand-off | `workflow run` | 1 |  |  |  |
| **51563489041#1** |  |  | 9 | 1 |  |  |
| 51563489041 | Atomaton Validate PR / validate | `api repos/:repo/commits/ac629945bedcb36b70f6f690dc52e07237abd2e8/check-runs` | 2 |  |  |  |
| 51563489041 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51563489041 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51563489041 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51563489041 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| 51563489041 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51563489041 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51563489041 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51563650348#1** |  |  | 35 | 3 |  |  |
| 51563650348 | Atomaton Validate PR / machinery | `release download` | 2 |  |  |  |
| 51563650348 | Atomaton Validate PR / machinery | `api repos/:repo/compare/51df9afd5e49c88e5dcf0fc80434aa9cefab47d0...bf3cfc50be5911abdd4c5dc550e9fe8a5bc0c164` | 1 |  |  |  |
| 51563650348 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 51563650348 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 3 |  |  |  |
| 51563650348 | Atomaton Validate PR / validate | `pr view` | 3 |  |  |  |
| 51563650348 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 51563650348 | Atomaton Validate PR / validate | `api repos/:repo/commits/bf3cfc50be5911abdd4c5dc550e9fe8a5bc0c164/check-runs` | 2 |  |  |  |
| 51563650348 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51563650348 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51563650348 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51563650348 | Atomaton Validate PR / validate | `api repos/:repo/commits/bf3cfc50be5911abdd4c5dc550e9fe8a5bc0c164/statuses` | 1 |  |  |  |
| 51563650348 | Atomaton Validate PR / validate | `api repos/:repo/compare/51df9afd5e49c88e5dcf0fc80434aa9cefab47d0...bf3cfc50be5911abdd4c5dc550e9fe8a5bc0c164` | 1 |  |  |  |
| 51563650348 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51563650348 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51563650348 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 51563650348 | Atomaton Validate PR / auto-merge | `pr view` | 3 |  |  |  |
| 51563650348 | Atomaton Validate PR / auto-merge | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51563650348 | Atomaton Validate PR / auto-merge | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51563650348 | Atomaton Validate PR / auto-merge | `api repos/:repo/commits/bf3cfc50be5911abdd4c5dc550e9fe8a5bc0c164/check-runs` | 1 |  |  |  |
| 51563650348 | Atomaton Validate PR / auto-merge | `api repos/:repo/commits/bf3cfc50be5911abdd4c5dc550e9fe8a5bc0c164/statuses` | 1 |  |  |  |
| 51563650348 | Atomaton Validate PR / auto-merge | `api repos/:repo/compare/main...bf3cfc50be5911abdd4c5dc550e9fe8a5bc0c164` | 1 |  |  |  |
| 51563650348 | Atomaton Validate PR / auto-merge | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51563650348 | Atomaton Validate PR / auto-merge | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51563650348 | Atomaton Validate PR / auto-merge | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51563650348 | Atomaton Validate PR / auto-merge | `pr merge` | 1 |  |  |  |
| **51563942841#1** |  |  | 7 | 0 |  |  |
| 51563942841 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 51563942841 | Atomaton Check / signal-validation | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51563942841 | Atomaton Check / signal-validation | `api repos/:repo/commits/ac629945bedcb36b70f6f690dc52e07237abd2e8/check-runs` | 1 |  |  |  |
| 51563942841 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51563942841 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 51563942841 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 51563942841 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **51564422023#1** |  |  | 7 | 0 |  |  |
| 51564422023 | Atomaton PR Closed / stop-run | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51564422023 | Atomaton PR Closed / reinvoke-origin-agent | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51564422023 | Atomaton PR Closed / reinvoke-origin-agent | `pr view` | 1 |  |  |  |
| 51564422023 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/commits/bf3cfc50be5911abdd4c5dc550e9fe8a5bc0c164/check-runs` | 1 |  |  |  |
| 51564422023 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51564422023 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51564422023 | Atomaton PR Closed / strip-turn-labels | `pr view` | 1 |  |  |  |
| **51564422095#1** |  |  | 1 | 0 |  |  |
| 51564422095 | Atomaton Deploy Entry / hand-off | `workflow run` | 1 |  |  |  |
| **51564452304#1** |  |  | 23 | 3 |  |  |
| 51564452304 | Atomaton Validate PR / machinery | `api repos/:repo/compare/51df9afd5e49c88e5dcf0fc80434aa9cefab47d0...ac629945bedcb36b70f6f690dc52e07237abd2e8` | 1 |  |  |  |
| 51564452304 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 51564452304 | Atomaton Validate PR / validate | `pr view` | 4 |  |  |  |
| 51564452304 | Atomaton Validate PR / validate | `api repos/:repo/commits/ac629945bedcb36b70f6f690dc52e07237abd2e8/check-runs` | 3 |  |  |  |
| 51564452304 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 51564452304 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 51564452304 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 2 |  |  |  |
| 51564452304 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51564452304 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51564452304 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51564452304 | Atomaton Validate PR / validate | `api repos/:repo/compare/51df9afd5e49c88e5dcf0fc80434aa9cefab47d0...ac629945bedcb36b70f6f690dc52e07237abd2e8` | 1 |  |  |  |
| 51564452304 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 51564452304 | Atomaton Validate PR / validate | `label create` | 1 |  |  |  |
| 51564452304 | Atomaton Validate PR / validate | `release download` | 1 |  |  |  |
| **51564539851#1** |  |  | 4 | 0 |  |  |
| 51564539851 | Atomaton Deploy / plan-deploy | `api repos/:repo/compare/51df9afd5e49c88e5dcf0fc80434aa9cefab47d0...defe43be23067f59a95fe8a0b4ef34a7f58191d7` | 1 |  |  |  |
| 51564539851 | Atomaton Deploy / plan-deploy | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| 51564539851 | Atomaton Deploy / plan-deploy | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51564539851 | Atomaton Deploy / dispatch-new-tags | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| **51564689516#1** |  |  | 0 | 0 |  |  |
| **51564694472#1** |  |  | 5 | 0 |  |  |
| 51564694472 | Atomaton PR Entry / hand-off | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51564694472 | Atomaton PR Entry / hand-off | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51564694472 | Atomaton PR Entry / hand-off | `pr view` | 1 |  |  |  |
| 51564694472 | Atomaton PR Entry / hand-off | `run list` | 1 |  |  |  |
| 51564694472 | Atomaton PR Entry / hand-off | `workflow run` | 1 |  |  |  |
| **51564738855#1** |  |  | 14 | 1 |  |  |
| 51564738855 | Atomaton Validate PR / machinery | `api repos/:repo/compare/51df9afd5e49c88e5dcf0fc80434aa9cefab47d0...d1c01e8e0d84d0c3a8e46e6a6efd4cff4b62f5d6` | 1 |  |  |  |
| 51564738855 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 51564738855 | Atomaton Validate PR / validate | `api repos/:repo/commits/d1c01e8e0d84d0c3a8e46e6a6efd4cff4b62f5d6/check-runs` | 2 |  |  |  |
| 51564738855 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51564738855 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51564738855 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51564738855 | Atomaton Validate PR / validate | `api repos/:repo/compare/51df9afd5e49c88e5dcf0fc80434aa9cefab47d0...d1c01e8e0d84d0c3a8e46e6a6efd4cff4b62f5d6` | 1 |  |  |  |
| 51564738855 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51564738855 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| 51564738855 | Atomaton Validate PR / validate | `release download` | 1 |  |  |  |
| 51564738855 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51564738855 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51564945867#1** |  |  | 7 | 0 |  |  |
| 51564945867 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 51564945867 | Atomaton Check / signal-validation | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51564945867 | Atomaton Check / signal-validation | `api repos/:repo/commits/d1c01e8e0d84d0c3a8e46e6a6efd4cff4b62f5d6/check-runs` | 1 |  |  |  |
| 51564945867 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51564945867 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 51564945867 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 51564945867 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **51565469541#1** |  |  | 20 | 3 |  |  |
| 51565469541 | Atomaton Validate PR / machinery | `api repos/:repo/compare/51df9afd5e49c88e5dcf0fc80434aa9cefab47d0...d1c01e8e0d84d0c3a8e46e6a6efd4cff4b62f5d6` | 1 |  |  |  |
| 51565469541 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 51565469541 | Atomaton Validate PR / validate | `pr view` | 4 |  |  |  |
| 51565469541 | Atomaton Validate PR / validate | `api repos/:repo/commits/d1c01e8e0d84d0c3a8e46e6a6efd4cff4b62f5d6/check-runs` | 3 |  |  |  |
| 51565469541 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51565469541 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 51565469541 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 2 |  |  |  |
| 51565469541 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51565469541 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51565469541 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51565469541 | Atomaton Validate PR / validate | `api repos/:repo/compare/51df9afd5e49c88e5dcf0fc80434aa9cefab47d0...d1c01e8e0d84d0c3a8e46e6a6efd4cff4b62f5d6` | 1 |  |  |  |
| 51565469541 | Atomaton Validate PR / validate | `release download` | 1 |  |  |  |
| **51566519331#1** |  |  | 80 | 4 | 52 | 4 |
| 51566519331 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 51566519331 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 51566519331 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 4 |  |  |  |
| 51566519331 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 51566519331 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 51566519331 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 51566519331 | Atomaton Patrol / patrol | `pr view` | 3 |  |  |  |
| 51566519331 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 2 |  |  |  |
| 51566519331 | Atomaton Patrol / patrol | `api repos/:repo/commits/d1c01e8e0d84d0c3a8e46e6a6efd4cff4b62f5d6/check-runs` | 2 |  |  |  |
| 51566519331 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 51566519331 | Atomaton Patrol / patrol | `api graphql` | 1 |  |  |  |
| 51566519331 | Atomaton Patrol / patrol | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51566519331 | Atomaton Patrol / patrol | `api repos/:repo/compare/main...d1c01e8e0d84d0c3a8e46e6a6efd4cff4b62f5d6` | 1 |  |  |  |
| 51566519331 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |  |  |  |
| 51566519331 | Atomaton Patrol / patrol | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51566519331 | Atomaton Patrol / patrol | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51566519331 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| 51566519331 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 39 |  |  |  |
| 51566519331 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 51566519331 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 51566519331 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| **51567335471#1** |  |  | 13 | 1 |  |  |
| 51567335471 | Atomaton Manual Comment / parse | `run list` | 5 |  |  |  |
| 51567335471 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 51567335471 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51567335471 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51567335471 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 51567335471 | Atomaton Manual Comment / parse | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51567335471 | Atomaton Manual Comment / parse | `pr view` | 1 |  |  |  |
| 51567335471 | Atomaton Manual Comment / parse | `workflow run` | 1 |  |  |  |
| **51567400838#1** |  |  | 18 | 6 |  |  |
| 51567400838 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 5 |  |  |  |
| 51567400838 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 51567400838 | Atomaton Validate PR / validate | `pr view` | 3 |  |  |  |
| 51567400838 | Atomaton Validate PR / validate | `api repos/:repo/commits/d1c01e8e0d84d0c3a8e46e6a6efd4cff4b62f5d6/check-runs` | 2 |  |  |  |
| 51567400838 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51567400838 | Atomaton Validate PR / validate | `api repos/:repo/compare/51df9afd5e49c88e5dcf0fc80434aa9cefab47d0...d1c01e8e0d84d0c3a8e46e6a6efd4cff4b62f5d6` | 1 |  |  |  |
| 51567400838 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51567400838 | Atomaton Validate PR / validate | `release download` | 1 |  |  |  |
| 51567400838 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
