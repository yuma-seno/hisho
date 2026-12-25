# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-25.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 418 | 0% | 15 | 2,683 | 2 | 4.0 |
| Last 30 days | 1,498 | 1.3% | 59 | 6,191 | 7 | 8.0 |
| Last year | 1,498 | 1.3% | 59 | 6,191 | 7 | 8.0 |
| All time | 1,498 | 1.3% | 59 | 6,191 | 7 | 8.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,479 |
| `failed` | 16 |
| `stopped` | 2 |
| `context_limit` | 1 |

## Last 7 days

111 sessions.

**Ran to an end without a report:** 28 of 111 sessions whose last run the core recorded as `completed` — 25.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**93,029,804 tokens** over 310 runs that reported them, **99.3% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.6% of that prompt was served from cache**, over the 308 of 310 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 118,783 | 774,049 | 1,874,892 | 3,456,019 | 93,029,804 |
| messages per session | 51 | 122 | 270 | 353 | 7,099 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 41 | 36.9% |
| `atomaton` | 36 | 32.4% |
| `engineer` | 28 | 25.2% |
| `architect` | 5 | 4.5% |
| `designer` | 1 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 562 | 30 | 31 | 5.3% |
| `read` | 522 | 11 | 4 | 2.1% |
| `grep` | 363 | 25 | 0 | 6.9% |
| `edit` | 161 | 5 | 1 | 3.1% |
| `check_merge_readiness` | 89 | 0 | 1 | 0% |
| `load_skill` | 84 | 2 | 0 | 2.4% |
| `get_job_log` | 72 | 1 | 0 | 1.4% |
| `commit_and_push` | 61 | 0 | 0 | 0% |
| `get_issue` | 58 | 1 | 0 | 1.7% |
| `create_pr` | 53 | 13 | 0 | 24.5% |
| `get_pr` | 46 | 0 | 0 | 0% |
| `read_public_thread` | 39 | 0 | 0 | 0% |
| `fetch` | 35 | 2 | 0 | 5.7% |
| `get_issue_comments` | 35 | 0 | 0 | 0% |
| `get_pr_diff` | 35 | 0 | 0 | 0% |
| `glob` | 31 | 1 | 0 | 3.2% |
| `merge_pr` | 30 | 0 | 0 | 0% |
| `request_close_issue` | 28 | 2 | 0 | 7.1% |
| `search_public_issues` | 26 | 0 | 0 | 0% |
| `create_sub_issue` | 21 | 1 | 0 | 4.8% |
| `get_workflow_run` | 21 | 1 | 0 | 4.8% |
| `write` | 21 | 1 | 0 | 4.8% |
| `merge_base_into_branch` | 19 | 0 | 3 | 0% |
| `search_code` | 16 | 0 | 0 | 0% |
| `launch_sub_agent` | 14 | 2 | 0 | 14.3% |
| `search_issues` | 14 | 0 | 0 | 0% |
| `get_branch` | 13 | 0 | 0 | 0% |
| `list_prs` | 13 | 0 | 0 | 0% |
| `update_pr` | 13 | 1 | 0 | 7.7% |
| `get_check_runs` | 12 | 0 | 0 | 0% |
| `list_workflow_runs` | 11 | 0 | 0 | 0% |
| `list` | 10 | 1 | 0 | 10% |
| `delegate` | 9 | 0 | 0 | 0% |
| `get_issue_family` | 6 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `get_pr_reviews` | 4 | 0 | 0 | 0% |
| `sync_branch` | 3 | 1 | 0 | 33.3% |
| `list_issues` | 2 | 0 | 0 | 0% |
| `list_pr_review_comments` | 2 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `create_root_issue` | 1 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |
| `publish_draft` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |
| `search_remote_code` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 427 | 76% |
| `edit` | 97 | 17.3% |
| `open` | 21 | 3.7% |
| `search` | 13 | 2.3% |
| `verify` | 4 | 0.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 44 | 52.4% |
| `testing` | 22 | 26.2% |
| `object-design` | 15 | 17.9% |
| `invariant-shape` | 1 | 1.2% |
| `reference-repos` | 1 | 1.2% |
| `screenshot` | 1 | 1.2% |

## Last 30 days

566 sessions.

**Ran to an end without a report:** 143 of 560 sessions whose last run the core recorded as `completed` — 25.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**856,236,179 tokens** over 811 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the 808 of 811 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 428,918 | 2,548,673 | 10,368,495 | 27,016,300 | 856,236,179 |
| messages per session | 76 | 207 | 350 | 1,458 | 56,574 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 205 | 36.2% |
| `engineer` | 174 | 30.7% |
| `atomaton` | 166 | 29.3% |
| `architect` | 16 | 2.8% |
| `designer` | 5 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,998 | 350 | 215 | 3.2% |
| `read` | 5,086 | 54 | 6 | 1.1% |
| `grep` | 3,016 | 46 | 1 | 1.5% |
| `edit` | 1,969 | 48 | 1 | 2.4% |
| `fetch` | 487 | 37 | 0 | 7.6% |
| `get_issue_comments` | 422 | 1 | 1 | 0.2% |
| `check_merge_readiness` | 412 | 1 | 1 | 0.2% |
| `commit_and_push` | 388 | 27 | 0 | 7% |
| `get_pr` | 387 | 2 | 0 | 0.5% |
| `get_check_runs` | 361 | 7 | 0 | 1.9% |
| `get_issue` | 351 | 1 | 0 | 0.3% |
| `load_skill` | 330 | 2 | 0 | 0.6% |
| `write` | 291 | 14 | 0 | 4.8% |
| `create_pr` | 289 | 37 | 0 | 12.8% |
| `list` | 287 | 2 | 0 | 0.7% |
| `get_pr_diff` | 215 | 1 | 0 | 0.5% |
| `get_branch` | 201 | 1 | 0 | 0.5% |
| `glob` | 201 | 1 | 0 | 0.5% |
| `merge_pr` | 198 | 1 | 0 | 0.5% |
| `request_close_issue` | 189 | 8 | 0 | 4.2% |
| `get_pr_reviews` | 155 | 0 | 0 | 0% |
| `search_code` | 107 | 0 | 0 | 0% |
| `update_pr` | 107 | 6 | 0 | 5.6% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `list_pr_review_comments` | 93 | 0 | 0 | 0% |
| `get_job_log` | 73 | 1 | 0 | 1.4% |
| `search_issues` | 68 | 0 | 0 | 0% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `merge_base_into_branch` | 62 | 6 | 3 | 9.7% |
| `list_prs` | 55 | 0 | 0 | 0% |
| `read_public_thread` | 39 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 26 | 1 | 0 | 3.8% |
| `search_public_issues` | 26 | 0 | 0 | 0% |
| `get_workflow_run` | 22 | 1 | 0 | 4.5% |
| `sync_branch` | 22 | 8 | 0 | 36.4% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 14 | 0 | 0 | 0% |
| `delegate_large` | 12 | 0 | 0 | 0% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `list_workflow_runs` | 11 | 0 | 0 | 0% |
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
| `other` | 7,402 | 67.3% |
| `edit` | 1,309 | 11.9% |
| `verify` | 966 | 8.8% |
| `search` | 873 | 7.9% |
| `open` | 448 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 255 | 77.3% |
| `testing` | 22 | 6.7% |
| `web-search` | 18 | 5.5% |
| `object-design` | 15 | 4.5% |
| `invariant-shape` | 5 | 1.5% |
| `environment` | 4 | 1.2% |
| `visual-design` | 3 | 0.9% |
| `reference-repos` | 2 | 0.6% |
| `vector-design` | 2 | 0.6% |
| `agent-prompt-surface` | 1 | 0.3% |
| `pipeline-setup` | 1 | 0.3% |
| `screenshot` | 1 | 0.3% |
| `secrets-in-a-check` | 1 | 0.3% |

## Last year

566 sessions.

