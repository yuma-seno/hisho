# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-22.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 432 | 0% | 16 | 449 | 3 | 4.0 |
| Last 30 days | 1,409 | 1.3% | 58 | 6,191 | 6 | 8.0 |
| Last year | 1,409 | 1.3% | 58 | 6,191 | 6 | 8.0 |
| All time | 1,409 | 1.3% | 58 | 6,191 | 6 | 8.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,390 |
| `failed` | 16 |
| `stopped` | 2 |
| `context_limit` | 1 |

## Last 7 days

127 sessions.

**Ran to an end without a report:** 27 of 127 sessions whose last run the core recorded as `completed` — 21.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**64,564,810 tokens** over 296 runs that reported them, **99.4% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**90.3% of that prompt was served from cache**, over the 293 of 296 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 114,775 | 458,047 | 1,862,393 | 2,172,922 | 64,564,810 |
| messages per session | 32 | 86 | 251 | 353 | 5,884 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 51 | 40.2% |
| `engineer` | 34 | 26.8% |
| `atomaton` | 32 | 25.2% |
| `architect` | 9 | 7.1% |
| `designer` | 1 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 608 | 31 | 41 | 5.1% |
| `read` | 256 | 4 | 4 | 1.6% |
| `grep` | 240 | 17 | 0 | 7.1% |
| `edit` | 143 | 14 | 0 | 9.8% |
| `create_pr` | 81 | 25 | 0 | 30.9% |
| `check_merge_readiness` | 75 | 0 | 1 | 0% |
| `commit_and_push` | 64 | 1 | 0 | 1.6% |
| `request_close_issue` | 49 | 2 | 0 | 4.1% |
| `merge_pr` | 46 | 0 | 0 | 0% |
| `get_issue` | 44 | 1 | 0 | 2.3% |
| `create_sub_issue` | 34 | 3 | 0 | 8.8% |
| `load_skill` | 30 | 0 | 0 | 0% |
| `get_pr` | 28 | 0 | 0 | 0% |
| `glob` | 24 | 0 | 0 | 0% |
| `launch_sub_agent` | 21 | 3 | 0 | 14.3% |
| `write` | 20 | 1 | 0 | 5% |
| `get_job_log` | 17 | 0 | 0 | 0% |
| `list` | 16 | 0 | 0 | 0% |
| `search_code` | 16 | 0 | 0 | 0% |
| `get_pr_diff` | 15 | 0 | 0 | 0% |
| `get_issue_comments` | 14 | 0 | 0 | 0% |
| `get_branch` | 13 | 1 | 0 | 7.7% |
| `merge_base_into_branch` | 13 | 2 | 1 | 15.4% |
| `search_issues` | 12 | 0 | 0 | 0% |
| `get_workflow_run` | 10 | 0 | 0 | 0% |
| `get_check_runs` | 8 | 0 | 0 | 0% |
| `list_prs` | 8 | 0 | 0 | 0% |
| `delegate_readonly` | 7 | 0 | 0 | 0% |
| `list_workflow_runs` | 7 | 0 | 0 | 0% |
| `delegate_readonly_large` | 6 | 0 | 0 | 0% |
| `sync_branch` | 6 | 4 | 0 | 66.7% |
| `delegate` | 5 | 0 | 0 | 0% |
| `fetch` | 5 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `update_pr` | 3 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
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
| `other` | 480 | 78.9% |
| `edit` | 104 | 17.1% |
| `open` | 15 | 2.5% |
| `search` | 8 | 1.3% |
| `verify` | 1 | 0.2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 20 | 66.7% |
| `testing` | 5 | 16.7% |
| `object-design` | 3 | 10% |
| `screenshot` | 1 | 3.3% |
| `vector-design` | 1 | 3.3% |

## Last 30 days

526 sessions.

