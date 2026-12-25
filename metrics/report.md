# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-25.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 334 | 0% | 4 | 449 | 1 | 3.0 |
| Last 30 days | 1,414 | 1.3% | 58 | 6,191 | 6 | 8.0 |
| Last year | 1,414 | 1.3% | 58 | 6,191 | 6 | 8.0 |
| All time | 1,414 | 1.3% | 58 | 6,191 | 6 | 8.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,395 |
| `failed` | 16 |
| `stopped` | 2 |
| `context_limit` | 1 |

## Last 7 days

74 sessions.

**Ran to an end without a report:** 22 of 74 sessions whose last run the core recorded as `completed` — 29.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**51,776,883 tokens** over 252 runs that reported them, **99.5% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.2% of that prompt was served from cache**, over the 250 of 252 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 108,139 | 428,918 | 1,862,393 | 2,172,922 | 51,776,883 |
| messages per session | 38 | 111 | 353 | 353 | 4,101 |

| agent | sessions | share |
| --- | ---: | ---: |
| `atomaton` | 27 | 36.5% |
| `reviewer` | 27 | 36.5% |
| `engineer` | 15 | 20.3% |
| `architect` | 4 | 5.4% |
| `designer` | 1 | 1.4% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 352 | 15 | 23 | 4.3% |
| `grep` | 177 | 15 | 0 | 8.5% |
| `read` | 176 | 3 | 3 | 1.7% |
| `edit` | 116 | 5 | 0 | 4.3% |
| `check_merge_readiness` | 51 | 0 | 1 | 0% |
| `create_pr` | 41 | 13 | 0 | 31.7% |
| `commit_and_push` | 39 | 0 | 0 | 0% |
| `get_issue` | 39 | 1 | 0 | 2.6% |
| `request_close_issue` | 26 | 2 | 0 | 7.7% |
| `load_skill` | 24 | 0 | 0 | 0% |
| `merge_pr` | 24 | 0 | 0 | 0% |
| `get_pr` | 22 | 0 | 0 | 0% |
| `create_sub_issue` | 20 | 1 | 0 | 5% |
| `get_job_log` | 16 | 0 | 0 | 0% |
| `glob` | 14 | 0 | 0 | 0% |
| `get_pr_diff` | 13 | 0 | 0 | 0% |
| `read_public_thread` | 13 | 0 | 0 | 0% |
| `launch_sub_agent` | 12 | 2 | 0 | 16.7% |
| `get_issue_comments` | 11 | 0 | 0 | 0% |
| `write` | 11 | 1 | 0 | 9.1% |
| `merge_base_into_branch` | 10 | 0 | 1 | 0% |
| `get_workflow_run` | 9 | 0 | 0 | 0% |
| `search_code` | 9 | 0 | 0 | 0% |
| `get_branch` | 8 | 0 | 0 | 0% |
| `list` | 8 | 1 | 0 | 12.5% |
| `list_prs` | 8 | 0 | 0 | 0% |
| `search_public_issues` | 8 | 0 | 0 | 0% |
| `get_check_runs` | 7 | 0 | 0 | 0% |
| `list_workflow_runs` | 7 | 0 | 0 | 0% |
| `delegate` | 6 | 0 | 0 | 0% |
| `fetch` | 4 | 0 | 0 | 0% |
| `search_issues` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `delegate_readonly` | 2 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `sync_branch` | 2 | 1 | 0 | 50% |
| `update_pr` | 2 | 0 | 0 | 0% |
| `create_root_issue` | 1 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `list_issues` | 1 | 0 | 0 | 0% |
| `publish_draft` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |
| `search_remote_code` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 283 | 80.4% |
| `edit` | 65 | 18.5% |
| `open` | 3 | 0.9% |
| `search` | 1 | 0.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 15 | 62.5% |
| `testing` | 5 | 20.8% |
| `object-design` | 3 | 12.5% |
| `screenshot` | 1 | 4.2% |

## Last 30 days

529 sessions.

