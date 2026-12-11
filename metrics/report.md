# Agent metrics

Read from the sessions stored on this branch. Nothing here is recorded specially: every number is something the agents already wrote down while working.

Generated 2026-12-11.

A session appears in a dated window only if it recorded when its runs ended. Sessions from before run recording existed are counted under All time alone, so the dated windows are thinner than the project was — that gap closes as new sessions arrive, not by anything changing here.

## Runs

| window | runs | gave up | median seconds | longest | median round trips | median seconds each |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Last 7 days | 329 | 1.2% | 130 | 2,104 | 15 | 8.8 |
| Last 30 days | 398 | 1.3% | 151 | 4,313 | 15 | 9.0 |
| Last year | 398 | 1.3% | 151 | 4,313 | 15 | 9.0 |
| All time | 398 | 1.3% | 151 | 4,313 | 15 | 9.0 |

**Gave up** is every ending that is not `completed` — a ceiling reached, a person asking, a provider hanging up, a loop cut short. Each one is a mechanism deciding the run should not continue, which is worth watching whether or not it was right.

What is left over is not the same as work delivered. `completed` is the core saying its own loop ended rather than being stopped — it says nothing about whether the run produced a report. **Ran to an end without a report**, in each window below, is that question asked separately.

| ended because | runs |
| --- | ---: |
| `completed` | 393 |
| `failed` | 4 |
| `stopped` | 1 |

## Last 7 days

161 sessions.

**Ran to an end without a report:** 57 of 161 sessions whose last run the core recorded as `completed` — 35.4%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**280,723,931 tokens** over 163 runs that reported them, **99% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.8% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,374,140 | 3,260,695 | 12,266,063 | 17,885,547 | 280,723,931 |
| messages per session | 100 | 218 | 326 | 355 | 19,088 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 58 | 36% |
| `atomaton` | 52 | 32.3% |
| `engineer` | 51 | 31.7% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,000 | 115 | 48 | 2.9% |
| `read` | 2,003 | 13 | 0 | 0.6% |
| `grep` | 1,211 | 11 | 0 | 0.9% |
| `edit` | 759 | 12 | 0 | 1.6% |
| `get_check_runs` | 133 | 2 | 0 | 1.5% |
| `get_pr` | 130 | 0 | 0 | 0% |
| `check_merge_readiness` | 126 | 0 | 0 | 0% |
| `get_issue_comments` | 125 | 0 | 0 | 0% |
| `list` | 116 | 0 | 0 | 0% |
| `commit_and_push` | 110 | 2 | 0 | 1.8% |
| `write` | 101 | 4 | 0 | 4% |
| `get_issue` | 96 | 0 | 0 | 0% |
| `load_skill` | 95 | 0 | 0 | 0% |
| `get_pr_diff` | 85 | 0 | 0 | 0% |
| `glob` | 78 | 0 | 0 | 0% |
| `create_pr` | 77 | 4 | 0 | 5.2% |
| `get_branch` | 66 | 0 | 0 | 0% |
| `fetch` | 64 | 4 | 0 | 6.3% |
| `get_pr_reviews` | 64 | 0 | 0 | 0% |
| `search_code` | 62 | 0 | 0 | 0% |
| `request_close_issue` | 60 | 0 | 0 | 0% |
| `merge_pr` | 59 | 1 | 0 | 1.7% |
| `update_pr` | 34 | 0 | 0 | 0% |
| `list_pr_review_comments` | 30 | 0 | 0 | 0% |
| `create_sub_issue` | 23 | 2 | 0 | 8.7% |
| `merge_base_into_branch` | 22 | 2 | 0 | 9.1% |
| `search_issues` | 15 | 0 | 0 | 0% |
| `list_prs` | 14 | 0 | 0 | 0% |
| `launch_sub_agent` | 12 | 0 | 0 | 0% |
| `sync_branch` | 7 | 2 | 0 | 28.6% |
| `create_root_issue` | 6 | 0 | 0 | 0% |
| `delegate` | 6 | 1 | 0 | 16.7% |
| `search_remote_code` | 6 | 4 | 0 | 66.7% |
| `attach_file` | 5 | 5 | 0 | 100% |
| `list_issues` | 5 | 0 | 0 | 0% |
| `publish_draft` | 4 | 0 | 0 | 0% |
| `delegate_readonly` | 3 | 0 | 0 | 0% |
| `delegate_large` | 2 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 2,835 | 70.9% |
| `edit` | 629 | 15.7% |
| `search` | 317 | 7.9% |
| `open` | 157 | 3.9% |
| `verify` | 62 | 1.6% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 92 | 96.8% |
| `invariant-shape` | 1 | 1.1% |
| `pipeline-setup` | 1 | 1.1% |
| `web-search` | 1 | 1.1% |