**Ran to an end without a report:** 137 of 520 sessions whose last run the core recorded as `completed` — 26.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**814,267,592 tokens** over 751 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the 748 of 751 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 422,483 | 2,602,771 | 10,378,917 | 27,016,300 | 814,267,592 |
| messages per session | 77 | 210 | 350 | 1,458 | 53,401 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 190 | 36.1% |
| `engineer` | 161 | 30.6% |
| `atomaton` | 156 | 29.7% |
| `architect` | 14 | 2.7% |
| `designer` | 5 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,788 | 335 | 207 | 3.1% |
| `read` | 4,722 | 46 | 5 | 1% |
| `grep` | 2,811 | 36 | 1 | 1.3% |
| `edit` | 1,924 | 48 | 0 | 2.5% |
| `fetch` | 453 | 35 | 0 | 7.7% |
| `get_issue_comments` | 398 | 1 | 1 | 0.3% |
| `check_merge_readiness` | 372 | 1 | 1 | 0.3% |
| `commit_and_push` | 366 | 27 | 0 | 7.4% |
| `get_pr` | 363 | 2 | 0 | 0.6% |
| `get_check_runs` | 356 | 7 | 0 | 2% |
| `get_issue` | 331 | 1 | 0 | 0.3% |
| `list` | 284 | 1 | 0 | 0.4% |
| `write` | 281 | 14 | 0 | 5% |
| `create_pr` | 277 | 37 | 0 | 13.4% |
| `load_skill` | 268 | 0 | 0 | 0% |
| `get_branch` | 196 | 1 | 0 | 0.5% |
| `get_pr_diff` | 192 | 1 | 0 | 0.5% |
| `merge_pr` | 191 | 1 | 0 | 0.5% |
| `request_close_issue` | 186 | 8 | 0 | 4.3% |
| `glob` | 179 | 0 | 0 | 0% |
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
| `japanese` | 224 | 83.6% |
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

526 sessions.

**Ran to an end without a report:** 137 of 520 sessions whose last run the core recorded as `completed` — 26.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**814,267,592 tokens** over 751 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the 748 of 751 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 422,483 | 2,602,771 | 10,378,917 | 27,016,300 | 814,267,592 |
| messages per session | 77 | 210 | 350 | 1,458 | 53,401 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 190 | 36.1% |
| `engineer` | 161 | 30.6% |
| `atomaton` | 156 | 29.7% |
| `architect` | 14 | 2.7% |
| `designer` | 5 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,788 | 335 | 207 | 3.1% |
| `read` | 4,722 | 46 | 5 | 1% |
| `grep` | 2,811 | 36 | 1 | 1.3% |
| `edit` | 1,924 | 48 | 0 | 2.5% |
| `fetch` | 453 | 35 | 0 | 7.7% |
| `get_issue_comments` | 398 | 1 | 1 | 0.3% |
| `check_merge_readiness` | 372 | 1 | 1 | 0.3% |
| `commit_and_push` | 366 | 27 | 0 | 7.4% |
| `get_pr` | 363 | 2 | 0 | 0.6% |
| `get_check_runs` | 356 | 7 | 0 | 2% |
| `get_issue` | 331 | 1 | 0 | 0.3% |
| `list` | 284 | 1 | 0 | 0.4% |
| `write` | 281 | 14 | 0 | 5% |
| `create_pr` | 277 | 37 | 0 | 13.4% |
| `load_skill` | 268 | 0 | 0 | 0% |
| `get_branch` | 196 | 1 | 0 | 0.5% |
| `get_pr_diff` | 192 | 1 | 0 | 0.5% |
| `merge_pr` | 191 | 1 | 0 | 0.5% |
| `request_close_issue` | 186 | 8 | 0 | 4.3% |
| `glob` | 179 | 0 | 0 | 0% |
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
| `japanese` | 224 | 83.6% |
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

547 sessions.

