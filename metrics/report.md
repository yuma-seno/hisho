# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-16.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 848 | 1.7% | 91 | 6,191 | 9 | 9.0 |
| Last 30 days | 1,009 | 1.9% | 96 | 6,191 | 10 | 9.3 |
| Last year | 1,009 | 1.9% | 96 | 6,191 | 10 | 9.3 |
| All time | 1,009 | 1.9% | 96 | 6,191 | 10 | 9.3 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 990 |
| `failed` | 16 |
| `stopped` | 2 |
| `context_limit` | 1 |

## Last 7 days

332 sessions.

**Ran to an end without a report:** 98 of 326 sessions whose last run the core recorded as `completed` — 30.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**643,177,063 tokens** over 384 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 866,211 | 3,345,562 | 15,220,824 | 27,016,300 | 643,177,063 |
| messages per session | 101 | 220 | 355 | 1,458 | 39,867 |

| agent | sessions | share |
| --- | ---: | ---: |
| `engineer` | 118 | 35.5% |
| `reviewer` | 111 | 33.4% |
| `atomaton` | 94 | 28.3% |
| `architect` | 5 | 1.5% |
| `designer` | 4 | 1.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 8,785 | 248 | 133 | 2.8% |
| `read` | 3,594 | 32 | 0 | 0.9% |
| `grep` | 1,979 | 11 | 0 | 0.6% |
| `edit` | 1,511 | 29 | 0 | 1.9% |
| `fetch` | 375 | 27 | 0 | 7.2% |
| `get_issue_comments` | 321 | 1 | 1 | 0.3% |
| `get_check_runs` | 286 | 4 | 0 | 1.4% |
| `get_pr` | 258 | 0 | 0 | 0% |
| `commit_and_push` | 255 | 22 | 0 | 8.6% |
| `check_merge_readiness` | 252 | 1 | 0 | 0.4% |
| `get_issue` | 243 | 0 | 0 | 0% |
| `write` | 203 | 8 | 0 | 3.9% |
| `load_skill` | 179 | 0 | 0 | 0% |
| `create_pr` | 169 | 10 | 0 | 5.9% |
| `get_branch` | 157 | 1 | 0 | 0.6% |
| `get_pr_diff` | 145 | 0 | 0 | 0% |
| `merge_pr` | 128 | 0 | 0 | 0% |
| `list` | 125 | 0 | 0 | 0% |
| `request_close_issue` | 115 | 5 | 0 | 4.3% |
| `get_pr_reviews` | 112 | 0 | 0 | 0% |
| `glob` | 99 | 0 | 0 | 0% |
| `create_sub_issue` | 71 | 7 | 0 | 9.9% |
| `update_pr` | 71 | 1 | 0 | 1.4% |
| `list_pr_review_comments` | 69 | 0 | 0 | 0% |
| `search_code` | 69 | 0 | 0 | 0% |
| `merge_base_into_branch` | 41 | 6 | 0 | 14.6% |
| `launch_sub_agent` | 39 | 1 | 0 | 2.6% |
| `search_issues` | 37 | 0 | 0 | 0% |
| `list_prs` | 32 | 0 | 0 | 0% |
| `publish_draft` | 24 | 0 | 0 | 0% |
| `delegate` | 15 | 1 | 0 | 6.7% |
| `sync_branch` | 15 | 6 | 0 | 40% |
| `create_root_issue` | 9 | 0 | 0 | 0% |
| `search_remote_code` | 9 | 4 | 0 | 44.4% |
| `list_issues` | 7 | 0 | 0 | 0% |
| `delegate_large` | 6 | 0 | 0 | 0% |
| `attach_file` | 4 | 4 | 0 | 100% |
| `delegate_readonly` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,722 | 65.1% |
| `edit` | 984 | 11.2% |
| `verify` | 931 | 10.6% |
| `search` | 766 | 8.7% |
| `open` | 382 | 4.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 150 | 83.8% |
| `web-search` | 16 | 8.9% |
| `invariant-shape` | 4 | 2.2% |
| `visual-design` | 3 | 1.7% |
| `vector-design` | 2 | 1.1% |
| `agent-prompt-surface` | 1 | 0.6% |
| `environment` | 1 | 0.6% |
| `reference-repos` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |

## Last 30 days

415 sessions.

