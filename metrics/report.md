# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-15.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 803 | 1.6% | 96 | 2,481 | 11 | 9.2 |
| Last 30 days | 940 | 1.7% | 102 | 4,313 | 11 | 9.3 |
| Last year | 940 | 1.7% | 102 | 4,313 | 11 | 9.3 |
| All time | 940 | 1.7% | 102 | 4,313 | 11 | 9.3 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 924 |
| `failed` | 14 |
| `context_limit` | 1 |
| `stopped` | 1 |

## Last 7 days

313 sessions.

**Ran to an end without a report:** 96 of 309 sessions whose last run the core recorded as `completed` — 31.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**638,611,142 tokens** over 362 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 939,719 | 3,438,203 | 15,220,824 | 27,016,300 | 638,611,142 |
| messages per session | 106 | 222 | 350 | 496 | 38,026 |

| agent | sessions | share |
| --- | ---: | ---: |
| `engineer` | 108 | 34.5% |
| `reviewer` | 104 | 33.2% |
| `atomaton` | 92 | 29.4% |
| `architect` | 5 | 1.6% |
| `designer` | 4 | 1.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,976 | 246 | 128 | 3.1% |
| `read` | 3,625 | 31 | 0 | 0.9% |
| `grep` | 2,027 | 13 | 0 | 0.6% |
| `edit` | 1,518 | 29 | 0 | 1.9% |
| `fetch` | 372 | 27 | 0 | 7.3% |
| `get_issue_comments` | 326 | 1 | 0 | 0.3% |
| `get_check_runs` | 286 | 4 | 0 | 1.4% |
| `get_pr` | 259 | 0 | 0 | 0% |
| `check_merge_readiness` | 244 | 1 | 0 | 0.4% |
| `get_issue` | 242 | 0 | 0 | 0% |
| `commit_and_push` | 241 | 21 | 0 | 8.7% |
| `write` | 198 | 8 | 0 | 4% |
| `load_skill` | 182 | 0 | 0 | 0% |
| `create_pr` | 157 | 7 | 0 | 4.5% |
| `get_branch` | 156 | 0 | 0 | 0% |
| `get_pr_diff` | 147 | 0 | 0 | 0% |
| `list` | 133 | 0 | 0 | 0% |
| `merge_pr` | 120 | 0 | 0 | 0% |
| `get_pr_reviews` | 117 | 0 | 0 | 0% |
| `request_close_issue` | 107 | 4 | 0 | 3.7% |
| `glob` | 96 | 0 | 0 | 0% |
| `search_code` | 74 | 0 | 0 | 0% |
| `list_pr_review_comments` | 73 | 0 | 0 | 0% |
| `update_pr` | 68 | 1 | 0 | 1.5% |
| `create_sub_issue` | 65 | 5 | 0 | 7.7% |
| `search_issues` | 38 | 0 | 0 | 0% |
| `merge_base_into_branch` | 37 | 4 | 0 | 10.8% |
| `launch_sub_agent` | 34 | 0 | 0 | 0% |
| `list_prs` | 32 | 0 | 0 | 0% |
| `publish_draft` | 26 | 0 | 0 | 0% |
| `delegate` | 15 | 1 | 0 | 6.7% |
| `sync_branch` | 12 | 4 | 0 | 33.3% |
| `search_remote_code` | 9 | 4 | 0 | 44.4% |
| `create_root_issue` | 8 | 0 | 0 | 0% |
| `list_issues` | 7 | 0 | 0 | 0% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `delegate_large` | 6 | 0 | 0 | 0% |
| `delegate_readonly` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,663 | 71% |
| `edit` | 984 | 12.3% |
| `search` | 766 | 9.6% |
| `open` | 375 | 4.7% |
| `verify` | 188 | 2.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 154 | 84.6% |
| `web-search` | 16 | 8.8% |
| `invariant-shape` | 4 | 2.2% |
| `visual-design` | 3 | 1.6% |
| `agent-prompt-surface` | 1 | 0.5% |
| `environment` | 1 | 0.5% |
| `reference-repos` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `vector-design` | 1 | 0.5% |

## Last 30 days

382 sessions.

