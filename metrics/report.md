# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-26.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 525 | 0% | 26 | 3,705 | 3 | 5.3 |
| Last 30 days | 1,606 | 1.2% | 63 | 6,191 | 7 | 8.0 |
| Last year | 1,606 | 1.2% | 63 | 6,191 | 7 | 8.0 |
| All time | 1,606 | 1.2% | 63 | 6,191 | 7 | 8.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,587 |
| `failed` | 16 |
| `stopped` | 2 |
| `context_limit` | 1 |

## Last 7 days

146 sessions.

**Ran to an end without a report:** 38 of 146 sessions whose last run the core recorded as `completed` — 26%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**157,780,807 tokens** over 350 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**90.3% of that prompt was served from cache**, over the 347 of 350 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 126,007 | 934,362 | 3,814,774 | 20,816,851 | 157,780,807 |
| messages per session | 64 | 135 | 353 | 361 | 10,805 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 64 | 43.8% |
| `atomaton` | 41 | 28.1% |
| `engineer` | 34 | 23.3% |
| `architect` | 5 | 3.4% |
| `designer` | 2 | 1.4% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `read` | 1,055 | 27 | 4 | 2.6% |
| `bash` | 743 | 41 | 32 | 5.5% |
| `grep` | 538 | 26 | 0 | 4.8% |
| `edit` | 192 | 5 | 1 | 2.6% |
| `load_skill` | 160 | 3 | 0 | 1.9% |
| `get_job_log` | 156 | 1 | 0 | 0.6% |
| `check_merge_readiness` | 155 | 0 | 1 | 0% |
| `get_pr` | 91 | 0 | 0 | 0% |
| `get_issue_comments` | 80 | 0 | 0 | 0% |
| `commit_and_push` | 77 | 0 | 0 | 0% |
| `get_issue` | 68 | 1 | 0 | 1.5% |
| `get_pr_diff` | 66 | 0 | 0 | 0% |
| `create_pr` | 60 | 14 | 0 | 23.3% |
| `get_workflow_run` | 54 | 11 | 0 | 20.4% |
| `fetch` | 52 | 5 | 0 | 9.6% |
| `read_public_thread` | 42 | 0 | 0 | 0% |
| `list_workflow_runs` | 40 | 0 | 0 | 0% |
| `glob` | 39 | 1 | 0 | 2.6% |
| `merge_pr` | 38 | 1 | 0 | 2.6% |
| `get_check_runs` | 36 | 0 | 0 | 0% |
| `request_close_issue` | 36 | 2 | 0 | 5.6% |
| `get_branch` | 28 | 0 | 0 | 0% |
| `get_pr_reviews` | 28 | 0 | 0 | 0% |
| `search_public_issues` | 28 | 0 | 0 | 0% |
| `list` | 24 | 1 | 0 | 4.2% |
| `merge_base_into_branch` | 24 | 0 | 3 | 0% |
| `write` | 23 | 1 | 0 | 4.3% |
| `update_pr` | 22 | 2 | 0 | 9.1% |
| `create_sub_issue` | 21 | 1 | 0 | 4.8% |
| `list_pr_review_comments` | 19 | 0 | 0 | 0% |
| `list_prs` | 18 | 0 | 0 | 0% |
| `search_code` | 18 | 0 | 0 | 0% |
| `search_issues` | 17 | 0 | 0 | 0% |
| `delegate_readonly` | 14 | 2 | 0 | 14.3% |
| `launch_sub_agent` | 14 | 2 | 0 | 14.3% |
| `delegate` | 11 | 0 | 0 | 0% |
| `publish_draft` | 7 | 0 | 0 | 0% |
| `delegate_large` | 6 | 0 | 0 | 0% |
| `get_issue_family` | 6 | 0 | 0 | 0% |
| `create_root_issue` | 4 | 0 | 0 | 0% |
| `sync_branch` | 4 | 1 | 0 | 25% |
| `search_remote_code` | 3 | 0 | 0 | 0% |
| `list_issues` | 2 | 0 | 0 | 0% |
| `mark_ready_for_review` | 2 | 0 | 0 | 0% |
| `edit_sub_issue_body` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |
| `reload_environment` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 542 | 72.9% |
| `edit` | 145 | 19.5% |
| `open` | 28 | 3.8% |
| `search` | 16 | 2.2% |
| `verify` | 12 | 1.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 76 | 47.5% |
| `testing` | 42 | 26.3% |
| `object-design` | 33 | 20.6% |
| `invariant-shape` | 3 | 1.9% |
| `screenshot` | 3 | 1.9% |
| `environment` | 1 | 0.6% |
| `reference-repos` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## Last 30 days

602 sessions.

**Ran to an end without a report:** 154 of 596 sessions whose last run the core recorded as `completed` — 25.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**920,987,182 tokens** over 851 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the 847 of 851 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 453,066 | 2,548,673 | 10,830,366 | 27,016,300 | 920,987,182 |
| messages per session | 77 | 206 | 350 | 1,458 | 60,291 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 228 | 37.9% |
| `engineer` | 180 | 29.9% |
| `atomaton` | 172 | 28.6% |
| `architect` | 16 | 2.7% |
| `designer` | 6 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,179 | 361 | 216 | 3.2% |
| `read` | 5,620 | 70 | 6 | 1.2% |
| `grep` | 3,191 | 47 | 1 | 1.5% |
| `edit` | 2,001 | 48 | 1 | 2.4% |
| `fetch` | 504 | 40 | 0 | 7.9% |
| `check_merge_readiness` | 478 | 1 | 1 | 0.2% |
| `get_issue_comments` | 467 | 1 | 1 | 0.2% |
| `get_pr` | 432 | 2 | 0 | 0.5% |
| `load_skill` | 406 | 3 | 0 | 0.7% |
| `commit_and_push` | 405 | 27 | 0 | 6.7% |
| `get_check_runs` | 385 | 7 | 0 | 1.8% |
| `get_issue` | 361 | 1 | 0 | 0.3% |
| `list` | 301 | 2 | 0 | 0.7% |
| `create_pr` | 297 | 38 | 0 | 12.8% |
| `write` | 293 | 14 | 0 | 4.8% |
| `get_pr_diff` | 246 | 1 | 0 | 0.4% |
| `get_branch` | 216 | 1 | 0 | 0.5% |
| `glob` | 209 | 1 | 0 | 0.5% |
| `merge_pr` | 206 | 2 | 0 | 1% |
| `request_close_issue` | 197 | 8 | 0 | 4.1% |
| `get_pr_reviews` | 179 | 0 | 0 | 0% |
| `get_job_log` | 157 | 1 | 0 | 0.6% |
| `update_pr` | 116 | 7 | 0 | 6% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_issues` | 71 | 0 | 0 | 0% |
| `merge_base_into_branch` | 67 | 6 | 3 | 9% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `list_prs` | 60 | 0 | 0 | 0% |
| `get_workflow_run` | 55 | 11 | 0 | 20% |
| `read_public_thread` | 42 | 0 | 0 | 0% |
| `list_workflow_runs` | 40 | 0 | 0 | 0% |
| `publish_draft` | 34 | 0 | 0 | 0% |
| `delegate` | 28 | 1 | 0 | 3.6% |
| `search_public_issues` | 28 | 0 | 0 | 0% |
| `create_root_issue` | 24 | 2 | 0 | 8.3% |
| `delegate_readonly` | 24 | 2 | 0 | 8.3% |
| `sync_branch` | 23 | 8 | 0 | 34.8% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `delegate_large` | 13 | 0 | 0 | 0% |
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
| `other` | 7,517 | 67.2% |
| `edit` | 1,357 | 12.1% |
| `verify` | 974 | 8.7% |
| `search` | 876 | 7.8% |
| `open` | 455 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 287 | 70.7% |
| `testing` | 42 | 10.3% |
| `object-design` | 33 | 8.1% |
| `web-search` | 18 | 4.4% |
| `invariant-shape` | 7 | 1.7% |
| `environment` | 5 | 1.2% |
| `visual-design` | 4 | 1% |
| `screenshot` | 3 | 0.7% |
| `reference-repos` | 2 | 0.5% |
| `vector-design` | 2 | 0.5% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

## Last year

602 sessions.

**Ran to an end without a report:** 154 of 596 sessions whose last run the core recorded as `completed` — 25.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**920,987,182 tokens** over 851 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the 847 of 851 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 453,066 | 2,548,673 | 10,830,366 | 27,016,300 | 920,987,182 |
| messages per session | 77 | 206 | 350 | 1,458 | 60,291 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 228 | 37.9% |
| `engineer` | 180 | 29.9% |
| `atomaton` | 172 | 28.6% |
| `architect` | 16 | 2.7% |
| `designer` | 6 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,179 | 361 | 216 | 3.2% |
| `read` | 5,620 | 70 | 6 | 1.2% |
| `grep` | 3,191 | 47 | 1 | 1.5% |
| `edit` | 2,001 | 48 | 1 | 2.4% |
| `fetch` | 504 | 40 | 0 | 7.9% |
| `check_merge_readiness` | 478 | 1 | 1 | 0.2% |
| `get_issue_comments` | 467 | 1 | 1 | 0.2% |
| `get_pr` | 432 | 2 | 0 | 0.5% |
| `load_skill` | 406 | 3 | 0 | 0.7% |
| `commit_and_push` | 405 | 27 | 0 | 6.7% |
| `get_check_runs` | 385 | 7 | 0 | 1.8% |
| `get_issue` | 361 | 1 | 0 | 0.3% |
| `list` | 301 | 2 | 0 | 0.7% |
| `create_pr` | 297 | 38 | 0 | 12.8% |
| `write` | 293 | 14 | 0 | 4.8% |
| `get_pr_diff` | 246 | 1 | 0 | 0.4% |
| `get_branch` | 216 | 1 | 0 | 0.5% |
| `glob` | 209 | 1 | 0 | 0.5% |
| `merge_pr` | 206 | 2 | 0 | 1% |
| `request_close_issue` | 197 | 8 | 0 | 4.1% |
| `get_pr_reviews` | 179 | 0 | 0 | 0% |
| `get_job_log` | 157 | 1 | 0 | 0.6% |
| `update_pr` | 116 | 7 | 0 | 6% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_issues` | 71 | 0 | 0 | 0% |
| `merge_base_into_branch` | 67 | 6 | 3 | 9% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `list_prs` | 60 | 0 | 0 | 0% |
| `get_workflow_run` | 55 | 11 | 0 | 20% |
| `read_public_thread` | 42 | 0 | 0 | 0% |
| `list_workflow_runs` | 40 | 0 | 0 | 0% |
| `publish_draft` | 34 | 0 | 0 | 0% |
| `delegate` | 28 | 1 | 0 | 3.6% |
| `search_public_issues` | 28 | 0 | 0 | 0% |
| `create_root_issue` | 24 | 2 | 0 | 8.3% |
| `delegate_readonly` | 24 | 2 | 0 | 8.3% |
| `sync_branch` | 23 | 8 | 0 | 34.8% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `delegate_large` | 13 | 0 | 0 | 0% |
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
| `other` | 7,517 | 67.2% |
| `edit` | 1,357 | 12.1% |
| `verify` | 974 | 8.7% |
| `search` | 876 | 7.8% |
| `open` | 455 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 287 | 70.7% |
| `testing` | 42 | 10.3% |
| `object-design` | 33 | 8.1% |
| `web-search` | 18 | 4.4% |
| `invariant-shape` | 7 | 1.7% |
| `environment` | 5 | 1.2% |
| `visual-design` | 4 | 1% |
| `screenshot` | 3 | 0.7% |
| `reference-repos` | 2 | 0.5% |
| `vector-design` | 2 | 0.5% |
| `agent-prompt-surface` | 1 | 0.2% |
| `pipeline-setup` | 1 | 0.2% |
| `secrets-in-a-check` | 1 | 0.2% |

