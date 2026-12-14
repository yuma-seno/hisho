# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-14.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 683 | 0.9% | 97 | 2,481 | 11 | 9.0 |
| Last 30 days | 800 | 1.1% | 103 | 4,313 | 11 | 9.3 |
| Last year | 800 | 1.1% | 103 | 4,313 | 11 | 9.3 |
| All time | 800 | 1.1% | 103 | 4,313 | 11 | 9.3 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 791 |
| `failed` | 8 |
| `stopped` | 1 |

## Last 7 days

271 sessions.

**Ran to an end without a report:** 87 of 269 sessions whose last run the core recorded as `completed` — 32.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**547,108,055 tokens** over 309 runs that reported them, **99.2% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.6% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 978,041 | 3,345,562 | 15,220,824 | 27,016,300 | 547,108,055 |
| messages per session | 105 | 220 | 355 | 496 | 32,465 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 94 | 34.7% |
| `engineer` | 86 | 31.7% |
| `atomaton` | 85 | 31.4% |
| `architect` | 4 | 1.5% |
| `designer` | 2 | 0.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 6,549 | 200 | 99 | 3.1% |
| `read` | 3,218 | 23 | 0 | 0.7% |
| `grep` | 1,845 | 14 | 0 | 0.8% |
| `edit` | 1,339 | 25 | 0 | 1.9% |
| `fetch` | 274 | 23 | 0 | 8.4% |
| `get_issue_comments` | 271 | 1 | 0 | 0.4% |
| `get_check_runs` | 259 | 4 | 0 | 1.5% |
| `get_pr` | 221 | 0 | 0 | 0% |
| `check_merge_readiness` | 214 | 0 | 0 | 0% |
| `commit_and_push` | 197 | 14 | 0 | 7.1% |
| `get_issue` | 195 | 0 | 0 | 0% |
| `write` | 181 | 7 | 0 | 3.9% |
| `load_skill` | 154 | 0 | 0 | 0% |
| `list` | 134 | 0 | 0 | 0% |
| `create_pr` | 132 | 6 | 0 | 4.5% |
| `get_pr_diff` | 130 | 0 | 0 | 0% |
| `get_branch` | 129 | 0 | 0 | 0% |
| `merge_pr` | 105 | 0 | 0 | 0% |
| `get_pr_reviews` | 99 | 0 | 0 | 0% |
| `request_close_issue` | 98 | 3 | 0 | 3.1% |
| `glob` | 92 | 0 | 0 | 0% |
| `search_code` | 71 | 0 | 0 | 0% |
| `list_pr_review_comments` | 58 | 0 | 0 | 0% |
| `update_pr` | 54 | 1 | 0 | 1.9% |
| `create_sub_issue` | 52 | 4 | 0 | 7.7% |
| `search_issues` | 29 | 0 | 0 | 0% |
| `launch_sub_agent` | 28 | 0 | 0 | 0% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 22 | 0 | 0 | 0% |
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
| `other` | 4,639 | 70.8% |
| `edit` | 810 | 12.4% |
| `search` | 619 | 9.5% |
| `open` | 320 | 4.9% |
| `verify` | 161 | 2.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 137 | 89% |
| `web-search` | 10 | 6.5% |
| `invariant-shape` | 4 | 2.6% |
| `agent-prompt-surface` | 1 | 0.6% |
| `secrets-in-a-check` | 1 | 0.6% |
| `visual-design` | 1 | 0.6% |

## Last 30 days

329 sessions.

