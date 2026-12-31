# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-31.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 343 | 0.6% | 124 | 3,705 | 11 | 10.3 |
| Last 30 days | 1,754 | 1.2% | 72 | 6,191 | 8 | 8.3 |
| Last year | 1,755 | 1.2% | 72 | 6,191 | 8 | 8.3 |
| All time | 1,755 | 1.2% | 72 | 6,191 | 8 | 8.3 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,734 |
| `failed` | 16 |
| `stopped` | 4 |
| `context_limit` | 1 |

## Last 7 days

131 sessions.

**Ran to an end without a report:** 21 of 130 sessions whose last run the core recorded as `completed` — 16.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**166,635,264 tokens** over 140 runs that reported them, **98.8% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**87.8% of that prompt was served from cache**, over the 138 of 140 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 692,332 | 1,940,869 | 14,918,258 | 20,816,851 | 166,635,264 |
| messages per session | 73 | 135 | 217 | 361 | 10,709 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 56 | 42.7% |
| `engineer` | 47 | 35.9% |
| `atomaton` | 17 | 13% |
| `designer` | 7 | 5.3% |
| `architect` | 4 | 3.1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `read` | 1,174 | 36 | 1 | 3.1% |
| `bash` | 848 | 44 | 12 | 5.2% |
| `grep` | 451 | 13 | 0 | 2.9% |
| `get_job_log` | 223 | 1 | 0 | 0.4% |
| `load_skill` | 218 | 3 | 0 | 1.4% |
| `check_merge_readiness` | 146 | 0 | 0 | 0% |
| `get_issue_comments` | 135 | 0 | 0 | 0% |
| `write` | 97 | 0 | 0 | 0% |
| `get_pr` | 96 | 0 | 0 | 0% |
| `commit_and_push` | 95 | 0 | 0 | 0% |
| `fetch` | 94 | 10 | 0 | 10.6% |
| `edit` | 80 | 0 | 1 | 0% |
| `get_workflow_run` | 69 | 11 | 0 | 15.9% |
| `get_pr_diff` | 66 | 1 | 0 | 1.5% |
| `list_workflow_runs` | 49 | 0 | 0 | 0% |
| `read_public_thread` | 47 | 0 | 0 | 0% |
| `update_pr` | 44 | 2 | 0 | 4.5% |
| `create_pr` | 43 | 1 | 0 | 2.3% |
| `get_branch` | 39 | 0 | 0 | 0% |
| `get_issue` | 39 | 0 | 0 | 0% |
| `get_check_runs` | 33 | 0 | 0 | 0% |
| `glob` | 33 | 1 | 0 | 3% |
| `get_pr_reviews` | 30 | 0 | 0 | 0% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `search_issues` | 22 | 0 | 0 | 0% |
| `list` | 19 | 1 | 0 | 5.3% |
| `list_pr_review_comments` | 19 | 0 | 0 | 0% |
| `merge_pr` | 19 | 3 | 0 | 15.8% |
| `merge_base_into_branch` | 18 | 0 | 2 | 0% |
| `list_prs` | 16 | 0 | 0 | 0% |
| `publish_draft` | 16 | 0 | 0 | 0% |
| `delegate_readonly` | 14 | 2 | 0 | 14.3% |
| `request_close_issue` | 14 | 0 | 0 | 0% |
| `search_code` | 9 | 0 | 0 | 0% |
| `create_sub_issue` | 8 | 0 | 0 | 0% |
| `delegate_large` | 8 | 0 | 0 | 0% |
| `delegate` | 7 | 0 | 0 | 0% |
| `get_issue_family` | 7 | 0 | 0 | 0% |
| `launch_sub_agent` | 6 | 0 | 0 | 0% |
| `sync_branch` | 4 | 0 | 0 | 0% |
| `create_root_issue` | 3 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 3 | 0 | 0 | 0% |
| `search_remote_code` | 2 | 0 | 0 | 0% |
| `list_issues` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 525 | 61.9% |
| `edit` | 225 | 26.5% |
| `open` | 51 | 6% |
| `search` | 33 | 3.9% |
| `verify` | 14 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 95 | 43.6% |
| `testing` | 65 | 29.8% |
| `object-design` | 42 | 19.3% |
| `invariant-shape` | 7 | 3.2% |
| `screenshot` | 5 | 2.3% |
| `visual-design` | 2 | 0.9% |
| `environment` | 1 | 0.5% |
| `reference-repos` | 1 | 0.5% |

## Last 30 days

657 sessions.