**Ran to an end without a report:** 137 of 523 sessions whose last run the core recorded as `completed` — 26.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**814,983,258 tokens** over 753 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the 750 of 753 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 422,483 | 2,602,771 | 10,378,917 | 27,016,300 | 814,983,258 |
| messages per session | 76 | 210 | 350 | 1,458 | 53,576 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 191 | 36.1% |
| `engineer` | 161 | 30.4% |
| `atomaton` | 157 | 29.7% |
| `architect` | 15 | 2.8% |
| `designer` | 5 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,788 | 335 | 207 | 3.1% |
| `read` | 4,740 | 46 | 5 | 1% |
| `grep` | 2,830 | 36 | 1 | 1.3% |
| `edit` | 1,924 | 48 | 0 | 2.5% |
| `fetch` | 456 | 35 | 0 | 7.7% |
| `get_issue_comments` | 398 | 1 | 1 | 0.3% |
| `check_merge_readiness` | 374 | 1 | 1 | 0.3% |
| `commit_and_push` | 366 | 27 | 0 | 7.4% |
| `get_pr` | 363 | 2 | 0 | 0.6% |
| `get_check_runs` | 356 | 7 | 0 | 2% |
| `get_issue` | 332 | 1 | 0 | 0.3% |
| `list` | 285 | 2 | 0 | 0.7% |
| `write` | 281 | 14 | 0 | 5% |
| `create_pr` | 277 | 37 | 0 | 13.4% |
| `load_skill` | 270 | 0 | 0 | 0% |
| `get_branch` | 196 | 1 | 0 | 0.5% |
| `get_pr_diff` | 193 | 1 | 0 | 0.5% |
| `merge_pr` | 192 | 1 | 0 | 0.5% |
| `request_close_issue` | 187 | 8 | 0 | 4.3% |
| `glob` | 184 | 0 | 0 | 0% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 104 | 9 | 0 | 8.7% |
| `search_code` | 100 | 0 | 0 | 0% |
| `update_pr` | 96 | 5 | 0 | 5.2% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `launch_sub_agent` | 60 | 3 | 0 | 5% |
| `search_issues` | 58 | 0 | 0 | 0% |
| `merge_base_into_branch` | 53 | 6 | 1 | 11.3% |
| `list_prs` | 50 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 23 | 1 | 0 | 4.3% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `sync_branch` | 21 | 8 | 0 | 38.1% |
| `get_job_log` | 17 | 0 | 0 | 0% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `read_public_thread` | 13 | 0 | 0 | 0% |
| `delegate_readonly` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `delegate_large` | 10 | 0 | 0 | 0% |
| `get_workflow_run` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `search_public_issues` | 8 | 0 | 0 | 0% |
| `list_workflow_runs` | 7 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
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
| `japanese` | 226 | 83.7% |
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

529 sessions.

**Ran to an end without a report:** 137 of 523 sessions whose last run the core recorded as `completed` — 26.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**814,983,258 tokens** over 753 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the 750 of 753 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 422,483 | 2,602,771 | 10,378,917 | 27,016,300 | 814,983,258 |
| messages per session | 76 | 210 | 350 | 1,458 | 53,576 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 191 | 36.1% |
| `engineer` | 161 | 30.4% |
| `atomaton` | 157 | 29.7% |
| `architect` | 15 | 2.8% |
| `designer` | 5 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,788 | 335 | 207 | 3.1% |
| `read` | 4,740 | 46 | 5 | 1% |
| `grep` | 2,830 | 36 | 1 | 1.3% |
| `edit` | 1,924 | 48 | 0 | 2.5% |
| `fetch` | 456 | 35 | 0 | 7.7% |
| `get_issue_comments` | 398 | 1 | 1 | 0.3% |
| `check_merge_readiness` | 374 | 1 | 1 | 0.3% |
| `commit_and_push` | 366 | 27 | 0 | 7.4% |
| `get_pr` | 363 | 2 | 0 | 0.6% |
| `get_check_runs` | 356 | 7 | 0 | 2% |
| `get_issue` | 332 | 1 | 0 | 0.3% |
| `list` | 285 | 2 | 0 | 0.7% |
| `write` | 281 | 14 | 0 | 5% |
| `create_pr` | 277 | 37 | 0 | 13.4% |
| `load_skill` | 270 | 0 | 0 | 0% |
| `get_branch` | 196 | 1 | 0 | 0.5% |
| `get_pr_diff` | 193 | 1 | 0 | 0.5% |
| `merge_pr` | 192 | 1 | 0 | 0.5% |
| `request_close_issue` | 187 | 8 | 0 | 4.3% |
| `glob` | 184 | 0 | 0 | 0% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 104 | 9 | 0 | 8.7% |
| `search_code` | 100 | 0 | 0 | 0% |
| `update_pr` | 96 | 5 | 0 | 5.2% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `launch_sub_agent` | 60 | 3 | 0 | 5% |
| `search_issues` | 58 | 0 | 0 | 0% |
| `merge_base_into_branch` | 53 | 6 | 1 | 11.3% |
| `list_prs` | 50 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 23 | 1 | 0 | 4.3% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `sync_branch` | 21 | 8 | 0 | 38.1% |
| `get_job_log` | 17 | 0 | 0 | 0% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `read_public_thread` | 13 | 0 | 0 | 0% |
| `delegate_readonly` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `delegate_large` | 10 | 0 | 0 | 0% |
| `get_workflow_run` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `search_public_issues` | 8 | 0 | 0 | 0% |
| `list_workflow_runs` | 7 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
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
| `japanese` | 226 | 83.7% |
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

