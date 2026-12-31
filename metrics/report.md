# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-31.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 407 | 1% | 131 | 4,116 | 13 | 10.6 |
| Last 30 days | 1,805 | 1.3% | 75 | 6,191 | 8 | 8.3 |
| Last year | 1,819 | 1.3% | 76 | 6,191 | 8 | 8.4 |
| All time | 1,819 | 1.3% | 76 | 6,191 | 8 | 8.4 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,796 |
| `failed` | 18 |
| `stopped` | 4 |
| `context_limit` | 1 |

## Last 7 days

166 sessions.

**Ran to an end without a report:** 41 of 164 sessions whose last run the core recorded as `completed` — 25%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**212,472,317 tokens** over 161 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**87.1% of that prompt was served from cache**, over the 159 of 161 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 736,662 | 2,164,045 | 20,816,851 | 24,311,443 | 212,472,317 |
| messages per session | 73 | 135 | 217 | 361 | 13,443 |

| agent | sessions | share |
| --- | ---: | ---: |
| `engineer` | 69 | 41.6% |
| `reviewer` | 67 | 40.4% |
| `atomaton` | 19 | 11.4% |
| `designer` | 7 | 4.2% |
| `architect` | 4 | 2.4% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `read` | 1,537 | 46 | 1 | 3% |
| `bash` | 1,301 | 96 | 14 | 7.4% |
| `grep` | 523 | 16 | 0 | 3.1% |
| `load_skill` | 282 | 3 | 0 | 1.1% |
| `get_job_log` | 257 | 1 | 0 | 0.4% |
| `check_merge_readiness` | 166 | 0 | 0 | 0% |
| `get_issue_comments` | 156 | 0 | 0 | 0% |
| `commit_and_push` | 121 | 0 | 0 | 0% |
| `write` | 112 | 0 | 0 | 0% |
| `get_pr` | 107 | 0 | 0 | 0% |
| `fetch` | 97 | 10 | 0 | 10.3% |
| `edit` | 82 | 0 | 1 | 0% |
| `get_pr_diff` | 78 | 1 | 0 | 1.3% |
| `get_workflow_run` | 71 | 11 | 0 | 15.5% |
| `create_pr` | 60 | 1 | 0 | 1.7% |
| `list_workflow_runs` | 51 | 0 | 0 | 0% |
| `update_pr` | 51 | 2 | 0 | 3.9% |
| `read_public_thread` | 47 | 0 | 0 | 0% |
| `get_branch` | 46 | 0 | 0 | 0% |
| `get_issue` | 44 | 0 | 0 | 0% |
| `get_check_runs` | 38 | 0 | 0 | 0% |
| `glob` | 33 | 1 | 0 | 3% |
| `get_pr_reviews` | 31 | 1 | 0 | 3.2% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `merge_pr` | 24 | 5 | 0 | 20.8% |
| `search_issues` | 24 | 0 | 0 | 0% |
| `delegate` | 23 | 0 | 0 | 0% |
| `publish_draft` | 20 | 0 | 0 | 0% |
| `list` | 19 | 1 | 0 | 5.3% |
| `list_pr_review_comments` | 19 | 0 | 0 | 0% |
| `merge_base_into_branch` | 18 | 0 | 2 | 0% |
| `request_close_issue` | 18 | 0 | 0 | 0% |
| `delegate_readonly` | 16 | 2 | 0 | 12.5% |
| `list_prs` | 16 | 0 | 0 | 0% |
| `delegate_large` | 12 | 0 | 0 | 0% |
| `get_issue_family` | 10 | 0 | 0 | 0% |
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
| `other` | 874 | 67.2% |
| `edit` | 324 | 24.9% |
| `open` | 55 | 4.2% |
| `search` | 33 | 2.5% |
| `verify` | 15 | 1.2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 113 | 40.1% |
| `testing` | 93 | 33% |
| `object-design` | 60 | 21.3% |
| `invariant-shape` | 7 | 2.5% |
| `screenshot` | 5 | 1.8% |
| `visual-design` | 2 | 0.7% |
| `environment` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |

## Last 30 days

685 sessions.

**Ran to an end without a report:** 178 of 677 sessions whose last run the core recorded as `completed` — 26.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**1,012,450,844 tokens** over 903 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.6% of that prompt was served from cache**, over the 898 of 903 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 484,782 | 2,557,124 | 12,102,898 | 27,016,300 | 1,012,450,844 |
| messages per session | 74 | 200 | 350 | 1,458 | 66,321 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 254 | 37.1% |
| `engineer` | 229 | 33.4% |
| `atomaton` | 172 | 25.1% |
| `architect` | 18 | 2.6% |
| `designer` | 12 | 1.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 12,010 | 426 | 218 | 3.5% |
| `read` | 6,185 | 92 | 6 | 1.5% |
| `grep` | 3,299 | 52 | 1 | 1.6% |
| `edit` | 1,998 | 47 | 1 | 2.4% |
| `get_issue_comments` | 549 | 1 | 1 | 0.2% |
| `load_skill` | 544 | 3 | 0 | 0.6% |
| `check_merge_readiness` | 536 | 1 | 1 | 0.2% |
| `fetch` | 516 | 41 | 0 | 7.9% |
| `commit_and_push` | 486 | 27 | 0 | 5.6% |
| `get_pr` | 464 | 2 | 0 | 0.4% |
| `write` | 384 | 10 | 0 | 2.6% |
| `get_check_runs` | 380 | 6 | 0 | 1.6% |
| `get_issue` | 374 | 1 | 0 | 0.3% |
| `create_pr` | 336 | 38 | 0 | 11.3% |
| `list` | 288 | 2 | 0 | 0.7% |
| `get_job_log` | 274 | 1 | 0 | 0.4% |
| `get_pr_diff` | 270 | 2 | 0 | 0.7% |
| `get_branch` | 239 | 1 | 0 | 0.4% |
| `merge_pr` | 216 | 6 | 0 | 2.8% |
| `glob` | 206 | 1 | 0 | 0.5% |
| `request_close_issue` | 205 | 8 | 0 | 3.9% |
| `get_pr_reviews` | 179 | 1 | 0 | 0.6% |
| `update_pr` | 147 | 7 | 0 | 4.8% |
| `create_sub_issue` | 112 | 9 | 0 | 8% |
| `search_code` | 109 | 0 | 0 | 0% |
| `list_pr_review_comments` | 108 | 0 | 0 | 0% |
| `get_workflow_run` | 81 | 11 | 0 | 13.6% |
| `search_issues` | 81 | 0 | 0 | 0% |
| `merge_base_into_branch` | 71 | 6 | 3 | 8.5% |
| `launch_sub_agent` | 67 | 3 | 0 | 4.5% |
| `list_prs` | 64 | 0 | 0 | 0% |
| `list_workflow_runs` | 58 | 0 | 0 | 0% |
| `publish_draft` | 48 | 0 | 0 | 0% |
| `read_public_thread` | 48 | 0 | 0 | 0% |
| `delegate` | 45 | 1 | 0 | 2.2% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `delegate_readonly` | 27 | 2 | 0 | 7.4% |
| `sync_branch` | 26 | 8 | 0 | 30.8% |
| `create_root_issue` | 24 | 2 | 0 | 8.3% |
| `delegate_large` | 22 | 0 | 0 | 0% |
| `search_remote_code` | 16 | 5 | 0 | 31.3% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `get_issue_family` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 4 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 8,066 | 67.2% |
| `edit` | 1,597 | 13.3% |
| `verify` | 977 | 8.1% |
| `search` | 889 | 7.4% |
| `open` | 481 | 4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 331 | 60.8% |
| `testing` | 98 | 18% |
| `object-design` | 63 | 11.6% |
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

## Last year

693 sessions.

**Ran to an end without a report:** 178 of 685 sessions whose last run the core recorded as `completed` — 26%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**1,027,455,575 tokens** over 914 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.5% of that prompt was served from cache**, over the 909 of 914 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 495,423 | 2,557,124 | 12,102,898 | 27,016,300 | 1,027,455,575 |
| messages per session | 74 | 199 | 350 | 1,458 | 66,882 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 258 | 37.2% |
| `engineer` | 230 | 33.2% |
| `atomaton` | 175 | 25.3% |
| `architect` | 18 | 2.6% |
| `designer` | 12 | 1.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 12,089 | 431 | 221 | 3.6% |
| `read` | 6,260 | 92 | 6 | 1.5% |
| `grep` | 3,336 | 52 | 1 | 1.6% |
| `edit` | 2,006 | 48 | 1 | 2.4% |
| `get_issue_comments` | 554 | 1 | 1 | 0.2% |
| `fetch` | 553 | 45 | 0 | 8.1% |
| `load_skill` | 551 | 3 | 0 | 0.5% |
| `check_merge_readiness` | 540 | 1 | 1 | 0.2% |
| `commit_and_push` | 487 | 27 | 0 | 5.5% |
| `get_pr` | 470 | 2 | 0 | 0.4% |
| `get_check_runs` | 394 | 7 | 0 | 1.8% |
| `write` | 393 | 14 | 0 | 3.6% |
| `get_issue` | 375 | 1 | 0 | 0.3% |
| `create_pr` | 337 | 38 | 0 | 11.3% |
| `list` | 303 | 2 | 0 | 0.7% |
| `get_job_log` | 274 | 1 | 0 | 0.4% |
| `get_pr_diff` | 271 | 2 | 0 | 0.7% |
| `get_branch` | 242 | 1 | 0 | 0.4% |
| `merge_pr` | 216 | 6 | 0 | 2.8% |
| `glob` | 213 | 1 | 0 | 0.5% |
| `request_close_issue` | 205 | 8 | 0 | 3.9% |
| `get_pr_reviews` | 182 | 1 | 0 | 0.5% |
| `update_pr` | 147 | 7 | 0 | 4.8% |
| `create_sub_issue` | 112 | 9 | 0 | 8% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `get_workflow_run` | 81 | 11 | 0 | 13.6% |
| `search_issues` | 81 | 0 | 0 | 0% |
| `merge_base_into_branch` | 71 | 6 | 3 | 8.5% |
| `launch_sub_agent` | 67 | 3 | 0 | 4.5% |
| `list_prs` | 66 | 0 | 0 | 0% |
| `list_workflow_runs` | 58 | 0 | 0 | 0% |
| `publish_draft` | 48 | 0 | 0 | 0% |
| `read_public_thread` | 48 | 0 | 0 | 0% |
| `delegate` | 45 | 1 | 0 | 2.2% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `delegate_readonly` | 28 | 2 | 0 | 7.1% |
| `sync_branch` | 26 | 8 | 0 | 30.8% |
| `create_root_issue` | 24 | 2 | 0 | 8.3% |
| `delegate_large` | 22 | 0 | 0 | 0% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `get_issue_family` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 8,132 | 67.3% |
| `edit` | 1,601 | 13.2% |
| `verify` | 977 | 8.1% |
| `search` | 894 | 7.4% |
| `open` | 485 | 4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 338 | 61.3% |
| `testing` | 98 | 17.8% |
| `object-design` | 63 | 11.4% |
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

745 sessions.

