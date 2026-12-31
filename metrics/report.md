# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-31.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 390 | 1% | 131 | 4,116 | 12 | 10.7 |
| Last 30 days | 1,791 | 1.3% | 73 | 6,191 | 8 | 8.3 |
| Last year | 1,802 | 1.3% | 75 | 6,191 | 8 | 8.3 |
| All time | 1,802 | 1.3% | 75 | 6,191 | 8 | 8.3 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,779 |
| `failed` | 18 |
| `stopped` | 4 |
| `context_limit` | 1 |

## Last 7 days

159 sessions.

**Ran to an end without a report:** 40 of 157 sessions whose last run the core recorded as `completed` — 25.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**200,888,315 tokens** over 153 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**87.5% of that prompt was served from cache**, over the 151 of 153 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 693,323 | 1,940,869 | 20,816,851 | 24,311,443 | 200,888,315 |
| messages per session | 73 | 135 | 217 | 361 | 12,843 |

| agent | sessions | share |
| --- | ---: | ---: |
| `engineer` | 67 | 42.1% |
| `reviewer` | 63 | 39.6% |
| `atomaton` | 18 | 11.3% |
| `designer` | 7 | 4.4% |
| `architect` | 4 | 2.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `read` | 1,434 | 41 | 1 | 2.9% |
| `bash` | 1,238 | 87 | 14 | 7% |
| `grep` | 498 | 16 | 0 | 3.2% |
| `load_skill` | 270 | 3 | 0 | 1.1% |
| `get_job_log` | 256 | 1 | 0 | 0.4% |
| `check_merge_readiness` | 157 | 0 | 0 | 0% |
| `get_issue_comments` | 143 | 0 | 0 | 0% |
| `commit_and_push` | 118 | 0 | 0 | 0% |
| `write` | 112 | 0 | 0 | 0% |
| `get_pr` | 106 | 0 | 0 | 0% |
| `fetch` | 94 | 10 | 0 | 10.6% |
| `edit` | 81 | 0 | 1 | 0% |
| `get_pr_diff` | 76 | 1 | 0 | 1.3% |
| `get_workflow_run` | 70 | 11 | 0 | 15.7% |
| `create_pr` | 59 | 1 | 0 | 1.7% |
| `list_workflow_runs` | 51 | 0 | 0 | 0% |
| `update_pr` | 50 | 2 | 0 | 4% |
| `read_public_thread` | 47 | 0 | 0 | 0% |
| `get_branch` | 42 | 0 | 0 | 0% |
| `get_issue` | 42 | 0 | 0 | 0% |
| `get_check_runs` | 35 | 0 | 0 | 0% |
| `glob` | 33 | 1 | 0 | 3% |
| `get_pr_reviews` | 31 | 1 | 0 | 3.2% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `search_issues` | 24 | 0 | 0 | 0% |
| `merge_pr` | 23 | 5 | 0 | 21.7% |
| `delegate` | 22 | 0 | 0 | 0% |
| `list` | 19 | 1 | 0 | 5.3% |
| `list_pr_review_comments` | 19 | 0 | 0 | 0% |
| `merge_base_into_branch` | 18 | 0 | 2 | 0% |
| `publish_draft` | 18 | 0 | 0 | 0% |
| `request_close_issue` | 17 | 0 | 0 | 0% |
| `delegate_readonly` | 16 | 2 | 0 | 12.5% |
| `list_prs` | 16 | 0 | 0 | 0% |
| `delegate_large` | 9 | 0 | 0 | 0% |
| `get_issue_family` | 9 | 0 | 0 | 0% |
| `search_code` | 9 | 0 | 0 | 0% |
| `create_sub_issue` | 8 | 0 | 0 | 0% |
| `launch_sub_agent` | 7 | 0 | 0 | 0% |
| `sync_branch` | 5 | 0 | 0 | 0% |
| `create_root_issue` | 3 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 3 | 0 | 0 | 0% |
| `search_remote_code` | 2 | 0 | 0 | 0% |
| `list_issues` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 830 | 67% |
| `edit` | 305 | 24.6% |
| `open` | 55 | 4.4% |
| `search` | 33 | 2.7% |
| `verify` | 15 | 1.2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 106 | 39.3% |
| `testing` | 89 | 33% |
| `object-design` | 59 | 21.9% |
| `invariant-shape` | 7 | 2.6% |
| `screenshot` | 5 | 1.9% |
| `visual-design` | 2 | 0.7% |
| `environment` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |

## Last 30 days

679 sessions.

**Ran to an end without a report:** 177 of 671 sessions whose last run the core recorded as `completed` — 26.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**1,003,730,915 tokens** over 898 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.7% of that prompt was served from cache**, over the 893 of 898 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 481,021 | 2,557,124 | 12,266,063 | 27,016,300 | 1,003,730,915 |
| messages per session | 74 | 201 | 350 | 1,458 | 65,774 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 251 | 37% |
| `engineer` | 227 | 33.4% |
| `atomaton` | 171 | 25.2% |
| `architect` | 18 | 2.7% |
| `designer` | 12 | 1.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,947 | 417 | 218 | 3.5% |
| `read` | 6,096 | 87 | 6 | 1.4% |
| `grep` | 3,281 | 52 | 1 | 1.6% |
| `edit` | 1,997 | 47 | 1 | 2.4% |
| `get_issue_comments` | 536 | 1 | 1 | 0.2% |
| `load_skill` | 533 | 3 | 0 | 0.6% |
| `check_merge_readiness` | 528 | 1 | 1 | 0.2% |
| `fetch` | 513 | 41 | 0 | 8% |
| `commit_and_push` | 483 | 27 | 0 | 5.6% |
| `get_pr` | 464 | 2 | 0 | 0.4% |
| `write` | 384 | 10 | 0 | 2.6% |
| `get_check_runs` | 379 | 6 | 0 | 1.6% |
| `get_issue` | 372 | 1 | 0 | 0.3% |
| `create_pr` | 335 | 38 | 0 | 11.3% |
| `list` | 288 | 2 | 0 | 0.7% |
| `get_job_log` | 273 | 1 | 0 | 0.4% |
| `get_pr_diff` | 268 | 2 | 0 | 0.7% |
| `get_branch` | 235 | 1 | 0 | 0.4% |
| `merge_pr` | 215 | 6 | 0 | 2.8% |
| `glob` | 208 | 1 | 0 | 0.5% |
| `request_close_issue` | 204 | 8 | 0 | 3.9% |
| `get_pr_reviews` | 179 | 1 | 0 | 0.6% |
| `update_pr` | 146 | 7 | 0 | 4.8% |
| `create_sub_issue` | 112 | 9 | 0 | 8% |
| `search_code` | 109 | 0 | 0 | 0% |
| `list_pr_review_comments` | 108 | 0 | 0 | 0% |
| `search_issues` | 81 | 0 | 0 | 0% |
| `get_workflow_run` | 80 | 11 | 0 | 13.8% |
| `merge_base_into_branch` | 71 | 6 | 3 | 8.5% |
| `launch_sub_agent` | 67 | 3 | 0 | 4.5% |
| `list_prs` | 64 | 0 | 0 | 0% |
| `list_workflow_runs` | 58 | 0 | 0 | 0% |
| `read_public_thread` | 48 | 0 | 0 | 0% |
| `publish_draft` | 46 | 0 | 0 | 0% |
| `delegate` | 44 | 1 | 0 | 2.3% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `delegate_readonly` | 27 | 2 | 0 | 7.4% |
| `sync_branch` | 26 | 8 | 0 | 30.8% |
| `create_root_issue` | 24 | 2 | 0 | 8.3% |
| `delegate_large` | 19 | 0 | 0 | 0% |
| `search_remote_code` | 16 | 5 | 0 | 31.3% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `get_issue_family` | 9 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 4 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 8,022 | 67.1% |
| `edit` | 1,578 | 13.2% |
| `verify` | 977 | 8.2% |
| `search` | 889 | 7.4% |
| `open` | 481 | 4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 325 | 61% |
| `testing` | 94 | 17.6% |
| `object-design` | 62 | 11.6% |
| `web-search` | 18 | 3.4% |
| `invariant-shape` | 11 | 2.1% |
| `screenshot` | 6 | 1.1% |
| `environment` | 5 | 0.9% |
| `visual-design` | 5 | 0.9% |
| `reference-repos` | 2 | 0.4% |
| `vector-design` | 2 | 0.4% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

