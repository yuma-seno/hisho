# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-13.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 661 | 0.9% | 97 | 2,349 | 11 | 9.0 |
| Last 30 days | 778 | 1.2% | 103 | 4,313 | 11 | 9.2 |
| Last year | 778 | 1.2% | 103 | 4,313 | 11 | 9.2 |
| All time | 778 | 1.2% | 103 | 4,313 | 11 | 9.2 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 769 |
| `failed` | 8 |
| `stopped` | 1 |

## Last 7 days

261 sessions.

**Ran to an end without a report:** 86 of 259 sessions whose last run the core recorded as `completed` — 33.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**507,340,101 tokens** over 299 runs that reported them, **99.1% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.9% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 973,256 | 3,300,011 | 15,220,824 | 27,016,300 | 507,340,101 |
| messages per session | 105 | 220 | 350 | 496 | 31,083 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 88 | 33.7% |
| `engineer` | 85 | 32.6% |
| `atomaton` | 83 | 31.8% |
| `architect` | 3 | 1.1% |
| `designer` | 2 | 0.8% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 6,364 | 191 | 95 | 3% |
| `read` | 3,060 | 23 | 0 | 0.8% |
| `grep` | 1,693 | 13 | 0 | 0.8% |
| `edit` | 1,281 | 25 | 0 | 2% |
| `get_issue_comments` | 261 | 1 | 0 | 0.4% |
| `fetch` | 247 | 23 | 0 | 9.3% |
| `get_check_runs` | 244 | 4 | 0 | 1.6% |
| `get_pr` | 210 | 0 | 0 | 0% |
| `check_merge_readiness` | 195 | 0 | 0 | 0% |
| `commit_and_push` | 193 | 13 | 0 | 6.7% |
| `get_issue` | 186 | 0 | 0 | 0% |
| `write` | 178 | 7 | 0 | 3.9% |
| `load_skill` | 145 | 0 | 0 | 0% |
| `create_pr` | 129 | 6 | 0 | 4.7% |
| `list` | 128 | 0 | 0 | 0% |
| `get_pr_diff` | 125 | 0 | 0 | 0% |
| `get_branch` | 120 | 0 | 0 | 0% |
| `merge_pr` | 99 | 0 | 0 | 0% |
| `get_pr_reviews` | 93 | 0 | 0 | 0% |
| `request_close_issue` | 91 | 3 | 0 | 3.3% |
| `glob` | 86 | 0 | 0 | 0% |
| `search_code` | 71 | 0 | 0 | 0% |
| `update_pr` | 54 | 1 | 0 | 1.9% |
| `list_pr_review_comments` | 52 | 0 | 0 | 0% |
| `create_sub_issue` | 49 | 3 | 0 | 6.1% |
| `launch_sub_agent` | 27 | 0 | 0 | 0% |
| `search_issues` | 24 | 0 | 0 | 0% |
| `merge_base_into_branch` | 23 | 2 | 0 | 8.7% |
| `list_prs` | 21 | 0 | 0 | 0% |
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
| `other` | 4,552 | 71.5% |
| `edit` | 789 | 12.4% |
| `search` | 589 | 9.3% |
| `open` | 300 | 4.7% |
| `verify` | 134 | 2.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 129 | 89% |
| `web-search` | 9 | 6.2% |
| `invariant-shape` | 4 | 2.8% |
| `agent-prompt-surface` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |
| `visual-design` | 1 | 0.7% |

## Last 30 days

319 sessions.