## Last 30 days

199 sessions.

**Ran to an end without a report:** 60 of 199 sessions whose last run the core recorded as `completed` — 30.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**334,664,218 tokens** over 201 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,265,621 | 3,234,022 | 8,817,782 | 17,885,547 | 334,664,218 |
| messages per session | 95 | 218 | 326 | 355 | 22,964 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 75 | 37.7% |
| `atomaton` | 67 | 33.7% |
| `engineer` | 57 | 28.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,695 | 145 | 77 | 3.1% |
| `read` | 2,424 | 21 | 1 | 0.9% |
| `grep` | 1,497 | 16 | 1 | 1.1% |
| `edit` | 896 | 16 | 0 | 1.8% |
| `list` | 205 | 1 | 0 | 0.5% |
| `get_pr` | 176 | 2 | 0 | 1.1% |
| `get_check_runs` | 171 | 5 | 0 | 2.9% |
| `get_issue_comments` | 157 | 0 | 0 | 0% |
| `check_merge_readiness` | 149 | 0 | 0 | 0% |
| `write` | 141 | 9 | 0 | 6.4% |
| `commit_and_push` | 139 | 7 | 0 | 5% |
| `fetch` | 139 | 12 | 0 | 8.6% |
| `load_skill` | 126 | 0 | 0 | 0% |
| `get_issue` | 117 | 0 | 0 | 0% |
| `glob` | 98 | 0 | 0 | 0% |
| `get_pr_diff` | 95 | 1 | 0 | 1.1% |
| `create_pr` | 91 | 4 | 0 | 4.4% |
| `get_branch` | 84 | 0 | 0 | 0% |
| `get_pr_reviews` | 82 | 0 | 0 | 0% |
| `request_close_issue` | 70 | 1 | 0 | 1.4% |
| `search_code` | 65 | 0 | 0 | 0% |
| `merge_pr` | 64 | 1 | 0 | 1.6% |
| `update_pr` | 49 | 4 | 0 | 8.2% |
| `list_pr_review_comments` | 40 | 0 | 0 | 0% |
| `create_sub_issue` | 25 | 2 | 0 | 8% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 15 | 2 | 0 | 13.3% |
| `launch_sub_agent` | 14 | 0 | 0 | 0% |
| `search_remote_code` | 9 | 5 | 0 | 55.6% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `list_issues` | 6 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `publish_draft` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,378 | 71.9% |
| `edit` | 697 | 14.8% |
| `search` | 356 | 7.6% |
| `open` | 183 | 3.9% |
| `verify` | 81 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 118 | 93.7% |
| `environment` | 3 | 2.4% |
| `web-search` | 3 | 2.4% |
| `invariant-shape` | 1 | 0.8% |
| `pipeline-setup` | 1 | 0.8% |

## Last year

199 sessions.

**Ran to an end without a report:** 60 of 199 sessions whose last run the core recorded as `completed` — 30.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