**Ran to an end without a report:** 97 of 327 sessions whose last run the core recorded as `completed` — 29.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**638,731,872 tokens** over 375 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.1% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 965,020 | 3,316,329 | 15,220,824 | 27,016,300 | 638,731,872 |
| messages per session | 99 | 219 | 350 | 496 | 38,675 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 119 | 36.2% |
| `atomaton` | 107 | 32.5% |
| `engineer` | 97 | 29.5% |
| `architect` | 4 | 1.2% |
| `designer` | 2 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,718 | 247 | 132 | 3.2% |
| `read` | 3,894 | 32 | 1 | 0.8% |
| `grep` | 2,282 | 19 | 1 | 0.8% |
| `edit` | 1,539 | 29 | 0 | 1.9% |
| `fetch` | 350 | 31 | 0 | 8.9% |
| `get_issue_comments` | 318 | 1 | 0 | 0.3% |
| `get_check_runs` | 305 | 7 | 0 | 2.3% |
| `get_pr` | 283 | 2 | 0 | 0.7% |
| `list` | 254 | 1 | 0 | 0.4% |
| `check_merge_readiness` | 251 | 0 | 0 | 0% |
| `commit_and_push` | 241 | 19 | 0 | 7.9% |
| `write` | 232 | 12 | 0 | 5.2% |
| `get_issue` | 223 | 0 | 0 | 0% |
| `load_skill` | 201 | 0 | 0 | 0% |
| `create_pr` | 156 | 7 | 0 | 4.5% |
| `get_branch` | 152 | 0 | 0 | 0% |
| `get_pr_diff` | 152 | 1 | 0 | 0.7% |
| `glob` | 143 | 0 | 0 | 0% |
| `get_pr_reviews` | 127 | 0 | 0 | 0% |
| `merge_pr` | 118 | 1 | 0 | 0.8% |
| `request_close_issue` | 116 | 4 | 0 | 3.4% |
| `search_code` | 79 | 0 | 0 | 0% |
| `update_pr` | 74 | 5 | 0 | 6.8% |
| `list_pr_review_comments` | 72 | 0 | 0 | 0% |
| `create_sub_issue` | 56 | 5 | 0 | 8.9% |
| `search_issues` | 34 | 0 | 0 | 0% |
| `launch_sub_agent` | 31 | 0 | 0 | 0% |
| `list_prs` | 30 | 0 | 0 | 0% |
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
| `other` | 5,526 | 71.6% |
| `edit` | 964 | 12.5% |
| `search` | 686 | 8.9% |
| `open` | 354 | 4.6% |
| `verify` | 188 | 2.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 178 | 88.6% |
| `web-search` | 12 | 6% |
| `invariant-shape` | 4 | 2% |
| `environment` | 3 | 1.5% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## Last year

329 sessions.

**Ran to an end without a report:** 97 of 327 sessions whose last run the core recorded as `completed` — 29.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**638,731,872 tokens** over 375 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.1% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 965,020 | 3,316,329 | 15,220,824 | 27,016,300 | 638,731,872 |
| messages per session | 99 | 219 | 350 | 496 | 38,675 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 119 | 36.2% |
| `atomaton` | 107 | 32.5% |
| `engineer` | 97 | 29.5% |
| `architect` | 4 | 1.2% |
| `designer` | 2 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,718 | 247 | 132 | 3.2% |
| `read` | 3,894 | 32 | 1 | 0.8% |
| `grep` | 2,282 | 19 | 1 | 0.8% |
| `edit` | 1,539 | 29 | 0 | 1.9% |
| `fetch` | 350 | 31 | 0 | 8.9% |
| `get_issue_comments` | 318 | 1 | 0 | 0.3% |
| `get_check_runs` | 305 | 7 | 0 | 2.3% |
| `get_pr` | 283 | 2 | 0 | 0.7% |
| `list` | 254 | 1 | 0 | 0.4% |
| `check_merge_readiness` | 251 | 0 | 0 | 0% |
| `commit_and_push` | 241 | 19 | 0 | 7.9% |
| `write` | 232 | 12 | 0 | 5.2% |
| `get_issue` | 223 | 0 | 0 | 0% |
| `load_skill` | 201 | 0 | 0 | 0% |
| `create_pr` | 156 | 7 | 0 | 4.5% |
| `get_branch` | 152 | 0 | 0 | 0% |
| `get_pr_diff` | 152 | 1 | 0 | 0.7% |
| `glob` | 143 | 0 | 0 | 0% |
| `get_pr_reviews` | 127 | 0 | 0 | 0% |
| `merge_pr` | 118 | 1 | 0 | 0.8% |
| `request_close_issue` | 116 | 4 | 0 | 3.4% |
| `search_code` | 79 | 0 | 0 | 0% |
| `update_pr` | 74 | 5 | 0 | 6.8% |
| `list_pr_review_comments` | 72 | 0 | 0 | 0% |
| `create_sub_issue` | 56 | 5 | 0 | 8.9% |
| `search_issues` | 34 | 0 | 0 | 0% |
| `launch_sub_agent` | 31 | 0 | 0 | 0% |
| `list_prs` | 30 | 0 | 0 | 0% |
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
| `other` | 5,526 | 71.6% |
| `edit` | 964 | 12.5% |
| `search` | 686 | 8.9% |
| `open` | 354 | 4.6% |
| `verify` | 188 | 2.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 178 | 88.6% |
| `web-search` | 12 | 6% |
| `invariant-shape` | 4 | 2% |
| `environment` | 3 | 1.5% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## All time

