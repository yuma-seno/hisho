# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-13.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 666 | 0.9% | 98 | 2,349 | 11 | 9.0 |
| Last 30 days | 783 | 1.1% | 104 | 4,313 | 11 | 9.2 |
| Last year | 783 | 1.1% | 104 | 4,313 | 11 | 9.2 |
| All time | 783 | 1.1% | 104 | 4,313 | 11 | 9.2 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 774 |
| `failed` | 8 |
| `stopped` | 1 |

## Last 7 days

264 sessions.

**Ran to an end without a report:** 87 of 262 sessions whose last run the core recorded as `completed` — 33.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**509,963,524 tokens** over 300 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.9% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 978,041 | 3,300,011 | 15,220,824 | 27,016,300 | 509,963,524 |
| messages per session | 105 | 220 | 350 | 496 | 31,471 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 90 | 34.1% |
| `engineer` | 86 | 32.6% |
| `atomaton` | 83 | 31.4% |
| `architect` | 3 | 1.1% |
| `designer` | 2 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 6,423 | 196 | 96 | 3.1% |
| `read` | 3,112 | 23 | 0 | 0.7% |
| `grep` | 1,721 | 13 | 0 | 0.8% |
| `edit` | 1,297 | 25 | 0 | 1.9% |
| `get_issue_comments` | 265 | 1 | 0 | 0.4% |
| `fetch` | 259 | 23 | 0 | 8.9% |
| `get_check_runs` | 250 | 4 | 0 | 1.6% |
| `get_pr` | 215 | 0 | 0 | 0% |
| `check_merge_readiness` | 199 | 0 | 0 | 0% |
| `commit_and_push` | 195 | 14 | 0 | 7.2% |
| `get_issue` | 189 | 0 | 0 | 0% |
| `write` | 181 | 7 | 0 | 3.9% |
| `load_skill` | 147 | 0 | 0 | 0% |
| `create_pr` | 130 | 6 | 0 | 4.6% |
| `list` | 129 | 0 | 0 | 0% |
| `get_pr_diff` | 127 | 0 | 0 | 0% |
| `get_branch` | 125 | 0 | 0 | 0% |
| `merge_pr` | 101 | 0 | 0 | 0% |
| `get_pr_reviews` | 95 | 0 | 0 | 0% |
| `request_close_issue` | 93 | 3 | 0 | 3.2% |
| `glob` | 88 | 0 | 0 | 0% |
| `search_code` | 71 | 0 | 0 | 0% |
| `list_pr_review_comments` | 54 | 0 | 0 | 0% |
| `update_pr` | 54 | 1 | 0 | 1.9% |
| `create_sub_issue` | 49 | 3 | 0 | 6.1% |
| `launch_sub_agent` | 27 | 0 | 0 | 0% |
| `search_issues` | 24 | 0 | 0 | 0% |
| `merge_base_into_branch` | 23 | 2 | 0 | 8.7% |
| `list_prs` | 22 | 0 | 0 | 0% |
| `publish_draft` | 18 | 0 | 0 | 0% |
| `delegate` | 14 | 1 | 0 | 7.1% |
| `sync_branch` | 10 | 4 | 0 | 40% |
| `search_remote_code` | 9 | 4 | 0 | 44.4% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `create_root_issue` | 6 | 0 | 0 | 0% |
| `list_issues` | 6 | 0 | 0 | 0% |
| `delegate_large` | 5 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 4,609 | 71.8% |
| `edit` | 791 | 12.3% |
| `search` | 589 | 9.2% |
| `open` | 300 | 4.7% |
| `verify` | 134 | 2.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 131 | 89.1% |
| `web-search` | 9 | 6.1% |
| `invariant-shape` | 4 | 2.7% |
| `agent-prompt-surface` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |
| `visual-design` | 1 | 0.7% |

## Last 30 days

322 sessions.

**Ran to an end without a report:** 97 of 320 sessions whose last run the core recorded as `completed` — 30.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**601,587,341 tokens** over 366 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 965,020 | 3,260,695 | 14,086,999 | 27,016,300 | 601,587,341 |
| messages per session | 100 | 218 | 326 | 496 | 37,681 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 115 | 35.7% |
| `atomaton` | 105 | 32.6% |
| `engineer` | 97 | 30.1% |
| `architect` | 3 | 0.9% |
| `designer` | 2 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,592 | 243 | 129 | 3.2% |
| `read` | 3,788 | 32 | 1 | 0.8% |
| `grep` | 2,158 | 18 | 1 | 0.8% |
| `edit` | 1,497 | 29 | 0 | 1.9% |
| `fetch` | 335 | 31 | 0 | 9.3% |
| `get_issue_comments` | 312 | 1 | 0 | 0.3% |
| `get_check_runs` | 296 | 7 | 0 | 2.4% |
| `get_pr` | 277 | 2 | 0 | 0.7% |
| `list` | 249 | 1 | 0 | 0.4% |
| `commit_and_push` | 239 | 19 | 0 | 7.9% |
| `check_merge_readiness` | 236 | 0 | 0 | 0% |
| `write` | 232 | 12 | 0 | 5.2% |
| `get_issue` | 217 | 0 | 0 | 0% |
| `load_skill` | 194 | 0 | 0 | 0% |
| `create_pr` | 154 | 7 | 0 | 4.5% |
| `get_pr_diff` | 149 | 1 | 0 | 0.7% |
| `get_branch` | 148 | 0 | 0 | 0% |
| `glob` | 139 | 0 | 0 | 0% |
| `get_pr_reviews` | 123 | 0 | 0 | 0% |
| `merge_pr` | 114 | 1 | 0 | 0.9% |
| `request_close_issue` | 111 | 4 | 0 | 3.6% |
| `search_code` | 79 | 0 | 0 | 0% |
| `update_pr` | 74 | 5 | 0 | 6.8% |
| `list_pr_review_comments` | 68 | 0 | 0 | 0% |
| `create_sub_issue` | 53 | 4 | 0 | 7.5% |
| `launch_sub_agent` | 30 | 0 | 0 | 0% |
| `list_prs` | 30 | 0 | 0 | 0% |
| `search_issues` | 29 | 0 | 0 | 0% |
| `merge_base_into_branch` | 25 | 2 | 0 | 8% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 16 | 1 | 0 | 6.3% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `sync_branch` | 13 | 4 | 0 | 30.8% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 8 | 0 | 0 | 0% |
| `delegate_large` | 6 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,496 | 72.4% |
| `edit` | 945 | 12.4% |
| `search` | 656 | 8.6% |
| `open` | 334 | 4.4% |
| `verify` | 161 | 2.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 172 | 88.7% |
| `web-search` | 11 | 5.7% |
| `invariant-shape` | 4 | 2.1% |
| `environment` | 3 | 1.5% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## Last year

322 sessions.

**Ran to an end without a report:** 97 of 320 sessions whose last run the core recorded as `completed` — 30.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**601,587,341 tokens** over 366 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 965,020 | 3,260,695 | 14,086,999 | 27,016,300 | 601,587,341 |
| messages per session | 100 | 218 | 326 | 496 | 37,681 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 115 | 35.7% |
| `atomaton` | 105 | 32.6% |
| `engineer` | 97 | 30.1% |
| `architect` | 3 | 0.9% |
| `designer` | 2 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,592 | 243 | 129 | 3.2% |
| `read` | 3,788 | 32 | 1 | 0.8% |
| `grep` | 2,158 | 18 | 1 | 0.8% |
| `edit` | 1,497 | 29 | 0 | 1.9% |
| `fetch` | 335 | 31 | 0 | 9.3% |
| `get_issue_comments` | 312 | 1 | 0 | 0.3% |
| `get_check_runs` | 296 | 7 | 0 | 2.4% |
| `get_pr` | 277 | 2 | 0 | 0.7% |
| `list` | 249 | 1 | 0 | 0.4% |
| `commit_and_push` | 239 | 19 | 0 | 7.9% |
| `check_merge_readiness` | 236 | 0 | 0 | 0% |
| `write` | 232 | 12 | 0 | 5.2% |
| `get_issue` | 217 | 0 | 0 | 0% |
| `load_skill` | 194 | 0 | 0 | 0% |
| `create_pr` | 154 | 7 | 0 | 4.5% |
| `get_pr_diff` | 149 | 1 | 0 | 0.7% |
| `get_branch` | 148 | 0 | 0 | 0% |
| `glob` | 139 | 0 | 0 | 0% |
| `get_pr_reviews` | 123 | 0 | 0 | 0% |
| `merge_pr` | 114 | 1 | 0 | 0.9% |
| `request_close_issue` | 111 | 4 | 0 | 3.6% |
| `search_code` | 79 | 0 | 0 | 0% |
| `update_pr` | 74 | 5 | 0 | 6.8% |
| `list_pr_review_comments` | 68 | 0 | 0 | 0% |
| `create_sub_issue` | 53 | 4 | 0 | 7.5% |
| `launch_sub_agent` | 30 | 0 | 0 | 0% |
| `list_prs` | 30 | 0 | 0 | 0% |
| `search_issues` | 29 | 0 | 0 | 0% |
| `merge_base_into_branch` | 25 | 2 | 0 | 8% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 16 | 1 | 0 | 6.3% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `sync_branch` | 13 | 4 | 0 | 30.8% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 8 | 0 | 0 | 0% |
| `delegate_large` | 6 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,496 | 72.4% |
| `edit` | 945 | 12.4% |
| `search` | 656 | 8.6% |
| `open` | 334 | 4.4% |
| `verify` | 161 | 2.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 172 | 88.7% |
| `web-search` | 11 | 5.7% |
| `invariant-shape` | 4 | 2.1% |
| `environment` | 3 | 1.5% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## All time