**334,664,218 tokens** over 201 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,265,621 | 3,234,022 | 8,817,782 | 17,885,547 | 334,664,218 |
| messages per session | 95 | 218 | 326 | 355 | 22,964 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 75 | 37.7% |
| `atomaton` | 67 | 33.7% |
| `engineer` | 57 | 28.6% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,695 | 145 | 77 | 3.1% |
| `read` | 2,424 | 21 | 1 | 0.9% |
| `grep` | 1,497 | 16 | 1 | 1.1% |
| `edit` | 896 | 16 | 0 | 1.8% |
| `list` | 205 | 1 | 0 | 0.5% |
| `get_pr` | 176 | 2 | 0 | 1.1% |
| `get_check_runs` | 171 | 5 | 0 | 2.9% |
| `get_issue_comments` | 157 | 0 | 0 | 0% |
| `check_merge_readiness` | 149 | 0 | 0 | 0% |
| `write` | 141 | 9 | 0 | 6.4% |
| `commit_and_push` | 139 | 7 | 0 | 5% |
| `fetch` | 139 | 12 | 0 | 8.6% |
| `load_skill` | 126 | 0 | 0 | 0% |
| `get_issue` | 117 | 0 | 0 | 0% |
| `glob` | 98 | 0 | 0 | 0% |
| `get_pr_diff` | 95 | 1 | 0 | 1.1% |
| `create_pr` | 91 | 4 | 0 | 4.4% |
| `get_branch` | 84 | 0 | 0 | 0% |
| `get_pr_reviews` | 82 | 0 | 0 | 0% |
| `request_close_issue` | 70 | 1 | 0 | 1.4% |
| `search_code` | 65 | 0 | 0 | 0% |
| `merge_pr` | 64 | 1 | 0 | 1.6% |
| `update_pr` | 49 | 4 | 0 | 8.2% |
| `list_pr_review_comments` | 40 | 0 | 0 | 0% |
| `create_sub_issue` | 25 | 2 | 0 | 8% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 15 | 2 | 0 | 13.3% |
| `launch_sub_agent` | 14 | 0 | 0 | 0% |
| `search_remote_code` | 9 | 5 | 0 | 55.6% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `list_issues` | 6 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `publish_draft` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,378 | 71.9% |
| `edit` | 697 | 14.8% |
| `search` | 356 | 7.6% |
| `open` | 183 | 3.9% |
| `verify` | 81 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 118 | 93.7% |
| `environment` | 3 | 2.4% |
| `web-search` | 3 | 2.4% |
| `invariant-shape` | 1 | 0.8% |
| `pipeline-setup` | 1 | 0.8% |

## All time

210 sessions.

**Ran to an end without a report:** 60 of 199 sessions whose last run the core recorded as `completed` — 30.2%. These are not runs that gave up: nothing stopped them, they simply ended without writing a closing line, so the work is in a saved session and nowhere a person or the next agent reads.

Neither figure covers 11 sessions with no run record at all — without one, neither question can be asked. Everything from before atoma recorded its runs is in there.

**334,664,218 tokens** over 201 runs that reported them, **98.9% of it prompt** — what the agents were made to read, not what they wrote. Anything spent on making runs cheaper belongs on that side. No money here, deliberately: of the four providers only one reports a cost, and a price table goes quietly stale and then prints confident wrong numbers.

**92.3% of that prompt was served from cache**, over the runs whose provider reported it. A cached prompt token costs a fraction of a fresh one, so this is most of what separates the counts above from the bill — and it is the figure that moves when what gets resent changes.

| | p50 | p90 | p99 | max | total |
| --- | ---: | ---: | ---: | ---: | ---: |
| tokens per run | 1,265,621 | 3,234,022 | 8,817,782 | 17,885,547 | 334,664,218 |
| messages per session | 92 | 214 | 307 | 355 | 23,004 |

| agent | sessions | share |
| --- | ---: | ---: |
| `reviewer` | 76 | 36.2% |
| `atomaton` | 67 | 31.9% |
| `engineer` | 66 | 31.4% |
| `automaton` | 1 | 0.5% |

