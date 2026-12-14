# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-14.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 749 | 1.6% | 96 | 2,481 | 11 | 9.0 |
| Last 30 days | 880 | 1.7% | 102 | 4,313 | 11 | 9.2 |
| Last year | 880 | 1.7% | 102 | 4,313 | 11 | 9.2 |
| All time | 880 | 1.7% | 102 | 4,313 | 11 | 9.2 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 865 |
| `failed` | 13 |
| `context_limit` | 1 |
| `stopped` | 1 |

## Last 7 days

297 sessions.

**Ran to an end without a report:** 94 of 293 sessions whose last run the core recorded as `completed` — 32.1%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**597,053,253 tokens** over 342 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 943,578 | 3,316,329 | 15,220,824 | 27,016,300 | 597,053,253 |
| messages per session | 105 | 222 | 355 | 496 | 35,789 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 101 | 34% |
| `engineer` | 100 | 33.7% |
| `atomaton` | 89 | 30% |
| `architect` | 5 | 1.7% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,377 | 223 | 118 | 3% |
| `read` | 3,451 | 27 | 0 | 0.8% |
| `grep` | 1,981 | 13 | 0 | 0.7% |
| `edit` | 1,454 | 29 | 0 | 2% |
| `fetch` | 365 | 27 | 0 | 7.4% |
| `get_issue_comments` | 324 | 1 | 0 | 0.3% |
| `get_check_runs` | 276 | 4 | 0 | 1.4% |
| `get_pr` | 250 | 0 | 0 | 0% |
| `check_merge_readiness` | 233 | 1 | 0 | 0.4% |
| `get_issue` | 233 | 0 | 0 | 0% |
| `commit_and_push` | 225 | 19 | 0 | 8.4% |
| `write` | 185 | 7 | 0 | 3.8% |
| `load_skill` | 172 | 0 | 0 | 0% |
| `get_branch` | 156 | 0 | 0 | 0% |
| `create_pr` | 146 | 8 | 0 | 5.5% |
| `get_pr_diff` | 145 | 0 | 0 | 0% |
| `list` | 138 | 0 | 0 | 0% |
| `merge_pr` | 111 | 0 | 0 | 0% |
| `get_pr_reviews` | 108 | 0 | 0 | 0% |
| `request_close_issue` | 103 | 4 | 0 | 3.9% |
| `glob` | 93 | 0 | 0 | 0% |
| `search_code` | 71 | 0 | 0 | 0% |
| `update_pr` | 67 | 1 | 0 | 1.5% |
| `list_pr_review_comments` | 64 | 0 | 0 | 0% |
| `create_sub_issue` | 62 | 5 | 0 | 8.1% |
| `search_issues` | 36 | 0 | 0 | 0% |
| `merge_base_into_branch` | 33 | 2 | 0 | 6.1% |
| `launch_sub_agent` | 32 | 0 | 0 | 0% |
| `list_prs` | 31 | 0 | 0 | 0% |
| `publish_draft` | 18 | 0 | 0 | 0% |
| `delegate` | 15 | 1 | 0 | 6.7% |
| `sync_branch` | 12 | 4 | 0 | 33.3% |
| `search_remote_code` | 9 | 4 | 0 | 44.4% |
| `create_root_issue` | 8 | 0 | 0 | 0% |
| `list_issues` | 8 | 0 | 0 | 0% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `delegate_large` | 6 | 0 | 0 | 0% |
| `delegate_readonly` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,252 | 71.2% |
| `edit` | 861 | 11.7% |
| `search` | 746 | 10.1% |
| `open` | 355 | 4.8% |
| `verify` | 163 | 2.2% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 149 | 86.6% |
| `web-search` | 15 | 8.7% |
| `invariant-shape` | 4 | 2.3% |
| `agent-prompt-surface` | 1 | 0.6% |
| `reference-repos` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## Last 30 days

362 sessions.

