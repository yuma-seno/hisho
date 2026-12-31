# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-31.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 441 | 0.9% | 125 | 4,116 | 12 | 10.7 |
| Last 30 days | 1,839 | 1.3% | 76 | 6,191 | 8 | 8.4 |
| Last year | 1,853 | 1.2% | 77 | 6,191 | 8 | 8.4 |
| All time | 1,853 | 1.2% | 77 | 6,191 | 8 | 8.4 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,830 |
| `failed` | 18 |
| `stopped` | 4 |
| `context_limit` | 1 |

## Last 7 days

174 sessions.

**Ran to an end without a report:** 42 of 172 sessions whose last run the core recorded as `completed` — 24.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**224,164,860 tokens** over 170 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**86.6% of that prompt was served from cache**, over the 168 of 170 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 763,925 | 2,209,030 | 20,816,851 | 24,311,443 | 224,164,860 |
| messages per session | 73 | 135 | 217 | 361 | 14,175 |

| agent | sessions | share |
| --- | ---: | ---: |
| `engineer` | 71 | 40.8% |
| `reviewer` | 71 | 40.8% |
| `atomaton` | 21 | 12.1% |
| `designer` | 7 | 4% |
| `architect` | 4 | 2.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `read` | 1,587 | 46 | 1 | 2.9% |
| `bash` | 1,354 | 96 | 14 | 7.1% |
| `grep` | 563 | 16 | 0 | 2.8% |
| `load_skill` | 301 | 3 | 0 | 1% |
| `get_job_log` | 259 | 1 | 0 | 0.4% |
| `check_merge_readiness` | 171 | 0 | 0 | 0% |
| `get_issue_comments` | 168 | 0 | 0 | 0% |
| `commit_and_push` | 124 | 0 | 0 | 0% |
| `get_pr` | 114 | 0 | 0 | 0% |
| `write` | 112 | 0 | 0 | 0% |
| `fetch` | 97 | 10 | 0 | 10.3% |
| `edit` | 84 | 0 | 1 | 0% |
| `get_pr_diff` | 80 | 1 | 0 | 1.3% |
| `get_workflow_run` | 73 | 11 | 0 | 15.1% |
| `create_pr` | 62 | 1 | 0 | 1.6% |
| `list_workflow_runs` | 53 | 0 | 0 | 0% |
| `update_pr` | 53 | 2 | 0 | 3.8% |
| `get_issue` | 52 | 0 | 0 | 0% |
| `read_public_thread` | 48 | 0 | 0 | 0% |
| `get_branch` | 46 | 0 | 0 | 0% |
| `get_check_runs` | 39 | 0 | 0 | 0% |
| `glob` | 36 | 1 | 0 | 2.8% |
| `search_public_issues` | 33 | 0 | 0 | 0% |
| `get_pr_reviews` | 31 | 1 | 0 | 3.2% |
| `merge_pr` | 25 | 5 | 0 | 20% |
| `search_issues` | 25 | 0 | 0 | 0% |
| `delegate` | 23 | 0 | 0 | 0% |
| `merge_base_into_branch` | 20 | 0 | 2 | 0% |
| `publish_draft` | 20 | 0 | 0 | 0% |
| `list` | 19 | 1 | 0 | 5.3% |
| `list_pr_review_comments` | 19 | 0 | 0 | 0% |
| `request_close_issue` | 19 | 0 | 0 | 0% |
| `delegate_readonly` | 17 | 2 | 0 | 11.8% |
| `list_prs` | 16 | 0 | 0 | 0% |
| `delegate_large` | 12 | 0 | 0 | 0% |
| `get_issue_family` | 10 | 0 | 0 | 0% |
| `launch_sub_agent` | 9 | 0 | 0 | 0% |
| `search_code` | 9 | 0 | 0 | 0% |
| `create_sub_issue` | 8 | 0 | 0 | 0% |
| `sync_branch` | 8 | 0 | 0 | 0% |
| `create_root_issue` | 6 | 1 | 0 | 16.7% |
| `edit_sub_issue_body` | 4 | 0 | 0 | 0% |
| `search_remote_code` | 2 | 0 | 0 | 0% |
| `list_issues` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 904 | 66.8% |
| `edit` | 334 | 24.7% |
| `open` | 63 | 4.7% |
| `search` | 38 | 2.8% |
| `verify` | 15 | 1.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 119 | 39.5% |
| `testing` | 99 | 32.9% |
| `object-design` | 64 | 21.3% |
| `invariant-shape` | 9 | 3% |
| `screenshot` | 6 | 2% |
| `visual-design` | 2 | 0.7% |
| `environment` | 1 | 0.3% |
| `reference-repos` | 1 | 0.3% |

## Last 30 days

693 sessions.

**Ran to an end without a report:** 179 of 685 sessions whose last run the core recorded as `completed` — 26.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**1,024,143,387 tokens** over 912 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.4% of that prompt was served from cache**, over the 907 of 912 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 495,423 | 2,557,124 | 12,102,898 | 27,016,300 | 1,024,143,387 |
| messages per session | 75 | 199 | 350 | 1,458 | 67,053 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 258 | 37.2% |
| `engineer` | 231 | 33.3% |
| `atomaton` | 174 | 25.1% |
| `architect` | 18 | 2.6% |
| `designer` | 12 | 1.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 12,063 | 426 | 218 | 3.5% |
| `read` | 6,235 | 92 | 6 | 1.5% |
| `grep` | 3,339 | 52 | 1 | 1.6% |
| `edit` | 2,000 | 47 | 1 | 2.4% |
| `load_skill` | 563 | 3 | 0 | 0.5% |
| `get_issue_comments` | 561 | 1 | 1 | 0.2% |
| `check_merge_readiness` | 541 | 1 | 1 | 0.2% |
| `fetch` | 516 | 41 | 0 | 7.9% |
| `commit_and_push` | 489 | 27 | 0 | 5.5% |
| `get_pr` | 471 | 2 | 0 | 0.4% |
| `write` | 384 | 10 | 0 | 2.6% |
| `get_issue` | 382 | 1 | 0 | 0.3% |
| `get_check_runs` | 381 | 6 | 0 | 1.6% |
| `create_pr` | 338 | 38 | 0 | 11.2% |
| `list` | 288 | 2 | 0 | 0.7% |
| `get_job_log` | 276 | 1 | 0 | 0.4% |
| `get_pr_diff` | 272 | 2 | 0 | 0.7% |
| `get_branch` | 239 | 1 | 0 | 0.4% |
| `merge_pr` | 217 | 6 | 0 | 2.8% |
| `glob` | 209 | 1 | 0 | 0.5% |
| `request_close_issue` | 206 | 8 | 0 | 3.9% |
| `get_pr_reviews` | 179 | 1 | 0 | 0.6% |
| `update_pr` | 149 | 7 | 0 | 4.7% |
| `create_sub_issue` | 112 | 9 | 0 | 8% |
| `search_code` | 109 | 0 | 0 | 0% |
| `list_pr_review_comments` | 108 | 0 | 0 | 0% |
| `get_workflow_run` | 83 | 11 | 0 | 13.3% |
| `search_issues` | 82 | 0 | 0 | 0% |
| `merge_base_into_branch` | 73 | 6 | 3 | 8.2% |
| `launch_sub_agent` | 69 | 3 | 0 | 4.3% |
| `list_prs` | 64 | 0 | 0 | 0% |
| `list_workflow_runs` | 60 | 0 | 0 | 0% |
| `read_public_thread` | 49 | 0 | 0 | 0% |
| `publish_draft` | 48 | 0 | 0 | 0% |
| `delegate` | 45 | 1 | 0 | 2.2% |
| `search_public_issues` | 33 | 0 | 0 | 0% |
| `sync_branch` | 29 | 8 | 0 | 27.6% |
| `delegate_readonly` | 28 | 2 | 0 | 7.1% |
| `create_root_issue` | 27 | 3 | 0 | 11.1% |
| `delegate_large` | 22 | 0 | 0 | 0% |
| `search_remote_code` | 16 | 5 | 0 | 31.3% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `get_issue_family` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 5 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 8,096 | 67.1% |
| `edit` | 1,607 | 13.3% |
| `verify` | 977 | 8.1% |
| `search` | 894 | 7.4% |
| `open` | 489 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 337 | 59.9% |
| `testing` | 104 | 18.5% |
| `object-design` | 67 | 11.9% |
| `web-search` | 18 | 3.2% |
| `invariant-shape` | 13 | 2.3% |
| `screenshot` | 7 | 1.2% |
| `environment` | 5 | 0.9% |
| `visual-design` | 5 | 0.9% |
| `reference-repos` | 2 | 0.4% |
| `vector-design` | 2 | 0.4% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