**Ran to an end without a report:** 143 of 560 sessions whose last run the core recorded as `completed` — 25.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**856,236,179 tokens** over 811 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the 808 of 811 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 428,918 | 2,548,673 | 10,368,495 | 27,016,300 | 856,236,179 |
| messages per session | 76 | 207 | 350 | 1,458 | 56,574 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 205 | 36.2% |
| `engineer` | 174 | 30.7% |
| `atomaton` | 166 | 29.3% |
| `architect` | 16 | 2.8% |
| `designer` | 5 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,998 | 350 | 215 | 3.2% |
| `read` | 5,086 | 54 | 6 | 1.1% |
| `grep` | 3,016 | 46 | 1 | 1.5% |
| `edit` | 1,969 | 48 | 1 | 2.4% |
| `fetch` | 487 | 37 | 0 | 7.6% |
| `get_issue_comments` | 422 | 1 | 1 | 0.2% |
| `check_merge_readiness` | 412 | 1 | 1 | 0.2% |
| `commit_and_push` | 388 | 27 | 0 | 7% |
| `get_pr` | 387 | 2 | 0 | 0.5% |
| `get_check_runs` | 361 | 7 | 0 | 1.9% |
| `get_issue` | 351 | 1 | 0 | 0.3% |
| `load_skill` | 330 | 2 | 0 | 0.6% |
| `write` | 291 | 14 | 0 | 4.8% |
| `create_pr` | 289 | 37 | 0 | 12.8% |
| `list` | 287 | 2 | 0 | 0.7% |
| `get_pr_diff` | 215 | 1 | 0 | 0.5% |
| `get_branch` | 201 | 1 | 0 | 0.5% |
| `glob` | 201 | 1 | 0 | 0.5% |
| `merge_pr` | 198 | 1 | 0 | 0.5% |
| `request_close_issue` | 189 | 8 | 0 | 4.2% |
| `get_pr_reviews` | 155 | 0 | 0 | 0% |
| `search_code` | 107 | 0 | 0 | 0% |
| `update_pr` | 107 | 6 | 0 | 5.6% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `list_pr_review_comments` | 93 | 0 | 0 | 0% |
| `get_job_log` | 73 | 1 | 0 | 1.4% |
| `search_issues` | 68 | 0 | 0 | 0% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `merge_base_into_branch` | 62 | 6 | 3 | 9.7% |
| `list_prs` | 55 | 0 | 0 | 0% |
| `read_public_thread` | 39 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 26 | 1 | 0 | 3.8% |
| `search_public_issues` | 26 | 0 | 0 | 0% |
| `get_workflow_run` | 22 | 1 | 0 | 4.5% |
| `sync_branch` | 22 | 8 | 0 | 36.4% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 14 | 0 | 0 | 0% |
| `delegate_large` | 12 | 0 | 0 | 0% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `list_workflow_runs` | 11 | 0 | 0 | 0% |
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
| `other` | 7,402 | 67.3% |
| `edit` | 1,309 | 11.9% |
| `verify` | 966 | 8.8% |
| `search` | 873 | 7.9% |
| `open` | 448 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 255 | 77.3% |
| `testing` | 22 | 6.7% |
| `web-search` | 18 | 5.5% |
| `object-design` | 15 | 4.5% |
| `invariant-shape` | 5 | 1.5% |
| `environment` | 4 | 1.2% |
| `visual-design` | 3 | 0.9% |
| `reference-repos` | 2 | 0.6% |
| `vector-design` | 2 | 0.6% |
| `agent-prompt-surface` | 1 | 0.3% |
| `pipeline-setup` | 1 | 0.3% |
| `screenshot` | 1 | 0.3% |
| `secrets-in-a-check` | 1 | 0.3% |

## All time

588 sessions.