**Ran to an end without a report:** 105 of 358 sessions whose last run the core recorded as `completed` — 29.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**695,749,015 tokens** over 416 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 925,211 | 3,300,011 | 14,086,999 | 27,016,300 | 695,749,015 |
| messages per session | 100 | 218 | 350 | 496 | 42,468 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 129 | 35.6% |
| `atomaton` | 114 | 31.5% |
| `engineer` | 112 | 30.9% |
| `architect` | 5 | 1.4% |
| `designer` | 2 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 8,605 | 274 | 152 | 3.2% |
| `read` | 4,177 | 36 | 1 | 0.9% |
| `grep` | 2,447 | 19 | 1 | 0.8% |
| `edit` | 1,669 | 33 | 0 | 2% |
| `fetch` | 441 | 35 | 0 | 7.9% |
| `get_issue_comments` | 373 | 1 | 0 | 0.3% |
| `get_check_runs` | 330 | 7 | 0 | 2.1% |
| `get_pr` | 318 | 2 | 0 | 0.6% |
| `check_merge_readiness` | 276 | 1 | 0 | 0.4% |
| `commit_and_push` | 274 | 24 | 0 | 8.8% |
| `get_issue` | 263 | 0 | 0 | 0% |
| `list` | 261 | 1 | 0 | 0.4% |
| `write` | 243 | 12 | 0 | 4.9% |
| `load_skill` | 222 | 0 | 0 | 0% |
| `get_branch` | 183 | 0 | 0 | 0% |
| `create_pr` | 173 | 9 | 0 | 5.2% |
| `get_pr_diff` | 170 | 1 | 0 | 0.6% |
| `glob` | 149 | 0 | 0 | 0% |
| `get_pr_reviews` | 138 | 0 | 0 | 0% |
| `merge_pr` | 128 | 1 | 0 | 0.8% |
| `request_close_issue` | 124 | 5 | 0 | 4% |
| `update_pr` | 89 | 5 | 0 | 5.6% |
| `search_code` | 81 | 0 | 0 | 0% |
| `list_pr_review_comments` | 80 | 0 | 0 | 0% |
| `create_sub_issue` | 66 | 6 | 0 | 9.1% |
| `search_issues` | 43 | 0 | 0 | 0% |
| `list_prs` | 39 | 0 | 0 | 0% |
| `launch_sub_agent` | 35 | 0 | 0 | 0% |
| `merge_base_into_branch` | 35 | 2 | 0 | 5.7% |
| `create_root_issue` | 19 | 2 | 0 | 10.5% |
| `publish_draft` | 19 | 0 | 0 | 0% |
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
| `other` | 6,186 | 71.9% |
| `edit` | 1,020 | 11.9% |
| `search` | 814 | 9.5% |
| `open` | 391 | 4.5% |
| `verify` | 194 | 2.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 193 | 86.9% |
| `web-search` | 17 | 7.7% |
| `invariant-shape` | 4 | 1.8% |
| `environment` | 3 | 1.4% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `reference-repos` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## Last year

362 sessions.

**Ran to an end without a report:** 105 of 358 sessions whose last run the core recorded as `completed` — 29.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**695,749,015 tokens** over 416 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 925,211 | 3,300,011 | 14,086,999 | 27,016,300 | 695,749,015 |
| messages per session | 100 | 218 | 350 | 496 | 42,468 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 129 | 35.6% |
| `atomaton` | 114 | 31.5% |
| `engineer` | 112 | 30.9% |
| `architect` | 5 | 1.4% |
| `designer` | 2 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 8,605 | 274 | 152 | 3.2% |
| `read` | 4,177 | 36 | 1 | 0.9% |
| `grep` | 2,447 | 19 | 1 | 0.8% |
| `edit` | 1,669 | 33 | 0 | 2% |
| `fetch` | 441 | 35 | 0 | 7.9% |
| `get_issue_comments` | 373 | 1 | 0 | 0.3% |
| `get_check_runs` | 330 | 7 | 0 | 2.1% |
| `get_pr` | 318 | 2 | 0 | 0.6% |
| `check_merge_readiness` | 276 | 1 | 0 | 0.4% |
| `commit_and_push` | 274 | 24 | 0 | 8.8% |
| `get_issue` | 263 | 0 | 0 | 0% |
| `list` | 261 | 1 | 0 | 0.4% |
| `write` | 243 | 12 | 0 | 4.9% |
| `load_skill` | 222 | 0 | 0 | 0% |
| `get_branch` | 183 | 0 | 0 | 0% |
| `create_pr` | 173 | 9 | 0 | 5.2% |
| `get_pr_diff` | 170 | 1 | 0 | 0.6% |
| `glob` | 149 | 0 | 0 | 0% |
| `get_pr_reviews` | 138 | 0 | 0 | 0% |
| `merge_pr` | 128 | 1 | 0 | 0.8% |
| `request_close_issue` | 124 | 5 | 0 | 4% |
| `update_pr` | 89 | 5 | 0 | 5.6% |
| `search_code` | 81 | 0 | 0 | 0% |
| `list_pr_review_comments` | 80 | 0 | 0 | 0% |
| `create_sub_issue` | 66 | 6 | 0 | 9.1% |
| `search_issues` | 43 | 0 | 0 | 0% |
| `list_prs` | 39 | 0 | 0 | 0% |
| `launch_sub_agent` | 35 | 0 | 0 | 0% |
| `merge_base_into_branch` | 35 | 2 | 0 | 5.7% |
| `create_root_issue` | 19 | 2 | 0 | 10.5% |
| `publish_draft` | 19 | 0 | 0 | 0% |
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
| `other` | 6,186 | 71.9% |
| `edit` | 1,020 | 11.9% |
| `search` | 814 | 9.5% |
| `open` | 391 | 4.5% |
| `verify` | 194 | 2.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 193 | 86.9% |
| `web-search` | 17 | 7.7% |
| `invariant-shape` | 4 | 1.8% |
| `environment` | 3 | 1.4% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `reference-repos` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## All time