346 sessions.

**Ran to an end without a report:** 97 of 327 sessions whose last run the core recorded as `completed` — 29.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 17 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**638,731,872 tokens** over 375 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.1% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 965,020 | 3,316,329 | 15,220,824 | 27,016,300 | 638,731,872 |
| messages per session | 94 | 218 | 350 | 496 | 38,784 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 120 | 34.7% |
| `engineer` | 110 | 31.8% |
| `atomaton` | 107 | 30.9% |
| `architect` | 4 | 1.2% |
| `designer` | 3 | 0.9% |
| `automaton` | 1 | 0.3% |
| `engineerr` | 1 | 0.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,718 | 247 | 132 | 3.2% |
| `read` | 3,894 | 32 | 1 | 0.8% |
| `grep` | 2,282 | 19 | 1 | 0.8% |
| `edit` | 1,539 | 29 | 0 | 1.9% |
| `fetch` | 350 | 31 | 0 | 8.9% |
| `get_issue_comments` | 318 | 1 | 0 | 0.3% |
| `get_check_runs` | 305 | 7 | 0 | 2.3% |
| `get_pr` | 283 | 2 | 0 | 0.7% |
| `list` | 254 | 1 | 0 | 0.4% |
| `check_merge_readiness` | 251 | 0 | 0 | 0% |
| `commit_and_push` | 241 | 19 | 0 | 7.9% |
| `write` | 232 | 12 | 0 | 5.2% |
| `get_issue` | 223 | 0 | 0 | 0% |
| `load_skill` | 201 | 0 | 0 | 0% |
| `create_pr` | 156 | 7 | 0 | 4.5% |
| `get_branch` | 152 | 0 | 0 | 0% |
| `get_pr_diff` | 152 | 1 | 0 | 0.7% |
| `glob` | 143 | 0 | 0 | 0% |
| `get_pr_reviews` | 127 | 0 | 0 | 0% |
| `merge_pr` | 118 | 1 | 0 | 0.8% |
| `request_close_issue` | 116 | 4 | 0 | 3.4% |
| `search_code` | 79 | 0 | 0 | 0% |
| `update_pr` | 74 | 5 | 0 | 6.8% |
| `list_pr_review_comments` | 72 | 0 | 0 | 0% |
| `create_sub_issue` | 56 | 5 | 0 | 8.9% |
| `search_issues` | 34 | 0 | 0 | 0% |
| `launch_sub_agent` | 31 | 0 | 0 | 0% |
| `list_prs` | 30 | 0 | 0 | 0% |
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
| `other` | 5,526 | 71.6% |
| `edit` | 964 | 12.5% |
| `search` | 686 | 8.9% |
| `open` | 354 | 4.6% |
| `verify` | 188 | 2.4% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 178 | 88.6% |
| `web-search` | 12 | 6% |
| `invariant-shape` | 4 | 2% |
| `environment` | 3 | 1.5% |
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