**Ran to an end without a report:** 137 of 520 sessions whose last run the core recorded as `completed` — 26.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 21 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**814,267,592 tokens** over 751 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the 748 of 751 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 422,483 | 2,602,771 | 10,378,917 | 27,016,300 | 814,267,592 |
| messages per session | 74 | 207 | 350 | 1,458 | 53,522 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 191 | 34.9% |
| `engineer` | 177 | 32.4% |
| `atomaton` | 157 | 28.7% |
| `architect` | 14 | 2.6% |
| `designer` | 6 | 1.1% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,788 | 335 | 207 | 3.1% |
| `read` | 4,722 | 46 | 5 | 1% |
| `grep` | 2,811 | 36 | 1 | 1.3% |
| `edit` | 1,924 | 48 | 0 | 2.5% |
| `fetch` | 453 | 35 | 0 | 7.7% |
| `get_issue_comments` | 398 | 1 | 1 | 0.3% |
| `check_merge_readiness` | 372 | 1 | 1 | 0.3% |
| `commit_and_push` | 366 | 27 | 0 | 7.4% |
| `get_pr` | 363 | 2 | 0 | 0.6% |
| `get_check_runs` | 356 | 7 | 0 | 2% |
| `get_issue` | 331 | 1 | 0 | 0.3% |
| `list` | 284 | 1 | 0 | 0.4% |
| `write` | 281 | 14 | 0 | 5% |
| `create_pr` | 277 | 37 | 0 | 13.4% |
| `load_skill` | 268 | 0 | 0 | 0% |
| `get_branch` | 196 | 1 | 0 | 0.5% |
| `get_pr_diff` | 192 | 1 | 0 | 0.5% |
| `merge_pr` | 191 | 1 | 0 | 0.5% |
| `request_close_issue` | 186 | 8 | 0 | 4.3% |
| `glob` | 179 | 0 | 0 | 0% |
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
| `japanese` | 224 | 83.6% |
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
| **Atomaton Runner** | (all) | 1637 |
| Atomaton Runner | `api repos/:repo/actions/artifacts/:n/zip` | 841 |
| Atomaton Runner | `api graphql` | 244 |
| Atomaton Runner | `api repos/:repo/issues/:n/comments` | 105 |
| Atomaton Runner | `api repos/:repo/issues/:n` | 97 |
| Atomaton Runner | `run list` | 75 |
| Atomaton Runner | `pr view` | 55 |
| Atomaton Runner | `api repos/:repo/rules/branches/main` | 25 |
| Atomaton Runner | `api repos/:repo/issues/comments/:n` | 17 |
| Atomaton Runner | `api repos/:repo/pulls/:n/files` | 15 |
| Atomaton Runner | `api rate_limit` | 12 |
| Atomaton Runner | `api repos/:repo/actions/artifacts` | 12 |
| Atomaton Runner | `api repos/:repo/pulls/:n` | 12 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels` | 11 |
| Atomaton Runner | `label create` | 11 |
| Atomaton Runner | `api repos/:repo/actions/runs` | 10 |
| Atomaton Runner | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 10 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n` | 9 |
| Atomaton Runner | `api repos/:repo/commits/320b99cbddbcbbac45fc6e74ce20866ac0ad697a/check-runs` | 9 |
| Atomaton Runner | `api repos/:repo/collaborators` | 6 |
| Atomaton Runner | `api repos/:repo/commits/5cd8890ac7edb6d5e6cbbd6c9ef8c31ee4b1da70/check-runs` | 6 |
| Atomaton Runner | `api repos/:repo/issues/comments` | 6 |
| Atomaton Runner | `api repos/:repo/pulls/:n/comments` | 6 |
| Atomaton Runner | `api repos/:repo/pulls/:n/reviews` | 6 |
| Atomaton Runner | `workflow run` | 6 |
| Atomaton Runner | `pr list` | 5 |
| Atomaton Runner | `api repos/:repo/commits/f2ac32a8d861d8c4b3836f67a5e103164eda7c17/check-runs` | 4 |
| Atomaton Runner | `api repos/:repo/compare/main...320b99cbddbcbbac45fc6e74ce20866ac0ad697a` | 4 |
| Atomaton Runner | `api repos/:repo/commits/8765ba5fbd43df507eec10e5e5764129dd44678e/check-runs` | 3 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n/jobs` | 2 |
| Atomaton Runner | `api repos/:repo/commits/8a33aa15e61e19166bcf7dd796fee8612a9b4821/check-runs` | 2 |
| Atomaton Runner | `api repos/:repo/compare/main...5cd8890ac7edb6d5e6cbbd6c9ef8c31ee4b1da70` | 2 |
| Atomaton Runner | `api repos/:repo/compare/main...f2ac32a8d861d8c4b3836f67a5e103164eda7c17` | 2 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 2 |
| Atomaton Runner | `api repos/:repo/commits/3877cc041537d08264d963f7bea870aabe9cda0e/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/compare/main...8765ba5fbd43df507eec10e5e5764129dd44678e` | 1 |
| Atomaton Runner | `api repos/:repo/compare/main...8a33aa15e61e19166bcf7dd796fee8612a9b4821` | 1 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-477` | 1 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |
| **Atomaton Validate PR** | (all) | 204 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/comments` | 38 |
| Atomaton Validate PR | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 35 |
| Atomaton Validate PR | `api repos/:repo/issues/:n` | 29 |
| Atomaton Validate PR | `pr view` | 20 |
| Atomaton Validate PR | `run list` | 16 |
| Atomaton Validate PR | `api graphql` | 15 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/main` | 12 |
| Atomaton Validate PR | `api repos/:repo/commits/320b99cbddbcbbac45fc6e74ce20866ac0ad697a/check-runs` | 5 |
| Atomaton Validate PR | `workflow run` | 5 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/f2ac32a8d861d8c4b3836f67a5e103164eda7c17/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/labels` | 4 |
| Atomaton Validate PR | `label create` | 4 |
| Atomaton Validate PR | `api repos/:repo/check-runs` | 3 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 3 |
| Atomaton Validate PR | `api repos/:repo/issues/comments/:n` | 2 |
| Atomaton Validate PR | `workflow view` | 2 |
| Atomaton Validate PR | `api repos/:repo/commits/3877cc041537d08264d963f7bea870aabe9cda0e/check-runs` | 1 |
| Atomaton Validate PR | `api repos/:repo/commits/5cd8890ac7edb6d5e6cbbd6c9ef8c31ee4b1da70/check-runs` | 1 |
| Atomaton Validate PR | `api repos/:repo/commits/8a33aa15e61e19166bcf7dd796fee8612a9b4821/check-runs` | 1 |
| **Atomaton Patrol** | (all) | 124 |
| Atomaton Patrol | `api repos/:repo/issues/:n/comments` | 36 |
| Atomaton Patrol | `api graphql` | 16 |
| Atomaton Patrol | `api repos/:repo/issues` | 8 |
| Atomaton Patrol | `api repos/:repo/issues/:n` | 8 |
| Atomaton Patrol | `pr view` | 8 |
| Atomaton Patrol | `run list` | 8 |
| Atomaton Patrol | `api rate_limit` | 6 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 6 |
| Atomaton Patrol | `api repos/:repo/actions/runs/:n` | 4 |
| Atomaton Patrol | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 4 |
| Atomaton Patrol | `api repos/:repo/pulls/:n/files` | 4 |
| Atomaton Patrol | `api repos/:repo/rules/branches/main` | 4 |
| Atomaton Patrol | `issue list` | 4 |
| Atomaton Patrol | `api repos/:repo/commits/320b99cbddbcbbac45fc6e74ce20866ac0ad697a/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/3877cc041537d08264d963f7bea870aabe9cda0e/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/5cd8890ac7edb6d5e6cbbd6c9ef8c31ee4b1da70/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/f2ac32a8d861d8c4b3836f67a5e103164eda7c17/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/compare/main...320b99cbddbcbbac45fc6e74ce20866ac0ad697a` | 1 |
| Atomaton Patrol | `api repos/:repo/compare/main...3877cc041537d08264d963f7bea870aabe9cda0e` | 1 |
| Atomaton Patrol | `api repos/:repo/compare/main...5cd8890ac7edb6d5e6cbbd6c9ef8c31ee4b1da70` | 1 |
| Atomaton Patrol | `api repos/:repo/compare/main...f2ac32a8d861d8c4b3836f67a5e103164eda7c17` | 1 |
| **Atomaton Run Watch** | (all) | 91 |
| Atomaton Run Watch | `run list` | 28 |
| Atomaton Run Watch | `api repos/:repo/issues/:n` | 16 |
| Atomaton Run Watch | `api repos/:repo/issues/:n/comments` | 11 |
| Atomaton Run Watch | `api graphql` | 10 |
| Atomaton Run Watch | `api rate_limit` | 8 |
| Atomaton Run Watch | `api repos/:repo/issues/:n/labels` | 3 |
| Atomaton Run Watch | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 3 |
| Atomaton Run Watch | `api repos/:repo/rules/branches/main` | 3 |
| Atomaton Run Watch | `label create` | 3 |
| Atomaton Run Watch | `pr view` | 3 |
| Atomaton Run Watch | `api repos/:repo/commits/320b99cbddbcbbac45fc6e74ce20866ac0ad697a/check-runs` | 1 |
| Atomaton Run Watch | `api repos/:repo/commits/3877cc041537d08264d963f7bea870aabe9cda0e/check-runs` | 1 |
| Atomaton Run Watch | `api repos/:repo/commits/5cd8890ac7edb6d5e6cbbd6c9ef8c31ee4b1da70/check-runs` | 1 |
| **Atomaton Manual Comment** | (all) | 52 |
| Atomaton Manual Comment | `run list` | 15 |
| Atomaton Manual Comment | `api repos/:repo/issues/comments/:n` | 12 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/comments` | 7 |
| Atomaton Manual Comment | `api repos/:repo/collaborators/yuma-seno/permission` | 4 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n` | 3 |
| Atomaton Manual Comment | `api repos/:repo/pulls/:n/files` | 3 |
| Atomaton Manual Comment | `pr view` | 3 |
| Atomaton Manual Comment | `workflow run` | 3 |
| Atomaton Manual Comment | `api repos/:repo/actions/runs/:n/jobs` | 2 |
| **Atomaton Sub-Issue Closed** | (all) | 38 |
| Atomaton Sub-Issue Closed | `api graphql` | 20 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n/comments` | 9 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n` | 4 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues` | 2 |
| Atomaton Sub-Issue Closed | `api repos/:repo/git/matching-refs/heads/atomaton/issue-477` | 1 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |
| Atomaton Sub-Issue Closed | `pr list` | 1 |
| **Atomaton PR Closed** | (all) | 26 |
| Atomaton PR Closed | `api repos/:repo/issues/:n/comments` | 7 |
| Atomaton PR Closed | `api repos/:repo/issues/:n` | 6 |
| Atomaton PR Closed | `pr view` | 4 |
| Atomaton PR Closed | `api graphql` | 2 |
| Atomaton PR Closed | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 2 |
| Atomaton PR Closed | `api repos/:repo/rules/branches/main` | 2 |
| Atomaton PR Closed | `api repos/:repo/commits/8a33aa15e61e19166bcf7dd796fee8612a9b4821/check-runs` | 1 |
| Atomaton PR Closed | `api repos/:repo/commits/f2ac32a8d861d8c4b3836f67a5e103164eda7c17/check-runs` | 1 |
| Atomaton PR Closed | `workflow run` | 1 |
| **Atomaton Deploy** | (all) | 8 |
| Atomaton Deploy | `api repos/:repo/git/matching-refs/tags` | 4 |
| Atomaton Deploy | `api repos/:repo/rules/branches/main` | 2 |
| Atomaton Deploy | `api repos/:repo/compare/736ca52e88bc151733ba8f658601d86451ce5bad...b23ad0efd73a11ac708436973094fc94f8eededc` | 1 |
| Atomaton Deploy | `api repos/:repo/compare/b23ad0efd73a11ac708436973094fc94f8eededc...295b222d3695dc56c937d65e32a9e6542702dc7a` | 1 |
| **Atomaton Check** | (all) | 5 |
| Atomaton Check | `api repos/:repo/releases/latest` | 3 |
| Atomaton Check | `api repos/:repo/issues/:n/comments` | 2 |
| **Atomaton PR Entry** | (all) | 4 |
| Atomaton PR Entry | `api repos/:repo/pulls/:n/files` | 1 |
| Atomaton PR Entry | `pr view` | 1 |
| Atomaton PR Entry | `run list` | 1 |
| Atomaton PR Entry | `workflow run` | 1 |
| **Atomaton Deploy Entry** | (all) | 2 |
| Atomaton Deploy Entry | `workflow run` | 2 |
| **Atomaton New Release** | (all) | 2 |
| Atomaton New Release | `api repos/:repo/releases/latest` | 1 |
| Atomaton New Release | `issue list` | 1 |