## Last year

701 sessions.

**Ran to an end without a report:** 179 of 693 sessions whose last run the core recorded as `completed` — 25.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**1,039,148,118 tokens** over 923 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.3% of that prompt was served from cache**, over the 918 of 923 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 505,952 | 2,557,124 | 12,102,898 | 27,016,300 | 1,039,148,118 |
| messages per session | 74 | 197 | 326 | 1,458 | 67,614 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 262 | 37.4% |
| `engineer` | 232 | 33.1% |
| `atomaton` | 177 | 25.2% |
| `architect` | 18 | 2.6% |
| `designer` | 12 | 1.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 12,142 | 431 | 221 | 3.5% |
| `read` | 6,310 | 92 | 6 | 1.5% |
| `grep` | 3,376 | 52 | 1 | 1.5% |
| `edit` | 2,008 | 48 | 1 | 2.4% |
| `load_skill` | 570 | 3 | 0 | 0.5% |
| `get_issue_comments` | 566 | 1 | 1 | 0.2% |
| `fetch` | 553 | 45 | 0 | 8.1% |
| `check_merge_readiness` | 545 | 1 | 1 | 0.2% |
| `commit_and_push` | 490 | 27 | 0 | 5.5% |
| `get_pr` | 477 | 2 | 0 | 0.4% |
| `get_check_runs` | 395 | 7 | 0 | 1.8% |
| `write` | 393 | 14 | 0 | 3.6% |
| `get_issue` | 383 | 1 | 0 | 0.3% |
| `create_pr` | 339 | 38 | 0 | 11.2% |
| `list` | 303 | 2 | 0 | 0.7% |
| `get_job_log` | 276 | 1 | 0 | 0.4% |
| `get_pr_diff` | 273 | 2 | 0 | 0.7% |
| `get_branch` | 242 | 1 | 0 | 0.4% |
| `merge_pr` | 217 | 6 | 0 | 2.8% |
| `glob` | 216 | 1 | 0 | 0.5% |
| `request_close_issue` | 206 | 8 | 0 | 3.9% |
| `get_pr_reviews` | 182 | 1 | 0 | 0.5% |
| `update_pr` | 149 | 7 | 0 | 4.7% |
| `create_sub_issue` | 112 | 9 | 0 | 8% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `get_workflow_run` | 83 | 11 | 0 | 13.3% |
| `search_issues` | 82 | 0 | 0 | 0% |
| `merge_base_into_branch` | 73 | 6 | 3 | 8.2% |
| `launch_sub_agent` | 69 | 3 | 0 | 4.3% |
| `list_prs` | 66 | 0 | 0 | 0% |
| `list_workflow_runs` | 60 | 0 | 0 | 0% |
| `read_public_thread` | 49 | 0 | 0 | 0% |
| `publish_draft` | 48 | 0 | 0 | 0% |
| `delegate` | 45 | 1 | 0 | 2.2% |
| `search_public_issues` | 33 | 0 | 0 | 0% |
| `delegate_readonly` | 29 | 2 | 0 | 6.9% |
| `sync_branch` | 29 | 8 | 0 | 27.6% |
| `create_root_issue` | 27 | 3 | 0 | 11.1% |
| `delegate_large` | 22 | 0 | 0 | 0% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `get_issue_family` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 5 | 0 | 0 | 0% |
| `open_base_edit_pr` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 8,162 | 67.2% |
| `edit` | 1,611 | 13.3% |
| `verify` | 977 | 8% |
| `search` | 899 | 7.4% |
| `open` | 493 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 344 | 60.4% |
| `testing` | 104 | 18.2% |
| `object-design` | 67 | 11.8% |
| `web-search` | 18 | 3.2% |
| `invariant-shape` | 13 | 2.3% |
| `screenshot` | 7 | 1.2% |
| `environment` | 5 | 0.9% |
| `visual-design` | 5 | 0.9% |
| `reference-repos` | 2 | 0.4% |
| `vector-design` | 2 | 0.4% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

## All time

761 sessions.