**Ran to an end without a report:** 178 of 685 sessions whose last run the core recorded as `completed` — 26%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 52 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**1,027,455,575 tokens** over 914 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.5% of that prompt was served from cache**, over the 909 of 914 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 495,423 | 2,557,124 | 12,102,898 | 27,016,300 | 1,027,455,575 |
| messages per session | 72 | 193 | 326 | 1,458 | 67,161 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 281 | 37.7% |
| `engineer` | 255 | 34.2% |
| `atomaton` | 176 | 23.6% |
| `architect` | 18 | 2.4% |
| `designer` | 13 | 1.7% |
| `automaton` | 1 | 0.1% |
| `engineerr` | 1 | 0.1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 12,089 | 431 | 221 | 3.6% |
| `read` | 6,260 | 92 | 6 | 1.5% |
| `grep` | 3,336 | 52 | 1 | 1.6% |
| `edit` | 2,006 | 48 | 1 | 2.4% |
| `get_issue_comments` | 554 | 1 | 1 | 0.2% |
| `fetch` | 553 | 45 | 0 | 8.1% |
| `load_skill` | 551 | 3 | 0 | 0.5% |
| `check_merge_readiness` | 540 | 1 | 1 | 0.2% |
| `commit_and_push` | 487 | 27 | 0 | 5.5% |
| `get_pr` | 470 | 2 | 0 | 0.4% |
| `get_check_runs` | 394 | 7 | 0 | 1.8% |
| `write` | 393 | 14 | 0 | 3.6% |
| `get_issue` | 375 | 1 | 0 | 0.3% |
| `create_pr` | 337 | 38 | 0 | 11.3% |
| `list` | 303 | 2 | 0 | 0.7% |
| `get_job_log` | 274 | 1 | 0 | 0.4% |
| `get_pr_diff` | 271 | 2 | 0 | 0.7% |
| `get_branch` | 242 | 1 | 0 | 0.4% |
| `merge_pr` | 216 | 6 | 0 | 2.8% |
| `glob` | 213 | 1 | 0 | 0.5% |
| `request_close_issue` | 205 | 8 | 0 | 3.9% |
| `get_pr_reviews` | 182 | 1 | 0 | 0.5% |
| `update_pr` | 147 | 7 | 0 | 4.8% |
| `create_sub_issue` | 112 | 9 | 0 | 8% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `get_workflow_run` | 81 | 11 | 0 | 13.6% |
| `search_issues` | 81 | 0 | 0 | 0% |
| `merge_base_into_branch` | 71 | 6 | 3 | 8.5% |
| `launch_sub_agent` | 67 | 3 | 0 | 4.5% |
| `list_prs` | 66 | 0 | 0 | 0% |
| `list_workflow_runs` | 58 | 0 | 0 | 0% |
| `publish_draft` | 48 | 0 | 0 | 0% |
| `read_public_thread` | 48 | 0 | 0 | 0% |
| `delegate` | 45 | 1 | 0 | 2.2% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `delegate_readonly` | 28 | 2 | 0 | 7.1% |
| `sync_branch` | 26 | 8 | 0 | 30.8% |
| `create_root_issue` | 24 | 2 | 0 | 8.3% |
| `delegate_large` | 22 | 0 | 0 | 0% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `get_issue_family` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 8,132 | 67.3% |
| `edit` | 1,601 | 13.2% |
| `verify` | 977 | 8.1% |
| `search` | 894 | 7.4% |
| `open` | 485 | 4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 338 | 61.3% |
| `testing` | 98 | 17.8% |
| `object-design` | 63 | 11.4% |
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
| `atomaton-github-mcp/check_merge_readiness` | 116 | 1098 | 9.5 | `api graphql` 154, `pr view` 124, `api repos/:repo/actions/runs` 116, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 116, `api repos/:repo/issues/:n/comments` 116, `api repos/:repo/pulls/:n/files` 116, `api repos/:repo/rules/branches/main` 70, `api repos/:repo/rules/branches/atomaton/issue-543` 43, `api repos/:repo/collaborators/yuma-seno/permission` 7, `api repos/:repo/commits/4887b58a13c5179420b5738e453f0641e54a0c72/check-runs` 4, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 4, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 4, `api repos/:repo/commits/980542d20a3395ee4f1de93c93f8693ace63489a/check-runs` 4, `api repos/:repo/compare/atomaton/issue-543...980542d20a3395ee4f1de93c93f8693ace63489a` 4, `api repos/:repo/compare/main...4887b58a13c5179420b5738e453f0641e54a0c72` 4, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 4, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 4, `api repos/:repo/commits/0474e75b78f17152be6e910d1835c97dda6b1e69/check-runs` 3, `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` 3, `api repos/:repo/commits/49df04e88606aa4c1589cd7c0721f42efa253771/check-runs` 3, `api repos/:repo/commits/6447ce738f95345af1ce40fd556599ce34dd3f62/check-runs` 3, `api repos/:repo/commits/75a2e3a26ad43227865d1a3021b342a5265253e7/check-runs` 3, `api repos/:repo/commits/ab0a594aa02b2e384d7102a4be9c437ed6d6bd99/check-runs` 3, `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` 3, `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` 3, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 3, `api repos/:repo/compare/atomaton/issue-543...49df04e88606aa4c1589cd7c0721f42efa253771` 3, `api repos/:repo/compare/atomaton/issue-543...6447ce738f95345af1ce40fd556599ce34dd3f62` 3, `api repos/:repo/compare/atomaton/issue-543...75a2e3a26ad43227865d1a3021b342a5265253e7` 3, `api repos/:repo/compare/atomaton/issue-543...ac66932d21d93d9d2f2d38ad904b95a7724312b0` 3, `api repos/:repo/compare/main...0474e75b78f17152be6e910d1835c97dda6b1e69` 3, `api repos/:repo/compare/main...1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca` 3, `api repos/:repo/compare/main...ab0a594aa02b2e384d7102a4be9c437ed6d6bd99` 3, `api repos/:repo/compare/main...abfed79ed75f95d4e4e99e122d1bfc6819cc9b72` 3, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 3, `api repos/:repo/rules/branches/atomaton/issue-509` 3, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 2, `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` 2, `api repos/:repo/commits/2af6872e317cce4dc5d9c2c6558faa313b03841d/check-runs` 2, `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` 2, `api repos/:repo/commits/414e14da4b681168c159f09d21ddbbb836ab29a9/check-runs` 2, `api repos/:repo/commits/491ba2ad8eeee4230b92c91d73ff9180d5cb180a/check-runs` 2, `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` 2, `api repos/:repo/commits/80eb2749de54cf4b0776614e4ef3e69dae014045/check-runs` 2, `api repos/:repo/commits/9bdb71727d40183157860bea35be5d1724b75f78/check-runs` 2, `api repos/:repo/commits/9e9d97adf5567f3d19fc8902b4849759011b1d2f/check-runs` 2, `api repos/:repo/commits/a37026d098035b7b85844867bbda66e070788be8/check-runs` 2, `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` 2, `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` 2, `api repos/:repo/commits/c99d530faea9b7cf26b2cfac9215a9d376439d02/check-runs` 2, `api repos/:repo/commits/d34c0ec59c680ba32ed441d6a03ac596903002cc/check-runs` 2, `api repos/:repo/commits/d906d5e07a71b43bd43c86fbb99be8567d1f5e3d/check-runs` 2, `api repos/:repo/commits/d96ff166c1b76c76b1eba515f7287374fda1e0d8/check-runs` 2, `api repos/:repo/commits/f4e14dc4ea2b85164713145d592910bb08fc1751/check-runs` 2, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 2, `api repos/:repo/compare/atomaton/issue-543...2af6872e317cce4dc5d9c2c6558faa313b03841d` 2, `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` 2, `api repos/:repo/compare/atomaton/issue-543...414e14da4b681168c159f09d21ddbbb836ab29a9` 2, `api repos/:repo/compare/atomaton/issue-543...80eb2749de54cf4b0776614e4ef3e69dae014045` 2, `api repos/:repo/compare/atomaton/issue-543...9e9d97adf5567f3d19fc8902b4849759011b1d2f` 2, `api repos/:repo/compare/atomaton/issue-543...a37026d098035b7b85844867bbda66e070788be8` 2, `api repos/:repo/compare/atomaton/issue-543...c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f` 2, `api repos/:repo/compare/atomaton/issue-543...c99d530faea9b7cf26b2cfac9215a9d376439d02` 2, `api repos/:repo/compare/atomaton/issue-543...d906d5e07a71b43bd43c86fbb99be8567d1f5e3d` 2, `api repos/:repo/compare/atomaton/issue-543...d96ff166c1b76c76b1eba515f7287374fda1e0d8` 2, `api repos/:repo/compare/atomaton/issue-543...f4e14dc4ea2b85164713145d592910bb08fc1751` 2, `api repos/:repo/compare/main...225398385853670c2f0dc6552c91aa79de116fe3` 2, `api repos/:repo/compare/main...491ba2ad8eeee4230b92c91d73ff9180d5cb180a` 2, `api repos/:repo/compare/main...5ffe6f641cf2bd8fff6e10e347030be52c1777a5` 2, `api repos/:repo/compare/main...9bdb71727d40183157860bea35be5d1724b75f78` 2, `api repos/:repo/compare/main...b3907518917b4a0731544f2b7c6631958285dad9` 2, `api repos/:repo/compare/main...d34c0ec59c680ba32ed441d6a03ac596903002cc` 2, `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` 1, `api repos/:repo/commits/115b3c5244e0a69696b8574b5aedc223014c384e/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/1ed09469a9afb743bffdb682fd110d0082a2486b/check-runs` 1, `api repos/:repo/commits/2b2b343c0e51b4d4f469184217e36a4a6d42c7c2/check-runs` 1, `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` 1, `api repos/:repo/commits/3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` 1, `api repos/:repo/commits/494e0b0d8941f4d33f38380587ae98dd79b61f34/check-runs` 1, `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` 1, `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` 1, `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` 1, `api repos/:repo/commits/5364b6d9ce144bad3d99a34a4d6deae44d261af9/check-runs` 1, `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` 1, `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` 1, `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` 1, `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` 1, `api repos/:repo/commits/78801e45b53117ff091311f83b549d0ea7b04fa2/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/9b8c5ee6f184e65bd0ed2cebe41f456d983b5545/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a73f032d93b8199398328196df309ef44f252784/check-runs` 1, `api repos/:repo/commits/a7eeab8ebd3830e5a3a7ca44025afbc78e028139/check-runs` 1, `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` 1, `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` 1, `api repos/:repo/commits/c3a5195f7b34bca357ddf371bb98b4b4f453f583/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` 1, `api repos/:repo/commits/db8a7698d6c52ea4bc5d83228b19b74ebeb0a883/check-runs` 1, `api repos/:repo/commits/decbde6a4d587e92e8e60f570f200fedc2934669/check-runs` 1, `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...4af3941fafbebd5db62a23d919634ddda7455894` 1, `api repos/:repo/compare/atomaton/issue-543...115b3c5244e0a69696b8574b5aedc223014c384e` 1, `api repos/:repo/compare/atomaton/issue-543...2b2b343c0e51b4d4f469184217e36a4a6d42c7c2` 1, `api repos/:repo/compare/atomaton/issue-543...494e0b0d8941f4d33f38380587ae98dd79b61f34` 1, `api repos/:repo/compare/atomaton/issue-543...c3a5195f7b34bca357ddf371bb98b4b4f453f583` 1, `api repos/:repo/compare/atomaton/issue-543...decbde6a4d587e92e8e60f570f200fedc2934669` 1, `api repos/:repo/compare/main...040b8f560bb85a6b4f5f069e7677f404cea7250a` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...1ed09469a9afb743bffdb682fd110d0082a2486b` 1, `api repos/:repo/compare/main...37166af51b875363cfe678b7b29179c135ea71fa` 1, `api repos/:repo/compare/main...3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6` 1, `api repos/:repo/compare/main...4a4b400cc9cede40a72a6b95993951930220c5ca` 1, `api repos/:repo/compare/main...50bf354e2f99b9ababa88659b6c747e2f6361513` 1, `api repos/:repo/compare/main...5364b6d9ce144bad3d99a34a4d6deae44d261af9` 1, `api repos/:repo/compare/main...5629677218ce7531355b0ebf86d397a9e5e9be83` 1, `api repos/:repo/compare/main...5bd062dcd027895a2d772ca84c1d128289181355` 1, `api repos/:repo/compare/main...679af2eec6162df67e3151f3ae33f01fa1752286` 1, `api repos/:repo/compare/main...6a30a33a4eba67530b4d2c568b49961682c46928` 1, `api repos/:repo/compare/main...78801e45b53117ff091311f83b549d0ea7b04fa2` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8969f116d1143a0a30576d462243b03fc9442647` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...9b8c5ee6f184e65bd0ed2cebe41f456d983b5545` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...a73f032d93b8199398328196df309ef44f252784` 1, `api repos/:repo/compare/main...a7eeab8ebd3830e5a3a7ca44025afbc78e028139` 1, `api repos/:repo/compare/main...b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf` 1, `api repos/:repo/compare/main...bbca84cd72bce038a0be4955e3af5eac3fb5c50e` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...d4e1b3855304204b6672b13d98be78745e452b5f` 1, `api repos/:repo/compare/main...db8a7698d6c52ea4bc5d83228b19b74ebeb0a883` 1, `api repos/:repo/compare/main...e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `run list` 1 |
| `atomaton-github-mcp/commit_and_push` | 68 | 729 | 10.7 | `api repos/:repo/issues/:n/comments` 159, `api graphql` 156, `api repos/:repo/issues/:n` 154, `pr list` 68, `api repos/:repo/pulls/:n/files` 40, `run list` 40, `workflow run` 40, `api repos/:repo/collaborators/yuma-seno/permission` 21, `api repos/:repo/actions/runs/:n/jobs` 10, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 8, `api repos/:repo/pulls` 8, `api repos/:repo/git/matching-refs/heads/atomaton/issue-550` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-566` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-568` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-569` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-570` 1, `api repos/:repo/git/refs` 1 |
| `atomaton-github-mcp/get_issue_comments` | 179 | 717 | 4.0 | `api graphql` 538, `issue view` 179 |
| `atomaton-github-mcp/merge_pr` | 24 | 631 | 26.3 | `api repos/:repo/issues/:n/comments` 164, `api graphql` 137, `api repos/:repo/issues/:n` 102, `workflow run` 27, `pr view` 21, `api repos/:repo/actions/runs` 19, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 19, `api repos/:repo/pulls/:n/files` 19, `api repos/:repo/pulls` 14, `pr merge` 14, `api repos/:repo/rules/branches/main` 12, `api repos/:repo/collaborators/yuma-seno/permission` 11, `workflow view` 8, `api repos/:repo/rules/branches/atomaton/issue-543` 6, `issue comment` 5, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/414e14da4b681168c159f09d21ddbbb836ab29a9/check-runs` 1, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 1, `api repos/:repo/commits/75a2e3a26ad43227865d1a3021b342a5265253e7/check-runs` 1, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a37026d098035b7b85844867bbda66e070788be8/check-runs` 1, `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` 1, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/commits/f4e14dc4ea2b85164713145d592910bb08fc1751/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 1, `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` 1, `api repos/:repo/compare/atomaton/issue-543...414e14da4b681168c159f09d21ddbbb836ab29a9` 1, `api repos/:repo/compare/atomaton/issue-543...75a2e3a26ad43227865d1a3021b342a5265253e7` 1, `api repos/:repo/compare/atomaton/issue-543...a37026d098035b7b85844867bbda66e070788be8` 1, `api repos/:repo/compare/atomaton/issue-543...ac66932d21d93d9d2f2d38ad904b95a7724312b0` 1, `api repos/:repo/compare/atomaton/issue-543...f4e14dc4ea2b85164713145d592910bb08fc1751` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 1, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/refs/heads/atomaton/issue-568` 1, `api repos/:repo/git/refs/heads/atomaton/issue-569` 1, `api repos/:repo/rules/branches/atomaton/issue-509` 1 |
| `atomaton-github-mcp/request_close_issue` | 18 | 507 | 28.2 | `api graphql` 200, `api repos/:repo/issues/:n/comments` 154, `api repos/:repo/issues/:n` 54, `issue comment` 25, `issue view` 18, `run list` 16, `issue close` 10, `api repos/:repo/collaborators/yuma-seno/permission` 7, `workflow run` 5, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-566` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-568` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-569` 1 |
| `atomaton-github-mcp/create_pr` | 27 | 476 | 17.6 | `api repos/:repo/issues/:n/comments` 111, `api graphql` 96, `api repos/:repo/issues/:n` 68, `api repos/:repo/issues/comments/:n` 26, `api repos/:repo/collaborators` 25, `api repos/:repo/pulls/:n/files` 25, `issue comment` 25, `pr create` 25, `run list` 25, `workflow run` 25, `api repos/:repo/actions/runs/:n/jobs` 9, `api repos/:repo/pulls` 8, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 7, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1 |
| `atomaton-search-mcp/search_issues` | 23 | 267 | 11.6 | `api repos/:repo/issues/:n/comments` 135, `api repos/:repo/issues` 52, `api repos/:repo/issues/comments` 35, `api repos/:repo/issues/:n` 19, `api graphql` 15, `api repos/:repo/collaborators/yuma-seno/permission` 6, `api rate_limit` 5 |
| `atomaton-github-mcp/update_pr` | 31 | 263 | 8.5 | `api repos/:repo/issues/:n` 76, `api repos/:repo/issues/:n/comments` 64, `api graphql` 33, `api repos/:repo/collaborators` 30, `pr edit` 30, `pr view` 30 |
| `atomaton-github-mcp/get_job_log` | 259 | 259 | 1.0 | `api repos/:repo/actions/jobs/:n/logs` 259 |
| `atomaton-github-mcp/get_issue` | 62 | 254 | 4.1 | `api graphql` 192, `issue view` 62 |
| `atomaton-github-mcp/get_workflow_run` | 71 | 142 | 2.0 | `api repos/:repo/actions/runs/:n` 71, `api repos/:repo/actions/runs/:n/jobs` 71 |
| `atomaton-mcp-server/launch_sub_agent` | 7 | 115 | 16.4 | `api graphql` 26, `api repos/:repo/issues/:n/comments` 22, `api repos/:repo/issues/:n` 20, `issue comment` 11, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 10, `api repos/:repo/collaborators/yuma-seno/permission` 6, `workflow run` 6, `api repos/:repo/git/ref/heads/atomaton/issue-543` 5, `workflow view` 5, `api repos/:repo/git/ref/heads/atomaton/issue-509` 2, `issue edit` 1, `label create` 1 |
| `atomaton-github-mcp/get_pr` | 96 | 96 | 1.0 | `pr view` 96 |
| `atomaton-github-mcp/create_sub_issue` | 8 | 94 | 11.8 | `api graphql` 31, `api repos/:repo/issues/:n` 15, `api repos/:repo/issues/:n/comments` 15, `api repos/:repo/collaborators` 8, `issue create` 8, `issue list` 8, `label create` 8, `api repos/:repo/collaborators/yuma-seno/permission` 1 |
| `atomaton-github-public-mcp/read_public_thread` | 43 | 91 | 2.1 | `api repos/:repo/issues/:n` 43, `api repos/:repo/issues/:n/comments` 43, `api repos/:repo/pulls/:n/reviews` 5 |
| `atomaton-github-mcp/merge_base_into_branch` | 17 | 83 | 4.9 | `pr view` 14, `pr list` 12, `api repos/:repo/issues/:n/comments` 11, `api repos/:repo/pulls/:n/files` 10, `run list` 10, `workflow run` 10, `api graphql` 7, `api repos/:repo/actions/runs/:n/jobs` 7, `api repos/:repo/collaborators/yuma-seno/permission` 1, `api repos/:repo/issues/:n` 1 |
| `atomaton-github-mcp/get_pr_diff` | 70 | 70 | 1.0 | `api repos/:repo/pulls/:n` 70 |
| `atomaton-github-mcp/edit_sub_issue_body` | 3 | 56 | 18.7 | `api graphql` 18, `api repos/:repo/issues/:n` 15, `api repos/:repo/issues/:n/comments` 15, `api repos/:repo/collaborators` 3, `issue edit` 3, `api repos/:repo/collaborators/yuma-seno/permission` 2 |
| `atomaton-github-public-mcp/search_public_issues` | 26 | 52 | 2.0 | `api rate_limit` 26, `api search/issues` 26 |
| `atomaton-github-mcp/create_root_issue` | 3 | 45 | 15.0 | `api repos/:repo/issues/:n/comments` 15, `api graphql` 9, `api repos/:repo/issues/:n` 6, `issue list` 6, `api repos/:repo/collaborators` 3, `issue create` 3, `workflow run` 3 |
| `atomaton-github-mcp/get_pr_reviews` | 40 | 40 | 1.0 | `pr view` 40 |
| `atomaton-github-mcp/get_branch` | 34 | 34 | 1.0 | `api repos/:repo/branches/atomaton/issue-565` 7, `api repos/:repo/branches/atomaton/issue-514` 5, `api repos/:repo/branches/atomaton/issue-543` 5, `api repos/:repo/branches/atomaton/issue-568` 4, `api repos/:repo/branches/main` 4, `api repos/:repo/branches/atomaton/issue-550` 3, `api repos/:repo/branches/atomaton/issue-509` 1, `api repos/:repo/branches/atomaton/issue-511` 1, `api repos/:repo/branches/atomaton/issue-529` 1, `api repos/:repo/branches/atomaton/issue-530` 1, `api repos/:repo/branches/atomaton/issue-566` 1, `api repos/:repo/branches/business-docs` 1 |
| `atomaton-github-mcp/list_workflow_runs` | 34 | 34 | 1.0 | `api repos/:repo/actions/runs` 24, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 10 |
| `atomaton-attachments-mcp/publish_draft` | 15 | 30 | 2.0 | `api repos/:repo/issues/:n` 10, `api graphql` 9, `api repos/:repo/issues/:n/comments` 8, `api repos/:repo/collaborators/yuma-seno/permission` 3 |
| `atomaton-github-mcp/list_pr_review_comments` | 20 | 20 | 1.0 | `api repos/:repo/pulls/:n/comments` 20 |
| `atomaton-github-mcp/get_check_runs` | 18 | 18 | 1.0 | `api repos/:repo/commits/49df04e88606aa4c1589cd7c0721f42efa253771/check-runs` 2, `api repos/:repo/commits/atomaton/issue-514/check-runs` 2, `api repos/:repo/commits/atomaton/issue-566/check-runs` 2, `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` 1, `api repos/:repo/commits/7fbbf76cb5c11efd514e83a6f17dca9d33a35ec6/check-runs` 1, `api repos/:repo/commits/abfed79/check-runs` 1, `api repos/:repo/commits/atomaton/issue-509/check-runs` 1, `api repos/:repo/commits/atomaton/issue-510/check-runs` 1, `api repos/:repo/commits/atomaton/issue-511/check-runs` 1, `api repos/:repo/commits/atomaton/issue-543/check-runs` 1, `api repos/:repo/commits/atomaton/issue-568/check-runs` 1, `api repos/:repo/commits/atomaton/update-v0.45.48/check-runs` 1, `api repos/:repo/commits/b1fd1ff43f2373e064463039c677963b4e95f84c/check-runs` 1, `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` 1, `api repos/:repo/commits/fbdbcee89b790a3683a574d20505769d70099f4a/check-runs` 1 |
| `atomaton-github-mcp/list_prs` | 12 | 17 | 1.4 | `pr list` 12, `api graphql` 5 |
| `atomaton-github-mcp/open_base_edit_pr` | 1 | 11 | 11.0 | `api repos/:repo/issues/:n/comments` 3, `api repos/:repo/issues/:n` 2, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/comments/:n` 1, `api repos/:repo/pulls/:n/files` 1, `pr create` 1, `run list` 1, `workflow run` 1 |
| `atomaton-github-mcp/search_remote_code` | 1 | 5 | 5.0 | `api rate_limit` 3, `search code` 2 |
| `atomaton-github-mcp/list_issues` | 1 | 1 | 1.0 | `issue list` 1 |
| `atomaton-files-mcp/read` | 1899 | 0 | 0.0 |  |
| `atomaton-shell-mcp/bash@untrusted` | 1438 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep` | 525 | 0 | 0.0 |  |
| `atomaton-files-mcp/read@untrusted` | 507 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep@untrusted` | 332 | 0 | 0.0 |  |
| `atomaton-web-mcp/fetch` | 87 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit` | 82 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit@untrusted` | 52 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob` | 40 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob@untrusted` | 36 | 0 | 0.0 |  |
| `atomaton-files-mcp/write` | 35 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_readonly` | 22 | 0 | 0.0 |  |
| `atomaton-files-mcp/list@untrusted` | 22 | 0 | 0.0 |  |
| `atomaton-search-mcp/search_code` | 15 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_large` | 13 | 0 | 0.0 |  |
| `atomaton-github-mcp/get_issue_family` | 13 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate` | 11 | 0 | 0.0 |  |
| `atomaton-files-mcp/list` | 10 | 0 | 0.0 |  |
| `atomaton-files-mcp/write@untrusted` | 7 | 0 | 0.0 |  |
| `atomaton-github-mcp/sync_branch` | 5 | 0 | 0.0 |  |