Total: 2193 calls.

### By hour

| hour (UTC) | runs | calls | by workflow |
| --- | --- | --- | --- |
| 2026-12-22 11:00 | 3 | 28 | Atomaton Patrol: 26, Atomaton New Release: 2 |
| 2026-12-22 12:00 | 11 | 478 | Atomaton Patrol: 26, Atomaton Validate PR: 211, Atomaton PR Closed: 8, Atomaton Deploy: 4, Atomaton Check: 1, Atomaton Deploy Entry: 1, Atomaton Update: 218, Atomaton PR Entry: 6, Atomaton New Release: 3 |
| 2026-12-22 13:00 | 3 | 28 | Atomaton New Release: 2, Atomaton Patrol: 26 |
| 2026-12-22 14:00 | 23 | 1546 | Atomaton Check: 8, Atomaton Validate PR: 154, Atomaton Runner: 959, Atomaton Patrol: 72, Atomaton Deploy Entry: 0, Atomaton Entry: 155, Atomaton Manual Comment: 148, Atomaton Run Watch: 48, Atomaton New Release: 2 |
| 2026-12-22 15:00 | 39 | 1790 | Atomaton Validate PR: 242, Atomaton Run Watch: 76, Atomaton Runner: 1273, Atomaton Check: 7, Atomaton Manual Comment: 39, Atomaton PR Closed: 9, Atomaton Deploy: 4, Atomaton Patrol: 124, Atomaton Deploy Entry: 1, Atomaton PR Entry: 13, Atomaton New Release: 2 |
| 2026-12-22 16:00 | 15 | 778 | Atomaton Check: 0, Atomaton Validate PR: 17, Atomaton Sub-Issue Closed: 38, Atomaton Runner: 576, Atomaton PR Closed: 17, Atomaton Run Watch: 41, Atomaton Deploy Entry: 1, Atomaton Deploy: 4, Atomaton Manual Comment: 20, Atomaton New Release: 2, Atomaton Patrol: 62 |

