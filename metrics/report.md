# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-18.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 688 | 2% | 67 | 6,191 | 7 | 9.0 |
| Last 30 days | 1,074 | 1.8% | 93 | 6,191 | 9 | 9.0 |
| Last year | 1,074 | 1.8% | 93 | 6,191 | 9 | 9.0 |
| All time | 1,074 | 1.8% | 93 | 6,191 | 9 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 1,055 |
| `failed` | 16 |
| `stopped` | 2 |
| `context_limit` | 1 |

## Last 7 days

262 sessions.

**Ran to an end without a report:** 57 of 256 sessions whose last run the core recorded as `completed` — 22.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**432,843,379 tokens** over 304 runs that reported them, **99.2% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93% of that prompt was served from cache**, over the 303 of 304 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 577,243 | 3,005,482 | 14,086,999 | 27,016,300 | 432,843,379 |
| messages per session | 73 | 209 | 442 | 1,458 | 27,007 |

| agent | sessions | share |
| --- | ---: | ---: |
| `engineer` | 91 | 34.7% |
| `reviewer` | 90 | 34.4% |
| `atomaton` | 66 | 25.2% |
| `architect` | 11 | 4.2% |
| `designer` | 4 | 1.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 5,841 | 176 | 107 | 3% |
| `read` | 2,190 | 22 | 1 | 1% |
| `grep` | 1,188 | 5 | 0 | 0.4% |
| `edit` | 938 | 28 | 0 | 3% |
| `fetch` | 319 | 25 | 0 | 7.8% |
| `get_issue_comments` | 236 | 1 | 1 | 0.4% |
| `commit_and_push` | 189 | 20 | 0 | 10.6% |
| `get_check_runs` | 184 | 3 | 0 | 1.6% |
| `get_issue` | 180 | 0 | 0 | 0% |
| `check_merge_readiness` | 178 | 1 | 0 | 0.6% |
| `get_pr` | 172 | 0 | 0 | 0% |
| `create_pr` | 147 | 20 | 0 | 13.6% |
| `write` | 134 | 4 | 0 | 3% |
| `load_skill` | 125 | 0 | 0 | 0% |
| `merge_pr` | 106 | 0 | 0 | 0% |
| `get_branch` | 104 | 1 | 0 | 1% |
| `request_close_issue` | 91 | 5 | 0 | 5.5% |
| `get_pr_diff` | 86 | 0 | 0 | 0% |
| `glob` | 74 | 0 | 0 | 0% |
| `list` | 74 | 0 | 0 | 0% |
| `get_pr_reviews` | 72 | 0 | 0 | 0% |
| `create_sub_issue` | 63 | 6 | 0 | 9.5% |
| `list_pr_review_comments` | 54 | 0 | 0 | 0% |
| `update_pr` | 46 | 1 | 0 | 2.2% |
| `launch_sub_agent` | 36 | 1 | 0 | 2.8% |
| `search_issues` | 36 | 0 | 0 | 0% |
| `search_code` | 28 | 0 | 0 | 0% |
| `publish_draft` | 23 | 0 | 0 | 0% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `merge_base_into_branch` | 19 | 4 | 0 | 21.1% |
| `delegate` | 10 | 0 | 0 | 0% |
| `sync_branch` | 10 | 5 | 0 | 50% |
| `create_root_issue` | 6 | 0 | 0 | 0% |
| `delegate_readonly` | 6 | 0 | 0 | 0% |
| `delegate_readonly_large` | 6 | 0 | 0 | 0% |
| `list_issues` | 5 | 0 | 0 | 0% |
| `search_remote_code` | 5 | 1 | 0 | 20% |
| `delegate_large` | 4 | 0 | 0 | 0% |
| `attach_file` | 2 | 2 | 0 | 100% |
| `get_job_log` | 1 | 0 | 0 | 0% |
| `get_workflow_run` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,649 | 62.5% |
| `verify` | 882 | 15.1% |
| `search` | 528 | 9% |
| `edit` | 523 | 9% |
| `open` | 259 | 4.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 98 | 78.4% |
| `web-search` | 15 | 12% |
| `invariant-shape` | 3 | 2.4% |
| `visual-design` | 3 | 2.4% |
| `vector-design` | 2 | 1.6% |
| `agent-prompt-surface` | 1 | 0.8% |
| `environment` | 1 | 0.8% |
| `reference-repos` | 1 | 0.8% |
| `secrets-in-a-check` | 1 | 0.8% |

## Last 30 days

454 sessions.

