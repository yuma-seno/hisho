# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-31.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 398 | 1% | 131 | 4,116 | 13 | 10.6 |
| Last 30 days | 1,797 | 1.3% | 75 | 6,191 | 8 | 8.3 |
| Last year | 1,810 | 1.3% | 75 | 6,191 | 8 | 8.3 |
| All time | 1,810 | 1.3% | 75 | 6,191 | 8 | 8.3 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,787 |
| `failed` | 18 |
| `stopped` | 4 |
| `context_limit` | 1 |

## Last 7 days

162 sessions.

**Ran to an end without a report:** 40 of 160 sessions whose last run the core recorded as `completed` — 25%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**208,445,055 tokens** over 157 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**87.2% of that prompt was served from cache**, over the 155 of 157 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 736,662 | 2,201,180 | 20,816,851 | 24,311,443 | 208,445,055 |
| messages per session | 73 | 135 | 217 | 361 | 13,111 |

| agent | sessions | share |
| --- | ---: | ---: |
| `engineer` | 68 | 42% |
| `reviewer` | 65 | 40.1% |
| `atomaton` | 18 | 11.1% |
| `designer` | 7 | 4.3% |
| `architect` | 4 | 2.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `read` | 1,506 | 49 | 1 | 3.3% |
| `bash` | 1,249 | 90 | 14 | 7.2% |
| `grep` | 510 | 16 | 0 | 3.1% |
| `load_skill` | 276 | 3 | 0 | 1.1% |
| `get_job_log` | 256 | 1 | 0 | 0.4% |
| `check_merge_readiness` | 161 | 0 | 0 | 0% |
| `get_issue_comments` | 143 | 0 | 0 | 0% |
| `commit_and_push` | 119 | 0 | 0 | 0% |
| `write` | 112 | 0 | 0 | 0% |
| `get_pr` | 107 | 0 | 0 | 0% |
| `fetch` | 94 | 10 | 0 | 10.6% |
| `edit` | 81 | 0 | 1 | 0% |
| `get_pr_diff` | 77 | 1 | 0 | 1.3% |
| `get_workflow_run` | 70 | 11 | 0 | 15.7% |
| `create_pr` | 59 | 1 | 0 | 1.7% |
| `list_workflow_runs` | 51 | 0 | 0 | 0% |
| `update_pr` | 50 | 2 | 0 | 4% |
| `read_public_thread` | 47 | 0 | 0 | 0% |
| `get_branch` | 43 | 0 | 0 | 0% |
| `get_issue` | 42 | 0 | 0 | 0% |
| `get_check_runs` | 37 | 0 | 0 | 0% |
| `glob` | 33 | 1 | 0 | 3% |
| `get_pr_reviews` | 31 | 1 | 0 | 3.2% |
| `search_public_issues` | 29 | 0 | 0 | 0% |
| `search_issues` | 24 | 0 | 0 | 0% |
| `merge_pr` | 23 | 5 | 0 | 21.7% |
| `delegate` | 22 | 0 | 0 | 0% |
| `list` | 19 | 1 | 0 | 5.3% |
| `list_pr_review_comments` | 19 | 0 | 0 | 0% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `merge_base_into_branch` | 18 | 0 | 2 | 0% |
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
| `other` | 837 | 67% |
| `edit` | 309 | 24.7% |
| `open` | 55 | 4.4% |
| `search` | 33 | 2.6% |
| `verify` | 15 | 1.2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 109 | 39.5% |
| `testing` | 91 | 33% |
| `object-design` | 60 | 21.7% |
| `invariant-shape` | 7 | 2.5% |
| `screenshot` | 5 | 1.8% |
| `visual-design` | 2 | 0.7% |
| `environment` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |

## Last 30 days

682 sessions.

**Ran to an end without a report:** 177 of 674 sessions whose last run the core recorded as `completed` — 26.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**1,008,751,040 tokens** over 900 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.6% of that prompt was served from cache**, over the 895 of 900 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 484,544 | 2,563,450 | 12,266,063 | 27,016,300 | 1,008,751,040 |
| messages per session | 74 | 200 | 350 | 1,458 | 66,042 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 253 | 37.1% |
| `engineer` | 228 | 33.4% |
| `atomaton` | 171 | 25.1% |
| `architect` | 18 | 2.6% |
| `designer` | 12 | 1.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,958 | 420 | 218 | 3.5% |
| `read` | 6,168 | 95 | 6 | 1.5% |
| `grep` | 3,293 | 52 | 1 | 1.6% |
| `edit` | 1,997 | 47 | 1 | 2.4% |
| `load_skill` | 539 | 3 | 0 | 0.6% |
| `get_issue_comments` | 536 | 1 | 1 | 0.2% |
| `check_merge_readiness` | 532 | 1 | 1 | 0.2% |
| `fetch` | 513 | 41 | 0 | 8% |
| `commit_and_push` | 484 | 27 | 0 | 5.6% |
| `get_pr` | 465 | 2 | 0 | 0.4% |
| `write` | 384 | 10 | 0 | 2.6% |
| `get_check_runs` | 381 | 6 | 0 | 1.6% |
| `get_issue` | 372 | 1 | 0 | 0.3% |
| `create_pr` | 335 | 38 | 0 | 11.3% |
| `list` | 288 | 2 | 0 | 0.7% |
| `get_job_log` | 273 | 1 | 0 | 0.4% |
| `get_pr_diff` | 269 | 2 | 0 | 0.7% |
| `get_branch` | 236 | 1 | 0 | 0.4% |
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
| `publish_draft` | 47 | 0 | 0 | 0% |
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
| `other` | 8,029 | 67.1% |
| `edit` | 1,582 | 13.2% |
| `verify` | 977 | 8.2% |
| `search` | 889 | 7.4% |
| `open` | 481 | 4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 328 | 60.9% |
| `testing` | 96 | 17.8% |
| `object-design` | 63 | 11.7% |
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

689 sessions.

**Ran to an end without a report:** 177 of 681 sessions whose last run the core recorded as `completed` — 26%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**1,023,428,313 tokens** over 910 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.5% of that prompt was served from cache**, over the 905 of 910 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 493,759 | 2,563,450 | 12,102,898 | 27,016,300 | 1,023,428,313 |
| messages per session | 74 | 200 | 350 | 1,458 | 66,550 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 256 | 37.2% |
| `engineer` | 229 | 33.2% |
| `atomaton` | 174 | 25.3% |
| `architect` | 18 | 2.6% |
| `designer` | 12 | 1.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 12,037 | 425 | 221 | 3.5% |
| `read` | 6,229 | 95 | 6 | 1.5% |
| `grep` | 3,323 | 52 | 1 | 1.6% |
| `edit` | 2,005 | 48 | 1 | 2.4% |
| `fetch` | 550 | 45 | 0 | 8.2% |
| `load_skill` | 545 | 3 | 0 | 0.6% |
| `get_issue_comments` | 541 | 1 | 1 | 0.2% |
| `check_merge_readiness` | 535 | 1 | 1 | 0.2% |
| `commit_and_push` | 485 | 27 | 0 | 5.6% |
| `get_pr` | 470 | 2 | 0 | 0.4% |
| `get_check_runs` | 393 | 7 | 0 | 1.8% |
| `write` | 393 | 14 | 0 | 3.6% |
| `get_issue` | 373 | 1 | 0 | 0.3% |
| `create_pr` | 336 | 38 | 0 | 11.3% |
| `list` | 303 | 2 | 0 | 0.7% |
| `get_job_log` | 273 | 1 | 0 | 0.4% |
| `get_pr_diff` | 270 | 2 | 0 | 0.7% |
| `get_branch` | 239 | 1 | 0 | 0.4% |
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
| `publish_draft` | 47 | 0 | 0 | 0% |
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
| `other` | 8,095 | 67.3% |
| `edit` | 1,586 | 13.2% |
| `verify` | 977 | 8.1% |
| `search` | 894 | 7.4% |
| `open` | 485 | 4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 334 | 61.3% |
| `testing` | 96 | 17.6% |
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