### By run (latest 20)

| run | workflow / job | endpoint | calls | core.used Δ |
| --- | --- | --- | --- | --- |
| **51078727271#1** |  |  | 23 | 8 |
| 51078727271 | Atomaton Run Watch / watch | `run list` | 8 |  |
| 51078727271 | Atomaton Run Watch / watch | `api graphql` | 4 |  |
| 51078727271 | Atomaton Run Watch / watch | `api repos/:repo/issues/:n` | 4 |  |
| 51078727271 | Atomaton Run Watch / watch | `api repos/:repo/issues/:n/comments` | 3 |  |
| 51078727271 | Atomaton Run Watch / watch | `api rate_limit` | 2 |  |
| 51078727271 | Atomaton Run Watch / watch | `api repos/:repo/issues/:n/labels` | 1 |  |
| 51078727271 | Atomaton Run Watch / watch | `label create` | 1 |  |
| **51078617207#1** |  |  | 2 |  |
| 51078617207 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |
| 51078617207 | Atomaton New Release / notify | `issue list` | 1 |  |
| **51066036693#1** |  |  | 2 |  |
| 51066036693 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |
| 51066036693 | Atomaton New Release / notify | `issue list` | 1 |  |
| **51070435628#1** |  |  | 13 | 0 |
| 51070435628 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |
| 51070435628 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |
| 51070435628 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 3 |  |
| 51070435628 | Atomaton Patrol / patrol | `issue list` | 2 |  |
| 51070435628 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |
| **51064401266#1** |  |  | 13 | 0 |
| 51064401266 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |
| 51064401266 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |
| 51064401266 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 3 |  |
| 51064401266 | Atomaton Patrol / patrol | `issue list` | 2 |  |
| 51064401266 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |
| **51058736086#1** |  |  | 13 | 0 |
| 51058736086 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |
| 51058736086 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |
| 51058736086 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 3 |  |
| 51058736086 | Atomaton Patrol / patrol | `issue list` | 2 |  |
| 51058736086 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |
| **51055586925#1** |  |  | 211 |  |
| 51055586925 | Atomaton Validate PR / validate | `release download` | 178 |  |
| 51055586925 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 8 |  |
| 51055586925 | Atomaton Validate PR / validate | `pr view` | 4 |  |
| 51055586925 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 3 |  |
| 51055586925 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 3 |  |
| 51055586925 | Atomaton Validate PR / validate | `api repos/:repo/commits/dded0410f525d9ebc0f5093887e479497b87076c/check-runs` | 2 |  |
| 51055586925 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 2 |  |
| 51055586925 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |
| 51055586925 | Atomaton Validate PR / validate | `api repos/:repo/compare/fc9a7326dc0f81685ec9c389ee7c5068bd7ce5a7...dded0410f525d9ebc0f5093887e479497b87076c` | 1 |  |
| 51055586925 | Atomaton Validate PR / validate | `api repos/:repo/releases` | 1 |  |
| 51055586925 | Atomaton Validate PR / validate | `issue comment` | 1 |  |
| 51055586925 | Atomaton Validate PR / validate | `issue list` | 1 |  |
| 51055586925 | Atomaton Validate PR / validate | `workflow run` | 1 |  |
| 51055586925 | Atomaton Validate PR / validate | `workflow view` | 1 |  |
| 51055586925 | Atomaton Validate PR / machinery | `release download` | 2 |  |
| 51055586925 | Atomaton Validate PR / machinery | `api repos/:repo/compare/fc9a7326dc0f81685ec9c389ee7c5068bd7ce5a7...dded0410f525d9ebc0f5093887e479497b87076c` | 1 |  |
| 51055586925 | Atomaton Validate PR / machinery | `pr view` | 1 |  |
| **51056243566#1** |  |  | 8 |  |
| 51056243566 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/issues/:n` | 2 |  |
| 51056243566 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/commits/dded0410f525d9ebc0f5093887e479497b87076c/check-runs` | 1 |  |
| 51056243566 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/rules/branches/main` | 1 |  |
| 51056243566 | Atomaton PR Closed / strip-turn-labels | `pr view` | 1 |  |
| 51056243566 | Atomaton PR Closed / stop-run | `api repos/:repo/issues/:n/comments` | 1 |  |
| 51056243566 | Atomaton PR Closed / reinvoke-origin-agent | `api repos/:repo/issues/:n/comments` | 1 |  |
| 51056243566 | Atomaton PR Closed / reinvoke-origin-agent | `pr view` | 1 |  |
| **51056294222#1** |  |  | 4 |  |
| 51056294222 | Atomaton Deploy / plan-deploy | `api repos/:repo/compare/fc9a7326dc0f81685ec9c389ee7c5068bd7ce5a7...736ca52e88bc151733ba8f658601d86451ce5bad` | 1 |  |
| 51056294222 | Atomaton Deploy / plan-deploy | `api repos/:repo/git/matching-refs/tags` | 1 |  |
| 51056294222 | Atomaton Deploy / plan-deploy | `api repos/:repo/rules/branches/main` | 1 |  |
| 51056294222 | Atomaton Deploy / dispatch-new-tags | `api repos/:repo/git/matching-refs/tags` | 1 |  |
| **51055900386#1** |  |  | 1 |  |
| 51055900386 | Atomaton Check / checks-w1 | `api repos/:repo/releases/latest` | 1 |  |
| **51056242534#1** |  |  | 1 |  |
| 51056242534 | Atomaton Deploy Entry / hand-off | `workflow run` | 1 |  |
| **51055467641#1** |  |  | 0 |  |
| **51054965750#1** |  |  | 218 |  |
| 51054965750 | Atomaton Update / update | `release download` | 176 |  |
| 51054965750 | Atomaton Update / update | `pr view` | 24 |  |
| 51054965750 | Atomaton Update / update | `pr list` | 2 |  |
| 51054965750 | Atomaton Update / update | `api repos/:repo` | 1 |  |
| 51054965750 | Atomaton Update / update | `api repos/:repo/actions/runs` | 1 |  |
| 51054965750 | Atomaton Update / update | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |
| 51054965750 | Atomaton Update / update | `api repos/:repo/commits/dded0410f525d9ebc0f5093887e479497b87076c/check-runs` | 1 |  |
| 51054965750 | Atomaton Update / update | `api repos/:repo/compare/main...dded0410f525d9ebc0f5093887e479497b87076c` | 1 |  |
| 51054965750 | Atomaton Update / update | `api repos/:repo/contents/.github/workflows/atomaton-pr-entry.yml` | 1 |  |
| 51054965750 | Atomaton Update / update | `api repos/:repo/issues/:n/comments` | 1 |  |
| 51054965750 | Atomaton Update / update | `api repos/:repo/pulls/:n/files` | 1 |  |
| 51054965750 | Atomaton Update / update | `api repos/:repo/releases` | 1 |  |
| 51054965750 | Atomaton Update / update | `api repos/:repo/releases/latest` | 1 |  |
| 51054965750 | Atomaton Update / update | `api repos/:repo/rules/branches/main` | 1 |  |
| 51054965750 | Atomaton Update / update | `api user` | 1 |  |
| 51054965750 | Atomaton Update / update | `issue list` | 1 |  |
| 51054965750 | Atomaton Update / update | `pr checks` | 1 |  |
| 51054965750 | Atomaton Update / update | `pr create` | 1 |  |
| 51054965750 | Atomaton Update / update | `pr merge` | 1 |  |
| **51055479097#1** |  |  | 6 |  |
| 51055479097 | Atomaton PR Entry / hand-off | `api repos/:repo/issues/:n/comments` | 1 |  |
| 51055479097 | Atomaton PR Entry / hand-off | `api repos/:repo/pulls/:n/files` | 1 |  |
| 51055479097 | Atomaton PR Entry / hand-off | `issue comment` | 1 |  |
| 51055479097 | Atomaton PR Entry / hand-off | `pr view` | 1 |  |
| 51055479097 | Atomaton PR Entry / hand-off | `run list` | 1 |  |
| 51055479097 | Atomaton PR Entry / hand-off | `workflow run` | 1 |  |
| **51054918739#1** |  |  | 3 |  |
| 51054918739 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |
| 51054918739 | Atomaton New Release / notify | `pr list` | 1 |  |
| 51054918739 | Atomaton New Release / notify | `workflow run` | 1 |  |
| **51052833178#1** |  |  | 13 | 0 |
| 51052833178 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |
| 51052833178 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |
| 51052833178 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 3 |  |
| 51052833178 | Atomaton Patrol / patrol | `issue list` | 2 |  |
| 51052833178 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |
| **51046673960#1** |  |  | 13 | 0 |
| 51046673960 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |
| 51046673960 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |
| 51046673960 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 3 |  |
| 51046673960 | Atomaton Patrol / patrol | `issue list` | 2 |  |
| 51046673960 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |
| **51042371556#1** |  |  | 2 |  |
| 51042371556 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |
| 51042371556 | Atomaton New Release / notify | `issue list` | 1 |  |
| **51041004617#1** |  |  | 13 | 0 |
| 51041004617 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |
| 51041004617 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |
| 51041004617 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 3 |  |
| 51041004617 | Atomaton Patrol / patrol | `issue list` | 2 |  |
| 51041004617 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |
| **51035002677#1** |  |  | 13 | 0 |
| 51035002677 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |
| 51035002677 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |
| 51035002677 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 3 |  |
| 51035002677 | Atomaton Patrol / patrol | `issue list` | 2 |  |
| 51035002677 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |
