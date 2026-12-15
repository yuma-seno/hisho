# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-15.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 817 | 1.6% | 97 | 2,481 | 11 | 9.3 |
| Last 30 days | 954 | 1.7% | 102 | 4,313 | 11 | 9.4 |
| Last year | 954 | 1.7% | 102 | 4,313 | 11 | 9.4 |
| All time | 954 | 1.7% | 102 | 4,313 | 11 | 9.4 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 938 |
| `failed` | 14 |
| `context_limit` | 1 |
| `stopped` | 1 |

## Last 7 days

318 sessions.

**Ran to an end without a report:** 97 of 314 sessions whose last run the core recorded as `completed` — 30.9%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**646,246,504 tokens** over 368 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 943,578 | 3,438,203 | 15,220,824 | 27,016,300 | 646,246,504 |
| messages per session | 107 | 222 | 350 | 496 | 38,669 |

| agent | sessions | share |
| --- | ---: | ---: |
| `engineer` | 109 | 34.3% |
| `reviewer` | 106 | 33.3% |
| `atomaton` | 94 | 29.6% |
| `architect` | 5 | 1.6% |
| `designer` | 4 | 1.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 8,091 | 252 | 130 | 3.1% |
| `read` | 3,695 | 33 | 0 | 0.9% |
| `grep` | 2,075 | 13 | 0 | 0.6% |
| `edit` | 1,551 | 29 | 0 | 1.9% |
| `fetch` | 372 | 27 | 0 | 7.3% |
| `get_issue_comments` | 328 | 1 | 0 | 0.3% |
| `get_check_runs` | 291 | 4 | 0 | 1.4% |
| `get_pr` | 263 | 0 | 0 | 0% |
| `get_issue` | 248 | 0 | 0 | 0% |
| `check_merge_readiness` | 247 | 1 | 0 | 0.4% |
| `commit_and_push` | 246 | 21 | 0 | 8.5% |
| `write` | 198 | 8 | 0 | 4% |
| `load_skill` | 185 | 0 | 0 | 0% |
| `create_pr` | 161 | 8 | 0 | 5% |
| `get_branch` | 156 | 0 | 0 | 0% |
| `get_pr_diff` | 148 | 0 | 0 | 0% |
| `list` | 136 | 0 | 0 | 0% |
| `merge_pr` | 122 | 0 | 0 | 0% |
| `get_pr_reviews` | 119 | 0 | 0 | 0% |
| `request_close_issue` | 109 | 5 | 0 | 4.6% |
| `glob` | 99 | 0 | 0 | 0% |
| `list_pr_review_comments` | 74 | 0 | 0 | 0% |
| `search_code` | 74 | 0 | 0 | 0% |
| `update_pr` | 70 | 1 | 0 | 1.4% |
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
| `other` | 5,731 | 70.8% |
| `edit` | 994 | 12.3% |
| `search` | 777 | 9.6% |
| `open` | 379 | 4.7% |
| `verify` | 210 | 2.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 157 | 84.9% |
| `web-search` | 16 | 8.6% |
| `invariant-shape` | 4 | 2.2% |
| `visual-design` | 3 | 1.6% |
| `agent-prompt-surface` | 1 | 0.5% |
| `environment` | 1 | 0.5% |
| `reference-repos` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `vector-design` | 1 | 0.5% |

## Last 30 days

387 sessions.

**Ran to an end without a report:** 109 of 383 sessions whose last run the core recorded as `completed` — 28.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**745,922,743 tokens** over 444 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 923,951 | 3,326,074 | 14,086,999 | 27,016,300 | 745,922,743 |
| messages per session | 101 | 219 | 350 | 496 | 45,533 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 136 | 35.1% |
| `atomaton` | 121 | 31.3% |
| `engineer` | 121 | 31.3% |
| `architect` | 5 | 1.3% |
| `designer` | 4 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 9,327 | 303 | 164 | 3.2% |
| `read` | 4,439 | 42 | 1 | 0.9% |
| `grep` | 2,563 | 19 | 1 | 0.7% |
| `edit` | 1,773 | 34 | 0 | 1.9% |
| `fetch` | 448 | 35 | 0 | 7.8% |
| `get_issue_comments` | 382 | 1 | 0 | 0.3% |
| `get_check_runs` | 345 | 7 | 0 | 2% |
| `get_pr` | 333 | 2 | 0 | 0.6% |
| `commit_and_push` | 297 | 26 | 0 | 8.8% |
| `check_merge_readiness` | 292 | 1 | 0 | 0.3% |
| `get_issue` | 283 | 0 | 0 | 0% |
| `list` | 268 | 1 | 0 | 0.4% |
| `write` | 256 | 13 | 0 | 5.1% |
| `load_skill` | 238 | 0 | 0 | 0% |
| `create_pr` | 191 | 10 | 0 | 5.2% |
| `get_branch` | 183 | 0 | 0 | 0% |
| `get_pr_diff` | 175 | 1 | 0 | 0.6% |
| `glob` | 155 | 0 | 0 | 0% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `merge_pr` | 141 | 1 | 0 | 0.7% |
| `request_close_issue` | 132 | 6 | 0 | 4.5% |
| `update_pr` | 92 | 5 | 0 | 5.4% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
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
| `other` | 6,669 | 71.5% |
| `edit` | 1,153 | 12.4% |
| `search` | 849 | 9.1% |
| `open` | 415 | 4.4% |
| `verify` | 241 | 2.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 204 | 85.7% |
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