## Last year

686 sessions.

**Ran to an end without a report:** 177 of 678 sessions whose last run the core recorded as `completed` — 26.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**1,015,871,573 tokens** over 906 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.6% of that prompt was served from cache**, over the 901 of 906 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 486,266 | 2,557,124 | 12,102,898 | 27,016,300 | 1,015,871,573 |
| messages per session | 74 | 200 | 350 | 1,458 | 66,282 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 254 | 37% |
| `engineer` | 228 | 33.2% |
| `atomaton` | 174 | 25.4% |
| `architect` | 18 | 2.6% |
| `designer` | 12 | 1.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 12,026 | 422 | 221 | 3.5% |
| `read` | 6,157 | 87 | 6 | 1.4% |
| `grep` | 3,311 | 52 | 1 | 1.6% |
| `edit` | 2,005 | 48 | 1 | 2.4% |
| `fetch` | 550 | 45 | 0 | 8.2% |
| `get_issue_comments` | 541 | 1 | 1 | 0.2% |
| `load_skill` | 539 | 3 | 0 | 0.6% |
| `check_merge_readiness` | 531 | 1 | 1 | 0.2% |
| `commit_and_push` | 484 | 27 | 0 | 5.6% |
| `get_pr` | 469 | 2 | 0 | 0.4% |
| `write` | 393 | 14 | 0 | 3.6% |
| `get_check_runs` | 391 | 7 | 0 | 1.8% |
| `get_issue` | 373 | 1 | 0 | 0.3% |
| `create_pr` | 336 | 38 | 0 | 11.3% |
| `list` | 303 | 2 | 0 | 0.7% |
| `get_job_log` | 273 | 1 | 0 | 0.4% |
| `get_pr_diff` | 269 | 2 | 0 | 0.7% |
| `get_branch` | 238 | 1 | 0 | 0.4% |
| `merge_pr` | 215 | 6 | 0 | 2.8% |
| `glob` | 213 | 1 | 0 | 0.5% |
| `request_close_issue` | 204 | 8 | 0 | 3.9% |
| `get_pr_reviews` | 182 | 1 | 0 | 0.5% |
| `update_pr` | 146 | 7 | 0 | 4.8% |
| `create_sub_issue` | 112 | 9 | 0 | 8% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `search_issues` | 81 | 0 | 0 | 0% |
| `get_workflow_run` | 80 | 11 | 0 | 13.8% |
| `merge_base_into_branch` | 71 | 6 | 3 | 8.5% |
| `launch_sub_agent` | 67 | 3 | 0 | 4.5% |
| `list_prs` | 66 | 0 | 0 | 0% |
| `list_workflow_runs` | 58 | 0 | 0 | 0% |
| `read_public_thread` | 48 | 0 | 0 | 0% |
| `publish_draft` | 46 | 0 | 0 | 0% |
| `delegate` | 44 | 1 | 0 | 2.3% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `delegate_readonly` | 28 | 2 | 0 | 7.1% |
| `sync_branch` | 26 | 8 | 0 | 30.8% |
| `create_root_issue` | 24 | 2 | 0 | 8.3% |
| `delegate_large` | 19 | 0 | 0 | 0% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `get_issue_family` | 9 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 8,088 | 67.3% |
| `edit` | 1,582 | 13.2% |
| `verify` | 977 | 8.1% |
| `search` | 894 | 7.4% |
| `open` | 485 | 4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 331 | 61.4% |
| `testing` | 94 | 17.4% |
| `object-design` | 62 | 11.5% |
| `web-search` | 18 | 3.3% |
| `invariant-shape` | 11 | 2% |
| `screenshot` | 6 | 1.1% |
| `environment` | 5 | 0.9% |
| `visual-design` | 5 | 0.9% |
| `reference-repos` | 2 | 0.4% |
| `vector-design` | 2 | 0.4% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

## All time

731 sessions.