339 sessions.

**Ran to an end without a report:** 97 of 320 sessions whose last run the core recorded as `completed` — 30.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 17 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**601,587,341 tokens** over 366 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 965,020 | 3,260,695 | 14,086,999 | 27,016,300 | 601,587,341 |
| messages per session | 94 | 218 | 326 | 496 | 37,790 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 116 | 34.2% |
| `engineer` | 110 | 32.4% |
| `atomaton` | 105 | 31% |
| `architect` | 3 | 0.9% |
| `designer` | 3 | 0.9% |
| `automaton` | 1 | 0.3% |
| `engineerr` | 1 | 0.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,592 | 243 | 129 | 3.2% |
| `read` | 3,788 | 32 | 1 | 0.8% |
| `grep` | 2,158 | 18 | 1 | 0.8% |
| `edit` | 1,497 | 29 | 0 | 1.9% |
| `fetch` | 335 | 31 | 0 | 9.3% |
| `get_issue_comments` | 312 | 1 | 0 | 0.3% |
| `get_check_runs` | 296 | 7 | 0 | 2.4% |
| `get_pr` | 277 | 2 | 0 | 0.7% |
| `list` | 249 | 1 | 0 | 0.4% |
| `commit_and_push` | 239 | 19 | 0 | 7.9% |
| `check_merge_readiness` | 236 | 0 | 0 | 0% |
| `write` | 232 | 12 | 0 | 5.2% |
| `get_issue` | 217 | 0 | 0 | 0% |
| `load_skill` | 194 | 0 | 0 | 0% |
| `create_pr` | 154 | 7 | 0 | 4.5% |
| `get_pr_diff` | 149 | 1 | 0 | 0.7% |
| `get_branch` | 148 | 0 | 0 | 0% |
| `glob` | 139 | 0 | 0 | 0% |
| `get_pr_reviews` | 123 | 0 | 0 | 0% |
| `merge_pr` | 114 | 1 | 0 | 0.9% |
| `request_close_issue` | 111 | 4 | 0 | 3.6% |
| `search_code` | 79 | 0 | 0 | 0% |
| `update_pr` | 74 | 5 | 0 | 6.8% |
| `list_pr_review_comments` | 68 | 0 | 0 | 0% |
| `create_sub_issue` | 53 | 4 | 0 | 7.5% |
| `launch_sub_agent` | 30 | 0 | 0 | 0% |
| `list_prs` | 30 | 0 | 0 | 0% |
| `search_issues` | 29 | 0 | 0 | 0% |
| `merge_base_into_branch` | 25 | 2 | 0 | 8% |
| `publish_draft` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 17 | 2 | 0 | 11.8% |
| `delegate` | 16 | 1 | 0 | 6.3% |
| `search_remote_code` | 14 | 6 | 0 | 42.9% |
| `sync_branch` | 13 | 4 | 0 | 30.8% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `list_issues` | 8 | 0 | 0 | 0% |
| `delegate_large` | 6 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 5,496 | 72.4% |
| `edit` | 945 | 12.4% |
| `search` | 656 | 8.6% |
| `open` | 334 | 4.4% |
| `verify` | 161 | 2.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 172 | 88.7% |
| `web-search` | 11 | 5.7% |
| `invariant-shape` | 4 | 2.1% |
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
- `vector-design`