**Ran to an end without a report:** 116 of 448 sessions whose last run the core recorded as `completed` — 25.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**762,576,029 tokens** over 498 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the 497 of 498 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 811,750 | 3,221,844 | 14,086,999 | 27,016,300 | 762,576,029 |
| messages per session | 86 | 216 | 350 | 1,458 | 49,409 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 163 | 35.9% |
| `engineer` | 145 | 31.9% |
| `atomaton` | 131 | 28.9% |
| `architect` | 11 | 2.4% |
| `designer` | 4 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,420 | 320 | 183 | 3.1% |
| `read` | 4,561 | 43 | 2 | 0.9% |
| `grep` | 2,651 | 21 | 1 | 0.8% |
| `edit` | 1,806 | 43 | 0 | 2.4% |
| `fetch` | 452 | 35 | 0 | 7.7% |
| `get_issue_comments` | 386 | 1 | 1 | 0.3% |
| `get_check_runs` | 349 | 7 | 0 | 2% |
| `get_pr` | 341 | 2 | 0 | 0.6% |
| `commit_and_push` | 325 | 27 | 0 | 8.3% |
| `check_merge_readiness` | 322 | 1 | 0 | 0.3% |
| `get_issue` | 293 | 0 | 0 | 0% |
| `list` | 277 | 1 | 0 | 0.4% |
| `write` | 270 | 13 | 0 | 4.8% |
| `load_skill` | 246 | 0 | 0 | 0% |
| `create_pr` | 235 | 24 | 0 | 10.2% |
| `get_branch` | 188 | 1 | 0 | 0.5% |
| `get_pr_diff` | 180 | 1 | 0 | 0.6% |
| `glob` | 170 | 0 | 0 | 0% |
| `merge_pr` | 167 | 1 | 0 | 0.6% |
| `request_close_issue` | 159 | 6 | 0 | 3.8% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `search_code` | 91 | 0 | 0 | 0% |
| `create_sub_issue` | 88 | 8 | 0 | 9.1% |
| `search_issues` | 54 | 0 | 0 | 0% |
| `launch_sub_agent` | 50 | 1 | 0 | 2% |
| `merge_base_into_branch` | 43 | 6 | 0 | 14% |
| `list_prs` | 42 | 0 | 0 | 0% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 20 | 2 | 0 | 10% |
| `sync_branch` | 19 | 7 | 0 | 36.8% |
| `delegate` | 17 | 1 | 0 | 5.9% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `delegate_readonly` | 10 | 0 | 0 | 0% |
| `list_issues` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `delegate_large` | 7 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `get_job_log` | 1 | 0 | 0 | 0% |
| `get_workflow_run` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 6,962 | 66.8% |
| `edit` | 1,209 | 11.6% |
| `verify` | 962 | 9.2% |
| `search` | 860 | 8.3% |
| `open` | 427 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 211 | 85.8% |
| `web-search` | 18 | 7.3% |
| `environment` | 4 | 1.6% |
| `invariant-shape` | 4 | 1.6% |
| `visual-design` | 3 | 1.2% |
| `vector-design` | 2 | 0.8% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |

## Last year

454 sessions.

**Ran to an end without a report:** 116 of 448 sessions whose last run the core recorded as `completed` — 25.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**762,576,029 tokens** over 498 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the 497 of 498 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 811,750 | 3,221,844 | 14,086,999 | 27,016,300 | 762,576,029 |
| messages per session | 86 | 216 | 350 | 1,458 | 49,409 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 163 | 35.9% |
| `engineer` | 145 | 31.9% |
| `atomaton` | 131 | 28.9% |
| `architect` | 11 | 2.4% |
| `designer` | 4 | 0.9% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,420 | 320 | 183 | 3.1% |
| `read` | 4,561 | 43 | 2 | 0.9% |
| `grep` | 2,651 | 21 | 1 | 0.8% |
| `edit` | 1,806 | 43 | 0 | 2.4% |
| `fetch` | 452 | 35 | 0 | 7.7% |
| `get_issue_comments` | 386 | 1 | 1 | 0.3% |
| `get_check_runs` | 349 | 7 | 0 | 2% |
| `get_pr` | 341 | 2 | 0 | 0.6% |
| `commit_and_push` | 325 | 27 | 0 | 8.3% |
| `check_merge_readiness` | 322 | 1 | 0 | 0.3% |
| `get_issue` | 293 | 0 | 0 | 0% |
| `list` | 277 | 1 | 0 | 0.4% |
| `write` | 270 | 13 | 0 | 4.8% |
| `load_skill` | 246 | 0 | 0 | 0% |
| `create_pr` | 235 | 24 | 0 | 10.2% |
| `get_branch` | 188 | 1 | 0 | 0.5% |
| `get_pr_diff` | 180 | 1 | 0 | 0.6% |
| `glob` | 170 | 0 | 0 | 0% |
| `merge_pr` | 167 | 1 | 0 | 0.6% |
| `request_close_issue` | 159 | 6 | 0 | 3.8% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `search_code` | 91 | 0 | 0 | 0% |
| `create_sub_issue` | 88 | 8 | 0 | 9.1% |
| `search_issues` | 54 | 0 | 0 | 0% |
| `launch_sub_agent` | 50 | 1 | 0 | 2% |
| `merge_base_into_branch` | 43 | 6 | 0 | 14% |
| `list_prs` | 42 | 0 | 0 | 0% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 20 | 2 | 0 | 10% |
| `sync_branch` | 19 | 7 | 0 | 36.8% |
| `delegate` | 17 | 1 | 0 | 5.9% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `delegate_readonly` | 10 | 0 | 0 | 0% |
| `list_issues` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `delegate_large` | 7 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `get_job_log` | 1 | 0 | 0 | 0% |
| `get_workflow_run` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 6,962 | 66.8% |
| `edit` | 1,209 | 11.6% |
| `verify` | 962 | 9.2% |
| `search` | 860 | 8.3% |
| `open` | 427 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 211 | 85.8% |
| `web-search` | 18 | 7.3% |
| `environment` | 4 | 1.6% |
| `invariant-shape` | 4 | 1.6% |
| `visual-design` | 3 | 1.2% |
| `vector-design` | 2 | 0.8% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |

## All time

475 sessions.

**Ran to an end without a report:** 116 of 448 sessions whose last run the core recorded as `completed` — 25.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 21 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**762,576,029 tokens** over 498 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the 497 of 498 runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 811,750 | 3,221,844 | 14,086,999 | 27,016,300 | 762,576,029 |
| messages per session | 80 | 211 | 350 | 1,458 | 49,530 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 164 | 34.5% |
| `engineer` | 161 | 33.9% |
| `atomaton` | 132 | 27.8% |
| `architect` | 11 | 2.3% |
| `designer` | 5 | 1.1% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,420 | 320 | 183 | 3.1% |
| `read` | 4,561 | 43 | 2 | 0.9% |
| `grep` | 2,651 | 21 | 1 | 0.8% |
| `edit` | 1,806 | 43 | 0 | 2.4% |
| `fetch` | 452 | 35 | 0 | 7.7% |
| `get_issue_comments` | 386 | 1 | 1 | 0.3% |
| `get_check_runs` | 349 | 7 | 0 | 2% |
| `get_pr` | 341 | 2 | 0 | 0.6% |
| `commit_and_push` | 325 | 27 | 0 | 8.3% |
| `check_merge_readiness` | 322 | 1 | 0 | 0.3% |
| `get_issue` | 293 | 0 | 0 | 0% |
| `list` | 277 | 1 | 0 | 0.4% |
| `write` | 270 | 13 | 0 | 4.8% |
| `load_skill` | 246 | 0 | 0 | 0% |
| `create_pr` | 235 | 24 | 0 | 10.2% |
| `get_branch` | 188 | 1 | 0 | 0.5% |
| `get_pr_diff` | 180 | 1 | 0 | 0.6% |
| `glob` | 170 | 0 | 0 | 0% |
| `merge_pr` | 167 | 1 | 0 | 0.6% |
| `request_close_issue` | 159 | 6 | 0 | 3.8% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `search_code` | 91 | 0 | 0 | 0% |
| `create_sub_issue` | 88 | 8 | 0 | 9.1% |
| `search_issues` | 54 | 0 | 0 | 0% |
| `launch_sub_agent` | 50 | 1 | 0 | 2% |
| `merge_base_into_branch` | 43 | 6 | 0 | 14% |
| `list_prs` | 42 | 0 | 0 | 0% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 20 | 2 | 0 | 10% |
| `sync_branch` | 19 | 7 | 0 | 36.8% |
| `delegate` | 17 | 1 | 0 | 5.9% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `delegate_readonly` | 10 | 0 | 0 | 0% |
| `list_issues` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_readonly_large` | 8 | 0 | 0 | 0% |
| `delegate_large` | 7 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |
| `get_job_log` | 1 | 0 | 0 | 0% |
| `get_workflow_run` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 6,962 | 66.8% |
| `edit` | 1,209 | 11.6% |
| `verify` | 962 | 9.2% |
| `search` | 860 | 8.3% |
| `open` | 427 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 211 | 85.8% |
| `web-search` | 18 | 7.3% |
| `environment` | 4 | 1.6% |
| `invariant-shape` | 4 | 1.6% |
| `visual-design` | 3 | 1.2% |
| `vector-design` | 2 | 0.8% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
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
- `screenshot`