**Ran to an end without a report:** 143 of 560 sessions whose last run the core recorded as `completed` — 25.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 22 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**856,236,179 tokens** over 811 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.6% of that prompt was served from cache**, over the 808 of 811 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 428,918 | 2,548,673 | 10,368,495 | 27,016,300 | 856,236,179 |
| messages per session | 74 | 206 | 350 | 1,458 | 56,700 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 207 | 35.2% |
| `engineer` | 190 | 32.3% |
| `atomaton` | 167 | 28.4% |
| `architect` | 16 | 2.7% |
| `designer` | 6 | 1% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,998 | 350 | 215 | 3.2% |
| `read` | 5,086 | 54 | 6 | 1.1% |
| `grep` | 3,016 | 46 | 1 | 1.5% |
| `edit` | 1,969 | 48 | 1 | 2.4% |
| `fetch` | 487 | 37 | 0 | 7.6% |
| `get_issue_comments` | 422 | 1 | 1 | 0.2% |
| `check_merge_readiness` | 412 | 1 | 1 | 0.2% |
| `commit_and_push` | 388 | 27 | 0 | 7% |
| `get_pr` | 387 | 2 | 0 | 0.5% |
| `get_check_runs` | 361 | 7 | 0 | 1.9% |
| `get_issue` | 351 | 1 | 0 | 0.3% |
| `load_skill` | 330 | 2 | 0 | 0.6% |
| `write` | 291 | 14 | 0 | 4.8% |
| `create_pr` | 289 | 37 | 0 | 12.8% |
| `list` | 287 | 2 | 0 | 0.7% |
| `get_pr_diff` | 215 | 1 | 0 | 0.5% |
| `get_branch` | 201 | 1 | 0 | 0.5% |
| `glob` | 201 | 1 | 0 | 0.5% |
| `merge_pr` | 198 | 1 | 0 | 0.5% |
| `request_close_issue` | 189 | 8 | 0 | 4.2% |
| `get_pr_reviews` | 155 | 0 | 0 | 0% |
| `search_code` | 107 | 0 | 0 | 0% |
| `update_pr` | 107 | 6 | 0 | 5.6% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `list_pr_review_comments` | 93 | 0 | 0 | 0% |
| `get_job_log` | 73 | 1 | 0 | 1.4% |
| `search_issues` | 68 | 0 | 0 | 0% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `merge_base_into_branch` | 62 | 6 | 3 | 9.7% |
| `list_prs` | 55 | 0 | 0 | 0% |
| `read_public_thread` | 39 | 0 | 0 | 0% |
| `publish_draft` | 28 | 0 | 0 | 0% |
| `delegate` | 26 | 1 | 0 | 3.8% |
| `search_public_issues` | 26 | 0 | 0 | 0% |
| `get_workflow_run` | 22 | 1 | 0 | 4.5% |
| `sync_branch` | 22 | 8 | 0 | 36.4% |
| `create_root_issue` | 21 | 2 | 0 | 9.5% |
| `search_remote_code` | 15 | 6 | 0 | 40% |
| `delegate_readonly` | 14 | 0 | 0 | 0% |
| `delegate_large` | 12 | 0 | 0 | 0% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `list_workflow_runs` | 11 | 0 | 0 | 0% |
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
| `other` | 7,402 | 67.3% |
| `edit` | 1,309 | 11.9% |
| `verify` | 966 | 8.8% |
| `search` | 873 | 7.9% |
| `open` | 448 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 255 | 77.3% |
| `testing` | 22 | 6.7% |
| `web-search` | 18 | 5.5% |
| `object-design` | 15 | 4.5% |
| `invariant-shape` | 5 | 1.5% |
| `environment` | 4 | 1.2% |
| `visual-design` | 3 | 0.9% |
| `reference-repos` | 2 | 0.6% |
| `vector-design` | 2 | 0.6% |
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
| `atomaton-github-mcp/check_merge_readiness` | 33 | 304 | 9.2 | `api graphql` 36, `pr view` 35, `api repos/:repo/actions/runs` 33, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 33, `api repos/:repo/issues/:n/comments` 33, `api repos/:repo/pulls/:n/files` 33, `api repos/:repo/rules/branches/main` 30, `api repos/:repo/commits/4887b58a13c5179420b5738e453f0641e54a0c72/check-runs` 4, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 4, `api repos/:repo/compare/main...4887b58a13c5179420b5738e453f0641e54a0c72` 4, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 4, `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` 3, `api repos/:repo/compare/main...1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca` 3, `api repos/:repo/rules/branches/atomaton/issue-509` 3, `api repos/:repo/collaborators/yuma-seno/permission` 2, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 2, `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` 2, `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` 2, `api repos/:repo/commits/d34c0ec59c680ba32ed441d6a03ac596903002cc/check-runs` 2, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 2, `api repos/:repo/compare/main...225398385853670c2f0dc6552c91aa79de116fe3` 2, `api repos/:repo/compare/main...5ffe6f641cf2bd8fff6e10e347030be52c1777a5` 2, `api repos/:repo/compare/main...d34c0ec59c680ba32ed441d6a03ac596903002cc` 2, `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` 1, `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` 1, `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` 1, `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` 1, `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` 1, `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` 1, `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` 1, `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 1, `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...4af3941fafbebd5db62a23d919634ddda7455894` 1, `api repos/:repo/compare/main...040b8f560bb85a6b4f5f069e7677f404cea7250a` 1, `api repos/:repo/compare/main...487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6` 1, `api repos/:repo/compare/main...4a4b400cc9cede40a72a6b95993951930220c5ca` 1, `api repos/:repo/compare/main...50bf354e2f99b9ababa88659b6c747e2f6361513` 1, `api repos/:repo/compare/main...5bd062dcd027895a2d772ca84c1d128289181355` 1, `api repos/:repo/compare/main...679af2eec6162df67e3151f3ae33f01fa1752286` 1, `api repos/:repo/compare/main...6a30a33a4eba67530b4d2c568b49961682c46928` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 1, `api repos/:repo/compare/main...bbca84cd72bce038a0be4955e3af5eac3fb5c50e` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c` 1 |
| `atomaton-search-mcp/search_issues` | 8 | 118 | 14.8 | `api repos/:repo/issues/:n/comments` 55, `api repos/:repo/issues/comments` 35, `api repos/:repo/issues` 25, `api rate_limit` 3 |
| `atomaton-github-mcp/merge_pr` | 5 | 116 | 23.2 | `api repos/:repo/issues/:n/comments` 32, `api graphql` 18, `api repos/:repo/issues/:n` 7, `workflow run` 7, `pr view` 6, `api repos/:repo/actions/runs` 5, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 5, `api repos/:repo/pulls/:n/files` 5, `api repos/:repo/rules/branches/main` 4, `api repos/:repo/collaborators/yuma-seno/permission` 3, `api repos/:repo/pulls` 3, `pr merge` 3, `issue comment` 2, `workflow view` 2, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 1, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 1, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/git/refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/refs/heads/atomaton/issue-515` 1, `api repos/:repo/rules/branches/atomaton/issue-509` 1 |
| `atomaton-github-mcp/create_pr` | 9 | 102 | 11.3 | `api repos/:repo/issues/:n/comments` 25, `api graphql` 9, `api repos/:repo/issues/:n` 9, `api repos/:repo/issues/comments/:n` 9, `api repos/:repo/collaborators` 8, `api repos/:repo/pulls/:n/files` 8, `issue comment` 8, `pr create` 8, `run list` 8, `workflow run` 8, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/pulls` 1 |
| `atomaton-github-mcp/commit_and_push` | 17 | 80 | 4.7 | `pr list` 17, `api repos/:repo/issues/:n/comments` 10, `api repos/:repo/pulls/:n/files` 10, `run list` 10, `workflow run` 10, `api graphql` 9, `api repos/:repo/actions/runs/:n/jobs` 4, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` 1, `api repos/:repo/git/refs` 1, `api repos/:repo/pulls` 1 |
| `atomaton-github-public-mcp/read_public_thread` | 34 | 72 | 2.1 | `api repos/:repo/issues/:n` 34, `api repos/:repo/issues/:n/comments` 34, `api repos/:repo/pulls/:n/reviews` 4 |
| `atomaton-github-mcp/get_issue` | 15 | 61 | 4.1 | `api graphql` 46, `issue view` 15 |
| `atomaton-github-mcp/get_issue_comments` | 15 | 55 | 3.7 | `api graphql` 40, `issue view` 15 |
| `atomaton-github-mcp/get_job_log` | 53 | 53 | 1.0 | `api repos/:repo/actions/jobs/:n/logs` 53 |
| `atomaton-github-public-mcp/search_public_issues` | 23 | 46 | 2.0 | `api rate_limit` 23, `api search/issues` 23 |
| `atomaton-github-mcp/merge_base_into_branch` | 8 | 41 | 5.1 | `pr view` 8, `api repos/:repo/issues/:n/comments` 6, `api repos/:repo/pulls/:n/files` 6, `pr list` 6, `run list` 6, `workflow run` 6, `api repos/:repo/actions/runs/:n/jobs` 3 |
| `atomaton-github-mcp/update_pr` | 9 | 40 | 4.4 | `api repos/:repo/collaborators` 8, `api repos/:repo/issues/:n` 8, `api repos/:repo/issues/:n/comments` 8, `pr edit` 8, `pr view` 8 |
| `atomaton-github-mcp/request_close_issue` | 2 | 39 | 19.5 | `api graphql` 16, `api repos/:repo/issues/:n/comments` 8, `api repos/:repo/issues/:n` 5, `issue comment` 3, `issue view` 2, `api repos/:repo/collaborators/yuma-seno/permission` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `issue close` 1, `workflow run` 1 |
| `atomaton-mcp-server/launch_sub_agent` | 2 | 27 | 13.5 | `api graphql` 9, `api repos/:repo/issues/:n/comments` 7, `api repos/:repo/issues/:n` 4, `api repos/:repo/git/ref/heads/atomaton/issue-509` 2, `api repos/:repo/collaborators/yuma-seno/permission` 1, `issue comment` 1, `issue edit` 1, `label create` 1, `workflow run` 1 |
| `atomaton-github-mcp/get_workflow_run` | 11 | 22 | 2.0 | `api repos/:repo/actions/runs/:n` 11, `api repos/:repo/actions/runs/:n/jobs` 11 |
| `atomaton-github-mcp/get_pr` | 20 | 20 | 1.0 | `pr view` 20 |
| `atomaton-github-mcp/get_pr_diff` | 18 | 18 | 1.0 | `api repos/:repo/pulls/:n` 18 |
| `atomaton-github-mcp/create_sub_issue` | 1 | 9 | 9.0 | `api graphql` 3, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/:n` 1, `api repos/:repo/issues/:n/comments` 1, `issue create` 1, `issue list` 1, `label create` 1 |
| `atomaton-github-mcp/get_check_runs` | 5 | 5 | 1.0 | `api repos/:repo/commits/atomaton/issue-514/check-runs` 2, `api repos/:repo/commits/atomaton/issue-509/check-runs` 1, `api repos/:repo/commits/atomaton/issue-510/check-runs` 1, `api repos/:repo/commits/atomaton/issue-511/check-runs` 1 |
| `atomaton-github-mcp/get_branch` | 4 | 4 | 1.0 | `api repos/:repo/branches/atomaton/issue-509` 1, `api repos/:repo/branches/atomaton/issue-511` 1, `api repos/:repo/branches/atomaton/issue-514` 1, `api repos/:repo/branches/main` 1 |
| `atomaton-github-mcp/list_workflow_runs` | 4 | 4 | 1.0 | `api repos/:repo/actions/runs` 3, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 1 |
| `atomaton-github-mcp/list_prs` | 3 | 3 | 1.0 | `pr list` 3 |
| `atomaton-github-mcp/get_pr_reviews` | 2 | 2 | 1.0 | `pr view` 2 |
| `atomaton-github-mcp/list_pr_review_comments` | 1 | 1 | 1.0 | `api repos/:repo/pulls/:n/comments` 1 |
| `atomaton-files-mcp/read` | 258 | 0 | 0.0 |  |
| `atomaton-shell-mcp/bash@untrusted` | 190 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep` | 161 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep@untrusted` | 39 | 0 | 0.0 |  |
| `atomaton-web-mcp/fetch` | 28 | 0 | 0.0 |  |
| `atomaton-files-mcp/read@untrusted` | 27 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob` | 18 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit` | 5 | 0 | 0.0 |  |
| `atomaton-files-mcp/write` | 5 | 0 | 0.0 |  |
| `atomaton-github-mcp/get_issue_family` | 5 | 0 | 0.0 |  |
| `atomaton-search-mcp/search_code` | 5 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate` | 3 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_large` | 2 | 0 | 0.0 |  |
| `atomaton-files-mcp/list` | 2 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_readonly` | 1 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob@untrusted` | 1 | 0 | 0.0 |  |
| `atomaton-github-mcp/sync_branch` | 1 | 0 | 0.0 |  |