**Ran to an end without a report:** 158 of 650 sessions whose last run the core recorded as `completed` — 24.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**980,258,212 tokens** over 892 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.8% of that prompt was served from cache**, over the 887 of 892 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 484,544 | 2,557,124 | 12,102,898 | 27,016,300 | 980,258,212 |
| messages per session | 75 | 202 | 350 | 1,458 | 64,075 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 247 | 37.6% |
| `engineer` | 208 | 31.7% |
| `atomaton` | 172 | 26.2% |
| `architect` | 18 | 2.7% |
| `designer` | 12 | 1.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,613 | 377 | 216 | 3.2% |
| `read` | 5,889 | 82 | 6 | 1.4% |
| `grep` | 3,264 | 49 | 1 | 1.5% |
| `edit` | 2,004 | 48 | 1 | 2.4% |
| `fetch` | 545 | 44 | 0 | 8.1% |
| `get_issue_comments` | 533 | 1 | 1 | 0.2% |
| `check_merge_readiness` | 520 | 1 | 1 | 0.2% |
| `load_skill` | 486 | 3 | 0 | 0.6% |
| `commit_and_push` | 461 | 27 | 0 | 5.9% |
| `get_pr` | 459 | 2 | 0 | 0.4% |
| `get_check_runs` | 388 | 7 | 0 | 1.8% |
| `write` | 378 | 14 | 0 | 3.7% |
| `get_issue` | 370 | 1 | 0 | 0.3% |
| `create_pr` | 320 | 38 | 0 | 11.9% |
| `list` | 300 | 2 | 0 | 0.7% |
| `get_pr_diff` | 259 | 2 | 0 | 0.8% |
| `get_job_log` | 240 | 1 | 0 | 0.4% |
| `get_branch` | 235 | 1 | 0 | 0.4% |
| `glob` | 213 | 1 | 0 | 0.5% |
| `merge_pr` | 211 | 4 | 0 | 1.9% |
| `request_close_issue` | 201 | 8 | 0 | 4% |
| `get_pr_reviews` | 181 | 0 | 0 | 0% |
| `update_pr` | 140 | 7 | 0 | 5% |
| `create_sub_issue` | 112 | 9 | 0 | 8% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `get_workflow_run` | 79 | 11 | 0 | 13.9% |
| `search_issues` | 79 | 0 | 0 | 0% |
| `merge_base_into_branch` | 71 | 6 | 3 | 8.5% |
| `launch_sub_agent` | 66 | 3 | 0 | 4.5% |
| `list_prs` | 66 | 0 | 0 | 0% |
| `list_workflow_runs` | 56 | 0 | 0 | 0% |
| `read_public_thread` | 48 | 0 | 0 | 0% |
| `publish_draft` | 44 | 0 | 0 | 0% |
| `delegate` | 29 | 1 | 0 | 3.4% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `delegate_readonly` | 26 | 2 | 0 | 7.7% |
| `sync_branch` | 25 | 8 | 0 | 32% |
| `create_root_issue` | 24 | 2 | 0 | 8.3% |
| `delegate_large` | 18 | 0 | 0 | 0% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_issue_family` | 7 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,761 | 66.8% |
| `edit` | 1,502 | 12.9% |
| `verify` | 976 | 8.4% |
| `search` | 894 | 7.7% |
| `open` | 480 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 319 | 65.6% |
| `testing` | 70 | 14.4% |
| `object-design` | 45 | 9.3% |
| `web-search` | 18 | 3.7% |
| `invariant-shape` | 11 | 2.3% |
| `screenshot` | 6 | 1.2% |
| `environment` | 5 | 1% |
| `visual-design` | 5 | 1% |
| `reference-repos` | 2 | 0.4% |
| `vector-design` | 2 | 0.4% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

## Last year

658 sessions.

**Ran to an end without a report:** 158 of 651 sessions whose last run the core recorded as `completed` — 24.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**981,618,522 tokens** over 893 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.8% of that prompt was served from cache**, over the 888 of 893 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 484,544 | 2,557,124 | 12,102,898 | 27,016,300 | 981,618,522 |
| messages per session | 75 | 202 | 350 | 1,458 | 64,148 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 247 | 37.5% |
| `engineer` | 208 | 31.6% |
| `atomaton` | 173 | 26.3% |
| `architect` | 18 | 2.7% |
| `designer` | 12 | 1.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,636 | 379 | 219 | 3.3% |
| `read` | 5,897 | 82 | 6 | 1.4% |
| `grep` | 3,264 | 49 | 1 | 1.5% |
| `edit` | 2,004 | 48 | 1 | 2.4% |
| `fetch` | 550 | 45 | 0 | 8.2% |
| `get_issue_comments` | 533 | 1 | 1 | 0.2% |
| `check_merge_readiness` | 520 | 1 | 1 | 0.2% |
| `load_skill` | 487 | 3 | 0 | 0.6% |
| `commit_and_push` | 461 | 27 | 0 | 5.9% |
| `get_pr` | 459 | 2 | 0 | 0.4% |
| `get_check_runs` | 389 | 7 | 0 | 1.8% |
| `write` | 378 | 14 | 0 | 3.7% |
| `get_issue` | 370 | 1 | 0 | 0.3% |
| `create_pr` | 320 | 38 | 0 | 11.9% |
| `list` | 303 | 2 | 0 | 0.7% |
| `get_pr_diff` | 259 | 2 | 0 | 0.8% |
| `get_job_log` | 240 | 1 | 0 | 0.4% |
| `get_branch` | 235 | 1 | 0 | 0.4% |
| `glob` | 213 | 1 | 0 | 0.5% |
| `merge_pr` | 211 | 4 | 0 | 1.9% |
| `request_close_issue` | 201 | 8 | 0 | 4% |
| `get_pr_reviews` | 181 | 0 | 0 | 0% |
| `update_pr` | 140 | 7 | 0 | 5% |
| `create_sub_issue` | 112 | 9 | 0 | 8% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `get_workflow_run` | 79 | 11 | 0 | 13.9% |
| `search_issues` | 79 | 0 | 0 | 0% |
| `merge_base_into_branch` | 71 | 6 | 3 | 8.5% |
| `launch_sub_agent` | 66 | 3 | 0 | 4.5% |
| `list_prs` | 66 | 0 | 0 | 0% |
| `list_workflow_runs` | 56 | 0 | 0 | 0% |
| `read_public_thread` | 48 | 0 | 0 | 0% |
| `publish_draft` | 44 | 0 | 0 | 0% |
| `delegate` | 29 | 1 | 0 | 3.4% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `delegate_readonly` | 26 | 2 | 0 | 7.7% |
| `sync_branch` | 25 | 8 | 0 | 32% |
| `create_root_issue` | 24 | 2 | 0 | 8.3% |
| `delegate_large` | 18 | 0 | 0 | 0% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_issue_family` | 7 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,783 | 66.9% |
| `edit` | 1,502 | 12.9% |
| `verify` | 976 | 8.4% |
| `search` | 894 | 7.7% |
| `open` | 481 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 320 | 65.7% |
| `testing` | 70 | 14.4% |
| `object-design` | 45 | 9.2% |
| `web-search` | 18 | 3.7% |
| `invariant-shape` | 11 | 2.3% |
| `screenshot` | 6 | 1.2% |
| `environment` | 5 | 1% |
| `visual-design` | 5 | 1% |
| `reference-repos` | 2 | 0.4% |
| `vector-design` | 2 | 0.4% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

## All time

696 sessions.

