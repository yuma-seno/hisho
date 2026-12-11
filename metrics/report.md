# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-11.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 343 | 1.2% | 130 | 2,104 | 15 | 8.8 |
| Last 30 days | 412 | 1.2% | 151 | 4,313 | 15 | 9.0 |
| Last year | 412 | 1.2% | 151 | 4,313 | 15 | 9.0 |
| All time | 412 | 1.2% | 151 | 4,313 | 15 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 407 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

171 sessions.

**Ran to an end without a report:** 59 of 171 sessions whose last run the core recorded as `completed` — 34.5%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**301,382,419 tokens** over 171 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**93% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,322,227 | 3,260,695 | 15,220,824 | 17,885,547 | 301,382,419 |
| messages per session | 97 | 214 | 326 | 355 | 19,672 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 60 | 35.1% |
| `atomaton` | 57 | 33.3% |
| `engineer` | 54 | 31.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,089 | 118 | 49 | 2.9% |
| `read` | 2,088 | 13 | 0 | 0.6% |
| `grep` | 1,246 | 11 | 0 | 0.9% |
| `edit` | 770 | 12 | 0 | 1.6% |
| `get_check_runs` | 137 | 2 | 0 | 1.5% |
| `get_pr` | 134 | 0 | 0 | 0% |
| `get_issue_comments` | 129 | 0 | 0 | 0% |
| `check_merge_readiness` | 128 | 0 | 0 | 0% |
| `list` | 124 | 0 | 0 | 0% |
| `commit_and_push` | 113 | 2 | 0 | 1.8% |
| `load_skill` | 105 | 0 | 0 | 0% |
| `get_issue` | 102 | 0 | 0 | 0% |
| `write` | 101 | 4 | 0 | 4% |
| `get_pr_diff` | 87 | 0 | 0 | 0% |
| `glob` | 80 | 0 | 0 | 0% |
| `create_pr` | 79 | 4 | 0 | 5.1% |
| `fetch` | 74 | 9 | 0 | 12.2% |
| `get_branch` | 68 | 0 | 0 | 0% |
| `get_pr_reviews` | 66 | 0 | 0 | 0% |
| `request_close_issue` | 63 | 1 | 0 | 1.6% |
| `search_code` | 63 | 0 | 0 | 0% |
| `merge_pr` | 61 | 1 | 0 | 1.6% |
| `update_pr` | 34 | 0 | 0 | 0% |
| `list_pr_review_comments` | 31 | 0 | 0 | 0% |
| `create_sub_issue` | 24 | 2 | 0 | 8.3% |
| `merge_base_into_branch` | 22 | 2 | 0 | 9.1% |
| `search_issues` | 16 | 0 | 0 | 0% |
| `list_prs` | 14 | 0 | 0 | 0% |
| `launch_sub_agent` | 13 | 0 | 0 | 0% |
| `attach_file` | 7 | 7 | 0 | 100% |
| `create_root_issue` | 7 | 0 | 0 | 0% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `publish_draft` | 7 | 0 | 0 | 0% |
| `search_remote_code` | 7 | 5 | 0 | 71.4% |
| `sync_branch` | 7 | 2 | 0 | 28.6% |
| `list_issues` | 5 | 0 | 0 | 0% |
| `delegate_readonly` | 3 | 0 | 0 | 0% |
| `delegate_large` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,901 | 70.9% |
| `edit` | 635 | 15.5% |
| `search` | 326 | 8% |
| `open` | 164 | 4% |
| `verify` | 63 | 1.5% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 100 | 95.2% |
| `web-search` | 2 | 1.9% |
| `invariant-shape` | 1 | 1% |
| `pipeline-setup` | 1 | 1% |
| `secrets-in-a-check` | 1 | 1% |

## Last 30 days

209 sessions.

