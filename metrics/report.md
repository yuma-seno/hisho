# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-15.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 812 | 1.6% | 97 | 2,481 | 11 | 9.3 |
| Last 30 days | 949 | 1.7% | 102 | 4,313 | 11 | 9.4 |
| Last year | 949 | 1.7% | 102 | 4,313 | 11 | 9.4 |
| All time | 949 | 1.7% | 102 | 4,313 | 11 | 9.4 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 933 |
| `failed` | 14 |
| `context_limit` | 1 |
| `stopped` | 1 |

## Last 7 days

316 sessions.

**Ran to an end without a report:** 98 of 312 sessions whose last run the core recorded as `completed` — 31.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**641,531,985 tokens** over 365 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 939,719 | 3,438,203 | 15,220,824 | 27,016,300 | 641,531,985 |
| messages per session | 107 | 222 | 350 | 496 | 38,409 |

| agent | sessions | share |
| --- | ---: | ---: |
| `engineer` | 109 | 34.5% |
| `reviewer` | 105 | 33.2% |
| `atomaton` | 93 | 29.4% |
| `architect` | 5 | 1.6% |
| `designer` | 4 | 1.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 8,070 | 252 | 129 | 3.1% |
| `read` | 3,650 | 31 | 0 | 0.8% |
| `grep` | 2,047 | 13 | 0 | 0.6% |
| `edit` | 1,529 | 29 | 0 | 1.9% |
| `fetch` | 372 | 27 | 0 | 7.3% |
| `get_issue_comments` | 327 | 1 | 0 | 0.3% |
| `get_check_runs` | 289 | 4 | 0 | 1.4% |
| `get_pr` | 262 | 0 | 0 | 0% |
| `check_merge_readiness` | 247 | 1 | 0 | 0.4% |
| `get_issue` | 247 | 0 | 0 | 0% |
| `commit_and_push` | 244 | 21 | 0 | 8.6% |
| `write` | 198 | 8 | 0 | 4% |
| `load_skill` | 183 | 0 | 0 | 0% |
| `create_pr` | 159 | 7 | 0 | 4.4% |
| `get_branch` | 156 | 0 | 0 | 0% |
| `get_pr_diff` | 147 | 0 | 0 | 0% |
| `list` | 135 | 0 | 0 | 0% |
| `merge_pr` | 122 | 0 | 0 | 0% |
| `get_pr_reviews` | 118 | 0 | 0 | 0% |
| `request_close_issue` | 108 | 5 | 0 | 4.6% |
| `glob` | 96 | 0 | 0 | 0% |
| `list_pr_review_comments` | 74 | 0 | 0 | 0% |
| `search_code` | 74 | 0 | 0 | 0% |
| `update_pr` | 69 | 1 | 0 | 1.4% |
| `create_sub_issue` | 66 | 5 | 0 | 7.6% |
| `search_issues` | 38 | 0 | 0 | 0% |
| `merge_base_into_branch` | 37 | 4 | 0 | 10.8% |
| `launch_sub_agent` | 35 | 0 | 0 | 0% |
| `list_prs` | 32 | 0 | 0 | 0% |
| `publish_draft` | 26 | 0 | 0 | 0% |
| `delegate` | 15 | 1 | 0 | 6.7% |
| `sync_branch` | 12 | 4 | 0 | 33.3% |
| `create_root_issue` | 9 | 0 | 0 | 0% |
| `search_remote_code` | 9 | 4 | 0 | 44.4% |
| `list_issues` | 7 | 0 | 0 | 0% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `delegate_large` | 6 | 0 | 0 | 0% |
| `delegate_readonly` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,722 | 70.9% |
| `edit` | 994 | 12.3% |
| `search` | 776 | 9.6% |
| `open` | 379 | 4.7% |
| `verify` | 199 | 2.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 155 | 84.7% |
| `web-search` | 16 | 8.7% |
| `invariant-shape` | 4 | 2.2% |
| `visual-design` | 3 | 1.6% |
| `agent-prompt-surface` | 1 | 0.5% |
| `environment` | 1 | 0.5% |
| `reference-repos` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `vector-design` | 1 | 0.5% |

## Last 30 days

385 sessions.