### Last hour, all runs

| workflow | endpoint | calls |
| --- | --- | --- |
| **Atomaton Runner** | (all) | 374 |
| Atomaton Runner | `api repos/:repo/issues/:n/comments` | 114 |
| Atomaton Runner | `api graphql` | 100 |
| Atomaton Runner | `api repos/:repo/issues/:n` | 47 |
| Atomaton Runner | `run list` | 25 |
| Atomaton Runner | `api repos/:repo/collaborators/yuma-seno/permission` | 10 |
| Atomaton Runner | `pr view` | 8 |
| Atomaton Runner | `api repos/:repo/issues/comments/:n` | 6 |
| Atomaton Runner | `issue view` | 6 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n` | 5 |
| Atomaton Runner | `api repos/:repo/commits/115b3c5244e0a69696b8574b5aedc223014c384e/check-runs` | 5 |
| Atomaton Runner | `api repos/:repo/rules/branches/atomaton/issue-543` | 5 |
| Atomaton Runner | `api rate_limit` | 4 |
| Atomaton Runner | `api repos/:repo/pulls/:n/files` | 4 |
| Atomaton Runner | `api repos/:repo/actions/runs` | 3 |
| Atomaton Runner | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 3 |
| Atomaton Runner | `api repos/:repo/collaborators` | 3 |
| Atomaton Runner | `api repos/:repo/compare/atomaton/issue-543...115b3c5244e0a69696b8574b5aedc223014c384e` | 3 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 3 |
| Atomaton Runner | `api repos/:repo/pulls` | 3 |
| Atomaton Runner | `pr list` | 3 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-570` | 2 |
| Atomaton Runner | `api repos/:repo/pulls/:n` | 2 |
| Atomaton Runner | `workflow run` | 2 |
| Atomaton Runner | `api repos/:repo/actions/jobs/:n/logs` | 1 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n/jobs` | 1 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels` | 1 |
| Atomaton Runner | `api repos/:repo/pulls/:n/comments` | 1 |
| Atomaton Runner | `api repos/:repo/pulls/:n/reviews` | 1 |
| Atomaton Runner | `issue comment` | 1 |
| Atomaton Runner | `label create` | 1 |
| Atomaton Runner | `pr create` | 1 |
| **Atomaton Manual Comment** | (all) | 195 |
| Atomaton Manual Comment | `api graphql` | 89 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/comments` | 32 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n` | 23 |
| Atomaton Manual Comment | `run list` | 16 |
| Atomaton Manual Comment | `api repos/:repo/collaborators/yuma-seno/permission` | 11 |
| Atomaton Manual Comment | `issue view` | 11 |
| Atomaton Manual Comment | `api rate_limit` | 2 |
| Atomaton Manual Comment | `api repos/:repo/issues/comments/:n` | 2 |
| Atomaton Manual Comment | `api repos/:repo/actions/runs/:n` | 1 |
| Atomaton Manual Comment | `api repos/:repo/collaborators` | 1 |
| Atomaton Manual Comment | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 1 |
| Atomaton Manual Comment | `api repos/:repo/git/matching-refs/heads/atomaton/issue-570` | 1 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/labels` | 1 |
| Atomaton Manual Comment | `api repos/:repo/pulls` | 1 |
| Atomaton Manual Comment | `label create` | 1 |
| Atomaton Manual Comment | `pr list` | 1 |
| Atomaton Manual Comment | `workflow run` | 1 |
| **Atomaton Patrol** | (all) | 151 |
| Atomaton Patrol | `api graphql` | 50 |
| Atomaton Patrol | `api repos/:repo/issues/:n/comments` | 40 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 14 |
| Atomaton Patrol | `api rate_limit` | 11 |
| Atomaton Patrol | `api repos/:repo/actions/runs/:n` | 9 |
| Atomaton Patrol | `api repos/:repo/issues/:n` | 7 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 4 |
| Atomaton Patrol | `api repos/:repo/issues` | 4 |
| Atomaton Patrol | `run list` | 4 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 2 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 2 |
| Atomaton Patrol | `issue list` | 2 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 1 |
| Atomaton Patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| **Atomaton Validate PR** | (all) | 64 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/comments` | 11 |
| Atomaton Validate PR | `api graphql` | 10 |
| Atomaton Validate PR | `run list` | 8 |
| Atomaton Validate PR | `pr view` | 7 |
| Atomaton Validate PR | `api repos/:repo/issues/:n` | 5 |
| Atomaton Validate PR | `api repos/:repo/commits/115b3c5244e0a69696b8574b5aedc223014c384e/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/compare/de98de711e119bb5cca2f4f1db0915a87bec864b...115b3c5244e0a69696b8574b5aedc223014c384e` | 4 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n/jobs` | 2 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/atomaton/issue-543` | 2 |
| Atomaton Validate PR | `release download` | 2 |
| Atomaton Validate PR | `workflow run` | 2 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n` | 1 |
| Atomaton Validate PR | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |
| Atomaton Validate PR | `api repos/:repo/check-runs` | 1 |
| Atomaton Validate PR | `api repos/:repo/check-runs/:n` | 1 |
| Atomaton Validate PR | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Validate PR | `issue comment` | 1 |
| Atomaton Validate PR | `workflow view` | 1 |
| **Atomaton Check** | (all) | 18 |
| Atomaton Check | `api repos/:repo/issues/:n` | 4 |
| Atomaton Check | `api repos/:repo/issues/:n/comments` | 4 |
| Atomaton Check | `api graphql` | 3 |
| Atomaton Check | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |
| Atomaton Check | `api repos/:repo/commits/115b3c5244e0a69696b8574b5aedc223014c384e/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/pulls/:n/files` | 1 |
| Atomaton Check | `pr view` | 1 |
| Atomaton Check | `run list` | 1 |
| Atomaton Check | `workflow run` | 1 |
| **Atomaton New Release** | (all) | 2 |
| Atomaton New Release | `api repos/:repo/releases/latest` | 1 |
| Atomaton New Release | `issue list` | 1 |

Total: 804 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2026-12-31 17:00 | 28 | 1807 | 404 | Atomaton Patrol: 368, Atomaton Validate PR: 166, Atomaton PR Closed: 16, Atomaton Deploy Entry: 1, Atomaton Deploy: 4, Atomaton Check: 57, Atomaton Runner: 1170, Atomaton New Release: 4, Atomaton Update: 21 |
| 2026-12-31 18:00 | 3 | 193 | 56 | Atomaton Patrol: 191, Atomaton New Release: 2 |
| 2026-12-31 19:00 | 3 | 188 | 60 | Atomaton Patrol: 186, Atomaton New Release: 2 |
| 2026-12-31 20:00 | 3 | 188 | 60 | Atomaton Patrol: 186, Atomaton New Release: 2 |
| 2026-12-31 21:00 | 9 | 864 | 194 | Atomaton Patrol: 211, Atomaton Manual Comment: 195, Atomaton New Release: 2, Atomaton Validate PR: 64, Atomaton Check: 18, Atomaton Runner: 374 |
| 2026-12-31 22:00 | 1 | 20 | 0 | Atomaton Patrol: 20 |

### Quotas by hour

Lowest `remaining` / `limit` GitHub returned in the hour. Jobs read it now and then, not after every call, so the real low can be lower. `unknown`: not read in that hour. A quota is shared by everything that uses its token, so figures of two repositories are not to be added.

| hour (UTC) | github.token core | github.token graphql | github.token search | github.token code_search | ATOMATON_UPDATE_TOKEN core | ATOMATON_UPDATE_TOKEN graphql |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-31 17:00 | 4700 / 5000 | 4841 / 5000 | 30 / 30 | 10 / 10 | 4979 / 5000 | 4945 / 5000 |
| 2026-12-31 18:00 | 4679 / 5000 | 4924 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 19:00 | 4981 / 5000 | 4981 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 20:00 | 4986 / 5000 | 4975 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 21:00 | 4944 / 5000 | 4899 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 22:00 | 4903 / 5000 | 4894 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
| **53010108770#1** |  |  | 164 | 25 | 21 | 22 |
| 53010108770 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 50 |  |  |  |
| 53010108770 | Atomaton Runner / run | `api graphql` | 45 |  |  |  |
| 53010108770 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 21 |  |  |  |
| 53010108770 | Atomaton Runner / run | `run list` | 12 |  |  |  |
| 53010108770 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 8 |  |  |  |
| 53010108770 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 4 |  |  |  |
| 53010108770 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 53010108770 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-568` | 2 |  |  |  |
| 53010108770 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 53010108770 | Atomaton Runner / run | `issue comment` | 2 |  |  |  |
| 53010108770 | Atomaton Runner / run | `issue view` | 2 |  |  |  |
| 53010108770 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/01-flow.png` | 1 |  |  |  |
| 53010108770 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/02-decide.png` | 1 |  |  |  |
| 53010108770 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/03-yours.png` | 1 |  |  |  |
| 53010108770 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/04-changes.png` | 1 |  |  |  |
| 53010108770 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 53010108770 | Atomaton Runner / run | `api repos/:repo/branches/atomaton/issue-543` | 1 |  |  |  |
| 53010108770 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 53010108770 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 1 |  |  |  |
| 53010108770 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 53010108770 | Atomaton Runner / run | `api repos/:repo/pulls` | 1 |  |  |  |
| 53010108770 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 53010108770 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 53010108770 | Atomaton Runner / run | `issue close` | 1 |  |  |  |
| 53010108770 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| **53013604807#1** |  |  | 89 | 28 | 33 | 12 |
| 53013604807 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 53013604807 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 28 |  |  |  |
| 53013604807 | Atomaton Patrol / patrol | `api graphql` | 18 |  |  |  |
| 53013604807 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs/:n` | 5 |  |  |  |
| 53013604807 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 53013604807 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 53013604807 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 53013604807 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 53013604807 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 53013604807 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53013604807 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 53013604807 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 14 |  |  |  |
| 53013604807 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 53013604807 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 53013604807 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 53013604807 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **53014793973#1** |  |  | 2 | 0 |  |  |
| 53014793973 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 53014793973 | Atomaton New Release / notify | `issue list` | 1 |  |  |  |
| **53017681101#1** |  |  | 102 | 28 | 10 | -67 |
| 53017681101 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 53017681101 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 53017681101 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 53017681101 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 2 |  |  |  |
| 53017681101 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 53017681101 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 28 |  |  |  |
| 53017681101 | Atomaton Patrol / patrol | `api graphql` | 18 |  |  |  |
| 53017681101 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs/:n` | 5 |  |  |  |
| 53017681101 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 53017681101 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 53017681101 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 53017681101 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 53017681101 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 53017681101 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53017681101 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 53017681101 | Atomaton Patrol / dashboard | `api graphql` | 25 |  |  |  |
| 53017681101 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **53021905245#1** |  |  | 80 | 30 | 4 | 5 |
| 53021905245 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 53021905245 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 53021905245 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 1 |  |  |  |
| 53021905245 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 53021905245 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 53021905245 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 30 |  |  |  |
| 53021905245 | Atomaton Patrol / patrol | `api graphql` | 19 |  |  |  |
| 53021905245 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs/:n` | 5 |  |  |  |
| 53021905245 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 53021905245 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 53021905245 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 53021905245 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53021905245 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 53021905245 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 53021905245 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53021905245 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **53022739612#1** |  |  | 2 | 0 |  |  |
| 53022739612 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 53022739612 | Atomaton New Release / notify | `issue list` | 1 |  |  |  |
| **53025980955#1** |  |  | 106 | 30 | -10 | -2 |
| 53025980955 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 53025980955 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 53025980955 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 2 |  |  |  |
| 53025980955 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 53025980955 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 53025980955 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 30 |  |  |  |
| 53025980955 | Atomaton Patrol / patrol | `api graphql` | 19 |  |  |  |
| 53025980955 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs/:n` | 5 |  |  |  |
| 53025980955 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 53025980955 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 53025980955 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 53025980955 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53025980955 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 53025980955 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 53025980955 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53025980955 | Atomaton Patrol / dashboard | `api graphql` | 25 |  |  |  |
| 53025980955 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **53030053641#1** |  |  | 80 | 30 | 8 | 5 |
| 53030053641 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 53030053641 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 53030053641 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 53030053641 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 1 |  |  |  |
| 53030053641 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 53030053641 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 30 |  |  |  |
| 53030053641 | Atomaton Patrol / patrol | `api graphql` | 19 |  |  |  |
| 53030053641 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs/:n` | 5 |  |  |  |
| 53030053641 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 53030053641 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 53030053641 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 53030053641 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53030053641 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 53030053641 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 53030053641 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53030053641 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **53031045543#1** |  |  | 2 | 0 |  |  |
| 53031045543 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 53031045543 | Atomaton New Release / notify | `issue list` | 1 |  |  |  |
| **53033935437#1** |  |  | 106 | 30 | 9 | 12 |
| 53033935437 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 53033935437 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 53033935437 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 53033935437 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 2 |  |  |  |
| 53033935437 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 53033935437 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 30 |  |  |  |
| 53033935437 | Atomaton Patrol / patrol | `api graphql` | 19 |  |  |  |
| 53033935437 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs/:n` | 5 |  |  |  |
| 53033935437 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 53033935437 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 53033935437 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 53033935437 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53033935437 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 53033935437 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 53033935437 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53033935437 | Atomaton Patrol / dashboard | `api graphql` | 25 |  |  |  |
| 53033935437 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **53037893849#1** |  |  | 80 | 30 | 7 | 6 |
| 53037893849 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 53037893849 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 53037893849 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 53037893849 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 1 |  |  |  |
| 53037893849 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 53037893849 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 30 |  |  |  |
| 53037893849 | Atomaton Patrol / patrol | `api graphql` | 19 |  |  |  |
| 53037893849 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs/:n` | 5 |  |  |  |
| 53037893849 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 53037893849 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 53037893849 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 53037893849 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53037893849 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 53037893849 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 53037893849 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53037893849 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **53038745081#1** |  |  | 2 | 0 |  |  |
| 53038745081 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 53038745081 | Atomaton New Release / notify | `issue list` | 1 |  |  |  |
| **53038920398#1** |  |  | 195 | 43 | 25 | 29 |
| 53038920398 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 4 |  |  |  |
| 53038920398 | Atomaton Manual Comment / parse | `run list` | 4 |  |  |  |
| 53038920398 | Atomaton Manual Comment / parse | `api graphql` | 3 |  |  |  |
| 53038920398 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 3 |  |  |  |
| 53038920398 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 53038920398 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 53038920398 | Atomaton Manual Comment / run | `api graphql` | 86 |  |  |  |
| 53038920398 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/comments` | 28 |  |  |  |
| 53038920398 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n` | 20 |  |  |  |
| 53038920398 | Atomaton Manual Comment / run | `run list` | 12 |  |  |  |
| 53038920398 | Atomaton Manual Comment / run | `issue view` | 11 |  |  |  |
| 53038920398 | Atomaton Manual Comment / run | `api repos/:repo/collaborators/yuma-seno/permission` | 8 |  |  |  |
| 53038920398 | Atomaton Manual Comment / run | `api rate_limit` | 2 |  |  |  |
| 53038920398 | Atomaton Manual Comment / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 53038920398 | Atomaton Manual Comment / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 53038920398 | Atomaton Manual Comment / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 1 |  |  |  |
| 53038920398 | Atomaton Manual Comment / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-570` | 1 |  |  |  |
| 53038920398 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 53038920398 | Atomaton Manual Comment / run | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 53038920398 | Atomaton Manual Comment / run | `api repos/:repo/pulls` | 1 |  |  |  |
| 53038920398 | Atomaton Manual Comment / run | `label create` | 1 |  |  |  |
| 53038920398 | Atomaton Manual Comment / run | `pr list` | 1 |  |  |  |
| 53038920398 | Atomaton Manual Comment / run | `workflow run` | 1 |  |  |  |
| **53041681697#1** |  |  | 131 | 45 | 12 | 15 |
| 53041681697 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 3 |  |  |  |
| 53041681697 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 53041681697 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 53041681697 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 53041681697 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 53041681697 | Atomaton Patrol / prune-rescue | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 53041681697 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 40 |  |  |  |
| 53041681697 | Atomaton Patrol / patrol | `api graphql` | 25 |  |  |  |
| 53041681697 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs/:n` | 9 |  |  |  |
| 53041681697 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 5 |  |  |  |
| 53041681697 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 53041681697 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 53041681697 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 53041681697 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 53041681697 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 53041681697 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53041681697 | Atomaton Patrol / dashboard | `api graphql` | 25 |  |  |  |
| 53041681697 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **53043425671#1** |  |  | 13 | 1 |  |  |
| 53043425671 | Atomaton Validate PR / machinery | `api repos/:repo/compare/de98de711e119bb5cca2f4f1db0915a87bec864b...115b3c5244e0a69696b8574b5aedc223014c384e` | 1 |  |  |  |
| 53043425671 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 53043425671 | Atomaton Validate PR / validate | `api repos/:repo/commits/115b3c5244e0a69696b8574b5aedc223014c384e/check-runs` | 2 |  |  |  |
| 53043425671 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53043425671 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53043425671 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 53043425671 | Atomaton Validate PR / validate | `api repos/:repo/compare/de98de711e119bb5cca2f4f1db0915a87bec864b...115b3c5244e0a69696b8574b5aedc223014c384e` | 1 |  |  |  |
| 53043425671 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| 53043425671 | Atomaton Validate PR / validate | `release download` | 1 |  |  |  |
| 53043425671 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 53043425671 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **53039454220#1** |  |  | 231 | 27 | -15 | 46 |
| 53039454220 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 85 |  |  |  |
| 53039454220 | Atomaton Runner / run | `api graphql` | 71 |  |  |  |
| 53039454220 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 23 |  |  |  |
| 53039454220 | Atomaton Runner / run | `run list` | 13 |  |  |  |
| 53039454220 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 7 |  |  |  |
| 53039454220 | Atomaton Runner / run | `issue view` | 6 |  |  |  |
| 53039454220 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 5 |  |  |  |
| 53039454220 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 3 |  |  |  |
| 53039454220 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 3 |  |  |  |
| 53039454220 | Atomaton Runner / run | `api repos/:repo/pulls` | 3 |  |  |  |
| 53039454220 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 53039454220 | Atomaton Runner / run | `api repos/:repo/collaborators` | 2 |  |  |  |
| 53039454220 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-570` | 2 |  |  |  |
| 53039454220 | Atomaton Runner / run | `pr list` | 2 |  |  |  |
| 53039454220 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 53039454220 | Atomaton Runner / run | `issue comment` | 1 |  |  |  |
| 53039454220 | Atomaton Runner / run | `pr create` | 1 |  |  |  |
| 53039454220 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **53043532587#1** |  |  | 18 | 0 |  |  |
| 53043532587 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 53043532587 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53043532587 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 53043532587 | Atomaton Check / signal-validation | `api graphql` | 3 |  |  |  |
| 53043532587 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n/comments` | 3 |  |  |  |
| 53043532587 | Atomaton Check / signal-validation | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53043532587 | Atomaton Check / signal-validation | `api repos/:repo/commits/115b3c5244e0a69696b8574b5aedc223014c384e/check-runs` | 1 |  |  |  |
| 53043532587 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 53043532587 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 53043532587 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 53043532587 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **53043832529#1** |  |  | 51 | 8 |  |  |
| 53043832529 | Atomaton Validate PR / machinery | `api repos/:repo/compare/de98de711e119bb5cca2f4f1db0915a87bec864b...115b3c5244e0a69696b8574b5aedc223014c384e` | 1 |  |  |  |
| 53043832529 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 53043832529 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 11 |  |  |  |
| 53043832529 | Atomaton Validate PR / validate | `api graphql` | 10 |  |  |  |
| 53043832529 | Atomaton Validate PR / validate | `run list` | 8 |  |  |  |
| 53043832529 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 5 |  |  |  |
| 53043832529 | Atomaton Validate PR / validate | `pr view` | 3 |  |  |  |
| 53043832529 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 2 |  |  |  |
| 53043832529 | Atomaton Validate PR / validate | `api repos/:repo/commits/115b3c5244e0a69696b8574b5aedc223014c384e/check-runs` | 2 |  |  |  |
| 53043832529 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 53043832529 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53043832529 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53043832529 | Atomaton Validate PR / validate | `api repos/:repo/compare/de98de711e119bb5cca2f4f1db0915a87bec864b...115b3c5244e0a69696b8574b5aedc223014c384e` | 1 |  |  |  |
| 53043832529 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| 53043832529 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| 53043832529 | Atomaton Validate PR / validate | `release download` | 1 |  |  |  |
| 53043832529 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **53043978107#1** |  |  | 143 | 40 | 18 | 11 |
| 53043978107 | Atomaton Runner / run | `api graphql` | 29 |  |  |  |
| 53043978107 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 29 |  |  |  |
| 53043978107 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 24 |  |  |  |
| 53043978107 | Atomaton Runner / run | `run list` | 12 |  |  |  |
| 53043978107 | Atomaton Runner / run | `pr view` | 8 |  |  |  |
| 53043978107 | Atomaton Runner / run | `api repos/:repo/commits/115b3c5244e0a69696b8574b5aedc223014c384e/check-runs` | 5 |  |  |  |
| 53043978107 | Atomaton Runner / run | `api repos/:repo/rules/branches/atomaton/issue-543` | 5 |  |  |  |
| 53043978107 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 3 |  |  |  |
| 53043978107 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 3 |  |  |  |
| 53043978107 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 3 |  |  |  |
| 53043978107 | Atomaton Runner / run | `api repos/:repo/compare/atomaton/issue-543...115b3c5244e0a69696b8574b5aedc223014c384e` | 3 |  |  |  |
| 53043978107 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 3 |  |  |  |
| 53043978107 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 53043978107 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 53043978107 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 53043978107 | Atomaton Runner / run | `api repos/:repo/actions/jobs/:n/logs` | 1 |  |  |  |
| 53043978107 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53043978107 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 53043978107 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 53043978107 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 53043978107 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 53043978107 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 53043978107 | Atomaton Runner / run | `label create` | 1 |  |  |  |
| 53043978107 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 53043978107 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **53045429173#1** |  |  | 20 | 0 | 22 | -104 |
| 53045429173 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 53045429173 | Atomaton Patrol / prune-rescue | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 53045429173 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 11 |  |  |  |
| 53045429173 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 53045429173 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 53045429173 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 53045429173 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