**Ran to an end without a report:** 179 of 693 sessions whose last run the core recorded as `completed` — 25.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 60 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**1,039,148,118 tokens** over 923 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.3% of that prompt was served from cache**, over the 918 of 923 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 505,952 | 2,557,124 | 12,102,898 | 27,016,300 | 1,039,148,118 |
| messages per session | 72 | 192 | 326 | 1,458 | 68,329 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 292 | 38.4% |
| `engineer` | 258 | 33.9% |
| `atomaton` | 178 | 23.4% |
| `architect` | 18 | 2.4% |
| `designer` | 13 | 1.7% |
| `automaton` | 1 | 0.1% |
| `engineerr` | 1 | 0.1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 12,142 | 431 | 221 | 3.5% |
| `read` | 6,310 | 92 | 6 | 1.5% |
| `grep` | 3,376 | 52 | 1 | 1.5% |
| `edit` | 2,008 | 48 | 1 | 2.4% |
| `load_skill` | 570 | 3 | 0 | 0.5% |
| `get_issue_comments` | 566 | 1 | 1 | 0.2% |
| `fetch` | 553 | 45 | 0 | 8.1% |
| `check_merge_readiness` | 545 | 1 | 1 | 0.2% |
| `commit_and_push` | 490 | 27 | 0 | 5.5% |
| `get_pr` | 477 | 2 | 0 | 0.4% |
| `get_check_runs` | 395 | 7 | 0 | 1.8% |
| `write` | 393 | 14 | 0 | 3.6% |
| `get_issue` | 383 | 1 | 0 | 0.3% |
| `create_pr` | 339 | 38 | 0 | 11.2% |
| `list` | 303 | 2 | 0 | 0.7% |
| `get_job_log` | 276 | 1 | 0 | 0.4% |
| `get_pr_diff` | 273 | 2 | 0 | 0.7% |
| `get_branch` | 242 | 1 | 0 | 0.4% |
| `merge_pr` | 217 | 6 | 0 | 2.8% |
| `glob` | 216 | 1 | 0 | 0.5% |
| `request_close_issue` | 206 | 8 | 0 | 3.9% |
| `get_pr_reviews` | 182 | 1 | 0 | 0.5% |
| `update_pr` | 149 | 7 | 0 | 4.7% |
| `create_sub_issue` | 112 | 9 | 0 | 8% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `get_workflow_run` | 83 | 11 | 0 | 13.3% |
| `search_issues` | 82 | 0 | 0 | 0% |
| `merge_base_into_branch` | 73 | 6 | 3 | 8.2% |
| `launch_sub_agent` | 69 | 3 | 0 | 4.3% |
| `list_prs` | 66 | 0 | 0 | 0% |
| `list_workflow_runs` | 60 | 0 | 0 | 0% |
| `read_public_thread` | 49 | 0 | 0 | 0% |
| `publish_draft` | 48 | 0 | 0 | 0% |
| `delegate` | 45 | 1 | 0 | 2.2% |
| `search_public_issues` | 33 | 0 | 0 | 0% |
| `delegate_readonly` | 29 | 2 | 0 | 6.9% |
| `sync_branch` | 29 | 8 | 0 | 27.6% |
| `create_root_issue` | 27 | 3 | 0 | 11.1% |
| `delegate_large` | 22 | 0 | 0 | 0% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `get_issue_family` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 5 | 0 | 0 | 0% |
| `open_base_edit_pr` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 8,162 | 67.2% |
| `edit` | 1,611 | 13.3% |
| `verify` | 977 | 8% |
| `search` | 899 | 7.4% |
| `open` | 493 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 344 | 60.4% |
| `testing` | 104 | 18.2% |
| `object-design` | 67 | 11.8% |
| `web-search` | 18 | 3.2% |
| `invariant-shape` | 13 | 2.3% |
| `screenshot` | 7 | 1.2% |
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
| `atomaton-github-mcp/check_merge_readiness` | 123 | 1170 | 9.5 | `api graphql` 164, `pr view` 131, `api repos/:repo/pulls/:n/files` 127, `api repos/:repo/actions/runs` 123, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 123, `api repos/:repo/issues/:n/comments` 123, `api repos/:repo/rules/branches/main` 74, `api repos/:repo/rules/branches/atomaton/issue-543` 46, `api repos/:repo/collaborators/yuma-seno/permission` 9, `api repos/:repo/commits/4887b58a13c5179420b5738e453f0641e54a0c72/check-runs` 4, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 4, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 4, `api repos/:repo/commits/980542d20a3395ee4f1de93c93f8693ace63489a/check-runs` 4, `api repos/:repo/compare/atomaton/issue-543...980542d20a3395ee4f1de93c93f8693ace63489a` 4, `api repos/:repo/compare/main...4887b58a13c5179420b5738e453f0641e54a0c72` 4, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 4, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 4, `api repos/:repo/commits/0474e75b78f17152be6e910d1835c97dda6b1e69/check-runs` 3, `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` 3, `api repos/:repo/commits/49df04e88606aa4c1589cd7c0721f42efa253771/check-runs` 3, `api repos/:repo/commits/6447ce738f95345af1ce40fd556599ce34dd3f62/check-runs` 3, `api repos/:repo/commits/75a2e3a26ad43227865d1a3021b342a5265253e7/check-runs` 3, `api repos/:repo/commits/ab0a594aa02b2e384d7102a4be9c437ed6d6bd99/check-runs` 3, `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` 3, `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` 3, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 3, `api repos/:repo/commits/b782e592325d5e0e923de6b1fc1aee7ae6329c91/check-runs` 3, `api repos/:repo/compare/atomaton/issue-543...49df04e88606aa4c1589cd7c0721f42efa253771` 3, `api repos/:repo/compare/atomaton/issue-543...6447ce738f95345af1ce40fd556599ce34dd3f62` 3, `api repos/:repo/compare/atomaton/issue-543...75a2e3a26ad43227865d1a3021b342a5265253e7` 3, `api repos/:repo/compare/atomaton/issue-543...ac66932d21d93d9d2f2d38ad904b95a7724312b0` 3, `api repos/:repo/compare/main...0474e75b78f17152be6e910d1835c97dda6b1e69` 3, `api repos/:repo/compare/main...1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca` 3, `api repos/:repo/compare/main...ab0a594aa02b2e384d7102a4be9c437ed6d6bd99` 3, `api repos/:repo/compare/main...abfed79ed75f95d4e4e99e122d1bfc6819cc9b72` 3, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 3, `api repos/:repo/compare/main...b782e592325d5e0e923de6b1fc1aee7ae6329c91` 3, `api repos/:repo/rules/branches/atomaton/issue-509` 3, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 2, `api repos/:repo/commits/1fead6811114f0c3b9e3e7a58e2449d44cb2a352/check-runs` 2, `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` 2, `api repos/:repo/commits/2af6872e317cce4dc5d9c2c6558faa313b03841d/check-runs` 2, `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` 2, `api repos/:repo/commits/414e14da4b681168c159f09d21ddbbb836ab29a9/check-runs` 2, `api repos/:repo/commits/491ba2ad8eeee4230b92c91d73ff9180d5cb180a/check-runs` 2, `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` 2, `api repos/:repo/commits/80eb2749de54cf4b0776614e4ef3e69dae014045/check-runs` 2, `api repos/:repo/commits/9bdb71727d40183157860bea35be5d1724b75f78/check-runs` 2, `api repos/:repo/commits/9e9d97adf5567f3d19fc8902b4849759011b1d2f/check-runs` 2, `api repos/:repo/commits/a37026d098035b7b85844867bbda66e070788be8/check-runs` 2, `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` 2, `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` 2, `api repos/:repo/commits/c99d530faea9b7cf26b2cfac9215a9d376439d02/check-runs` 2, `api repos/:repo/commits/d34c0ec59c680ba32ed441d6a03ac596903002cc/check-runs` 2, `api repos/:repo/commits/d906d5e07a71b43bd43c86fbb99be8567d1f5e3d/check-runs` 2, `api repos/:repo/commits/d96ff166c1b76c76b1eba515f7287374fda1e0d8/check-runs` 2, `api repos/:repo/commits/f4e14dc4ea2b85164713145d592910bb08fc1751/check-runs` 2, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 2, `api repos/:repo/compare/atomaton/issue-543...1fead6811114f0c3b9e3e7a58e2449d44cb2a352` 2, `api repos/:repo/compare/atomaton/issue-543...2af6872e317cce4dc5d9c2c6558faa313b03841d` 2, `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` 2, `api repos/:repo/compare/atomaton/issue-543...414e14da4b681168c159f09d21ddbbb836ab29a9` 2, `api repos/:repo/compare/atomaton/issue-543...80eb2749de54cf4b0776614e4ef3e69dae014045` 2, `api repos/:repo/compare/atomaton/issue-543...9e9d97adf5567f3d19fc8902b4849759011b1d2f` 2, `api repos/:repo/compare/atomaton/issue-543...a37026d098035b7b85844867bbda66e070788be8` 2, `api repos/:repo/compare/atomaton/issue-543...c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f` 2, `api repos/:repo/compare/atomaton/issue-543...c99d530faea9b7cf26b2cfac9215a9d376439d02` 2, `api repos/:repo/compare/atomaton/issue-543...d906d5e07a71b43bd43c86fbb99be8567d1f5e3d` 2, `api repos/:repo/compare/atomaton/issue-543...d96ff166c1b76c76b1eba515f7287374fda1e0d8` 2, `api repos/:repo/compare/atomaton/issue-543...f4e14dc4ea2b85164713145d592910bb08fc1751` 2, `api repos/:repo/compare/main...225398385853670c2f0dc6552c91aa79de116fe3` 2, `api repos/:repo/compare/main...491ba2ad8eeee4230b92c91d73ff9180d5cb180a` 2, `api repos/:repo/compare/main...5ffe6f641cf2bd8fff6e10e347030be52c1777a5` 2, `api repos/:repo/compare/main...9bdb71727d40183157860bea35be5d1724b75f78` 2, `api repos/:repo/compare/main...b3907518917b4a0731544f2b7c6631958285dad9` 2, `api repos/:repo/compare/main...d34c0ec59c680ba32ed441d6a03ac596903002cc` 2, `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` 1, `api repos/:repo/commits/115b3c5244e0a69696b8574b5aedc223014c384e/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/1ed09469a9afb743bffdb682fd110d0082a2486b/check-runs` 1, `api repos/:repo/commits/2b2b343c0e51b4d4f469184217e36a4a6d42c7c2/check-runs` 1, `api repos/:repo/commits/333a7acd2a101da3d26252208cdaeedd523eec0e/check-runs` 1, `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` 1, `api repos/:repo/commits/3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` 1, `api repos/:repo/commits/494e0b0d8941f4d33f38380587ae98dd79b61f34/check-runs` 1, `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` 1, `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` 1, `api repos/:repo/commits/50b142f0272d90847e43a7f96f86a1c23f3949c3/check-runs` 1, `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` 1, `api repos/:repo/commits/5364b6d9ce144bad3d99a34a4d6deae44d261af9/check-runs` 1, `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` 1, `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` 1, `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` 1, `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` 1, `api repos/:repo/commits/78801e45b53117ff091311f83b549d0ea7b04fa2/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/9b8c5ee6f184e65bd0ed2cebe41f456d983b5545/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a73f032d93b8199398328196df309ef44f252784/check-runs` 1, `api repos/:repo/commits/a7eeab8ebd3830e5a3a7ca44025afbc78e028139/check-runs` 1, `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` 1, `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` 1, `api repos/:repo/commits/c3a5195f7b34bca357ddf371bb98b4b4f453f583/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` 1, `api repos/:repo/commits/db8a7698d6c52ea4bc5d83228b19b74ebeb0a883/check-runs` 1, `api repos/:repo/commits/decbde6a4d587e92e8e60f570f200fedc2934669/check-runs` 1, `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...4af3941fafbebd5db62a23d919634ddda7455894` 1, `api repos/:repo/compare/atomaton/issue-543...115b3c5244e0a69696b8574b5aedc223014c384e` 1, `api repos/:repo/compare/atomaton/issue-543...2b2b343c0e51b4d4f469184217e36a4a6d42c7c2` 1, `api repos/:repo/compare/atomaton/issue-543...333a7acd2a101da3d26252208cdaeedd523eec0e` 1, `api repos/:repo/compare/atomaton/issue-543...494e0b0d8941f4d33f38380587ae98dd79b61f34` 1, `api repos/:repo/compare/atomaton/issue-543...c3a5195f7b34bca357ddf371bb98b4b4f453f583` 1, `api repos/:repo/compare/atomaton/issue-543...decbde6a4d587e92e8e60f570f200fedc2934669` 1, `api repos/:repo/compare/main...040b8f560bb85a6b4f5f069e7677f404cea7250a` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...1ed09469a9afb743bffdb682fd110d0082a2486b` 1, `api repos/:repo/compare/main...37166af51b875363cfe678b7b29179c135ea71fa` 1, `api repos/:repo/compare/main...3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6` 1, `api repos/:repo/compare/main...4a4b400cc9cede40a72a6b95993951930220c5ca` 1, `api repos/:repo/compare/main...50b142f0272d90847e43a7f96f86a1c23f3949c3` 1, `api repos/:repo/compare/main...50bf354e2f99b9ababa88659b6c747e2f6361513` 1, `api repos/:repo/compare/main...5364b6d9ce144bad3d99a34a4d6deae44d261af9` 1, `api repos/:repo/compare/main...5629677218ce7531355b0ebf86d397a9e5e9be83` 1, `api repos/:repo/compare/main...5bd062dcd027895a2d772ca84c1d128289181355` 1, `api repos/:repo/compare/main...679af2eec6162df67e3151f3ae33f01fa1752286` 1, `api repos/:repo/compare/main...6a30a33a4eba67530b4d2c568b49961682c46928` 1, `api repos/:repo/compare/main...78801e45b53117ff091311f83b549d0ea7b04fa2` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8969f116d1143a0a30576d462243b03fc9442647` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...9b8c5ee6f184e65bd0ed2cebe41f456d983b5545` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...a73f032d93b8199398328196df309ef44f252784` 1, `api repos/:repo/compare/main...a7eeab8ebd3830e5a3a7ca44025afbc78e028139` 1, `api repos/:repo/compare/main...b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf` 1, `api repos/:repo/compare/main...bbca84cd72bce038a0be4955e3af5eac3fb5c50e` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...d4e1b3855304204b6672b13d98be78745e452b5f` 1, `api repos/:repo/compare/main...db8a7698d6c52ea4bc5d83228b19b74ebeb0a883` 1, `api repos/:repo/compare/main...e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `run list` 1 |
| `atomaton-github-mcp/commit_and_push` | 71 | 801 | 11.3 | `api repos/:repo/issues/:n/comments` 178, `api repos/:repo/issues/:n` 176, `api graphql` 170, `pr list` 71, `api repos/:repo/pulls/:n/files` 44, `run list` 43, `workflow run` 43, `api repos/:repo/collaborators/yuma-seno/permission` 24, `api repos/:repo/actions/runs/:n/jobs` 11, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 8, `api repos/:repo/pulls` 8, `api repos/:repo/git/matching-refs/heads/atomaton/issue-550` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-566` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-568` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-569` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-570` 1, `api repos/:repo/git/refs` 1 |
| `atomaton-github-mcp/get_issue_comments` | 188 | 757 | 4.0 | `api graphql` 569, `issue view` 188 |
| `atomaton-github-mcp/merge_pr` | 25 | 681 | 27.2 | `api repos/:repo/issues/:n/comments` 177, `api graphql` 151, `api repos/:repo/issues/:n` 113, `workflow run` 28, `pr view` 22, `api repos/:repo/actions/runs` 20, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 20, `api repos/:repo/pulls/:n/files` 20, `api repos/:repo/pulls` 15, `pr merge` 15, `api repos/:repo/collaborators/yuma-seno/permission` 12, `api repos/:repo/rules/branches/main` 12, `workflow view` 8, `api repos/:repo/rules/branches/atomaton/issue-543` 7, `issue comment` 5, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` 1, `api repos/:repo/commits/333a7acd2a101da3d26252208cdaeedd523eec0e/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/414e14da4b681168c159f09d21ddbbb836ab29a9/check-runs` 1, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 1, `api repos/:repo/commits/75a2e3a26ad43227865d1a3021b342a5265253e7/check-runs` 1, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a37026d098035b7b85844867bbda66e070788be8/check-runs` 1, `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` 1, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/commits/f4e14dc4ea2b85164713145d592910bb08fc1751/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 1, `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` 1, `api repos/:repo/compare/atomaton/issue-543...333a7acd2a101da3d26252208cdaeedd523eec0e` 1, `api repos/:repo/compare/atomaton/issue-543...414e14da4b681168c159f09d21ddbbb836ab29a9` 1, `api repos/:repo/compare/atomaton/issue-543...75a2e3a26ad43227865d1a3021b342a5265253e7` 1, `api repos/:repo/compare/atomaton/issue-543...a37026d098035b7b85844867bbda66e070788be8` 1, `api repos/:repo/compare/atomaton/issue-543...ac66932d21d93d9d2f2d38ad904b95a7724312b0` 1, `api repos/:repo/compare/atomaton/issue-543...f4e14dc4ea2b85164713145d592910bb08fc1751` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 1, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/refs/heads/atomaton/issue-568` 1, `api repos/:repo/git/refs/heads/atomaton/issue-569` 1, `api repos/:repo/git/refs/heads/atomaton/issue-570` 1, `api repos/:repo/rules/branches/atomaton/issue-509` 1 |
| `atomaton-github-mcp/request_close_issue` | 19 | 529 | 27.8 | `api graphql` 207, `api repos/:repo/issues/:n/comments` 159, `api repos/:repo/issues/:n` 58, `issue comment` 27, `issue view` 19, `run list` 16, `issue close` 11, `api repos/:repo/collaborators/yuma-seno/permission` 8, `workflow run` 5, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-566` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-568` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-569` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-570` 1 |
| `atomaton-github-mcp/create_pr` | 28 | 504 | 18.0 | `api repos/:repo/issues/:n/comments` 118, `api graphql` 102, `api repos/:repo/issues/:n` 74, `api repos/:repo/issues/comments/:n` 28, `api repos/:repo/pulls/:n/files` 27, `api repos/:repo/collaborators` 26, `issue comment` 26, `pr create` 26, `run list` 26, `workflow run` 26, `api repos/:repo/actions/runs/:n/jobs` 9, `api repos/:repo/pulls` 8, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 7, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1 |
| `atomaton-github-mcp/update_pr` | 33 | 289 | 8.8 | `api repos/:repo/issues/:n` 85, `api repos/:repo/issues/:n/comments` 71, `api graphql` 37, `api repos/:repo/collaborators` 32, `pr edit` 32, `pr view` 32 |
| `atomaton-search-mcp/search_issues` | 24 | 286 | 11.9 | `api repos/:repo/issues/:n/comments` 144, `api repos/:repo/issues` 59, `api repos/:repo/issues/comments` 35, `api repos/:repo/issues/:n` 20, `api graphql` 16, `api rate_limit` 6, `api repos/:repo/collaborators/yuma-seno/permission` 6 |
| `atomaton-github-mcp/get_issue` | 67 | 278 | 4.1 | `api graphql` 211, `issue view` 67 |
| `atomaton-github-mcp/get_job_log` | 261 | 261 | 1.0 | `api repos/:repo/actions/jobs/:n/logs` 261 |
| `atomaton-github-mcp/get_workflow_run` | 73 | 146 | 2.0 | `api repos/:repo/actions/runs/:n` 73, `api repos/:repo/actions/runs/:n/jobs` 73 |
| `atomaton-mcp-server/launch_sub_agent` | 7 | 115 | 16.4 | `api graphql` 26, `api repos/:repo/issues/:n/comments` 22, `api repos/:repo/issues/:n` 20, `issue comment` 11, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 10, `api repos/:repo/collaborators/yuma-seno/permission` 6, `workflow run` 6, `api repos/:repo/git/ref/heads/atomaton/issue-543` 5, `workflow view` 5, `api repos/:repo/git/ref/heads/atomaton/issue-509` 2, `issue edit` 1, `label create` 1 |
| `atomaton-github-mcp/get_pr` | 103 | 103 | 1.0 | `pr view` 103 |
| `atomaton-github-public-mcp/read_public_thread` | 44 | 94 | 2.1 | `api repos/:repo/issues/:n` 44, `api repos/:repo/issues/:n/comments` 44, `api repos/:repo/pulls/:n/reviews` 6 |
| `atomaton-github-mcp/create_sub_issue` | 8 | 94 | 11.8 | `api graphql` 31, `api repos/:repo/issues/:n` 15, `api repos/:repo/issues/:n/comments` 15, `api repos/:repo/collaborators` 8, `issue create` 8, `issue list` 8, `label create` 8, `api repos/:repo/collaborators/yuma-seno/permission` 1 |
| `atomaton-github-mcp/merge_base_into_branch` | 18 | 90 | 5.0 | `pr view` 14, `pr list` 13, `api repos/:repo/issues/:n/comments` 12, `api graphql` 10, `api repos/:repo/pulls/:n/files` 10, `run list` 10, `workflow run` 10, `api repos/:repo/actions/runs/:n/jobs` 7, `api repos/:repo/collaborators/yuma-seno/permission` 2, `api repos/:repo/issues/:n` 2 |
| `atomaton-github-mcp/get_pr_diff` | 81 | 81 | 1.0 | `api repos/:repo/pulls/:n` 81 |
| `atomaton-github-mcp/create_root_issue` | 5 | 75 | 15.0 | `api repos/:repo/issues/:n/comments` 23, `api graphql` 14, `api repos/:repo/issues/:n` 13, `issue list` 8, `api repos/:repo/collaborators` 5, `issue create` 4, `workflow run` 4, `api repos/:repo/issues/:n/labels` 1, `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` 1, `issue comment` 1, `label create` 1 |
| `atomaton-github-public-mcp/search_public_issues` | 30 | 60 | 2.0 | `api rate_limit` 30, `api search/issues` 30 |
| `atomaton-github-mcp/edit_sub_issue_body` | 3 | 56 | 18.7 | `api graphql` 18, `api repos/:repo/issues/:n` 15, `api repos/:repo/issues/:n/comments` 15, `api repos/:repo/collaborators` 3, `issue edit` 3, `api repos/:repo/collaborators/yuma-seno/permission` 2 |
| `atomaton-github-mcp/get_pr_reviews` | 41 | 41 | 1.0 | `pr view` 41 |
| `atomaton-github-mcp/list_workflow_runs` | 36 | 36 | 1.0 | `api repos/:repo/actions/runs` 25, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 10, `api repos/:repo/actions/workflows/atomaton-sub-issue-closed.yml/runs` 1 |
| `atomaton-github-mcp/get_branch` | 34 | 34 | 1.0 | `api repos/:repo/branches/atomaton/issue-565` 7, `api repos/:repo/branches/atomaton/issue-514` 5, `api repos/:repo/branches/atomaton/issue-543` 5, `api repos/:repo/branches/atomaton/issue-568` 4, `api repos/:repo/branches/main` 4, `api repos/:repo/branches/atomaton/issue-550` 3, `api repos/:repo/branches/atomaton/issue-509` 1, `api repos/:repo/branches/atomaton/issue-511` 1, `api repos/:repo/branches/atomaton/issue-529` 1, `api repos/:repo/branches/atomaton/issue-530` 1, `api repos/:repo/branches/atomaton/issue-566` 1, `api repos/:repo/branches/business-docs` 1 |
| `atomaton-attachments-mcp/publish_draft` | 15 | 30 | 2.0 | `api repos/:repo/issues/:n` 10, `api graphql` 9, `api repos/:repo/issues/:n/comments` 8, `api repos/:repo/collaborators/yuma-seno/permission` 3 |
| `atomaton-github-mcp/list_pr_review_comments` | 20 | 20 | 1.0 | `api repos/:repo/pulls/:n/comments` 20 |
| `atomaton-github-mcp/get_check_runs` | 19 | 19 | 1.0 | `api repos/:repo/commits/49df04e88606aa4c1589cd7c0721f42efa253771/check-runs` 2, `api repos/:repo/commits/atomaton/issue-514/check-runs` 2, `api repos/:repo/commits/atomaton/issue-543/check-runs` 2, `api repos/:repo/commits/atomaton/issue-566/check-runs` 2, `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` 1, `api repos/:repo/commits/7fbbf76cb5c11efd514e83a6f17dca9d33a35ec6/check-runs` 1, `api repos/:repo/commits/abfed79/check-runs` 1, `api repos/:repo/commits/atomaton/issue-509/check-runs` 1, `api repos/:repo/commits/atomaton/issue-510/check-runs` 1, `api repos/:repo/commits/atomaton/issue-511/check-runs` 1, `api repos/:repo/commits/atomaton/issue-568/check-runs` 1, `api repos/:repo/commits/atomaton/update-v0.45.48/check-runs` 1, `api repos/:repo/commits/b1fd1ff43f2373e064463039c677963b4e95f84c/check-runs` 1, `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` 1, `api repos/:repo/commits/fbdbcee89b790a3683a574d20505769d70099f4a/check-runs` 1 |
| `atomaton-github-mcp/list_prs` | 13 | 19 | 1.5 | `pr list` 13, `api graphql` 6 |
| `atomaton-github-mcp/open_base_edit_pr` | 1 | 11 | 11.0 | `api repos/:repo/issues/:n/comments` 3, `api repos/:repo/issues/:n` 2, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/comments/:n` 1, `api repos/:repo/pulls/:n/files` 1, `pr create` 1, `run list` 1, `workflow run` 1 |
| `atomaton-github-mcp/search_remote_code` | 1 | 5 | 5.0 | `api rate_limit` 3, `search code` 2 |
| `atomaton-github-mcp/list_issues` | 1 | 1 | 1.0 | `issue list` 1 |
| `atomaton-files-mcp/read` | 2054 | 0 | 0.0 |  |
| `atomaton-shell-mcp/bash@untrusted` | 1486 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep` | 588 | 0 | 0.0 |  |
| `atomaton-files-mcp/read@untrusted` | 516 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep@untrusted` | 358 | 0 | 0.0 |  |
| `atomaton-web-mcp/fetch` | 89 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit` | 82 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit@untrusted` | 52 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob` | 46 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob@untrusted` | 36 | 0 | 0.0 |  |
| `atomaton-files-mcp/write` | 35 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_readonly` | 23 | 0 | 0.0 |  |
| `atomaton-files-mcp/list@untrusted` | 22 | 0 | 0.0 |  |
| `atomaton-search-mcp/search_code` | 15 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_large` | 13 | 0 | 0.0 |  |
| `atomaton-github-mcp/get_issue_family` | 13 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate` | 11 | 0 | 0.0 |  |
| `atomaton-files-mcp/list` | 10 | 0 | 0.0 |  |
| `atomaton-files-mcp/write@untrusted` | 7 | 0 | 0.0 |  |
| `atomaton-github-mcp/sync_branch` | 6 | 0 | 0.0 |  |

### Last hour, all runs

| workflow | endpoint | calls |
| --- | --- | --- |
| **Atomaton Runner** | (all) | 865 |
| Atomaton Runner | `api repos/:repo/issues/:n/comments` | 187 |
| Atomaton Runner | `api repos/:repo/issues/:n` | 113 |
| Atomaton Runner | `api graphql` | 110 |
| Atomaton Runner | `run list` | 85 |
| Atomaton Runner | `pr view` | 38 |
| Atomaton Runner | `api repos/:repo/collaborators/yuma-seno/permission` | 33 |
| Atomaton Runner | `api repos/:repo/pulls/:n/files` | 30 |
| Atomaton Runner | `api repos/:repo/rules/branches/main` | 20 |
| Atomaton Runner | `api repos/:repo/pulls/:n` | 17 |
| Atomaton Runner | `api rate_limit` | 15 |
| Atomaton Runner | `api repos/:repo/actions/runs` | 13 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n` | 12 |
| Atomaton Runner | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 12 |
| Atomaton Runner | `api repos/:repo/commits/b782e592325d5e0e923de6b1fc1aee7ae6329c91/check-runs` | 12 |
| Atomaton Runner | `api repos/:repo/issues/comments/:n` | 12 |
| Atomaton Runner | `issue view` | 9 |
| Atomaton Runner | `api repos/:repo/commits/50b142f0272d90847e43a7f96f86a1c23f3949c3/check-runs` | 8 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels` | 8 |
| Atomaton Runner | `label create` | 8 |
| Atomaton Runner | `api repos/:repo/collaborators` | 7 |
| Atomaton Runner | `api repos/:repo/compare/main...b782e592325d5e0e923de6b1fc1aee7ae6329c91` | 7 |
| Atomaton Runner | `api repos/:repo/issues` | 7 |
| Atomaton Runner | `pr list` | 7 |
| Atomaton Runner | `api repos/:repo/compare/main...50b142f0272d90847e43a7f96f86a1c23f3949c3` | 5 |
| Atomaton Runner | `api repos/:repo/pulls/:n/reviews` | 5 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-1-before.png` | 4 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-2-material.png` | 4 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-1-list.png` | 4 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/09-timeline.png` | 4 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/11-source.png` | 4 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-1-flow.png` | 4 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-2-info.png` | 4 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-3-parent.png` | 4 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 4 |
| Atomaton Runner | `api repos/:repo/pulls/:n/comments` | 4 |
| Atomaton Runner | `api search/issues` | 4 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 3 |
| Atomaton Runner | `workflow run` | 3 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-1-closed.png` | 2 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-2-open.png` | 2 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-3-nested.png` | 2 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-4-selected.png` | 2 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-2-jumped.png` | 2 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-3-top-node.png` | 2 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-1-default.png` | 2 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-2-closed.png` | 2 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-3-selected.png` | 2 |
| Atomaton Runner | `api repos/:repo/actions/jobs/:n/logs` | 2 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n/jobs` | 2 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/15cfb451101874b4c713204f974e9eb3f7a61337/images/:n/lanes.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/760c1c764744a73fa0fa8810d78ee6d7d7b47ccf/images/:n/nest.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/decision-card-rich.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/decision-screen.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/lanes.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/tree-page.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/e0ea0b635410c35d263e49d9442e829c8fc969b6/images/:n/map-focus.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/e0ea0b635410c35d263e49d9442e829c8fc969b6/images/:n/map.png` | 1 |
| Atomaton Runner | `api repos/:repo/actions/workflows/atomaton-sub-issue-closed.yml/runs` | 1 |
| Atomaton Runner | `api repos/:repo/commits/atomaton/issue-543/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-579` | 1 |
| Atomaton Runner | `issue comment` | 1 |
| Atomaton Runner | `pr edit` | 1 |
| **Atomaton Manual Comment** | (all) | 358 |
| Atomaton Manual Comment | `api graphql` | 78 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/comments` | 68 |
| Atomaton Manual Comment | `run list` | 53 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n` | 52 |
| Atomaton Manual Comment | `api repos/:repo/collaborators/yuma-seno/permission` | 23 |
| Atomaton Manual Comment | `api repos/:repo/issues/comments/:n` | 16 |
| Atomaton Manual Comment | `api repos/:repo/pulls/:n/files` | 10 |
| Atomaton Manual Comment | `api repos/:repo/actions/runs/:n` | 7 |
| Atomaton Manual Comment | `workflow run` | 6 |
| Atomaton Manual Comment | `pr view` | 5 |
| Atomaton Manual Comment | `issue view` | 4 |
| Atomaton Manual Comment | `api repos/:repo/collaborators` | 3 |
| Atomaton Manual Comment | `api rate_limit` | 2 |
| Atomaton Manual Comment | `issue comment` | 2 |
| Atomaton Manual Comment | `issue list` | 2 |
| Atomaton Manual Comment | `pr list` | 2 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-1-closed.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-2-open.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-3-nested.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-4-selected.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-1-before.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-2-material.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-1-list.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-2-jumped.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-3-top-node.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/09-timeline.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/11-source.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-1-default.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-2-closed.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-3-selected.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-1-flow.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-2-info.png` | 1 |
| Atomaton Manual Comment | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-3-parent.png` | 1 |
| Atomaton Manual Comment | `api repos/:repo/actions/runs/:n/jobs` | 1 |
| Atomaton Manual Comment | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 1 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/labels` | 1 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |
| Atomaton Manual Comment | `api repos/:repo/pulls` | 1 |
| Atomaton Manual Comment | `issue create` | 1 |
| Atomaton Manual Comment | `label create` | 1 |
| Atomaton Manual Comment | `pr create` | 1 |
| **Atomaton Validate PR** | (all) | 156 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/comments` | 35 |
| Atomaton Validate PR | `api repos/:repo/issues/:n` | 22 |
| Atomaton Validate PR | `pr view` | 17 |
| Atomaton Validate PR | `api repos/:repo/commits/b782e592325d5e0e923de6b1fc1aee7ae6329c91/check-runs` | 11 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/main` | 11 |
| Atomaton Validate PR | `api repos/:repo/collaborators/yuma-seno/permission` | 9 |
| Atomaton Validate PR | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 8 |
| Atomaton Validate PR | `api repos/:repo/commits/50b142f0272d90847e43a7f96f86a1c23f3949c3/check-runs` | 8 |
| Atomaton Validate PR | `workflow run` | 7 |
| Atomaton Validate PR | `api graphql` | 5 |
| Atomaton Validate PR | `run list` | 4 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n` | 3 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n/jobs` | 3 |
| Atomaton Validate PR | `api repos/:repo/check-runs` | 3 |
| Atomaton Validate PR | `api repos/:repo/check-runs/:n` | 3 |
| Atomaton Validate PR | `workflow view` | 3 |
| Atomaton Validate PR | `api repos/:repo/commits/faf3a3cdf6631ea72038d3e83cca678f5d32376f/check-runs` | 2 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/labels` | 1 |
| Atomaton Validate PR | `label create` | 1 |
| **Atomaton Patrol** | (all) | 151 |
| Atomaton Patrol | `api graphql` | 39 |
| Atomaton Patrol | `api repos/:repo/issues/:n/comments` | 35 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 30 |
| Atomaton Patrol | `api rate_limit` | 11 |
| Atomaton Patrol | `api repos/:repo/actions/runs/:n` | 9 |
| Atomaton Patrol | `api repos/:repo/issues/:n` | 5 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 4 |
| Atomaton Patrol | `api repos/:repo/issues` | 4 |
| Atomaton Patrol | `run list` | 4 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 2 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 2 |
| Atomaton Patrol | `issue list` | 2 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 1 |
| Atomaton Patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/b782e592325d5e0e923de6b1fc1aee7ae6329c91/check-runs` | 1 |
| Atomaton Patrol | `pr view` | 1 |
| **Atomaton Check** | (all) | 30 |
| Atomaton Check | `api repos/:repo/issues/:n` | 6 |
| Atomaton Check | `api repos/:repo/issues/:n/comments` | 6 |
| Atomaton Check | `api repos/:repo/pulls/:n/files` | 4 |
| Atomaton Check | `api graphql` | 2 |
| Atomaton Check | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |
| Atomaton Check | `api repos/:repo/commits/:sha/branches-where-head` | 2 |
| Atomaton Check | `pr view` | 2 |
| Atomaton Check | `run list` | 2 |
| Atomaton Check | `workflow run` | 2 |
| Atomaton Check | `api repos/:repo/commits/50b142f0272d90847e43a7f96f86a1c23f3949c3/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/b782e592325d5e0e923de6b1fc1aee7ae6329c91/check-runs` | 1 |
| **Atomaton Sub-Issue Closed** | (all) | 24 |
| Atomaton Sub-Issue Closed | `api graphql` | 8 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n/comments` | 7 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n` | 5 |
| Atomaton Sub-Issue Closed | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Sub-Issue Closed | `api repos/:repo/git/matching-refs/heads/atomaton/issue-579` | 1 |
| Atomaton Sub-Issue Closed | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |
| Atomaton Sub-Issue Closed | `pr list` | 1 |
| **Atomaton New Release** | (all) | 2 |
| Atomaton New Release | `api repos/:repo/releases/latest` | 1 |
| Atomaton New Release | `issue list` | 1 |

Total: 1586 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2026-12-31 18:00 | 3 | 193 | 56 | Atomaton Patrol: 191, Atomaton New Release: 2 |
| 2026-12-31 19:00 | 3 | 188 | 60 | Atomaton Patrol: 186, Atomaton New Release: 2 |
| 2026-12-31 20:00 | 3 | 188 | 60 | Atomaton Patrol: 186, Atomaton New Release: 2 |
| 2026-12-31 21:00 | 9 | 864 | 194 | Atomaton Patrol: 211, Atomaton Manual Comment: 195, Atomaton New Release: 2, Atomaton Validate PR: 64, Atomaton Check: 18, Atomaton Runner: 374 |
| 2026-12-31 22:00 | 24 | 1922 | 396 | Atomaton Patrol: 276, Atomaton Validate PR: 127, Atomaton New Release: 2, Atomaton Check: 51, Atomaton Runner: 1158, Atomaton Manual Comment: 284, Atomaton Sub-Issue Closed: 24 |
| 2026-12-31 23:00 | 17 | 873 | 232 | Atomaton Manual Comment: 88, Atomaton Validate PR: 103, Atomaton Patrol: 151, Atomaton Check: 15, Atomaton Runner: 514, Atomaton New Release: 2 |

### Quotas by hour

Lowest `remaining` / `limit` GitHub returned in the hour. Jobs read it now and then, not after every call, so the real low can be lower. `unknown`: not read in that hour. A quota is shared by everything that uses its token, so figures of two repositories are not to be added.

| hour (UTC) | github.token core | github.token graphql | github.token search | github.token code_search | ATOMATON_UPDATE_TOKEN core | ATOMATON_UPDATE_TOKEN graphql |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-31 18:00 | 4679 / 5000 | 4924 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 19:00 | 4981 / 5000 | 4981 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 20:00 | 4986 / 5000 | 4975 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 21:00 | 4943 / 5000 | 4899 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 22:00 | 4729 / 5000 | 4821 / 5000 | 26 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 23:00 | 4673 / 5000 | 4811 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
| **53050355963#1** |  |  | 29 | 11 |  |  |
| 53050355963 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 7 |  |  |  |
| 53050355963 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 6 |  |  |  |
| 53050355963 | Atomaton Manual Comment / parse | `run list` | 5 |  |  |  |
| 53050355963 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 4 |  |  |  |
| 53050355963 | Atomaton Manual Comment / parse | `api graphql` | 2 |  |  |  |
| 53050355963 | Atomaton Manual Comment / parse | `api repos/:repo/pulls/:n/files` | 2 |  |  |  |
| 53050355963 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 53050355963 | Atomaton Manual Comment / parse | `pr view` | 1 |  |  |  |
| 53050355963 | Atomaton Manual Comment / parse | `workflow run` | 1 |  |  |  |
| **53050408416#1** |  |  | 20 | 7 |  |  |
| 53050408416 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 6 |  |  |  |
| 53050408416 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 53050408416 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 53050408416 | Atomaton Validate PR / validate | `api repos/:repo/commits/b782e592325d5e0e923de6b1fc1aee7ae6329c91/check-runs` | 2 |  |  |  |
| 53050408416 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53050408416 | Atomaton Validate PR / validate | `api graphql` | 1 |  |  |  |
| 53050408416 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53050408416 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53050408416 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **53050485715#1** |  |  | 188 | 35 | 41 | 13 |
| 53050485715 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 43 |  |  |  |
| 53050485715 | Atomaton Runner / run | `api graphql` | 19 |  |  |  |
| 53050485715 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 19 |  |  |  |
| 53050485715 | Atomaton Runner / run | `pr view` | 13 |  |  |  |
| 53050485715 | Atomaton Runner / run | `run list` | 12 |  |  |  |
| 53050485715 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 10 |  |  |  |
| 53050485715 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 10 |  |  |  |
| 53050485715 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 8 |  |  |  |
| 53050485715 | Atomaton Runner / run | `api repos/:repo/commits/b782e592325d5e0e923de6b1fc1aee7ae6329c91/check-runs` | 7 |  |  |  |
| 53050485715 | Atomaton Runner / run | `api repos/:repo/rules/branches/main` | 7 |  |  |  |
| 53050485715 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 5 |  |  |  |
| 53050485715 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 5 |  |  |  |
| 53050485715 | Atomaton Runner / run | `api repos/:repo/compare/main...b782e592325d5e0e923de6b1fc1aee7ae6329c91` | 5 |  |  |  |
| 53050485715 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 53050485715 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 2 |  |  |  |
| 53050485715 | Atomaton Runner / run | `issue view` | 2 |  |  |  |
| 53050485715 | Atomaton Runner / run | `label create` | 2 |  |  |  |
| 53050485715 | Atomaton Runner / run | `pr list` | 2 |  |  |  |
| 53050485715 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-1-before.png` | 1 |  |  |  |
| 53050485715 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-2-material.png` | 1 |  |  |  |
| 53050485715 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-1-list.png` | 1 |  |  |  |
| 53050485715 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/09-timeline.png` | 1 |  |  |  |
| 53050485715 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/11-source.png` | 1 |  |  |  |
| 53050485715 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-1-flow.png` | 1 |  |  |  |
| 53050485715 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-2-info.png` | 1 |  |  |  |
| 53050485715 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-3-parent.png` | 1 |  |  |  |
| 53050485715 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 53050485715 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 53050485715 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 53050485715 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |  |  |  |
| 53050485715 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 53050485715 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 53050485715 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| **53052229232#1** |  |  | 30 | 11 |  |  |
| 53052229232 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 7 |  |  |  |
| 53052229232 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 6 |  |  |  |
| 53052229232 | Atomaton Manual Comment / parse | `run list` | 5 |  |  |  |
| 53052229232 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 4 |  |  |  |
| 53052229232 | Atomaton Manual Comment / parse | `api graphql` | 2 |  |  |  |
| 53052229232 | Atomaton Manual Comment / parse | `api repos/:repo/pulls/:n/files` | 2 |  |  |  |
| 53052229232 | Atomaton Manual Comment / parse | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53052229232 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 53052229232 | Atomaton Manual Comment / parse | `pr view` | 1 |  |  |  |
| 53052229232 | Atomaton Manual Comment / parse | `workflow run` | 1 |  |  |  |
| **53052280375#1** |  |  | 20 | 7 |  |  |
| 53052280375 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 6 |  |  |  |
| 53052280375 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 53052280375 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 53052280375 | Atomaton Validate PR / validate | `api repos/:repo/commits/b782e592325d5e0e923de6b1fc1aee7ae6329c91/check-runs` | 2 |  |  |  |
| 53052280375 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53052280375 | Atomaton Validate PR / validate | `api graphql` | 1 |  |  |  |
| 53052280375 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53052280375 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53052280375 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **53052575744#1** |  |  | 102 | 40 | 35 | -186 |
| 53052575744 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 14 |  |  |  |
| 53052575744 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 53052575744 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 53052575744 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 53052575744 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 53052575744 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 35 |  |  |  |
| 53052575744 | Atomaton Patrol / patrol | `api graphql` | 14 |  |  |  |
| 53052575744 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs/:n` | 9 |  |  |  |
| 53052575744 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 5 |  |  |  |
| 53052575744 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 53052575744 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 53052575744 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 53052575744 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 53052575744 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 53052575744 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53052575744 | Atomaton Patrol / patrol | `api repos/:repo/commits/b782e592325d5e0e923de6b1fc1aee7ae6329c91/check-runs` | 1 |  |  |  |
| 53052575744 | Atomaton Patrol / patrol | `pr view` | 1 |  |  |  |
| 53052575744 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **53052415429#1** |  |  | 134 | 37 | 47 | -178 |
| 53052415429 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 21 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 19 |  |  |  |
| 53052415429 | Atomaton Runner / run | `run list` | 16 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api graphql` | 11 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 7 |  |  |  |
| 53052415429 | Atomaton Runner / run | `pr view` | 7 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api repos/:repo/commits/b782e592325d5e0e923de6b1fc1aee7ae6329c91/check-runs` | 4 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 4 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api repos/:repo/rules/branches/main` | 4 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 2 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 2 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api repos/:repo/compare/main...b782e592325d5e0e923de6b1fc1aee7ae6329c91` | 2 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 2 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 53052415429 | Atomaton Runner / run | `label create` | 2 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-1-closed.png` | 1 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-2-open.png` | 1 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-3-nested.png` | 1 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-4-selected.png` | 1 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-1-before.png` | 1 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-2-material.png` | 1 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-1-list.png` | 1 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-2-jumped.png` | 1 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-3-top-node.png` | 1 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/09-timeline.png` | 1 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/11-source.png` | 1 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-1-default.png` | 1 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-2-closed.png` | 1 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-3-selected.png` | 1 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-1-flow.png` | 1 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-2-info.png` | 1 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-3-parent.png` | 1 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 53052415429 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 53052415429 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| **53053107431#1** |  |  | 29 | 11 |  |  |
| 53053107431 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 7 |  |  |  |
| 53053107431 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 6 |  |  |  |
| 53053107431 | Atomaton Manual Comment / parse | `run list` | 5 |  |  |  |
| 53053107431 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 4 |  |  |  |
| 53053107431 | Atomaton Manual Comment / parse | `api graphql` | 2 |  |  |  |
| 53053107431 | Atomaton Manual Comment / parse | `api repos/:repo/pulls/:n/files` | 2 |  |  |  |
| 53053107431 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 53053107431 | Atomaton Manual Comment / parse | `pr view` | 1 |  |  |  |
| 53053107431 | Atomaton Manual Comment / parse | `workflow run` | 1 |  |  |  |
| **53053142659#1** |  |  | 20 | 7 |  |  |
| 53053142659 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 6 |  |  |  |
| 53053142659 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 53053142659 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 53053142659 | Atomaton Validate PR / validate | `api repos/:repo/commits/b782e592325d5e0e923de6b1fc1aee7ae6329c91/check-runs` | 2 |  |  |  |
| 53053142659 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53053142659 | Atomaton Validate PR / validate | `api graphql` | 1 |  |  |  |
| 53053142659 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53053142659 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53053142659 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **53053364791#1** |  |  | 2 | 0 |  |  |
| 53053364791 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 53053364791 | Atomaton New Release / notify | `issue list` | 1 |  |  |  |
| **53054841478#1** |  |  | 8 | 1 |  |  |
| 53054841478 | Atomaton Validate PR / validate | `api repos/:repo/commits/50b142f0272d90847e43a7f96f86a1c23f3949c3/check-runs` | 2 |  |  |  |
| 53054841478 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53054841478 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 53054841478 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53054841478 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 53054841478 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 53054841478 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **53054956229#1** |  |  | 15 | 0 |  |  |
| 53054956229 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 53054956229 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53054956229 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 53054956229 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 53054956229 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 2 |  |  |  |
| 53054956229 | Atomaton Check / signal-validation | `api graphql` | 1 |  |  |  |
| 53054956229 | Atomaton Check / signal-validation | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53054956229 | Atomaton Check / signal-validation | `api repos/:repo/commits/50b142f0272d90847e43a7f96f86a1c23f3949c3/check-runs` | 1 |  |  |  |
| 53054956229 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 53054956229 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 53054956229 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **53055015409#1** |  |  | 7 | 1 |  |  |
| 53055015409 | Atomaton Validate PR / validate | `api repos/:repo/commits/50b142f0272d90847e43a7f96f86a1c23f3949c3/check-runs` | 2 |  |  |  |
| 53055015409 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53055015409 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53055015409 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53055015409 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53055015409 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| **53053221864#1** |  |  | 210 | 48 | 43 | 16 |
| 53053221864 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 63 |  |  |  |
| 53053221864 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 34 |  |  |  |
| 53053221864 | Atomaton Runner / run | `run list` | 24 |  |  |  |
| 53053221864 | Atomaton Runner / run | `api graphql` | 19 |  |  |  |
| 53053221864 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 9 |  |  |  |
| 53053221864 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 8 |  |  |  |
| 53053221864 | Atomaton Runner / run | `pr view` | 8 |  |  |  |
| 53053221864 | Atomaton Runner / run | `api repos/:repo/rules/branches/main` | 4 |  |  |  |
| 53053221864 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 3 |  |  |  |
| 53053221864 | Atomaton Runner / run | `api repos/:repo/commits/50b142f0272d90847e43a7f96f86a1c23f3949c3/check-runs` | 3 |  |  |  |
| 53053221864 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 3 |  |  |  |
| 53053221864 | Atomaton Runner / run | `workflow run` | 3 |  |  |  |
| 53053221864 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 53053221864 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 2 |  |  |  |
| 53053221864 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 2 |  |  |  |
| 53053221864 | Atomaton Runner / run | `api repos/:repo/collaborators` | 2 |  |  |  |
| 53053221864 | Atomaton Runner / run | `api repos/:repo/compare/main...50b142f0272d90847e43a7f96f86a1c23f3949c3` | 2 |  |  |  |
| 53053221864 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 53053221864 | Atomaton Runner / run | `pr list` | 2 |  |  |  |
| 53053221864 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-1-before.png` | 1 |  |  |  |
| 53053221864 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-2-material.png` | 1 |  |  |  |
| 53053221864 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-1-list.png` | 1 |  |  |  |
| 53053221864 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/09-timeline.png` | 1 |  |  |  |
| 53053221864 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/11-source.png` | 1 |  |  |  |
| 53053221864 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-1-flow.png` | 1 |  |  |  |
| 53053221864 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-2-info.png` | 1 |  |  |  |
| 53053221864 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-3-parent.png` | 1 |  |  |  |
| 53053221864 | Atomaton Runner / run | `api repos/:repo/commits/b782e592325d5e0e923de6b1fc1aee7ae6329c91/check-runs` | 1 |  |  |  |
| 53053221864 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 53053221864 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |  |  |  |
| 53053221864 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 53053221864 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 53053221864 | Atomaton Runner / run | `label create` | 1 |  |  |  |
| 53053221864 | Atomaton Runner / run | `pr edit` | 1 |  |  |  |
| **53055202087#1** |  |  | 20 | 4 |  |  |
| 53055202087 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 4 |  |  |  |
| 53055202087 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 53055202087 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 53055202087 | Atomaton Validate PR / validate | `api repos/:repo/commits/50b142f0272d90847e43a7f96f86a1c23f3949c3/check-runs` | 2 |  |  |  |
| 53055202087 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53055202087 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53055202087 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53055202087 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53055202087 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53055202087 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| **53055056095#1** |  |  | 170 | 46 | 31 | 9 |
| 53055056095 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 26 |  |  |  |
| 53055056095 | Atomaton Runner / run | `run list` | 21 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 20 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api graphql` | 13 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 9 |  |  |  |
| 53055056095 | Atomaton Runner / run | `pr view` | 9 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 8 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api repos/:repo/commits/50b142f0272d90847e43a7f96f86a1c23f3949c3/check-runs` | 5 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api repos/:repo/rules/branches/main` | 5 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 4 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 3 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 3 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 3 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api repos/:repo/compare/main...50b142f0272d90847e43a7f96f86a1c23f3949c3` | 3 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 3 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/15cfb451101874b4c713204f974e9eb3f7a61337/images/:n/lanes.png` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-1-closed.png` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-2-open.png` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-3-nested.png` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-4-selected.png` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-1-before.png` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-2-material.png` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-1-list.png` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-2-jumped.png` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-3-top-node.png` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/760c1c764744a73fa0fa8810d78ee6d7d7b47ccf/images/:n/nest.png` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/decision-card-rich.png` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/decision-screen.png` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/lanes.png` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/images/:n/tree-page.png` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/09-timeline.png` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/11-source.png` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e0ea0b635410c35d263e49d9442e829c8fc969b6/images/:n/map-focus.png` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e0ea0b635410c35d263e49d9442e829c8fc969b6/images/:n/map.png` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-1-default.png` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-2-closed.png` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-3-selected.png` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-1-flow.png` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-2-info.png` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-3-parent.png` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api repos/:repo/commits/atomaton/issue-543/check-runs` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `label create` | 1 |  |  |  |
| 53055056095 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| **53055654091#1** |  |  | 29 | 11 |  |  |
| 53055654091 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 7 |  |  |  |
| 53055654091 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 6 |  |  |  |
| 53055654091 | Atomaton Manual Comment / parse | `run list` | 5 |  |  |  |
| 53055654091 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 4 |  |  |  |
| 53055654091 | Atomaton Manual Comment / parse | `api graphql` | 2 |  |  |  |
| 53055654091 | Atomaton Manual Comment / parse | `api repos/:repo/pulls/:n/files` | 2 |  |  |  |
| 53055654091 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 53055654091 | Atomaton Manual Comment / parse | `pr view` | 1 |  |  |  |
| 53055654091 | Atomaton Manual Comment / parse | `workflow run` | 1 |  |  |  |
| **53055741724#1** |  |  | 20 | 7 |  |  |
| 53055741724 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 6 |  |  |  |
| 53055741724 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 53055741724 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 53055741724 | Atomaton Validate PR / validate | `api repos/:repo/commits/50b142f0272d90847e43a7f96f86a1c23f3949c3/check-runs` | 2 |  |  |  |
| 53055741724 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53055741724 | Atomaton Validate PR / validate | `api graphql` | 1 |  |  |  |
| 53055741724 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53055741724 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53055741724 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **53055950075#1** |  |  | 49 | 0 | 24 | 6 |
| 53055950075 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 53055950075 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 16 |  |  |  |
| 53055950075 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 53055950075 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 53055950075 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 53055950075 | Atomaton Patrol / dashboard | `api graphql` | 25 |  |  |  |
| 53055950075 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **53056458171#1** |  |  | 8 | 1 |  |  |
| 53056458171 | Atomaton Validate PR / validate | `api repos/:repo/commits/faf3a3cdf6631ea72038d3e83cca678f5d32376f/check-runs` | 2 |  |  |  |
| 53056458171 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53056458171 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 53056458171 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53056458171 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 53056458171 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 53056458171 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