## All time

632 sessions.

**Ran to an end without a report:** 154 of 596 sessions whose last run the core recorded as `completed` — 25.8%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 30 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**920,987,182 tokens** over 851 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the 847 of 851 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 453,066 | 2,548,673 | 10,830,366 | 27,016,300 | 920,987,182 |
| messages per session | 74 | 204 | 350 | 1,458 | 60,474 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 238 | 37.7% |
| `engineer` | 196 | 31% |
| `atomaton` | 173 | 27.4% |
| `architect` | 16 | 2.5% |
| `designer` | 7 | 1.1% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 11,179 | 361 | 216 | 3.2% |
| `read` | 5,620 | 70 | 6 | 1.2% |
| `grep` | 3,191 | 47 | 1 | 1.5% |
| `edit` | 2,001 | 48 | 1 | 2.4% |
| `fetch` | 504 | 40 | 0 | 7.9% |
| `check_merge_readiness` | 478 | 1 | 1 | 0.2% |
| `get_issue_comments` | 467 | 1 | 1 | 0.2% |
| `get_pr` | 432 | 2 | 0 | 0.5% |
| `load_skill` | 406 | 3 | 0 | 0.7% |
| `commit_and_push` | 405 | 27 | 0 | 6.7% |
| `get_check_runs` | 385 | 7 | 0 | 1.8% |
| `get_issue` | 361 | 1 | 0 | 0.3% |
| `list` | 301 | 2 | 0 | 0.7% |
| `create_pr` | 297 | 38 | 0 | 12.8% |
| `write` | 293 | 14 | 0 | 4.8% |
| `get_pr_diff` | 246 | 1 | 0 | 0.4% |
| `get_branch` | 216 | 1 | 0 | 0.5% |
| `glob` | 209 | 1 | 0 | 0.5% |
| `merge_pr` | 206 | 2 | 0 | 1% |
| `request_close_issue` | 197 | 8 | 0 | 4.1% |
| `get_pr_reviews` | 179 | 0 | 0 | 0% |
| `get_job_log` | 157 | 1 | 0 | 0.6% |
| `update_pr` | 116 | 7 | 0 | 6% |
| `list_pr_review_comments` | 110 | 0 | 0 | 0% |
| `search_code` | 109 | 0 | 0 | 0% |
| `create_sub_issue` | 105 | 9 | 0 | 8.6% |
| `search_issues` | 71 | 0 | 0 | 0% |
| `merge_base_into_branch` | 67 | 6 | 3 | 9% |
| `launch_sub_agent` | 62 | 3 | 0 | 4.8% |
| `list_prs` | 60 | 0 | 0 | 0% |
| `get_workflow_run` | 55 | 11 | 0 | 20% |
| `read_public_thread` | 42 | 0 | 0 | 0% |
| `list_workflow_runs` | 40 | 0 | 0 | 0% |
| `publish_draft` | 34 | 0 | 0 | 0% |
| `delegate` | 28 | 1 | 0 | 3.6% |
| `search_public_issues` | 28 | 0 | 0 | 0% |
| `create_root_issue` | 24 | 2 | 0 | 8.3% |
| `delegate_readonly` | 24 | 2 | 0 | 8.3% |
| `sync_branch` | 23 | 8 | 0 | 34.8% |
| `search_remote_code` | 17 | 6 | 0 | 35.3% |
| `delegate_large` | 13 | 0 | 0 | 0% |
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
| `other` | 7,517 | 67.2% |
| `edit` | 1,357 | 12.1% |
| `verify` | 974 | 8.7% |
| `search` | 876 | 7.8% |
| `open` | 455 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 287 | 70.7% |
| `testing` | 42 | 10.3% |
| `object-design` | 33 | 8.1% |
| `web-search` | 18 | 4.4% |
| `invariant-shape` | 7 | 1.7% |
| `environment` | 5 | 1.2% |
| `visual-design` | 4 | 1% |
| `screenshot` | 3 | 0.7% |
| `reference-repos` | 2 | 0.5% |
| `vector-design` | 2 | 0.5% |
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
| `atomaton-github-mcp/check_merge_readiness` | 63 | 582 | 9.2 | `pr view` 71, `api repos/:repo/actions/runs` 63, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 63, `api repos/:repo/issues/:n/comments` 63, `api repos/:repo/pulls/:n/files` 63, `api graphql` 62, `api repos/:repo/rules/branches/main` 60, `api repos/:repo/collaborators/yuma-seno/permission` 7, `api repos/:repo/commits/4887b58a13c5179420b5738e453f0641e54a0c72/check-runs` 4, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 4, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 4, `api repos/:repo/compare/main...4887b58a13c5179420b5738e453f0641e54a0c72` 4, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 4, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 4, `api repos/:repo/commits/1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca/check-runs` 3, `api repos/:repo/commits/ab0a594aa02b2e384d7102a4be9c437ed6d6bd99/check-runs` 3, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 3, `api repos/:repo/compare/main...1a1c8572b0fa4e7f8f1618ed7c4c224b69c193ca` 3, `api repos/:repo/compare/main...ab0a594aa02b2e384d7102a4be9c437ed6d6bd99` 3, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 3, `api repos/:repo/rules/branches/atomaton/issue-509` 3, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 2, `api repos/:repo/commits/225398385853670c2f0dc6552c91aa79de116fe3/check-runs` 2, `api repos/:repo/commits/5ffe6f641cf2bd8fff6e10e347030be52c1777a5/check-runs` 2, `api repos/:repo/commits/9bdb71727d40183157860bea35be5d1724b75f78/check-runs` 2, `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` 2, `api repos/:repo/commits/b3907518917b4a0731544f2b7c6631958285dad9/check-runs` 2, `api repos/:repo/commits/d34c0ec59c680ba32ed441d6a03ac596903002cc/check-runs` 2, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 2, `api repos/:repo/compare/main...225398385853670c2f0dc6552c91aa79de116fe3` 2, `api repos/:repo/compare/main...5ffe6f641cf2bd8fff6e10e347030be52c1777a5` 2, `api repos/:repo/compare/main...9bdb71727d40183157860bea35be5d1724b75f78` 2, `api repos/:repo/compare/main...abfed79ed75f95d4e4e99e122d1bfc6819cc9b72` 2, `api repos/:repo/compare/main...b3907518917b4a0731544f2b7c6631958285dad9` 2, `api repos/:repo/compare/main...d34c0ec59c680ba32ed441d6a03ac596903002cc` 2, `api repos/:repo/commits/040b8f560bb85a6b4f5f069e7677f404cea7250a/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/1ed09469a9afb743bffdb682fd110d0082a2486b/check-runs` 1, `api repos/:repo/commits/3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6/check-runs` 1, `api repos/:repo/commits/4a4b400cc9cede40a72a6b95993951930220c5ca/check-runs` 1, `api repos/:repo/commits/4af3941fafbebd5db62a23d919634ddda7455894/check-runs` 1, `api repos/:repo/commits/50bf354e2f99b9ababa88659b6c747e2f6361513/check-runs` 1, `api repos/:repo/commits/5629677218ce7531355b0ebf86d397a9e5e9be83/check-runs` 1, `api repos/:repo/commits/5bd062dcd027895a2d772ca84c1d128289181355/check-runs` 1, `api repos/:repo/commits/679af2eec6162df67e3151f3ae33f01fa1752286/check-runs` 1, `api repos/:repo/commits/6a30a33a4eba67530b4d2c568b49961682c46928/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8969f116d1143a0a30576d462243b03fc9442647/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/9b8c5ee6f184e65bd0ed2cebe41f456d983b5545/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/a73f032d93b8199398328196df309ef44f252784/check-runs` 1, `api repos/:repo/commits/b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf/check-runs` 1, `api repos/:repo/commits/bbca84cd72bce038a0be4955e3af5eac3fb5c50e/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/d4e1b3855304204b6672b13d98be78745e452b5f/check-runs` 1, `api repos/:repo/commits/db8a7698d6c52ea4bc5d83228b19b74ebeb0a883/check-runs` 1, `api repos/:repo/commits/e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...4af3941fafbebd5db62a23d919634ddda7455894` 1, `api repos/:repo/compare/main...040b8f560bb85a6b4f5f069e7677f404cea7250a` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...1ed09469a9afb743bffdb682fd110d0082a2486b` 1, `api repos/:repo/compare/main...3ac1cea6a1e5ffa5d3dc8b67449c0fd3e44d503f` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...487d1177eafc15f32ddb7b2bdb4333e9f13d9bb6` 1, `api repos/:repo/compare/main...4a4b400cc9cede40a72a6b95993951930220c5ca` 1, `api repos/:repo/compare/main...50bf354e2f99b9ababa88659b6c747e2f6361513` 1, `api repos/:repo/compare/main...5629677218ce7531355b0ebf86d397a9e5e9be83` 1, `api repos/:repo/compare/main...5bd062dcd027895a2d772ca84c1d128289181355` 1, `api repos/:repo/compare/main...679af2eec6162df67e3151f3ae33f01fa1752286` 1, `api repos/:repo/compare/main...6a30a33a4eba67530b4d2c568b49961682c46928` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8969f116d1143a0a30576d462243b03fc9442647` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...9b8c5ee6f184e65bd0ed2cebe41f456d983b5545` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...a73f032d93b8199398328196df309ef44f252784` 1, `api repos/:repo/compare/main...b3a2b8a5b9d31b64253e2b69e9da237d6efa5dbf` 1, `api repos/:repo/compare/main...bbca84cd72bce038a0be4955e3af5eac3fb5c50e` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...d4e1b3855304204b6672b13d98be78745e452b5f` 1, `api repos/:repo/compare/main...db8a7698d6c52ea4bc5d83228b19b74ebeb0a883` 1, `api repos/:repo/compare/main...e315f2fa0f5c375b6ae676d7878d1fcc0e25e41c` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `run list` 1 |
| `atomaton-github-mcp/get_issue_comments` | 92 | 312 | 3.4 | `api graphql` 220, `issue view` 92 |
| `atomaton-github-mcp/merge_pr` | 14 | 297 | 21.2 | `api repos/:repo/issues/:n/comments` 76, `api graphql` 44, `workflow run` 21, `api repos/:repo/issues/:n` 19, `pr view` 15, `api repos/:repo/actions/runs` 13, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 13, `api repos/:repo/pulls/:n/files` 13, `api repos/:repo/rules/branches/main` 12, `api repos/:repo/pulls` 9, `pr merge` 9, `workflow view` 8, `api repos/:repo/collaborators/yuma-seno/permission` 5, `issue comment` 4, `api repos/:repo/commits/0827ad1e8a88890b8143ac0a574bbca928f5d67d/check-runs` 1, `api repos/:repo/commits/147cb1702ee36cfa94e29cc66d2976f790043d6c/check-runs` 1, `api repos/:repo/commits/3b44d0c46a43ad25583066e5499fc9a65dc83b79/check-runs` 1, `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` 1, `api repos/:repo/commits/7df779b1886e36d30a8d24dca0a36aa579a80297/check-runs` 1, `api repos/:repo/commits/883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2/check-runs` 1, `api repos/:repo/commits/8bf83cc7c1178038309fdb1c1af748a11b1bed65/check-runs` 1, `api repos/:repo/commits/a17c26ca78a33a51a9c39203cf6f6072c236f4aa/check-runs` 1, `api repos/:repo/commits/ae1b92193d0f64cbda587dfec83fd4c854d7f050/check-runs` 1, `api repos/:repo/commits/c6a2a4a0585337d4bc3a1342a3796197e2c88371/check-runs` 1, `api repos/:repo/commits/cde296c4f10193f642b8b2797e4d5375b35fb88f/check-runs` 1, `api repos/:repo/commits/ef340ac76411ed922946adcfa425fd31beae2313/check-runs` 1, `api repos/:repo/commits/f260f302111a738245c3a2b9309e26cc04174517/check-runs` 1, `api repos/:repo/compare/atomaton/issue-509...0827ad1e8a88890b8143ac0a574bbca928f5d67d` 1, `api repos/:repo/compare/main...147cb1702ee36cfa94e29cc66d2976f790043d6c` 1, `api repos/:repo/compare/main...3b44d0c46a43ad25583066e5499fc9a65dc83b79` 1, `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` 1, `api repos/:repo/compare/main...7df779b1886e36d30a8d24dca0a36aa579a80297` 1, `api repos/:repo/compare/main...883ce8e4948aa0a286cab2a4152b26d8bbdfa5d2` 1, `api repos/:repo/compare/main...8bf83cc7c1178038309fdb1c1af748a11b1bed65` 1, `api repos/:repo/compare/main...a17c26ca78a33a51a9c39203cf6f6072c236f4aa` 1, `api repos/:repo/compare/main...ae1b92193d0f64cbda587dfec83fd4c854d7f050` 1, `api repos/:repo/compare/main...c6a2a4a0585337d4bc3a1342a3796197e2c88371` 1, `api repos/:repo/compare/main...cde296c4f10193f642b8b2797e4d5375b35fb88f` 1, `api repos/:repo/compare/main...ef340ac76411ed922946adcfa425fd31beae2313` 1, `api repos/:repo/compare/main...f260f302111a738245c3a2b9309e26cc04174517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/refs/heads/atomaton/issue-546` 1, `api repos/:repo/rules/branches/atomaton/issue-509` 1 |
| `atomaton-github-mcp/create_pr` | 17 | 189 | 11.1 | `api repos/:repo/issues/:n/comments` 46, `api graphql` 16, `api repos/:repo/issues/:n` 16, `api repos/:repo/issues/comments/:n` 16, `api repos/:repo/collaborators` 15, `api repos/:repo/pulls/:n/files` 15, `issue comment` 15, `pr create` 15, `run list` 15, `workflow run` 15, `api repos/:repo/actions/runs/:n/jobs` 3, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/pulls` 1 |
| `atomaton-github-mcp/get_job_log` | 172 | 172 | 1.0 | `api repos/:repo/actions/jobs/:n/logs` 172 |
| `atomaton-github-mcp/get_issue` | 43 | 170 | 4.0 | `api graphql` 127, `issue view` 43 |
| `atomaton-github-mcp/commit_and_push` | 34 | 152 | 4.5 | `pr list` 34, `api repos/:repo/issues/:n/comments` 20, `api repos/:repo/pulls/:n/files` 20, `run list` 20, `workflow run` 20, `api graphql` 16, `api repos/:repo/actions/runs/:n/jobs` 5, `api repos/:repo/git/matching-refs/heads/atomaton/issue-509` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-513` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-515` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-518` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-544` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `api repos/:repo/git/refs` 1, `api repos/:repo/pulls` 1 |
| `atomaton-search-mcp/search_issues` | 13 | 146 | 11.2 | `api repos/:repo/issues/:n/comments` 78, `api repos/:repo/issues/comments` 35, `api repos/:repo/issues` 30, `api rate_limit` 3 |
| `atomaton-github-mcp/request_close_issue` | 10 | 96 | 9.6 | `api graphql` 32, `api repos/:repo/issues/:n` 20, `issue comment` 11, `issue view` 10, `api repos/:repo/issues/:n/comments` 9, `issue close` 2, `api repos/:repo/collaborators/yuma-seno/permission` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-510` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-511` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-514` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-516` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-517` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-529` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-530` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-540` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` 1, `api repos/:repo/git/matching-refs/heads/atomaton/issue-546` 1, `workflow run` 1 |
| `atomaton-github-mcp/update_pr` | 18 | 85 | 4.7 | `api repos/:repo/collaborators` 17, `api repos/:repo/issues/:n` 17, `api repos/:repo/issues/:n/comments` 17, `pr edit` 17, `pr view` 17 |
| `atomaton-github-public-mcp/read_public_thread` | 37 | 78 | 2.1 | `api repos/:repo/issues/:n` 37, `api repos/:repo/issues/:n/comments` 37, `api repos/:repo/pulls/:n/reviews` 4 |
| `atomaton-github-mcp/get_pr` | 67 | 67 | 1.0 | `pr view` 67 |
| `atomaton-github-mcp/merge_base_into_branch` | 14 | 66 | 4.7 | `pr view` 13, `api repos/:repo/issues/:n/comments` 9, `api repos/:repo/pulls/:n/files` 9, `pr list` 9, `run list` 9, `workflow run` 9, `api repos/:repo/actions/runs/:n/jobs` 6, `api graphql` 2 |
| `atomaton-github-mcp/get_workflow_run` | 31 | 62 | 2.0 | `api repos/:repo/actions/runs/:n` 31, `api repos/:repo/actions/runs/:n/jobs` 31 |
| `atomaton-github-public-mcp/search_public_issues` | 25 | 50 | 2.0 | `api rate_limit` 25, `api search/issues` 25 |
| `atomaton-github-mcp/get_pr_diff` | 46 | 46 | 1.0 | `api repos/:repo/pulls/:n` 46 |
| `atomaton-github-mcp/create_root_issue` | 3 | 45 | 15.0 | `api repos/:repo/issues/:n/comments` 15, `api graphql` 9, `api repos/:repo/issues/:n` 6, `issue list` 6, `api repos/:repo/collaborators` 3, `issue create` 3, `workflow run` 3 |
| `atomaton-github-mcp/get_pr_reviews` | 33 | 33 | 1.0 | `pr view` 33 |
| `atomaton-mcp-server/launch_sub_agent` | 2 | 27 | 13.5 | `api graphql` 9, `api repos/:repo/issues/:n/comments` 7, `api repos/:repo/issues/:n` 4, `api repos/:repo/git/ref/heads/atomaton/issue-509` 2, `api repos/:repo/collaborators/yuma-seno/permission` 1, `issue comment` 1, `issue edit` 1, `label create` 1, `workflow run` 1 |
| `atomaton-github-mcp/list_pr_review_comments` | 20 | 20 | 1.0 | `api repos/:repo/pulls/:n/comments` 20 |
| `atomaton-github-mcp/list_workflow_runs` | 15 | 15 | 1.0 | `api repos/:repo/actions/runs` 13, `api repos/:repo/actions/workflows/atomaton-check.yml/runs` 2 |
| `atomaton-github-mcp/get_branch` | 14 | 14 | 1.0 | `api repos/:repo/branches/atomaton/issue-514` 5, `api repos/:repo/branches/main` 4, `api repos/:repo/branches/atomaton/issue-509` 1, `api repos/:repo/branches/atomaton/issue-511` 1, `api repos/:repo/branches/atomaton/issue-529` 1, `api repos/:repo/branches/atomaton/issue-530` 1, `api repos/:repo/branches/business-docs` 1 |
| `atomaton-github-mcp/open_base_edit_pr` | 1 | 11 | 11.0 | `api repos/:repo/issues/:n/comments` 3, `api repos/:repo/issues/:n` 2, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/comments/:n` 1, `api repos/:repo/pulls/:n/files` 1, `pr create` 1, `run list` 1, `workflow run` 1 |
| `atomaton-github-mcp/list_prs` | 7 | 10 | 1.4 | `pr list` 7, `api graphql` 3 |
| `atomaton-github-mcp/get_check_runs` | 9 | 9 | 1.0 | `api repos/:repo/commits/atomaton/issue-514/check-runs` 2, `api repos/:repo/commits/7fbbf76cb5c11efd514e83a6f17dca9d33a35ec6/check-runs` 1, `api repos/:repo/commits/abfed79/check-runs` 1, `api repos/:repo/commits/atomaton/issue-509/check-runs` 1, `api repos/:repo/commits/atomaton/issue-510/check-runs` 1, `api repos/:repo/commits/atomaton/issue-511/check-runs` 1, `api repos/:repo/commits/atomaton/update-v0.45.48/check-runs` 1, `api repos/:repo/commits/fbdbcee89b790a3683a574d20505769d70099f4a/check-runs` 1 |
| `atomaton-github-mcp/create_sub_issue` | 1 | 9 | 9.0 | `api graphql` 3, `api repos/:repo/collaborators` 1, `api repos/:repo/issues/:n` 1, `api repos/:repo/issues/:n/comments` 1, `issue create` 1, `issue list` 1, `label create` 1 |
| `atomaton-github-mcp/search_remote_code` | 1 | 5 | 5.0 | `api rate_limit` 3, `search code` 2 |
| `atomaton-github-mcp/list_issues` | 1 | 1 | 1.0 | `issue list` 1 |
| `atomaton-files-mcp/read` | 972 | 0 | 0.0 |  |
| `atomaton-shell-mcp/bash@untrusted` | 361 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep` | 358 | 0 | 0.0 |  |
| `atomaton-files-mcp/read@untrusted` | 235 | 0 | 0.0 |  |
| `atomaton-files-mcp/grep@untrusted` | 152 | 0 | 0.0 |  |
| `atomaton-files-mcp/edit` | 77 | 0 | 0.0 |  |
| `atomaton-web-mcp/fetch` | 42 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob` | 34 | 0 | 0.0 |  |
| `atomaton-files-mcp/list@untrusted` | 16 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_readonly` | 15 | 0 | 0.0 |  |
| `atomaton-search-mcp/search_code` | 15 | 0 | 0.0 |  |
| `atomaton-files-mcp/write` | 10 | 0 | 0.0 |  |
| `atomaton-files-mcp/glob@untrusted` | 8 | 0 | 0.0 |  |
| `atomaton-files-mcp/list` | 8 | 0 | 0.0 |  |
| `atomaton-attachments-mcp/publish_draft` | 5 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate` | 5 | 0 | 0.0 |  |
| `atomaton-github-mcp/get_issue_family` | 5 | 0 | 0.0 |  |
| `atomaton-delegate-mcp/delegate_large` | 3 | 0 | 0.0 |  |
| `atomaton-github-mcp/sync_branch` | 2 | 0 | 0.0 |  |

### Last hour, all runs

| workflow | endpoint | calls |
| --- | --- | --- |
| **Atomaton Runner** | (all) | 761 |
| Atomaton Runner | `api repos/:repo/issues/:n/comments` | 164 |
| Atomaton Runner | `api repos/:repo/issues/:n` | 91 |
| Atomaton Runner | `api graphql` | 89 |
| Atomaton Runner | `run list` | 85 |
| Atomaton Runner | `pr view` | 43 |
| Atomaton Runner | `api repos/:repo/rules/branches/main` | 25 |
| Atomaton Runner | `api repos/:repo/pulls/:n/files` | 24 |
| Atomaton Runner | `api repos/:repo/actions/runs` | 20 |
| Atomaton Runner | `api repos/:repo/issues/comments/:n` | 18 |
| Atomaton Runner | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 17 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n` | 16 |
| Atomaton Runner | `api repos/:repo/collaborators/yuma-seno/permission` | 16 |
| Atomaton Runner | `api rate_limit` | 14 |
| Atomaton Runner | `api repos/:repo/actions/runs/:n/jobs` | 14 |
| Atomaton Runner | `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` | 14 |
| Atomaton Runner | `api repos/:repo/pulls/:n` | 12 |
| Atomaton Runner | `workflow run` | 11 |
| Atomaton Runner | `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` | 9 |
| Atomaton Runner | `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` | 9 |
| Atomaton Runner | `api repos/:repo/collaborators` | 7 |
| Atomaton Runner | `api repos/:repo/actions/jobs/:n/logs` | 6 |
| Atomaton Runner | `api repos/:repo/compare/main...abfed79ed75f95d4e4e99e122d1bfc6819cc9b72` | 6 |
| Atomaton Runner | `issue view` | 6 |
| Atomaton Runner | `api repos/:repo/pulls/:n/comments` | 5 |
| Atomaton Runner | `api repos/:repo/pulls/:n/reviews` | 5 |
| Atomaton Runner | `pr list` | 5 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels` | 4 |
| Atomaton Runner | `label create` | 4 |
| Atomaton Runner | `api repos/:repo/commits/db8a7698d6c52ea4bc5d83228b19b74ebeb0a883/check-runs` | 2 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` | 2 |
| Atomaton Runner | `api repos/:repo/issues` | 2 |
| Atomaton Runner | `api search/issues` | 2 |
| Atomaton Runner | `issue list` | 2 |
| Atomaton Runner | `api repos/:repo/commits/abfed79/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/commits/atomaton/update-v0.45.48/check-runs` | 1 |
| Atomaton Runner | `api repos/:repo/compare/main...db8a7698d6c52ea4bc5d83228b19b74ebeb0a883` | 1 |
| Atomaton Runner | `api repos/:repo/git/matching-refs/heads/atomaton/issue-550` | 1 |
| Atomaton Runner | `api repos/:repo/git/refs/heads/atomaton/issue-542` | 1 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |
| Atomaton Runner | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |
| Atomaton Runner | `api repos/:repo/pulls` | 1 |
| Atomaton Runner | `issue comment` | 1 |
| Atomaton Runner | `issue create` | 1 |
| Atomaton Runner | `pr merge` | 1 |
| Atomaton Runner | `workflow view` | 1 |
| **Atomaton Patrol** | (all) | 308 |
| Atomaton Patrol | `api repos/:repo/issues/:n/comments` | 93 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts/:n/zip` | 80 |
| Atomaton Patrol | `api graphql` | 53 |
| Atomaton Patrol | `api rate_limit` | 14 |
| Atomaton Patrol | `api repos/:repo/issues/:n` | 13 |
| Atomaton Patrol | `api repos/:repo/actions/runs/:n` | 11 |
| Atomaton Patrol | `api repos/:repo/issues` | 8 |
| Atomaton Patrol | `run list` | 8 |
| Atomaton Patrol | `api repos/:repo/actions/artifacts` | 6 |
| Atomaton Patrol | `issue list` | 4 |
| Atomaton Patrol | `pr view` | 4 |
| Atomaton Patrol | `api repos/:repo/actions/runs` | 2 |
| Atomaton Patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |
| Atomaton Patrol | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 2 |
| Atomaton Patrol | `api repos/:repo/issues/comments` | 2 |
| Atomaton Patrol | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/commits/db8a7698d6c52ea4bc5d83228b19b74ebeb0a883/check-runs` | 1 |
| Atomaton Patrol | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |
| Atomaton Patrol | `api repos/:repo/rules/branches/main` | 1 |
| **Atomaton Validate PR** | (all) | 243 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/comments` | 44 |
| Atomaton Validate PR | `pr view` | 30 |
| Atomaton Validate PR | `release download` | 25 |
| Atomaton Validate PR | `api repos/:repo/issues/:n` | 20 |
| Atomaton Validate PR | `api repos/:repo/rules/branches/main` | 12 |
| Atomaton Validate PR | `run list` | 12 |
| Atomaton Validate PR | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 9 |
| Atomaton Validate PR | `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` | 8 |
| Atomaton Validate PR | `api repos/:repo/check-runs/:n` | 7 |
| Atomaton Validate PR | `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` | 7 |
| Atomaton Validate PR | `workflow run` | 7 |
| Atomaton Validate PR | `api graphql` | 6 |
| Atomaton Validate PR | `api repos/:repo/compare/41c9cdc30a085691f577ae9af1d66729f46e9cee...abfed79ed75f95d4e4e99e122d1bfc6819cc9b72` | 6 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n` | 5 |
| Atomaton Validate PR | `api repos/:repo/commits/f90cdaf814d57277831df1134d9c0a825bdbbb25/check-runs` | 5 |
| Atomaton Validate PR | `issue list` | 5 |
| Atomaton Validate PR | `api repos/:repo/actions/runs/:n/jobs` | 4 |
| Atomaton Validate PR | `api repos/:repo/commits/db8a7698d6c52ea4bc5d83228b19b74ebeb0a883/check-runs` | 4 |
| Atomaton Validate PR | `api repos/:repo/compare/dffd7fcda78ad762fa9f9faf7debf359f8137b2b...db8a7698d6c52ea4bc5d83228b19b74ebeb0a883` | 4 |
| Atomaton Validate PR | `workflow view` | 4 |
| Atomaton Validate PR | `api repos/:repo/check-runs` | 2 |
| Atomaton Validate PR | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |
| Atomaton Validate PR | `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/statuses` | 2 |
| Atomaton Validate PR | `api repos/:repo/commits/f90cdaf814d57277831df1134d9c0a825bdbbb25/statuses` | 2 |
| Atomaton Validate PR | `issue comment` | 2 |
| Atomaton Validate PR | `api repos/:repo/actions/runs` | 1 |
| Atomaton Validate PR | `api repos/:repo/compare/main...f90cdaf814d57277831df1134d9c0a825bdbbb25` | 1 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/labels` | 1 |
| Atomaton Validate PR | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |
| Atomaton Validate PR | `api repos/:repo/pulls` | 1 |
| Atomaton Validate PR | `api repos/:repo/pulls/:n/files` | 1 |
| Atomaton Validate PR | `label create` | 1 |
| Atomaton Validate PR | `pr merge` | 1 |
| Atomaton Validate PR | `run view` | 1 |
| **Atomaton Manual Comment** | (all) | 215 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/comments` | 46 |
| Atomaton Manual Comment | `run list` | 41 |
| Atomaton Manual Comment | `api graphql` | 38 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n` | 33 |
| Atomaton Manual Comment | `api repos/:repo/collaborators/yuma-seno/permission` | 21 |
| Atomaton Manual Comment | `api repos/:repo/issues/comments/:n` | 8 |
| Atomaton Manual Comment | `api rate_limit` | 4 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/labels` | 4 |
| Atomaton Manual Comment | `label create` | 4 |
| Atomaton Manual Comment | `api repos/:repo/actions/runs/:n` | 2 |
| Atomaton Manual Comment | `api repos/:repo/collaborators` | 2 |
| Atomaton Manual Comment | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 2 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 2 |
| Atomaton Manual Comment | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 2 |
| Atomaton Manual Comment | `pr list` | 2 |
| Atomaton Manual Comment | `api repos/:repo/actions/runs/:n/jobs` | 1 |
| Atomaton Manual Comment | `api repos/:repo/pulls/:n/files` | 1 |
| Atomaton Manual Comment | `pr view` | 1 |
| Atomaton Manual Comment | `workflow run` | 1 |
| **Atomaton Check** | (all) | 20 |
| Atomaton Check | `api repos/:repo/commits/:sha/branches-where-head` | 4 |
| Atomaton Check | `pr view` | 3 |
| Atomaton Check | `api repos/:repo/actions/runs/:n/jobs` | 2 |
| Atomaton Check | `api repos/:repo/commits/db8a7698d6c52ea4bc5d83228b19b74ebeb0a883/check-runs` | 2 |
| Atomaton Check | `api repos/:repo/pulls/:n/files` | 2 |
| Atomaton Check | `run list` | 2 |
| Atomaton Check | `workflow run` | 2 |
| Atomaton Check | `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` | 1 |
| Atomaton Check | `api repos/:repo/issues/:n/comments` | 1 |
| **Atomaton PR Closed** | (all) | 9 |
| Atomaton PR Closed | `api repos/:repo/issues/:n` | 2 |
| Atomaton PR Closed | `api repos/:repo/issues/:n/comments` | 2 |
| Atomaton PR Closed | `pr view` | 2 |
| Atomaton PR Closed | `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` | 1 |
| Atomaton PR Closed | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |
| Atomaton PR Closed | `api repos/:repo/rules/branches/main` | 1 |
| **Atomaton Deploy** | (all) | 3 |
| Atomaton Deploy | `api repos/:repo/git/matching-refs/tags` | 2 |
| Atomaton Deploy | `api repos/:repo/rules/branches/main` | 1 |