**Ran to an end without a report:** 108 of 378 sessions whose last run the core recorded as `completed` — 28.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**738,287,381 tokens** over 438 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 921,675 | 3,334,393 | 14,086,999 | 27,016,300 | 738,287,381 |
| messages per session | 100 | 219 | 350 | 496 | 44,890 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 134 | 35.1% |
| `engineer` | 120 | 31.4% |
| `atomaton` | 119 | 31.2% |
| `architect` | 5 | 1.3% |
| `designer` | 4 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 9,212 | 297 | 162 | 3.2% |
| `read` | 4,369 | 40 | 1 | 0.9% |
| `grep` | 2,515 | 19 | 1 | 0.8% |
| `edit` | 1,740 | 34 | 0 | 2% |
| `fetch` | 448 | 35 | 0 | 7.8% |
| `get_issue_comments` | 380 | 1 | 0 | 0.3% |
| `get_check_runs` | 340 | 7 | 0 | 2.1% |
| `get_pr` | 329 | 2 | 0 | 0.6% |
| `commit_and_push` | 292 | 26 | 0 | 8.9% |
| `check_merge_readiness` | 289 | 1 | 0 | 0.3% |
| `get_issue` | 277 | 0 | 0 | 0% |
| `list` | 265 | 1 | 0 | 0.4% |
| `write` | 256 | 13 | 0 | 5.1% |
| `load_skill` | 235 | 0 | 0 | 0% |
| `create_pr` | 187 | 9 | 0 | 4.8% |
| `get_branch` | 183 | 0 | 0 | 0% |
| `get_pr_diff` | 174 | 1 | 0 | 0.6% |
| `glob` | 152 | 0 | 0 | 0% |
| `get_pr_reviews` | 149 | 0 | 0 | 0% |
| `merge_pr` | 139 | 1 | 0 | 0.7% |
| `request_close_issue` | 130 | 5 | 0 | 3.8% |
| `list_pr_review_comments` | 90 | 0 | 0 | 0% |
| `update_pr` | 90 | 5 | 0 | 5.6% |
| `search_code` | 84 | 0 | 0 | 0% |
| `create_sub_issue` | 69 | 6 | 0 | 8.7% |
| `search_issues` | 45 | 0 | 0 | 0% |
| `list_prs` | 40 | 0 | 0 | 0% |
| `merge_base_into_branch` | 39 | 4 | 0 | 10.3% |
| `launch_sub_agent` | 37 | 0 | 0 | 0% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 19 | 2 | 0 | 10.5% |
| `delegate` | 17 | 1 | 0 | 5.9% |
| `sync_branch` | 15 | 4 | 0 | 26.7% |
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
| `other` | 6,601 | 71.7% |
| `edit` | 1,143 | 12.4% |
| `search` | 838 | 9.1% |
| `open` | 411 | 4.5% |
| `verify` | 219 | 2.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 201 | 85.5% |
| `web-search` | 18 | 7.7% |
| `environment` | 4 | 1.7% |
| `invariant-shape` | 4 | 1.7% |
| `visual-design` | 3 | 1.3% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |
| `vector-design` | 1 | 0.4% |

## Last year

382 sessions.

**Ran to an end without a report:** 108 of 378 sessions whose last run the core recorded as `completed` — 28.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**738,287,381 tokens** over 438 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 921,675 | 3,334,393 | 14,086,999 | 27,016,300 | 738,287,381 |
| messages per session | 100 | 219 | 350 | 496 | 44,890 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 134 | 35.1% |
| `engineer` | 120 | 31.4% |
| `atomaton` | 119 | 31.2% |
| `architect` | 5 | 1.3% |
| `designer` | 4 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 9,212 | 297 | 162 | 3.2% |
| `read` | 4,369 | 40 | 1 | 0.9% |
| `grep` | 2,515 | 19 | 1 | 0.8% |
| `edit` | 1,740 | 34 | 0 | 2% |
| `fetch` | 448 | 35 | 0 | 7.8% |
| `get_issue_comments` | 380 | 1 | 0 | 0.3% |
| `get_check_runs` | 340 | 7 | 0 | 2.1% |
| `get_pr` | 329 | 2 | 0 | 0.6% |
| `commit_and_push` | 292 | 26 | 0 | 8.9% |
| `check_merge_readiness` | 289 | 1 | 0 | 0.3% |
| `get_issue` | 277 | 0 | 0 | 0% |
| `list` | 265 | 1 | 0 | 0.4% |
| `write` | 256 | 13 | 0 | 5.1% |
| `load_skill` | 235 | 0 | 0 | 0% |
| `create_pr` | 187 | 9 | 0 | 4.8% |
| `get_branch` | 183 | 0 | 0 | 0% |
| `get_pr_diff` | 174 | 1 | 0 | 0.6% |
| `glob` | 152 | 0 | 0 | 0% |
| `get_pr_reviews` | 149 | 0 | 0 | 0% |
| `merge_pr` | 139 | 1 | 0 | 0.7% |
| `request_close_issue` | 130 | 5 | 0 | 3.8% |
| `list_pr_review_comments` | 90 | 0 | 0 | 0% |
| `update_pr` | 90 | 5 | 0 | 5.6% |
| `search_code` | 84 | 0 | 0 | 0% |
| `create_sub_issue` | 69 | 6 | 0 | 8.7% |
| `search_issues` | 45 | 0 | 0 | 0% |
| `list_prs` | 40 | 0 | 0 | 0% |
| `merge_base_into_branch` | 39 | 4 | 0 | 10.3% |
| `launch_sub_agent` | 37 | 0 | 0 | 0% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 19 | 2 | 0 | 10.5% |
| `delegate` | 17 | 1 | 0 | 5.9% |
| `sync_branch` | 15 | 4 | 0 | 26.7% |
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
| `other` | 6,601 | 71.7% |
| `edit` | 1,143 | 12.4% |
| `search` | 838 | 9.1% |
| `open` | 411 | 4.5% |
| `verify` | 219 | 2.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 201 | 85.5% |
| `web-search` | 18 | 7.7% |
| `environment` | 4 | 1.7% |
| `invariant-shape` | 4 | 1.7% |
| `visual-design` | 3 | 1.3% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |
| `vector-design` | 1 | 0.4% |