## All time

739 sessions.

**Ran to an end without a report:** 177 of 681 sessions whose last run the core recorded as `completed` — 26%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 50 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**1,023,428,313 tokens** over 910 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**91.5% of that prompt was served from cache**, over the 905 of 910 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 493,759 | 2,563,450 | 12,102,898 | 27,016,300 | 1,023,428,313 |
| messages per session | 72 | 193 | 326 | 1,458 | 66,821 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 279 | 37.8% |
| `engineer` | 252 | 34.1% |
| `atomaton` | 175 | 23.7% |
| `architect` | 18 | 2.4% |
| `designer` | 13 | 1.8% |
| `automaton` | 1 | 0.1% |
| `engineerr` | 1 | 0.1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 12,037 | 425 | 221 | 3.5% |
| `read` | 6,229 | 95 | 6 | 1.5% |
| `grep` | 3,323 | 52 | 1 | 1.6% |
| `edit` | 2,005 | 48 | 1 | 2.4% |
| `fetch` | 550 | 45 | 0 | 8.2% |
| `load_skill` | 545 | 3 | 0 | 0.6% |
| `get_issue_comments` | 541 | 1 | 1 | 0.2% |
| `check_merge_readiness` | 535 | 1 | 1 | 0.2% |
| `commit_and_push` | 485 | 27 | 0 | 5.6% |
| `get_pr` | 470 | 2 | 0 | 0.4% |
| `get_check_runs` | 393 | 7 | 0 | 1.8% |
| `write` | 393 | 14 | 0 | 3.6% |
| `get_issue` | 373 | 1 | 0 | 0.3% |
| `create_pr` | 336 | 38 | 0 | 11.3% |
| `list` | 303 | 2 | 0 | 0.7% |
| `get_job_log` | 273 | 1 | 0 | 0.4% |
| `get_pr_diff` | 270 | 2 | 0 | 0.7% |
| `get_branch` | 239 | 1 | 0 | 0.4% |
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
| `publish_draft` | 47 | 0 | 0 | 0% |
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
| `other` | 8,095 | 67.3% |
| `edit` | 1,586 | 13.2% |
| `verify` | 977 | 8.1% |
| `search` | 894 | 7.4% |
| `open` | 485 | 4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 334 | 61.3% |
| `testing` | 96 | 17.6% |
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
| `atomaton-github-mcp/check_merge_readiness` | 112 | 1058 | 9.4 | `api graphql` 146, `pr view` 120, `api repos/:repo/actions/runs` 112, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 112, `api repos/:repo/issues/:n/comments` 112, `api repos/:repo/pulls/:n/files` 112, `api repos/:repo/rules/branches/main` 70, `api repos/:repo/rules/branches/atomaton/issue-543` 39, `api repos/:repo/collaborators/yuma-seno/permission` 7, `api repos/:repo/commits/4887b58a13c5179420b5738e453f0641e54a0c72/check-runs` 4, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 4, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 4, `api repos/:repo/commits/980542d20a3395ee4f1de93c93f8693ace63489a/check-runs` 4, `api repos/:repo/compare/atomaton/issue-543...980542d20a3395ee4f1de93c93f8693ace63489a` 4, `api repos/:repo/compare/main...4887b58a13c5179420b5738e453f0641e54a0c72` 4, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 4, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 4, `api repos/:repo/commits/0474e75b78f17152be6e910d1835c97dda6b1e69/check-runs` 3, `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` 3, `api repos/:repo/commits/49df04e88606aa4c1589cd7c0721f42efa253771/check-runs` 3, `api repos/:repo/commits/6447ce738f95345af1ce40fd556599ce34dd3f62/check-runs` 3, `api repos/:repo/commits/ab0a594aa02b2e384d7102a4be9c437ed6d6bd99/check-runs` 3, `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` 3, `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` 3, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 3, `api repos/:repo/compare/atomaton/issue-543...49df04e88606aa4c1589cd7c0721f42efa253771` 3, `api repos/:repo/compare/atomaton/issue-543...6447ce738f95345af1ce40fd556599ce34dd3f62` 3, `api repos/:repo/compare/atomaton/issue-543...ac66932d21d93d9d2f2d38ad904b95a7724312b0` 3, `api repos/:repo/compare/main...0474e75b78f17152be6e910d1835c97dda6b1e69` 3, `api repos/:repo/compare/main...1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca` 3, `api repos/:repo/compare/main...ab0a594aa02b2e384d7102a4be9c437ed6d6bd99` 3, `api repos/:repo/compare/main...abfed79ed75f95d4e4e99e122d1bfc6819cc9b72` 3, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 3, `api repos/:repo/rules/branches/atomaton/issue-509` 3, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 2, `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` 2, `api repos/:repo/commits/2af6872e317cce4dc5d9c2c6558faa313b03841d/check-runs` 2, `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` 2, `api repos/:repo/commits/414e14da4b681168c159f09d21ddbbb836ab29a9/check-runs` 2, `api repos/:repo/commits/491ba2ad8eeee4230b92c91d73ff9180d5cb180a/check-runs` 2, `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` 2, `api repos/:repo/commits/80eb2749de54cf4b0776614e4ef3e69dae014045/check-runs` 2, `api repos/:repo/commits/9bdb71727d40183157860bea35be5d1724b75f78/check-runs` 2, `api repos/:repo/commits/9e9d97adf5567f3d19fc8902b4849759011b1d2f/check-runs` 2, `api repos/:repo/commits/a37026d098035b7b85844867bbda66e070788be8/check-runs` 2, `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` 2, `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` 2, `api repos/:repo/commits/c99d530faea9b7cf26b2cfac9215a9d376439d02/check-runs` 2, `api repos/:repo/commits/d34c0ec59c680ba32ed441d6a03ac596903002cc/check-runs` 2, `api repos/:repo/commits/d906d5e07a71b43bd43c86fbb99be8567d1f5e3d/check-runs` 2, `api repos/:repo/commits/d96ff166c1b76c76b1eba515f7287374fda1e0d8/check-runs` 2, `api repos/:repo/commits/f4e14dc4ea2b85164713145d592910bb08fc1751/check-runs` 2, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 2, `api repos/:repo/compare/atomaton/issue-543...2af6872e317cce4dc5d9c2c6558faa313b03841d` 2, `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` 2, `api repos/:repo/compare/atomaton/issue-543...414e14da4b681168c159f09d21ddbbb836ab29a9` 2, `api repos/:repo/compare/atomaton/issue-543...80eb2749de54cf4b0776614e4ef3e69dae014045` 2, `api repos/:repo/compare/atomaton/issue-543...9e9d97adf5567f3d19fc8902b4849759011b1d2f` 2, `api repos/:repo/compare/atomaton/issue-543...a37026d098035b7b85844867bbda66e070788be8` 2, `api repos/:repo/compare/atomaton/issue-543...c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f` 2, `api repos/:repo/compare/atomaton/issue-543...c99d530faea9b7cf26b2cfac9215a9d376439d02` 2, `api repos/:repo/compare/atomaton/issue-543...d906d5e07a71b43bd43c86fbb99be8567d1f5e3d` 2, `api repos/:repo/compare/atomaton/issue-543...d96ff166c1b76c76b1eba515f7287374fda1e0d8` 2, `api repos/:repo/compare/atomaton/issue-543...f4e14dc4ea2b85164713145d592910bb08fc1751` 2, `api repos/:repo/compare/main...225398385853670c2f0dc6552c91aa79de116fe3` 2, `api repos/:repo/compare/main...491ba2ad8eeee4230b92c91d73ff9180d5cb180a` 2, `api repos/:repo/compare/main...5ffe6f641cf2bd8fff6e10e347030be52c1777a5` 2, `api repos/:repo/compare/main...9bdb71727d40183157860bea35be5d1724b75f78` 2, `api repos/:repo/compare/main...b3907518917b4a0731544f2b7c6631958285dad9` 2, `api repos/:repo/compare/main...d34c0ec59c680ba32ed441d6a03ac596903002cc` 2, `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/1ed09469a9afb743bffdb682fd110d0082a2486b/check-runs` 1, `api repos/:repo/commits/2b2b343c0e51b4d4f469184217e36a4a6d42c7c2/check-runs` 1, `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` 1, `api repos/:repo/commits/3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` 1, `api repos/:repo/commits/494e0b0d8941f4d33f38380587ae98dd79b61f34/check-runs` 1, `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` 1, `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` 1, `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` 1, `api repos/:repo/commits/5364b6d9ce144bad3d99a34a4d6deae44d261af9/check-runs` 1, `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` 1, `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` 1, `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` 1, `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` 1, `api repos/:repo/commits/78801e45b53117ff091311f83b549d0ea7b04fa2/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/9b8c5ee6f184e65bd0ed2cebe41f456d983b5545/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a73f032d93b8199398328196df309ef44f252784/check-runs` 1, `api repos/:repo/commits/a7eeab8ebd3830e5a3a7ca44025afbc78e028139/check-runs` 1, `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` 1, `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` 1, `api repos/:repo/commits/c3a5195f7b34bca357ddf371bb98b4b4f453f583/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` 1, `api repos/:repo/commits/db8a7698d6c52ea4bc5d83228b19b74ebeb0a883/check-runs` 1, `api repos/:repo/commits/decbde6a4d587e92e8e60f570f200fedc2934669/check-runs` 1, `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...4af3941fafbebd5db62a23d919634ddda7455894` 1, `api repos/:repo/compare/atomaton/issue-543...2b2b343c0e51b4d4f469184217e36a4a6d42c7c2` 1, `api repos/:repo/compare/atomaton/issue-543...494e0b0d8941f4d33f38380587ae98dd79b61f34` 1, `api repos/:repo/compare/atomaton/issue-543...c3a5195f7b34bca357ddf371bb98b4b4f453f583` 1, `api repos/:repo/compare/atomaton/issue-543...decbde6a4d587e92e8e60f570f200fedc2934669` 1, `api repos/:repo/compare/main...040b8f560bb85a6b4f5f069e7677f404cea7250a` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...1ed09469a9afb743bffdb682fd110d0082a2486b` 1, `api repos/:repo/compare/main...37166af51b875363cfe678b7b29179c135ea71fa` 1, `api repos/:repo/compare/main...3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6` 1, `api repos/:repo/compare/main...4a4b400cc9cede40a72a6b95993951930220c5ca` 1, `api repos/:repo/compare/main...50bf354e2f99b9ababa88659b6c747e2f6361513` 1, `api repos/:repo/compare/main...5364b6d9ce144bad3d99a34a4d6deae44d261af9` 1, `api repos/:repo/compare/main...5629677218ce7531355b0ebf86d397a9e5e9be83` 1, `api repos/:repo/compare/main...5bd062dcd027895a2d772ca84c1d128289181355` 1, `api repos/:repo/compare/main...679af2eec6162df67e3151f3ae33f01fa1752286` 1, `api repos/:repo/compare/main...6a30a33a4eba67530b4d2c568b49961682c46928` 1, `api repos/:repo/compare/main...78801e45b53117ff091311f83b549d0ea7b04fa2` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8969f116d1143a0a30576d462243b03fc9442647` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...9b8c5ee6f184e65bd0ed2cebe41f456d983b5545` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...a73f032d93b8199398328196df309ef44f252784` 1, `api repos/:repo/compare/main...a7eeab8ebd3830e5a3a7ca44025afbc78e028139` 1, `api repos/:repo/compare/main...b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf` 1, `api repos/:repo/compare/main...bbca84cd72bce038a0be4955e3af5eac3fb5c50e` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...d4e1b3855304204b6672b13d98be78745e452b5f` 1, `api repos/:repo/compare/main...db8a7698d6c52ea4bc5d83228b19b74ebeb0a883` 1, `api repos/:repo/compare/main...e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `run list` 1 |
| `atomaton-github-mcp/commit_and_push` | 66 | 688 | 10.4 | `api repos/:repo/issues/:n/comments` 150, `api graphql` 145, `api repos/:repo/issues/:n` 144, `pr list` 66, `api repos/:repo/pulls/:n/files` 39, `run list` 39, `workflow run` 39, `api repos/:repo/collaborators/yuma-seno/permission` 19, `api repos/:repo/actions/runs/:n/jobs` 9, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 7, `api repos/:repo/pulls` 7, `api repos/:repo/git/matching-refs/heads/atomaton/issue-550` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-566` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-568` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-569` 1, `api repos/:repo/git/refs` 1 |
| `atomaton-github-mcp/get_issue_comments` | 163 | 637 | 3.9 | `api graphql` 474, `issue view` 163 |
| `atomaton-github-mcp/merge_pr` | 23 | 581 | 25.3 | `api repos/:repo/issues/:n/comments` 151, `api graphql` 123, `api repos/:repo/issues/:n` 91, `workflow run` 26, `pr view` 20, `api repos/:repo/actions/runs` 18, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 18, `api repos/:repo/pulls/:n/files` 18, `api repos/:repo/pulls` 13, `pr merge` 13, `api repos/:repo/rules/branches/main` 12, `api repos/:repo/collaborators/yuma-seno/permission` 10, `workflow view` 8, `api repos/:repo/rules/branches/atomaton/issue-543` 5, `issue comment` 5, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/318f8230ab406a9e514be0036e7e5721171ce2fa/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/414e14da4b681168c159f09d21ddbbb836ab29a9/check-runs` 1, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 1, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a37026d098035b7b85844867bbda66e070788be8/check-runs` 1, `api repos/:repo/commits/ac66932d21d93d9d2f2d38ad904b95a7724312b0/check-runs` 1, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/commits/f4e14dc4ea2b85164713145d592910bb08fc1751/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 1, `api repos/:repo/compare/atomaton/issue-543...318f8230ab406a9e514be0036e7e5721171ce2fa` 1, `api repos/:repo/compare/atomaton/issue-543...414e14da4b681168c159f09d21ddbbb836ab29a9` 1, `api repos/:repo/compare/atomaton/issue-543...a37026d098035b7b85844867bbda66e070788be8` 1, `api repos/:repo/compare/atomaton/issue-543...ac66932d21d93d9d2f2d38ad904b95a7724312b0` 1, `api repos/:repo/compare/atomaton/issue-543...f4e14dc4ea2b85164713145d592910bb08fc1751` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 1, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/refs/heads/atomaton/issue-569` 1, `api repos/:repo/rules/branches/atomaton/issue-509` 1 |
| `atomaton-github-mcp/request_close_issue` | 17 | 485 | 28.5 | `api graphql` 193, `api repos/:repo/issues/:n/comments` 149, `api repos/:repo/issues/:n` 50, `issue comment` 23, `issue view` 17, `run list` 16, `issue close` 9, `api repos/:repo/collaborators/yuma-seno/permission` 6, `workflow run` 5, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 2, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-564` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-565` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-566` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-567` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-569` 1 |
| `atomaton-github-mcp/create_pr` | 26 | 441 | 17.0 | `api repos/:repo/issues/:n/comments` 103, `api graphql` 85, `api repos/:repo/issues/:n` 61, `api repos/:repo/issues/comments/:n` 25, `api repos/:repo/collaborators` 24, `api repos/:repo/pulls/:n/files` 24, `issue comment` 24, `pr create` 24, `run list` 24, `workflow run` 24, `api repos/:repo/actions/runs/:n/jobs` 9, `api repos/:repo/pulls` 7, `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` 6, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1 |
| `atomaton-search-mcp/search_issues` | 23 | 267 | 11.6 | `api repos/:repo/issues/:n/comments` 135, `api repos/:repo/issues` 52, `api repos/:repo/issues/comments` 35, `api repos/:repo/issues/:n` 19, `api graphql` 15, `api repos/:repo/collaborators/yuma-seno/permission` 6, `api rate_limit` 5 |
| `atomaton-github-mcp/update_pr` | 31 | 263 | 8.5 | `api repos/:repo/issues/:n` 76, `api repos/:repo/issues/:n/comments` 64, `api graphql` 33, `api repos/:repo/collaborators` 30, `pr edit` 30, `pr view` 30 |
| `atomaton-github-mcp/get_job_log` | 258 | 258 | 1.0 | `api repos/:repo/actions/jobs/:n/logs` 258 |
| `atomaton-github-mcp/get_issue` | 60 | 244 | 4.1 | `api graphql` 184, `issue view` 60 |
| `atomaton-github-mcp/get_workflow_run` | 70 | 140 | 2.0 | `api repos/:repo/actions/runs/:n` 70, `api repos/:repo/actions/runs/:n/jobs` 70 |
| `atomaton-mcp-server/launch_sub_agent` | 7 | 115 | 16.4 | `api graphql` 26, `api repos/:repo/issues/:n/comments` 22, `api repos/:repo/issues/:n` 20, `issue comment` 11, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 10, `api repos/:repo/collaborators/yuma-seno/permission` 6, `workflow run` 6, `api repos/:repo/git/ref/heads/atomaton/issue-543` 5, `workflow view` 5, `api repos/:repo/git/ref/heads/atomaton/issue-509` 2, `issue edit` 1, `label create` 1 |
| `atomaton-github-mcp/get_pr` | 95 | 95 | 1.0 | `pr view` 95 |
| `atomaton-github-mcp/create_sub_issue` | 8 | 94 | 11.8 | `api graphql` 31, `api repos/:repo/issues/:n` 15, `api repos/:repo/issues/:n/comments` 15, `api repos/:repo/collaborators` 8, `issue create` 8, `issue list` 8, `label create` 8, `api repos/:repo/collaborators/yuma-seno/permission` 1 |
| `atomaton-github-public-mcp/read_public_thread` | 43 | 91 | 2.1 | `api repos/:repo/issues/:n` 43, `api repos/:repo/issues/:n/comments` 43, `api repos/:repo/pulls/:n/reviews` 5 |
| `atomaton-github-mcp/merge_base_into_branch` | 17 | 83 | 4.9 | `pr view` 14, `pr list` 12, `api repos/:repo/issues/:n/comments` 11, `api repos/:repo/pulls/:n/files` 10, `run list` 10, `workflow run` 10, `api graphql` 7, `api repos/:repo/actions/runs/:n/jobs` 7, `api repos/:repo/collaborators/yuma-seno/permission` 1, `api repos/:repo/issues/:n` 1 |
| `atomaton-github-mcp/get_pr_diff` | 69 | 69 | 1.0 | `api repos/:repo/pulls/:n` 69 |
| `atomaton-github-mcp/edit_sub_issue_body` | 3 | 56 | 18.7 | `api graphql` 18, `api repos/:repo/issues/:n` 15, `api repos/:repo/issues/:n/comments` 15, `api repos/:repo/collaborators` 3, `issue edit` 3, `api repos/:repo/collaborators/yuma-seno/permission` 2 |
| `atomaton-github-public-mcp/search_public_issues` | 26 | 52 | 2.0 | `api rate_limit` 26, `api search/issues` 26 |
| `atomaton-github-mcp/create_root_issue` | 3 | 45 | 15.0 | `api repos/:repo/issues/:n/comments` 15, `api graphql` 9, `api repos/:repo/issues/:n` 6, `issue list` 6, `api repos/:repo/collaborators` 3, `issue create` 3, `workflow run` 3 |
| `atomaton-github-mcp/get_pr_reviews` | 40 | 40 | 1.0 | `pr view` 40 |
| `atomaton-github-mcp/list_workflow_runs` | 34 | 34 | 1.0 | `api repos/:repo/actions/runs` 24, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 10 |
| `atomaton-github-mcp/get_branch` | 31 | 31 | 1.0 | `api repos/:repo/branches/atomaton/issue-565` 7, `api repos/:repo/branches/atomaton/issue-514` 5, `api repos/:repo/branches/atomaton/issue-543` 4, `api repos/:repo/branches/main` 4, `api repos/:repo/branches/atomaton/issue-550` 3, `api repos/:repo/branches/atomaton/issue-568` 2, `api repos/:repo/branches/atomaton/issue-509` 1, `api repos/:repo/branches/atomaton/issue-511` 1, `api repos/:repo/branches/atomaton/issue-529` 1, `api repos/:repo/branches/atomaton/issue-530` 1, `api repos/:repo/branches/atomaton/issue-566` 1, `api repos/:repo/branches/business-docs` 1 |
| `atomaton-github-mcp/list_pr_review_comments` | 20 | 20 | 1.0 | `api repos/:repo/pulls/:n/comments` 20 |
| `atomaton-github-mcp/get_check_runs` | 18 | 18 | 1.0 | `api repos/:repo/commits/49df04e88606aa4c1589cd7c0721f42efa253771/check-runs` 2, `api repos/:repo/commits/atomaton/issue-514/check-runs` 2, `api repos/:repo/commits/atomaton/issue-566/check-runs` 2, `api repos/:repo/commits/37166af51b875363cfe678b7b29179c135ea71fa/check-runs` 1, `api repos/:repo/commits/7fbbf76cb5c11efd514e83a6f17dca9d33a35ec6/check-runs` 1, `api repos/:repo/commits/abfed79/check-runs` 1, `api repos/:repo/commits/atomaton/issue-509/check-runs` 1, `api repos/:repo/commits/atomaton/issue-510/check-runs` 1, `api repos/:repo/commits/atomaton/issue-511/check-runs` 1, `api repos/:repo/commits/atomaton/issue-543/check-runs` 1, `api repos/:repo/commits/atomaton/issue-568/check-runs` 1, `api repos/:repo/commits/atomaton/update-v0.45.48/check-runs` 1, `api repos/:repo/commits/b1fd1ff43f2373e064463039c677963b4e95f84c/check-runs` 1, `api repos/:repo/commits/c11b1285cd9b55eb73f2cef0a97380bbdc06fa5f/check-runs` 1, `api repos/:repo/commits/fbdbcee89b790a3683a574d20505769d70099f4a/check-runs` 1 |
| `atomaton-github-mcp/list_prs` | 12 | 17 | 1.4 | `pr list` 12, `api graphql` 5 |
| `atomaton-attachments-mcp/publish_draft` | 13 | 11 | 0.8 | `api repos/:repo/issues/:n` 4, `api graphql` 3, `api repos/:repo/issues/:n/comments` 3, `api repos/:repo/collaborators/yuma-seno/permission` 1 |
| `atomaton-github-mcp/open_base_edit_pr` | 1 | 11 | 11.0 | `api repos/:repo/issues/:n/comments` 3, `api repos/:repo/issues/:n` 2, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/comments/:n` 1, `api repos/:repo/pulls/:n/files` 1, `pr create` 1, `run list` 1, `workflow run` 1 |
| `atomaton-github-mcp/search_remote_code` | 1 | 5 | 5.0 | `api rate_limit` 3, `search code` 2 |
| `atomaton-github-mcp/list_issues` | 1 | 1 | 1.0 | `issue list` 1 |
| `atomaton-files-mcp/read` | 1844 | 0 | 0.0 |  |
| `atomaton-shell-mcp/bash@untrusted` | 1267 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep` | 514 | 0 | 0.0 |  |
| `atomaton-files-mcp/read@untrusted` | 380 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep@untrusted` | 254 | 0 | 0.0 |  |
| `atomaton-web-mcp/fetch` | 84 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit` | 81 | 0 | 0.0 |  |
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
| **Atomaton Runner** | (all) | 1217 |
| Atomaton Runner | `api repos/:repo/issues/:n/comments` | 411 |
| Atomaton Runner | `api graphql` | 190 |
| Atomaton Runner | `api repos/:repo/issues/:n` | 180 |
| Atomaton Runner | `run list` | 83 |
| Atomaton Runner | `pr view` | 57 |
| Atomaton Runner | `api repos/:repo/pulls/:n/files` | 26 |
| Atomaton Runner | `api repos/:repo/actions/runs` | 21 |
| Atomaton Runner | `api repos/:repo/rules/branches/atomaton/issue-543` | 21 |
| Atomaton Runner | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 19 |
| Atomaton Runner | `api repos/:repo/pulls/:n` | 17 |
| Atomaton Runner | `api repos/:repo/collaborators/yuma-seno/permission` | 16 |
| Atomaton Runner | `api rate_limit` | 12 |
| Atomaton Runner | `api repos/:repo/commits/49df04e88606aa4c1589cd7c0721f42efa253771/check-runs` | 12 |
| Atomaton Runner | `api repos/:repo/issues/comments/:n` | 11 |
| Atomaton Runner | `workflow run` | 11 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n` | 10 |
| Atomaton Runner | `api repos/:repo/commits/d906d5e07a71b43bd43c86fbb99be8567d1f5e3d/check-runs` | 10 |
| Atomaton Runner | `api repos/:repo/rules/branches/main` | 10 |
| Atomaton Runner | `api repos/:repo/collaborators` | 9 |
| Atomaton Runner | `api repos/:repo/commits/491ba2ad8eeee4230b92c91d73ff9180d5cb180a/check-runs` | 9 |
| Atomaton Runner | `pr list` | 9 |
| Atomaton Runner | `issue view` | 8 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n/jobs` | 7 |
| Atomaton Runner | `api repos/:repo/compare/atomaton/issue-543...49df04e88606aa4c1589cd7c0721f42efa253771` | 7 |
| Atomaton Runner | `api repos/:repo/compare/atomaton/issue-543...d906d5e07a71b43bd43c86fbb99be8567d1f5e3d` | 6 |
| Atomaton Runner | `api repos/:repo/compare/main...491ba2ad8eeee4230b92c91d73ff9180d5cb180a` | 6 |
| Atomaton Runner | `api repos/:repo/pulls/:n/comments` | 6 |
| Atomaton Runner | `api repos/:repo/pulls/:n/reviews` | 6 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/01-flow.png` | 3 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/02-decide.png` | 3 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/03-yours.png` | 3 |
| Atomaton Runner | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/04-changes.png` | 3 |
| Atomaton Runner | `pr edit` | 3 |
| Atomaton Runner | `api repos/:repo/branches/atomaton/issue-568` | 2 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels` | 2 |
| Atomaton Runner | `label create` | 2 |
| Atomaton Runner | `api repos/:repo/actions/jobs/:n/logs` | 1 |
| Atomaton Runner | `api repos/:repo/commits/atomaton/issue-568/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/commits/c99d530faea9b7cf26b2cfac9215a9d376439d02/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/commits/f9511b0f6af38ce6044ebb47fc9d0d1d13a99fc5/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/issues` | 1 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |
| **Atomaton Patrol** | (all) | 231 |
| Atomaton Patrol | `api graphql` | 65 |
| Atomaton Patrol | `api repos/:repo/issues/:n/comments` | 60 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 51 |
| Atomaton Patrol | `api repos/:repo/actions/runs/:n` | 13 |
| Atomaton Patrol | `api rate_limit` | 11 |
| Atomaton Patrol | `api repos/:repo/issues/:n` | 9 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 4 |
| Atomaton Patrol | `api repos/:repo/issues` | 4 |
| Atomaton Patrol | `run list` | 4 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 2 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 2 |
| Atomaton Patrol | `issue list` | 2 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 1 |
| Atomaton Patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/d906d5e07a71b43bd43c86fbb99be8567d1f5e3d/check-runs` | 1 |
| Atomaton Patrol | `pr view` | 1 |
| **Atomaton Validate PR** | (all) | 167 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/comments` | 23 |
| Atomaton Validate PR | `pr view` | 23 |
| Atomaton Validate PR | `release download` | 23 |
| Atomaton Validate PR | `run list` | 12 |
| Atomaton Validate PR | `api repos/:repo/issues/:n` | 9 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n` | 6 |
| Atomaton Validate PR | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 6 |
| Atomaton Validate PR | `workflow run` | 6 |
| Atomaton Validate PR | `api repos/:repo/check-runs` | 5 |
| Atomaton Validate PR | `api repos/:repo/compare/16805f2d0acd0babe18f4d07d1082afd5b47a445...491ba2ad8eeee4230b92c91d73ff9180d5cb180a` | 5 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/atomaton/issue-543` | 5 |
| Atomaton Validate PR | `workflow view` | 5 |
| Atomaton Validate PR | `api repos/:repo/check-runs/:n` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/491ba2ad8eeee4230b92c91d73ff9180d5cb180a/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/49df04e88606aa4c1589cd7c0721f42efa253771/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/d906d5e07a71b43bd43c86fbb99be8567d1f5e3d/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/f9511b0f6af38ce6044ebb47fc9d0d1d13a99fc5/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/compare/16805f2d0acd0babe18f4d07d1082afd5b47a445...f9511b0f6af38ce6044ebb47fc9d0d1d13a99fc5` | 4 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/main` | 4 |
| Atomaton Validate PR | `issue list` | 4 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n/jobs` | 3 |
| Atomaton Validate PR | `api repos/:repo/commits/75a2e3a26ad43227865d1a3021b342a5265253e7/check-runs` | 2 |
| Atomaton Validate PR | `api repos/:repo/commits/f9511b0f6af38ce6044ebb47fc9d0d1d13a99fc5/statuses` | 1 |
| Atomaton Validate PR | `api repos/:repo/compare/80ecd8c79cdc66a5c1724e105870929e42860934...75a2e3a26ad43227865d1a3021b342a5265253e7` | 1 |
| **Atomaton Check** | (all) | 57 |
| Atomaton Check | `api repos/:repo/issues/:n` | 12 |
| Atomaton Check | `api repos/:repo/issues/:n/comments` | 12 |
| Atomaton Check | `api graphql` | 6 |
| Atomaton Check | `api repos/:repo/commits/:sha/branches-where-head` | 4 |
| Atomaton Check | `api repos/:repo/pulls/:n/files` | 4 |
| Atomaton Check | `pr view` | 4 |
| Atomaton Check | `run list` | 4 |
| Atomaton Check | `workflow run` | 4 |
| Atomaton Check | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |
| Atomaton Check | `api repos/:repo/actions/runs/:n/jobs` | 1 |
| Atomaton Check | `api repos/:repo/commits/491ba2ad8eeee4230b92c91d73ff9180d5cb180a/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/49df04e88606aa4c1589cd7c0721f42efa253771/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/d906d5e07a71b43bd43c86fbb99be8567d1f5e3d/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/f9511b0f6af38ce6044ebb47fc9d0d1d13a99fc5/check-runs` | 1 |
| **Atomaton Update** | (all) | 21 |
| Atomaton Update | `api repos/:repo/issues/:n/comments` | 3 |
| Atomaton Update | `pr list` | 3 |
| Atomaton Update | `api repos/:repo/issues/:n` | 2 |
| Atomaton Update | `release download` | 2 |
| Atomaton Update | `api rate_limit` | 1 |
| Atomaton Update | `api repos/:repo` | 1 |
| Atomaton Update | `api repos/:repo/contents/.github/workflows/atomaton-pr-entry.yml` | 1 |
| Atomaton Update | `api repos/:repo/pulls/:n/files` | 1 |
| Atomaton Update | `api repos/:repo/releases/latest` | 1 |
| Atomaton Update | `issue comment` | 1 |
| Atomaton Update | `issue list` | 1 |
| Atomaton Update | `pr create` | 1 |
| Atomaton Update | `pr view` | 1 |
| Atomaton Update | `run list` | 1 |
| Atomaton Update | `workflow run` | 1 |
| **Atomaton PR Closed** | (all) | 16 |
| Atomaton PR Closed | `api repos/:repo/issues/:n` | 6 |
| Atomaton PR Closed | `api repos/:repo/issues/:n/comments` | 4 |
| Atomaton PR Closed | `pr view` | 2 |
| Atomaton PR Closed | `api repos/:repo/commits/491ba2ad8eeee4230b92c91d73ff9180d5cb180a/check-runs` | 1 |
| Atomaton PR Closed | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |
| Atomaton PR Closed | `api repos/:repo/pulls/:n` | 1 |
| Atomaton PR Closed | `api repos/:repo/rules/branches/main` | 1 |
| **Atomaton New Release** | (all) | 4 |
| Atomaton New Release | `api rate_limit` | 1 |
| Atomaton New Release | `api repos/:repo/releases/latest` | 1 |
| Atomaton New Release | `pr list` | 1 |
| Atomaton New Release | `workflow run` | 1 |
| **Atomaton Deploy** | (all) | 3 |
| Atomaton Deploy | `api repos/:repo/compare/16805f2d0acd0babe18f4d07d1082afd5b47a445...4a731ce23f393c4efbe02eeb69e2baa2a60b9d69` | 1 |
| Atomaton Deploy | `api repos/:repo/git/matching-refs/tags` | 1 |
| Atomaton Deploy | `api repos/:repo/rules/branches/main` | 1 |
| **Atomaton Deploy Entry** | (all) | 1 |
| Atomaton Deploy Entry | `workflow run` | 1 |

Total: 1717 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2026-12-31 12:00 | 23 | 1922 | 433 | Atomaton Check: 91, Atomaton Patrol: 310, Atomaton Validate PR: 174, Atomaton New Release: 2, Atomaton Runner: 1345 |
| 2026-12-31 13:00 | 3 | 220 | 68 | Atomaton Patrol: 218, Atomaton New Release: 2 |
| 2026-12-31 14:00 | 6 | 587 | 145 | Atomaton Patrol: 187, Atomaton Manual Comment: 226, Atomaton Runner: 172, Atomaton New Release: 2 |
| 2026-12-31 15:00 | 12 | 915 | 235 | Atomaton Manual Comment: 161, Atomaton Patrol: 274, Atomaton Validate PR: 86, Atomaton Check: 37, Atomaton Runner: 355, Atomaton New Release: 2 |
| 2026-12-31 16:00 | 11 | 1043 | 230 | Atomaton Patrol: 347, Atomaton Validate PR: 66, Atomaton Check: 36, Atomaton New Release: 2, Atomaton Runner: 592 |
| 2026-12-31 17:00 | 23 | 1080 | 234 | Atomaton Patrol: 231, Atomaton Validate PR: 140, Atomaton PR Closed: 16, Atomaton Deploy Entry: 1, Atomaton Deploy: 3, Atomaton Check: 39, Atomaton Runner: 625, Atomaton New Release: 4, Atomaton Update: 21 |

### Quotas by hour

Lowest `remaining` / `limit` GitHub returned in the hour. Jobs read it now and then, not after every call, so the real low can be lower. `unknown`: not read in that hour. A quota is shared by everything that uses its token, so figures of two repositories are not to be added.

| hour (UTC) | github.token core | github.token graphql | github.token search | github.token code_search | ATOMATON_UPDATE_TOKEN core | ATOMATON_UPDATE_TOKEN graphql |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-31 12:00 | 4651 / 5000 | 4690 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 13:00 | 4974 / 5000 | 4851 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 14:00 | 4930 / 5000 | 4930 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 15:00 | 4899 / 5000 | 4926 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 16:00 | 4864 / 5000 | 4943 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-31 17:00 | 4765 / 5000 | 4841 / 5000 | 30 / 30 | 10 / 10 | 4979 / 5000 | 4945 / 5000 |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
| **53005857032#1** |  |  | 21 | 1 |  |  |
| 53005857032 | Atomaton Update / update | `api repos/:repo/issues/:n/comments` | 3 |  |  |  |
| 53005857032 | Atomaton Update / update | `pr list` | 3 |  |  |  |
| 53005857032 | Atomaton Update / update | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53005857032 | Atomaton Update / update | `release download` | 2 |  |  |  |
| 53005857032 | Atomaton Update / update | `api rate_limit` | 1 |  |  |  |
| 53005857032 | Atomaton Update / update | `api repos/:repo` | 1 |  |  |  |
| 53005857032 | Atomaton Update / update | `api repos/:repo/contents/.github/workflows/atomaton-pr-entry.yml` | 1 |  |  |  |
| 53005857032 | Atomaton Update / update | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 53005857032 | Atomaton Update / update | `api repos/:repo/releases/latest` | 1 |  |  |  |
| 53005857032 | Atomaton Update / update | `issue comment` | 1 |  |  |  |
| 53005857032 | Atomaton Update / update | `issue list` | 1 |  |  |  |
| 53005857032 | Atomaton Update / update | `pr create` | 1 |  |  |  |
| 53005857032 | Atomaton Update / update | `pr view` | 1 |  |  |  |
| 53005857032 | Atomaton Update / update | `run list` | 1 |  |  |  |
| 53005857032 | Atomaton Update / update | `workflow run` | 1 |  |  |  |
| **53005920128#1** |  |  | 18 | 1 |  |  |
| 53005920128 | Atomaton Validate PR / machinery | `release download` | 2 |  |  |  |
| 53005920128 | Atomaton Validate PR / machinery | `api repos/:repo/compare/16805f2d0acd0babe18f4d07d1082afd5b47a445...f9511b0f6af38ce6044ebb47fc9d0d1d13a99fc5` | 1 |  |  |  |
| 53005920128 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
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
| **53006122804#1** |  |  | 11 | 1 |  |  |
| 53006122804 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 53006122804 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53006122804 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 53006122804 | Atomaton Check / signal-validation | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53006122804 | Atomaton Check / signal-validation | `api repos/:repo/commits/f9511b0f6af38ce6044ebb47fc9d0d1d13a99fc5/check-runs` | 1 |  |  |  |
| 53006122804 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 53006122804 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 53006122804 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 53006122804 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **53006623455#1** |  |  | 32 | 7 |  |  |
| 53006623455 | Atomaton Validate PR / machinery | `release download` | 2 |  |  |  |
| 53006623455 | Atomaton Validate PR / machinery | `api repos/:repo/compare/16805f2d0acd0babe18f4d07d1082afd5b47a445...f9511b0f6af38ce6044ebb47fc9d0d1d13a99fc5` | 1 |  |  |  |
| 53006623455 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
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
| **53007362039#1** |  |  | 18 | 1 |  |  |
| 53007362039 | Atomaton Validate PR / machinery | `release download` | 2 |  |  |  |
| 53007362039 | Atomaton Validate PR / machinery | `api repos/:repo/compare/16805f2d0acd0babe18f4d07d1082afd5b47a445...491ba2ad8eeee4230b92c91d73ff9180d5cb180a` | 1 |  |  |  |
| 53007362039 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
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
| **53007395336#1** |  |  | 8 | 1 |  |  |
| 53007395336 | Atomaton Validate PR / validate | `api repos/:repo/commits/49df04e88606aa4c1589cd7c0721f42efa253771/check-runs` | 2 |  |  |  |
| 53007395336 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53007395336 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 53007395336 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| 53007395336 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 53007395336 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 53007395336 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **53007524882#1** |  |  | 18 | 0 |  |  |
| 53007524882 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 53007524882 | Atomaton Check / atomaton-check | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53007524882 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n` | 4 |  |  |  |
| 53007524882 | Atomaton Check / signal-validation | `api graphql` | 3 |  |  |  |
| 53007524882 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n/comments` | 3 |  |  |  |
| 53007524882 | Atomaton Check / signal-validation | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 53007524882 | Atomaton Check / signal-validation | `api repos/:repo/commits/49df04e88606aa4c1589cd7c0721f42efa253771/check-runs` | 1 |  |  |  |
| 53007524882 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 53007524882 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 53007524882 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 53007524882 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **53003878353#1** |  |  | 215 | 38 | -13 | 67 |
| 53003878353 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 80 |  |  |  |
| 53003878353 | Atomaton Runner / run | `api graphql` | 36 |  |  |  |
| 53003878353 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 35 |  |  |  |
| 53003878353 | Atomaton Runner / run | `run list` | 14 |  |  |  |
| 53003878353 | Atomaton Runner / run | `pr view` | 9 |  |  |  |
| 53003878353 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 4 |  |  |  |
| 53003878353 | Atomaton Runner / run | `api repos/:repo/rules/branches/atomaton/issue-543` | 4 |  |  |  |
| 53003878353 | Atomaton Runner / run | `api repos/:repo/commits/49df04e88606aa4c1589cd7c0721f42efa253771/check-runs` | 3 |  |  |  |
| 53003878353 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 3 |  |  |  |
| 53003878353 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 53003878353 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 2 |  |  |  |
| 53003878353 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 2 |  |  |  |
| 53003878353 | Atomaton Runner / run | `api repos/:repo/collaborators` | 2 |  |  |  |
| 53003878353 | Atomaton Runner / run | `api repos/:repo/compare/atomaton/issue-543...49df04e88606aa4c1589cd7c0721f42efa253771` | 2 |  |  |  |
| 53003878353 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 53003878353 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 53003878353 | Atomaton Runner / run | `pr list` | 2 |  |  |  |
| 53003878353 | Atomaton Runner / run | `workflow run` | 2 |  |  |  |
| 53003878353 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/01-flow.png` | 1 |  |  |  |
| 53003878353 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/02-decide.png` | 1 |  |  |  |
| 53003878353 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/03-yours.png` | 1 |  |  |  |
| 53003878353 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/04-changes.png` | 1 |  |  |  |
| 53003878353 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 53003878353 | Atomaton Runner / run | `api repos/:repo/commits/d906d5e07a71b43bd43c86fbb99be8567d1f5e3d/check-runs` | 1 |  |  |  |
| 53003878353 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 53003878353 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 53003878353 | Atomaton Runner / run | `pr edit` | 1 |  |  |  |
| **53006924592#1** |  |  | 124 | 33 | 63 | 31 |
| 53006924592 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 33 |  |  |  |
| 53006924592 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 26 |  |  |  |
| 53006924592 | Atomaton Runner / run | `run list` | 16 |  |  |  |
| 53006924592 | Atomaton Runner / run | `pr view` | 8 |  |  |  |
| 53006924592 | Atomaton Runner / run | `api graphql` | 5 |  |  |  |
| 53006924592 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 4 |  |  |  |
| 53006924592 | Atomaton Runner / run | `api repos/:repo/rules/branches/main` | 4 |  |  |  |
| 53006924592 | Atomaton Runner / run | `api repos/:repo/commits/491ba2ad8eeee4230b92c91d73ff9180d5cb180a/check-runs` | 3 |  |  |  |
| 53006924592 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 53006924592 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 2 |  |  |  |
| 53006924592 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 2 |  |  |  |
| 53006924592 | Atomaton Runner / run | `api repos/:repo/collaborators` | 2 |  |  |  |
| 53006924592 | Atomaton Runner / run | `api repos/:repo/compare/main...491ba2ad8eeee4230b92c91d73ff9180d5cb180a` | 2 |  |  |  |
| 53006924592 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 53006924592 | Atomaton Runner / run | `workflow run` | 2 |  |  |  |
| 53006924592 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 53006924592 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53006924592 | Atomaton Runner / run | `api repos/:repo/commits/f9511b0f6af38ce6044ebb47fc9d0d1d13a99fc5/check-runs` | 1 |  |  |  |
| 53006924592 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 53006924592 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 53006924592 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 53006924592 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 53006924592 | Atomaton Runner / run | `issue view` | 1 |  |  |  |
| 53006924592 | Atomaton Runner / run | `label create` | 1 |  |  |  |
| 53006924592 | Atomaton Runner / run | `pr edit` | 1 |  |  |  |
| 53006924592 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| **53007574875#1** |  |  | 10 | 1 |  |  |
| 53007574875 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 53007574875 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53007574875 | Atomaton Check / signal-validation | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 53007574875 | Atomaton Check / signal-validation | `api repos/:repo/commits/491ba2ad8eeee4230b92c91d73ff9180d5cb180a/check-runs` | 1 |  |  |  |
| 53007574875 | Atomaton Check / signal-validation | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 53007574875 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| 53007574875 | Atomaton Check / signal-validation | `run list` | 1 |  |  |  |
| 53007574875 | Atomaton Check / signal-validation | `workflow run` | 1 |  |  |  |
| **53007859031#1** |  |  | 30 | 6 |  |  |
| 53007859031 | Atomaton Validate PR / machinery | `release download` | 2 |  |  |  |
| 53007859031 | Atomaton Validate PR / machinery | `api repos/:repo/compare/16805f2d0acd0babe18f4d07d1082afd5b47a445...491ba2ad8eeee4230b92c91d73ff9180d5cb180a` | 1 |  |  |  |
| 53007859031 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 53007859031 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 6 |  |  |  |
| 53007859031 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 53007859031 | Atomaton Validate PR / validate | `pr view` | 3 |  |  |  |
| 53007859031 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 53007859031 | Atomaton Validate PR / validate | `api repos/:repo/commits/491ba2ad8eeee4230b92c91d73ff9180d5cb180a/check-runs` | 2 |  |  |  |
| 53007859031 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53007859031 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 53007859031 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53007859031 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53007859031 | Atomaton Validate PR / validate | `api repos/:repo/compare/16805f2d0acd0babe18f4d07d1082afd5b47a445...491ba2ad8eeee4230b92c91d73ff9180d5cb180a` | 1 |  |  |  |
| 53007859031 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53007859031 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| **53007999336#1** |  |  | 4 | 0 |  |  |
| 53007999336 | Atomaton Validate PR / machinery | `release download` | 2 |  |  |  |
| 53007999336 | Atomaton Validate PR / machinery | `api repos/:repo/compare/16805f2d0acd0babe18f4d07d1082afd5b47a445...491ba2ad8eeee4230b92c91d73ff9180d5cb180a` | 1 |  |  |  |
| 53007999336 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| **53008059689#1** |  |  | 19 | 4 |  |  |
| 53008059689 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 4 |  |  |  |
| 53008059689 | Atomaton Validate PR / validate | `run list` | 4 |  |  |  |
| 53008059689 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 53008059689 | Atomaton Validate PR / validate | `api repos/:repo/commits/49df04e88606aa4c1589cd7c0721f42efa253771/check-runs` | 2 |  |  |  |
| 53008059689 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53008059689 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53008059689 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53008059689 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 53008059689 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| **53007580917#1** |  |  | 166 | 41 | 60 | 23 |
| 53007580917 | Atomaton Runner / run | `api graphql` | 33 |  |  |  |
| 53007580917 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 32 |  |  |  |
| 53007580917 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 22 |  |  |  |
| 53007580917 | Atomaton Runner / run | `run list` | 12 |  |  |  |
| 53007580917 | Atomaton Runner / run | `pr view` | 10 |  |  |  |
| 53007580917 | Atomaton Runner / run | `api repos/:repo/commits/49df04e88606aa4c1589cd7c0721f42efa253771/check-runs` | 9 |  |  |  |
| 53007580917 | Atomaton Runner / run | `api repos/:repo/rules/branches/atomaton/issue-543` | 7 |  |  |  |
| 53007580917 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 5 |  |  |  |
| 53007580917 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 5 |  |  |  |
| 53007580917 | Atomaton Runner / run | `api repos/:repo/compare/atomaton/issue-543...49df04e88606aa4c1589cd7c0721f42efa253771` | 5 |  |  |  |
| 53007580917 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 5 |  |  |  |
| 53007580917 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 3 |  |  |  |
| 53007580917 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 3 |  |  |  |
| 53007580917 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 53007580917 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 53007580917 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/01-flow.png` | 1 |  |  |  |
| 53007580917 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/02-decide.png` | 1 |  |  |  |
| 53007580917 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/03-yours.png` | 1 |  |  |  |
| 53007580917 | Atomaton Runner / run | `api https://raw.githubusercontent.com/yuma-seno/hisho/business-docs/pr/:n/04-changes.png` | 1 |  |  |  |
| 53007580917 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 53007580917 | Atomaton Runner / run | `api repos/:repo/branches/atomaton/issue-568` | 1 |  |  |  |
| 53007580917 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 53007580917 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 53007580917 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 53007580917 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 53007580917 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **53007589289#1** |  |  | 120 | 30 | 81 | 35 |
| 53007589289 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 31 |  |  |  |
| 53007589289 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 16 |  |  |  |
| 53007589289 | Atomaton Runner / run | `run list` | 14 |  |  |  |
| 53007589289 | Atomaton Runner / run | `pr view` | 11 |  |  |  |
| 53007589289 | Atomaton Runner / run | `api repos/:repo/commits/491ba2ad8eeee4230b92c91d73ff9180d5cb180a/check-runs` | 6 |  |  |  |
| 53007589289 | Atomaton Runner / run | `api repos/:repo/rules/branches/main` | 6 |  |  |  |
| 53007589289 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 5 |  |  |  |
| 53007589289 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 4 |  |  |  |
| 53007589289 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 4 |  |  |  |
| 53007589289 | Atomaton Runner / run | `api repos/:repo/compare/main...491ba2ad8eeee4230b92c91d73ff9180d5cb180a` | 4 |  |  |  |
| 53007589289 | Atomaton Runner / run | `api graphql` | 3 |  |  |  |
| 53007589289 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 3 |  |  |  |
| 53007589289 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 53007589289 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 53007589289 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 53007589289 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 53007589289 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 53007589289 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 53007589289 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 53007589289 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 53007589289 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 53007589289 | Atomaton Runner / run | `label create` | 1 |  |  |  |
| 53007589289 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **53009056975#1** |  |  | 1 | 0 |  |  |
| 53009056975 | Atomaton Deploy Entry / hand-off | `workflow run` | 1 |  |  |  |
| **53009056279#1** |  |  | 16 | 1 |  |  |
| 53009056279 | Atomaton PR Closed / freeze-guard | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53009056279 | Atomaton PR Closed / freeze-guard | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53009056279 | Atomaton PR Closed / stop-run | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 53009056279 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53009056279 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/commits/491ba2ad8eeee4230b92c91d73ff9180d5cb180a/check-runs` | 1 |  |  |  |
| 53009056279 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |  |  |  |
| 53009056279 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 53009056279 | Atomaton PR Closed / strip-turn-labels | `pr view` | 1 |  |  |  |
| 53009056279 | Atomaton PR Closed / reinvoke-origin-agent | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 53009056279 | Atomaton PR Closed / reinvoke-origin-agent | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 53009056279 | Atomaton PR Closed / reinvoke-origin-agent | `api repos/:repo/pulls/:n` | 1 |  |  |  |
| 53009056279 | Atomaton PR Closed / reinvoke-origin-agent | `pr view` | 1 |  |  |  |
| **53009077903#1** |  |  | 3 | 0 |  |  |
| 53009077903 | Atomaton Deploy / plan-deploy | `api repos/:repo/compare/16805f2d0acd0babe18f4d07d1082afd5b47a445...4a731ce23f393c4efbe02eeb69e2baa2a60b9d69` | 1 |  |  |  |
| 53009077903 | Atomaton Deploy / plan-deploy | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| 53009077903 | Atomaton Deploy / plan-deploy | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| **53009087056#1** |  |  | 74 | 0 | 52 | -145 |
| 53009087056 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 53009087056 | Atomaton Patrol / prune-rescue | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 53009087056 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 40 |  |  |  |
| 53009087056 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 53009087056 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 2 |  |  |  |
| 53009087056 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 53009087056 | Atomaton Patrol / dashboard | `api graphql` | 25 |  |  |  |
| 53009087056 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **53009257469#1** |  |  | 11 | 1 |  |  |
| 53009257469 | Atomaton Validate PR / validate | `api repos/:repo/commits/75a2e3a26ad43227865d1a3021b342a5265253e7/check-runs` | 2 |  |  |  |
| 53009257469 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 53009257469 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 53009257469 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 53009257469 | Atomaton Validate PR / validate | `api repos/:repo/compare/80ecd8c79cdc66a5c1724e105870929e42860934...75a2e3a26ad43227865d1a3021b342a5265253e7` | 1 |  |  |  |
| 53009257469 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/atomaton/issue-543` | 1 |  |  |  |
| 53009257469 | Atomaton Validate PR / validate | `release download` | 1 |  |  |  |
| 53009257469 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 53009257469 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