**Ran to an end without a report:** 96 of 317 sessions whose last run the core recorded as `completed` — 30.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**598,963,918 tokens** over 365 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 948,053 | 3,260,695 | 14,086,999 | 27,016,300 | 598,963,918 |
| messages per session | 100 | 218 | 326 | 496 | 37,293 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 113 | 35.4% |
| `atomaton` | 105 | 32.9% |
| `engineer` | 96 | 30.1% |
| `architect` | 3 | 0.9% |
| `designer` | 2 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,533 | 238 | 128 | 3.2% |
| `read` | 3,736 | 32 | 1 | 0.9% |
| `grep` | 2,130 | 18 | 1 | 0.8% |
| `edit` | 1,481 | 29 | 0 | 2% |
| `fetch` | 323 | 31 | 0 | 9.6% |
| `get_issue_comments` | 308 | 1 | 0 | 0.3% |
| `get_check_runs` | 290 | 7 | 0 | 2.4% |
| `get_pr` | 272 | 2 | 0 | 0.7% |
| `list` | 248 | 1 | 0 | 0.4% |
| `commit_and_push` | 237 | 18 | 0 | 7.6% |
| `check_merge_readiness` | 232 | 0 | 0 | 0% |
| `write` | 229 | 12 | 0 | 5.2% |
| `get_issue` | 214 | 0 | 0 | 0% |
| `load_skill` | 192 | 0 | 0 | 0% |
| `create_pr` | 153 | 7 | 0 | 4.6% |
| `get_pr_diff` | 147 | 1 | 0 | 0.7% |
| `get_branch` | 143 | 0 | 0 | 0% |
| `glob` | 137 | 0 | 0 | 0% |
| `get_pr_reviews` | 121 | 0 | 0 | 0% |
| `merge_pr` | 112 | 1 | 0 | 0.9% |
| `request_close_issue` | 109 | 4 | 0 | 3.7% |
| `search_code` | 79 | 0 | 0 | 0% |
| `update_pr` | 74 | 5 | 0 | 6.8% |
| `list_pr_review_comments` | 66 | 0 | 0 | 0% |
| `create_sub_issue` | 53 | 4 | 0 | 7.5% |
| `launch_sub_agent` | 30 | 0 | 0 | 0% |
| `list_prs` | 29 | 0 | 0 | 0% |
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
| `other` | 5,439 | 72.2% |
| `edit` | 943 | 12.5% |
| `search` | 656 | 8.7% |
| `open` | 334 | 4.4% |
| `verify` | 161 | 2.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 170 | 88.5% |
| `web-search` | 11 | 5.7% |
| `invariant-shape` | 4 | 2.1% |
| `environment` | 3 | 1.6% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## Last year

319 sessions.

**Ran to an end without a report:** 96 of 317 sessions whose last run the core recorded as `completed` — 30.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**598,963,918 tokens** over 365 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 948,053 | 3,260,695 | 14,086,999 | 27,016,300 | 598,963,918 |
| messages per session | 100 | 218 | 326 | 496 | 37,293 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 113 | 35.4% |
| `atomaton` | 105 | 32.9% |
| `engineer` | 96 | 30.1% |
| `architect` | 3 | 0.9% |
| `designer` | 2 | 0.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,533 | 238 | 128 | 3.2% |
| `read` | 3,736 | 32 | 1 | 0.9% |
| `grep` | 2,130 | 18 | 1 | 0.8% |
| `edit` | 1,481 | 29 | 0 | 2% |
| `fetch` | 323 | 31 | 0 | 9.6% |
| `get_issue_comments` | 308 | 1 | 0 | 0.3% |
| `get_check_runs` | 290 | 7 | 0 | 2.4% |
| `get_pr` | 272 | 2 | 0 | 0.7% |
| `list` | 248 | 1 | 0 | 0.4% |
| `commit_and_push` | 237 | 18 | 0 | 7.6% |
| `check_merge_readiness` | 232 | 0 | 0 | 0% |
| `write` | 229 | 12 | 0 | 5.2% |
| `get_issue` | 214 | 0 | 0 | 0% |
| `load_skill` | 192 | 0 | 0 | 0% |
| `create_pr` | 153 | 7 | 0 | 4.6% |
| `get_pr_diff` | 147 | 1 | 0 | 0.7% |
| `get_branch` | 143 | 0 | 0 | 0% |
| `glob` | 137 | 0 | 0 | 0% |
| `get_pr_reviews` | 121 | 0 | 0 | 0% |
| `merge_pr` | 112 | 1 | 0 | 0.9% |
| `request_close_issue` | 109 | 4 | 0 | 3.7% |
| `search_code` | 79 | 0 | 0 | 0% |
| `update_pr` | 74 | 5 | 0 | 6.8% |
| `list_pr_review_comments` | 66 | 0 | 0 | 0% |
| `create_sub_issue` | 53 | 4 | 0 | 7.5% |
| `launch_sub_agent` | 30 | 0 | 0 | 0% |
| `list_prs` | 29 | 0 | 0 | 0% |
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
| `other` | 5,439 | 72.2% |
| `edit` | 943 | 12.5% |
| `search` | 656 | 8.7% |
| `open` | 334 | 4.4% |
| `verify` | 161 | 2.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 170 | 88.5% |
| `web-search` | 11 | 5.7% |
| `invariant-shape` | 4 | 2.1% |
| `environment` | 3 | 1.6% |
| `agent-prompt-surface` | 1 | 0.5% |
| `pipeline-setup` | 1 | 0.5% |
| `secrets-in-a-check` | 1 | 0.5% |
| `visual-design` | 1 | 0.5% |