Total: 1559 calls.

### By hour

| hour (UTC) | runs | calls | 304 | by workflow |
| --- | --- | --- | --- | --- |
| 2026-12-26 11:00 | 3 | 63 | 0 | Atomaton Patrol: 61, Atomaton New Release: 2 |
| 2026-12-26 12:00 | 9 | 327 | 66 | Atomaton Patrol: 62, Atomaton New Release: 2, Atomaton Entry: 1, Atomaton Manual Comment: 103, Atomaton Validate PR: 48, Atomaton Check: 7, Atomaton Runner: 104 |
| 2026-12-26 13:00 | 51 | 2200 | 500 | Atomaton Validate PR: 230, Atomaton Check: 42, Atomaton Patrol: 279, Atomaton Entry: 125, Atomaton Runner: 1366, Atomaton New Release: 2, Atomaton Manual Comment: 140, Atomaton PR Closed: 13, Atomaton Deploy: 3 |
| 2026-12-26 14:00 | 12 | 594 | 137 | Atomaton Validate PR: 45, Atomaton Check: 7, Atomaton Patrol: 224, Atomaton New Release: 2, Atomaton Runner: 205, Atomaton Deploy: 3, Atomaton Manual Comment: 108 |
| 2026-12-26 15:00 | 43 | 1972 | 460 | Atomaton Manual Comment: 421, Atomaton Patrol: 245, Atomaton Validate PR: 249, Atomaton Check: 33, Atomaton Runner: 1000, Atomaton Deploy Entry: 0, Atomaton New Release: 4, Atomaton Update: 17, Atomaton Deploy: 3 |
| 2026-12-26 16:00 | 8 | 406 | 96 | Atomaton Validate PR: 105, Atomaton Patrol: 164, Atomaton Check: 2, Atomaton Runner: 126, Atomaton PR Closed: 9 |

