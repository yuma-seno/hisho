# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-14.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 697 | 0.9% | 97 | 2,481 | 11 | 9.0 |
| Last 30 days | 814 | 1.1% | 103 | 4,313 | 12 | 9.3 |
| Last year | 814 | 1.1% | 103 | 4,313 | 12 | 9.3 |
| All time | 814 | 1.1% | 103 | 4,313 | 12 | 9.3 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 805 |
| `failed` | 8 |
| `stopped` | 1 |

## Last 7 days

281 sessions.

**Ran to an end without a report:** 92 of 279 sessions whose last run the core recorded as `completed` — 33%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**551,472,352 tokens** over 313 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 978,041 | 3,316,329 | 15,220,824 | 27,016,300 | 551,472,352 |
| messages per session | 105 | 220 | 355 | 496 | 33,501 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 98 | 34.9% |
| `engineer` | 91 | 32.4% |
| `atomaton` | 86 | 30.6% |
| `architect` | 4 | 1.4% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 6,794 | 204 | 107 | 3% |
| `read` | 3,323 | 24 | 0 | 0.7% |
| `grep` | 1,892 | 14 | 0 | 0.7% |
| `edit` | 1,386 | 26 | 0 | 1.9% |
| `fetch` | 312 | 26 | 0 | 8.3% |
| `get_issue_comments` | 298 | 1 | 0 | 0.3% |
| `get_check_runs` | 262 | 4 | 0 | 1.5% |
| `get_pr` | 228 | 0 | 0 | 0% |
| `check_merge_readiness` | 217 | 0 | 0 | 0% |
| `get_issue` | 207 | 0 | 0 | 0% |
| `commit_and_push` | 205 | 16 | 0 | 7.8% |
| `write` | 184 | 7 | 0 | 3.8% |
| `load_skill` | 161 | 0 | 0 | 0% |
| `create_pr` | 137 | 6 | 0 | 4.4% |
| `list` | 136 | 0 | 0 | 0% |
| `get_pr_diff` | 135 | 0 | 0 | 0% |
| `get_branch` | 133 | 0 | 0 | 0% |
| `merge_pr` | 107 | 0 | 0 | 0% |
| `get_pr_reviews` | 103 | 0 | 0 | 0% |
| `request_close_issue` | 100 | 3 | 0 | 3% |
| `glob` | 95 | 0 | 0 | 0% |
| `search_code` | 72 | 0 | 0 | 0% |
| `list_pr_review_comments` | 61 | 0 | 0 | 0% |
| `create_sub_issue` | 57 | 4 | 0 | 7% |
| `update_pr` | 54 | 1 | 0 | 1.9% |
| `search_issues` | 33 | 0 | 0 | 0% |
| `launch_sub_agent` | 30 | 0 | 0 | 0% |
| `list_prs` | 24 | 0 | 0 | 0% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `publish_draft` | 18 | 0 | 0 | 0% |
| `delegate` | 15 | 1 | 0 | 6.7% |
| `sync_branch` | 11 | 4 | 0 | 36.4% |
| `search_remote_code` | 9 | 4 | 0 | 44.4% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `create_root_issue` | 6 | 0 | 0 | 0% |
| `delegate_large` | 6 | 0 | 0 | 0% |
| `list_issues` | 6 | 0 | 0 | 0% |
| `delegate_readonly` | 1 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 4,864 | 71.6% |
| `edit` | 818 | 12% |
| `search` | 627 | 9.2% |
| `open` | 324 | 4.8% |
| `verify` | 161 | 2.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 141 | 87.6% |
| `web-search` | 13 | 8.1% |
| `invariant-shape` | 4 | 2.5% |
| `agent-prompt-surface` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## Last 30 days

339 sessions.

**Ran to an end without a report:** 102 of 337 sessions whose last run the core recorded as `completed` — 30.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**643,096,169 tokens** over 379 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.1% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 965,020 | 3,316,329 | 15,220,824 | 27,016,300 | 643,096,169 |
| messages per session | 99 | 218 | 350 | 496 | 39,711 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 123 | 36.3% |
| `atomaton` | 108 | 31.9% |
| `engineer` | 102 | 30.1% |
| `architect` | 4 | 1.2% |
| `designer` | 2 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,963 | 251 | 140 | 3.2% |
| `read` | 3,999 | 33 | 1 | 0.8% |
| `grep` | 2,329 | 19 | 1 | 0.8% |
| `edit` | 1,586 | 30 | 0 | 1.9% |
| `fetch` | 388 | 34 | 0 | 8.8% |
| `get_issue_comments` | 345 | 1 | 0 | 0.3% |
| `get_check_runs` | 308 | 7 | 0 | 2.3% |
| `get_pr` | 290 | 2 | 0 | 0.7% |
| `list` | 256 | 1 | 0 | 0.4% |
| `check_merge_readiness` | 254 | 0 | 0 | 0% |
| `commit_and_push` | 249 | 21 | 0 | 8.4% |
| `get_issue` | 235 | 0 | 0 | 0% |
| `write` | 235 | 12 | 0 | 5.1% |
| `load_skill` | 208 | 0 | 0 | 0% |
| `create_pr` | 161 | 7 | 0 | 4.3% |
| `get_pr_diff` | 157 | 1 | 0 | 0.6% |
| `get_branch` | 156 | 0 | 0 | 0% |
| `glob` | 146 | 0 | 0 | 0% |
| `get_pr_reviews` | 131 | 0 | 0 | 0% |
| `merge_pr` | 120 | 1 | 0 | 0.8% |
| `request_close_issue` | 118 | 4 | 0 | 3.4% |
| `search_code` | 80 | 0 | 0 | 0% |
| `list_pr_review_comments` | 75 | 0 | 0 | 0% |
| `update_pr` | 74 | 5 | 0 | 6.8% |
| `create_sub_issue` | 61 | 5 | 0 | 8.2% |
| `search_issues` | 38 | 0 | 0 | 0% |
| `launch_sub_agent` | 33 | 0 | 0 | 0% |
| `list_prs` | 32 | 0 | 0 | 0% |
| `merge_base_into_branch` | 26 | 2 | 0 | 7.7% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 17 | 1 | 0 | 5.9% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `sync_branch` | 14 | 4 | 0 | 28.6% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 8 | 0 | 0 | 0% |
| `delegate_large` | 7 | 0 | 0 | 0% |
| `delegate_readonly` | 5 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,751 | 72.2% |
| `edit` | 972 | 12.2% |
| `search` | 694 | 8.7% |
| `open` | 358 | 4.5% |
| `verify` | 188 | 2.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 182 | 87.5% |
| `web-search` | 15 | 7.2% |
| `invariant-shape` | 4 | 1.9% |
| `environment` | 3 | 1.4% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## Last year

339 sessions.

**Ran to an end without a report:** 102 of 337 sessions whose last run the core recorded as `completed` — 30.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**643,096,169 tokens** over 379 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.1% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 965,020 | 3,316,329 | 15,220,824 | 27,016,300 | 643,096,169 |
| messages per session | 99 | 218 | 350 | 496 | 39,711 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 123 | 36.3% |
| `atomaton` | 108 | 31.9% |
| `engineer` | 102 | 30.1% |
| `architect` | 4 | 1.2% |
| `designer` | 2 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,963 | 251 | 140 | 3.2% |
| `read` | 3,999 | 33 | 1 | 0.8% |
| `grep` | 2,329 | 19 | 1 | 0.8% |
| `edit` | 1,586 | 30 | 0 | 1.9% |
| `fetch` | 388 | 34 | 0 | 8.8% |
| `get_issue_comments` | 345 | 1 | 0 | 0.3% |
| `get_check_runs` | 308 | 7 | 0 | 2.3% |
| `get_pr` | 290 | 2 | 0 | 0.7% |
| `list` | 256 | 1 | 0 | 0.4% |
| `check_merge_readiness` | 254 | 0 | 0 | 0% |
| `commit_and_push` | 249 | 21 | 0 | 8.4% |
| `get_issue` | 235 | 0 | 0 | 0% |
| `write` | 235 | 12 | 0 | 5.1% |
| `load_skill` | 208 | 0 | 0 | 0% |
| `create_pr` | 161 | 7 | 0 | 4.3% |
| `get_pr_diff` | 157 | 1 | 0 | 0.6% |
| `get_branch` | 156 | 0 | 0 | 0% |
| `glob` | 146 | 0 | 0 | 0% |
| `get_pr_reviews` | 131 | 0 | 0 | 0% |
| `merge_pr` | 120 | 1 | 0 | 0.8% |
| `request_close_issue` | 118 | 4 | 0 | 3.4% |
| `search_code` | 80 | 0 | 0 | 0% |
| `list_pr_review_comments` | 75 | 0 | 0 | 0% |
| `update_pr` | 74 | 5 | 0 | 6.8% |
| `create_sub_issue` | 61 | 5 | 0 | 8.2% |
| `search_issues` | 38 | 0 | 0 | 0% |
| `launch_sub_agent` | 33 | 0 | 0 | 0% |
| `list_prs` | 32 | 0 | 0 | 0% |
| `merge_base_into_branch` | 26 | 2 | 0 | 7.7% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 17 | 1 | 0 | 5.9% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `sync_branch` | 14 | 4 | 0 | 28.6% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 8 | 0 | 0 | 0% |
| `delegate_large` | 7 | 0 | 0 | 0% |
| `delegate_readonly` | 5 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,751 | 72.2% |
| `edit` | 972 | 12.2% |
| `search` | 694 | 8.7% |
| `open` | 358 | 4.5% |
| `verify` | 188 | 2.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 182 | 87.5% |
| `web-search` | 15 | 7.2% |
| `invariant-shape` | 4 | 1.9% |
| `environment` | 3 | 1.4% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## All time

356 sessions.

**Ran to an end without a report:** 102 of 337 sessions whose last run the core recorded as `completed` — 30.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 17 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**643,096,169 tokens** over 379 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.1% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 965,020 | 3,316,329 | 15,220,824 | 27,016,300 | 643,096,169 |
| messages per session | 94 | 218 | 350 | 496 | 39,820 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 124 | 34.8% |
| `engineer` | 115 | 32.3% |
| `atomaton` | 108 | 30.3% |
| `architect` | 4 | 1.1% |
| `designer` | 3 | 0.8% |
| `automaton` | 1 | 0.3% |
| `engineerr` | 1 | 0.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,963 | 251 | 140 | 3.2% |
| `read` | 3,999 | 33 | 1 | 0.8% |
| `grep` | 2,329 | 19 | 1 | 0.8% |
| `edit` | 1,586 | 30 | 0 | 1.9% |
| `fetch` | 388 | 34 | 0 | 8.8% |
| `get_issue_comments` | 345 | 1 | 0 | 0.3% |
| `get_check_runs` | 308 | 7 | 0 | 2.3% |
| `get_pr` | 290 | 2 | 0 | 0.7% |
| `list` | 256 | 1 | 0 | 0.4% |
| `check_merge_readiness` | 254 | 0 | 0 | 0% |
| `commit_and_push` | 249 | 21 | 0 | 8.4% |
| `get_issue` | 235 | 0 | 0 | 0% |
| `write` | 235 | 12 | 0 | 5.1% |
| `load_skill` | 208 | 0 | 0 | 0% |
| `create_pr` | 161 | 7 | 0 | 4.3% |
| `get_pr_diff` | 157 | 1 | 0 | 0.6% |
| `get_branch` | 156 | 0 | 0 | 0% |
| `glob` | 146 | 0 | 0 | 0% |
| `get_pr_reviews` | 131 | 0 | 0 | 0% |
| `merge_pr` | 120 | 1 | 0 | 0.8% |
| `request_close_issue` | 118 | 4 | 0 | 3.4% |
| `search_code` | 80 | 0 | 0 | 0% |
| `list_pr_review_comments` | 75 | 0 | 0 | 0% |
| `update_pr` | 74 | 5 | 0 | 6.8% |
| `create_sub_issue` | 61 | 5 | 0 | 8.2% |
| `search_issues` | 38 | 0 | 0 | 0% |
| `launch_sub_agent` | 33 | 0 | 0 | 0% |
| `list_prs` | 32 | 0 | 0 | 0% |
| `merge_base_into_branch` | 26 | 2 | 0 | 7.7% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 17 | 1 | 0 | 5.9% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `sync_branch` | 14 | 4 | 0 | 28.6% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 8 | 0 | 0 | 0% |
| `delegate_large` | 7 | 0 | 0 | 0% |
| `delegate_readonly` | 5 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,751 | 72.2% |
| `edit` | 972 | 12.2% |
| `search` | 694 | 8.7% |
| `open` | 358 | 4.5% |
| `verify` | 188 | 2.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 182 | 87.5% |
| `web-search` | 15 | 7.2% |
| `invariant-shape` | 4 | 1.9% |
| `environment` | 3 | 1.4% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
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
- `reference-repos`
- `vector-design`