**Ran to an end without a report:** 158 of 651 sessions whose last run the core recorded as `completed` — 24.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 38 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**981,618,522 tokens** over 893 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.8% of that prompt was served from cache**, over the 888 of 893 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 484,544 | 2,557,124 | 12,102,898 | 27,016,300 | 981,618,522 |
| messages per session | 72 | 199 | 350 | 1,458 | 64,367 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 263 | 37.8% |
| `engineer` | 226 | 32.5% |
| `atomaton` | 174 | 25% |
| `architect` | 18 | 2.6% |
| `designer` | 13 | 1.9% |
| `automaton` | 1 | 0.1% |
| `engineerr` | 1 | 0.1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,636 | 379 | 219 | 3.3% |
| `read` | 5,897 | 82 | 6 | 1.4% |
| `grep` | 3,264 | 49 | 1 | 1.5% |
| `edit` | 2,004 | 48 | 1 | 2.4% |
| `fetch` | 550 | 45 | 0 | 8.2% |
| `get_issue_comments` | 533 | 1 | 1 | 0.2% |
| `check_merge_readiness` | 520 | 1 | 1 | 0.2% |
| `load_skill` | 487 | 3 | 0 | 0.6% |
| `commit_and_push` | 461 | 27 | 0 | 5.9% |
| `get_pr` | 459 | 2 | 0 | 0.4% |
| `get_check_runs` | 389 | 7 | 0 | 1.8% |
| `write` | 378 | 14 | 0 | 3.7% |
| `get_issue` | 370 | 1 | 0 | 0.3% |
| `create_pr` | 320 | 38 | 0 | 11.9% |
| `list` | 303 | 2 | 0 | 0.7% |
| `get_pr_diff` | 259 | 2 | 0 | 0.8% |
| `get_job_log` | 240 | 1 | 0 | 0.4% |
| `get_branch` | 235 | 1 | 0 | 0.4% |
| `glob` | 213 | 1 | 0 | 0.5% |
| `merge_pr` | 211 | 4 | 0 | 1.9% |
| `request_close_issue` | 201 | 8 | 0 | 4% |
| `get_pr_reviews` | 181 | 0 | 0 | 0% |
| `update_pr` | 140 | 7 | 0 | 5% |
| `create_sub_issue` | 112 | 9 | 0 | 8% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `get_workflow_run` | 79 | 11 | 0 | 13.9% |
| `search_issues` | 79 | 0 | 0 | 0% |
| `merge_base_into_branch` | 71 | 6 | 3 | 8.5% |
| `launch_sub_agent` | 66 | 3 | 0 | 4.5% |
| `list_prs` | 66 | 0 | 0 | 0% |
| `list_workflow_runs` | 56 | 0 | 0 | 0% |
| `read_public_thread` | 48 | 0 | 0 | 0% |
| `publish_draft` | 44 | 0 | 0 | 0% |
| `delegate` | 29 | 1 | 0 | 3.4% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `delegate_readonly` | 26 | 2 | 0 | 7.7% |
| `sync_branch` | 25 | 8 | 0 | 32% |
| `create_root_issue` | 24 | 2 | 0 | 8.3% |
| `delegate_large` | 18 | 0 | 0 | 0% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `list_issues` | 12 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `get_issue_family` | 7 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 4 | 0 | 0 | 0% |
| `open_base_edit_pr` | 3 | 1 | 0 | 33.3% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 7,783 | 66.9% |
| `edit` | 1,502 | 12.9% |
| `verify` | 976 | 8.4% |
| `search` | 894 | 7.7% |
| `open` | 481 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 320 | 65.7% |
| `testing` | 70 | 14.4% |
| `object-design` | 45 | 9.2% |
| `web-search` | 18 | 3.7% |
| `invariant-shape` | 11 | 2.3% |
| `screenshot` | 6 | 1.2% |
| `environment` | 5 | 1% |
| `visual-design` | 5 | 1% |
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
| `atomaton-github-mcp/check_merge_readiness` | 95 | 892 | 9.4 | `api graphql` 116, `pr view` 103, `api repos/:repo/actions/runs` 95, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 95, `api repos/:repo/issues/:n/comments` 95, `api repos/:repo/pulls/:n/files` 95, `api repos/:repo/rules/branches/main` 68, `api repos/:repo/rules/branches/atomaton/issue-543` 24, `api repos/:repo/collaborators/yuma-seno/permission` 7, `api repos/:repo/commits/4887b58a13c5179420b5738e453f0641e54a0c72/check-runs` 4, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 4, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 4, `api repos/:repo/commits/980542d20a3395ee4f1de93c93f8693ace63489a/check-runs` 4, `api repos/:repo/compare/atomaton/issue-543...980542d20a3395ee4f1de93c93f8693ace63489a` 4, `api repos/:repo/compare/main...4887b58a13c5179420b5738e453f0641e54a0c72` 4, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 4, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 4, `api repos/:repo/commits/0474e75b78f17152be6e910d1835c97dda6b1e69/check-runs` 3, `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` 3, `api repos/:repo/commits/6447ce738f95345af1ce40fd556599ce34dd3f62/check-runs` 3, `api repos/:repo/commits/ab0a594aa02b2e384d7102a4be9c437ed6d6bd99/check-runs` 3, `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` 3, `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` 3, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 3, `api repos/:repo/compare/atomaton/issue-543...6447ce738f95345af1ce40fd556599ce34dd3f62` 3, `api repos/:repo/compare/atomaton/issue-543...ac66932d21d93d9d2f2d38ad904b95a7724312b0` 3, `api repos/:repo/compare/main...0474e75b78f17152be6e910d1835c97dda6b1e69` 3, `api repos/:repo/compare/main...1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca` 3, `api repos/:repo/compare/main...ab0a594aa02b2e384d7102a4be9c437ed6d6bd99` 3, `api repos/:repo/compare/main...abfed79ed75f95d4e4e99e122d1bfc6819cc9b72` 3, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 3, `api repos/:repo/rules/branches/atomaton/issue-509` 3, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 2, `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` 2, `api repos/:repo/commits/2af6872e317cce4dc5d9c2c6558faa313b03841d/check-runs` 2, `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` 2, `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` 2, `api repos/:repo/commits/80eb2749de54cf4b0776614e4ef3e69dae014045/check-runs` 2, `api repos/:repo/commits/9bdb71727d40183157860bea35be5d1724b75f78/check-runs` 2, `api repos/:repo/commits/a37026d098035b7b85844867bbda66e070788be8/check-runs` 2, `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` 2, `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` 2, `api repos/:repo/commits/d34c0ec59c680ba32ed441d6a03ac596903002cc/check-runs` 2, `api repos/:repo/commits/d96ff166c1b76c76b1eba515f7287374fda1e0d8/check-runs` 2, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 2, `api repos/:repo/compare/atomaton/issue-543...2af6872e317cce4dc5d9c2c6558faa313b03841d` 2, `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` 2, `api repos/:repo/compare/atomaton/issue-543...80eb2749de54cf4b0776614e4ef3e69dae014045` 2, `api repos/:repo/compare/atomaton/issue-543...a37026d098035b7b85844867bbda66e070788be8` 2, `api repos/:repo/compare/atomaton/issue-543...c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f` 2, `api repos/:repo/compare/atomaton/issue-543...d96ff166c1b76c76b1eba515f7287374fda1e0d8` 2, `api repos/:repo/compare/main...225398385853670c2f0dc6552c91aa79de116fe3` 2, `api repos/:repo/compare/main...5ffe6f641cf2bd8fff6e10e347030be52c1777a5` 2, `api repos/:repo/compare/main...9bdb71727d40183157860bea35be5d1724b75f78` 2, `api repos/:repo/compare/main...b3907518917b4a0731544f2b7c6631958285dad9` 2, `api repos/:repo/compare/main...d34c0ec59c680ba32ed441d6a03ac596903002cc` 2, `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/1ed09469a9afb743bffdb682fd110d0082a2486b/check-runs` 1, `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` 1, `api repos/:repo/commits/3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` 1, `api repos/:repo/commits/494e0b0d8941f4d33f38380587ae98dd79b61f34/check-runs` 1, `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` 1, `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` 1, `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` 1, `api repos/:repo/commits/5364b6d9ce144bad3d99a34a4d6deae44d261af9/check-runs` 1, `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` 1, `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` 1, `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` 1, `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` 1, `api repos/:repo/commits/78801e45b53117ff091311f83b549d0ea7b04fa2/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/9b8c5ee6f184e65bd0ed2cebe41f456d983b5545/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a73f032d93b8199398328196df309ef44f252784/check-runs` 1, `api repos/:repo/commits/a7eeab8ebd3830e5a3a7ca44025afbc78e028139/check-runs` 1, `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` 1, `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` 1, `api repos/:repo/commits/c3a5195f7b34bca357ddf371bb98b4b4f453f583/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` 1, `api repos/:repo/commits/db8a7698d6c52ea4bc5d83228b19b74ebeb0a883/check-runs` 1, `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...4af3941fafbebd5db62a23d919634ddda7455894` 1, `api repos/:repo/compare/atomaton/issue-543...494e0b0d8941f4d33f38380587ae98dd79b61f34` 1, `api repos/:repo/compare/atomaton/issue-543...c3a5195f7b34bca357ddf371bb98b4b4f453f583` 1, `api repos/:repo/compare/main...040b8f560bb85a6b4f5f069e7677f404cea7250a` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...1ed09469a9afb743bffdb682fd110d0082a2486b` 1, `api repos/:repo/compare/main...37166af51b875363cfe678b7b29179c135ea71fa` 1, `api repos/:repo/compare/main...3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6` 1, `api repos/:repo/compare/main...4a4b400cc9cede40a72a6b95993951930220c5ca` 1, `api repos/:repo/compare/main...50bf354e2f99b9ababa88659b6c747e2f6361513` 1, `api repos/:repo/compare/main...5364b6d9ce144bad3d99a34a4d6deae44d261af9` 1, `api repos/:repo/compare/main...5629677218ce7531355b0ebf86d397a9e5e9be83` 1, `api repos/:repo/compare/main...5bd062dcd027895a2d772ca84c1d128289181355` 1, `api repos/:repo/compare/main...679af2eec6162df67e3151f3ae33f01fa1752286` 1, `api repos/:repo/compare/main...6a30a33a4eba67530b4d2c568b49961682c46928` 1, `api repos/:repo/compare/main...78801e45b53117ff091311f83b549d0ea7b04fa2` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8969f116d1143a0a30576d462243b03fc9442647` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...9b8c5ee6f184e65bd0ed2cebe41f456d983b5545` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...a73f032d93b8199398328196df309ef44f252784` 1, `api repos/:repo/compare/main...a7eeab8ebd3830e5a3a7ca44025afbc78e028139` 1, `api repos/:repo/compare/main...b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf` 1, `api repos/:repo/compare/main...bbca84cd72bce038a0be4955e3af5eac3fb5c50e` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...d4e1b3855304204b6672b13d98be78745e452b5f` 1, `api repos/:repo/compare/main...db8a7698d6c52ea4bc5d83228b19b74ebeb0a883` 1, `api repos/:repo/compare/main...e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `run list` 1 |
| `atomaton-github-mcp/get_issue_comments` | 141 | 533 | 3.8 | `api graphql` 392, `issue view` 141 |
| `atomaton-github-mcp/merge_pr` | 19 | 468 | 24.6 | `api repos/:repo/issues/:n/comments` 122, `api graphql` 92, `api repos/:repo/issues/:n` 60, `workflow run` 24, `pr view` 18, `api repos/:repo/actions/runs` 16, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 16, `api repos/:repo/pulls/:n/files` 16, `api repos/:repo/pulls` 12, `api repos/:repo/rules/branches/main` 12, `pr merge` 12, `api repos/:repo/collaborators/yuma-seno/permission` 8, `workflow view` 8, `issue comment` 4, `api repos/:repo/rules/branches/atomaton/issue-543` 3, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 1, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a37026d098035b7b85844867bbda66e070788be8/check-runs` 1, `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` 1, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 1, `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` 1, `api repos/:repo/compare/atomaton/issue-543...a37026d098035b7b85844867bbda66e070788be8` 1, `api repos/:repo/compare/atomaton/issue-543...ac66932d21d93d9d2f2d38ad904b95a7724312b0` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 1, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/refs/heads/atomaton/issue-567` 1, `api repos/:repo/rules/branches/atomaton/issue-509` 1 |
| `atomaton-github-mcp/commit_and_push` | 56 | 466 | 8.3 | `api graphql` 93, `api repos/:repo/issues/:n/comments` 93, `api repos/:repo/issues/:n` 80, `pr list` 56, `api repos/:repo/pulls/:n/files` 31, `run list` 31, `workflow run` 31, `api repos/:repo/collaborators/yuma-seno/permission` 12, `api repos/:repo/actions/runs/:n/jobs` 7, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 5, `api repos/:repo/pulls` 5, `api repos/:repo/git/matching-refs/heads/atomaton/issue-550` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-566` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/refs` 1 |
| `atomaton-github-mcp/create_pr` | 24 | 371 | 15.5 | `api repos/:repo/issues/:n/comments` 87, `api graphql` 63, `api repos/:repo/issues/:n` 47, `api repos/:repo/issues/comments/:n` 23, `api repos/:repo/collaborators` 22, `api repos/:repo/pulls/:n/files` 22, `issue comment` 22, `pr create` 22, `run list` 22, `workflow run` 22, `api repos/:repo/actions/runs/:n/jobs` 9, `api repos/:repo/pulls` 5, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 4, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1 |
| `atomaton-github-mcp/request_close_issue` | 14 | 297 | 21.2 | `api graphql` 108, `api repos/:repo/issues/:n/comments` 90, `api repos/:repo/issues/:n` 34, `issue comment` 17, `issue view` 14, `run list` 8, `issue close` 6, `api repos/:repo/collaborators/yuma-seno/permission` 3, `workflow run` 3, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-565` 1 |
| `atomaton-github-mcp/get_job_log` | 247 | 247 | 1.0 | `api repos/:repo/actions/jobs/:n/logs` 247 |
| `atomaton-search-mcp/search_issues` | 21 | 235 | 11.2 | `api repos/:repo/issues/:n/comments` 121, `api repos/:repo/issues` 50, `api repos/:repo/issues/comments` 35, `api repos/:repo/issues/:n` 11, `api graphql` 9, `api rate_limit` 5, `api repos/:repo/collaborators/yuma-seno/permission` 4 |
| `atomaton-github-mcp/get_issue` | 55 | 219 | 4.0 | `api graphql` 164, `issue view` 55 |
| `atomaton-github-mcp/update_pr` | 26 | 195 | 7.5 | `api repos/:repo/issues/:n` 53, `api repos/:repo/issues/:n/comments` 46, `api repos/:repo/collaborators` 25, `pr edit` 25, `pr view` 25, `api graphql` 21 |
| `atomaton-github-mcp/get_workflow_run` | 65 | 130 | 2.0 | `api repos/:repo/actions/runs/:n` 65, `api repos/:repo/actions/runs/:n/jobs` 65 |
| `atomaton-mcp-server/launch_sub_agent` | 6 | 98 | 16.3 | `api graphql` 23, `api repos/:repo/issues/:n/comments` 19, `api repos/:repo/issues/:n` 17, `issue comment` 9, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 8, `api repos/:repo/collaborators/yuma-seno/permission` 5, `workflow run` 5, `api repos/:repo/git/ref/heads/atomaton/issue-543` 4, `workflow view` 4, `api repos/:repo/git/ref/heads/atomaton/issue-509` 2, `issue edit` 1, `label create` 1 |
| `atomaton-github-mcp/create_sub_issue` | 8 | 94 | 11.8 | `api graphql` 31, `api repos/:repo/issues/:n` 15, `api repos/:repo/issues/:n/comments` 15, `api repos/:repo/collaborators` 8, `issue create` 8, `issue list` 8, `label create` 8, `api repos/:repo/collaborators/yuma-seno/permission` 1 |
| `atomaton-github-public-mcp/read_public_thread` | 43 | 91 | 2.1 | `api repos/:repo/issues/:n` 43, `api repos/:repo/issues/:n/comments` 43, `api repos/:repo/pulls/:n/reviews` 5 |
| `atomaton-github-mcp/get_pr` | 88 | 88 | 1.0 | `pr view` 88 |
| `atomaton-github-mcp/merge_base_into_branch` | 17 | 83 | 4.9 | `pr view` 14, `pr list` 12, `api repos/:repo/issues/:n/comments` 11, `api repos/:repo/pulls/:n/files` 10, `run list` 10, `workflow run` 10, `api graphql` 7, `api repos/:repo/actions/runs/:n/jobs` 7, `api repos/:repo/collaborators/yuma-seno/permission` 1, `api repos/:repo/issues/:n` 1 |
| `atomaton-github-mcp/get_pr_diff` | 56 | 56 | 1.0 | `api repos/:repo/pulls/:n` 56 |
| `atomaton-github-mcp/edit_sub_issue_body` | 3 | 56 | 18.7 | `api graphql` 18, `api repos/:repo/issues/:n` 15, `api repos/:repo/issues/:n/comments` 15, `api repos/:repo/collaborators` 3, `issue edit` 3, `api repos/:repo/collaborators/yuma-seno/permission` 2 |
| `atomaton-github-public-mcp/search_public_issues` | 26 | 52 | 2.0 | `api rate_limit` 26, `api search/issues` 26 |
| `atomaton-github-mcp/create_root_issue` | 3 | 45 | 15.0 | `api repos/:repo/issues/:n/comments` 15, `api graphql` 9, `api repos/:repo/issues/:n` 6, `issue list` 6, `api repos/:repo/collaborators` 3, `issue create` 3, `workflow run` 3 |
| `atomaton-github-mcp/get_pr_reviews` | 35 | 35 | 1.0 | `pr view` 35 |
| `atomaton-github-mcp/list_workflow_runs` | 30 | 30 | 1.0 | `api repos/:repo/actions/runs` 20, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 10 |
| `atomaton-github-mcp/get_branch` | 27 | 27 | 1.0 | `api repos/:repo/branches/atomaton/issue-565` 7, `api repos/:repo/branches/atomaton/issue-514` 5, `api repos/:repo/branches/main` 4, `api repos/:repo/branches/atomaton/issue-550` 3, `api repos/:repo/branches/atomaton/issue-543` 2, `api repos/:repo/branches/atomaton/issue-509` 1, `api repos/:repo/branches/atomaton/issue-511` 1, `api repos/:repo/branches/atomaton/issue-529` 1, `api repos/:repo/branches/atomaton/issue-530` 1, `api repos/:repo/branches/atomaton/issue-566` 1, `api repos/:repo/branches/business-docs` 1 |
| `atomaton-github-mcp/list_pr_review_comments` | 20 | 20 | 1.0 | `api repos/:repo/pulls/:n/comments` 20 |
| `atomaton-github-mcp/list_prs` | 12 | 17 | 1.4 | `pr list` 12, `api graphql` 5 |
| `atomaton-github-mcp/get_check_runs` | 13 | 13 | 1.0 | `api repos/:repo/commits/atomaton/issue-514/check-runs` 2, `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` 1, `api repos/:repo/commits/7fbbf76cb5c11efd514e83a6f17dca9d33a35ec6/check-runs` 1, `api repos/:repo/commits/abfed79/check-runs` 1, `api repos/:repo/commits/atomaton/issue-509/check-runs` 1, `api repos/:repo/commits/atomaton/issue-510/check-runs` 1, `api repos/:repo/commits/atomaton/issue-511/check-runs` 1, `api repos/:repo/commits/atomaton/issue-543/check-runs` 1, `api repos/:repo/commits/atomaton/issue-566/check-runs` 1, `api repos/:repo/commits/atomaton/update-v0.45.48/check-runs` 1, `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` 1, `api repos/:repo/commits/fbdbcee89b790a3683a574d20505769d70099f4a/check-runs` 1 |
| `atomaton-github-mcp/open_base_edit_pr` | 1 | 11 | 11.0 | `api repos/:repo/issues/:n/comments` 3, `api repos/:repo/issues/:n` 2, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/comments/:n` 1, `api repos/:repo/pulls/:n/files` 1, `pr create` 1, `run list` 1, `workflow run` 1 |
| `atomaton-github-mcp/search_remote_code` | 1 | 5 | 5.0 | `api rate_limit` 3, `search code` 2 |
| `atomaton-github-mcp/list_issues` | 1 | 1 | 1.0 | `issue list` 1 |
| `atomaton-files-mcp/read` | 1455 | 0 | 0.0 |  |
| `atomaton-shell-mcp/bash@untrusted` | 886 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep` | 432 | 0 | 0.0 |  |
| `atomaton-files-mcp/read@untrusted` | 341 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep@untrusted` | 214 | 0 | 0.0 |  |
| `atomaton-web-mcp/fetch` | 84 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit` | 79 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob` | 40 | 0 | 0.0 |  |
| `atomaton-files-mcp/write` | 28 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_readonly` | 19 | 0 | 0.0 |  |
| `atomaton-files-mcp/list@untrusted` | 18 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit@untrusted` | 15 | 0 | 0.0 |  |
| `atomaton-search-mcp/search_code` | 15 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob@untrusted` | 14 | 0 | 0.0 |  |
| `atomaton-attachments-mcp/publish_draft` | 12 | 0 | 0.0 |  |
| `atomaton-files-mcp/list` | 10 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_large` | 8 | 0 | 0.0 |  |
| `atomaton-github-mcp/get_issue_family` | 8 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate` | 6 | 0 | 0.0 |  |
| `atomaton-files-mcp/write@untrusted` | 5 | 0 | 0.0 |  |
| `atomaton-github-mcp/sync_branch` | 4 | 0 | 0.0 |  |

### Last hour, all runs

| workflow | endpoint | calls |
| --- | --- | --- |
| **Atomaton Runner** | (all) | 2497 |
| Atomaton Runner | `api graphql` | 623 |
| Atomaton Runner | `api repos/:repo/issues/:n/comments` | 579 |
| Atomaton Runner | `api repos/:repo/issues/:n` | 388 |
| Atomaton Runner | `run list` | 192 |
| Atomaton Runner | `pr view` | 94 |
| Atomaton Runner | `api repos/:repo/rules/branches/atomaton/issue-543` | 55 |
| Atomaton Runner | `api repos/:repo/actions/jobs/:n/logs` | 41 |
| Atomaton Runner | `api repos/:repo/collaborators/yuma-seno/permission` | 39 |
| Atomaton Runner | `api repos/:repo/pulls/:n/files` | 39 |
| Atomaton Runner | `api repos/:repo/issues/comments/:n` | 37 |
| Atomaton Runner | `api repos/:repo/actions/runs` | 35 |
| Atomaton Runner | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 35 |
| Atomaton Runner | `api rate_limit` | 28 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n` | 25 |
| Atomaton Runner | `api repos/:repo/pulls/:n` | 23 |
| Atomaton Runner | `api repos/:repo/collaborators` | 21 |
| Atomaton Runner | `pr list` | 20 |
| Atomaton Runner | `workflow run` | 18 |
| Atomaton Runner | `issue view` | 16 |
| Atomaton Runner | `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` | 15 |
| Atomaton Runner | `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` | 12 |
| Atomaton Runner | `api repos/:repo/pulls/:n/comments` | 11 |
| Atomaton Runner | `api repos/:repo/pulls/:n/reviews` | 11 |
| Atomaton Runner | `api repos/:repo/commits/2af6872e317cce4dc5d9c2c6558faa313b03841d/check-runs` | 10 |
| Atomaton Runner | `api repos/:repo/pulls` | 10 |
| Atomaton Runner | `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` | 9 |
| Atomaton Runner | `api repos/:repo/commits/6447ce738f95345af1ce40fd556599ce34dd3f62/check-runs` | 8 |
| Atomaton Runner | `api repos/:repo/compare/atomaton/issue-543...ac66932d21d93d9d2f2d38ad904b95a7724312b0` | 8 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 8 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n/jobs` | 6 |
| Atomaton Runner | `api repos/:repo/commits/494e0b0d8941f4d33f38380587ae98dd79b61f34/check-runs` | 6 |
| Atomaton Runner | `api repos/:repo/compare/atomaton/issue-543...2af6872e317cce4dc5d9c2c6558faa313b03841d` | 6 |
| Atomaton Runner | `issue comment` | 6 |
| Atomaton Runner | `api repos/:repo/compare/atomaton/issue-543...6447ce738f95345af1ce40fd556599ce34dd3f62` | 5 |
| Atomaton Runner | `api repos/:repo/commits/9e9d97adf5567f3d19fc8902b4849759011b1d2f/check-runs` | 3 |
| Atomaton Runner | `api repos/:repo/compare/atomaton/issue-543...494e0b0d8941f4d33f38380587ae98dd79b61f34` | 3 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 3 |
| Atomaton Runner | `pr edit` | 3 |
| Atomaton Runner | `api repos/:repo/branches/atomaton/issue-565` | 2 |
| Atomaton Runner | `api repos/:repo/compare/atomaton/issue-543...9e9d97adf5567f3d19fc8902b4849759011b1d2f` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-565` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-566` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-567` | 2 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels` | 2 |
| Atomaton Runner | `issue edit` | 2 |
| Atomaton Runner | `label create` | 2 |
| Atomaton Runner | `pr create` | 2 |
| Atomaton Runner | `pr merge` | 2 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-1-closed.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-2-open.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-3-nested.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/1b03ad88961ada418a2036fdbbfd0aabc3d2f281/images/:n/flow-4-selected.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-1-before.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/620c57607406198ef1fb66cf44037202748732f0/images/:n/form-2-material.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-1-list.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-2-jumped.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/662517a81b1711101e9f4e4d2f1e95a0b70b5a81/images/:n/work-3-top-node.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-1-default.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-2-closed.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/e116731fa026a8df90d1f085e4f51db6c2ba1d9a/images/:n/app-3-selected.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-1-flow.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-2-info.png` | 1 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/efd5330a2876906a8aa45d37217b749b231cecc5/images/:n/node-3-parent.png` | 1 |
| Atomaton Runner | `api repos/:repo/branches/atomaton/issue-543` | 1 |
| Atomaton Runner | `api repos/:repo/branches/atomaton/issue-566` | 1 |
| Atomaton Runner | `api repos/:repo/commits/atomaton/issue-543/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/commits/atomaton/issue-566/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/git/ref/heads/atomaton/issue-543` | 1 |
| Atomaton Runner | `api repos/:repo/git/refs/heads/atomaton/issue-565` | 1 |
| Atomaton Runner | `api repos/:repo/git/refs/heads/atomaton/issue-567` | 1 |
| Atomaton Runner | `api repos/:repo/issues` | 1 |
| Atomaton Runner | `issue close` | 1 |
| Atomaton Runner | `workflow view` | 1 |
| **Atomaton Patrol** | (all) | 476 |
| Atomaton Patrol | `api repos/:repo/issues/:n/comments` | 170 |
| Atomaton Patrol | `api graphql` | 117 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 72 |
| Atomaton Patrol | `api repos/:repo/actions/runs/:n` | 26 |
| Atomaton Patrol | `api repos/:repo/issues/:n` | 26 |
| Atomaton Patrol | `api rate_limit` | 14 |
| Atomaton Patrol | `api repos/:repo/issues` | 8 |
| Atomaton Patrol | `run list` | 8 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 5 |
| Atomaton Patrol | `pr view` | 5 |
| Atomaton Patrol | `issue list` | 4 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 2 |
| Atomaton Patrol | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 2 |
| Atomaton Patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |
| Atomaton Patrol | `api repos/:repo/commits/494e0b0d8941f4d33f38380587ae98dd79b61f34/check-runs` | 2 |
| Atomaton Patrol | `api repos/:repo/commits/6447ce738f95345af1ce40fd556599ce34dd3f62/check-runs` | 2 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 2 |
| Atomaton Patrol | `api repos/:repo/issues/:n/labels` | 2 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 2 |
| Atomaton Patrol | `api repos/:repo/rules/branches/atomaton/issue-543` | 2 |
| Atomaton Patrol | `label create` | 2 |
| Atomaton Patrol | `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` | 1 |
| **Atomaton Validate PR** | (all) | 219 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/comments` | 40 |
| Atomaton Validate PR | `run list` | 32 |
| Atomaton Validate PR | `api graphql` | 20 |
| Atomaton Validate PR | `api repos/:repo/issues/:n` | 18 |
| Atomaton Validate PR | `pr view` | 18 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/atomaton/issue-543` | 12 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n` | 9 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n/jobs` | 9 |
| Atomaton Validate PR | `workflow run` | 8 |
| Atomaton Validate PR | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/check-runs` | 6 |
| Atomaton Validate PR | `api repos/:repo/check-runs/:n` | 6 |
| Atomaton Validate PR | `workflow view` | 6 |
| Atomaton Validate PR | `api repos/:repo/commits/2af6872e317cce4dc5d9c2c6558faa313b03841d/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/494e0b0d8941f4d33f38380587ae98dd79b61f34/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/6447ce738f95345af1ce40fd556599ce34dd3f62/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/9e9d97adf5567f3d19fc8902b4849759011b1d2f/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` | 4 |
| Atomaton Validate PR | `issue comment` | 3 |
| Atomaton Validate PR | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |
| **Atomaton Check** | (all) | 171 |
| Atomaton Check | `api repos/:repo/issues/:n/comments` | 42 |
| Atomaton Check | `api graphql` | 37 |
| Atomaton Check | `api repos/:repo/issues/:n` | 36 |
| Atomaton Check | `run list` | 8 |
| Atomaton Check | `workflow run` | 8 |
| Atomaton Check | `api repos/:repo/collaborators/yuma-seno/permission` | 7 |
| Atomaton Check | `api repos/:repo/commits/:sha/branches-where-head` | 7 |
| Atomaton Check | `api repos/:repo/pulls/:n/files` | 6 |
| Atomaton Check | `pr view` | 6 |
| Atomaton Check | `issue edit` | 2 |
| Atomaton Check | `label create` | 2 |
| Atomaton Check | `api repos/:repo/actions/runs/:n/jobs` | 1 |
| Atomaton Check | `api repos/:repo/commits/2af6872e317cce4dc5d9c2c6558faa313b03841d/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/494e0b0d8941f4d33f38380587ae98dd79b61f34/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/6447ce738f95345af1ce40fd556599ce34dd3f62/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/9e9d97adf5567f3d19fc8902b4849759011b1d2f/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/afcdac14519022dbb8025422e83548d30c082ddd/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/git/ref/heads/atomaton/issue-543` | 1 |
| Atomaton Check | `issue comment` | 1 |
| **Atomaton New Release** | (all) | 2 |
| Atomaton New Release | `api repos/:repo/releases/latest` | 1 |
| Atomaton New Release | `issue list` | 1 |