**Ran to an end without a report:** 62 of 209 sessions whose last run the core recorded as `completed` — 29.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**355,322,706 tokens** over 209 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.4% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,176,788 | 3,260,695 | 12,266,063 | 17,885,547 | 355,322,706 |
| messages per session | 93 | 214 | 307 | 355 | 23,548 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 77 | 36.8% |
| `atomaton` | 72 | 34.4% |
| `engineer` | 60 | 28.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,784 | 148 | 78 | 3.1% |
| `read` | 2,509 | 21 | 1 | 0.8% |
| `grep` | 1,532 | 16 | 1 | 1% |
| `edit` | 907 | 16 | 0 | 1.8% |
| `list` | 213 | 1 | 0 | 0.5% |
| `get_pr` | 180 | 2 | 0 | 1.1% |
| `get_check_runs` | 175 | 5 | 0 | 2.9% |
| `get_issue_comments` | 161 | 0 | 0 | 0% |
| `check_merge_readiness` | 151 | 0 | 0 | 0% |
| `fetch` | 149 | 17 | 0 | 11.4% |
| `commit_and_push` | 142 | 7 | 0 | 4.9% |
| `write` | 141 | 9 | 0 | 6.4% |
| `load_skill` | 136 | 0 | 0 | 0% |
| `get_issue` | 123 | 0 | 0 | 0% |
| `glob` | 100 | 0 | 0 | 0% |
| `get_pr_diff` | 97 | 1 | 0 | 1% |
| `create_pr` | 93 | 4 | 0 | 4.3% |
| `get_branch` | 86 | 0 | 0 | 0% |
| `get_pr_reviews` | 84 | 0 | 0 | 0% |
| `request_close_issue` | 73 | 2 | 0 | 2.7% |
| `merge_pr` | 66 | 1 | 0 | 1.5% |
| `search_code` | 66 | 0 | 0 | 0% |
| `update_pr` | 49 | 4 | 0 | 8.2% |
| `list_pr_review_comments` | 41 | 0 | 0 | 0% |
| `create_sub_issue` | 26 | 2 | 0 | 7.7% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 20 | 0 | 0 | 0% |
| `create_root_issue` | 16 | 2 | 0 | 12.5% |
| `launch_sub_agent` | 15 | 0 | 0 | 0% |
| `search_remote_code` | 10 | 6 | 0 | 60% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate` | 8 | 1 | 0 | 12.5% |
| `publish_draft` | 7 | 0 | 0 | 0% |
| `list_issues` | 6 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,444 | 72% |
| `edit` | 703 | 14.7% |
| `search` | 365 | 7.6% |
| `open` | 190 | 4% |
| `verify` | 82 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 126 | 92.6% |
| `web-search` | 4 | 2.9% |
| `environment` | 3 | 2.2% |
| `invariant-shape` | 1 | 0.7% |
| `pipeline-setup` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |

## Last year

209 sessions.

**Ran to an end without a report:** 62 of 209 sessions whose last run the core recorded as `completed` — 29.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**355,322,706 tokens** over 209 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.4% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,176,788 | 3,260,695 | 12,266,063 | 17,885,547 | 355,322,706 |
| messages per session | 93 | 214 | 307 | 355 | 23,548 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 77 | 36.8% |
| `atomaton` | 72 | 34.4% |
| `engineer` | 60 | 28.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,784 | 148 | 78 | 3.1% |
| `read` | 2,509 | 21 | 1 | 0.8% |
| `grep` | 1,532 | 16 | 1 | 1% |
| `edit` | 907 | 16 | 0 | 1.8% |
| `list` | 213 | 1 | 0 | 0.5% |
| `get_pr` | 180 | 2 | 0 | 1.1% |
| `get_check_runs` | 175 | 5 | 0 | 2.9% |
| `get_issue_comments` | 161 | 0 | 0 | 0% |
| `check_merge_readiness` | 151 | 0 | 0 | 0% |
| `fetch` | 149 | 17 | 0 | 11.4% |
| `commit_and_push` | 142 | 7 | 0 | 4.9% |
| `write` | 141 | 9 | 0 | 6.4% |
| `load_skill` | 136 | 0 | 0 | 0% |
| `get_issue` | 123 | 0 | 0 | 0% |
| `glob` | 100 | 0 | 0 | 0% |
| `get_pr_diff` | 97 | 1 | 0 | 1% |
| `create_pr` | 93 | 4 | 0 | 4.3% |
| `get_branch` | 86 | 0 | 0 | 0% |
| `get_pr_reviews` | 84 | 0 | 0 | 0% |
| `request_close_issue` | 73 | 2 | 0 | 2.7% |
| `merge_pr` | 66 | 1 | 0 | 1.5% |
| `search_code` | 66 | 0 | 0 | 0% |
| `update_pr` | 49 | 4 | 0 | 8.2% |
| `list_pr_review_comments` | 41 | 0 | 0 | 0% |
| `create_sub_issue` | 26 | 2 | 0 | 7.7% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 20 | 0 | 0 | 0% |
| `create_root_issue` | 16 | 2 | 0 | 12.5% |
| `launch_sub_agent` | 15 | 0 | 0 | 0% |
| `search_remote_code` | 10 | 6 | 0 | 60% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate` | 8 | 1 | 0 | 12.5% |
| `publish_draft` | 7 | 0 | 0 | 0% |
| `list_issues` | 6 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,444 | 72% |
| `edit` | 703 | 14.7% |
| `search` | 365 | 7.6% |
| `open` | 190 | 4% |
| `verify` | 82 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 126 | 92.6% |
| `web-search` | 4 | 2.9% |
| `environment` | 3 | 2.2% |
| `invariant-shape` | 1 | 0.7% |
| `pipeline-setup` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |

## All time

221 sessions.

**Ran to an end without a report:** 62 of 209 sessions whose last run the core recorded as `completed` — 29.7%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 12 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**355,322,706 tokens** over 209 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.4% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,176,788 | 3,260,695 | 12,266,063 | 17,885,547 | 355,322,706 |
| messages per session | 89 | 210 | 307 | 355 | 23,591 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 78 | 35.3% |
| `atomaton` | 72 | 32.6% |
| `engineer` | 70 | 31.7% |
| `automaton` | 1 | 0.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,784 | 148 | 78 | 3.1% |
| `read` | 2,509 | 21 | 1 | 0.8% |
| `grep` | 1,532 | 16 | 1 | 1% |
| `edit` | 907 | 16 | 0 | 1.8% |
| `list` | 213 | 1 | 0 | 0.5% |
| `get_pr` | 180 | 2 | 0 | 1.1% |
| `get_check_runs` | 175 | 5 | 0 | 2.9% |
| `get_issue_comments` | 161 | 0 | 0 | 0% |
| `check_merge_readiness` | 151 | 0 | 0 | 0% |
| `fetch` | 149 | 17 | 0 | 11.4% |
| `commit_and_push` | 142 | 7 | 0 | 4.9% |
| `write` | 141 | 9 | 0 | 6.4% |
| `load_skill` | 136 | 0 | 0 | 0% |
| `get_issue` | 123 | 0 | 0 | 0% |
| `glob` | 100 | 0 | 0 | 0% |
| `get_pr_diff` | 97 | 1 | 0 | 1% |
| `create_pr` | 93 | 4 | 0 | 4.3% |
| `get_branch` | 86 | 0 | 0 | 0% |
| `get_pr_reviews` | 84 | 0 | 0 | 0% |
| `request_close_issue` | 73 | 2 | 0 | 2.7% |
| `merge_pr` | 66 | 1 | 0 | 1.5% |
| `search_code` | 66 | 0 | 0 | 0% |
| `update_pr` | 49 | 4 | 0 | 8.2% |
| `list_pr_review_comments` | 41 | 0 | 0 | 0% |
| `create_sub_issue` | 26 | 2 | 0 | 7.7% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 20 | 0 | 0 | 0% |
| `create_root_issue` | 16 | 2 | 0 | 12.5% |
| `launch_sub_agent` | 15 | 0 | 0 | 0% |
| `search_remote_code` | 10 | 6 | 0 | 60% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `attach_file` | 8 | 8 | 0 | 100% |
| `delegate` | 8 | 1 | 0 | 12.5% |
| `publish_draft` | 7 | 0 | 0 | 0% |
| `list_issues` | 6 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 2 | 1 | 0 | 50% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,444 | 72% |
| `edit` | 703 | 14.7% |
| `search` | 365 | 7.6% |
| `open` | 190 | 4% |
| `verify` | 82 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 126 | 92.6% |
| `web-search` | 4 | 2.9% |
| `environment` | 3 | 2.2% |
| `invariant-shape` | 1 | 0.7% |
| `pipeline-setup` | 1 | 0.7% |
| `secrets-in-a-check` | 1 | 0.7% |

## Degraded answers

A tool can answer and report that it answered badly — a search that came back unranked, a log that went nowhere. The call succeeded, so it is neither a failure nor a refusal, and it is easy for one of these to run for months with nobody reading it. **Read `last seen` before `reports`**: an old count is a fixed fault. That date is when the session file was last written, which is the run that touched it last and not necessarily the run that reported the problem — so it errs recent.

Nothing reported a problem alongside an answer.

## Never used

Over all time, because something used once a year is still used. Each of these sits in the prompt of every run and returns nothing.

Every declared server has been called at least once.

Skills never loaded:

- `agent-prompt-surface`
- `customer-doc`
- `gh-actions-surface`
- `on-demand-audit`
- `vector-design`
- `visual-design`