550 sessions.

**Ran to an end without a report:** 137 of 523 sessions whose last run the core recorded as `completed` — 26.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 21 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**814,983,258 tokens** over 753 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the 750 of 753 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 422,483 | 2,602,771 | 10,378,917 | 27,016,300 | 814,983,258 |
| messages per session | 74 | 207 | 350 | 1,458 | 53,697 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 192 | 34.9% |
| `engineer` | 177 | 32.2% |
| `atomaton` | 158 | 28.7% |
| `architect` | 15 | 2.7% |
| `designer` | 6 | 1.1% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,788 | 335 | 207 | 3.1% |
| `read` | 4,740 | 46 | 5 | 1% |
| `grep` | 2,830 | 36 | 1 | 1.3% |
| `edit` | 1,924 | 48 | 0 | 2.5% |
| `fetch` | 456 | 35 | 0 | 7.7% |
| `get_issue_comments` | 398 | 1 | 1 | 0.3% |
| `check_merge_readiness` | 374 | 1 | 1 | 0.3% |
| `commit_and_push` | 366 | 27 | 0 | 7.4% |
| `get_pr` | 363 | 2 | 0 | 0.6% |
| `get_check_runs` | 356 | 7 | 0 | 2% |
| `get_issue` | 332 | 1 | 0 | 0.3% |
| `list` | 285 | 2 | 0 | 0.7% |
| `write` | 281 | 14 | 0 | 5% |
| `create_pr` | 277 | 37 | 0 | 13.4% |
| `load_skill` | 270 | 0 | 0 | 0% |
| `get_branch` | 196 | 1 | 0 | 0.5% |
| `get_pr_diff` | 193 | 1 | 0 | 0.5% |
| `merge_pr` | 192 | 1 | 0 | 0.5% |
| `request_close_issue` | 187 | 8 | 0 | 4.3% |
| `glob` | 184 | 0 | 0 | 0% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `create_sub_issue` | 104 | 9 | 0 | 8.7% |
| `search_code` | 100 | 0 | 0 | 0% |
| `update_pr` | 96 | 5 | 0 | 5.2% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `launch_sub_agent` | 60 | 3 | 0 | 5% |
| `search_issues` | 58 | 0 | 0 | 0% |
| `merge_base_into_branch` | 53 | 6 | 1 | 11.3% |
| `list_prs` | 50 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 23 | 1 | 0 | 4.3% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `sync_branch` | 21 | 8 | 0 | 38.1% |
| `get_job_log` | 17 | 0 | 0 | 0% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `read_public_thread` | 13 | 0 | 0 | 0% |
| `delegate_readonly` | 12 | 0 | 0 | 0% |
| `list_issues` | 11 | 0 | 0 | 0% |
| `delegate_large` | 10 | 0 | 0 | 0% |
| `get_workflow_run` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `search_public_issues` | 8 | 0 | 0 | 0% |
| `list_workflow_runs` | 7 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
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
| `japanese` | 226 | 83.7% |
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

### By MCP tool, all records

No tool call was recorded.

### Last hour, all runs