Total: 3365 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2026-12-31 06:00 | 11 | 242 | 31 | Atomaton Patrol: 137, Atomaton Validate PR: 57, Atomaton PR Closed: 13, Atomaton Check: 7, Atomaton Update: 19, Atomaton Deploy: 4, Atomaton Deploy Entry: 1, Atomaton New Release: 4 |
| 2026-12-31 07:00 | 13 | 1151 | 335 | Atomaton Patrol: 143, Atomaton Manual Comment: 362, Atomaton New Release: 2, Atomaton Entry: 2, Atomaton Sub-Issue Closed: 55, Atomaton Runner: 587 |
| 2026-12-31 08:00 | 21 | 2329 | 516 | Atomaton Runner: 1748, Atomaton Patrol: 308, Atomaton Validate PR: 81, Atomaton Check: 190, Atomaton New Release: 2 |
| 2026-12-31 09:00 | 16 | 1269 | 303 | Atomaton Validate PR: 117, Atomaton Check: 55, Atomaton Runner: 725, Atomaton Patrol: 370, Atomaton New Release: 2 |
| 2026-12-31 10:00 | 22 | 2287 | 517 | Atomaton Patrol: 387, Atomaton Validate PR: 85, Atomaton Check: 118, Atomaton Runner: 1695, Atomaton New Release: 2 |
| 2026-12-31 11:00 | 27 | 2196 | 440 | Atomaton Validate PR: 193, Atomaton Check: 91, Atomaton Runner: 1618, Atomaton Patrol: 292, Atomaton New Release: 2 |