**Refused** is the machinery saying no — a denylist, an allowlist, a hook. A guard working is not a tool breaking, and a reader cannot act on the two the same way, so they are counted apart. **Failed** is everything else that came back as an error, by string match, so it is an estimate.

| tool | calls | failed | refused | failure rate |
| --- | ---: | ---: | ---: | ---: |
| `bash` | 4,695 | 145 | 77 | 3.1% |
| `read` | 2,424 | 21 | 1 | 0.9% |
| `grep` | 1,497 | 16 | 1 | 1.1% |
| `edit` | 896 | 16 | 0 | 1.8% |
| `list` | 205 | 1 | 0 | 0.5% |
| `get_pr` | 176 | 2 | 0 | 1.1% |
| `get_check_runs` | 171 | 5 | 0 | 2.9% |
| `get_issue_comments` | 157 | 0 | 0 | 0% |
| `check_merge_readiness` | 149 | 0 | 0 | 0% |
| `write` | 141 | 9 | 0 | 6.4% |
| `commit_and_push` | 139 | 7 | 0 | 5% |
| `fetch` | 139 | 12 | 0 | 8.6% |
| `load_skill` | 126 | 0 | 0 | 0% |
| `get_issue` | 117 | 0 | 0 | 0% |
| `glob` | 98 | 0 | 0 | 0% |
| `get_pr_diff` | 95 | 1 | 0 | 1.1% |
| `create_pr` | 91 | 4 | 0 | 4.4% |
| `get_branch` | 84 | 0 | 0 | 0% |
| `get_pr_reviews` | 82 | 0 | 0 | 0% |
| `request_close_issue` | 70 | 1 | 0 | 1.4% |
| `search_code` | 65 | 0 | 0 | 0% |
| `merge_pr` | 64 | 1 | 0 | 1.6% |
| `update_pr` | 49 | 4 | 0 | 8.2% |
| `list_pr_review_comments` | 40 | 0 | 0 | 0% |
| `create_sub_issue` | 25 | 2 | 0 | 8% |
| `merge_base_into_branch` | 24 | 2 | 0 | 8.3% |
| `list_prs` | 21 | 0 | 0 | 0% |
| `search_issues` | 19 | 0 | 0 | 0% |
| `create_root_issue` | 15 | 2 | 0 | 13.3% |
| `launch_sub_agent` | 14 | 0 | 0 | 0% |
| `search_remote_code` | 9 | 5 | 0 | 55.6% |
| `sync_branch` | 9 | 2 | 0 | 22.2% |
| `delegate` | 7 | 1 | 0 | 14.3% |
| `attach_file` | 6 | 6 | 0 | 100% |
| `list_issues` | 6 | 0 | 0 | 0% |
| `delegate_readonly` | 4 | 0 | 0 | 0% |
| `publish_draft` | 4 | 0 | 0 | 0% |
| `delegate_large` | 3 | 0 | 0 | 0% |
| `delegate_readonly_large` | 2 | 0 | 0 | 0% |
| `open_base_edit_pr` | 1 | 1 | 0 | 100% |

What the agents do when they reach for a shell. `search` without a matching `open` is the shape that produced this project's most expensive runs; `edit` against `verify` is the shape that turned out not to occur at all.

| act | calls | share |
| --- | ---: | ---: |
| `other` | 3,378 | 71.9% |
| `edit` | 697 | 14.8% |
| `search` | 356 | 7.6% |
| `open` | 183 | 3.9% |
| `verify` | 81 | 1.7% |

| skill | loads | share |
| --- | ---: | ---: |
| `japanese` | 118 | 93.7% |
| `environment` | 3 | 2.4% |
| `web-search` | 3 | 2.4% |
| `invariant-shape` | 1 | 0.8% |
| `pipeline-setup` | 1 | 0.8% |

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
- `secrets-in-a-check`
- `vector-design`
- `visual-design`