## All time

336 sessions.

**Ran to an end without a report:** 96 of 317 sessions whose last run the core recorded as `completed` — 30.3%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 17 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**598,963,918 tokens** over 365 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93.2% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 948,053 | 3,260,695 | 14,086,999 | 27,016,300 | 598,963,918 |
| messages per session | 94 | 218 | 326 | 496 | 37,402 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 114 | 33.9% |
| `engineer` | 109 | 32.4% |
| `atomaton` | 105 | 31.3% |
| `architect` | 3 | 0.9% |
| `designer` | 3 | 0.9% |
| `automaton` | 1 | 0.3% |
| `engineerr` | 1 | 0.3% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 7,533 | 238 | 128 | 3.2% |
| `read` | 3,736 | 32 | 1 | 0.9% |
| `grep` | 2,130 | 18 | 1 | 0.8% |
| `edit` | 1,481 | 29 | 0 | 2% |
| `fetch` | 323 | 31 | 0 | 9.6% |
| `get_issue_comments` | 308 | 1 | 0 | 0.3% |
| `get_check_runs` | 290 | 7 | 0 | 2.4% |
| `get_pr` | 272 | 2 | 0 | 0.7% |
| `list` | 248 | 1 | 0 | 0.4% |
| `commit_and_push` | 237 | 18 | 0 | 7.6% |
| `check_merge_readiness` | 232 | 0 | 0 | 0% |
| `write` | 229 | 12 | 0 | 5.2% |
| `get_issue` | 214 | 0 | 0 | 0% |
| `load_skill` | 192 | 0 | 0 | 0% |
| `create_pr` | 153 | 7 | 0 | 4.6% |
| `get_pr_diff` | 147 | 1 | 0 | 0.7% |
| `get_branch` | 143 | 0 | 0 | 0% |
| `glob` | 137 | 0 | 0 | 0% |
| `get_pr_reviews` | 121 | 0 | 0 | 0% |
| `merge_pr` | 112 | 1 | 0 | 0.9% |
| `request_close_issue` | 109 | 4 | 0 | 3.7% |
| `search_code` | 79 | 0 | 0 | 0% |
| `update_pr` | 74 | 5 | 0 | 6.8% |
| `list_pr_review_comments` | 66 | 0 | 0 | 0% |
| `create_sub_issue` | 53 | 4 | 0 | 7.5% |
| `launch_sub_agent` | 30 | 0 | 0 | 0% |
| `list_prs` | 29 | 0 | 0 | 0% |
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
| `other` | 5,439 | 72.2% |
| `edit` | 943 | 12.5% |
| `search` | 656 | 8.7% |
| `open` | 334 | 4.4% |
| `verify` | 161 | 2.1% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 170 | 88.5% |
| `web-search` | 11 | 5.7% |
| `invariant-shape` | 4 | 2.1% |
| `environment` | 3 | 1.6% |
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