### Last hour, all runs

| workflow | endpoint | calls |
| --- | --- | --- |
| **Atomaton Runner** | (all) | 3316 |
| Atomaton Runner | `api repos/:repo/issues/:n/comments` | 759 |
| Atomaton Runner | `api repos/:repo/issues/:n` | 413 |
| Atomaton Runner | `run list` | 397 |
| Atomaton Runner | `api graphql` | 393 |
| Atomaton Runner | `pr view` | 218 |
| Atomaton Runner | `api repos/:repo/collaborators/yuma-seno/permission` | 115 |
| Atomaton Runner | `api repos/:repo/rules/branches/main` | 114 |
| Atomaton Runner | `api repos/:repo/pulls/:n/files` | 105 |
| Atomaton Runner | `api repos/:repo/issues/comments/:n` | 87 |
| Atomaton Runner | `api repos/:repo/actions/runs` | 69 |
| Atomaton Runner | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 67 |
| Atomaton Runner | `api repos/:repo/pulls/:n` | 64 |
| Atomaton Runner | `api rate_limit` | 54 |
| Atomaton Runner | `workflow run` | 49 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n` | 41 |
| Atomaton Runner | `pr list` | 38 |
| Atomaton Runner | `api repos/:repo/collaborators` | 30 |
| Atomaton Runner | `api repos/:repo/pulls/:n/comments` | 28 |
| Atomaton Runner | `api repos/:repo/pulls/:n/reviews` | 27 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n/jobs` | 19 |
| Atomaton Runner | `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` | 17 |
| Atomaton Runner | `api repos/:repo/commits/4887b58a13c5179420b5738e453f0641e54a0c72/check-runs` | 15 |
| Atomaton Runner | `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` | 14 |
| Atomaton Runner | `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` | 12 |
| Atomaton Runner | `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` | 11 |
| Atomaton Runner | `api repos/:repo/commits/d34c0ec59c680ba32ed441d6a03ac596903002cc/check-runs` | 10 |
| Atomaton Runner | `api repos/:repo/compare/main...4887b58a13c5179420b5738e453f0641e54a0c72` | 10 |
| Atomaton Runner | `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` | 8 |
| Atomaton Runner | `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` | 8 |
| Atomaton Runner | `api repos/:repo/compare/main...5ffe6f641cf2bd8fff6e10e347030be52c1777a5` | 8 |
| Atomaton Runner | `api repos/:repo/actions/jobs/:n/logs` | 7 |
| Atomaton Runner | `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` | 7 |
| Atomaton Runner | `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` | 6 |
| Atomaton Runner | `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` | 6 |
| Atomaton Runner | `api repos/:repo/compare/main...4a4b400cc9cede40a72a6b95993951930220c5ca` | 6 |
| Atomaton Runner | `api repos/:repo/compare/main...d34c0ec59c680ba32ed441d6a03ac596903002cc` | 6 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels` | 6 |
| Atomaton Runner | `label create` | 6 |
| Atomaton Runner | `api repos/:repo/compare/main...1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca` | 5 |
| Atomaton Runner | `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` | 5 |
| Atomaton Runner | `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` | 5 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 5 |
| Atomaton Runner | `api repos/:repo/commits/d611f5393ea9aba28b7a6d8f0099f1ad7cd6b085/check-runs` | 4 |
| Atomaton Runner | `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` | 3 |
| Atomaton Runner | `api repos/:repo/compare/main...5bd062dcd027895a2d772ca84c1d128289181355` | 3 |
| Atomaton Runner | `api repos/:repo/compare/main...e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c` | 3 |
| Atomaton Runner | `issue comment` | 3 |
| Atomaton Runner | `issue view` | 3 |
| Atomaton Runner | `pr edit` | 3 |
| Atomaton Runner | `api repos/:repo/commits/atomaton/issue-514/check-runs` | 2 |
| Atomaton Runner | `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` | 2 |
| Atomaton Runner | `api repos/:repo/compare/main...d611f5393ea9aba28b7a6d8f0099f1ad7cd6b085` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` | 2 |
| Atomaton Runner | `api repos/:repo/branches/atomaton/issue-514` | 1 |
| Atomaton Runner | `api repos/:repo/branches/main` | 1 |
| Atomaton Runner | `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/commits/atomaton/issue-509/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/commits/atomaton/issue-511/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/commits/d71d194faef06f211cddec27e98328538ccfc029/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` | 1 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` | 1 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` | 1 |
| Atomaton Runner | `api repos/:repo/git/refs/heads/atomaton/issue-515` | 1 |
| Atomaton Runner | `api repos/:repo/issues` | 1 |
| Atomaton Runner | `api repos/:repo/pulls` | 1 |
| Atomaton Runner | `pr merge` | 1 |
| Atomaton Runner | `workflow view` | 1 |
| **Atomaton Validate PR** | (all) | 757 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/comments` | 110 |
| Atomaton Validate PR | `pr view` | 90 |
| Atomaton Validate PR | `run list` | 72 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/main` | 54 |
| Atomaton Validate PR | `api repos/:repo/issues/:n` | 46 |
| Atomaton Validate PR | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 36 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n` | 33 |
| Atomaton Validate PR | `api repos/:repo/check-runs/:n` | 32 |
| Atomaton Validate PR | `workflow run` | 30 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n/jobs` | 27 |
| Atomaton Validate PR | `release download` | 23 |
| Atomaton Validate PR | `workflow view` | 23 |
| Atomaton Validate PR | `api repos/:repo/check-runs` | 18 |
| Atomaton Validate PR | `api graphql` | 17 |
| Atomaton Validate PR | `api repos/:repo/commits/4887b58a13c5179420b5738e453f0641e54a0c72/check-runs` | 14 |
| Atomaton Validate PR | `api repos/:repo/commits/d611f5393ea9aba28b7a6d8f0099f1ad7cd6b085/check-runs` | 12 |
| Atomaton Validate PR | `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` | 8 |
| Atomaton Validate PR | `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` | 8 |
| Atomaton Validate PR | `issue comment` | 7 |
| Atomaton Validate PR | `api repos/:repo/collaborators/yuma-seno/permission` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/d34c0ec59c680ba32ed441d6a03ac596903002cc/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/f926816254ec065eb1ef18ad89392b332af1091e/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/37810997c59f343aa237f7e4d4c9f559bc851170/check-runs` | 5 |
| Atomaton Validate PR | `api repos/:repo/commits/02a4384fe99093d5ba82bc1462ff241b00ba1e0f/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/14024a350af2dddfc62035f211f45cec966e6b80/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/892999dae7922eb464186b2521512a153cf6bc3e/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/d71d194faef06f211cddec27e98328538ccfc029/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/compare/5c535bc988ee5202cc0f5f7b8f6f3e27adc7f0d5...37810997c59f343aa237f7e4d4c9f559bc851170` | 4 |
| Atomaton Validate PR | `api repos/:repo/compare/cbb592907092683752d9bfced1df10809e02a43f...14024a350af2dddfc62035f211f45cec966e6b80` | 4 |
| Atomaton Validate PR | `api repos/:repo/compare/cbb592907092683752d9bfced1df10809e02a43f...892999dae7922eb464186b2521512a153cf6bc3e` | 4 |
| Atomaton Validate PR | `api repos/:repo/issues/comments/:n` | 4 |
| Atomaton Validate PR | `issue list` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/1ed09469a9afb743bffdb682fd110d0082a2486b/check-runs` | 2 |
| Atomaton Validate PR | `api repos/:repo/commits/37810997c59f343aa237f7e4d4c9f559bc851170/statuses` | 2 |
| Atomaton Validate PR | `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` | 2 |
| Atomaton Validate PR | `api repos/:repo/commits/ab0a594aa02b2e384d7102a4be9c437ed6d6bd99/check-runs` | 2 |
| Atomaton Validate PR | `api repos/:repo/actions/runs` | 1 |
| Atomaton Validate PR | `api repos/:repo/compare/cbb592907092683752d9bfced1df10809e02a43f...ab0a594aa02b2e384d7102a4be9c437ed6d6bd99` | 1 |
| Atomaton Validate PR | `api repos/:repo/compare/main...37810997c59f343aa237f7e4d4c9f559bc851170` | 1 |
| Atomaton Validate PR | `api repos/:repo/pulls/:n/files` | 1 |
| **Atomaton Patrol** | (all) | 590 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 300 |
| Atomaton Patrol | `api repos/:repo/issues/:n/comments` | 111 |
| Atomaton Patrol | `api graphql` | 71 |
| Atomaton Patrol | `api repos/:repo/actions/runs/:n` | 19 |
| Atomaton Patrol | `api repos/:repo/issues/:n` | 18 |
| Atomaton Patrol | `api rate_limit` | 13 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 12 |
| Atomaton Patrol | `pr view` | 7 |
| Atomaton Patrol | `run list` | 6 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 5 |
| Atomaton Patrol | `api repos/:repo/issues` | 4 |
| Atomaton Patrol | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 3 |
| Atomaton Patrol | `api repos/:repo/rules/branches/main` | 3 |
| Atomaton Patrol | `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` | 2 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 2 |
| Atomaton Patrol | `issue list` | 2 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 1 |
| Atomaton Patrol | `api repos/:repo/actions/runs/:n/jobs` | 1 |
| Atomaton Patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/d71d194faef06f211cddec27e98328538ccfc029/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/f926816254ec065eb1ef18ad89392b332af1091e/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/issues/:n/labels` | 1 |
| Atomaton Patrol | `api repos/:repo/pulls/:n/files` | 1 |
| Atomaton Patrol | `label create` | 1 |
| Atomaton Patrol | `workflow run` | 1 |
| **Atomaton Manual Comment** | (all) | 474 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/comments` | 107 |
| Atomaton Manual Comment | `api graphql` | 99 |
| Atomaton Manual Comment | `run list` | 59 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n` | 55 |
| Atomaton Manual Comment | `api repos/:repo/collaborators/yuma-seno/permission` | 38 |
| Atomaton Manual Comment | `api repos/:repo/issues/comments/:n` | 20 |
| Atomaton Manual Comment | `issue view` | 15 |
| Atomaton Manual Comment | `api rate_limit` | 13 |
| Atomaton Manual Comment | `api search/issues` | 7 |
| Atomaton Manual Comment | `pr view` | 7 |
| Atomaton Manual Comment | `pr list` | 6 |
| Atomaton Manual Comment | `api repos/:repo/actions/runs/:n` | 5 |
| Atomaton Manual Comment | `api repos/:repo/collaborators` | 4 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/labels` | 4 |
| Atomaton Manual Comment | `api repos/:repo/pulls/:n` | 4 |
| Atomaton Manual Comment | `api repos/:repo/pulls/:n/files` | 4 |
| Atomaton Manual Comment | `label create` | 4 |
| Atomaton Manual Comment | `workflow run` | 4 |
| Atomaton Manual Comment | `api repos/:repo/pulls/:n/reviews` | 3 |
| Atomaton Manual Comment | `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` | 2 |
| Atomaton Manual Comment | `api repos/:repo/issues` | 2 |
| Atomaton Manual Comment | `issue comment` | 2 |
| Atomaton Manual Comment | `api repos/:repo/actions/runs` | 1 |
| Atomaton Manual Comment | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |
| Atomaton Manual Comment | `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` | 1 |
| Atomaton Manual Comment | `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` | 1 |
| Atomaton Manual Comment | `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` | 1 |
| Atomaton Manual Comment | `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` | 1 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |
| Atomaton Manual Comment | `api repos/:repo/rules/branches/main` | 1 |
| Atomaton Manual Comment | `pr create` | 1 |
| **Atomaton Merge Queue** | (all) | 173 |
| Atomaton Merge Queue | `api repos/:repo/issues/:n/comments` | 56 |
| Atomaton Merge Queue | `pr view` | 17 |
| Atomaton Merge Queue | `api graphql` | 10 |
| Atomaton Merge Queue | `api repos/:repo/pulls` | 9 |
| Atomaton Merge Queue | `api repos/:repo/pulls/:n/files` | 9 |
| Atomaton Merge Queue | `workflow run` | 7 |
| Atomaton Merge Queue | `api repos/:repo/actions/runs` | 6 |
| Atomaton Merge Queue | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 6 |
| Atomaton Merge Queue | `api repos/:repo/rules/branches/main` | 6 |
| Atomaton Merge Queue | `issue comment` | 6 |
| Atomaton Merge Queue | `api repos/:repo/issues/:n` | 4 |
| Atomaton Merge Queue | `api repos/:repo/merges` | 3 |
| Atomaton Merge Queue | `pr merge` | 3 |
| Atomaton Merge Queue | `run list` | 3 |
| Atomaton Merge Queue | `api repos/:repo/actions/runs/:n/jobs` | 2 |
| Atomaton Merge Queue | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |
| Atomaton Merge Queue | `api repos/:repo/commits/37810997c59f343aa237f7e4d4c9f559bc851170/statuses` | 2 |
| Atomaton Merge Queue | `api repos/:repo/commits/892999dae7922eb464186b2521512a153cf6bc3e/statuses` | 2 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...892999dae7922eb464186b2521512a153cf6bc3e` | 2 |
| Atomaton Merge Queue | `workflow view` | 2 |
| Atomaton Merge Queue | `api rate_limit` | 1 |
| Atomaton Merge Queue | `api repos/:repo/commits/37810997c59f343aa237f7e4d4c9f559bc851170/check-runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/commits/892999dae7922eb464186b2521512a153cf6bc3e/check-runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/commits/d71d194faef06f211cddec27e98328538ccfc029/check-runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/commits/f926816254ec065eb1ef18ad89392b332af1091e/check-runs` | 1 |
| Atomaton Merge Queue | `api repos/:repo/compare/37810997c59f343aa237f7e4d4c9f559bc851170...892999dae7922eb464186b2521512a153cf6bc3e` | 1 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...37810997c59f343aa237f7e4d4c9f559bc851170` | 1 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` | 1 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` | 1 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...d71d194faef06f211cddec27e98328538ccfc029` | 1 |
| Atomaton Merge Queue | `api repos/:repo/compare/main...f926816254ec065eb1ef18ad89392b332af1091e` | 1 |
| Atomaton Merge Queue | `api repos/:repo/git/refs/heads/atomaton/issue-511` | 1 |
| Atomaton Merge Queue | `api repos/:repo/git/refs/heads/atomaton/issue-518` | 1 |
| Atomaton Merge Queue | `api repos/:repo/statuses/892999dae7922eb464186b2521512a153cf6bc3e` | 1 |
| **Atomaton Sub-Issue Closed** | (all) | 166 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n/comments` | 63 |
| Atomaton Sub-Issue Closed | `api graphql` | 47 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n` | 26 |
| Atomaton Sub-Issue Closed | `api repos/:repo/collaborators/yuma-seno/permission` | 10 |
| Atomaton Sub-Issue Closed | `pr list` | 8 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 5 |
| Atomaton Sub-Issue Closed | `issue comment` | 2 |
| Atomaton Sub-Issue Closed | `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` | 1 |
| Atomaton Sub-Issue Closed | `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` | 1 |
| Atomaton Sub-Issue Closed | `api repos/:repo/git/matching-refs/heads/atomaton/issue-513` | 1 |
| Atomaton Sub-Issue Closed | `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` | 1 |
| Atomaton Sub-Issue Closed | `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` | 1 |
| **Atomaton Check** | (all) | 150 |
| Atomaton Check | `pr view` | 21 |
| Atomaton Check | `api repos/:repo/commits/:sha/branches-where-head` | 20 |
| Atomaton Check | `api repos/:repo/pulls/:n/files` | 20 |
| Atomaton Check | `run list` | 20 |
| Atomaton Check | `workflow run` | 20 |
| Atomaton Check | `api repos/:repo/issues/:n/comments` | 18 |
| Atomaton Check | `api repos/:repo/actions/runs/:n/jobs` | 10 |
| Atomaton Check | `api repos/:repo/commits/4887b58a13c5179420b5738e453f0641e54a0c72/check-runs` | 3 |
| Atomaton Check | `api repos/:repo/commits/d611f5393ea9aba28b7a6d8f0099f1ad7cd6b085/check-runs` | 2 |
| Atomaton Check | `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` | 2 |
| Atomaton Check | `api repos/:repo/commits/02a4384fe99093d5ba82bc1462ff241b00ba1e0f/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/14024a350af2dddfc62035f211f45cec966e6b80/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/37810997c59f343aa237f7e4d4c9f559bc851170/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/892999dae7922eb464186b2521512a153cf6bc3e/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/d34c0ec59c680ba32ed441d6a03ac596903002cc/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/d71d194faef06f211cddec27e98328538ccfc029/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/f926816254ec065eb1ef18ad89392b332af1091e/check-runs` | 1 |
| **Atomaton PR Closed** | (all) | 41 |
| Atomaton PR Closed | `api repos/:repo/issues/:n/comments` | 11 |
| Atomaton PR Closed | `api graphql` | 8 |
| Atomaton PR Closed | `api repos/:repo/issues/:n` | 6 |
| Atomaton PR Closed | `pr view` | 6 |
| Atomaton PR Closed | `api repos/:repo/rules/branches/main` | 3 |
| Atomaton PR Closed | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |
| Atomaton PR Closed | `api repos/:repo/commits/02a4384fe99093d5ba82bc1462ff241b00ba1e0f/check-runs` | 1 |
| Atomaton PR Closed | `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` | 1 |
| Atomaton PR Closed | `api repos/:repo/commits/892999dae7922eb464186b2521512a153cf6bc3e/check-runs` | 1 |
| Atomaton PR Closed | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |
| Atomaton PR Closed | `workflow run` | 1 |
| **Atomaton Deploy** | (all) | 21 |
| Atomaton Deploy | `api repos/:repo/git/matching-refs/tags` | 12 |
| Atomaton Deploy | `api repos/:repo/rules/branches/main` | 6 |
| Atomaton Deploy | `api repos/:repo/compare/5c535bc988ee5202cc0f5f7b8f6f3e27adc7f0d5...cbb592907092683752d9bfced1df10809e02a43f` | 1 |
| Atomaton Deploy | `api repos/:repo/compare/a4eebaa49a76384ebd94522dd2e548852081a2b1...5c535bc988ee5202cc0f5f7b8f6f3e27adc7f0d5` | 1 |
| Atomaton Deploy | `api repos/:repo/compare/cbb592907092683752d9bfced1df10809e02a43f...038a8d10191716cc7f09a65fec95df1dcf478431` | 1 |
| **Atomaton Update** | (all) | 19 |
| Atomaton Update | `api repos/:repo/issues/:n/comments` | 2 |
| Atomaton Update | `pr list` | 2 |
| Atomaton Update | `release download` | 2 |
| Atomaton Update | `api rate_limit` | 1 |
| Atomaton Update | `api repos/:repo` | 1 |
| Atomaton Update | `api repos/:repo/actions/runs/:n/jobs` | 1 |
| Atomaton Update | `api repos/:repo/contents/.github/workflows/atomaton-pr-entry.yml` | 1 |
| Atomaton Update | `api repos/:repo/pulls/:n/files` | 1 |
| Atomaton Update | `api repos/:repo/releases/latest` | 1 |
| Atomaton Update | `api repos/:repo/statuses/37810997c59f343aa237f7e4d4c9f559bc851170` | 1 |
| Atomaton Update | `issue comment` | 1 |
| Atomaton Update | `issue list` | 1 |
| Atomaton Update | `pr create` | 1 |
| Atomaton Update | `pr view` | 1 |
| Atomaton Update | `run list` | 1 |
| Atomaton Update | `workflow run` | 1 |
| **Atomaton New Release** | (all) | 4 |
| Atomaton New Release | `api rate_limit` | 1 |
| Atomaton New Release | `api repos/:repo/releases/latest` | 1 |
| Atomaton New Release | `pr list` | 1 |
| Atomaton New Release | `workflow run` | 1 |
| **Atomaton PR Entry** | (all) | 4 |
| Atomaton PR Entry | `api repos/:repo/pulls/:n/files` | 1 |
| Atomaton PR Entry | `pr view` | 1 |
| Atomaton PR Entry | `run list` | 1 |
| Atomaton PR Entry | `workflow run` | 1 |
| **Atomaton Deploy Entry** | (all) | 3 |
| Atomaton Deploy Entry | `workflow run` | 3 |
| **Atomaton Entry** | (all) | 2 |
| Atomaton Entry | `api repos/:repo/issues/:n` | 2 |

Total: 5720 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2026-12-25 12:00 | 3 | 64 | 0 | Atomaton Patrol: 62, Atomaton New Release: 2 |
| 2026-12-25 13:00 | 11 | 177 | 6 | Atomaton Patrol: 78, Atomaton Validate PR: 58, Atomaton PR Closed: 7, Atomaton Deploy Entry: 1, Atomaton Deploy: 4, Atomaton Check: 7, Atomaton New Release: 4, Atomaton Update: 18 |
| 2026-12-25 14:00 | 11 | 175 | 6 | Atomaton Patrol: 78, Atomaton Validate PR: 58, Atomaton PR Closed: 7, Atomaton Check: 6, Atomaton Deploy Entry: 1, Atomaton Deploy: 4, Atomaton Update: 17, Atomaton New Release: 4 |
| 2026-12-25 15:00 | 6 | 354 | 69 | Atomaton Patrol: 62, Atomaton New Release: 2, Atomaton Entry: 1, Atomaton Manual Comment: 107, Atomaton Runner: 182 |
| 2026-12-25 16:00 | 191 | 7932 | 1864 | Atomaton Runner: 5363, Atomaton Patrol: 512, Atomaton Entry: 7, Atomaton Validate PR: 1154, Atomaton Manual Comment: 516, Atomaton Check: 207, Atomaton Deploy: 12, Atomaton Merge Queue: 121, Atomaton Sub-Issue Closed: 38, Atomaton New Release: 2 |
| 2026-12-25 17:00 | 91 | 3235 | 637 | Atomaton Validate PR: 486, Atomaton Check: 86, Atomaton Runner: 1469, Atomaton Patrol: 588, Atomaton PR Closed: 41, Atomaton Merge Queue: 52, Atomaton Entry: 2, Atomaton Sub-Issue Closed: 128, Atomaton Manual Comment: 341, Atomaton Deploy: 12, Atomaton Deploy Entry: 3, Atomaton Update: 19, Atomaton PR Entry: 4, Atomaton New Release: 4 |

### Quotas by hour

Lowest `remaining` / `limit` GitHub returned in the hour. Jobs read it now and then, not after every call, so the real low can be lower. `unknown`: not read in that hour. A quota is shared by everything that uses its token, so figures of two repositories are not to be added.

| hour (UTC) | github.token core | github.token graphql | github.token search | github.token code_search | ATOMATON_UPDATE_TOKEN core | ATOMATON_UPDATE_TOKEN graphql |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-25 12:00 | 4988 / 5000 | 4992 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-25 13:00 | 4932 / 5000 | 4992 / 5000 | 30 / 30 | 10 / 10 | 4919 / 5000 | 4934 / 5000 |
| 2026-12-25 14:00 | 4929 / 5000 | 4987 / 5000 | 30 / 30 | 10 / 10 | 4799 / 5000 | 4923 / 5000 |
| 2026-12-25 15:00 | 4929 / 5000 | 4981 / 5000 | 22 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-25 16:00 | 3546 / 5000 | 4210 / 5000 | 25 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-25 17:00 | 3204 / 5000 | 4666 / 5000 | 24 / 30 | 10 / 10 | 4784 / 5000 | 4868 / 5000 |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
| **51821487962#1** |  |  | 3 | 0 |  |  |
| 51821487962 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51821487962 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51821487962 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| **51821503145#1** |  |  | 154 | 28 | 85 | 55 |
| 51821503145 | Atomaton Manual Comment / parse | `run list` | 4 |  |  |  |
| 51821503145 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 51821503145 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 51821503145 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51821503145 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 51821503145 | Atomaton Manual Comment / run | `api graphql` | 47 |  |  |  |
| 51821503145 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/comments` | 23 |  |  |  |
| 51821503145 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n` | 15 |  |  |  |
| 51821503145 | Atomaton Manual Comment / run | `run list` | 12 |  |  |  |
| 51821503145 | Atomaton Manual Comment / run | `issue view` | 11 |  |  |  |
| 51821503145 | Atomaton Manual Comment / run | `api repos/:repo/collaborators/yuma-seno/permission` | 7 |  |  |  |
| 51821503145 | Atomaton Manual Comment / run | `api repos/:repo/pulls/:n` | 4 |  |  |  |
| 51821503145 | Atomaton Manual Comment / run | `pr view` | 4 |  |  |  |
| 51821503145 | Atomaton Manual Comment / run | `api rate_limit` | 2 |  |  |  |
| 51821503145 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/labels` | 2 |  |  |  |
| 51821503145 | Atomaton Manual Comment / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 51821503145 | Atomaton Manual Comment / run | `label create` | 2 |  |  |  |
| 51821503145 | Atomaton Manual Comment / run | `pr list` | 2 |  |  |  |
| 51821503145 | Atomaton Manual Comment / run | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51821503145 | Atomaton Manual Comment / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51821503145 | Atomaton Manual Comment / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51821503145 | Atomaton Manual Comment / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 51821503145 | Atomaton Manual Comment / run | `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` | 1 |  |  |  |
| 51821503145 | Atomaton Manual Comment / run | `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` | 1 |  |  |  |
| 51821503145 | Atomaton Manual Comment / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` | 1 |  |  |  |
| 51821503145 | Atomaton Manual Comment / run | `api repos/:repo/issues` | 1 |  |  |  |
| 51821503145 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 51821503145 | Atomaton Manual Comment / run | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51821503145 | Atomaton Manual Comment / run | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| **51821505362#1** |  |  | 156 | 34 | 99 | 60 |
| 51821505362 | Atomaton Manual Comment / parse | `run list` | 4 |  |  |  |
| 51821505362 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 51821505362 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 51821505362 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51821505362 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 51821505362 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/comments` | 41 |  |  |  |
| 51821505362 | Atomaton Manual Comment / run | `api graphql` | 31 |  |  |  |
| 51821505362 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n` | 22 |  |  |  |
| 51821505362 | Atomaton Manual Comment / run | `run list` | 12 |  |  |  |
| 51821505362 | Atomaton Manual Comment / run | `api rate_limit` | 9 |  |  |  |
| 51821505362 | Atomaton Manual Comment / run | `api repos/:repo/collaborators/yuma-seno/permission` | 8 |  |  |  |
| 51821505362 | Atomaton Manual Comment / run | `api search/issues` | 7 |  |  |  |
| 51821505362 | Atomaton Manual Comment / run | `api repos/:repo/pulls/:n/reviews` | 3 |  |  |  |
| 51821505362 | Atomaton Manual Comment / run | `issue view` | 3 |  |  |  |
| 51821505362 | Atomaton Manual Comment / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 51821505362 | Atomaton Manual Comment / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51821505362 | Atomaton Manual Comment / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 51821505362 | Atomaton Manual Comment / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` | 1 |  |  |  |
| 51821505362 | Atomaton Manual Comment / run | `api repos/:repo/issues` | 1 |  |  |  |
| 51821505362 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 51821505362 | Atomaton Manual Comment / run | `label create` | 1 |  |  |  |
| 51821505362 | Atomaton Manual Comment / run | `pr list` | 1 |  |  |  |
| 51821505362 | Atomaton Manual Comment / run | `workflow run` | 1 |  |  |  |
| **51821663409#1** |  |  | 24 | 4 |  |  |
| 51821663409 | Atomaton Validate PR / machinery | `release download` | 2 |  |  |  |
| 51821663409 | Atomaton Validate PR / machinery | `api repos/:repo/compare/cbb592907092683752d9bfced1df10809e02a43f...892999dae7922eb464186b2521512a153cf6bc3e` | 1 |  |  |  |
| 51821663409 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 51821663409 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 4 |  |  |  |
| 51821663409 | Atomaton Validate PR / validate | `pr view` | 3 |  |  |  |
| 51821663409 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 51821663409 | Atomaton Validate PR / validate | `api repos/:repo/commits/892999dae7922eb464186b2521512a153cf6bc3e/check-runs` | 2 |  |  |  |
| 51821663409 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51821663409 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51821663409 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51821663409 | Atomaton Validate PR / validate | `api repos/:repo/compare/cbb592907092683752d9bfced1df10809e02a43f...892999dae7922eb464186b2521512a153cf6bc3e` | 1 |  |  |  |
| 51821663409 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51821663409 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51821663409 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 51821663409 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **51821749167#1** |  |  | 8 | 1 |  |  |
| 51821749167 | Atomaton Validate PR / validate | `api repos/:repo/commits/4887b58a13c5179420b5738e453f0641e54a0c72/check-runs` | 2 |  |  |  |
| 51821749167 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51821749167 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51821749167 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51821749167 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51821749167 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51821749167 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51821868527#1** |  |  | 3 | 0 |  |  |
| 51821868527 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 51821868527 | Atomaton Check / signal-validation | `api repos/:repo/commits/4887b58a13c5179420b5738e453f0641e54a0c72/check-runs` | 1 |  |  |  |
| 51821868527 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| **51821881240#1** |  |  | 25 | 6 |  |  |
| 51821881240 | Atomaton Merge Queue / advance | `api repos/:repo/issues/:n/comments` | 9 |  |  |  |
| 51821881240 | Atomaton Merge Queue / advance | `pr view` | 4 |  |  |  |
| 51821881240 | Atomaton Merge Queue / advance | `api repos/:repo/commits/892999dae7922eb464186b2521512a153cf6bc3e/statuses` | 2 |  |  |  |
| 51821881240 | Atomaton Merge Queue / advance | `api repos/:repo/pulls` | 2 |  |  |  |
| 51821881240 | Atomaton Merge Queue / advance | `api rate_limit` | 1 |  |  |  |
| 51821881240 | Atomaton Merge Queue / advance | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51821881240 | Atomaton Merge Queue / advance | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51821881240 | Atomaton Merge Queue / advance | `api repos/:repo/commits/892999dae7922eb464186b2521512a153cf6bc3e/check-runs` | 1 |  |  |  |
| 51821881240 | Atomaton Merge Queue / advance | `api repos/:repo/compare/main...892999dae7922eb464186b2521512a153cf6bc3e` | 1 |  |  |  |
| 51821881240 | Atomaton Merge Queue / advance | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51821881240 | Atomaton Merge Queue / advance | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51821881240 | Atomaton Merge Queue / advance | `pr merge` | 1 |  |  |  |
| **51821928042#1** |  |  | 7 | 0 |  |  |
| 51821928042 | Atomaton PR Closed / stop-run | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51821928042 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/commits/892999dae7922eb464186b2521512a153cf6bc3e/check-runs` | 1 |  |  |  |
| 51821928042 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51821928042 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51821928042 | Atomaton PR Closed / strip-turn-labels | `pr view` | 1 |  |  |  |
| 51821928042 | Atomaton PR Closed / reinvoke-origin-agent | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51821928042 | Atomaton PR Closed / reinvoke-origin-agent | `pr view` | 1 |  |  |  |
| **51821889787#1** |  |  | 13 | 1 |  |  |
| 51821889787 | Atomaton Validate PR / machinery | `api repos/:repo/compare/cbb592907092683752d9bfced1df10809e02a43f...14024a350af2dddfc62035f211f45cec966e6b80` | 1 |  |  |  |
| 51821889787 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 51821889787 | Atomaton Validate PR / validate | `api repos/:repo/commits/14024a350af2dddfc62035f211f45cec966e6b80/check-runs` | 2 |  |  |  |
| 51821889787 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51821889787 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51821889787 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51821889787 | Atomaton Validate PR / validate | `api repos/:repo/compare/cbb592907092683752d9bfced1df10809e02a43f...14024a350af2dddfc62035f211f45cec966e6b80` | 1 |  |  |  |
| 51821889787 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51821889787 | Atomaton Validate PR / validate | `release download` | 1 |  |  |  |
| 51821889787 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51821889787 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51821928299#1** |  |  | 1 | 0 |  |  |
| 51821928299 | Atomaton Deploy Entry / hand-off | `workflow run` | 1 |  |  |  |
| **51821967412#1** |  |  | 4 | 0 |  |  |
| 51821967412 | Atomaton Deploy / plan-deploy | `api repos/:repo/compare/cbb592907092683752d9bfced1df10809e02a43f...038a8d10191716cc7f09a65fec95df1dcf478431` | 1 |  |  |  |
| 51821967412 | Atomaton Deploy / plan-deploy | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| 51821967412 | Atomaton Deploy / plan-deploy | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51821967412 | Atomaton Deploy / dispatch-new-tags | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| **51822026684#1** |  |  | 8 | 0 |  |  |
| 51822026684 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 51822026684 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51822026684 | Atomaton Check / signal-validation | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51822026684 | Atomaton Check / signal-validation | `api repos/:repo/commits/14024a350af2dddfc62035f211f45cec966e6b80/check-runs` | 1 |  |  |  |
| 51822026684 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51822026684 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 51822026684 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 51822026684 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **51822184401#1** |  |  | 5 | 1 |  |  |
| 51822184401 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 51822184401 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51822184401 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 51822184401 | Atomaton Manual Comment / parse | `issue comment` | 1 |  |  |  |
| **51822213371#1** |  |  | 3 | 0 |  |  |
| 51822213371 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51822213371 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51822213371 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| **51822213134#1** |  |  | 37 | 6 |  |  |
| 51822213134 | Atomaton Sub-Issue Closed / branch-guard | `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` | 1 |  |  |  |
| 51822213134 | Atomaton Sub-Issue Closed / check | `api graphql` | 1 |  |  |  |
| 51822213134 | Atomaton Sub-Issue Closed / resume-waiting | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51822213134 | Atomaton Sub-Issue Closed / resume-waiting | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51822213134 | Atomaton Sub-Issue Closed / strip-turn-labels | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51822213134 | Atomaton Sub-Issue Closed / strip-turn-labels | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |  |  |  |
| 51822213134 | Atomaton Sub-Issue Closed / stop-run | `api graphql` | 7 |  |  |  |
| 51822213134 | Atomaton Sub-Issue Closed / stop-run | `api repos/:repo/issues/:n/comments` | 4 |  |  |  |
| 51822213134 | Atomaton Sub-Issue Closed / stop-run | `pr list` | 2 |  |  |  |
| 51822213134 | Atomaton Sub-Issue Closed / stop-run | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51822213134 | Atomaton Sub-Issue Closed / stop-run | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51822213134 | Atomaton Sub-Issue Closed / dashboard | `api graphql` | 2 |  |  |  |
| 51822213134 | Atomaton Sub-Issue Closed / prune | `api repos/:repo/issues/:n/comments` | 11 |  |  |  |
| 51822213134 | Atomaton Sub-Issue Closed / prune | `api graphql` | 1 |  |  |  |
| 51822213134 | Atomaton Sub-Issue Closed / prune | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| **51822324479#1** |  |  | 28 | 5 |  |  |
| 51822324479 | Atomaton Validate PR / machinery | `api repos/:repo/compare/cbb592907092683752d9bfced1df10809e02a43f...14024a350af2dddfc62035f211f45cec966e6b80` | 1 |  |  |  |
| 51822324479 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 51822324479 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 7 |  |  |  |
| 51822324479 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 51822324479 | Atomaton Validate PR / validate | `pr view` | 3 |  |  |  |
| 51822324479 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 51822324479 | Atomaton Validate PR / validate | `api repos/:repo/commits/14024a350af2dddfc62035f211f45cec966e6b80/check-runs` | 2 |  |  |  |
| 51822324479 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51822324479 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51822324479 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51822324479 | Atomaton Validate PR / validate | `api repos/:repo/compare/cbb592907092683752d9bfced1df10809e02a43f...14024a350af2dddfc62035f211f45cec966e6b80` | 1 |  |  |  |
| 51822324479 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51822324479 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| 51822324479 | Atomaton Validate PR / validate | `release download` | 1 |  |  |  |
| **51822462307#1** |  |  | 165 | 0 | 174 | 14 |
| 51822462307 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 51822462307 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 150 |  |  |  |
| 51822462307 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 7 |  |  |  |
| 51822462307 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 3 |  |  |  |
| 51822462307 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 51822462307 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **51822453233#1** |  |  | 11 | 1 |  |  |
| 51822453233 | Atomaton Validate PR / validate | `api repos/:repo/commits/ab0a594aa02b2e384d7102a4be9c437ed6d6bd99/check-runs` | 2 |  |  |  |
| 51822453233 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51822453233 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51822453233 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51822453233 | Atomaton Validate PR / validate | `api repos/:repo/compare/cbb592907092683752d9bfced1df10809e02a43f...ab0a594aa02b2e384d7102a4be9c437ed6d6bd99` | 1 |  |  |  |
| 51822453233 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51822453233 | Atomaton Validate PR / validate | `release download` | 1 |  |  |  |
| 51822453233 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51822453233 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51822545380#1** |  |  | 8 | 1 |  |  |
| 51822545380 | Atomaton Validate PR / validate | `api repos/:repo/commits/1ed09469a9afb743bffdb682fd110d0082a2486b/check-runs` | 2 |  |  |  |
| 51822545380 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51822545380 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51822545380 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51822545380 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51822545380 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51822545380 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51822642954#1** |  |  | 14 | 2 |  |  |
| 51822642954 | Atomaton Manual Comment / parse | `run list` | 5 |  |  |  |
| 51822642954 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 51822642954 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 51822642954 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51822642954 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 51822642954 | Atomaton Manual Comment / parse | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51822642954 | Atomaton Manual Comment / parse | `pr view` | 1 |  |  |  |
| 51822642954 | Atomaton Manual Comment / parse | `workflow run` | 1 |  |  |  |