### Quotas by hour

Lowest `remaining` / `limit` GitHub returned in the hour. Jobs read it now and then, not after every call, so the real low can be lower. `unknown`: not read in that hour. A quota is shared by everything that uses its token, so figures of two repositories are not to be added.

| hour (UTC) | github.token core | github.token graphql | github.token search | github.token code_search | ATOMATON_UPDATE_TOKEN core | ATOMATON_UPDATE_TOKEN graphql |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-31 06:00 | 4979 / 5000 | 4973 / 5000 | 30 / 30 | 10 / 10 | 4972 / 5000 | 4917 / 5000 |
| 2026-12-31 07:00 | 4881 / 5000 | 4910 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 08:00 | 4677 / 5000 | 4807 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 09:00 | 4742 / 5000 | 4774 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 10:00 | 4723 / 5000 | 4823 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 11:00 | 4598 / 5000 | 4724 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
| **52953169896#1** |  |  | 46 | 8 |  |  |
| 52953169896 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 11 |  |  |  |
| 52953169896 | Atomaton Validate PR / validate | `api graphql` | 10 |  |  |  |
| 52953169896 | Atomaton Validate PR / validate | `run list` | 8 |  |  |  |
| 52953169896 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 5 |  |  |  |
| 52953169896 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 2 |  |  |  |
| 52953169896 | Atomaton Validate PR / validate | `api repos/:repo/commits/494e0b0d8941f4d33f38380587ae98dd79b61f34/check-runs` | 2 |  |  |  |
| 52953169896 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 52953169896 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 52953169896 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 52953169896 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52953169896 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| 52953169896 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| 52953169896 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **52953323081#1** |  |  | 46 | 8 |  |  |
| 52953323081 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 11 |  |  |  |
| 52953323081 | Atomaton Validate PR / validate | `api graphql` | 10 |  |  |  |
| 52953323081 | Atomaton Validate PR / validate | `run list` | 8 |  |  |  |
| 52953323081 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 5 |  |  |  |
| 52953323081 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 2 |  |  |  |
| 52953323081 | Atomaton Validate PR / validate | `api repos/:repo/commits/6447ce738f95345af1ce40fd556599ce34dd3f62/check-runs` | 2 |  |  |  |
| 52953323081 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 52953323081 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 52953323081 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 52953323081 | Atomaton Validate PR / validate | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52953323081 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| 52953323081 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| 52953323081 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **52953897107#1** |  |  | 2 | 0 |  |  |
| 52953897107 | Atomaton New Release / notify | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 52953897107 | Atomaton New Release / notify | `issue list` | 1 |  |  |  |
| **52953332459#1** |  |  | 187 | 40 | 38 | 29 |
| 52953332459 | Atomaton Runner / run | `api graphql` | 48 |  |  |  |
| 52953332459 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 40 |  |  |  |
| 52953332459 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 27 |  |  |  |
| 52953332459 | Atomaton Runner / run | `run list` | 12 |  |  |  |
| 52953332459 | Atomaton Runner / run | `api repos/:repo/actions/jobs/:n/logs` | 9 |  |  |  |
| 52953332459 | Atomaton Runner / run | `pr view` | 8 |  |  |  |
| 52953332459 | Atomaton Runner / run | `api repos/:repo/commits/494e0b0d8941f4d33f38380587ae98dd79b61f34/check-runs` | 5 |  |  |  |
| 52953332459 | Atomaton Runner / run | `api repos/:repo/rules/branches/atomaton/issue-543` | 5 |  |  |  |
| 52953332459 | Atomaton Runner / run | `issue view` | 4 |  |  |  |
| 52953332459 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 3 |  |  |  |
| 52953332459 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 3 |  |  |  |
| 52953332459 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 3 |  |  |  |
| 52953332459 | Atomaton Runner / run | `api repos/:repo/compare/atomaton/issue-543...494e0b0d8941f4d33f38380587ae98dd79b61f34` | 3 |  |  |  |
| 52953332459 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 3 |  |  |  |
| 52953332459 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52953332459 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 52953332459 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 52953332459 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 52953332459 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 52953332459 | Atomaton Runner / run | `api repos/:repo/issues` | 1 |  |  |  |
| 52953332459 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 52953332459 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 52953332459 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 52953332459 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 52953332459 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **52954273930#1** |  |  | 8 | 1 |  |  |
| 52954273930 | Atomaton Validate PR / validate | `api repos/:repo/commits/2af6872e317cce4dc5d9c2c6558faa313b03841d/check-runs` | 2 |  |  |  |
| 52954273930 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 52954273930 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 52954273930 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| 52954273930 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 52954273930 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 52954273930 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **52953497809#1** |  |  | 202 | 40 | 69 | -242 |
| 52953497809 | Atomaton Runner / run | `api graphql` | 47 |  |  |  |
| 52953497809 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 37 |  |  |  |
| 52953497809 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 23 |  |  |  |
| 52953497809 | Atomaton Runner / run | `api repos/:repo/actions/jobs/:n/logs` | 18 |  |  |  |
| 52953497809 | Atomaton Runner / run | `pr view` | 12 |  |  |  |
| 52953497809 | Atomaton Runner / run | `run list` | 12 |  |  |  |
| 52953497809 | Atomaton Runner / run | `api repos/:repo/commits/6447ce738f95345af1ce40fd556599ce34dd3f62/check-runs` | 7 |  |  |  |
| 52953497809 | Atomaton Runner / run | `api repos/:repo/rules/branches/atomaton/issue-543` | 7 |  |  |  |
| 52953497809 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 5 |  |  |  |
| 52953497809 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 5 |  |  |  |
| 52953497809 | Atomaton Runner / run | `api repos/:repo/compare/atomaton/issue-543...6447ce738f95345af1ce40fd556599ce34dd3f62` | 5 |  |  |  |
| 52953497809 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 5 |  |  |  |
| 52953497809 | Atomaton Runner / run | `issue view` | 4 |  |  |  |
| 52953497809 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52953497809 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 52953497809 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 52953497809 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 52953497809 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 52953497809 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 52953497809 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 52953497809 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 52953497809 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 52953497809 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 52953497809 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **52954410334#1** |  |  | 18 | 0 |  |  |
| 52954410334 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 52954410334 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 52954410334 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 52954410334 | Atomaton Check / signal-validation | `api graphql` | 3 |  |  |  |
| 52954410334 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n/comments` | 3 |  |  |  |
| 52954410334 | Atomaton Check / signal-validation | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52954410334 | Atomaton Check / signal-validation | `api repos/:repo/commits/2af6872e317cce4dc5d9c2c6558faa313b03841d/check-runs` | 1 |  |  |  |
| 52954410334 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 52954410334 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 52954410334 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 52954410334 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **52953936892#1** |  |  | 171 | 40 | 45 | -262 |
| 52953936892 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 40 |  |  |  |
| 52953936892 | Atomaton Runner / run | `api graphql` | 36 |  |  |  |
| 52953936892 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 35 |  |  |  |
| 52953936892 | Atomaton Runner / run | `run list` | 15 |  |  |  |
| 52953936892 | Atomaton Runner / run | `pr view` | 8 |  |  |  |
| 52953936892 | Atomaton Runner / run | `api repos/:repo/rules/branches/atomaton/issue-543` | 4 |  |  |  |
| 52953936892 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 3 |  |  |  |
| 52953936892 | Atomaton Runner / run | `api repos/:repo/commits/2af6872e317cce4dc5d9c2c6558faa313b03841d/check-runs` | 3 |  |  |  |
| 52953936892 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 3 |  |  |  |
| 52953936892 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52953936892 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 2 |  |  |  |
| 52953936892 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 2 |  |  |  |
| 52953936892 | Atomaton Runner / run | `api repos/:repo/collaborators` | 2 |  |  |  |
| 52953936892 | Atomaton Runner / run | `api repos/:repo/compare/atomaton/issue-543...2af6872e317cce4dc5d9c2c6558faa313b03841d` | 2 |  |  |  |
| 52953936892 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 52953936892 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 52953936892 | Atomaton Runner / run | `pr list` | 2 |  |  |  |
| 52953936892 | Atomaton Runner / run | `workflow run` | 2 |  |  |  |
| 52953936892 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 52953936892 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 52953936892 | Atomaton Runner / run | `api repos/:repo/commits/494e0b0d8941f4d33f38380587ae98dd79b61f34/check-runs` | 1 |  |  |  |
| 52953936892 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 52953936892 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 52953936892 | Atomaton Runner / run | `pr edit` | 1 |  |  |  |
| **52954751469#1** |  |  | 23 | 6 |  |  |
| 52954751469 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 6 |  |  |  |
| 52954751469 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 52954751469 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 52954751469 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 2 |  |  |  |
| 52954751469 | Atomaton Validate PR / validate | `api repos/:repo/commits/2af6872e317cce4dc5d9c2c6558faa313b03841d/check-runs` | 2 |  |  |  |
| 52954751469 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 52954751469 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 52954751469 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 52954751469 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| 52954751469 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| **52954430474#1** |  |  | 172 | 38 | 32 | 30 |
| 52954430474 | Atomaton Runner / run | `api graphql` | 31 |  |  |  |
| 52954430474 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 31 |  |  |  |
| 52954430474 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 22 |  |  |  |
| 52954430474 | Atomaton Runner / run | `api repos/:repo/actions/jobs/:n/logs` | 14 |  |  |  |
| 52954430474 | Atomaton Runner / run | `run list` | 12 |  |  |  |
| 52954430474 | Atomaton Runner / run | `pr view` | 11 |  |  |  |
| 52954430474 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 6 |  |  |  |
| 52954430474 | Atomaton Runner / run | `api repos/:repo/commits/2af6872e317cce4dc5d9c2c6558faa313b03841d/check-runs` | 6 |  |  |  |
| 52954430474 | Atomaton Runner / run | `api repos/:repo/rules/branches/atomaton/issue-543` | 6 |  |  |  |
| 52954430474 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 4 |  |  |  |
| 52954430474 | Atomaton Runner / run | `api repos/:repo/compare/atomaton/issue-543...2af6872e317cce4dc5d9c2c6558faa313b03841d` | 4 |  |  |  |
| 52954430474 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 4 |  |  |  |
| 52954430474 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 3 |  |  |  |
| 52954430474 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 3 |  |  |  |
| 52954430474 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52954430474 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n/jobs` | 2 |  |  |  |
| 52954430474 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 52954430474 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 52954430474 | Atomaton Runner / run | `api repos/:repo/branches/atomaton/issue-566` | 1 |  |  |  |
| 52954430474 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 52954430474 | Atomaton Runner / run | `api repos/:repo/commits/atomaton/issue-566/check-runs` | 1 |  |  |  |
| 52954430474 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 52954430474 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 52954430474 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 52954430474 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **52955800407#1** |  |  | 8 | 1 |  |  |
| 52955800407 | Atomaton Validate PR / validate | `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` | 2 |  |  |  |
| 52955800407 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 52955800407 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 52955800407 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| 52955800407 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 52955800407 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 52955800407 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **52955911129#1** |  |  | 19 | 0 |  |  |
| 52955911129 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 52955911129 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 52955911129 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 52955911129 | Atomaton Check / signal-validation | `api graphql` | 3 |  |  |  |
| 52955911129 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n/comments` | 3 |  |  |  |
| 52955911129 | Atomaton Check / signal-validation | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 52955911129 | Atomaton Check / signal-validation | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52955911129 | Atomaton Check / signal-validation | `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` | 1 |  |  |  |
| 52955911129 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 52955911129 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 52955911129 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 52955911129 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **52954401661#1** |  |  | 183 | 38 | 63 | 54 |
| 52954401661 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 54 |  |  |  |
| 52954401661 | Atomaton Runner / run | `api graphql` | 36 |  |  |  |
| 52954401661 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 35 |  |  |  |
| 52954401661 | Atomaton Runner / run | `run list` | 14 |  |  |  |
| 52954401661 | Atomaton Runner / run | `pr view` | 8 |  |  |  |
| 52954401661 | Atomaton Runner / run | `api repos/:repo/rules/branches/atomaton/issue-543` | 4 |  |  |  |
| 52954401661 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 3 |  |  |  |
| 52954401661 | Atomaton Runner / run | `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` | 3 |  |  |  |
| 52954401661 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 3 |  |  |  |
| 52954401661 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52954401661 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 2 |  |  |  |
| 52954401661 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 2 |  |  |  |
| 52954401661 | Atomaton Runner / run | `api repos/:repo/collaborators` | 2 |  |  |  |
| 52954401661 | Atomaton Runner / run | `api repos/:repo/compare/atomaton/issue-543...ac66932d21d93d9d2f2d38ad904b95a7724312b0` | 2 |  |  |  |
| 52954401661 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 52954401661 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 52954401661 | Atomaton Runner / run | `pr list` | 2 |  |  |  |
| 52954401661 | Atomaton Runner / run | `workflow run` | 2 |  |  |  |
| 52954401661 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 52954401661 | Atomaton Runner / run | `api repos/:repo/commits/6447ce738f95345af1ce40fd556599ce34dd3f62/check-runs` | 1 |  |  |  |
| 52954401661 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 52954401661 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 52954401661 | Atomaton Runner / run | `pr edit` | 1 |  |  |  |
| **52956211102#1** |  |  | 19 | 4 |  |  |
| 52956211102 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 4 |  |  |  |
| 52956211102 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 52956211102 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 52956211102 | Atomaton Validate PR / validate | `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` | 2 |  |  |  |
| 52956211102 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 52956211102 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 52956211102 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 52956211102 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 52956211102 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| **52956337991#1** |  |  | 8 | 1 |  |  |
| 52956337991 | Atomaton Validate PR / validate | `api repos/:repo/commits/9e9d97adf5567f3d19fc8902b4849759011b1d2f/check-runs` | 2 |  |  |  |
| 52956337991 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 52956337991 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 52956337991 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| 52956337991 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 52956337991 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 52956337991 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **52956434236#1** |  |  | 18 | 0 |  |  |
| 52956434236 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 52956434236 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 52956434236 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 52956434236 | Atomaton Check / signal-validation | `api graphql` | 3 |  |  |  |
| 52956434236 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n/comments` | 3 |  |  |  |
| 52956434236 | Atomaton Check / signal-validation | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 52956434236 | Atomaton Check / signal-validation | `api repos/:repo/commits/9e9d97adf5567f3d19fc8902b4849759011b1d2f/check-runs` | 1 |  |  |  |
| 52956434236 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 52956434236 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 52956434236 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 52956434236 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **52955113182#1** |  |  | 180 | 35 | 75 | 52 |
| 52955113182 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 51 |  |  |  |
| 52955113182 | Atomaton Runner / run | `api graphql` | 36 |  |  |  |
| 52955113182 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 35 |  |  |  |
| 52955113182 | Atomaton Runner / run | `run list` | 14 |  |  |  |
| 52955113182 | Atomaton Runner / run | `pr view` | 8 |  |  |  |
| 52955113182 | Atomaton Runner / run | `api repos/:repo/rules/branches/atomaton/issue-543` | 4 |  |  |  |
| 52955113182 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 3 |  |  |  |
| 52955113182 | Atomaton Runner / run | `api repos/:repo/commits/9e9d97adf5567f3d19fc8902b4849759011b1d2f/check-runs` | 3 |  |  |  |
| 52955113182 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 3 |  |  |  |
| 52955113182 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52955113182 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 2 |  |  |  |
| 52955113182 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 2 |  |  |  |
| 52955113182 | Atomaton Runner / run | `api repos/:repo/collaborators` | 2 |  |  |  |
| 52955113182 | Atomaton Runner / run | `api repos/:repo/compare/atomaton/issue-543...9e9d97adf5567f3d19fc8902b4849759011b1d2f` | 2 |  |  |  |
| 52955113182 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 52955113182 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 52955113182 | Atomaton Runner / run | `pr list` | 2 |  |  |  |
| 52955113182 | Atomaton Runner / run | `workflow run` | 2 |  |  |  |
| 52955113182 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 52955113182 | Atomaton Runner / run | `api repos/:repo/commits/2af6872e317cce4dc5d9c2c6558faa313b03841d/check-runs` | 1 |  |  |  |
| 52955113182 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 52955113182 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 52955113182 | Atomaton Runner / run | `pr edit` | 1 |  |  |  |
| **52955955830#1** |  |  | 206 | 33 | 57 | 40 |
| 52955955830 | Atomaton Runner / run | `api graphql` | 44 |  |  |  |
| 52955955830 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 43 |  |  |  |
| 52955955830 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 34 |  |  |  |
| 52955955830 | Atomaton Runner / run | `pr view` | 13 |  |  |  |
| 52955955830 | Atomaton Runner / run | `run list` | 12 |  |  |  |
| 52955955830 | Atomaton Runner / run | `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` | 9 |  |  |  |
| 52955955830 | Atomaton Runner / run | `api repos/:repo/rules/branches/atomaton/issue-543` | 9 |  |  |  |
| 52955955830 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 6 |  |  |  |
| 52955955830 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 6 |  |  |  |
| 52955955830 | Atomaton Runner / run | `api repos/:repo/compare/atomaton/issue-543...ac66932d21d93d9d2f2d38ad904b95a7724312b0` | 6 |  |  |  |
| 52955955830 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 6 |  |  |  |
| 52955955830 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 52955955830 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 52955955830 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 52955955830 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 52955955830 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 52955955830 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 52955955830 | Atomaton Runner / run | `api repos/:repo/git/refs/heads/atomaton/issue-567` | 1 |  |  |  |
| 52955955830 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 52955955830 | Atomaton Runner / run | `api repos/:repo/pulls` | 1 |  |  |  |
| 52955955830 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 52955955830 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 52955955830 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 52955955830 | Atomaton Runner / run | `pr merge` | 1 |  |  |  |
| 52955955830 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **52956762833#1** |  |  | 19 | 4 |  |  |
| 52956762833 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 4 |  |  |  |
| 52956762833 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 52956762833 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 52956762833 | Atomaton Validate PR / validate | `api repos/:repo/commits/9e9d97adf5567f3d19fc8902b4849759011b1d2f/check-runs` | 2 |  |  |  |
| 52956762833 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 52956762833 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 52956762833 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 52956762833 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 52956762833 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| **52956985224#1** |  |  | 51 | 0 | 53 | 1 |
| 52956985224 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 52956985224 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 44 |  |  |  |
| 52956985224 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 3 |  |  |  |
| 52956985224 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 52956985224 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