**Ran to an end without a report:** 177 of 678 sessions whose last run the core recorded as `completed` — 26.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 45 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**1,015,871,573 tokens** over 906 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.6% of that prompt was served from cache**, over the 901 of 906 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 486,266 | 2,557,124 | 12,102,898 | 27,016,300 | 1,015,871,573 |
| messages per session | 73 | 193 | 326 | 1,458 | 66,528 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 272 | 37.2% |
| `engineer` | 251 | 34.3% |
| `atomaton` | 175 | 23.9% |
| `architect` | 18 | 2.5% |
| `designer` | 13 | 1.8% |
| `automaton` | 1 | 0.1% |
| `engineerr` | 1 | 0.1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 12,026 | 422 | 221 | 3.5% |
| `read` | 6,157 | 87 | 6 | 1.4% |
| `grep` | 3,311 | 52 | 1 | 1.6% |
| `edit` | 2,005 | 48 | 1 | 2.4% |
| `fetch` | 550 | 45 | 0 | 8.2% |
| `get_issue_comments` | 541 | 1 | 1 | 0.2% |
| `load_skill` | 539 | 3 | 0 | 0.6% |
| `check_merge_readiness` | 531 | 1 | 1 | 0.2% |
| `commit_and_push` | 484 | 27 | 0 | 5.6% |
| `get_pr` | 469 | 2 | 0 | 0.4% |
| `write` | 393 | 14 | 0 | 3.6% |
| `get_check_runs` | 391 | 7 | 0 | 1.8% |
| `get_issue` | 373 | 1 | 0 | 0.3% |
| `create_pr` | 336 | 38 | 0 | 11.3% |
| `list` | 303 | 2 | 0 | 0.7% |
| `get_job_log` | 273 | 1 | 0 | 0.4% |
| `get_pr_diff` | 269 | 2 | 0 | 0.7% |
| `get_branch` | 238 | 1 | 0 | 0.4% |
| `merge_pr` | 215 | 6 | 0 | 2.8% |
| `glob` | 213 | 1 | 0 | 0.5% |
| `request_close_issue` | 204 | 8 | 0 | 3.9% |
| `get_pr_reviews` | 182 | 1 | 0 | 0.5% |
| `update_pr` | 146 | 7 | 0 | 4.8% |
| `create_sub_issue` | 112 | 9 | 0 | 8% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `search_issues` | 81 | 0 | 0 | 0% |
| `get_workflow_run` | 80 | 11 | 0 | 13.8% |
| `merge_base_into_branch` | 71 | 6 | 3 | 8.5% |
| `launch_sub_agent` | 67 | 3 | 0 | 4.5% |
| `list_prs` | 66 | 0 | 0 | 0% |
| `list_workflow_runs` | 58 | 0 | 0 | 0% |
| `read_public_thread` | 48 | 0 | 0 | 0% |
| `publish_draft` | 46 | 0 | 0 | 0% |
| `delegate` | 44 | 1 | 0 | 2.3% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `delegate_readonly` | 28 | 2 | 0 | 7.1% |
| `sync_branch` | 26 | 8 | 0 | 30.8% |
| `create_root_issue` | 24 | 2 | 0 | 8.3% |
| `delegate_large` | 19 | 0 | 0 | 0% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `get_issue_family` | 9 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 8,088 | 67.3% |
| `edit` | 1,582 | 13.2% |
| `verify` | 977 | 8.1% |
| `search` | 894 | 7.4% |
| `open` | 485 | 4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 331 | 61.4% |
| `testing` | 94 | 17.4% |
| `object-design` | 62 | 11.5% |
| `web-search` | 18 | 3.3% |
| `invariant-shape` | 11 | 2% |
| `screenshot` | 6 | 1.1% |
| `environment` | 5 | 0.9% |
| `visual-design` | 5 | 0.9% |
| `reference-repos` | 2 | 0.4% |
| `vector-design` | 2 | 0.4% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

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
| `atomaton-github-mcp/check_merge_readiness` | 107 | 1012 | 9.5 | `api graphql` 140, `pr view` 115, `api repos/:repo/actions/runs` 107, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 107, `api repos/:repo/issues/:n/comments` 107, `api repos/:repo/pulls/:n/files` 107, `api repos/:repo/rules/branches/main` 68, `api repos/:repo/rules/branches/atomaton/issue-543` 36, `api repos/:repo/collaborators/yuma-seno/permission` 7, `api repos/:repo/commits/4887b58a13c5179420b5738e453f0641e54a0c72/check-runs` 4, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 4, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 4, `api repos/:repo/commits/980542d20a3395ee4f1de93c93f8693ace63489a/check-runs` 4, `api repos/:repo/compare/atomaton/issue-543...980542d20a3395ee4f1de93c93f8693ace63489a` 4, `api repos/:repo/compare/main...4887b58a13c5179420b5738e453f0641e54a0c72` 4, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 4, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 4, `api repos/:repo/commits/0474e75b78f17152be6e910d1835c97dda6b1e69/check-runs` 3, `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` 3, `api repos/:repo/commits/6447ce738f95345af1ce40fd556599ce34dd3f62/check-runs` 3, `api repos/:repo/commits/ab0a594aa02b2e384d7102a4be9c437ed6d6bd99/check-runs` 3, `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` 3, `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` 3, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 3, `api repos/:repo/compare/atomaton/issue-543...6447ce738f95345af1ce40fd556599ce34dd3f62` 3, `api repos/:repo/compare/atomaton/issue-543...ac66932d21d93d9d2f2d38ad904b95a7724312b0` 3, `api repos/:repo/compare/main...0474e75b78f17152be6e910d1835c97dda6b1e69` 3, `api repos/:repo/compare/main...1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca` 3, `api repos/:repo/compare/main...ab0a594aa02b2e384d7102a4be9c437ed6d6bd99` 3, `api repos/:repo/compare/main...abfed79ed75f95d4e4e99e122d1bfc6819cc9b72` 3, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 3, `api repos/:repo/rules/branches/atomaton/issue-509` 3, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 2, `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` 2, `api repos/:repo/commits/2af6872e317cce4dc5d9c2c6558faa313b03841d/check-runs` 2, `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` 2, `api repos/:repo/commits/414e14da4b681168c159f09d21ddbbb836ab29a9/check-runs` 2, `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` 2, `api repos/:repo/commits/80eb2749de54cf4b0776614e4ef3e69dae014045/check-runs` 2, `api repos/:repo/commits/9bdb71727d40183157860bea35be5d1724b75f78/check-runs` 2, `api repos/:repo/commits/9e9d97adf5567f3d19fc8902b4849759011b1d2f/check-runs` 2, `api repos/:repo/commits/a37026d098035b7b85844867bbda66e070788be8/check-runs` 2, `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` 2, `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` 2, `api repos/:repo/commits/c99d530faea9b7cf26b2cfac9215a9d376439d02/check-runs` 2, `api repos/:repo/commits/d34c0ec59c680ba32ed441d6a03ac596903002cc/check-runs` 2, `api repos/:repo/commits/d906d5e07a71b43bd43c86fbb99be8567d1f5e3d/check-runs` 2, `api repos/:repo/commits/d96ff166c1b76c76b1eba515f7287374fda1e0d8/check-runs` 2, `api repos/:repo/commits/f4e14dc4ea2b85164713145d592910bb08fc1751/check-runs` 2, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 2, `api repos/:repo/compare/atomaton/issue-543...2af6872e317cce4dc5d9c2c6558faa313b03841d` 2, `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` 2, `api repos/:repo/compare/atomaton/issue-543...414e14da4b681168c159f09d21ddbbb836ab29a9` 2, `api repos/:repo/compare/atomaton/issue-543...80eb2749de54cf4b0776614e4ef3e69dae014045` 2, `api repos/:repo/compare/atomaton/issue-543...9e9d97adf5567f3d19fc8902b4849759011b1d2f` 2, `api repos/:repo/compare/atomaton/issue-543...a37026d098035b7b85844867bbda66e070788be8` 2, `api repos/:repo/compare/atomaton/issue-543...c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f` 2, `api repos/:repo/compare/atomaton/issue-543...c99d530faea9b7cf26b2cfac9215a9d376439d02` 2, `api repos/:repo/compare/atomaton/issue-543...d906d5e07a71b43bd43c86fbb99be8567d1f5e3d` 2, `api repos/:repo/compare/atomaton/issue-543...d96ff166c1b76c76b1eba515f7287374fda1e0d8` 2, `api repos/:repo/compare/atomaton/issue-543...f4e14dc4ea2b85164713145d592910bb08fc1751` 2, `api repos/:repo/compare/main...225398385853670c2f0dc6552c91aa79de116fe3` 2, `api repos/:repo/compare/main...5ffe6f641cf2bd8fff6e10e347030be52c1777a5` 2, `api repos/:repo/compare/main...9bdb71727d40183157860bea35be5d1724b75f78` 2, `api repos/:repo/compare/main...b3907518917b4a0731544f2b7c6631958285dad9` 2, `api repos/:repo/compare/main...d34c0ec59c680ba32ed441d6a03ac596903002cc` 2, `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/1ed09469a9afb743bffdb682fd110d0082a2486b/check-runs` 1, `api repos/:repo/commits/2b2b343c0e51b4d4f469184217e36a4a6d42c7c2/check-runs` 1, `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` 1, `api repos/:repo/commits/3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` 1, `api repos/:repo/commits/494e0b0d8941f4d33f38380587ae98dd79b61f34/check-runs` 1, `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` 1, `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` 1, `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` 1, `api repos/:repo/commits/5364b6d9ce144bad3d99a34a4d6deae44d261af9/check-runs` 1, `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` 1, `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` 1, `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` 1, `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` 1, `api repos/:repo/commits/78801e45b53117ff091311f83b549d0ea7b04fa2/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/9b8c5ee6f184e65bd0ed2cebe41f456d983b5545/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a73f032d93b8199398328196df309ef44f252784/check-runs` 1, `api repos/:repo/commits/a7eeab8ebd3830e5a3a7ca44025afbc78e028139/check-runs` 1, `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` 1, `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` 1, `api repos/:repo/commits/c3a5195f7b34bca357ddf371bb98b4b4f453f583/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` 1, `api repos/:repo/commits/db8a7698d6c52ea4bc5d83228b19b74ebeb0a883/check-runs` 1, `api repos/:repo/commits/decbde6a4d587e92e8e60f570f200fedc2934669/check-runs` 1, `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...4af3941fafbebd5db62a23d919634ddda7455894` 1, `api repos/:repo/compare/atomaton/issue-543...2b2b343c0e51b4d4f469184217e36a4a6d42c7c2` 1, `api repos/:repo/compare/atomaton/issue-543...494e0b0d8941f4d33f38380587ae98dd79b61f34` 1, `api repos/:repo/compare/atomaton/issue-543...c3a5195f7b34bca357ddf371bb98b4b4f453f583` 1, `api repos/:repo/compare/atomaton/issue-543...decbde6a4d587e92e8e60f570f200fedc2934669` 1, `api repos/:repo/compare/main...040b8f560bb85a6b4f5f069e7677f404cea7250a` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...1ed09469a9afb743bffdb682fd110d0082a2486b` 1, `api repos/:repo/compare/main...37166af51b875363cfe678b7b29179c135ea71fa` 1, `api repos/:repo/compare/main...3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6` 1, `api repos/:repo/compare/main...4a4b400cc9cede40a72a6b95993951930220c5ca` 1, `api repos/:repo/compare/main...50bf354e2f99b9ababa88659b6c747e2f6361513` 1, `api repos/:repo/compare/main...5364b6d9ce144bad3d99a34a4d6deae44d261af9` 1, `api repos/:repo/compare/main...5629677218ce7531355b0ebf86d397a9e5e9be83` 1, `api repos/:repo/compare/main...5bd062dcd027895a2d772ca84c1d128289181355` 1, `api repos/:repo/compare/main...679af2eec6162df67e3151f3ae33f01fa1752286` 1, `api repos/:repo/compare/main...6a30a33a4eba67530b4d2c568b49961682c46928` 1, `api repos/:repo/compare/main...78801e45b53117ff091311f83b549d0ea7b04fa2` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8969f116d1143a0a30576d462243b03fc9442647` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...9b8c5ee6f184e65bd0ed2cebe41f456d983b5545` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...a73f032d93b8199398328196df309ef44f252784` 1, `api repos/:repo/compare/main...a7eeab8ebd3830e5a3a7ca44025afbc78e028139` 1, `api repos/:repo/compare/main...b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf` 1, `api repos/:repo/compare/main...bbca84cd72bce038a0be4955e3af5eac3fb5c50e` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...d4e1b3855304204b6672b13d98be78745e452b5f` 1, `api repos/:repo/compare/main...db8a7698d6c52ea4bc5d83228b19b74ebeb0a883` 1, `api repos/:repo/compare/main...e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `run list` 1 |
| `atomaton-github-mcp/commit_and_push` | 64 | 649 | 10.1 | `api graphql` 139, `api repos/:repo/issues/:n/comments` 139, `api repos/:repo/issues/:n` 132, `pr list` 64, `api repos/:repo/pulls/:n/files` 37, `run list` 37, `workflow run` 37, `api repos/:repo/collaborators/yuma-seno/permission` 18, `api repos/:repo/actions/runs/:n/jobs` 8, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 7, `api repos/:repo/pulls` 7, `api repos/:repo/git/matching-refs/heads/atomaton/issue-550` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-566` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-568` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-569` 1, `api repos/:repo/git/refs` 1 |
| `atomaton-github-mcp/get_issue_comments` | 162 | 634 | 3.9 | `api graphql` 472, `issue view` 162 |
| `atomaton-github-mcp/merge_pr` | 23 | 581 | 25.3 | `api repos/:repo/issues/:n/comments` 151, `api graphql` 123, `api repos/:repo/issues/:n` 91, `workflow run` 26, `pr view` 20, `api repos/:repo/actions/runs` 18, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 18, `api repos/:repo/pulls/:n/files` 18, `api repos/:repo/pulls` 13, `pr merge` 13, `api repos/:repo/rules/branches/main` 12, `api repos/:repo/collaborators/yuma-seno/permission` 10, `workflow view` 8, `api repos/:repo/rules/branches/atomaton/issue-543` 5, `issue comment` 5, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/414e14da4b681168c159f09d21ddbbb836ab29a9/check-runs` 1, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 1, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a37026d098035b7b85844867bbda66e070788be8/check-runs` 1, `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` 1, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/commits/f4e14dc4ea2b85164713145d592910bb08fc1751/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 1, `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` 1, `api repos/:repo/compare/atomaton/issue-543...414e14da4b681168c159f09d21ddbbb836ab29a9` 1, `api repos/:repo/compare/atomaton/issue-543...a37026d098035b7b85844867bbda66e070788be8` 1, `api repos/:repo/compare/atomaton/issue-543...ac66932d21d93d9d2f2d38ad904b95a7724312b0` 1, `api repos/:repo/compare/atomaton/issue-543...f4e14dc4ea2b85164713145d592910bb08fc1751` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 1, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/refs/heads/atomaton/issue-569` 1, `api repos/:repo/rules/branches/atomaton/issue-509` 1 |
| `atomaton-github-mcp/request_close_issue` | 17 | 485 | 28.5 | `api graphql` 193, `api repos/:repo/issues/:n/comments` 149, `api repos/:repo/issues/:n` 50, `issue comment` 23, `issue view` 17, `run list` 16, `issue close` 9, `api repos/:repo/collaborators/yuma-seno/permission` 6, `workflow run` 5, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-566` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-569` 1 |
| `atomaton-github-mcp/create_pr` | 26 | 441 | 17.0 | `api repos/:repo/issues/:n/comments` 103, `api graphql` 85, `api repos/:repo/issues/:n` 61, `api repos/:repo/issues/comments/:n` 25, `api repos/:repo/collaborators` 24, `api repos/:repo/pulls/:n/files` 24, `issue comment` 24, `pr create` 24, `run list` 24, `workflow run` 24, `api repos/:repo/actions/runs/:n/jobs` 9, `api repos/:repo/pulls` 7, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 6, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1 |
| `atomaton-search-mcp/search_issues` | 23 | 267 | 11.6 | `api repos/:repo/issues/:n/comments` 135, `api repos/:repo/issues` 52, `api repos/:repo/issues/comments` 35, `api repos/:repo/issues/:n` 19, `api graphql` 15, `api repos/:repo/collaborators/yuma-seno/permission` 6, `api rate_limit` 5 |
| `atomaton-github-mcp/get_job_log` | 258 | 258 | 1.0 | `api repos/:repo/actions/jobs/:n/logs` 258 |
| `atomaton-github-mcp/get_issue` | 60 | 244 | 4.1 | `api graphql` 184, `issue view` 60 |
| `atomaton-github-mcp/update_pr` | 29 | 240 | 8.3 | `api repos/:repo/issues/:n` 68, `api repos/:repo/issues/:n/comments` 58, `api graphql` 30, `api repos/:repo/collaborators` 28, `pr edit` 28, `pr view` 28 |
| `atomaton-github-mcp/get_workflow_run` | 70 | 140 | 2.0 | `api repos/:repo/actions/runs/:n` 70, `api repos/:repo/actions/runs/:n/jobs` 70 |
| `atomaton-mcp-server/launch_sub_agent` | 7 | 115 | 16.4 | `api graphql` 26, `api repos/:repo/issues/:n/comments` 22, `api repos/:repo/issues/:n` 20, `issue comment` 11, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 10, `api repos/:repo/collaborators/yuma-seno/permission` 6, `workflow run` 6, `api repos/:repo/git/ref/heads/atomaton/issue-543` 5, `workflow view` 5, `api repos/:repo/git/ref/heads/atomaton/issue-509` 2, `issue edit` 1, `label create` 1 |
| `atomaton-github-mcp/create_sub_issue` | 8 | 94 | 11.8 | `api graphql` 31, `api repos/:repo/issues/:n` 15, `api repos/:repo/issues/:n/comments` 15, `api repos/:repo/collaborators` 8, `issue create` 8, `issue list` 8, `label create` 8, `api repos/:repo/collaborators/yuma-seno/permission` 1 |
| `atomaton-github-mcp/get_pr` | 93 | 93 | 1.0 | `pr view` 93 |
| `atomaton-github-public-mcp/read_public_thread` | 43 | 91 | 2.1 | `api repos/:repo/issues/:n` 43, `api repos/:repo/issues/:n/comments` 43, `api repos/:repo/pulls/:n/reviews` 5 |
| `atomaton-github-mcp/merge_base_into_branch` | 17 | 83 | 4.9 | `pr view` 14, `pr list` 12, `api repos/:repo/issues/:n/comments` 11, `api repos/:repo/pulls/:n/files` 10, `run list` 10, `workflow run` 10, `api graphql` 7, `api repos/:repo/actions/runs/:n/jobs` 7, `api repos/:repo/collaborators/yuma-seno/permission` 1, `api repos/:repo/issues/:n` 1 |
| `atomaton-github-mcp/get_pr_diff` | 67 | 67 | 1.0 | `api repos/:repo/pulls/:n` 67 |
| `atomaton-github-mcp/edit_sub_issue_body` | 3 | 56 | 18.7 | `api graphql` 18, `api repos/:repo/issues/:n` 15, `api repos/:repo/issues/:n/comments` 15, `api repos/:repo/collaborators` 3, `issue edit` 3, `api repos/:repo/collaborators/yuma-seno/permission` 2 |
| `atomaton-github-public-mcp/search_public_issues` | 26 | 52 | 2.0 | `api rate_limit` 26, `api search/issues` 26 |
| `atomaton-github-mcp/create_root_issue` | 3 | 45 | 15.0 | `api repos/:repo/issues/:n/comments` 15, `api graphql` 9, `api repos/:repo/issues/:n` 6, `issue list` 6, `api repos/:repo/collaborators` 3, `issue create` 3, `workflow run` 3 |
| `atomaton-github-mcp/get_pr_reviews` | 39 | 39 | 1.0 | `pr view` 39 |
| `atomaton-github-mcp/list_workflow_runs` | 34 | 34 | 1.0 | `api repos/:repo/actions/runs` 24, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 10 |
| `atomaton-github-mcp/get_branch` | 30 | 30 | 1.0 | `api repos/:repo/branches/atomaton/issue-565` 7, `api repos/:repo/branches/atomaton/issue-514` 5, `api repos/:repo/branches/atomaton/issue-543` 4, `api repos/:repo/branches/main` 4, `api repos/:repo/branches/atomaton/issue-550` 3, `api repos/:repo/branches/atomaton/issue-509` 1, `api repos/:repo/branches/atomaton/issue-511` 1, `api repos/:repo/branches/atomaton/issue-529` 1, `api repos/:repo/branches/atomaton/issue-530` 1, `api repos/:repo/branches/atomaton/issue-566` 1, `api repos/:repo/branches/atomaton/issue-568` 1, `api repos/:repo/branches/business-docs` 1 |
| `atomaton-github-mcp/list_pr_review_comments` | 20 | 20 | 1.0 | `api repos/:repo/pulls/:n/comments` 20 |
| `atomaton-github-mcp/list_prs` | 12 | 17 | 1.4 | `pr list` 12, `api graphql` 5 |
| `atomaton-github-mcp/get_check_runs` | 16 | 16 | 1.0 | `api repos/:repo/commits/atomaton/issue-514/check-runs` 2, `api repos/:repo/commits/atomaton/issue-566/check-runs` 2, `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` 1, `api repos/:repo/commits/7fbbf76cb5c11efd514e83a6f17dca9d33a35ec6/check-runs` 1, `api repos/:repo/commits/abfed79/check-runs` 1, `api repos/:repo/commits/atomaton/issue-509/check-runs` 1, `api repos/:repo/commits/atomaton/issue-510/check-runs` 1, `api repos/:repo/commits/atomaton/issue-511/check-runs` 1, `api repos/:repo/commits/atomaton/issue-543/check-runs` 1, `api repos/:repo/commits/atomaton/issue-568/check-runs` 1, `api repos/:repo/commits/atomaton/update-v0.45.48/check-runs` 1, `api repos/:repo/commits/b1fd1ff43f2373e064463039c677963b4e95f84c/check-runs` 1, `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` 1, `api repos/:repo/commits/fbdbcee89b790a3683a574d20505769d70099f4a/check-runs` 1 |
| `atomaton-attachments-mcp/publish_draft` | 13 | 11 | 0.8 | `api repos/:repo/issues/:n` 4, `api graphql` 3, `api repos/:repo/issues/:n/comments` 3, `api repos/:repo/collaborators/yuma-seno/permission` 1 |
| `atomaton-github-mcp/open_base_edit_pr` | 1 | 11 | 11.0 | `api repos/:repo/issues/:n/comments` 3, `api repos/:repo/issues/:n` 2, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/comments/:n` 1, `api repos/:repo/pulls/:n/files` 1, `pr create` 1, `run list` 1, `workflow run` 1 |
| `atomaton-github-mcp/search_remote_code` | 1 | 5 | 5.0 | `api rate_limit` 3, `search code` 2 |
| `atomaton-github-mcp/list_issues` | 1 | 1 | 1.0 | `issue list` 1 |
| `atomaton-files-mcp/read` | 1686 | 0 | 0.0 |  |
| `atomaton-shell-mcp/bash@untrusted` | 1230 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep` | 491 | 0 | 0.0 |  |
| `atomaton-files-mcp/read@untrusted` | 380 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep@untrusted` | 254 | 0 | 0.0 |  |
| `atomaton-web-mcp/fetch` | 84 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit` | 80 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob` | 40 | 0 | 0.0 |  |
| `atomaton-files-mcp/write` | 34 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_readonly` | 22 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob@untrusted` | 20 | 0 | 0.0 |  |
| `atomaton-files-mcp/list@untrusted` | 19 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit@untrusted` | 15 | 0 | 0.0 |  |
| `atomaton-search-mcp/search_code` | 15 | 0 | 0.0 |  |
| `atomaton-github-mcp/get_issue_family` | 12 | 0 | 0.0 |  |
| `atomaton-files-mcp/list` | 10 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate` | 9 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_large` | 9 | 0 | 0.0 |  |
| `atomaton-files-mcp/write@untrusted` | 5 | 0 | 0.0 |  |
| `atomaton-github-mcp/sync_branch` | 5 | 0 | 0.0 |  |