**Ran to an end without a report:** 110 of 381 sessions whose last run the core recorded as `completed` — 28.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**741,208,224 tokens** over 441 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 921,675 | 3,326,074 | 14,086,999 | 27,016,300 | 741,208,224 |
| messages per session | 101 | 219 | 350 | 496 | 45,273 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 135 | 35.1% |
| `engineer` | 121 | 31.4% |
| `atomaton` | 120 | 31.2% |
| `architect` | 5 | 1.3% |
| `designer` | 4 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 9,306 | 303 | 163 | 3.3% |
| `read` | 4,394 | 40 | 1 | 0.9% |
| `grep` | 2,535 | 19 | 1 | 0.7% |
| `edit` | 1,751 | 34 | 0 | 1.9% |
| `fetch` | 448 | 35 | 0 | 7.8% |
| `get_issue_comments` | 381 | 1 | 0 | 0.3% |
| `get_check_runs` | 343 | 7 | 0 | 2% |
| `get_pr` | 332 | 2 | 0 | 0.6% |
| `commit_and_push` | 295 | 26 | 0 | 8.8% |
| `check_merge_readiness` | 292 | 1 | 0 | 0.3% |
| `get_issue` | 282 | 0 | 0 | 0% |
| `list` | 267 | 1 | 0 | 0.4% |
| `write` | 256 | 13 | 0 | 5.1% |
| `load_skill` | 236 | 0 | 0 | 0% |
| `create_pr` | 189 | 9 | 0 | 4.8% |
| `get_branch` | 183 | 0 | 0 | 0% |
| `get_pr_diff` | 174 | 1 | 0 | 0.6% |
| `glob` | 152 | 0 | 0 | 0% |
| `get_pr_reviews` | 150 | 0 | 0 | 0% |
| `merge_pr` | 141 | 1 | 0 | 0.7% |
| `request_close_issue` | 131 | 6 | 0 | 4.6% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `update_pr` | 91 | 5 | 0 | 5.5% |
| `search_code` | 84 | 0 | 0 | 0% |
| `create_sub_issue` | 70 | 6 | 0 | 8.6% |
| `search_issues` | 45 | 0 | 0 | 0% |
| `list_prs` | 40 | 0 | 0 | 0% |
| `merge_base_into_branch` | 39 | 4 | 0 | 10.3% |
| `launch_sub_agent` | 38 | 0 | 0 | 0% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 20 | 2 | 0 | 10% |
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
| `other` | 6,660 | 71.6% |
| `edit` | 1,153 | 12.4% |
| `search` | 848 | 9.1% |
| `open` | 415 | 4.5% |
| `verify` | 230 | 2.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 202 | 85.6% |
| `web-search` | 18 | 7.6% |
| `environment` | 4 | 1.7% |
| `invariant-shape` | 4 | 1.7% |
| `visual-design` | 3 | 1.3% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |
| `vector-design` | 1 | 0.4% |

## Last year

385 sessions.

**Ran to an end without a report:** 110 of 381 sessions whose last run the core recorded as `completed` — 28.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**741,208,224 tokens** over 441 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 921,675 | 3,326,074 | 14,086,999 | 27,016,300 | 741,208,224 |
| messages per session | 101 | 219 | 350 | 496 | 45,273 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 135 | 35.1% |
| `engineer` | 121 | 31.4% |
| `atomaton` | 120 | 31.2% |
| `architect` | 5 | 1.3% |
| `designer` | 4 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 9,306 | 303 | 163 | 3.3% |
| `read` | 4,394 | 40 | 1 | 0.9% |
| `grep` | 2,535 | 19 | 1 | 0.7% |
| `edit` | 1,751 | 34 | 0 | 1.9% |
| `fetch` | 448 | 35 | 0 | 7.8% |
| `get_issue_comments` | 381 | 1 | 0 | 0.3% |
| `get_check_runs` | 343 | 7 | 0 | 2% |
| `get_pr` | 332 | 2 | 0 | 0.6% |
| `commit_and_push` | 295 | 26 | 0 | 8.8% |
| `check_merge_readiness` | 292 | 1 | 0 | 0.3% |
| `get_issue` | 282 | 0 | 0 | 0% |
| `list` | 267 | 1 | 0 | 0.4% |
| `write` | 256 | 13 | 0 | 5.1% |
| `load_skill` | 236 | 0 | 0 | 0% |
| `create_pr` | 189 | 9 | 0 | 4.8% |
| `get_branch` | 183 | 0 | 0 | 0% |
| `get_pr_diff` | 174 | 1 | 0 | 0.6% |
| `glob` | 152 | 0 | 0 | 0% |
| `get_pr_reviews` | 150 | 0 | 0 | 0% |
| `merge_pr` | 141 | 1 | 0 | 0.7% |
| `request_close_issue` | 131 | 6 | 0 | 4.6% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `update_pr` | 91 | 5 | 0 | 5.5% |
| `search_code` | 84 | 0 | 0 | 0% |
| `create_sub_issue` | 70 | 6 | 0 | 8.6% |
| `search_issues` | 45 | 0 | 0 | 0% |
| `list_prs` | 40 | 0 | 0 | 0% |
| `merge_base_into_branch` | 39 | 4 | 0 | 10.3% |
| `launch_sub_agent` | 38 | 0 | 0 | 0% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 20 | 2 | 0 | 10% |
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
| `other` | 6,660 | 71.6% |
| `edit` | 1,153 | 12.4% |
| `search` | 848 | 9.1% |
| `open` | 415 | 4.5% |
| `verify` | 230 | 2.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 202 | 85.6% |
| `web-search` | 18 | 7.6% |
| `environment` | 4 | 1.7% |
| `invariant-shape` | 4 | 1.7% |
| `visual-design` | 3 | 1.3% |
| `agent-prompt-surface` | 1 | 0.4% |
| `pipeline-setup` | 1 | 0.4% |
| `reference-repos` | 1 | 0.4% |
| `secrets-in-a-check` | 1 | 0.4% |
| `vector-design` | 1 | 0.4% |