381 sessions.

**Ran to an end without a report:** 105 of 358 sessions whose last run the core recorded as `completed` — 29.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 19 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**695,749,015 tokens** over 416 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 925,211 | 3,300,011 | 14,086,999 | 27,016,300 | 695,749,015 |
| messages per session | 94 | 218 | 350 | 496 | 42,583 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 130 | 34.1% |
| `engineer` | 127 | 33.3% |
| `atomaton` | 114 | 29.9% |
| `architect` | 5 | 1.3% |
| `designer` | 3 | 0.8% |
| `automaton` | 1 | 0.3% |
| `engineerr` | 1 | 0.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 8,605 | 274 | 152 | 3.2% |
| `read` | 4,177 | 36 | 1 | 0.9% |
| `grep` | 2,447 | 19 | 1 | 0.8% |
| `edit` | 1,669 | 33 | 0 | 2% |
| `fetch` | 441 | 35 | 0 | 7.9% |
| `get_issue_comments` | 373 | 1 | 0 | 0.3% |
| `get_check_runs` | 330 | 7 | 0 | 2.1% |
| `get_pr` | 318 | 2 | 0 | 0.6% |
| `check_merge_readiness` | 276 | 1 | 0 | 0.4% |
| `commit_and_push` | 274 | 24 | 0 | 8.8% |
| `get_issue` | 263 | 0 | 0 | 0% |
| `list` | 261 | 1 | 0 | 0.4% |
| `write` | 243 | 12 | 0 | 4.9% |
| `load_skill` | 222 | 0 | 0 | 0% |
| `get_branch` | 183 | 0 | 0 | 0% |
| `create_pr` | 173 | 9 | 0 | 5.2% |
| `get_pr_diff` | 170 | 1 | 0 | 0.6% |
| `glob` | 149 | 0 | 0 | 0% |
| `get_pr_reviews` | 138 | 0 | 0 | 0% |
| `merge_pr` | 128 | 1 | 0 | 0.8% |
| `request_close_issue` | 124 | 5 | 0 | 4% |
| `update_pr` | 89 | 5 | 0 | 5.6% |
| `search_code` | 81 | 0 | 0 | 0% |
| `list_pr_review_comments` | 80 | 0 | 0 | 0% |
| `create_sub_issue` | 66 | 6 | 0 | 9.1% |
| `search_issues` | 43 | 0 | 0 | 0% |
| `list_prs` | 39 | 0 | 0 | 0% |
| `launch_sub_agent` | 35 | 0 | 0 | 0% |
| `merge_base_into_branch` | 35 | 2 | 0 | 5.7% |
| `create_root_issue` | 19 | 2 | 0 | 10.5% |
| `publish_draft` | 19 | 0 | 0 | 0% |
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
| `other` | 6,186 | 71.9% |
| `edit` | 1,020 | 11.9% |
| `search` | 814 | 9.5% |
| `open` | 391 | 4.5% |
| `verify` | 194 | 2.3% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 193 | 86.9% |
| `web-search` | 17 | 7.7% |
| `invariant-shape` | 4 | 1.8% |
| `environment` | 3 | 1.4% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `reference-repos` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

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
- `vector-design`