387 sessions.

**Ran to an end without a report:** 109 of 383 sessions whose last run the core recorded as `completed` — 28.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**745,922,743 tokens** over 444 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 923,951 | 3,326,074 | 14,086,999 | 27,016,300 | 745,922,743 |
| messages per session | 101 | 219 | 350 | 496 | 45,533 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 136 | 35.1% |
| `atomaton` | 121 | 31.3% |
| `engineer` | 121 | 31.3% |
| `architect` | 5 | 1.3% |
| `designer` | 4 | 1% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 9,327 | 303 | 164 | 3.2% |
| `read` | 4,439 | 42 | 1 | 0.9% |
| `grep` | 2,563 | 19 | 1 | 0.7% |
| `edit` | 1,773 | 34 | 0 | 1.9% |
| `fetch` | 448 | 35 | 0 | 7.8% |
| `get_issue_comments` | 382 | 1 | 0 | 0.3% |
| `get_check_runs` | 345 | 7 | 0 | 2% |
| `get_pr` | 333 | 2 | 0 | 0.6% |
| `commit_and_push` | 297 | 26 | 0 | 8.8% |
| `check_merge_readiness` | 292 | 1 | 0 | 0.3% |
| `get_issue` | 283 | 0 | 0 | 0% |
| `list` | 268 | 1 | 0 | 0.4% |
| `write` | 256 | 13 | 0 | 5.1% |
| `load_skill` | 238 | 0 | 0 | 0% |
| `create_pr` | 191 | 10 | 0 | 5.2% |
| `get_branch` | 183 | 0 | 0 | 0% |
| `get_pr_diff` | 175 | 1 | 0 | 0.6% |
| `glob` | 155 | 0 | 0 | 0% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `merge_pr` | 141 | 1 | 0 | 0.7% |
| `request_close_issue` | 132 | 6 | 0 | 4.5% |
| `update_pr` | 92 | 5 | 0 | 5.4% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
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
| `other` | 6,669 | 71.5% |
| `edit` | 1,153 | 12.4% |
| `search` | 849 | 9.1% |
| `open` | 415 | 4.4% |
| `verify` | 241 | 2.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 204 | 85.7% |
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

407 sessions.

**Ran to an end without a report:** 109 of 383 sessions whose last run the core recorded as `completed` — 28.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 20 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**745,922,743 tokens** over 444 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 923,951 | 3,326,074 | 14,086,999 | 27,016,300 | 745,922,743 |
| messages per session | 95 | 218 | 326 | 496 | 45,651 |

| agent | sessions | share |
| --- | ---: | ---: |
| `engineer` | 137 | 33.7% |
| `reviewer` | 137 | 33.7% |
| `atomaton` | 121 | 29.7% |
| `architect` | 5 | 1.2% |
| `designer` | 5 | 1.2% |
| `automaton` | 1 | 0.2% |
| `engineerr` | 1 | 0.2% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 9,327 | 303 | 164 | 3.2% |
| `read` | 4,439 | 42 | 1 | 0.9% |
| `grep` | 2,563 | 19 | 1 | 0.7% |
| `edit` | 1,773 | 34 | 0 | 1.9% |
| `fetch` | 448 | 35 | 0 | 7.8% |
| `get_issue_comments` | 382 | 1 | 0 | 0.3% |
| `get_check_runs` | 345 | 7 | 0 | 2% |
| `get_pr` | 333 | 2 | 0 | 0.6% |
| `commit_and_push` | 297 | 26 | 0 | 8.8% |
| `check_merge_readiness` | 292 | 1 | 0 | 0.3% |
| `get_issue` | 283 | 0 | 0 | 0% |
| `list` | 268 | 1 | 0 | 0.4% |
| `write` | 256 | 13 | 0 | 5.1% |
| `load_skill` | 238 | 0 | 0 | 0% |
| `create_pr` | 191 | 10 | 0 | 5.2% |
| `get_branch` | 183 | 0 | 0 | 0% |
| `get_pr_diff` | 175 | 1 | 0 | 0.6% |
| `glob` | 155 | 0 | 0 | 0% |
| `get_pr_reviews` | 151 | 0 | 0 | 0% |
| `merge_pr` | 141 | 1 | 0 | 0.7% |
| `request_close_issue` | 132 | 6 | 0 | 4.5% |
| `update_pr` | 92 | 5 | 0 | 5.4% |
| `list_pr_review_comments` | 91 | 0 | 0 | 0% |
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
| `other` | 6,669 | 71.5% |
| `edit` | 1,153 | 12.4% |
| `search` | 849 | 9.1% |
| `open` | 415 | 4.4% |
| `verify` | 241 | 2.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 204 | 85.7% |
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