## All time

405 sessions.

**Ran to an end without a report:** 110 of 381 sessions whose last run the core recorded as `completed` — 28.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 20 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**741,208,224 tokens** over 441 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 921,675 | 3,326,074 | 14,086,999 | 27,016,300 | 741,208,224 |
| messages per session | 95 | 218 | 326 | 496 | 45,391 |

| agent | sessions | share |
| --- | ---: | ---: |
| `engineer` | 137 | 33.8% |
| `reviewer` | 136 | 33.6% |
| `atomaton` | 120 | 29.6% |
| `architect` | 5 | 1.2% |
| `designer` | 5 | 1.2% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 9,306 | 303 | 163 | 3.3% |
| `read` | 4,394 | 40 | 1 | 0.9% |
| `grep` | 2,535 | 19 | 1 | 0.7% |
| `edit` | 1,751 | 34 | 0 | 1.9% |
| `fetch` | 448 | 35 | 0 | 7.8% |
| `get_issue_comments` | 381 | 1 | 0 | 0.3% |
| `get_check_runs` | 343 | 7 | 0 | 2% |
| `get_pr` | 332 | 2 | 0 | 0.6% |
| `commit_and_push` | 295 | 26 | 0 | 8.8% |
| `check_merge_readiness` | 292 | 1 | 0 | 0.3% |
| `get_issue` | 282 | 0 | 0 | 0% |
| `list` | 267 | 1 | 0 | 0.4% |
| `write` | 256 | 13 | 0 | 5.1% |
| `load_skill` | 236 | 0 | 0 | 0% |
| `create_pr` | 189 | 9 | 0 | 4.8% |
| `get_branch` | 183 | 0 | 0 | 0% |
| `get_pr_diff` | 174 | 1 | 0 | 0.6% |
| `glob` | 152 | 0 | 0 | 0% |
| `get_pr_reviews` | 150 | 0 | 0 | 0% |
| `merge_pr` | 141 | 1 | 0 | 0.7% |
| `request_close_issue` | 131 | 6 | 0 | 4.6% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
| `update_pr` | 91 | 5 | 0 | 5.5% |
| `search_code` | 84 | 0 | 0 | 0% |
| `create_sub_issue` | 70 | 6 | 0 | 8.6% |
| `search_issues` | 45 | 0 | 0 | 0% |
| `list_prs` | 40 | 0 | 0 | 0% |
| `merge_base_into_branch` | 39 | 4 | 0 | 10.3% |
| `launch_sub_agent` | 38 | 0 | 0 | 0% |
| `publish_draft` | 27 | 0 | 0 | 0% |
| `create_root_issue` | 20 | 2 | 0 | 10% |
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
| `other` | 6,660 | 71.6% |
| `edit` | 1,153 | 12.4% |
| `search` | 848 | 9.1% |
| `open` | 415 | 4.5% |
| `verify` | 230 | 2.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 202 | 85.6% |
| `web-search` | 18 | 7.6% |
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