| workflow | endpoint | calls |
| --- | --- | --- |
| **Atomaton Patrol** | (all) | 52 |
| Atomaton Patrol | `api graphql` | 23 |
| Atomaton Patrol | `api rate_limit` | 11 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 4 |
| Atomaton Patrol | `api repos/:repo/issues` | 4 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 3 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 2 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 2 |
| Atomaton Patrol | `issue list` | 2 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 1 |
| **Atomaton Manual Comment** | (all) | 10 |
| Atomaton Manual Comment | `run list` | 4 |
| Atomaton Manual Comment | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/comments` | 2 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n` | 1 |
| Atomaton Manual Comment | `api repos/:repo/issues/comments/:n` | 1 |
| **Atomaton New Release** | (all) | 2 |
| Atomaton New Release | `api repos/:repo/releases/latest` | 1 |
| Atomaton New Release | `issue list` | 1 |
| **Atomaton Entry** | (all) | 1 |
| Atomaton Entry | `api repos/:repo/issues/:n` | 1 |

Total: 65 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2026-12-25 10:00 | 3 | 64 | 0 | Atomaton Patrol: 62, Atomaton New Release: 2 |
| 2026-12-25 11:00 | 3 | 64 | 0 | Atomaton Patrol: 62, Atomaton New Release: 2 |
| 2026-12-25 12:00 | 3 | 64 | 0 | Atomaton Patrol: 62, Atomaton New Release: 2 |
| 2026-12-25 13:00 | 11 | 177 | 6 | Atomaton Patrol: 78, Atomaton Validate PR: 58, Atomaton PR Closed: 7, Atomaton Deploy Entry: 1, Atomaton Deploy: 4, Atomaton Check: 7, Atomaton New Release: 4, Atomaton Update: 18 |
| 2026-12-25 14:00 | 11 | 175 | 6 | Atomaton Patrol: 78, Atomaton Validate PR: 58, Atomaton PR Closed: 7, Atomaton Check: 6, Atomaton Deploy Entry: 1, Atomaton Deploy: 4, Atomaton Update: 17, Atomaton New Release: 4 |
| 2026-12-25 15:00 | 5 | 65 | 2 | Atomaton Patrol: 52, Atomaton New Release: 2, Atomaton Entry: 1, Atomaton Manual Comment: 10 |

### Quotas by hour

Lowest `remaining` / `limit` GitHub returned in the hour. Jobs read it now and then, not after every call, so the real low can be lower. `unknown`: not read in that hour. A quota is shared by everything that uses its token, so figures of two repositories are not to be added.