**Ran to an end without a report:** 114 of 409 sessions whose last run the core recorded as `completed` — 27.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**754,021,092 tokens** over 468 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 879,108 | 3,300,011 | 14,086,999 | 27,016,300 | 754,021,092 |
| messages per session | 94 | 218 | 350 | 1,458 | 48,161 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 147 | 35.4% |
| `engineer` | 134 | 32.3% |
| `atomaton` | 125 | 30.1% |
| `architect` | 5 | 1.2% |
| `designer` | 4 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,293 | 309 | 174 | 3% |
| `read` | 4,492 | 43 | 1 | 1% |
| `grep` | 2,584 | 19 | 1 | 0.7% |
| `edit` | 1,784 | 35 | 0 | 2% |
| `fetch` | 452 | 35 | 0 | 7.7% |
| `get_issue_comments` | 385 | 1 | 1 | 0.3% |
| `get_check_runs` | 348 | 7 | 0 | 2% |
| `get_pr` | 339 | 2 | 0 | 0.6% |
| `commit_and_push` | 312 | 27 | 0 | 8.7% |
| `check_merge_readiness` | 306 | 1 | 0 | 0.3% |
| `get_issue` | 289 | 0 | 0 | 0% |
| `write` | 269 | 13 | 0 | 4.8% |
| `list` | 268 | 1 | 0 | 0.4% |
| `load_skill` | 240 | 0 | 0 | 0% |
| `create_pr` | 207 | 14 | 0 | 6.8% |
| `get_branch` | 188 | 1 | 0 | 0.5% |
| `get_pr_diff` | 179 | 1 | 0 | 0.6% |
| `glob` | 158 | 0 | 0 | 0% |
| `merge_pr` | 152 | 1 | 0 | 0.7% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `request_close_issue` | 144 | 6 | 0 | 4.2% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `search_code` | 84 | 0 | 0 | 0% |
| `create_sub_issue` | 77 | 8 | 0 | 10.4% |
| `search_issues` | 45 | 0 | 0 | 0% |
| `launch_sub_agent` | 43 | 1 | 0 | 2.3% |
| `merge_base_into_branch` | 43 | 6 | 0 | 14% |
| `list_prs` | 42 | 0 | 0 | 0% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 20 | 2 | 0 | 10% |
| `sync_branch` | 19 | 7 | 0 | 36.8% |
| `delegate` | 17 | 1 | 0 | 5.9% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `list_issues` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_large` | 7 | 0 | 0 | 0% |
| `delegate_readonly` | 5 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 6,863 | 66.7% |
| `edit` | 1,186 | 11.5% |
| `verify` | 962 | 9.3% |
| `search` | 859 | 8.3% |
| `open` | 423 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 205 | 85.4% |
| `web-search` | 18 | 7.5% |
| `environment` | 4 | 1.7% |
| `invariant-shape` | 4 | 1.7% |
| `visual-design` | 3 | 1.3% |
| `vector-design` | 2 | 0.8% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |

## Last year

415 sessions.

**Ran to an end without a report:** 114 of 409 sessions whose last run the core recorded as `completed` — 27.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**754,021,092 tokens** over 468 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 879,108 | 3,300,011 | 14,086,999 | 27,016,300 | 754,021,092 |
| messages per session | 94 | 218 | 350 | 1,458 | 48,161 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 147 | 35.4% |
| `engineer` | 134 | 32.3% |
| `atomaton` | 125 | 30.1% |
| `architect` | 5 | 1.2% |
| `designer` | 4 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,293 | 309 | 174 | 3% |
| `read` | 4,492 | 43 | 1 | 1% |
| `grep` | 2,584 | 19 | 1 | 0.7% |
| `edit` | 1,784 | 35 | 0 | 2% |
| `fetch` | 452 | 35 | 0 | 7.7% |
| `get_issue_comments` | 385 | 1 | 1 | 0.3% |
| `get_check_runs` | 348 | 7 | 0 | 2% |
| `get_pr` | 339 | 2 | 0 | 0.6% |
| `commit_and_push` | 312 | 27 | 0 | 8.7% |
| `check_merge_readiness` | 306 | 1 | 0 | 0.3% |
| `get_issue` | 289 | 0 | 0 | 0% |
| `write` | 269 | 13 | 0 | 4.8% |
| `list` | 268 | 1 | 0 | 0.4% |
| `load_skill` | 240 | 0 | 0 | 0% |
| `create_pr` | 207 | 14 | 0 | 6.8% |
| `get_branch` | 188 | 1 | 0 | 0.5% |
| `get_pr_diff` | 179 | 1 | 0 | 0.6% |
| `glob` | 158 | 0 | 0 | 0% |
| `merge_pr` | 152 | 1 | 0 | 0.7% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `request_close_issue` | 144 | 6 | 0 | 4.2% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `search_code` | 84 | 0 | 0 | 0% |
| `create_sub_issue` | 77 | 8 | 0 | 10.4% |
| `search_issues` | 45 | 0 | 0 | 0% |
| `launch_sub_agent` | 43 | 1 | 0 | 2.3% |
| `merge_base_into_branch` | 43 | 6 | 0 | 14% |
| `list_prs` | 42 | 0 | 0 | 0% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 20 | 2 | 0 | 10% |
| `sync_branch` | 19 | 7 | 0 | 36.8% |
| `delegate` | 17 | 1 | 0 | 5.9% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `list_issues` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_large` | 7 | 0 | 0 | 0% |
| `delegate_readonly` | 5 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 6,863 | 66.7% |
| `edit` | 1,186 | 11.5% |
| `verify` | 962 | 9.3% |
| `search` | 859 | 8.3% |
| `open` | 423 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 205 | 85.4% |
| `web-search` | 18 | 7.5% |
| `environment` | 4 | 1.7% |
| `invariant-shape` | 4 | 1.7% |
| `visual-design` | 3 | 1.3% |
| `vector-design` | 2 | 0.8% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |

## All time

436 sessions.

**Ran to an end without a report:** 114 of 409 sessions whose last run the core recorded as `completed` — 27.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 21 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**754,021,092 tokens** over 468 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.7% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 879,108 | 3,300,011 | 14,086,999 | 27,016,300 | 754,021,092 |
| messages per session | 90 | 218 | 350 | 1,458 | 48,282 |

| agent | sessions | share |
| --- | ---: | ---: |
| `engineer` | 150 | 34.4% |
| `reviewer` | 148 | 33.9% |
| `atomaton` | 126 | 28.9% |
| `architect` | 5 | 1.1% |
| `designer` | 5 | 1.1% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 10,293 | 309 | 174 | 3% |
| `read` | 4,492 | 43 | 1 | 1% |
| `grep` | 2,584 | 19 | 1 | 0.7% |
| `edit` | 1,784 | 35 | 0 | 2% |
| `fetch` | 452 | 35 | 0 | 7.7% |
| `get_issue_comments` | 385 | 1 | 1 | 0.3% |
| `get_check_runs` | 348 | 7 | 0 | 2% |
| `get_pr` | 339 | 2 | 0 | 0.6% |
| `commit_and_push` | 312 | 27 | 0 | 8.7% |
| `check_merge_readiness` | 306 | 1 | 0 | 0.3% |
| `get_issue` | 289 | 0 | 0 | 0% |
| `write` | 269 | 13 | 0 | 4.8% |
| `list` | 268 | 1 | 0 | 0.4% |
| `load_skill` | 240 | 0 | 0 | 0% |
| `create_pr` | 207 | 14 | 0 | 6.8% |
| `get_branch` | 188 | 1 | 0 | 0.5% |
| `get_pr_diff` | 179 | 1 | 0 | 0.6% |
| `glob` | 158 | 0 | 0 | 0% |
| `merge_pr` | 152 | 1 | 0 | 0.7% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `request_close_issue` | 144 | 6 | 0 | 4.2% |
| `update_pr` | 94 | 5 | 0 | 5.3% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `search_code` | 84 | 0 | 0 | 0% |
| `create_sub_issue` | 77 | 8 | 0 | 10.4% |
| `search_issues` | 45 | 0 | 0 | 0% |
| `launch_sub_agent` | 43 | 1 | 0 | 2.3% |
| `merge_base_into_branch` | 43 | 6 | 0 | 14% |
| `list_prs` | 42 | 0 | 0 | 0% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 20 | 2 | 0 | 10% |
| `sync_branch` | 19 | 7 | 0 | 36.8% |
| `delegate` | 17 | 1 | 0 | 5.9% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `list_issues` | 10 | 0 | 0 | 0% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate_large` | 7 | 0 | 0 | 0% |
| `delegate_readonly` | 5 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 6,863 | 66.7% |
| `edit` | 1,186 | 11.5% |
| `verify` | 962 | 9.3% |
| `search` | 859 | 8.3% |
| `open` | 423 | 4.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 205 | 85.4% |
| `web-search` | 18 | 7.5% |
| `environment` | 4 | 1.7% |
| `invariant-shape` | 4 | 1.7% |
| `visual-design` | 3 | 1.3% |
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
- `gh-actions-surface`
- `on-demand-audit`
- `post-send-review`