### Last hour, all runs

| workflow | endpoint | calls |
| --- | --- | --- |
| **Atomaton Runner** | (all) | 592 |
| Atomaton Runner | `api repos/:repo/issues/:n/comments` | 235 |
| Atomaton Runner | `api graphql` | 113 |
| Atomaton Runner | `api repos/:repo/issues/:n` | 81 |
| Atomaton Runner | `run list` | 27 |
| Atomaton Runner | `pr view` | 19 |
| Atomaton Runner | `api repos/:repo/rules/branches/atomaton/issue-543` | 10 |
| Atomaton Runner | `api repos/:repo/collaborators/yuma-seno/permission` | 9 |
| Atomaton Runner | `api repos/:repo/commits/d906d5e07a71b43bd43c86fbb99be8567d1f5e3d/check-runs` | 9 |
| Atomaton Runner | `api repos/:repo/pulls/:n/files` | 9 |
| Atomaton Runner | `api repos/:repo/actions/runs` | 8 |
| Atomaton Runner | `api repos/:repo/pulls/:n` | 7 |
| Atomaton Runner | `issue view` | 7 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n` | 6 |
| Atomaton Runner | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 6 |
| Atomaton Runner | `api repos/:repo/compare/atomaton/issue-543...d906d5e07a71b43bd43c86fbb99be8567d1f5e3d` | 6 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n/jobs` | 5 |
| Atomaton Runner | `pr list` | 5 |
| Atomaton Runner | `workflow run` | 5 |
| Atomaton Runner | `api rate_limit` | 4 |
| Atomaton Runner | `api repos/:repo/issues/comments/:n` | 4 |
| Atomaton Runner | `api repos/:repo/collaborators` | 3 |
| Atomaton Runner | `api repos/:repo/pulls/:n/comments` | 2 |
| Atomaton Runner | `api repos/:repo/pulls/:n/reviews` | 2 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/01-flow.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/02-decide.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/03-yours.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/04-changes.png` | 1 |
| Atomaton Runner | `api repos/:repo/actions/jobs/:n/logs` | 1 |
| Atomaton Runner | `api repos/:repo/branches/atomaton/issue-568` | 1 |
| Atomaton Runner | `api repos/:repo/commits/atomaton/issue-568/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/commits/c99d530faea9b7cf26b2cfac9215a9d376439d02/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/issues` | 1 |
| Atomaton Runner | `pr edit` | 1 |
| **Atomaton Patrol** | (all) | 219 |
| Atomaton Patrol | `api graphql` | 68 |
| Atomaton Patrol | `api repos/:repo/issues/:n/comments` | 63 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 21 |
| Atomaton Patrol | `api repos/:repo/issues/:n` | 15 |
| Atomaton Patrol | `api repos/:repo/actions/runs/:n` | 13 |
| Atomaton Patrol | `api rate_limit` | 11 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 4 |
| Atomaton Patrol | `api repos/:repo/issues` | 4 |
| Atomaton Patrol | `run list` | 4 |
| Atomaton Patrol | `api repos/:repo/commits/659e48e5a1eb53e8d07d4dbfc9d95b6cc2dd0854/check-runs` | 2 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 2 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 2 |
| Atomaton Patrol | `issue list` | 2 |
| Atomaton Patrol | `pr view` | 2 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 1 |
| Atomaton Patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Patrol | `api repos/:repo/issues/:n/labels` | 1 |
| Atomaton Patrol | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |
| Atomaton Patrol | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |
| Atomaton Patrol | `label create` | 1 |
| **Atomaton Validate PR** | (all) | 130 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/comments` | 20 |
| Atomaton Validate PR | `pr view` | 15 |
| Atomaton Validate PR | `api repos/:repo/issues/:n` | 9 |
| Atomaton Validate PR | `release download` | 9 |
| Atomaton Validate PR | `run list` | 8 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/atomaton/issue-543` | 6 |
| Atomaton Validate PR | `workflow run` | 6 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n` | 5 |
| Atomaton Validate PR | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 5 |
| Atomaton Validate PR | `api repos/:repo/check-runs` | 5 |
| Atomaton Validate PR | `api repos/:repo/commits/659e48e5a1eb53e8d07d4dbfc9d95b6cc2dd0854/check-runs` | 5 |
| Atomaton Validate PR | `workflow view` | 5 |
| Atomaton Validate PR | `api repos/:repo/commits/d906d5e07a71b43bd43c86fbb99be8567d1f5e3d/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/f9511b0f6af38ce6044ebb47fc9d0d1d13a99fc5/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n/jobs` | 3 |
| Atomaton Validate PR | `api repos/:repo/check-runs/:n` | 3 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/main` | 3 |
| Atomaton Validate PR | `issue list` | 3 |
| Atomaton Validate PR | `api repos/:repo/commits/491ba2ad8eeee4230b92c91d73ff9180d5cb180a/check-runs` | 2 |
| Atomaton Validate PR | `api repos/:repo/commits/49df04e88606aa4c1589cd7c0721f42efa253771/check-runs` | 2 |
| Atomaton Validate PR | `api repos/:repo/compare/16805f2d0acd0babe18f4d07d1082afd5b47a445...f9511b0f6af38ce6044ebb47fc9d0d1d13a99fc5` | 2 |
| Atomaton Validate PR | `api graphql` | 1 |
| Atomaton Validate PR | `api repos/:repo/commits/f9511b0f6af38ce6044ebb47fc9d0d1d13a99fc5/statuses` | 1 |
| Atomaton Validate PR | `api repos/:repo/compare/16805f2d0acd0babe18f4d07d1082afd5b47a445...491ba2ad8eeee4230b92c91d73ff9180d5cb180a` | 1 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/labels` | 1 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |
| Atomaton Validate PR | `label create` | 1 |
| **Atomaton Check** | (all) | 36 |
| Atomaton Check | `api repos/:repo/issues/:n` | 8 |
| Atomaton Check | `api repos/:repo/issues/:n/comments` | 8 |
| Atomaton Check | `api graphql` | 6 |
| Atomaton Check | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |
| Atomaton Check | `api repos/:repo/commits/:sha/branches-where-head` | 2 |
| Atomaton Check | `api repos/:repo/pulls/:n/files` | 2 |
| Atomaton Check | `pr view` | 2 |
| Atomaton Check | `run list` | 2 |
| Atomaton Check | `workflow run` | 2 |
| Atomaton Check | `api repos/:repo/commits/659e48e5a1eb53e8d07d4dbfc9d95b6cc2dd0854/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/d906d5e07a71b43bd43c86fbb99be8567d1f5e3d/check-runs` | 1 |