| hour (UTC) | github.token core | github.token graphql | github.token search | github.token code_search | ATOMATON_UPDATE_TOKEN core | ATOMATON_UPDATE_TOKEN graphql |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-25 10:00 | 4992 / 5000 | 4994 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-25 11:00 | 4984 / 5000 | 4989 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-25 12:00 | 4988 / 5000 | 4992 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-25 13:00 | 4932 / 5000 | 4992 / 5000 | 30 / 30 | 10 / 10 | 4919 / 5000 | 4934 / 5000 |
| 2026-12-25 14:00 | 4929 / 5000 | 4987 / 5000 | 30 / 30 | 10 / 10 | 4799 / 5000 | 4923 / 5000 |
| 2026-12-25 15:00 | 4929 / 5000 | 4981 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
| **51790980309#1** |  |  | 7 | 0 |  |  |
| 51790980309 | Atomaton PR Closed / stop-run | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51790980309 | Atomaton PR Closed / reinvoke-origin-agent | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51790980309 | Atomaton PR Closed / reinvoke-origin-agent | `pr view` | 1 |  |  |  |
| 51790980309 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/commits/58929512a0916bca26f9803abe3b968dbc0ceea9/check-runs` | 1 |  |  |  |
| 51790980309 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51790980309 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51790980309 | Atomaton PR Closed / strip-turn-labels | `pr view` | 1 |  |  |  |
| **51790980773#1** |  |  | 1 | 0 |  |  |
| 51790980773 | Atomaton Deploy Entry / hand-off | `workflow run` | 1 |  |  |  |
| **51791011615#1** |  |  | 4 | 0 |  |  |
| 51791011615 | Atomaton Deploy / plan-deploy | `api repos/:repo/compare/4864dc0f1a85842cf27b29379a6eb1a3c1b4ea24...52a705053be5930b08481a850aee78e0b3b54766` | 1 |  |  |  |
| 51791011615 | Atomaton Deploy / plan-deploy | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| 51791011615 | Atomaton Deploy / plan-deploy | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51791011615 | Atomaton Deploy / dispatch-new-tags | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| **51792917971#1** |  |  | 36 | 0 | 30 | 2 |
| 51792917971 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 51792917971 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 51792917971 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 51792917971 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 51792917971 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51792917971 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 18 |  |  |  |
| 51792917971 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 51792917971 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 51792917971 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 51792917971 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **51796631699#1** |  |  | 42 | 0 | 3 | 6 |
| 51796631699 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 51796631699 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 51796631699 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 1 |  |  |  |
| 51796631699 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 51796631699 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 51796631699 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 51796631699 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 51796631699 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51796631699 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 51796631699 | Atomaton Patrol / dashboard | `api graphql` | 23 |  |  |  |
| 51796631699 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **51797570564#1** |  |  | 4 | 0 |  |  |
| 51797570564 | Atomaton New Release / notify | `api rate_limit` | 1 |  |  |  |
| 51797570564 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 51797570564 | Atomaton New Release / notify | `pr list` | 1 |  |  |  |
| 51797570564 | Atomaton New Release / notify | `workflow run` | 1 |  |  |  |
| **51797607281#1** |  |  | 17 | 0 |  |  |
| 51797607281 | Atomaton Update / update | `pr list` | 2 |  |  |  |
| 51797607281 | Atomaton Update / update | `release download` | 2 |  |  |  |
| 51797607281 | Atomaton Update / update | `api rate_limit` | 1 |  |  |  |
| 51797607281 | Atomaton Update / update | `api repos/:repo` | 1 |  |  |  |
| 51797607281 | Atomaton Update / update | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51797607281 | Atomaton Update / update | `api repos/:repo/contents/.github/workflows/atomaton-pr-entry.yml` | 1 |  |  |  |
| 51797607281 | Atomaton Update / update | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51797607281 | Atomaton Update / update | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51797607281 | Atomaton Update / update | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 51797607281 | Atomaton Update / update | `api repos/:repo/statuses/fb17a6f5c74d9ea930a032634e7d0878770189bb` | 1 |  |  |  |
| 51797607281 | Atomaton Update / update | `issue list` | 1 |  |  |  |
| 51797607281 | Atomaton Update / update | `pr create` | 1 |  |  |  |
| 51797607281 | Atomaton Update / update | `pr view` | 1 |  |  |  |
| 51797607281 | Atomaton Update / update | `run list` | 1 |  |  |  |
| 51797607281 | Atomaton Update / update | `workflow run` | 1 |  |  |  |
| **51797662780#1** |  |  | 0 | 0 |  |  |
| **51797670667#1** |  |  | 18 | 1 |  |  |
| 51797670667 | Atomaton Validate PR / machinery | `release download` | 2 |  |  |  |
| 51797670667 | Atomaton Validate PR / machinery | `api repos/:repo/compare/52a705053be5930b08481a850aee78e0b3b54766...fb17a6f5c74d9ea930a032634e7d0878770189bb` | 1 |  |  |  |
| 51797670667 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 51797670667 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 51797670667 | Atomaton Validate PR / validate | `api repos/:repo/commits/fb17a6f5c74d9ea930a032634e7d0878770189bb/check-runs` | 2 |  |  |  |
| 51797670667 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51797670667 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51797670667 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51797670667 | Atomaton Validate PR / validate | `api repos/:repo/compare/52a705053be5930b08481a850aee78e0b3b54766...fb17a6f5c74d9ea930a032634e7d0878770189bb` | 1 |  |  |  |
| 51797670667 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51797670667 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 51797670667 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51797670667 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51797878158#1** |  |  | 6 | 0 |  |  |
| 51797878158 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 51797878158 | Atomaton Check / signal-validation | `api repos/:repo/commits/fb17a6f5c74d9ea930a032634e7d0878770189bb/check-runs` | 1 |  |  |  |
| 51797878158 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51797878158 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 51797878158 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 51797878158 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **51798148057#1** |  |  | 40 | 5 |  |  |
| 51798148057 | Atomaton Validate PR / machinery | `release download` | 2 |  |  |  |
| 51798148057 | Atomaton Validate PR / machinery | `api repos/:repo/compare/52a705053be5930b08481a850aee78e0b3b54766...fb17a6f5c74d9ea930a032634e7d0878770189bb` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 5 |  |  |  |
| 51798148057 | Atomaton Validate PR / validate | `pr view` | 3 |  |  |  |
| 51798148057 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 51798148057 | Atomaton Validate PR / validate | `api repos/:repo/commits/fb17a6f5c74d9ea930a032634e7d0878770189bb/check-runs` | 2 |  |  |  |
| 51798148057 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51798148057 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / validate | `api repos/:repo/commits/fb17a6f5c74d9ea930a032634e7d0878770189bb/statuses` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / validate | `api repos/:repo/compare/52a705053be5930b08481a850aee78e0b3b54766...fb17a6f5c74d9ea930a032634e7d0878770189bb` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / auto-merge | `pr view` | 3 |  |  |  |
| 51798148057 | Atomaton Validate PR / auto-merge | `api rate_limit` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / auto-merge | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / auto-merge | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / auto-merge | `api repos/:repo/commits/fb17a6f5c74d9ea930a032634e7d0878770189bb/check-runs` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / auto-merge | `api repos/:repo/commits/fb17a6f5c74d9ea930a032634e7d0878770189bb/statuses` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / auto-merge | `api repos/:repo/compare/main...fb17a6f5c74d9ea930a032634e7d0878770189bb` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / auto-merge | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / auto-merge | `api repos/:repo/pulls` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / auto-merge | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / auto-merge | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51798148057 | Atomaton Validate PR / auto-merge | `pr merge` | 1 |  |  |  |
| **51798387736#1** |  |  | 7 | 0 |  |  |
| 51798387736 | Atomaton PR Closed / reinvoke-origin-agent | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51798387736 | Atomaton PR Closed / reinvoke-origin-agent | `pr view` | 1 |  |  |  |
| 51798387736 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/commits/fb17a6f5c74d9ea930a032634e7d0878770189bb/check-runs` | 1 |  |  |  |
| 51798387736 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51798387736 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51798387736 | Atomaton PR Closed / strip-turn-labels | `pr view` | 1 |  |  |  |
| 51798387736 | Atomaton PR Closed / stop-run | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| **51798387475#1** |  |  | 1 | 0 |  |  |
| 51798387475 | Atomaton Deploy Entry / hand-off | `workflow run` | 1 |  |  |  |
| **51798419127#1** |  |  | 4 | 0 |  |  |
| 51798419127 | Atomaton Deploy / plan-deploy | `api repos/:repo/compare/52a705053be5930b08481a850aee78e0b3b54766...b9dd214ae61d6ac045eecd95099ab3b25229d041` | 1 |  |  |  |
| 51798419127 | Atomaton Deploy / plan-deploy | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| 51798419127 | Atomaton Deploy / plan-deploy | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51798419127 | Atomaton Deploy / dispatch-new-tags | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| **51800233397#1** |  |  | 36 | 0 | 27 | 0 |
| 51800233397 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 51800233397 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 51800233397 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 51800233397 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 51800233397 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51800233397 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 18 |  |  |  |
| 51800233397 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 51800233397 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 51800233397 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 51800233397 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **51803975450#1** |  |  | 43 | 0 | 7 | 14 |
| 51803975450 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 51803975450 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 51803975450 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 51803975450 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 51803975450 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51803975450 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 51803975450 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 51803975450 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 2 |  |  |  |
| 51803975450 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 51803975450 | Atomaton Patrol / dashboard | `api graphql` | 23 |  |  |  |
| 51803975450 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **51804842882#1** |  |  | 2 | 0 |  |  |
| 51804842882 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 51804842882 | Atomaton New Release / notify | `issue list` | 1 |  |  |  |
| **51807659598#1** |  |  | 9 | 0 | 3 | 0 |
| 51807659598 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 51807659598 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 51807659598 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 51807659598 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 1 |  |  |  |
| 51807659598 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 51807659598 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **51809680279#1** |  |  | 1 | 0 |  |  |
| 51809680279 | Atomaton Entry / route | `api repos/:repo/issues/:n` | 1 |  |  |  |
| **51809780073#1** |  |  | 10 | 2 |  |  |
| 51809780073 | Atomaton Manual Comment / parse | `run list` | 4 |  |  |  |
| 51809780073 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 51809780073 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 51809780073 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51809780073 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