## All time

402 sessions.

**Ran to an end without a report:** 108 of 378 sessions whose last run the core recorded as `completed` — 28.6%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 20 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**738,287,381 tokens** over 438 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 921,675 | 3,334,393 | 14,086,999 | 27,016,300 | 738,287,381 |
| messages per session | 95 | 218 | 326 | 496 | 45,008 |

| agent | sessions | share |
| --- | ---: | ---: |
| `engineer` | 136 | 33.8% |
| `reviewer` | 135 | 33.6% |
| `atomaton` | 119 | 29.6% |
| `architect` | 5 | 1.2% |
| `designer` | 5 | 1.2% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 9,212 | 297 | 162 | 3.2% |
| `read` | 4,369 | 40 | 1 | 0.9% |
| `grep` | 2,515 | 19 | 1 | 0.8% |
| `edit` | 1,740 | 34 | 0 | 2% |
| `fetch` | 448 | 35 | 0 | 7.8% |
| `get_issue_comments` | 380 | 1 | 0 | 0.3% |
| `get_check_runs` | 340 | 7 | 0 | 2.1% |
| `get_pr` | 329 | 2 | 0 | 0.6% |
| `commit_and_push` | 292 | 26 | 0 | 8.9% |
| `check_merge_readiness` | 289 | 1 | 0 | 0.3% |
| `get_issue` | 277 | 0 | 0 | 0% |
| `list` | 265 | 1 | 0 | 0.4% |
| `write` | 256 | 13 | 0 | 5.1% |
| `load_skill` | 235 | 0 | 0 | 0% |
| `create_pr` | 187 | 9 | 0 | 4.8% |
| `get_branch` | 183 | 0 | 0 | 0% |
| `get_pr_diff` | 174 | 1 | 0 | 0.6% |
| `glob` | 152 | 0 | 0 | 0% |
| `get_pr_reviews` | 149 | 0 | 0 | 0% |
| `merge_pr` | 139 | 1 | 0 | 0.7% |
| `request_close_issue` | 130 | 5 | 0 | 3.8% |
| `list_pr_review_comments` | 90 | 0 | 0 | 0% |
| `update_pr` | 90 | 5 | 0 | 5.6% |
| `search_code` | 84 | 0 | 0 | 0% |
| `create_sub_issue` | 69 | 6 | 0 | 8.7% |
| `search_issues` | 45 | 0 | 0 | 0% |
| `list_prs` | 40 | 0 | 0 | 0% |
| `merge_base_into_branch` | 39 | 4 | 0 | 10.3% |
| `launch_sub_agent` | 37 | 0 | 0 | 0% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 19 | 2 | 0 | 10.5% |
| `delegate` | 17 | 1 | 0 | 5.9% |
| `sync_branch` | 15 | 4 | 0 | 26.7% |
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
| `other` | 6,601 | 71.7% |
| `edit` | 1,143 | 12.4% |
| `search` | 838 | 9.1% |
| `open` | 411 | 4.5% |
| `verify` | 219 | 2.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 201 | 85.5% |
| `web-search` | 18 | 7.7% |
| `environment` | 4 | 1.7% |
| `invariant-shape` | 4 | 1.7% |
| `visual-design` | 3 | 1.3% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |
| `vector-design` | 1 | 0.4% |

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