Total: 977 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2026-12-31 12:00 | 23 | 1922 | 433 | Atomaton Check: 91, Atomaton Patrol: 310, Atomaton Validate PR: 174, Atomaton New Release: 2, Atomaton Runner: 1345 |
| 2026-12-31 13:00 | 3 | 220 | 68 | Atomaton Patrol: 218, Atomaton New Release: 2 |
| 2026-12-31 14:00 | 6 | 587 | 145 | Atomaton Patrol: 187, Atomaton Manual Comment: 226, Atomaton Runner: 172, Atomaton New Release: 2 |
| 2026-12-31 15:00 | 12 | 915 | 235 | Atomaton Manual Comment: 161, Atomaton Patrol: 274, Atomaton Validate PR: 86, Atomaton Check: 37, Atomaton Runner: 355, Atomaton New Release: 2 |
| 2026-12-31 16:00 | 11 | 1043 | 230 | Atomaton Patrol: 347, Atomaton Validate PR: 66, Atomaton Check: 36, Atomaton New Release: 2, Atomaton Runner: 592 |
| 2026-12-31 17:00 | 5 | 84 | 10 | Atomaton Patrol: 20, Atomaton Validate PR: 64 |

### Quotas by hour

Lowest `remaining` / `limit` GitHub returned in the hour. Jobs read it now and then, not after every call, so the real low can be lower. `unknown`: not read in that hour. A quota is shared by everything that uses its token, so figures of two repositories are not to be added.