### Quotas by hour

Lowest `remaining` / `limit` GitHub returned in the hour. Jobs read it now and then, not after every call, so the real low can be lower. `unknown`: not read in that hour. A quota is shared by everything that uses its token, so figures of two repositories are not to be added.

| hour (UTC) | github.token core | github.token graphql | github.token search | github.token code_search | ATOMATON_UPDATE_TOKEN core | ATOMATON_UPDATE_TOKEN graphql |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-12-26 11:00 | 4984 / 5000 | 4992 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-26 12:00 | 4928 / 5000 | 4968 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-26 13:00 | 4556 / 5000 | 4825 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-26 14:00 | 4491 / 5000 | 4809 / 5000 | 30 / 30 | 10 / 10 | unknown | unknown |
| 2026-12-26 15:00 | 4531 / 5000 | 4847 / 5000 | 30 / 30 | 10 / 10 | 4731 / 5000 | 4990 / 5000 |
| 2026-12-26 16:00 | 4435 / 5000 | 4810 / 5000 | 28 / 30 | 10 / 10 | unknown | unknown |

### By run (latest 20)

| run | workflow / job | endpoint | calls | 304 | core.used Δ | graphql.used Δ |
| --- | --- | --- | --- | --- | --- | --- |
| **51968500502#1** |  |  | 142 | 33 | 92 | 26 |
| 51968500502 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 26 |  |  |  |
| 51968500502 | Atomaton Runner / run | `api graphql` | 17 |  |  |  |
| 51968500502 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 17 |  |  |  |
| 51968500502 | Atomaton Runner / run | `run list` | 12 |  |  |  |
| 51968500502 | Atomaton Runner / run | `pr view` | 10 |  |  |  |
| 51968500502 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 8 |  |  |  |
| 51968500502 | Atomaton Runner / run | `api repos/:repo/commits/642945ea56daf80af2c2986962983a9b20720768/check-runs` | 7 |  |  |  |
| 51968500502 | Atomaton Runner / run | `api repos/:repo/rules/branches/main` | 7 |  |  |  |
| 51968500502 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 4 |  |  |  |
| 51968500502 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 4 |  |  |  |
| 51968500502 | Atomaton Runner / run | `api repos/:repo/compare/main...642945ea56daf80af2c2986962983a9b20720768` | 4 |  |  |  |
| 51968500502 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 4 |  |  |  |
| 51968500502 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 3 |  |  |  |
| 51968500502 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 51968500502 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 51968500502 | Atomaton Runner / run | `workflow run` | 2 |  |  |  |
| 51968500502 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51968500502 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 51968500502 | Atomaton Runner / run | `api repos/:repo/git/refs/heads/atomaton/issue-542` | 1 |  |  |  |
| 51968500502 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 51968500502 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |  |  |  |
| 51968500502 | Atomaton Runner / run | `api repos/:repo/pulls` | 1 |  |  |  |
| 51968500502 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 51968500502 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 51968500502 | Atomaton Runner / run | `issue view` | 1 |  |  |  |
| 51968500502 | Atomaton Runner / run | `label create` | 1 |  |  |  |
| 51968500502 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 51968500502 | Atomaton Runner / run | `pr merge` | 1 |  |  |  |
| 51968500502 | Atomaton Runner / run | `workflow view` | 1 |  |  |  |
| **51968772699#1** |  |  | 3 | 0 |  |  |
| 51968772699 | Atomaton Deploy / plan-deploy | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| 51968772699 | Atomaton Deploy / plan-deploy | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51968772699 | Atomaton Deploy / dispatch-new-tags | `api repos/:repo/git/matching-refs/tags` | 1 |  |  |  |
| **51968784427#1** |  |  | 87 | 21 | 19 | 12 |
| 51968784427 | Atomaton Runner / run | `api graphql` | 18 |  |  |  |
| 51968784427 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 16 |  |  |  |
| 51968784427 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 14 |  |  |  |
| 51968784427 | Atomaton Runner / run | `run list` | 12 |  |  |  |
| 51968784427 | Atomaton Runner / run | `api repos/:repo/collaborators/yuma-seno/permission` | 6 |  |  |  |
| 51968784427 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 5 |  |  |  |
| 51968784427 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 51968784427 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-542` | 2 |  |  |  |
| 51968784427 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 51968784427 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51968784427 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 51968784427 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 51968784427 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 51968784427 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 51968784427 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 51968784427 | Atomaton Runner / run | `issue comment` | 1 |  |  |  |
| 51968784427 | Atomaton Runner / run | `issue view` | 1 |  |  |  |
| 51968784427 | Atomaton Runner / run | `label create` | 1 |  |  |  |
| 51968784427 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| **51970067450#1** |  |  | 8 | 1 |  |  |
| 51970067450 | Atomaton Manual Comment / parse | `run list` | 4 |  |  |  |
| 51970067450 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 51970067450 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51970067450 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| **51970075929#1** |  |  | 96 | 28 | 28 | 6 |
| 51970075929 | Atomaton Manual Comment / parse | `run list` | 4 |  |  |  |
| 51970075929 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 51970075929 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 51970075929 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51970075929 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| 51970075929 | Atomaton Manual Comment / run | `api graphql` | 19 |  |  |  |
| 51970075929 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/comments` | 19 |  |  |  |
| 51970075929 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n` | 15 |  |  |  |
| 51970075929 | Atomaton Manual Comment / run | `run list` | 12 |  |  |  |
| 51970075929 | Atomaton Manual Comment / run | `api repos/:repo/collaborators/yuma-seno/permission` | 7 |  |  |  |
| 51970075929 | Atomaton Manual Comment / run | `api rate_limit` | 2 |  |  |  |
| 51970075929 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/labels` | 2 |  |  |  |
| 51970075929 | Atomaton Manual Comment / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 51970075929 | Atomaton Manual Comment / run | `label create` | 2 |  |  |  |
| 51970075929 | Atomaton Manual Comment / run | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51970075929 | Atomaton Manual Comment / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 51970075929 | Atomaton Manual Comment / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-543` | 1 |  |  |  |
| 51970075929 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/labels/atomaton%2Fin-progress` | 1 |  |  |  |
| 51970075929 | Atomaton Manual Comment / run | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |  |  |  |
| 51970075929 | Atomaton Manual Comment / run | `pr list` | 1 |  |  |  |
| **51970512239#1** |  |  | 33 | 6 |  |  |
| 51970512239 | Atomaton Validate PR / machinery | `release download` | 2 |  |  |  |
| 51970512239 | Atomaton Validate PR / machinery | `api repos/:repo/compare/dffd7fcda78ad762fa9f9faf7debf359f8137b2b...db8a7698d6c52ea4bc5d83228b19b74ebeb0a883` | 1 |  |  |  |
| 51970512239 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 51970512239 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 9 |  |  |  |
| 51970512239 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 51970512239 | Atomaton Validate PR / validate | `pr view` | 3 |  |  |  |
| 51970512239 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 51970512239 | Atomaton Validate PR / validate | `api repos/:repo/commits/db8a7698d6c52ea4bc5d83228b19b74ebeb0a883/check-runs` | 2 |  |  |  |
| 51970512239 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51970512239 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51970512239 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51970512239 | Atomaton Validate PR / validate | `api repos/:repo/compare/dffd7fcda78ad762fa9f9faf7debf359f8137b2b...db8a7698d6c52ea4bc5d83228b19b74ebeb0a883` | 1 |  |  |  |
| 51970512239 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51970512239 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| 51970512239 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 51970512239 | Atomaton Validate PR / validate | `run view` | 1 |  |  |  |
| 51970512239 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **51970848576#1** |  |  | 18 | 1 |  |  |
| 51970848576 | Atomaton Validate PR / machinery | `release download` | 2 |  |  |  |
| 51970848576 | Atomaton Validate PR / machinery | `api repos/:repo/compare/dffd7fcda78ad762fa9f9faf7debf359f8137b2b...db8a7698d6c52ea4bc5d83228b19b74ebeb0a883` | 1 |  |  |  |
| 51970848576 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 51970848576 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 51970848576 | Atomaton Validate PR / validate | `api repos/:repo/commits/db8a7698d6c52ea4bc5d83228b19b74ebeb0a883/check-runs` | 2 |  |  |  |
| 51970848576 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51970848576 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51970848576 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51970848576 | Atomaton Validate PR / validate | `api repos/:repo/compare/dffd7fcda78ad762fa9f9faf7debf359f8137b2b...db8a7698d6c52ea4bc5d83228b19b74ebeb0a883` | 1 |  |  |  |
| 51970848576 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51970848576 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 51970848576 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51970848576 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51971090815#1** |  |  | 3 | 0 |  |  |
| 51971090815 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 51971090815 | Atomaton Check / signal-validation | `api repos/:repo/commits/db8a7698d6c52ea4bc5d83228b19b74ebeb0a883/check-runs` | 1 |  |  |  |
| 51971090815 | Atomaton Check / signal-validation | `pr view` | 1 |  |  |  |
| **51971317893#1** |  |  | 18 | 1 |  |  |
| 51971317893 | Atomaton Validate PR / machinery | `release download` | 2 |  |  |  |
| 51971317893 | Atomaton Validate PR / machinery | `api repos/:repo/compare/41c9cdc30a085691f577ae9af1d66729f46e9cee...abfed79ed75f95d4e4e99e122d1bfc6819cc9b72` | 1 |  |  |  |
| 51971317893 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 51971317893 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 51971317893 | Atomaton Validate PR / validate | `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` | 2 |  |  |  |
| 51971317893 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51971317893 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51971317893 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51971317893 | Atomaton Validate PR / validate | `api repos/:repo/compare/41c9cdc30a085691f577ae9af1d66729f46e9cee...abfed79ed75f95d4e4e99e122d1bfc6819cc9b72` | 1 |  |  |  |
| 51971317893 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51971317893 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 51971317893 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51971317893 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51970732443#1** |  |  | 168 | 29 | 66 | 24 |
| 51970732443 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 43 |  |  |  |
| 51970732443 | Atomaton Runner / run | `run list` | 18 |  |  |  |
| 51970732443 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 17 |  |  |  |
| 51970732443 | Atomaton Runner / run | `pr view` | 12 |  |  |  |
| 51970732443 | Atomaton Runner / run | `api graphql` | 10 |  |  |  |
| 51970732443 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 7 |  |  |  |
| 51970732443 | Atomaton Runner / run | `api repos/:repo/rules/branches/main` | 6 |  |  |  |
| 51970732443 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 5 |  |  |  |
| 51970732443 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n/jobs` | 5 |  |  |  |
| 51970732443 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 5 |  |  |  |
| 51970732443 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 4 |  |  |  |
| 51970732443 | Atomaton Runner / run | `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` | 4 |  |  |  |
| 51970732443 | Atomaton Runner / run | `workflow run` | 4 |  |  |  |
| 51970732443 | Atomaton Runner / run | `api repos/:repo/actions/jobs/:n/logs` | 3 |  |  |  |
| 51970732443 | Atomaton Runner / run | `api repos/:repo/compare/main...abfed79ed75f95d4e4e99e122d1bfc6819cc9b72` | 3 |  |  |  |
| 51970732443 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 51970732443 | Atomaton Runner / run | `api repos/:repo/collaborators` | 2 |  |  |  |
| 51970732443 | Atomaton Runner / run | `api repos/:repo/commits/db8a7698d6c52ea4bc5d83228b19b74ebeb0a883/check-runs` | 2 |  |  |  |
| 51970732443 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 2 |  |  |  |
| 51970732443 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 2 |  |  |  |
| 51970732443 | Atomaton Runner / run | `issue list` | 2 |  |  |  |
| 51970732443 | Atomaton Runner / run | `issue view` | 2 |  |  |  |
| 51970732443 | Atomaton Runner / run | `api repos/:repo/compare/main...db8a7698d6c52ea4bc5d83228b19b74ebeb0a883` | 1 |  |  |  |
| 51970732443 | Atomaton Runner / run | `api repos/:repo/issues` | 1 |  |  |  |
| 51970732443 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 51970732443 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 51970732443 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| 51970732443 | Atomaton Runner / run | `issue create` | 1 |  |  |  |
| 51970732443 | Atomaton Runner / run | `label create` | 1 |  |  |  |
| 51970732443 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| **51971589226#1** |  |  | 2 | 0 |  |  |
| 51971589226 | Atomaton Check / atomaton-check | `api repos/:repo/commits/:sha/branches-where-head` | 1 |  |  |  |
| 51971589226 | Atomaton Check / signal-validation | `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` | 1 |  |  |  |
| **51971639162#1** |  |  | 48 | 11 |  |  |
| 51971639162 | Atomaton Validate PR / machinery | `release download` | 2 |  |  |  |
| 51971639162 | Atomaton Validate PR / machinery | `api repos/:repo/compare/41c9cdc30a085691f577ae9af1d66729f46e9cee...abfed79ed75f95d4e4e99e122d1bfc6819cc9b72` | 1 |  |  |  |
| 51971639162 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 51971639162 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 9 |  |  |  |
| 51971639162 | Atomaton Validate PR / validate | `run list` | 8 |  |  |  |
| 51971639162 | Atomaton Validate PR / validate | `api graphql` | 4 |  |  |  |
| 51971639162 | Atomaton Validate PR / validate | `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` | 3 |  |  |  |
| 51971639162 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 3 |  |  |  |
| 51971639162 | Atomaton Validate PR / validate | `pr view` | 3 |  |  |  |
| 51971639162 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 51971639162 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 2 |  |  |  |
| 51971639162 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 2 |  |  |  |
| 51971639162 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51971639162 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51971639162 | Atomaton Validate PR / validate | `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/statuses` | 1 |  |  |  |
| 51971639162 | Atomaton Validate PR / validate | `api repos/:repo/compare/41c9cdc30a085691f577ae9af1d66729f46e9cee...abfed79ed75f95d4e4e99e122d1bfc6819cc9b72` | 1 |  |  |  |
| 51971639162 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51971639162 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| 51971639162 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| **51971665398#1** |  |  | 10 | 2 |  |  |
| 51971665398 | Atomaton Manual Comment / parse | `run list` | 4 |  |  |  |
| 51971665398 | Atomaton Manual Comment / parse | `api repos/:repo/collaborators/yuma-seno/permission` | 2 |  |  |  |
| 51971665398 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n/comments` | 2 |  |  |  |
| 51971665398 | Atomaton Manual Comment / parse | `api repos/:repo/issues/:n` | 1 |  |  |  |
| 51971665398 | Atomaton Manual Comment / parse | `api repos/:repo/issues/comments/:n` | 1 |  |  |  |
| **51971448512#1** |  |  | 104 | 28 | 41 | 12 |
| 51971448512 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 17 |  |  |  |
| 51971448512 | Atomaton Runner / run | `run list` | 16 |  |  |  |
| 51971448512 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 11 |  |  |  |
| 51971448512 | Atomaton Runner / run | `pr view` | 9 |  |  |  |
| 51971448512 | Atomaton Runner / run | `api repos/:repo/pulls/:n/files` | 6 |  |  |  |
| 51971448512 | Atomaton Runner / run | `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` | 5 |  |  |  |
| 51971448512 | Atomaton Runner / run | `api repos/:repo/rules/branches/main` | 5 |  |  |  |
| 51971448512 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 4 |  |  |  |
| 51971448512 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 4 |  |  |  |
| 51971448512 | Atomaton Runner / run | `api graphql` | 3 |  |  |  |
| 51971448512 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n/jobs` | 3 |  |  |  |
| 51971448512 | Atomaton Runner / run | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 3 |  |  |  |
| 51971448512 | Atomaton Runner / run | `api repos/:repo/compare/main...abfed79ed75f95d4e4e99e122d1bfc6819cc9b72` | 3 |  |  |  |
| 51971448512 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 3 |  |  |  |
| 51971448512 | Atomaton Runner / run | `api repos/:repo/pulls/:n` | 3 |  |  |  |
| 51971448512 | Atomaton Runner / run | `api rate_limit` | 2 |  |  |  |
| 51971448512 | Atomaton Runner / run | `workflow run` | 2 |  |  |  |
| 51971448512 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 51971448512 | Atomaton Runner / run | `api repos/:repo/commits/abfed79/check-runs` | 1 |  |  |  |
| 51971448512 | Atomaton Runner / run | `api repos/:repo/commits/atomaton/update-v0.45.48/check-runs` | 1 |  |  |  |
| 51971448512 | Atomaton Runner / run | `api repos/:repo/pulls/:n/comments` | 1 |  |  |  |
| 51971448512 | Atomaton Runner / run | `api repos/:repo/pulls/:n/reviews` | 1 |  |  |  |
| **51971858949#1** |  |  | 24 | 5 |  |  |
| 51971858949 | Atomaton Validate PR / machinery | `release download` | 2 |  |  |  |
| 51971858949 | Atomaton Validate PR / machinery | `api repos/:repo/compare/41c9cdc30a085691f577ae9af1d66729f46e9cee...abfed79ed75f95d4e4e99e122d1bfc6819cc9b72` | 1 |  |  |  |
| 51971858949 | Atomaton Validate PR / machinery | `pr view` | 1 |  |  |  |
| 51971858949 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 5 |  |  |  |
| 51971858949 | Atomaton Validate PR / validate | `pr view` | 3 |  |  |  |
| 51971858949 | Atomaton Validate PR / validate | `release download` | 3 |  |  |  |
| 51971858949 | Atomaton Validate PR / validate | `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` | 2 |  |  |  |
| 51971858949 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51971858949 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51971858949 | Atomaton Validate PR / validate | `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/statuses` | 1 |  |  |  |
| 51971858949 | Atomaton Validate PR / validate | `api repos/:repo/compare/41c9cdc30a085691f577ae9af1d66729f46e9cee...abfed79ed75f95d4e4e99e122d1bfc6819cc9b72` | 1 |  |  |  |
| 51971858949 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51971858949 | Atomaton Validate PR / validate | `issue list` | 1 |  |  |  |
| **51972329539#1** |  |  | 164 | 51 | 57 | 12 |
| 51972329539 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n/comments` | 53 |  |  |  |
| 51972329539 | Atomaton Patrol / patrol | `api graphql` | 15 |  |  |  |
| 51972329539 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs/:n` | 6 |  |  |  |
| 51972329539 | Atomaton Patrol / patrol | `api repos/:repo/issues/:n` | 6 |  |  |  |
| 51972329539 | Atomaton Patrol / patrol | `api repos/:repo/issues` | 4 |  |  |  |
| 51972329539 | Atomaton Patrol / patrol | `run list` | 4 |  |  |  |
| 51972329539 | Atomaton Patrol / patrol | `api rate_limit` | 3 |  |  |  |
| 51972329539 | Atomaton Patrol / patrol | `issue list` | 2 |  |  |  |
| 51972329539 | Atomaton Patrol / patrol | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51972329539 | Atomaton Patrol / patrol | `api repos/:repo/collaborators/yuma-seno/permission` | 1 |  |  |  |
| 51972329539 | Atomaton Patrol / patrol | `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` | 1 |  |  |  |
| 51972329539 | Atomaton Patrol / patrol | `pr view` | 1 |  |  |  |
| 51972329539 | Atomaton Patrol / prune-rescue | `api repos/:repo/git/matching-refs/heads/atomaton/rescue/` | 1 |  |  |  |
| 51972329539 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts/:n/zip` | 35 |  |  |  |
| 51972329539 | Atomaton Patrol / collect | `api repos/:repo/actions/artifacts` | 3 |  |  |  |
| 51972329539 | Atomaton Patrol / collect | `api rate_limit` | 2 |  |  |  |
| 51972329539 | Atomaton Patrol / collect | `api repos/:repo/issues/comments` | 1 |  |  |  |
| 51972329539 | Atomaton Patrol / dashboard | `api graphql` | 23 |  |  |  |
| 51972329539 | Atomaton Patrol / dashboard | `api rate_limit` | 2 |  |  |  |
| **51971262932#1** |  |  | 126 | 25 | 116 | 42 |
| 51971262932 | Atomaton Runner / run | `api repos/:repo/issues/:n/comments` | 41 |  |  |  |
| 51971262932 | Atomaton Runner / run | `api graphql` | 28 |  |  |  |
| 51971262932 | Atomaton Runner / run | `api repos/:repo/issues/:n` | 19 |  |  |  |
| 51971262932 | Atomaton Runner / run | `run list` | 12 |  |  |  |
| 51971262932 | Atomaton Runner / run | `api rate_limit` | 4 |  |  |  |
| 51971262932 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n` | 3 |  |  |  |
| 51971262932 | Atomaton Runner / run | `api repos/:repo/issues/comments/:n` | 3 |  |  |  |
| 51971262932 | Atomaton Runner / run | `api repos/:repo/actions/jobs/:n/logs` | 2 |  |  |  |
| 51971262932 | Atomaton Runner / run | `api repos/:repo/actions/runs/:n/jobs` | 2 |  |  |  |
| 51971262932 | Atomaton Runner / run | `api search/issues` | 2 |  |  |  |
| 51971262932 | Atomaton Runner / run | `issue view` | 2 |  |  |  |
| 51971262932 | Atomaton Runner / run | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51971262932 | Atomaton Runner / run | `api repos/:repo/collaborators` | 1 |  |  |  |
| 51971262932 | Atomaton Runner / run | `api repos/:repo/git/matching-refs/heads/atomaton/issue-550` | 1 |  |  |  |
| 51971262932 | Atomaton Runner / run | `api repos/:repo/issues` | 1 |  |  |  |
| 51971262932 | Atomaton Runner / run | `api repos/:repo/issues/:n/labels` | 1 |  |  |  |
| 51971262932 | Atomaton Runner / run | `label create` | 1 |  |  |  |
| 51971262932 | Atomaton Runner / run | `pr list` | 1 |  |  |  |
| 51971262932 | Atomaton Runner / run | `workflow run` | 1 |  |  |  |
| **51972693243#1** |  |  | 9 | 0 |  |  |
| 51972693243 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51972693243 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/commits/abfed79ed75f95d4e4e99e122d1bfc6819cc9b72/check-runs` | 1 |  |  |  |
| 51972693243 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/issues/:n/labels/atomaton%2Fwaiting-for-person` | 1 |  |  |  |
| 51972693243 | Atomaton PR Closed / strip-turn-labels | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51972693243 | Atomaton PR Closed / strip-turn-labels | `pr view` | 1 |  |  |  |
| 51972693243 | Atomaton PR Closed / stop-run | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51972693243 | Atomaton PR Closed / reinvoke-origin-agent | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51972693243 | Atomaton PR Closed / reinvoke-origin-agent | `pr view` | 1 |  |  |  |
| **51972989551#1** |  |  | 9 | 1 |  |  |
| 51972989551 | Atomaton Validate PR / validate | `api repos/:repo/commits/f90cdaf814d57277831df1134d9c0a825bdbbb25/check-runs` | 2 |  |  |  |
| 51972989551 | Atomaton Validate PR / validate | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51972989551 | Atomaton Validate PR / validate | `api repos/:repo/check-runs` | 1 |  |  |  |
| 51972989551 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51972989551 | Atomaton Validate PR / validate | `issue comment` | 1 |  |  |  |
| 51972989551 | Atomaton Validate PR / validate | `pr view` | 1 |  |  |  |
| 51972989551 | Atomaton Validate PR / validate | `workflow run` | 1 |  |  |  |
| 51972989551 | Atomaton Validate PR / validate | `workflow view` | 1 |  |  |  |
| **51973626290#1** |  |  | 28 | 3 |  |  |
| 51973626290 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n/comments` | 3 |  |  |  |
| 51973626290 | Atomaton Validate PR / validate | `api repos/:repo/commits/f90cdaf814d57277831df1134d9c0a825bdbbb25/check-runs` | 2 |  |  |  |
| 51973626290 | Atomaton Validate PR / validate | `api repos/:repo/issues/:n` | 2 |  |  |  |
| 51973626290 | Atomaton Validate PR / validate | `pr view` | 2 |  |  |  |
| 51973626290 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n` | 1 |  |  |  |
| 51973626290 | Atomaton Validate PR / validate | `api repos/:repo/actions/runs/:n/jobs` | 1 |  |  |  |
| 51973626290 | Atomaton Validate PR / validate | `api repos/:repo/check-runs/:n` | 1 |  |  |  |
| 51973626290 | Atomaton Validate PR / validate | `api repos/:repo/commits/f90cdaf814d57277831df1134d9c0a825bdbbb25/statuses` | 1 |  |  |  |
| 51973626290 | Atomaton Validate PR / validate | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51973626290 | Atomaton Validate PR / auto-merge | `pr view` | 2 |  |  |  |
| 51973626290 | Atomaton Validate PR / auto-merge | `api repos/:repo/actions/runs` | 1 |  |  |  |
| 51973626290 | Atomaton Validate PR / auto-merge | `api repos/:repo/actions/workflows/atomaton-check.yml/runs` | 1 |  |  |  |
| 51973626290 | Atomaton Validate PR / auto-merge | `api repos/:repo/commits/f90cdaf814d57277831df1134d9c0a825bdbbb25/check-runs` | 1 |  |  |  |
| 51973626290 | Atomaton Validate PR / auto-merge | `api repos/:repo/commits/f90cdaf814d57277831df1134d9c0a825bdbbb25/statuses` | 1 |  |  |  |
| 51973626290 | Atomaton Validate PR / auto-merge | `api repos/:repo/compare/main...f90cdaf814d57277831df1134d9c0a825bdbbb25` | 1 |  |  |  |
| 51973626290 | Atomaton Validate PR / auto-merge | `api repos/:repo/issues/:n/comments` | 1 |  |  |  |
| 51973626290 | Atomaton Validate PR / auto-merge | `api repos/:repo/pulls` | 1 |  |  |  |
| 51973626290 | Atomaton Validate PR / auto-merge | `api repos/:repo/pulls/:n/files` | 1 |  |  |  |
| 51973626290 | Atomaton Validate PR / auto-merge | `api repos/:repo/rules/branches/main` | 1 |  |  |  |
| 51973626290 | Atomaton Validate PR / auto-merge | `pr merge` | 1 |  |  |  |
| 51973626290 | Atomaton Validate PR / auto-merge | `workflow run` | 1 |  |  |  |
| 51973626290 | Atomaton Validate PR / auto-merge | `workflow view` | 1 |  |  |  |