| hour (UTC) | github.token core | github.token graphql | github.token search | github.token code_search | ATOMATON_UPDATE_TOKEN core | ATOMATON_UPDATE_TOKEN graphql |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-31 12:00 | 4651 / 5000 | 4690 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 13:00 | 4974 / 5000 | 4851 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 14:00 | 4930 / 5000 | 4930 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 15:00 | 4899 / 5000 | 4926 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 16:00 | 4864 / 5000 | 4943 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 17:00 | 4880 / 5000 | 4927 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
| **52990982709#1** |  |  | 168 | 40 | 42 | -49 |
| 52990982709 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 33 |  |  |  |
| 52990982709 | Atomaton Runner / run | `api graphql` | 31 |  |  |  |
| 52990982709 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 24 |  |  |  |
| 52990982709 | Atomaton Runner / run | `run list` | 12 |  |  |  |
| 52990982709 | Atomaton Runner / run | `pr view` | 11 |  |  |  |
| 52990982709 | Atomaton Runner / run | `api repos/:repo/actions/jobs/:n/logs` | 10 |  |  |  |
| 52990982709 | Atomaton Runner / run | `api repos/:repo/commits/c99d530faea9b7cf26b2cfac9215a9d376439d02/check-runs` | 6 |  |  |  |
| 52990982709 | Atomaton Runner / run | `api repos/:repo/rules/branches/atomaton/issue-543` | 6 |  |  |  |
| 52990982709 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 4 |  |  |  |
| 52990982709 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 4 |  |  |  |
| 52990982709 | Atomaton Runner / run | `api repos/:repo/compare/atomaton/issue-543...c99d530faea9b7cf26b2cfac9215a9d376439d02` | 4 |  |  |  |
| 52990982709 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 4 |  |  |  |
| 52990982709 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 3 |  |  |  |
| 52990982709 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 3 |  |  |  |
| 52990982709 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52990982709 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 52990982709 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 52990982709 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 52990982709 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 52990982709 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 52990982709 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 52990982709 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 52990982709 | Atomaton Runner / run | `label create` | 1 |  |  |  |
| 52990982709 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 52990982709 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **52992422283#1** |  |  | 8 | 1 |  |  |
| 52992422283 | Atomaton Validate PR / validate | `api repos/:repo/commits/bcad03f37a8a4ba2f5ca9158e7f2ea22ae4f1fb3/check-runs` | 2 |  |  |  |
| 52992422283 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 52992422283 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 52992422283 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| 52992422283 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 52992422283 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 52992422283 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **52992587527#1** |  |  | 18 | 0 |  |  |
| 52992587527 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 52992587527 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 52992587527 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 52992587527 | Atomaton Check / signal-validation | `api graphql` | 3 |  |  |  |
| 52992587527 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n/comments` | 3 |  |  |  |
| 52992587527 | Atomaton Check / signal-validation | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52992587527 | Atomaton Check / signal-validation | `api repos/:repo/commits/bcad03f37a8a4ba2f5ca9158e7f2ea22ae4f1fb3/check-runs` | 1 |  |  |  |
| 52992587527 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 52992587527 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 52992587527 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 52992587527 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **52992972316#1** |  |  | 24 | 5 |  |  |
| 52992972316 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 7 |  |  |  |
| 52992972316 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 52992972316 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 52992972316 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 2 |  |  |  |
| 52992972316 | Atomaton Validate PR / validate | `api repos/:repo/commits/bcad03f37a8a4ba2f5ca9158e7f2ea22ae4f1fb3/check-runs` | 2 |  |  |  |
| 52992972316 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 52992972316 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 52992972316 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 52992972316 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| 52992972316 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| **52995913503#1** |  |  | 148 | 65 | 26 | 11 |
| 52995913503 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 52995913503 | Atomaton Patrol / prune-rescue | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 52995913503 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 10 |  |  |  |
| 52995913503 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 52995913503 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 52995913503 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 52995913503 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 58 |  |  |  |
| 52995913503 | Atomaton Patrol / patrol | `api graphql` | 34 |  |  |  |
| 52995913503 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs/:n` | 13 |  |  |  |
| 52995913503 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 7 |  |  |  |
| 52995913503 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 52995913503 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 52995913503 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 52995913503 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 52995913503 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 52995913503 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52995913503 | Atomaton Patrol / patrol | `api repos/:repo/commits/bcad03f37a8a4ba2f5ca9158e7f2ea22ae4f1fb3/check-runs` | 1 |  |  |  |
| 52995913503 | Atomaton Patrol / patrol | `pr view` | 1 |  |  |  |
| 52995913503 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **52997212997#1** |  |  | 2 | 0 |  |  |
| 52997212997 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 52997212997 | Atomaton New Release / notify | `issue list` | 1 |  |  |  |
| **52999609786#1** |  |  | 8 | 1 |  |  |
| 52999609786 | Atomaton Validate PR / validate | `api repos/:repo/commits/659e48e5a1eb53e8d07d4dbfc9d95b6cc2dd0854/check-runs` | 2 |  |  |  |
| 52999609786 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 52999609786 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 52999609786 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| 52999609786 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 52999609786 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 52999609786 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **52999723493#1** |  |  | 18 | 0 |  |  |
| 52999723493 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 52999723493 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 52999723493 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 52999723493 | Atomaton Check / signal-validation | `api graphql` | 3 |  |  |  |
| 52999723493 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n/comments` | 3 |  |  |  |
| 52999723493 | Atomaton Check / signal-validation | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52999723493 | Atomaton Check / signal-validation | `api repos/:repo/commits/659e48e5a1eb53e8d07d4dbfc9d95b6cc2dd0854/check-runs` | 1 |  |  |  |
| 52999723493 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 52999723493 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 52999723493 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 52999723493 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **53000132563#1** |  |  | 31 | 6 |  |  |
| 53000132563 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 7 |  |  |  |
| 53000132563 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 53000132563 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 53000132563 | Atomaton Validate PR / validate | `api repos/:repo/commits/659e48e5a1eb53e8d07d4dbfc9d95b6cc2dd0854/check-runs` | 3 |  |  |  |
| 53000132563 | Atomaton Validate PR / validate | `pr view` | 3 |  |  |  |
| 53000132563 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 53000132563 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 2 |  |  |  |
| 53000132563 | Atomaton Validate PR / validate | `api graphql` | 1 |  |  |  |
| 53000132563 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53000132563 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53000132563 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 53000132563 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 53000132563 | Atomaton Validate PR / validate | `label create` | 1 |  |  |  |
| **53000246529#1** |  |  | 199 | 75 | 29 | -36 |
| 53000246529 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 53000246529 | Atomaton Patrol / prune-rescue | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 53000246529 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 10 |  |  |  |
| 53000246529 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 53000246529 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 53000246529 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 53000246529 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 63 |  |  |  |
| 53000246529 | Atomaton Patrol / patrol | `api graphql` | 43 |  |  |  |
| 53000246529 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs/:n` | 13 |  |  |  |
| 53000246529 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 13 |  |  |  |
| 53000246529 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 53000246529 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 53000246529 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 53000246529 | Atomaton Patrol / patrol | `api repos/:repo/commits/659e48e5a1eb53e8d07d4dbfc9d95b6cc2dd0854/check-runs` | 2 |  |  |  |
| 53000246529 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 53000246529 | Atomaton Patrol / patrol | `pr view` | 2 |  |  |  |
| 53000246529 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 53000246529 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53000246529 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 53000246529 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |  |  |  |
| 53000246529 | Atomaton Patrol / patrol | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| 53000246529 | Atomaton Patrol / patrol | `label create` | 1 |  |  |  |
| 53000246529 | Atomaton Patrol / dashboard | `api graphql` | 25 |  |  |  |
| 53000246529 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **53002113860#1** |  |  | 8 | 1 |  |  |
| 53002113860 | Atomaton Validate PR / validate | `api repos/:repo/commits/d906d5e07a71b43bd43c86fbb99be8567d1f5e3d/check-runs` | 2 |  |  |  |
| 53002113860 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53002113860 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 53002113860 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| 53002113860 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 53002113860 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 53002113860 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **53002221776#1** |  |  | 18 | 0 |  |  |
| 53002221776 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 53002221776 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53002221776 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 53002221776 | Atomaton Check / signal-validation | `api graphql` | 3 |  |  |  |
| 53002221776 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n/comments` | 3 |  |  |  |
| 53002221776 | Atomaton Check / signal-validation | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53002221776 | Atomaton Check / signal-validation | `api repos/:repo/commits/d906d5e07a71b43bd43c86fbb99be8567d1f5e3d/check-runs` | 1 |  |  |  |
| 53002221776 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 53002221776 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 53002221776 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 53002221776 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **52991716652#1** |  |  | 391 | 38 | -34 | 17 |
| 52991716652 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 189 |  |  |  |
| 52991716652 | Atomaton Runner / run | `api graphql` | 71 |  |  |  |
| 52991716652 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 55 |  |  |  |
| 52991716652 | Atomaton Runner / run | `run list` | 15 |  |  |  |
| 52991716652 | Atomaton Runner / run | `pr view` | 9 |  |  |  |
| 52991716652 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 5 |  |  |  |
| 52991716652 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 5 |  |  |  |
| 52991716652 | Atomaton Runner / run | `issue view` | 5 |  |  |  |
| 52991716652 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 4 |  |  |  |
| 52991716652 | Atomaton Runner / run | `api repos/:repo/rules/branches/atomaton/issue-543` | 4 |  |  |  |
| 52991716652 | Atomaton Runner / run | `pr list` | 4 |  |  |  |
| 52991716652 | Atomaton Runner / run | `workflow run` | 4 |  |  |  |
| 52991716652 | Atomaton Runner / run | `api repos/:repo/commits/d906d5e07a71b43bd43c86fbb99be8567d1f5e3d/check-runs` | 3 |  |  |  |
| 52991716652 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52991716652 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 2 |  |  |  |
| 52991716652 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 2 |  |  |  |
| 52991716652 | Atomaton Runner / run | `api repos/:repo/collaborators` | 2 |  |  |  |
| 52991716652 | Atomaton Runner / run | `api repos/:repo/compare/atomaton/issue-543...d906d5e07a71b43bd43c86fbb99be8567d1f5e3d` | 2 |  |  |  |
| 52991716652 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 52991716652 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 52991716652 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 52991716652 | Atomaton Runner / run | `api repos/:repo/commits/c99d530faea9b7cf26b2cfac9215a9d376439d02/check-runs` | 1 |  |  |  |
| 52991716652 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 52991716652 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 52991716652 | Atomaton Runner / run | `pr edit` | 1 |  |  |  |
| **53002654088#1** |  |  | 19 | 4 |  |  |
| 53002654088 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 4 |  |  |  |
| 53002654088 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 53002654088 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 53002654088 | Atomaton Validate PR / validate | `api repos/:repo/commits/d906d5e07a71b43bd43c86fbb99be8567d1f5e3d/check-runs` | 2 |  |  |  |
| 53002654088 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53002654088 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53002654088 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53002654088 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53002654088 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| **53002407635#1** |  |  | 201 | 40 | 30 | 17 |
| 53002407635 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 46 |  |  |  |
| 53002407635 | Atomaton Runner / run | `api graphql` | 42 |  |  |  |
| 53002407635 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 26 |  |  |  |
| 53002407635 | Atomaton Runner / run | `run list` | 12 |  |  |  |
| 53002407635 | Atomaton Runner / run | `pr view` | 10 |  |  |  |
| 53002407635 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 6 |  |  |  |
| 53002407635 | Atomaton Runner / run | `api repos/:repo/commits/d906d5e07a71b43bd43c86fbb99be8567d1f5e3d/check-runs` | 6 |  |  |  |
| 53002407635 | Atomaton Runner / run | `api repos/:repo/rules/branches/atomaton/issue-543` | 6 |  |  |  |
| 53002407635 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 5 |  |  |  |
| 53002407635 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n/jobs` | 4 |  |  |  |
| 53002407635 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 4 |  |  |  |
| 53002407635 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 4 |  |  |  |
| 53002407635 | Atomaton Runner / run | `api repos/:repo/compare/atomaton/issue-543...d906d5e07a71b43bd43c86fbb99be8567d1f5e3d` | 4 |  |  |  |
| 53002407635 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 4 |  |  |  |
| 53002407635 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 3 |  |  |  |
| 53002407635 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 53002407635 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 53002407635 | Atomaton Runner / run | `issue view` | 2 |  |  |  |
| 53002407635 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/01-flow.png` | 1 |  |  |  |
| 53002407635 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/02-decide.png` | 1 |  |  |  |
| 53002407635 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/03-yours.png` | 1 |  |  |  |
| 53002407635 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/04-changes.png` | 1 |  |  |  |
| 53002407635 | Atomaton Runner / run | `api repos/:repo/actions/jobs/:n/logs` | 1 |  |  |  |
| 53002407635 | Atomaton Runner / run | `api repos/:repo/branches/atomaton/issue-568` | 1 |  |  |  |
| 53002407635 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 53002407635 | Atomaton Runner / run | `api repos/:repo/commits/atomaton/issue-568/check-runs` | 1 |  |  |  |
| 53002407635 | Atomaton Runner / run | `api repos/:repo/issues` | 1 |  |  |  |
| 53002407635 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 53002407635 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 53002407635 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 53002407635 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **53004769430#1** |  |  | 20 | 0 | 14 | 3 |
| 53004769430 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 53004769430 | Atomaton Patrol / prune-rescue | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 53004769430 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 11 |  |  |  |
| 53004769430 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 53004769430 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 53004769430 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 53004769430 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **53005920128#1** |  |  | 14 | 1 |  |  |
| 53005920128 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 53005920128 | Atomaton Validate PR / validate | `api repos/:repo/commits/f9511b0f6af38ce6044ebb47fc9d0d1d13a99fc5/check-runs` | 2 |  |  |  |
| 53005920128 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53005920128 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53005920128 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 53005920128 | Atomaton Validate PR / validate | `api repos/:repo/compare/16805f2d0acd0babe18f4d07d1082afd5b47a445...f9511b0f6af38ce6044ebb47fc9d0d1d13a99fc5` | 1 |  |  |  |
| 53005920128 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53005920128 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 53005920128 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 53005920128 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **53006623455#1** |  |  | 28 | 7 |  |  |
| 53006623455 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 9 |  |  |  |
| 53006623455 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 53006623455 | Atomaton Validate PR / validate | `pr view` | 3 |  |  |  |
| 53006623455 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 53006623455 | Atomaton Validate PR / validate | `api repos/:repo/commits/f9511b0f6af38ce6044ebb47fc9d0d1d13a99fc5/check-runs` | 2 |  |  |  |
| 53006623455 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 53006623455 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53006623455 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53006623455 | Atomaton Validate PR / validate | `api repos/:repo/commits/f9511b0f6af38ce6044ebb47fc9d0d1d13a99fc5/statuses` | 1 |  |  |  |
| 53006623455 | Atomaton Validate PR / validate | `api repos/:repo/compare/16805f2d0acd0babe18f4d07d1082afd5b47a445...f9511b0f6af38ce6044ebb47fc9d0d1d13a99fc5` | 1 |  |  |  |
| 53006623455 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53006623455 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 53006623455 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **53007395336#1** |  |  | 8 | 1 |  |  |
| 53007395336 | Atomaton Validate PR / validate | `api repos/:repo/commits/49df04e88606aa4c1589cd7c0721f42efa253771/check-runs` | 2 |  |  |  |
| 53007395336 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53007395336 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 53007395336 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| 53007395336 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 53007395336 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 53007395336 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **53007362039#1** |  |  | 14 | 1 |  |  |
| 53007362039 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 53007362039 | Atomaton Validate PR / validate | `api repos/:repo/commits/491ba2ad8eeee4230b92c91d73ff9180d5cb180a/check-runs` | 2 |  |  |  |
| 53007362039 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53007362039 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53007362039 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 53007362039 | Atomaton Validate PR / validate | `api repos/:repo/compare/16805f2d0acd0babe18f4d07d1082afd5b47a445...491ba2ad8eeee4230b92c91d73ff9180d5cb180a` | 1 |  |  |  |
| 53007362039 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53007362039 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 53007362039 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 53007362039 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
